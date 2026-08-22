const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");
const { JWT_SECRET } = require("../middleware/identify");

const router = express.Router();

function publicUser(u) {
  return { id: u.id, name: u.name, studentNo: u.studentNo, email: u.email };
}

function sign(user) {
  return jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: "30d" });
}

router.post("/register", (req, res) => {
  const { name, studentNo, email, password } = req.body || {};

  if (!name || !studentNo || !email || !password) {
    return res.status(400).json({ error: "Please fill in every field to create your account." });
  }
  if (String(password).length < 8) {
    return res.status(400).json({ error: "Your password needs to be at least 8 characters." });
  }

  const emailKey = String(email).trim().toLowerCase();
  const data = db.read();

  if (data.users.some((u) => u.email.toLowerCase() === emailKey)) {
    return res.status(409).json({ error: "An account already exists for that email — try logging in instead." });
  }

  const user = {
    id: db.nextId(data.users),
    name: String(name).trim(),
    studentNo: String(studentNo).trim(),
    email: String(email).trim(),
    passwordHash: bcrypt.hashSync(String(password), 10),
    createdAt: new Date().toISOString()
  };
  data.users.push(user);
  db.write();

  const token = sign(user);
  res.status(201).json({ token, user: publicUser(user) });
});

router.post("/login", (req, res) => {
  const { identifier, password } = req.body || {};
  if (!identifier || !password) {
    return res.status(400).json({ error: "Enter your email/student number and password." });
  }

  const idKey = String(identifier).trim().toLowerCase();
  const data = db.read();

  let user = data.users.find((u) => u.email.toLowerCase() === idKey);
  if (!user) {
    user = data.users.find((u) => u.studentNo && u.studentNo.toLowerCase() === idKey);
  }

  if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({ error: "We couldn't match that email/number and password. Check them and try again." });
  }

  const token = sign(user);
  res.json({ token, user: publicUser(user) });
});

router.get("/me", (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: "No token provided." });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const data = db.read();
    const user = data.users.find((u) => u.id === payload.sub);
    if (!user) return res.status(404).json({ error: "User not found." });
    res.json({ user: publicUser(user) });
  } catch (e) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
});

module.exports = router;
