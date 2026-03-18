const { body } = require("express-validator");

const createDonationValidation = [
  body("donorName")
    .trim()
    .notEmpty()
    .withMessage("Donor name is required"),

  body("amount")
    .notEmpty()
    .withMessage("Amount is required")
    .isFloat({ min: 1 })
    .withMessage("Amount must be at least 1"),

  body("transactionId")
    .trim()
    .notEmpty()
    .withMessage("Transaction ID is required"),

  body("email")
    .optional()
    .isEmail()
    .withMessage("Please provide a valid email"),

  body("message")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Message cannot exceed 500 characters"),
];

const verifyDonationValidation = [
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["VERIFIED", "REJECTED"])
    .withMessage("Status must be VERIFIED or REJECTED"),

  body("rejectionReason")
    .if(body("status").equals("REJECTED"))
    .notEmpty()
    .withMessage("Rejection reason is required when rejecting a donation"),
];

module.exports = { createDonationValidation, verifyDonationValidation };
