import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Session signing key (read from env or fallback to per-boot random secret)
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Shared inquiry constraints
const TOPICS = new Set([
  'Hotspot Access',
  'Home PPPoE Setup',
  'Coverage Inquiry',
  'Technical Support',
  'Visit Shop',
  'Other',
]);
const STATUSES = new Set(['new', 'in_progress', 'resolved']);
const PHONE_REGEX = /^(\+?[0-9]{9,15}|0[0-9]{8,10})$/;

// Initialize SQLite database
const dataDir = path.resolve(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'glink.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    topic TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    admin_notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS admin_credentials (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
`);

// Prepared SQL statements
const insertInquiryStmt = db.prepare(`
  INSERT INTO inquiries (id, name, phone, topic, message, status, admin_notes, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, 'new', '', ?, ?)
`);

const listInquiriesStmt = db.prepare(`
  SELECT id, name, phone, topic, message, status, admin_notes, created_at, updated_at
  FROM inquiries
  ORDER BY created_at DESC
`);

const getInquiryStmt = db.prepare(`
  SELECT id, name, phone, topic, message, status, admin_notes, created_at, updated_at
  FROM inquiries
  WHERE id = ?
`);

const updateInquiryStmt = db.prepare(`
  UPDATE inquiries
  SET status = ?, admin_notes = ?, updated_at = ?
  WHERE id = ?
`);

const deleteInquiryStmt = db.prepare(`
  DELETE FROM inquiries
  WHERE id = ?
`);

const getAdminCredentialStmt = db.prepare(`
  SELECT password_hash FROM admin_credentials WHERE id = 1
`);

const insertAdminCredentialStmt = db.prepare(`
  INSERT OR IGNORE INTO admin_credentials (id, password_hash, created_at)
  VALUES (1, ?, ?)
`);

// Rate limiter for login/setup endpoints
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    return true;
  }
  return entry.count < MAX_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  failedAttempts.delete(ip);
}

// Password hashing & verification helpers
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function verifyEnvPasscode(password: string, envPasscode: string): boolean {
  const actualDigest = crypto.createHash('sha256').update(password).digest();
  const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(actualDigest, expectedDigest);
}

function getEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() ?? '';
}

function getNeedsSetup(): boolean {
  if (getEnvPasscode().length > 0) return false;
  const row = getAdminCredentialStmt.get() as { password_hash: string } | undefined;
  return !row;
}

// Signed Bearer token helpers
function createSessionToken(): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString(
    'base64url',
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return authHeader.slice('Bearer '.length).trim() || null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token || !verifySessionToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

interface RawInquiryRow {
  id: string;
  name: string;
  phone: string;
  topic: string;
  message: string;
  status: string;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

function serializeInquiry(row: RawInquiryRow) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    topic: row.topic,
    message: row.message,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Public customer inquiry submission endpoint
  app.post('/api/inquiries', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const rawPhone = typeof body.phone === 'string' ? body.phone : '';
    const phone = rawPhone.replace(/[\s-]/g, '');
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      res.status(400).json({ error: 'Please enter your full name (2-100 characters).' });
      return;
    }
    if (phone.length < 9 || phone.length > 20 || !PHONE_REGEX.test(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }
    if (!TOPICS.has(topic)) {
      res.status(400).json({ error: 'Please select a valid support topic.' });
      return;
    }
    if (message.length < 5 || message.length > 2000) {
      res.status(400).json({ error: 'Please enter a message (5-2000 characters).' });
      return;
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    insertInquiryStmt.run(id, name, phone, topic, message, now, now);

    res.status(201).json({ ok: true, id });
  });

  // Admin auth status
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    const authenticated = token ? verifySessionToken(token) : false;
    res.json({
      needsSetup: getNeedsSetup(),
      authenticated,
    });
  });

  // One-time first-run local password claim (only active when no ADMIN_PASSCODE env and no stored hash)
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvPasscode().length > 0) {
      res.status(409).json({
        error: 'Admin password is already configured via environment secrets.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Password must be between 8 and 128 characters.',
      });
      return;
    }

    const hashed = hashPassword(password);
    const result = insertAdminCredentialStmt.run(hashed, new Date().toISOString());
    if (result.changes === 0) {
      res.status(409).json({
        error: 'Admin password has already been claimed.',
      });
      return;
    }

    const token = createSessionToken();
    res.status(201).json({ token });
  });

  // Local password login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many failed attempts. Please wait 15 minutes and try again.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const password = typeof body?.password === 'string' ? body.password : '';
    if (!password || password.length > 256) {
      res.status(400).json({ error: 'Please enter the admin password.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;

    if (envPasscode.length > 0) {
      valid = verifyEnvPasscode(password, envPasscode);
    } else {
      const row = getAdminCredentialStmt.get() as
        | { password_hash: string }
        | undefined;
      if (!row) {
        res.status(409).json({
          error: 'No admin password has been configured yet.',
          needsSetup: true,
        });
        return;
      }
      valid = verifyScryptHash(password, row.password_hash);
    }

    if (!valid) {
      recordFailedAttempt(clientIp);
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }

    clearFailedAttempts(clientIp);
    const token = createSessionToken();
    res.json({ token });
  });

  // Protected admin inquiry management endpoints
  app.get('/api/admin/inquiries', requireAdminAuth, (_req: Request, res: Response) => {
    const rows = listInquiriesStmt.all() as unknown as RawInquiryRow[];
    res.json({ inquiries: rows.map(serializeInquiry) });
  });

  app.patch(
    '/api/admin/inquiries/:id',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const id = req.params.id;
      if (!id || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
        res.status(400).json({ error: 'Invalid inquiry ID.' });
        return;
      }

      const existing = getInquiryStmt.get(id) as unknown as
        | RawInquiryRow
        | undefined;
      if (!existing) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }

      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ error: 'Invalid update payload.' });
        return;
      }

      let nextStatus = existing.status;
      if (body.status !== undefined) {
        if (typeof body.status !== 'string' || !STATUSES.has(body.status)) {
          res.status(400).json({ error: 'Invalid status value.' });
          return;
        }
        nextStatus = body.status;
      }

      let nextNotes = existing.admin_notes;
      if (body.adminNotes !== undefined) {
        if (typeof body.adminNotes !== 'string' || body.adminNotes.length > 1000) {
          res.status(400).json({ error: 'Admin notes must be 1000 characters or fewer.' });
          return;
        }
        nextNotes = body.adminNotes.trim();
      }

      const now = new Date().toISOString();
      updateInquiryStmt.run(nextStatus, nextNotes, now, id);
      const updated = getInquiryStmt.get(id) as unknown as RawInquiryRow;
      res.json({ inquiry: serializeInquiry(updated) });
    },
  );

  app.delete(
    '/api/admin/inquiries/:id',
    requireAdminAuth,
    (req: Request, res: Response) => {
      const id = req.params.id;
      if (!id || !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
        res.status(400).json({ error: 'Invalid inquiry ID.' });
        return;
      }
      const result = deleteInquiryStmt.run(id);
      if (result.changes === 0) {
        res.status(404).json({ error: 'Inquiry not found.' });
        return;
      }
      res.json({ ok: true });
    },
  );

  // Vite dev middleware or production static assets
  if (!IS_PRODUCTION) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`G-LINK server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
