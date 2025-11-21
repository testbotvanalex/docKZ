// backend/src/utils/wa.js
import fetch from 'node-fetch';

// === Отправка PDF-документа ===
export async function sendWhatsAppDocument({ token, phoneNumberId, waId, url, filename }) {
  const api = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
  const body = {
    messaging_product: 'whatsapp',
    to: waId,
    type: 'document',
    document: {
      link: url,
      filename: filename || 'document.pdf',
    },
  };

  const resp = await fetch(api, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const txt = await resp.text();
  if (!resp.ok) console.error('❌ sendWhatsAppDocument error:', txt);
  else console.log('✅ PDF отправлен:', txt);
}

// === Отправка набора кнопок ===
export async function sendWhatsAppButtons({ token, phoneNumberId, waId, header, body, buttons }) {
  const api = `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`;
  const payload = {
    messaging_product: 'whatsapp',
    to: waId,
    type: 'interactive',
    interactive: {
      type: 'button',
      header: header ? { type: 'text', text: header } : undefined,
      body: { text: body || 'Выберите действие 👇' },
      footer: { text: 'BotMatic Docs 🇰🇿' },
      action: {
        buttons: buttons.map((b) => ({
          type: 'reply',
          reply: { id: b.id, title: b.title },
        })),
      },
    },
  };

  const resp = await fetch(api, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const txt = await resp.text();
  if (!resp.ok) console.error('❌ sendWhatsAppButtons error:', txt);
  else console.log('✅ Кнопки отправлены:', txt);
}