const express = require("express");
const router = express.Router();
const donationController = require("../controllers/donation.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { createDonationValidation, verifyDonationValidation } = require("../validations/donation.validation");
const { uploadDonationScreenshot } = require("../config/cloudinary");

// Submit a donation (public — guests can donate too)
router.post(
  "/",
  uploadDonationScreenshot.single("screenshot"),
  createDonationValidation,
  validate,
  donationController.createDonation
);

module.exports = router;
