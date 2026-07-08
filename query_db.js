const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('backend/.data/db.sqlite');

db.all("SELECT * FROM chat_sessions", [], (err, rows) => {
  if (err) throw err;
  console.log("SESSIONS:", rows);
});
