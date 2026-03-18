const caseService = require("../services/case.service");
const { successResponse } = require("../utils/apiResponse");

/**
 * POST /api/cases
 * Create a new rescue case with image upload
 */
const createCase = async (req, res, next) => {
  try {
    // Image uploaded to Cloudinary by multer middleware
    const imageUrl = req.file?.path;
    const imagePublicId = req.file?.filename;

    if (!imageUrl) {
      return next(new (require("../utils/errorHandler").AppError)("Case image is required", 400));
    }

    const io = req.app.get("io");

    const rescueCase = await caseService.createCase(
      req.user._id,
      req.body,
      imageUrl,
      imagePublicId,
      io
    );

    return successResponse(res, 201, "Case reported successfully", { case: rescueCase });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/cases
 */
const getAllCases = async (req, res, next) => {
  try {
    const { status, emergencyLevel, page, limit } = req.query;
    const filters = {};

    if (status) filters.status = status;
    if (emergencyLevel) filters.emergencyLevel = emergencyLevel;

    // Regular users see only their own cases
    if (req.user.role === "USER") {
      filters.reportedBy = req.user._id;
    }

    const result = await caseService.getAllCases(
      filters,
      parseInt(page) || 1,
      parseInt(limit) || 10
    );

    return successResponse(res, 200, "Cases fetched", result);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/cases/:id
 */
const getCaseById = async (req, res, next) => {
  try {
    const rescueCase = await caseService.getCaseById(req.params.id);
    return successResponse(res, 200, "Case fetched", { case: rescueCase });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/cases/:id/status
 */
const updateCaseStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!status) {
      return next(new (require("../utils/errorHandler").AppError)("Status is required", 400));
    }

    const io = req.app.get("io");

    const rescueCase = await caseService.updateCaseStatus(
      req.params.id,
      status,
      req.user._id,
      io
    );

    return successResponse(res, 200, "Case status updated", { case: rescueCase });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCase, getAllCases, getCaseById, updateCaseStatus };
