const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { protect } = require("../middlewares/auth");
const validate = require("../middlewares/validate");
const { registerValidation, loginValidation } = require("../validations/auth.validation");

router.post("/register", registerValidation, validate, authController.register);
router.post("/login", loginValidation, validate, authController.login);
router.post("/logout", protect, authController.logout);
router.get("/me", protect, authController.getMe);
router.patch("/location", protect, authController.updateLocation);

module.exports = router;
