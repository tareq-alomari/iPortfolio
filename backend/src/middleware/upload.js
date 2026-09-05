const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { AppError } = require('./errorHandler');
const { getUploadDir } = require('../config/paths');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, getUploadDir());
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

// BOTH extension and MIME must allowlist-match (|| let spoofed executables
// through), and SVG is excluded: it can carry scripts served from our origin.
const allowedExt = new Set(['.jpeg', '.jpg', '.png', '.gif', '.webp', '.pdf']);
const allowedMime = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf']);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedExt.has(ext) && allowedMime.has(file.mimetype)) {
    cb(null, true);
  } else {
    // AppError carries statusCode so errorHandler answers 400, not 500.
    cb(new AppError('Only JPG, PNG, GIF, WebP images and PDFs are allowed (max 5MB)', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

module.exports = { upload };
