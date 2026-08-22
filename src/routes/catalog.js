const express = require("express");
const { SERVICES, OFFICES } = require("../data/servicesData");

const router = express.Router();

router.get("/services", (req, res) => res.json(SERVICES));
router.get("/offices", (req, res) => res.json(OFFICES));

module.exports = router;
