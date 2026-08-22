require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const http = require("http");
const { Server: SocketIOServer } = require("socket.io");

const db = require("./src/db");
const { SERVICES } = require("./src/data/servicesData");

const authRoutes = require("./src/routes/auth");
const catalogRoutes = require("./src/routes/catalog");
const checklistRoutes = require("./src/routes/checklist");
const queueRoutes = require("./src/routes/queue");

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: "*" } });

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ---- API routes ----
app.use("/api/auth", authRoutes);
app.use("/api", catalogRoutes);
app.use("/api/checklist", checklistRoutes);
app.use("/api/queue", queueRoutes);

app.get("/api/health", (req, res) => res.json({ ok: true, time: new Date().toISOString() }));

// ---- Realtime: clients join a room per service to get live queue updates ----
io.on("connection", (socket) => {
  socket.on("subscribe", (serviceId) => {
    socket.join(`queue:${serviceId}`);
  });
  socket.on("unsubscribe", (serviceId) => {
    socket.leave(`queue:${serviceId}`);
  });
});

function broadcastQueue(serviceId) {
  const data = db.read();
  const waiting = data.tickets
    .filter((t) => t.serviceId === serviceId && t.status === "waiting")
    .sort((a, b) => a.joinedAt - b.joinedAt)
    .map((t) => ({ ticketId: t.id, number: t.number, position: t.position }));
  io.to(`queue:${serviceId}`).emit("queue:update", { serviceId, waiting });
}
app.set("broadcastQueue", broadcastQueue);

// ---- Background pacer: simulates a desk serving one ticket at a time per
// service, so the demo queue keeps moving for every connected client without
// needing a staff dashboard open. Real institutions would replace this with
// actual staff clicking "call next" (POST /api/queue/call-next/:serviceId).
const SERVE_INTERVAL_MS = Number(process.env.QUEUE_SERVE_INTERVAL_MS || 12000);
setInterval(() => {
  const data = db.read();
  let changed = false;
  for (const service of SERVICES) {
    const waiting = data.tickets
      .filter((t) => t.serviceId === service.id && t.status === "waiting")
      .sort((a, b) => a.joinedAt - b.joinedAt);
    const front = waiting[0];
    if (front) {
      front.status = "served";
      changed = true;
    }
  }
  if (changed) {
    for (const service of SERVICES) {
      const waiting = data.tickets
        .filter((t) => t.serviceId === service.id && t.status === "waiting")
        .sort((a, b) => a.joinedAt - b.joinedAt);
      waiting.forEach((t, i) => { t.position = i; });
    }
    db.write();
    for (const service of SERVICES) broadcastQueue(service.id);
  }
}, SERVE_INTERVAL_MS);

// ---- Serve the frontend (same origin, so no CORS headaches on deploy) ----
app.use(express.static(path.join(__dirname, "public")));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

server.listen(PORT, () => {
  console.log(`UniFlow backend + frontend running on http://localhost:${PORT}`);
});
