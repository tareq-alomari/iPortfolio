const router = require('express').Router();
const { auth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { getUploadDir } = require('../config/paths');
const path = require('path');
const fs = require('fs');

router.post('/', auth, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  });
});

router.delete('/:filename', auth, (req, res) => {
  // basename() blocks directory traversal (e.g. DELETE /upload/../../.env).
  const filepath = path.join(getUploadDir(), path.basename(req.params.filename));
  if (fs.existsSync(filepath)) {
    fs.unlinkSync(filepath);
    res.json({ message: 'File deleted' });
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

module.exports = router;
