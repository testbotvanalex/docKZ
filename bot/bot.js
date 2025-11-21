// === bot.js ===
import fetch from 'node-fetch';

/**
 * Отправка текстового сообщения через WhatsApp Cloud API
 */
export async function sendText(to, message, META_TOKEN, PHONE_NUMBER_ID) {
  try {
    if (!META_TOKEN || !PHONE_NUMBER_ID) {
      console.error('❌ Missing META_TOKEN or PHONE_NUMBER_ID');
      return;
    }

    const url = `https://graph.facebook.com/v23.0/${PHONE_NUMBER_ID}/messages`;

    const payload = {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: message }
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${META_TOKEN}`,  // 👈 ключевой момент
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ WhatsApp sendText error', response.status, JSON.stringify(data));
    } else {
      console.log('✅ WhatsApp message sent to', to);
    }

    return data;
  } catch (err) {
    console.error('❌ sendText exception:', err.message);
  }
}