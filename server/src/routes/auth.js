const router = require("express").Router();
const { register, login } = require("../controllers/auth.controller");
const { body } = require("express-validator");

const emailRule = body("email").isEmail().withMessage("Valid email required");
const passwordRule = body("password").isLength({ min: 6 }).withMessage("Password min 6 chars");

router.post(
  "/register",
  [body("name").trim().isLength({ min: 2 }), emailRule, passwordRule],
  register
);

router.post("/login", [emailRule, passwordRule], login);

module.exports = router;