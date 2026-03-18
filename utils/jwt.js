const jwt = require("jsonwebtoken");

/**
 * Generate JWT token and set it as an httpOnly cookie
 */
const generateTokenAndSetCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

  const cookieExpireDays = parseInt(process.env.COOKIE_EXPIRE) || 7;

  res.cookie("token", token, {
    httpOnly: true, // Prevent XSS
    secure: process.env.NODE_ENV === "production", // HTTPS only in prod
    sameSite: "strict",
    maxAge: cookieExpireDays * 24 * 60 * 60 * 1000,
  });

  return token;
};

/**
 * Clear authentication cookie
 */
const clearAuthCookie = (res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });
};

module.exports = { generateTokenAndSetCookie, clearAuthCookie };
