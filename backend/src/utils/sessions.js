// backend/src/utils/sessions.js
import db from '../db.js';

export function saveSession(sessionId, waId) {
  const stmt = db.prepare(
    'INSERT OR REPLACE INTO sessions(session_id, wa_id, created_at) VALUES(?,?,?)'
  );
  stmt.run(sessionId, waId, Date.now());
}

export function getWaIdBySession(sessionId) {
  const row = db.prepare('SELECT wa_id FROM sessions WHERE session_id = ?').get(sessionId);
  return row?.wa_id || null;
}
