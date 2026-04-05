const router = require("express").Router();
const { protect } = require("../middleware/auth");
const { requireRoles } = require("../middleware/roles");
const { createRecord, listRecords, getRecord, updateRecord, deleteRecord } = require("../controllers/records.controller");
const { body } = require("express-validator");

const adminOnly = [protect, requireRoles("admin")];
const allAuthenticated = [protect];

const recordValidation = [
  body("amount").isFloat({ min: 0.01 }).withMessage("Amount must be > 0"),
  body("type").isIn(["income", "expense"]),
  body("category").trim().notEmpty(),
  body("date").isISO8601().withMessage("Valid ISO date required"),
  body("notes").optional().isLength({ max: 500 }),
];

router.post("/", ...adminOnly, recordValidation, createRecord);
router.get("/", ...allAuthenticated, listRecords);
router.get("/:id", ...allAuthenticated, getRecord);
router.patch("/:id", ...adminOnly, recordValidation.map((v) => v.optional()), updateRecord);
router.delete("/:id", ...adminOnly, deleteRecord);

module.exports = router;