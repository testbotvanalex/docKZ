import db from '../db.js';
import { renderRTF } from '../utils/rtfGenerator.js';
import { saveBuffer, getSignedDownloadUrl } from '../utils/storage.js';
import fetch from 'node-fetch';

export async function handlePaid({ orderId, session, phone }) {
  // 1) Обновляем заказ
  db.prepare(`UPDATE orders SET status = 'paid' WHERE id = ?`).run(orderId);

  // 2) Берём последнюю форму
  const form = db.prepare(`SELECT * FROM forms WHERE session_id = ? ORDER BY id DESC`).get(session);

  // 3) Генерируем RTF
  const rtf = renderRTF({
    full_name: form?.full_name || '',
    email: form?.email || '',
    phone: form?.phone || '',
    date: form?.date || '',
    amount: form?.amount || '',
    address: form?.address || '',
    order_id: orderId
  });

  // 4) Сохраняем
  const saved = await saveBuffer({
    buffer: rtf,
    filename: 'document.rtf',
    contentType: 'application/rtf'
  });

  const url = await getSignedDownloadUrl(saved.key);

  // 5) Регистрируем документ
  db.prepare(`INSERT INTO documents(id, order_id, storage_key, url, created_at) VALUES(?,?,?,?,?)`)
    .run(`doc_${orderId}`, orderId, saved.key, url, Date.now());

  // 6) Сообщаем в WhatsApp через внутренний endpoint
  // phone: если есть исходный номер, иначе пользователь получит ссылку на фронте
  if (phone) {
    const notifyUrl = `${process.env.BASE_URL}/bot/notify-download`;
    await fetch(notifyUrl, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ to: phone, link: url })
    }).catch(() => {});
  }

  return { url };
}