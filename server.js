import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

const app = express();
const publicDir = path.resolve(__dirname, 'public');

app.use(express.static(publicDir));

// SPA route fallback (for /admin)
app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`G-LINK static server listening on http://0.0.0.0:${PORT}`);
});
