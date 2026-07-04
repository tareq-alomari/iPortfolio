const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let dbPromise = open({
  filename: path.join(__dirname, '../../../database.sqlite'),
  driver: sqlite3.Database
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
