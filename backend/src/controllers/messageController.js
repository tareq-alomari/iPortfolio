const db = require('../config/database');

exports.getAll = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const result = await db.query('SELECT COUNT(*) AS count FROM messages WHERE is_read = 0');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    const result = await db.query(
      'INSERT INTO messages (name, email, subject, message) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, email, subject, message]
    );
    const msg = result.rows[0];
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip;
    await db.query(
      'INSERT INTO contact_log (ip_address, user_agent, message_id) VALUES ($1, $2, $3)',
      [ip, req.headers['user-agent'] || null, msg.id]
    );
    res.status(201).json(msg);
  } catch (err) {
    next(err);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    await db.query('UPDATE messages SET is_read = 1 WHERE id = $1', [req.params.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
};

exports.markReplied = async (req, res, next) => {
  try {
    const replied = req.body.replied !== undefined ? !!req.body.replied : true;
    await db.query('UPDATE messages SET replied = $1 WHERE id = $2', [replied, req.params.id]);
    res.json({ message: replied ? 'Marked as replied' : 'Marked as not replied' });
  } catch (err) {
    next(err);
  }
};

exports.exportCsv = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM messages ORDER BY created_at DESC');
    const rows = result.rows;
    const header = 'id,name,email,subject,message,is_read,replied,created_at\n';
    // Neutralize CSV formula injection: a leading =,+,-,@ runs code in Excel/Sheets.
    const cell = (v) => {
      const s = String(v ?? '').replace(/"/g, '""');
      return /^[=+\-@\t\r]/.test(s) ? `"'${s}"` : `"${s}"`;
    };
    const csv = rows.map((r) =>
      `${cell(r.id)},${cell(r.name)},${cell(r.email)},${cell(r.subject)},${cell(r.message)},${r.is_read},${r.replied},${cell(r.created_at)}`
    ).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=messages-${Date.now()}.csv`);
    res.send(header + csv);
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await db.query('DELETE FROM messages WHERE id = $1', [req.params.id]);
    res.json({ message: 'Message deleted' });
  } catch (err) {
    next(err);
  }
};
