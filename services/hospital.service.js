const Hospital = require("../models/Hospital");
const { AppError } = require("../utils/errorHandler");

const NEAREST_HOSPITAL_RADIUS_METERS = 50000; // 50 km

/**
 * Find top 3 nearest active hospitals using $near geo query
 */
const getNearestHospitals = async (latitude, longitude) => {
  const hospitals = await Hospital.find({
    isActive: true,
    location: {
      $near: {
        $geometry: {
          type: "Point",
          coordinates: [parseFloat(longitude), parseFloat(latitude)],
        },
        $maxDistance: NEAREST_HOSPITAL_RADIUS_METERS,
      },
    },
  })
    .limit(3)
    .select("name address phone specializations location rating");

  return hospitals;
};

/**
 * Create a hospital (admin only)
 */
const createHospital = async (hospitalData) => {
  const { name, email, phone, address, longitude, latitude, specializations, managedBy } = hospitalData;

  const hospital = await Hospital.create({
    name,
    email,
    phone,
    address,
    specializations: specializations || [],
    managedBy,
    location: {
      type: "Point",
      coordinates: [parseFloat(longitude), parseFloat(latitude)],
    },
  });

  return hospital;
};

/**
 * Get all hospitals
 */
const getAllHospitals = async () => {
  return await Hospital.find({ isActive: true })
    .populate("managedBy", "name email")
    .sort({ createdAt: -1 });
};

module.exports = { getNearestHospitals, createHospital, getAllHospitals };
