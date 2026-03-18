require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Get the users collection directly
    const db = mongoose.connection.db;
    const usersCollection = db.collection("users");

    // Delete existing admin if any
    await usersCollection.deleteOne({ email: "admin@gmail.com" });
    console.log("🗑️  Cleared old admin (if existed)");

    // Hash the password manually
    const hashedPassword = await bcrypt.hash("123456", 12);

    // Insert fresh admin
    await usersCollection.insertOne({
      name: "Sai Admin",
      email: "admin@gmail.com",
      password: hashedPassword,
      role: "ADMIN",
      isActive: true,
      isAvailable: true,
      phone: "",
      profileImage: "",
      assignedCases: [],
      location: {
        type: "Point",
        coordinates: [0, 0],
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("✅ Admin created successfully!");
    console.log("📧 Email:    admin@gmail.com");
    console.log("🔑 Password: 123456");

  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
    process.exit(0);
  }
};

createAdmin();