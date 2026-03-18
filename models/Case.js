const mongoose = require("mongoose");

const caseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Case title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    animalType: {
      type: String,
      required: [true, "Animal type is required"],
      trim: true,
      // e.g. Dog, Cat, Bird, Cow, etc.
    },
    emergencyLevel: {
      type: String,
      enum: ["HIGH", "MEDIUM", "LOW"],
      default: "MEDIUM",
    },
    image: {
      type: String, // Cloudinary URL
      required: [true, "Case image is required"],
    },
    imagePublicId: {
      type: String, // Cloudinary public_id for deletion
    },
    // GeoJSON location where the animal was found
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, "Location coordinates are required"],
      },
    },
    address: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["REPORTED", "ASSIGNED", "ON_THE_WAY", "RESCUED", "CLOSED"],
      default: "REPORTED",
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedVolunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedHospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      default: null,
    },
    // Track volunteers who rejected this case
    rejectedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Track volunteers who were notified
    notifiedVolunteers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    autoAssigned: {
      type: Boolean,
      default: false,
    },
    closedAt: {
      type: Date,
    },
    feedback: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Feedback",
    },
  },
  { timestamps: true }
);

// 2dsphere index for geo queries
caseSchema.index({ location: "2dsphere" });
caseSchema.index({ status: 1 });
caseSchema.index({ reportedBy: 1 });

module.exports = mongoose.model("Case", caseSchema);
