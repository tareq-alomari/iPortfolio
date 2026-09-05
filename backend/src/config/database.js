const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

// Production with a Render Disk: set DB_PATH=/data/database.sqlite (see render.yaml).
// Without it the DB lives on Render's ephemeral filesystem and is wiped on restart.
let dbPromise = open({
  filename: process.env.DB_PATH || path.join(__dirname, '../../../database.sqlite'),
  driver: sqlite3.Database
}).then(async (db) => {
  // Concurrent writers (analytics hits + contact/chat/testimonial writes) would
  // otherwise throw SQLITE_BUSY 500s under burst traffic.
  await db.exec('PRAGMA journal_mode = WAL');
  await db.exec('PRAGMA busy_timeout = 5000');
  await db.exec('PRAGMA synchronous = NORMAL');
  return db;
});

module.exports = {
  query: async (text, params) => {
    const db = await dbPromise;
    const sqliteText = text.replace(/\$\d+/g, '?');
    
    const sqliteParams = (params || []).map(p => {
      if (typeof p === 'boolean') return p ? 1 : 0;
      if (typeof p === 'object' && p !== null && !(p instanceof Date)) return JSON.stringify(p);
      return p;
    });

    if (sqliteText.trim().match(/^(SELECT|WITH|PRAGMA)/i) || sqliteText.includes('RETURNING')) {
      const rows = await db.all(sqliteText, sqliteParams);
      // Auto-parse known JSON and Boolean fields that act differently in SQLite
      const jsonFields = ['tech_stack', 'tags', 'value'];
      const boolFields = ['featured', 'published', 'is_read', 'replied'];
      
      rows.forEach(row => {
        jsonFields.forEach(field => {
          if (typeof row[field] === 'string') {
            try { row[field] = JSON.parse(row[field]); } catch (e) {}
          }
        });
        boolFields.forEach(field => {
          if (row[field] !== undefined) {
            row[field] = Boolean(row[field]);
          }
        });
      });
      return { rows, rowCount: rows.length };
    } else {
      const result = await db.run(sqliteText, sqliteParams);
      return { rows: [], rowCount: result.changes };
    }
  },
  pool: {
    query: async (text, params) => module.exports.query(text, params)
  }
};
