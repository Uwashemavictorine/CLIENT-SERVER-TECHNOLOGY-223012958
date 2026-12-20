const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const role = require("../middleware/role");
const {
  list,
  get,
  create,
  update,
  remove,
} = require("../controllers/matchController");

router.get("/", list);
router.post("/", auth, role("gate_staff"), create);
router.get("/:id", get);
router.patch("/:id", auth, role("gate_staff"), update);
router.delete("/:id", auth, role("gate_staff"), remove);

module.exports = router;
