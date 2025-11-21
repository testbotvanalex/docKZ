import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbFile = path.join(__dirname, '../data.sqlite');

// === Инициализация ===
const db = new Database(dbFile);
db.pragma('journal_mode = WAL');

// === Создание таблиц ===
db.exec(`
CREATE TABLE IF NOT EXISTS sessions (
  session_id TEXT PRIMARY KEY,
  wa_id TEXT,
  phone TEXT,
  created_at INTEGER
);
CREATE TABLE IF NOT EXISTS forms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  created_at INTEGER
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  session_id TEXT,
  amount INTEGER,
  status TEXT,
  created_at INTEGER
);
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  order_id TEXT,
  storage_key TEXT,
  url TEXT,
  created_at INTEGER
);
`);

// === Миграции для старой схемы sessions (id/phone) ===
const sessionCols = db.prepare(`PRAGMA table_info('sessions')`).all();
const hasSessionId = sessionCols.some((c) => c.name === 'session_id');
const hasWaId = sessionCols.some((c) => c.name === 'wa_id');
if (!hasSessionId) db.exec(`ALTER TABLE sessions ADD COLUMN session_id TEXT`);
if (!hasWaId) db.exec(`ALTER TABLE sessions ADD COLUMN wa_id TEXT`);
db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_sessions_session_id ON sessions(session_id)`);

console.log('✅ SQLite DB connected:', dbFile);

export default db;
