const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { requireRoles } = require("../middleware/roles");
const { getDashboard } = require("../controllers/dashboard.controller");

router.get("/", protect, requireRoles("viewer", "analyst", "admin"), getDashboard);

module.exports = router;