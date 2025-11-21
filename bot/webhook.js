// backend/bot/webhook.js
import express from 'express';
import fetch from 'node-fetch';
import crypto from 'crypto';
import { saveSession } from '../src/utils/sessions.js';

export function botRouter(cfg) {
  const router = express.Router();

  // Verify
  router.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === cfg.VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.sendStatus(403);
  });

  // Receive
  router.post('/webhook', express.json(), async (req, res) => {
    try {
      const entry = req.body.entry?.[0];
      const change = entry?.changes?.[0];
      const msg = change?.value?.messages?.[0];

      if (!msg) {
        return res.sendStatus(200);
      }

      const waId = msg.from; // телефон инициатора (без +)
      const text = msg.text?.body?.trim()?.toLowerCase() || '';

      // создаём session и ссылку на форму
      if (text === 'документ' || text === 'doc' || text === 'start') {
        const sessionId = `wa_${waId}_${Date.now()}`;
        saveSession(sessionId, waId);

        const formUrl = `${cfg.BASE_URL}/storage/form.html?session=${encodeURIComponent(
          sessionId
        )}`;

        await sendText(cfg, waId, 'Откройте форму, заполните и получите PDF прямо сюда 👇');
        await sendText(cfg, waId, formUrl);
      } else {
        await sendText(
          cfg,
          waId,
          'Напишите "Документ" чтобы получить ссылку на форму для заполнения.'
        );
      }

      res.sendStatus(200);
    } catch (e) {
      console.error('Webhook error:', e);
      res.sendStatus(200);
    }
  });

  return router;
}

async function sendText(cfg, waId, text) {
  const url = `https://graph.facebook.com/v20.0/${cfg.PHONE_NUMBER_ID}/messages`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.META_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: waId,
      type: 'text',
      text: { body: text },
    }),
  });
  if (!resp.ok) {
    const t = await resp.text();
    console.error('sendText error:', t);
  }
}