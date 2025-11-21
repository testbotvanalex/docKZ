// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import path from 'path';
import { fileURLToPath } from 'url';

import { botRouter } from './bot/webhook.js';
import generateRouter from './src/routes/generate.js';
import formsRouter from './src/routes/forms.js';
import paymentsRouter from './src/routes/payments.js';
import documentsRouter from './src/routes/documents.js';

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- Middleware ---
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(bodyParser.json({ limit: '2mb' }));

// --- Логирование входящих запросов ---
app.use((req, _res, next) => {
  console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.path}`);
  next();
});

// --- Статика ---
app.use('/storage', express.static(path.join(__dirname, 'storage')));
app.use('/output', express.static(path.join(__dirname, 'output')));

// --- Главная страница (форма 1) ---
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'storage/form1.html'));
});

// --- Webhook для WhatsApp Cloud API ---
app.use(
  '/',
  botRouter({
    META_TOKEN: process.env.WABA_TOKEN,
    VERIFY_TOKEN: process.env.VERIFY_TOKEN,
    PHONE_NUMBER_ID: process.env.PHONE_NUMBER_ID,
    BASE_URL: process.env.BASE_URL,
  })
);

// --- API: генерация DOCX/PDF и отправка в WhatsApp ---
app.use('/api/generate', generateRouter);
app.use('/api/forms', formsRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/documents', documentsRouter);

// --- Healthcheck ---
app.get('/health', (_req, res) => res.json({ ok: true }));

// --- Запуск ---
const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`✅ Backend running on port ${port}`);
  console.log(`🌍 Base URL: ${process.env.BASE_URL}`);
  console.log(`💬 Webhook endpoint: ${process.env.BASE_URL}/webhook`);
});
