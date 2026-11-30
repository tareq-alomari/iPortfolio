const { Pool } = require('pg');

// PostgreSQL is the single source of truth. NEXT_PUBLIC-style defaults are
// avoided here: a missing DATABASE_URL must fail loudly, not silently hit a
// developer's local database in production.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required (postgresql://user:password@host:5432/dbname)');
}

const pool = new Pool({
  connectionString,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  // An idle client error must not take down the process silently.
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

// The legacy SQLite layer used to parse these fields. Keep the same shape so
// controllers, routes and tests do not need to change.
const JSON_FIELDS = new Set(['tech_stack', 'tags', 'value']);
const BOOL_FIELDS = new Set(['featured', 'published', 'is_read', 'replied']);

function coerceRows(rows) {
  return (rows || []).map((row) => {
    const out = { ...row };
    JSON_FIELDS.forEach((field) => {
      if (typeof out[field] === 'string') {
        try { out[field] = JSON.parse(out[field]); } catch (e) { /* leave as text */ }
      }
    });
    BOOL_FIELDS.forEach((field) => {
      if (out[field] !== undefined && out[field] !== null) out[field] = Boolean(out[field]);
    });
    return out;
  });
}

module.exports = {
  // pg accepts $1 placeholders natively — no translation layer needed.
  query: async (text, params) => {
    const result = await pool.query(text, params);
    return { rows: coerceRows(result.rows), rowCount: result.rowCount };
  },
  pool,
  end: () => pool.end(),
};
