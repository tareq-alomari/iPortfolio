const db = require('../config/database');

const DEFAULT_RESUME_URL = 'https://drive.google.com/file/d/1vqbm_ebNC12pmbCwORXLMN4N3r3NXlFz/view?usp=sharing';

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
