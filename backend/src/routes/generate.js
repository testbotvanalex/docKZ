// backend/src/routes/generate.js
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import PizZip from "pizzip";
import Docxtemplater from "docxtemplater";
import { execSync } from "child_process";
import { getWaIdBySession } from "../utils/sessions.js";
import { sendWhatsAppDocument, sendWhatsAppButtons } from "../utils/wa.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templatesDir = path.join(__dirname, "../../templates");
const outputDir = path.join(__dirname, "../../output");

if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

// Проверяем наличие LibreOffice один раз при загрузке модуля
const libreOfficeAvailable = (() => {
  try {
    execSync(`libreoffice --headless --version`, { stdio: "ignore" });
    return true;
  } catch {
    console.warn("⚠️ LibreOffice не найден. PDF-конвертация недоступна.");
    return false;
  }
})();

// === POST /api/generate ===
router.post("/", async (req, res) => {
  try {
    const data = req.body || {};
    const session = String(data.session || "").trim();
    const docType = (data.type || "doc1").trim(); // 'doc1' | 'doc2'

    if (!session) {
      return res
        .status(400)
        .json({ ok: false, error: "Нет session (инициатор WhatsApp неизвестен)" });
    }

    const waId = getWaIdBySession(session);
    if (!waId) {
      return res
        .status(400)
        .json({ ok: false, error: "Сессия не найдена или истекла" });
    }

    // --- выбор шаблона ---
    const templateName =
      docType === "doc2" ? "blanc_template.docx" : "form_template.docx";
    const templatePath = path.join(templatesDir, templateName);
    if (!fs.existsSync(templatePath)) {
      return res
        .status(404)
        .json({ ok: false, error: `Шаблон не найден: ${templateName}` });
    }

    // --- рендер DOCX ---
    const content = fs.readFileSync(templatePath, "binary");
    const zip = new PizZip(content);
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
      delimiters: { start: "[[", end: "]]" },
    });

    await doc.renderAsync(data);

    const ts = Date.now();
    const base = `${docType}_${ts}`;
    const outDocx = path.join(outputDir, `${base}.docx`);
    const outPdf = path.join(outputDir, `${base}.pdf`);

    // --- сохраняем DOCX ---
    fs.writeFileSync(outDocx, doc.getZip().generate({ type: "nodebuffer" }));

    // --- конвертация DOCX → PDF ---
    if (!libreOfficeAvailable) {
      return res
        .status(500)
        .json({ ok: false, error: "LibreOffice не установлен на сервере" });
    }

    try {
      execSync(
        `libreoffice --headless --convert-to pdf "${outDocx}" --outdir "${outputDir}"`,
        { stdio: "ignore" }
      );
    } catch (e) {
      console.error("LibreOffice conversion failed:", e);
      throw new Error("Ошибка конвертации DOCX → PDF");
    }

    const publicPdfUrl = `${process.env.BASE_URL}/output/${path.basename(
      outPdf
    )}`;

    // --- отправляем PDF ---
    await sendWhatsAppDocument({
      token: process.env.WABA_TOKEN,
      phoneNumberId: process.env.PHONE_NUMBER_ID,
      waId,
      url: publicPdfUrl,
      filename: `${base}.pdf`,
    });

    // --- кнопки после генерации ---
    const buttons = [
      { id: "create_new", title: "🔁 Новый документ" },
      { id: "download_pdf", title: "📎 Скачать PDF" },
      { id: "contact_support", title: "💬 Помощь" },
    ];

    // безопасность: обрезаем длинные заголовки
    const safeButtons = buttons.map((b) => ({
      ...b,
      title: b.title.slice(0, 20),
    }));

    await sendWhatsAppButtons({
      token: process.env.WABA_TOKEN,
      phoneNumberId: process.env.PHONE_NUMBER_ID,
      waId,
      header: "✅ Документ создан",
      body: "Что хотите сделать дальше?",
      buttons: safeButtons,
    });

    return res.json({ ok: true, pdf: publicPdfUrl, wa_id: waId, type: docType });
  } catch (err) {
    console.error("🔥 Ошибка генерации/отправки:", err);
    return res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
