import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import leadHandler from './api/lead.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, 'dist');
const indexHtml = path.join(distDir, 'index.html');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.post('/api/lead', leadHandler);

app.use(express.static(distDir, { index: false }));

// Express 4 & 5 compatible SPA fallback without wildcard route syntax
app.use((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(404).json({ ok: false, error: 'Not found' });
  }
  return res.sendFile(indexHtml);
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, '0.0.0.0', () => {
  console.log(`SDVIG server listening on http://0.0.0.0:${port}`);
});
