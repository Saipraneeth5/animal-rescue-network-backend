const express = require("express");
const router = express.Router();
const volunteerController = require("../controllers/volunteer.controller");
const { protect, restrictTo } = require("../middlewares/auth");

router.use(protect, restrictTo("VOLUNTEER"));

router.post("/accept/:caseId", volunteerController.acceptCase);
router.post("/reject/:caseId", volunteerController.rejectCase);

module.exports = router;
