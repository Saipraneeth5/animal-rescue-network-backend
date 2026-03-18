const Notification = require("../models/Notification");

/**
 * Create a notification in DB and emit via Socket.io
 * @param {object} io - Socket.io server instance
 * @param {string} recipientId - User ObjectId
 * @param {string} type - Notification type enum
 * @param {string} title
 * @param {string} message
 * @param {object} data - Extra payload
 */
const createNotification = async (io, recipientId, type, title, message, data = {}) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      type,
      title,
      message,
      data,
    });

    // Emit real-time event to the specific user's room
    if (io) {
      io.to(recipientId.toString()).emit("notification", {
        _id: notification._id,
        type,
        title,
        message,
        data,
        createdAt: notification.createdAt,
      });
    }

    return notification;
  } catch (error) {
    console.error("❌ Notification creation failed:", error.message);
  }
};

/**
 * Notify multiple volunteers about a new case
 */
const notifyVolunteers = async (io, volunteerIds, caseData) => {
  const promises = volunteerIds.map((volunteerId) =>
    createNotification(
      io,
      volunteerId,
      "NEW_CASE",
      "🚨 New Rescue Case Nearby",
      `A ${caseData.emergencyLevel} priority case has been reported for a ${caseData.animalType} near you.`,
      { caseId: caseData._id, emergencyLevel: caseData.emergencyLevel }
    )
  );
  await Promise.allSettled(promises);
};

module.exports = { createNotification, notifyVolunteers };
