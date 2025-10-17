const path = require('path');
const fs = require('fs');

exports.getResume = async (req, res, next) => {
  try {
    const resumeDir = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
    const files = fs.readdirSync(resumeDir).filter((f) => f.endsWith('.pdf'));
    if (files.length === 0) {
      const cvPath = path.join(__dirname, '..', '..', 'resume.pdf');
      if (fs.existsSync(cvPath)) {
        return res.sendFile(cvPath);
      }
      return res.status(404).json({ error: 'Resume not found' });
    }
    res.sendFile(path.join(resumeDir, files[0]));
  } catch (err) {
    next(err);
  }
};
