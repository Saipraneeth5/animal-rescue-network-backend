const Case = require("../models/Case");
const User = require("../models/User");
const { createNotification } = require("../services/notification.service");

// In-memory map to track active timers so we can cancel them on acceptance
const pendingTimers = new Map();

/**
 * Schedule auto-assignment of the nearest available volunteer
 * if no one accepts the case within 60 seconds.
 *
 * @param {string} caseId
 * @param {object} io - Socket.io instance
 */
const scheduleAutoAssignment = (caseId, io) => {
  const TIMEOUT_MS = 60 * 1000; // 60 seconds

  const timer = setTimeout(async () => {
    pendingTimers.delete(caseId.toString());

    try {
      // Re-fetch to ensure case is still unassigned
      const rescueCase = await Case.findById(caseId);

      if (!rescueCase || rescueCase.status !== "REPORTED") {
        // Case was already accepted or closed — nothing to do
        return;
      }

      // Find nearest available volunteer who hasn't rejected this case
      const nearestVolunteer = await User.findOne({
        role: "VOLUNTEER",
        isAvailable: true,
        isActive: true,
        _id: { $nin: rescueCase.rejectedBy }, // Exclude volunteers who rejected
        location: {
          $near: {
            $geometry: {
              type: "Point",
              coordinates: rescueCase.location.coordinates,
            },
            $maxDistance: 20000, // expand radius for auto-assign: 20 km
          },
        },
      });

      if (!nearestVolunteer) {
        console.warn(`⚠️  Auto-assign: No available volunteer found for case ${caseId}`);
        return;
      }

      // Assign the volunteer
      rescueCase.assignedVolunteer = nearestVolunteer._id;
      rescueCase.status = "ASSIGNED";
      rescueCase.autoAssigned = true;
      await rescueCase.save();

      // Mark volunteer as unavailable
      await User.findByIdAndUpdate(nearestVolunteer._id, { isAvailable: false });

      console.log(`✅ Auto-assigned case ${caseId} to volunteer ${nearestVolunteer._id}`);

      // Notify the volunteer
      await createNotification(
        io,
        nearestVolunteer._id,
        "AUTO_ASSIGNED",
        "🔔 Case Auto-Assigned to You",
        `You have been automatically assigned to a rescue case: "${rescueCase.title}".`,
        { caseId: rescueCase._id }
      );

      // Notify the reporter
      await createNotification(
        io,
        rescueCase.reportedBy,
        "CASE_ASSIGNED",
        "✅ Volunteer Auto-Assigned",
        "A volunteer has been automatically assigned to your rescue case.",
        { caseId: rescueCase._id }
      );

      // Emit socket event
      if (io) {
        io.emit("case_assigned", {
          caseId: rescueCase._id,
          volunteerId: nearestVolunteer._id,
          autoAssigned: true,
        });
      }
    } catch (error) {
      console.error(`❌ Auto-assign error for case ${caseId}:`, error.message);
    }
  }, TIMEOUT_MS);

  pendingTimers.set(caseId.toString(), timer);
};

/**
 * Cancel the auto-assignment timer when a volunteer manually accepts the case
 */
const cancelAutoAssignment = (caseId) => {
  const timer = pendingTimers.get(caseId.toString());
  if (timer) {
    clearTimeout(timer);
    pendingTimers.delete(caseId.toString());
  }
};

module.exports = { scheduleAutoAssignment, cancelAutoAssignment };
