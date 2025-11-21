# WhatsApp Document Sales System

Полный цикл: WhatsApp → форма → оплата → генерация RTF → скачивание.

## Стек
- WhatsApp Cloud API (Meta)
- Node.js + Express (backend)
- React + Vite (frontend)
- AWS S3 или локальное хранилище
- Оплата: эмуляция + заготовки YooKassa/CloudPayments/UnitPay (webhook-интерфейс готов)

## Быстрый старт

### 1) Клонирование и env
cp .env.example .env
# Заполните токены, базовые URL (минимум BASE_URL, FRONTEND_URL, VERIFY_TOKEN)

### 2) Backend
cd backend
npm i
npm run dev

### 3) Frontend
cd ../frontend
npm i
npm run dev

### 4) WhatsApp webhook
- Укажите публичный URL на /bot/webhook (ngrok/Render)
- VERIFY_TOKEN должен совпадать с переменной окружения
- Подключите номер в Meta (Cloud API)

### Тест оплаты (без реального провайдера)
- Откройте форму: {FRONTEND_URL}/?session=TESTSESSION
- Заполните → Перейти к оплате
- На странице оплаты нажмите "Оплатить (эмуляция)"
- Webhook отметит заказ "paid", сгенерирует RTF и пришлет ссылку

### Хранилище
- STORAGE_DRIVER=s3 → укажите AWS_* и AWS_BUCKET_NAME
- STORAGE_DRIVER=local → файлы в backend/storage/ и подпись через токен