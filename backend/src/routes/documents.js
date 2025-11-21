import { Router } from 'express';
import jwt from 'jsonwebtoken';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { cfg } from '../config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const storageDir = path.join(__dirname, '../../storage');

const router = Router();

// download for local driver
router.get('/download', (req, res) => {
  const { key, token } = req.query;
  if (!key || !token) return res.status(400).send('bad request');

  try {
    jwt.verify(String(token), cfg.DOWNLOAD_TOKEN_SECRET);
  } catch {
    return res.status(403).send('forbidden');
  }
  const p = path.join(storageDir, key);
  if (!fs.existsSync(p)) return res.status(404).send('not found');
  res.setHeader('Content-Type', 'application/rtf');
  res.setHeader('Content-Disposition', `attachment; filename="document.rtf"`);
  fs.createReadStream(p).pipe(res);
});

export default router;