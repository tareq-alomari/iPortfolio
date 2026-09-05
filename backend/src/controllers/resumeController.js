const db = require('../config/database');

const DEFAULT_RESUME_URL = 'https://docs.google.com/document/d/1B7vKfTemPJNC7PrUIvser40F0MpkC7J4L5-1lxfHG0c/export?format=pdf';

exports.getResume = async (req, res, next) => {
  try {
    let url = DEFAULT_RESUME_URL;
    try {
      const result = await db.query('SELECT value FROM settings WHERE key = $1', ['resume_url']);
      const raw = result.rows?.[0]?.value;
      if (raw) {
        // Settings values are stored JSON-stringified; accept plain strings too.
        let parsed = raw;
        try { parsed = JSON.parse(raw); } catch { /* keep raw */ }
        if (typeof parsed === 'string' && parsed.trim()) url = parsed.trim();
      }
    } catch { /* fall back to default URL */ }
    res.redirect(url);
  } catch (err) {
    next(err);
  }
};
