const User = require("../models/User");
const Case = require("../models/Case");
const { AppError } = require("../utils/errorHandler");

/**
 * Get all users (admin)
 */
const getAllUsers = async (role, page = 1, limit = 20) => {
  const query = {};
  if (role) query.role = role;

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query),
  ]);

  return { users, total, page, pages: Math.ceil(total / limit) };
};

/**
 * Toggle user active status (ban/unban)
 */
const toggleUserStatus = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "ADMIN") throw new AppError("Cannot deactivate an admin", 403);

  user.isActive = !user.isActive;
  await user.save();
  return user;
};

/**
 * Dashboard stats
 */
const getDashboardStats = async () => {
  const [
    totalUsers,
    totalVolunteers,
    totalCases,
    openCases,
    closedCases,
  ] = await Promise.all([
    User.countDocuments({ role: "USER" }),
    User.countDocuments({ role: "VOLUNTEER" }),
    Case.countDocuments(),
    Case.countDocuments({ status: { $in: ["REPORTED", "ASSIGNED", "ON_THE_WAY"] } }),
    Case.countDocuments({ status: "CLOSED" }),
  ]);

  return { totalUsers, totalVolunteers, totalCases, openCases, closedCases };
};

module.exports = { getAllUsers, toggleUserStatus, getDashboardStats };
