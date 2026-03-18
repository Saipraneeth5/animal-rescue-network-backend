const { body, query } = require("express-validator");

const createCaseValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ max: 200 })
    .withMessage("Title cannot exceed 200 characters"),

  body("description").trim().notEmpty().withMessage("Description is required"),

  body("animalType").trim().notEmpty().withMessage("Animal type is required"),

  body("emergencyLevel")
    .optional()
    .isIn(["HIGH", "MEDIUM", "LOW"])
    .withMessage("Emergency level must be HIGH, MEDIUM or LOW"),

  body("longitude")
    .notEmpty()
    .withMessage("Longitude is required")
    .isFloat({ min: -180, max: 180 })
    .withMessage("Invalid longitude"),

  body("latitude")
    .notEmpty()
    .withMessage("Latitude is required")
    .isFloat({ min: -90, max: 90 })
    .withMessage("Invalid latitude"),

  body("address").optional().trim(),
];

const nearestQueryValidation = [
  query("lat")
    .notEmpty()
    .withMessage("Latitude is required")
    .isFloat({ min: -90, max: 90 })
    .withMessage("Invalid latitude"),

  query("lng")
    .notEmpty()
    .withMessage("Longitude is required")
    .isFloat({ min: -180, max: 180 })
    .withMessage("Invalid longitude"),
];

module.exports = { createCaseValidation, nearestQueryValidation };
