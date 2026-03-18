const volunteerService = require("../services/volunteer.service");
const { cancelAutoAssignment } = require("../jobs/autoAssign.job");
const { successResponse } = require("../utils/apiResponse");

/**
 * POST /api/volunteer/accept/:caseId
 */
const acceptCase = async (req, res, next) => {
  try {
    const io = req.app.get("io");
    const rescueCase = await volunteerService.acceptCase(
      req.user._id,
      req.params.caseId,
      io
    );

    // Cancel the 60-second auto-assignment timer
    cancelAutoAssignment(req.params.caseId);

    return successResponse(res, 200, "Case accepted successfully", { case: rescueCase });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/volunteer/reject/:caseId
 */
const rejectCase = async (req, res, next) => {
  try {
    const io = req.app.get("io");
    const result = await volunteerService.rejectCase(
      req.user._id,
      req.params.caseId,
      io
    );
    return successResponse(res, 200, result.message);
  } catch (error) {
    next(error);
  }
};

module.exports = { acceptCase, rejectCase };
