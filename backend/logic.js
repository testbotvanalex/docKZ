// backend/logic.js
import express from "express";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();

const VERIFY_TOKEN = process.env.VERIFY_TOKEN;
const WABA_TOKEN = process.env.WABA_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;
const FRONTEND_URL = process.env.FRONTEND_URL || process.env.BASE_URL;

// === Проверка вебхука (GET) ===
router.get("/", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode && token === VERIFY_TOKEN) {
    console.log("✅ Webhook verified!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// === Приём входящих сообщений (POST) ===
router.post("/", async (req, res) => {
  try {
    const entry = req.body.entry?.[0];
    const changes = entry?.changes?.[0];
    const message = changes?.value?.messages?.[0];
    const from = message?.from; // телефон клиента
    const text = message?.text?.body?.toLowerCase() || "";

    if (!from) return res.sendStatus(200);

    // === Логика ответа ===
    if (text.includes("возражение") || text.includes("документ")) {
      await sendText(
        from,
        `✍️ Для подачи возражения заполните короткую форму:\n\n${FRONTEND_URL}/storage/form.html`
      );
    } else if (text.includes("привет") || text.includes("hi") || text.includes("hello")) {
      await sendText(
        from,
        "Здравствуйте! 👋 Я автоматический помощник нотариального сервиса.\n\nЧтобы создать возражение на исполнительную надпись, напишите: *Возражение*."
      );
    } else {
      await sendText(
        from,
        "Не понял ваш запрос 🤔\nНапишите *Возражение*, чтобы получить ссылку на онлайн-форму."
      );
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("❌ Ошибка обработки webhook:", err);
    res.sendStatus(500);
  }
});

// === Отправка текстового сообщения в WhatsApp ===
async function sendText(to, body) {
  const url = `https://graph.facebook.com/v19.0/${PHONE_NUMBER_ID}/messages`;
  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${WABA_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("❌ Ошибка отправки WhatsApp:", err);
  }
}

export default router;