const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const { salesPerSection } = require("../controllers/analyticsController");

router.get("/sales-per-section", auth, role("gate_staff"), salesPerSection);

module.exports = router;
