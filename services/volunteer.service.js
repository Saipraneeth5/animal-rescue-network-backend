const Case = require("../models/Case");
const User = require("../models/User");
const { AppError } = require("../utils/errorHandler");
const { createNotification } = require("./notification.service");

/**
 * Volunteer accepts a case
 */
const acceptCase = async (volunteerId, caseId, io) => {
  const rescueCase = await Case.findById(caseId);
  if (!rescueCase) throw new AppError("Case not found", 404);

  if (rescueCase.status !== "REPORTED") {
    throw new AppError(
      `Case is already ${rescueCase.status} and cannot be accepted`,
      400
    );
  }

  // Check if this volunteer was rejected or already assigned
  if (rescueCase.assignedVolunteer?.toString() === volunteerId.toString()) {
    throw new AppError("You are already assigned to this case", 400);
  }

  // Assign volunteer and update status
  rescueCase.assignedVolunteer = volunteerId;
  rescueCase.status = "ASSIGNED";
  await rescueCase.save();

  // Mark volunteer as unavailable
  await User.findByIdAndUpdate(volunteerId, { isAvailable: false });

  // Notify the reporter
  await createNotification(
    io,
    rescueCase.reportedBy,
    "CASE_ACCEPTED",
    "✅ Volunteer Assigned!",
    "A volunteer has accepted your rescue case and is on their way.",
    { caseId: rescueCase._id }
  );

  // Emit socket event
  if (io) {
    io.emit("case_assigned", {
      caseId: rescueCase._id,
      volunteerId,
    });
  }

  return rescueCase;
};

/**
 * Volunteer rejects a case
 */
const rejectCase = async (volunteerId, caseId, io) => {
  const rescueCase = await Case.findById(caseId);
  if (!rescueCase) throw new AppError("Case not found", 404);

  if (rescueCase.status !== "REPORTED") {
    throw new AppError("Case is no longer available for rejection", 400);
  }

  // Track rejection
  if (!rescueCase.rejectedBy.includes(volunteerId)) {
    rescueCase.rejectedBy.push(volunteerId);
    await rescueCase.save();
  }

  return { message: "Case rejected successfully" };
};

module.exports = { acceptCase, rejectCase };
