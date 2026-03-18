const Case = require("../models/Case");
const User = require("../models/User");
const { AppError } = require("../utils/errorHandler");
const { notifyVolunteers, createNotification } = require("./notification.service");
const { scheduleAutoAssignment } = require("../jobs/autoAssign.job");

const MAX_VOLUNTEER_RADIUS_METERS = 10000; // 10 km

/**
 * Create a new rescue case
 */
const createCase = async (reportedBy, caseData, imageUrl, imagePublicId, io) => {
  const { title, description, animalType, emergencyLevel, longitude, latitude, address } = caseData;

  const newCase = await Case.create({
    title,
    description,
    animalType,
    emergencyLevel: emergencyLevel || "MEDIUM",
    image: imageUrl,
    imagePublicId,
    address,
    location: {
      type: "Point",
      coordinates: [parseFloat(longitude), parseFloat(latitude)],
    },
    reportedBy,
  });

  // Find nearest available volunteers within radius
  const nearbyVolunteers = await User.find({
    role: "VOLUNTEER",
    isAvailable: true,
    isActive: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(longitude), parseFloat(latitude)],
        },
        $maxDistance: MAX_VOLUNTEER_RADIUS_METERS,
      },
    },
  }).limit(10);

  const volunteerIds = nearbyVolunteers.map((v) => v._id);

  // Mark which volunteers were notified
  if (volunteerIds.length > 0) {
    await Case.findByIdAndUpdate(newCase._id, {
      notifiedVolunteers: volunteerIds,
    });

    // Emit new_case socket event to all nearby volunteers
    if (io) {
      nearbyVolunteers.forEach((volunteer) => {
        io.to(volunteer._id.toString()).emit("new_case", {
          caseId: newCase._id,
          title: newCase.title,
          animalType: newCase.animalType,
          emergencyLevel: newCase.emergencyLevel,
          location: newCase.location,
          address: newCase.address,
        });
      });
    }

    // Persist notifications in DB
    await notifyVolunteers(io, volunteerIds, newCase);
  }

  // Schedule auto-assignment after 60 seconds if no one accepts
  scheduleAutoAssignment(newCase._id, io);

  return newCase;
};

/**
 * Get all cases (with optional filters)
 */
const getAllCases = async (filters = {}, page = 1, limit = 10) => {
  const query = {};

  if (filters.status) query.status = filters.status;
  if (filters.emergencyLevel) query.emergencyLevel = filters.emergencyLevel;
  if (filters.reportedBy) query.reportedBy = filters.reportedBy;

  const skip = (page - 1) * limit;

  const [cases, total] = await Promise.all([
    Case.find(query)
      .populate("reportedBy", "name email phone")
      .populate("assignedVolunteer", "name email phone")
      .populate("assignedHospital", "name address phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Case.countDocuments(query),
  ]);

  return { cases, total, page, pages: Math.ceil(total / limit) };
};

/**
 * Get single case by ID
 */
const getCaseById = async (caseId) => {
  const rescueCase = await Case.findById(caseId)
    .populate("reportedBy", "name email phone")
    .populate("assignedVolunteer", "name email phone location")
    .populate("assignedHospital", "name address phone location")
    .populate("feedback");

  if (!rescueCase) throw new AppError("Case not found", 404);
  return rescueCase;
};

/**
 * Update case status (volunteer or admin)
 */
const updateCaseStatus = async (caseId, newStatus, userId, io) => {
  const validTransitions = {
    ASSIGNED: ["ON_THE_WAY"],
    ON_THE_WAY: ["RESCUED"],
    RESCUED: ["CLOSED"],
  };

  const rescueCase = await Case.findById(caseId);
  if (!rescueCase) throw new AppError("Case not found", 404);

  const allowedNext = validTransitions[rescueCase.status];
  if (!allowedNext || !allowedNext.includes(newStatus)) {
    throw new AppError(
      `Cannot transition from ${rescueCase.status} to ${newStatus}`,
      400
    );
  }

  rescueCase.status = newStatus;
  if (newStatus === "CLOSED") rescueCase.closedAt = new Date();
  await rescueCase.save();

  // Notify the reporter about status change
  await createNotification(
    io,
    rescueCase.reportedBy,
    "STATUS_UPDATED",
    "📍 Case Status Updated",
    `Your case "${rescueCase.title}" is now ${newStatus}.`,
    { caseId: rescueCase._id, status: newStatus }
  );

  // Emit socket event
  if (io) {
    io.emit("status_updated", {
      caseId: rescueCase._id,
      status: newStatus,
    });
  }

  return rescueCase;
};

module.exports = { createCase, getAllCases, getCaseById, updateCaseStatus };
