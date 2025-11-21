import { Router } from 'express';
import db from '../db.js';
import { cfg } from '../config.js';
import { handlePaid } from './payments_common.js';

const router = Router();

// Старт “оплаты”
router.post('/start', (req, res) => {
  const { session } = req.body;
  if (!session) return res.status(400).json({ error: 'session required' });

  const form = db.prepare(`SELECT * FROM forms WHERE session_id = ? ORDER BY id DESC`).get(session);
  if (!form) return res.status(400).json({ error: 'form not found' });

  const orderId = `ord_${session}_${Date.now()}`;
  db.prepare(`INSERT INTO orders(id, session_id, amount, status, created_at) VALUES(?,?,?,?,?)`)
    .run(orderId, session, form.amount, 'pending', Date.now());

  // Mock: возвращаем URL страницы оплаты фронта
  const checkoutUrl = `${process.env.FRONTEND_URL}/pay?orderId=${encodeURIComponent(orderId)}`;

  return res.json({ ok: true, orderId, checkoutUrl, provider: cfg.PAYMENT_PROVIDER });
});

// Webhook для mock-провайдера (имитация успешной оплаты)
router.post('/mock/success', async (req, res) => {
  const { orderId, phone } = req.body;
  const order = db.prepare(`SELECT * FROM orders WHERE id = ?`).get(orderId);
  if (!order) return res.status(404).json({ error: 'order not found' });

  await handlePaid({ orderId, phone, session: order.session_id });
  return res.json({ ok: true });
});

export default router;