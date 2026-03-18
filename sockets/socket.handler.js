const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * Initialise Socket.io event handlers.
 *
 * Each authenticated user joins a personal room named after their userId
 * so the server can target events at specific users.
 */
const initSocket = (io) => {
  // Middleware: authenticate socket connection via JWT cookie or handshake auth token
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.cookie?.match(/token=([^;]+)/)?.[1];

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");

      if (!user || !user.isActive) {
        return next(new Error("Authentication error: Invalid user"));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication error: " + err.message));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    console.log(`🔌 Socket connected: ${socket.user.name} [${userId}]`);

    // Join personal room so we can send targeted notifications
    socket.join(userId);

    // ── Volunteer: update live location ──────────────────────────────────
    socket.on("update_location", async ({ longitude, latitude }) => {
      try {
        if (socket.user.role !== "VOLUNTEER") return;

        await User.findByIdAndUpdate(userId, {
          location: {
            type: "Point",
            coordinates: [parseFloat(longitude), parseFloat(latitude)],
          },
        });
      } catch (err) {
        console.error("update_location error:", err.message);
      }
    });

    // ── Volunteer: set availability ───────────────────────────────────────
    socket.on("set_availability", async ({ isAvailable }) => {
      try {
        if (socket.user.role !== "VOLUNTEER") return;
        await User.findByIdAndUpdate(userId, { isAvailable });
        socket.emit("availability_updated", { isAvailable });
      } catch (err) {
        console.error("set_availability error:", err.message);
      }
    });

    // ── Join a case room (for case-specific updates) ──────────────────────
    socket.on("join_case", (caseId) => {
      socket.join(`case_${caseId}`);
    });

    socket.on("leave_case", (caseId) => {
      socket.leave(`case_${caseId}`);
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.user.name} [${userId}]`);
    });
  });
};

module.exports = { initSocket };
