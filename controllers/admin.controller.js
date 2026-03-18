const adminService = require("../services/admin.service");
const { successResponse } = require("../utils/apiResponse");

/**
 * GET /api/admin/users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, page, limit } = req.query;
    const result = await adminService.getAllUsers(
      role,
      parseInt(page) || 1,
      parseInt(limit) || 20
    );
    return successResponse(res, 200, "Users fetched", result);
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/toggle
 * Ban or unban a user
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await adminService.toggleUserStatus(req.params.id);
    return successResponse(
      res,
      200,
      `User ${user.isActive ? "activated" : "deactivated"} successfully`,
      { user }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/stats
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await adminService.getDashboardStats();
    return successResponse(res, 200, "Dashboard stats fetched", { stats });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, toggleUserStatus, getDashboardStats };
