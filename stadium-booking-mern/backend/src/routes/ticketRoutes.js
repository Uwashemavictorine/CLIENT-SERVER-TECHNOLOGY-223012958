const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const { list, get, create, scan } = require("../controllers/ticketController");

router.get("/", auth, list);
router.post("/", auth, create);
router.get("/:id", auth, get);
router.post("/scan", auth, role("gate_staff"), scan);

module.exports = router;
