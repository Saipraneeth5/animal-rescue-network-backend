const hospitalService = require("../services/hospital.service");
const { successResponse } = require("../utils/apiResponse");

/**
 * GET /api/hospitals/nearest?lat=&lng=
 */
const getNearestHospitals = async (req, res, next) => {
  try {
    const { lat, lng } = req.query;
    const hospitals = await hospitalService.getNearestHospitals(lat, lng);
    return successResponse(res, 200, "Nearest hospitals fetched", { hospitals });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/hospitals  (admin only)
 */
const createHospital = async (req, res, next) => {
  try {
    const hospital = await hospitalService.createHospital(req.body);
    return successResponse(res, 201, "Hospital created", { hospital });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/hospitals
 */
const getAllHospitals = async (req, res, next) => {
  try {
    const hospitals = await hospitalService.getAllHospitals();
    return successResponse(res, 200, "Hospitals fetched", { hospitals });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNearestHospitals, createHospital, getAllHospitals };
