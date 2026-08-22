// UniFlow deliberately does not gate the Document Checker / Map / Queue
// behind login (see original README). So every request is "identified" as
// either:
//   - a logged-in user, via a Bearer JWT -> req.userId set
//   - an anonymous device, via an X-Device-Id header the frontend generates
//     once and stores in localStorage -> req.deviceId set
// req.ownerId is whichever of those is available, and is what checklist /
// queue rows are actually stored against.

const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "uniflow-dev-secret-change-me";

function identify(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.userId = payload.sub;
      req.ownerId = `user:${payload.sub}`;
      return next();
    } catch (e) {
      // Invalid/expired token: fall through and try device id instead of
      // hard-failing, so a stale token doesn't break anonymous features.
    }
  }

  const deviceId = req.headers["x-device-id"];
  if (deviceId && typeof deviceId === "string") {
    req.deviceId = deviceId;
    req.ownerId = `device:${deviceId}`;
    return next();
  }

  return res.status(400).json({
    error: "Missing identity. Send an Authorization: Bearer <token> header or an X-Device-Id header."
  });
}

// For routes that must have a real logged-in user (none currently required,
// but kept here for anything you gate behind auth later).
function requireAuth(req, res, next) {
  if (!req.userId) return res.status(401).json({ error: "Login required." });
  next();
}

module.exports = { identify, requireAuth, JWT_SECRET };
