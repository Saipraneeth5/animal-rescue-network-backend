const express = require("express");
const router = express.Router();
const caseController = require("../controllers/case.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { createCaseValidation } = require("../validations/case.validation");
const { uploadCaseImage } = require("../config/cloudinary");

// All routes require authentication
router.use(protect);

router.post(
  "/",
  uploadCaseImage.single("image"),
  createCaseValidation,
  validate,
  caseController.createCase
);

router.get("/", caseController.getAllCases);
router.get("/:id", caseController.getCaseById);

// Only VOLUNTEER or ADMIN can update case status
router.put(
  "/:id/status",
  restrictTo("VOLUNTEER", "ADMIN"),
  caseController.updateCaseStatus
);

module.exports = router;
