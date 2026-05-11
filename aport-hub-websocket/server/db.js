const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let db;

async function initDb() {
  const dbPath = process.env.DB_PATH || './data/aporthub.sqlite';
  db = await open({
    filename: path.resolve(dbPath),
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('chat', 'system')),
      username TEXT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  return db;
}

async function saveMessage({ type, username = null, text, createdAt }) {
  const result = await db.run(
    'INSERT INTO messages (type, username, text, created_at) VALUES (?, ?, ?, ?)',
    [type, username, text, createdAt]
  );

  return {
    id: result.lastID,
    type,
    username,
    text,
    createdAt,
  };
}

async function getLastMessages(limit = 50) {
  const rows = await db.all(
    `SELECT id, type, username, text, created_at AS createdAt
     FROM messages
     ORDER BY id DESC
     LIMIT ?`,
    [limit]
  );

  return rows.reverse();
}

module.exports = {
  initDb,
  saveMessage,
  getLastMessages,
};
