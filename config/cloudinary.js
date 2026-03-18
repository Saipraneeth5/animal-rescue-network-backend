const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for case images
const caseStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "animal-rescue/cases",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 1200, height: 900, crop: "limit", quality: "auto" }],
  },
});

// Storage for donation screenshots
const donationStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "animal-rescue/donations",
    allowed_formats: ["jpg", "jpeg", "png", "pdf"],
  },
});

const uploadCaseImage = multer({
  storage: caseStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const uploadDonationScreenshot = multer({
  storage: donationStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { cloudinary, uploadCaseImage, uploadDonationScreenshot };
