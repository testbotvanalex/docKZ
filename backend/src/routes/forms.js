import express from 'express';
import db from '../db.js'; // теперь работает корректно

const router = express.Router();

// === Проверка подключения ===
router.get('/ping', (_req, res) => {
  try {
    const rows = db.prepare('SELECT 1 AS ok').get();
    res.json(rows);
  } catch (err) {
    console.error('DB test error:', err);
    res.status(500).json({ error: 'DB connection failed' });
  }
});

// === Сохранение формы ===
router.post('/submit', (req, res) => {
  try {
    const { session, full_name, phone, email, message } = req.body;

    if (!session || !full_name || !phone || !email) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const stmt = db.prepare(`
      INSERT INTO forms (session_id, full_name, phone, email, address, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(session, full_name, phone, email, message || '', Date.now());

    console.log('✅ Новая форма сохранена:', { session, full_name, phone, email });
    res.json({ ok: true });
  } catch (err) {
    console.error('❌ Ошибка при сохранении формы:', err);
    res.status(500).json({ error: 'Database insert failed' });
  }
});

export default router;