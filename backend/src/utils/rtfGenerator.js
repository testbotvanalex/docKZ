import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const templatePath = path.join(__dirname, '../../../templates/contract_template.rtf');
const template = fs.readFileSync(templatePath, 'utf-8');

export function renderRTF(data) {
  // Простая подстановка плейсхолдеров вида {{full_name}}
  let out = template;
  for (const [k, v] of Object.entries(data)) {
    const re = new RegExp(`{{\\s*${k}\\s*}}`, 'g');
    out = out.replace(re, String(v ?? ''));
  }
  return Buffer.from(out, 'utf-8');
}