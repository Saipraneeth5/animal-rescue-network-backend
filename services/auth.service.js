const User = require("../models/User");
const { AppError } = require("../utils/errorHandler");

/**
 * Register a new user
 */
const register = async ({ name, email, password, role, phone, location }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError("Email already registered", 409);
  }

  const userData = { name, email, password, role, phone };

  // If coordinates provided, set GeoJSON location (important for volunteers)
  if (location?.longitude !== undefined && location?.latitude !== undefined) {
    userData.location = {
      type: "Point",
      coordinates: [parseFloat(location.longitude), parseFloat(location.latitude)],
    };
  }

  const user = await User.create(userData);
  return user;
};

/**
 * Login user with email + password
 */
const login = async (email, password) => {
  // Explicitly select password (it's excluded by default)
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isActive) {
    throw new AppError("Your account has been deactivated", 403);
  }

  const isPasswordMatch = await user.comparePassword(password);
  if (!isPasswordMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  return user;
};

/**
 * Update volunteer's current location
 */
const updateLocation = async (userId, longitude, latitude) => {
  const user = await User.findByIdAndUpdate(
    userId,
    {
      location: {
        type: "Point",
        coordinates: [parseFloat(longitude), parseFloat(latitude)],
      },
    },
    { new: true }
  );

  if (!user) throw new AppError("User not found", 404);
  return user;
};

module.exports = { register, login, updateLocation };
