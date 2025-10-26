const cloudinary = require('cloudinary').v2;
const multer     = require('multer');
const path       = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLIENT_NAME,
  api_key:    process.env.CLOUDINARY_CLIENT_API,
  api_secret: process.env.CLOUDINARY_CLIENT_SECRET,
});

// multer storage (memory so we can upload buffer to Cloudinary)
const storage = multer.memoryStorage();
const upload  = multer({ storage });

module.exports = { cloudinary, upload };