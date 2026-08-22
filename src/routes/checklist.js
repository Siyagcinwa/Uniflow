const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const db = require("../db");
const { identify } = require("../middleware/identify");
const { findService } = require("../data/servicesData");

const router = express.Router();

const UPLOAD_ROOT = path.join(__dirname, "..", "..", "uploads");
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB, matches the frontend limit
const ALLOWED_EXT = new Set([".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx"]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(UPLOAD_ROOT, req.ownerId.replace(":", "_"));
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${Date.now()}-${safe}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) return cb(new Error("Unsupported file type."));
    cb(null, true);
  }
});

router.use(identify);

// GET /api/checklist -> { serviceId: { docId: { ready, fileName, fileSize } } }
router.get("/", (req, res) => {
  const data = db.read();
  const rows = data.checklist.filter((r) => r.ownerId === req.ownerId);

  const out = {};
  for (const row of rows) {
    out[row.serviceId] = out[row.serviceId] || {};
    out[row.serviceId][row.docId] = {
      ready: row.ready,
      fileName: row.fileName || null,
      fileSize: row.fileSize || null
    };
  }
  res.json(out);
});

function getOrCreateRow(data, ownerId, serviceId, docId) {
  let row = data.checklist.find(
    (r) => r.ownerId === ownerId && r.serviceId === serviceId && r.docId === docId
  );
  if (!row) {
    row = {
      id: db.nextId(data.checklist),
      ownerId, serviceId, docId,
      ready: false, fileName: null, fileSize: null, filePath: null,
      updatedAt: new Date().toISOString()
    };
    data.checklist.push(row);
  }
  return row;
}

// PUT /api/checklist/:serviceId/:docId  { ready: boolean }
// Manually ticking/unticking clears any attached file, mirroring the
// original frontend behaviour so state stays honest.
router.put("/:serviceId/:docId", (req, res) => {
  const service = findService(req.params.serviceId);
  if (!service) return res.status(404).json({ error: "Unknown service." });
  const doc = service.documents.find((d) => d.id === req.params.docId);
  if (!doc) return res.status(404).json({ error: "Unknown document." });

  const ready = !!(req.body && req.body.ready);
  const data = db.read();
  const row = getOrCreateRow(data, req.ownerId, req.params.serviceId, req.params.docId);

  row.ready = ready;
  if (!ready) {
    if (row.filePath && fs.existsSync(row.filePath)) {
      fs.unlink(row.filePath, () => {});
    }
    row.fileName = null;
    row.fileSize = null;
    row.filePath = null;
  }
  row.updatedAt = new Date().toISOString();
  db.write();

  res.json({ ready: row.ready, fileName: row.fileName, fileSize: row.fileSize });
});

// POST /api/checklist/:serviceId/:docId/upload  (multipart, field name "file")
router.post("/:serviceId/:docId/upload", (req, res) => {
  const service = findService(req.params.serviceId);
  if (!service) return res.status(404).json({ error: "Unknown service." });
  const doc = service.documents.find((d) => d.id === req.params.docId);
  if (!doc) return res.status(404).json({ error: "Unknown document." });

  upload.single("file")(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE"
        ? "That file is over 10MB — try a smaller scan or photo."
        : err.message || "Upload failed.";
      return res.status(400).json({ error: message });
    }
    if (!req.file) return res.status(400).json({ error: "No file received." });

    const data = db.read();
    const row = getOrCreateRow(data, req.ownerId, req.params.serviceId, req.params.docId);

    // Replace any previous file for this doc.
    if (row.filePath && fs.existsSync(row.filePath) && row.filePath !== req.file.path) {
      fs.unlink(row.filePath, () => {});
    }

    row.ready = true;
    row.fileName = req.file.originalname;
    row.fileSize = req.file.size;
    row.filePath = req.file.path;
    row.updatedAt = new Date().toISOString();
    db.write();

    res.json({ ready: true, fileName: row.fileName, fileSize: row.fileSize });
  });
});

// DELETE /api/checklist/:serviceId/:docId -> remove attached file, reset to not-ready
router.delete("/:serviceId/:docId", (req, res) => {
  const data = db.read();
  const row = data.checklist.find(
    (r) => r.ownerId === req.ownerId && r.serviceId === req.params.serviceId && r.docId === req.params.docId
  );
  if (row) {
    if (row.filePath && fs.existsSync(row.filePath)) fs.unlink(row.filePath, () => {});
    row.ready = false;
    row.fileName = null;
    row.fileSize = null;
    row.filePath = null;
    row.updatedAt = new Date().toISOString();
    db.write();
  }
  res.json({ ready: false, fileName: null, fileSize: null });
});

module.exports = router;
