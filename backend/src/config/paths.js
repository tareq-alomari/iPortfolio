const path = require('path');
const fs = require('fs');

// Single absolute uploads directory shared by multer, static serving, and delete.
// - Local/dev default: <repo>/backend/uploads
// - Production with a Render Disk: set UPLOAD_DIR=/data/uploads (see render.yaml).
// Resolved LAZILY on every call (not at require time) so tests and tooling that
// set process.env.UPLOAD_DIR after requiring modules still take effect.
function getUploadDir() {
  const dir = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.join(__dirname, '..', '..', 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

// Eager default for static middleware setup; per-request code must call getUploadDir().
const uploadDir = getUploadDir();

module.exports = { uploadDir, getUploadDir };
