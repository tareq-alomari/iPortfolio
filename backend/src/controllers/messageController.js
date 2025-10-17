const db = require('../config/database');
const https = require('https');

async function verifyRecaptcha(token) {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  return new Promise((resolve) => {
    const data = `secret=${secret}&response=${token}`;
    const req = https.request({
      hostname: 'www.google.com', path: '/recaptcha/api/siteverify', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => {
      let body = '';
      res.on('data', (c) => body += c);
      res.on('end', () => {
        try { const r = JSON.parse(body); resolve(r.success); } catch { resolve(false); }
      });
    });
    req.on('error', () => resolve(false));
    req.write(data);
    req.end();
  });
}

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
    const result = await db.query('SELECT COUNT(*) FROM messages WHERE is_read = false');
    res.json({ count: parseInt(result.rows[0].count) });
  } catch (err) {
    next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { name, email, subject, message, recaptchaToken } = req.body;
    if (!(await verifyRecaptcha(recaptchaToken))) {
      return res.status(400).json({ error: 'reCAPTCHA verification failed' });
    }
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
    await db.query('UPDATE messages SET is_read = true WHERE id = $1', [req.params.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
};

exports.exportCsv = async (req, res, next) => {
  try {
    const result = await db.query('SELECT * FROM messages ORDER BY created_at DESC');
    const rows = result.rows;
    const header = 'id,name,email,subject,message,is_read,replied,created_at\n';
    const csv = rows.map((r) =>
      `"${r.id}","${(r.name || '').replace(/"/g, '""')}","${(r.email || '').replace(/"/g, '""')}","${(r.subject || '').replace(/"/g, '""')}","${(r.message || '').replace(/"/g, '""')}",${r.is_read},${r.replied},"${r.created_at}"`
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
