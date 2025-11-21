import fetch from 'node-fetch';

export async function sendText(to, text) {
  try {
    const token = process.env.WABA_TOKEN;
    const phoneId = process.env.PHONE_NUMBER_ID;

    const res = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text },
      }),
    });

    const json = await res.json();
    if (json.error) console.error('❌ Ошибка WhatsApp API:', json.error);
  } catch (e) {
    console.error('Ошибка sendText:', e);
  }
}