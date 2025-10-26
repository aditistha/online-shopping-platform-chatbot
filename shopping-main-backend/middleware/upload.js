const multer = require('multer');

// Set up the storage for the images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');  // Save to a local folder called 'uploads'
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}_${file.originalname}`);
  },
});

// Filter to accept only image files
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload an image file'), false);
  }
};

// Create multer upload middleware
const upload = multer({
  storage,
  fileFilter,
});

module.exports = upload;
