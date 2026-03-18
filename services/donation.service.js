const Donation = require("../models/Donation");
const { AppError } = require("../utils/errorHandler");
const { createNotification } = require("./notification.service");

/**
 * Submit a new donation (manual / no payment gateway)
 */
const createDonation = async (donationData, screenshotUrl, screenshotPublicId, userId) => {
  const { donorName, email, phone, amount, transactionId, message, linkedCase } = donationData;

  // Prevent duplicate transaction IDs
  const existing = await Donation.findOne({ transactionId });
  if (existing) {
    throw new AppError("Transaction ID already submitted", 409);
  }

  const donation = await Donation.create({
    donorName,
    email,
    phone,
    amount: parseFloat(amount),
    transactionId,
    message,
    linkedCase: linkedCase || null,
    user: userId || null,
    screenshot: screenshotUrl,
    screenshotPublicId,
  });

  return donation;
};

/**
 * Get all donations (admin)
 */
const getAllDonations = async (status, page = 1, limit = 20) => {
  const query = {};
  if (status) query.status = status;

  const skip = (page - 1) * limit;

  const [donations, total] = await Promise.all([
    Donation.find(query)
      .populate("verifiedBy", "name email")
      .populate("linkedCase", "title animalType")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Donation.countDocuments(query),
  ]);

  return { donations, total, page, pages: Math.ceil(total / limit) };
};

/**
 * Admin verifies or rejects a donation
 */
const verifyDonation = async (donationId, adminId, status, rejectionReason, io) => {
  const donation = await Donation.findById(donationId);
  if (!donation) throw new AppError("Donation not found", 404);

  if (donation.status !== "PENDING") {
    throw new AppError("Donation has already been processed", 400);
  }

  donation.status = status;
  donation.verifiedBy = adminId;
  donation.verifiedAt = new Date();
  if (status === "REJECTED") donation.rejectionReason = rejectionReason;

  await donation.save();

  // Notify the donor if they are a registered user
  if (donation.user) {
    const notifType = status === "VERIFIED" ? "DONATION_VERIFIED" : "DONATION_REJECTED";
    const notifTitle = status === "VERIFIED" ? "💚 Donation Verified!" : "❌ Donation Rejected";
    const notifMessage =
      status === "VERIFIED"
        ? `Your donation of ₹${donation.amount} has been verified. Thank you!`
        : `Your donation of ₹${donation.amount} was rejected. Reason: ${rejectionReason}`;

    await createNotification(io, donation.user, notifType, notifTitle, notifMessage, {
      donationId: donation._id,
    });
  }

  return donation;
};

module.exports = { createDonation, getAllDonations, verifyDonation };
