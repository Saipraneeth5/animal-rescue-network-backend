const authService = require("../services/auth.service");
const { generateTokenAndSetCookie, clearAuthCookie } = require("../utils/jwt");
const { successResponse } = require("../utils/apiResponse");
const { AppError } = require("../utils/errorHandler");

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, longitude, latitude } = req.body;

    const location = longitude && latitude ? { longitude, latitude } : undefined;

    const user = await authService.register({ name, email, password, role, phone, location });

    const token = generateTokenAndSetCookie(res, user._id);

    return successResponse(res, 201, "Registration successful", {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await authService.login(email, password);

    const token = generateTokenAndSetCookie(res, user._id);

    return successResponse(res, 200, "Login successful", {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 */
const logout = (req, res, next) => {
  try {
    clearAuthCookie(res);
    return successResponse(res, 200, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res, next) => {
  try {
    return successResponse(res, 200, "User fetched", { user: req.user });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/auth/location
 * Volunteer updates their current GPS location
 */
const updateLocation = async (req, res, next) => {
  try {
    const { longitude, latitude } = req.body;
    if (!longitude || !latitude) {
      return next(new AppError("longitude and latitude are required", 400));
    }
    const user = await authService.updateLocation(req.user._id, longitude, latitude);
    return successResponse(res, 200, "Location updated", { location: user.location });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, logout, getMe, updateLocation };
