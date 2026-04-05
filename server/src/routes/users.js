const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { requireRoles } = require("../middleware/roles");
const { listUsers, getUser, createUser, updateUser, deleteUser, getMe } = require("../controllers/users.controller");
const { body } = require("express-validator");

const adminOnly = [protect, requireRoles("admin")];

router.get("/me", protect, getMe);
router.get("/", ...adminOnly, listUsers);
router.get("/:id", ...adminOnly, getUser);

router.post(
  "/",
  ...adminOnly,
  [
    body("name").trim().isLength({ min: 2 }),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }),
    body("role").optional().isIn(["viewer", "analyst", "admin"]),
  ],
  createUser
);

router.patch(
  "/:id",
  ...adminOnly,
  [
    body("name").optional().trim().isLength({ min: 2 }),
    body("role").optional().isIn(["viewer", "analyst", "admin"]),
    body("isActive").optional().isBoolean(),
  ],
  updateUser
);

router.delete("/:id", ...adminOnly, deleteUser);

module.exports = router;