// backend/bot/webhook.js
import express from 'express';
import fetch from 'node-fetch';
import { saveSession } from '../src/utils/sessions.js';

export function botRouter(cfg) {
  const router = express.Router();

  // === VERIFY ===
  router.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === cfg.VERIFY_TOKEN) {
      console.log('✅ Webhook verified successfully');
      return res.status(200).send(challenge);
    }

    console.warn('❌ Webhook verification failed');
    return res.sendStatus(403);
  });

  // === RECEIVE (основной webhook) ===
  router.post('/webhook', async (req, res) => {
    try {
      const entry = req.body?.entry?.[0];
      const change = entry?.changes?.[0];
      const msg = change?.value?.messages?.[0];
      if (!msg) return res.sendStatus(200);

      const waId = msg.from;
      const type = msg.type;
      const text = (msg.text?.body || '').trim().toLowerCase();

      // === КНОПКИ ===
      if (type === 'interactive' && msg.interactive?.type === 'button_reply') {
        const replyId = msg.interactive.button_reply.id;

        // --- После PDF ---
        if (replyId === 'create_new') {
          await showDocSelection(cfg, waId);
          return res.sendStatus(200);
        }

        if (replyId === 'download_pdf') {
          await sendText(cfg, waId, '📎 Чтобы скачать документ — просто нажмите на PDF выше 👆');
          return res.sendStatus(200);
        }

        if (replyId === 'contact_support') {
          await sendText(cfg, waId, '💬 Спасибо! Специалист скоро свяжется с вами.');
          return res.sendStatus(200);
        }

        if (replyId === 'end_chat') {
          await sendText(
            cfg,
            waId,
            '🙏 Спасибо за обращение! Если захотите оформить ещё документ — напишите "Документ" или "Привет". Всего доброго!'
          );
          return res.sendStatus(200);
        }

        // --- Выбор документа ---
        if (replyId === 'doc1' || replyId === 'doc2') {
          const sessionId = `wa_${waId}_${Date.now()}`;
          saveSession(sessionId, waId);

          const formUrl =
            replyId === 'doc2'
              ? `${cfg.BASE_URL}/storage/form2.html?session=${encodeURIComponent(sessionId)}`
              : `${cfg.BASE_URL}/storage/form1.html?session=${encodeURIComponent(sessionId)}`;

          await sendText(cfg, waId, '📄 Откройте форму, заполните данные — PDF придёт сюда 👇');
          await sendText(cfg, waId, formUrl);
          return res.sendStatus(200);
        }

        // --- "Начать оформление" ---
        if (replyId === 'start_doc') {
          await showDocSelection(cfg, waId);
          return res.sendStatus(200);
        }
      }

      // === ПЕРВОЕ СООБЩЕНИЕ ===
      if (
        ['привет', 'privet', 'hello', 'hi', 'здравствуйте', 'start', 'начать', 'документ'].includes(text)
      ) {
        await sendButtons(cfg, waId, {
          header: '👋 Добро пожаловать!',
          body: 'Готовы начать оформление документа?',
          footer: 'BotMatic Docs 🇰🇿',
          buttons: [{ id: 'start_doc', title: '🚀 Начать оформление' }],
        });
        return res.sendStatus(200);
      }

      // --- Любой другой текст ---
      await sendText(cfg, waId, '📄 Напишите "Документ" или "Привет", чтобы начать оформление.');
      res.sendStatus(200);
    } catch (err) {
      console.error('❌ Webhook error:', err);
      res.sendStatus(200);
    }
  });

  return router;
}

// === Меню выбора документа ===
async function showDocSelection(cfg, waId) {
  await sendButtons(cfg, waId, {
    header: '📑 Выбор документа',
    body: 'Выберите документ для оформления 👇',
    footer: 'BotMatic Docs 🇰🇿',
    buttons: [
      { id: 'doc1', title: '🧾 Возражение (A)' },
      { id: 'doc2', title: '📄 Бланк (B)' },
    ],
  });
}

// === Отправка текста ===
async function sendText(cfg, waId, text) {
  const url = `https://graph.facebook.com/v20.0/${cfg.PHONE_NUMBER_ID}/messages`;

  const payload = {
    messaging_product: 'whatsapp',
    to: waId,
    type: 'text',
    text: { body: text },
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.META_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const txt = await resp.text();
  if (!resp.ok) console.error('❌ WA sendText error:', txt);
  else console.log('✅ Текст отправлен:', txt);
}

// === Отправка кнопок ===
async function sendButtons(cfg, waId, { header, body, footer, buttons }) {
  const url = `https://graph.facebook.com/v20.0/${cfg.PHONE_NUMBER_ID}/messages`;

  const payload = {
    messaging_product: 'whatsapp',
    to: waId,
    type: 'interactive',
    interactive: {
      type: 'button',
      header: { type: 'text', text: header || '📄 BotMatic Docs' },
      body: { text: body || 'Выберите действие 👇' },
      footer: { text: footer || 'BotMatic © 2025' },
      action: {
        buttons: buttons.map((b) => ({
          type: 'reply',
          reply: { id: b.id, title: b.title },
        })),
      },
    },
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.META_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const txt = await resp.text();
  if (!resp.ok) console.error('❌ WA sendButtons error:', txt);
  else console.log('✅ Кнопки отправлены:', txt);
}