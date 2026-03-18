const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller");
const donationController = require("../controllers/donation.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { verifyDonationValidation } = require("../validations/donation.validation");

// All admin routes require ADMIN role
router.use(protect, restrictTo("ADMIN"));

// Dashboard
router.get("/stats", adminController.getDashboardStats);

// User management
router.get("/users", adminController.getAllUsers);
router.patch("/users/:id/toggle", adminController.toggleUserStatus);

// Donation management
router.get("/donations", donationController.getAllDonations);
router.put(
  "/donations/:id",
  verifyDonationValidation,
  validate,
  donationController.verifyDonation
);

module.exports = router;
