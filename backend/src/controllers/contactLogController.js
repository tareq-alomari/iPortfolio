const db = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT cl.*, m.name, m.email, m.subject
       FROM contact_log cl
       LEFT JOIN messages m ON cl.message_id = m.id
       ORDER BY cl.created_at DESC LIMIT 100`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.clear = async (req, res, next) => {
  try {
    const result = await db.query('DELETE FROM contact_log');
    res.json({ deleted: result.rowCount || 0 });
  } catch (err) {
    next(err);
  }
};
