const express = require("express");
const db = require("../db");
const { identify } = require("../middleware/identify");
const { findService } = require("../data/servicesData");

const router = express.Router();
router.use(identify);

// Recompute 0-based position for every waiting ticket in a service queue,
// ordered by join time (a real FIFO queue shared across every user hitting
// this backend, not a per-browser simulation).
function recomputePositions(data, serviceId) {
  const waiting = data.tickets
    .filter((t) => t.serviceId === serviceId && t.status === "waiting")
    .sort((a, b) => a.joinedAt - b.joinedAt);
  waiting.forEach((t, i) => { t.position = i; });
  return waiting;
}

function ticketView(t) {
  return {
    ticketId: t.id,
    serviceId: t.serviceId,
    number: t.number,
    position: t.position,
    status: t.status,
    etaMinutes: Math.max(1, t.position * 3)
  };
}

// POST /api/queue/join  { serviceId }
router.post("/join", (req, res) => {
  const { serviceId } = req.body || {};
  const service = findService(serviceId);
  if (!service) return res.status(404).json({ error: "Unknown service." });

  const data = db.read();

  // One active ticket per owner per service at a time.
  const existing = data.tickets.find(
    (t) => t.ownerId === req.ownerId && t.serviceId === serviceId && t.status === "waiting"
  );
  if (existing) {
    recomputePositions(data, serviceId);
    db.write();
    return res.json(ticketView(existing));
  }

  const ticket = {
    id: db.nextId(data.tickets),
    ownerId: req.ownerId,
    serviceId,
    number: `${service.queuePrefix}-${String(10 + Math.floor(Math.random() * 89))}`,
    status: "waiting",
    position: 0,
    joinedAt: Date.now()
  };
  data.tickets.push(ticket);
  recomputePositions(data, serviceId);
  db.write();

  req.app.get("broadcastQueue")(serviceId);
  res.status(201).json(ticketView(ticket));
});

// GET /api/queue/:ticketId
router.get("/:ticketId", (req, res) => {
  const data = db.read();
  const ticket = data.tickets.find((t) => t.id === Number(req.params.ticketId));
  if (!ticket) return res.status(404).json({ error: "Ticket not found — it may have been served or cancelled." });
  res.json(ticketView(ticket));
});

// POST /api/queue/:ticketId/leave
router.post("/:ticketId/leave", (req, res) => {
  const data = db.read();
  const ticket = data.tickets.find((t) => t.id === Number(req.params.ticketId));
  if (!ticket) return res.json({ ok: true });

  ticket.status = "cancelled";
  recomputePositions(data, ticket.serviceId);
  db.write();

  req.app.get("broadcastQueue")(ticket.serviceId);
  res.json({ ok: true });
});

// POST /api/queue/call-next/:serviceId — a "staff" action that serves the
// front of the line. Also called automatically by the background pacer in
// server.js so the demo queue keeps moving even with no staff view open.
router.post("/call-next/:serviceId", (req, res) => {
  const data = db.read();
  const waiting = recomputePositions(data, req.params.serviceId);
  const front = waiting[0];
  if (front) {
    front.status = "served";
    recomputePositions(data, req.params.serviceId);
    db.write();
    req.app.get("broadcastQueue")(req.params.serviceId);
  }
  res.json({ served: front ? ticketView(front) : null });
});

module.exports = router;
