const donationService = require("../services/donation.service");
const { successResponse } = require("../utils/apiResponse");
const { AppError } = require("../utils/errorHandler");

/**
 * POST /api/donations
 */
const createDonation = async (req, res, next) => {
  try {
    const screenshotUrl = req.file?.path;
    const screenshotPublicId = req.file?.filename;

    if (!screenshotUrl) {
      return next(new AppError("Payment screenshot is required", 400));
    }

    // Attach user ID if logged in (optional for guest donations)
    const userId = req.user?._id || null;

    const donation = await donationService.createDonation(
      req.body,
      screenshotUrl,
      screenshotPublicId,
      userId
    );

    return successResponse(res, 201, "Donation submitted. Pending admin verification.", {
      donation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/donations
 */
const getAllDonations = async (req, res, next) => {
  try {
    const { status, page, limit } = req.query;
    const result = await donationService.getAllDonations(
      status,
      parseInt(page) || 1,
      parseInt(limit) || 20
    );
    return successResponse(res, 200, "Donations fetched", result);
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/admin/donations/:id
 */
const verifyDonation = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    const io = req.app.get("io");

    const donation = await donationService.verifyDonation(
      req.params.id,
      req.user._id,
      status,
      rejectionReason,
      io
    );

    return successResponse(res, 200, `Donation ${status.toLowerCase()} successfully`, {
      donation,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createDonation, getAllDonations, verifyDonation };
