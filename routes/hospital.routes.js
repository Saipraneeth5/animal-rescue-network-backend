const express = require("express");
const router = express.Router();
const hospitalController = require("../controllers/hospital.controller");
const { protect, restrictTo } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { nearestQueryValidation } = require("../validations/case.validation");

// Public: get all hospitals
router.get("/", hospitalController.getAllHospitals);

// Authenticated: nearest hospitals (volunteer picks hospital for a case)
router.get(
  "/nearest",
  protect,
  nearestQueryValidation,
  validate,
  hospitalController.getNearestHospitals
);

// Admin only: create hospital
router.post("/", protect, restrictTo("ADMIN"), hospitalController.createHospital);

module.exports = router;
