// Minimal JSON-file datastore. No native/compiled dependencies, so it deploys
// anywhere Node runs (Render, Railway, Fly, a plain VPS) without a build step
// or an external database. Fine for hackathon-scale traffic on a single
// instance. Swap for Postgres/Mongo later if you outgrow it.

const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "db.json");

const DEFAULT_DATA = {
  users: [],       // { id, name, studentNo, email, passwordHash, createdAt }
  checklist: [],    // { id, ownerId, serviceId, docId, ready, fileName, fileSize, filePath, updatedAt }
  tickets: []       // { id, ownerId, serviceId, number, position, status, joinedAt }
};

function ensureFile() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DATA, null, 2));
  }
}

let cache = null;

function read() {
  ensureFile();
  if (cache) return cache;
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  try {
    cache = JSON.parse(raw);
  } catch (e) {
    cache = { ...DEFAULT_DATA };
  }
  // Backfill any keys added after a deploy already has a db.json on disk.
  for (const key of Object.keys(DEFAULT_DATA)) {
    if (!Array.isArray(cache[key])) cache[key] = [];
  }
  return cache;
}

function write() {
  fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2));
}

function nextId(rows) {
  return rows.reduce((max, r) => Math.max(max, r.id || 0), 0) + 1;
}

module.exports = { read, write, nextId };
