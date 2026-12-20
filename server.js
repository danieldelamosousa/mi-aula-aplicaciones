'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = process.env.AULA_DB_PATH ? path.resolve(process.env.AULA_DB_PATH) : path.join(DATA_DIR, 'aula-db.json');

// Populated from ./functions/_lib/core.mjs before the server starts listening
let core = null, plans, learning;
let BUILT_IN_APPS = [];
let DEFAULT_STUDENTS = [];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
};

// In-memory teacher & classroom login tokens (cookie-based) and rate-limit buckets
const teacherCookies = new Map();
const classroomCookies = new Map();
const authBuckets = new Map();
const PBKDF2_ITERATIONS = 100000;

function hashPin(pin, salt) {
  const derived = crypto.pbkdf2Sync(String(pin), String(salt), PBKDF2_ITERATIONS, 32, 'sha256').toString('hex');
  return `pbkdf2$${PBKDF2_ITERATIONS}$${derived}`;
}

function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a ?? ''), 'utf8');
  const bb = Buffer.from(String(b ?? ''), 'utf8');
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function verifySecret(secret, salt, storedHash) {
  if (!storedHash || !salt) return { ok: false, needsUpgrade: false };
  const raw = String(storedHash);
  if (raw.startsWith('pbkdf2$')) {
    const parts = raw.split('$');
    const iters = Math.min(PBKDF2_ITERATIONS, Math.max(1000, Number(parts[1]) || PBKDF2_ITERATIONS));
    const expected = parts[2] || '';
    const actual = crypto.pbkdf2Sync(String(secret), String(salt), iters, 32, 'sha256').toString('hex');
    return { ok: timingSafeEqualStr(actual, expected), needsUpgrade: false };
  }
  const legacy = crypto.createHash('sha256').update(`${salt}:${String(secret)}`).digest('hex');
  const ok = timingSafeEqualStr(legacy, raw);
  return { ok, needsUpgrade: ok };
}

function getClientHash(req) {
  const ip = String(req.headers['cf-connecting-ip'] || (req.headers['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || 'local').trim();
  return crypto.createHash('sha256').update(`client:${ip}`).digest('hex').slice(0, 24);
}

function getAccessEmail(req) {
  return String(req.headers['cf-access-authenticated-user-email'] || '').trim().toLowerCase();
}

function checkAuthLock(keys) {
  const now = Date.now();
  let maxRetry = 0;
  for (const key of keys) {
    const row = authBuckets.get(key);
    if (row && row.lockedUntil > now) {
      const sec = Math.ceil((row.lockedUntil - now) / 1000);
      if (sec > maxRetry) maxRetry = sec;
    }
  }
  return maxRetry;
}

function recordAuthFailure(key, thresholds = { t1: 5, l1: 300, t2: 8, l2: 900, t3: 10, l3: 1800 }) {
  const now = Date.now();
  const row = authBuckets.get(key);
  const prev = row && (now - row.updatedAt < 3600 * 1000) ? row.failures : 0;
  const failures = prev + 1;
  let lockSec = 0;
  if (failures >= thresholds.t3) lockSec = thresholds.l3;
  else if (failures >= thresholds.t2) lockSec = thresholds.l2;
  else if (failures >= thresholds.t1) lockSec = thresholds.l1;
  authBuckets.set(key, { failures, lockedUntil: lockSec > 0 ? now + lockSec * 1000 : 0, updatedAt: now });
  return { failures, lockSec };
}

function clearAuthFailures(keys) {
  for (const k of keys) authBuckets.delete(k);
}

function checkWindowRateLimit(key, maxHits, windowMs) {
  const now = Date.now();
  const row = authBuckets.get(key);
  const inWindow = row && (now - row.updatedAt < windowMs);
  const count = inWindow ? row.failures : 0;
  if (count >= maxHits) {
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((row.updatedAt + windowMs - now) / 1000)) };
  }
  authBuckets.set(key, { failures: count + 1, lockedUntil: 0, updatedAt: inWindow ? row.updatedAt : now });
  return { allowed: true, retryAfterSec: 0 };
}

function formatRetryMessage(retryAfterSec) {
  if (retryAfterSec >= 60) {
    const mins = Math.ceil(retryAfterSec / 60);
    return `Demasiados intentos fallidos. Espera ${mins} ${mins === 1 ? 'minuto' : 'minutos'} antes de volver a intentarlo.`;
  }
  return `Demasiados intentos fallidos. Espera ${retryAfterSec} segundos antes de volver a intentarlo.`;
}

function resolveDateCutoff(range) {
  return core.resolveDateCutoff(range);
}

function createInitialDb() {
  const salt = crypto.randomBytes(16).toString('hex');
  return {
    version: 1,
    config: {
      aulaName: 'Mi aula',
      subtitle: '2.º ciclo de Primaria',
      pinEnabled: true,
      pinSalt: salt,
      pinHash: hashPin('1234', salt),
      isDefaultPin: true,
      sessionTtlHours: 8,
      classCodeEnabled: false,
      classCodeSalt: '',
      classCodeHash: '',
      allowGuestStudents: true,
      allowedTeacherEmail: ''
    },
    students: DEFAULT_STUDENTS.map(s => ({ ...s })),
    apps: BUILT_IN_APPS.map(a => ({ ...a, visible: true, builtIn: true })),
    sessions: []
  };
}

function loadDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    saveDb(initial, true);
    return initial;
  }
  try {
    const raw = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    // Ensure all built-in apps exist and prune any deprecated built-in entries
    const builtInIds = new Set(BUILT_IN_APPS.map(a => a.id));
    raw.apps = (raw.apps || []).filter(a => !a.builtIn || builtInIds.has(a.id));
    const byId = new Map(raw.apps.map(a => [a.id, a]));
    for (const bi of BUILT_IN_APPS) {
      if (!byId.has(bi.id)) {
        raw.apps.push({ ...bi, visible: true, builtIn: true });
      } else {
        const existing = byId.get(bi.id);
        if(existing.builtIn)existing.description=bi.description;
        if (!existing.courses && bi.courses) existing.courses = bi.courses;
      }
    }
    raw.students = Array.isArray(raw.students) ? raw.students : DEFAULT_STUDENTS.map(s => ({ ...s }));
    raw.sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
    return raw;
  } catch (err) {
    throw new Error('No se pudo leer la base. Se conserva el original. ' + err.message);
  }
}

let lastBackupAt = 0;
let saveTimer = null;
let saveDirty = false;
let saveChain = Promise.resolve();

function saveDbSync(data) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data), 'utf8');
  const now = Date.now();
  if (fs.existsSync(DB_PATH) && !process.env.AULA_DB_PATH && (now - lastBackupAt > 5 * 60 * 1000)) {
    fs.copyFileSync(DB_PATH, DB_PATH + '.bak');
    lastBackupAt = now;
  }
  fs.renameSync(tmpPath, DB_PATH);
  saveDirty = false;
}

function flushSaveDbAsync() {
  if (!saveDirty || !db) return saveChain;
  saveDirty = false;
  const serialized = JSON.stringify(db);
  saveChain = saveChain.then(async () => {
    await fs.promises.mkdir(path.dirname(DB_PATH), { recursive: true });
    const tmpPath = `${DB_PATH}.tmp`;
    await fs.promises.writeFile(tmpPath, serialized, 'utf8');
    const now = Date.now();
    if (!process.env.AULA_DB_PATH && (now - lastBackupAt > 5 * 60 * 1000)) {
      try {
        await fs.promises.copyFile(DB_PATH, DB_PATH + '.bak');
        lastBackupAt = now;
      } catch {}
    }
    await fs.promises.rename(tmpPath, DB_PATH);
  }).catch(err => {
    console.error('Error guardando base de datos local:', err);
  });
  return saveChain;
}

function saveDb(data, immediate = false) {
  if (data) db = data;
  saveDirty = true;
  if (immediate) {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    saveDbSync(db);
    return;
  }
  if (!saveTimer) {
    saveTimer = setTimeout(() => {
      saveTimer = null;
      flushSaveDbAsync();
    }, 350);
    if (typeof saveTimer.unref === 'function') saveTimer.unref();
  }
}

let db = null;

function generateShortCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const activeCodes = new Set(db.sessions.map(s => s.code));
  for (let i = 0; i < 60; i++) {
    let code = '';
    for (let j = 0; j < 3; j++) code += letters[crypto.randomInt(letters.length)];
    code += '-';
    for (let j = 0; j < 3; j++) code += digits[crypto.randomInt(digits.length)];
    if (!activeCodes.has(code)) return code;
  }
  return `AUL-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

function isSecureRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https' || Boolean(req.socket?.encrypted);
}

function cookieFlagsFor(req) {
  return `HttpOnly; Path=/; SameSite=Lax${isSecureRequest(req) ? '; Secure' : ''}`;
}

function pruneExpiredMap(map) {
  const now = Date.now();
  for (const [k, exp] of map.entries()) {
    if (exp < now) map.delete(k);
  }
}

function deriveCoursesFromCycle(cycle) {
  const text = String(cycle || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const has3 = /\b3[.º°o]/.test(text);
  const has4 = /\b4[.º°o]/.test(text);
  if (has3 && !has4) return ['3.º'];
  if (has4 && !has3) return ['4.º'];
  return ['3.º', '4.º'];
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return cookies;
}

function isSameOriginMutation(req, parsedUrl) {
  const method = String(req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') return false;
  const origin = String(req.headers.origin || '').trim();
  if (origin) {
    try {
      const originUrl = new URL(origin);
      const reqHost = String(req.headers.host || parsedUrl.host || '').toLowerCase();
      if (originUrl.host.toLowerCase() !== reqHost) return false;
    } catch {
      return false;
    }
  }
  return true;
}

function isTeacherAuthenticated(req) {
  const accessEmail = getAccessEmail(req);
  const allowed = (db.config.allowedTeacherEmail || '').trim().toLowerCase();
  if (allowed && accessEmail !== allowed) return false;
  if (!db.config.pinEnabled) return true;
  const cookies = parseCookies(req);
  const sid = cookies.aula_docente;
  if (!sid) return false;
  const expiresAt = teacherCookies.get(sid);
  if (!expiresAt || expiresAt < Date.now()) {
    teacherCookies.delete(sid);
    return false;
  }
  return true;
}

function isClassroomUnlocked(req) {
  if (!db.config.classCodeEnabled || !db.config.classCodeHash) return true;
  if (isTeacherAuthenticated(req)) return true;
  const cookies = parseCookies(req);
  const sid = cookies.aula_clase;
  if (!sid) return false;
  const expiresAt = classroomCookies.get(sid);
  if (!expiresAt || expiresAt < Date.now()) {
    classroomCookies.delete(sid);
    return false;
  }
  return true;
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    ...extraHeaders
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Cuerpo demasiado grande'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('JSON no válido'));
      }
    });
    req.on('error', reject);
  });
}

function safeExternalUrl(value) {
  const parsed = new URL(String(value || '').trim());
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('Enlace no válido. Usa una dirección http:// o https://');
  }
  return parsed.href;
}

function summarizeSession(session) {
  const events = Array.isArray(session.events) ? session.events : [];
  let attempts = 0;
  let correct = 0;
  let hints = 0;
  let reveals = 0;
  const tasks = new Set();

  for (const ev of events) {
    if (ev.taskId && ev.taskId !== 'session') tasks.add(ev.taskId);
    if (ev.kind === 'attempt') {
      attempts++;
      if (ev.correct) correct++;
    } else if (ev.kind === 'hint') {
      hints++;
    } else if (ev.kind === 'reveal') {
      reveals++;
    }
  }

  const now = Date.now();
  const expired = new Date(session.expiresAt).getTime() < now;
  const status = session.endedAt ? 'finalizada' : (expired ? 'caducada' : 'activa');

  return {
    token: session.token,
    code: session.code,
    app: session.app,
    appTitle: session.appTitle,
    students: session.students,
    createdAt: session.createdAt,
    expiresAt: session.expiresAt,
    endedAt: session.endedAt || null,
    lastActivityAt: session.lastActivityAt || session.createdAt,
    activeMs: session.activeMs || 0,
    status,
    attempts,
    correct,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    hints,
    reveals,
    taskCount: tasks.size
  };
}

function buildSessionTasks(session) {
  const map = new Map();
  const order = [];
  for (const ev of session.events || []) {
    if (ev.kind === 'heartbeat' || ev.kind === 'end') continue;
    const key = ev.taskId || `ev-${ev.id}`;
    if (!map.has(key)) {
      const entry = {
        taskId: key,
        mode: ev.mode || 'general',
        level: ev.level || '',
        prompt: ev.prompt || 'Actividad sin enunciado',
        attempts: [],
        hints: 0,
        revealed: false,
        skipped: false,
        solved: false,
        assisted: false,
        taskMs: 0,
        startedAt: ev.clientAt || ev.receivedAt
      };
      map.set(key, entry);
      order.push(entry);
    }
    const item = map.get(key);
    if (ev.prompt && item.prompt === 'Actividad sin enunciado') item.prompt = ev.prompt;
    if (ev.level && !item.level) item.level = ev.level;
    if (ev.taskMs > item.taskMs) item.taskMs = ev.taskMs;
    if (ev.assisted) item.assisted = true;

    if (ev.kind === 'written') {
      item.written = String(ev.answer || '');
    } else if (ev.kind === 'attempt') {
      item.attempts.push({
        answer: ev.answer || '',
        correct: Boolean(ev.correct), assisted: Boolean(ev.assisted),
        at: ev.clientAt || ev.receivedAt,
        taskMs: ev.taskMs || 0
      });
      if (ev.correct) item.solved = true;
    } else if (ev.kind === 'hint') {
      item.hints++;
      item.assisted = true;
    } else if (ev.kind === 'reveal') {
      item.revealed = true;
      item.assisted = true;
    } else if (ev.kind === 'skip') {
      item.skipped = true;
    }
  }
  return order;
}

function csvEscape(val) {
  let s = String(val ?? '');
  if (/^[\s\t\r]*[=+@-]/.test(s)) s = `'${s}`;
  if (/[",\r\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function serveStatic(req, res, pathname) {
  let targetPath = pathname;
  if (targetPath === '/' || targetPath === '') targetPath = '/index.html';
  else if (targetPath === '/abrir') targetPath = '/abrir.html';
  else if (targetPath === '/docente') targetPath = '/docente.html';
  else if (targetPath === '/demostracion') targetPath = '/demostracion.html';

  let decoded;
  try {
    decoded = decodeURIComponent(targetPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Ruta no válida');
    return;
  }

  let filePath = path.resolve(PUBLIC_DIR, '.' + path.posix.normalize('/' + decoded.replace(/\\/g, '/')));
  if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Acceso denegado');
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    if (!pathname.endsWith('/')) {
      const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
      res.writeHead(301, { Location: pathname + '/' + qs });
      res.end();
      return;
    }
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    const custom404 = path.join(PUBLIC_DIR, '404.html');
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' });
    if (fs.existsSync(custom404)) {
      fs.createReadStream(custom404).pipe(res);
    } else {
      res.end('<!doctype html><html lang="es"><meta charset="utf-8"><title>No encontrado · Mi aula</title><body style="font-family:system-ui;padding:48px;background:#f8f7f0;color:#173e39"><h1>Página no encontrada</h1><p><a href="/" style="color:#1c6759;font-weight:700">← Volver a Mi aula</a></p></body></html>');
    }
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const allowMic = String(pathname || '').startsWith('/apps/expresion-oral/');
  const allowCamera = targetPath === '/index.html';
  const permissionsPolicy = allowMic
    ? 'camera=(), microphone=(self), geolocation=(), payment=(), usb=()'
    : allowCamera
      ? 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()'
      : 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': ext === '.webp' || ext === '.png' || ext === '.svg' ? 'public, max-age=86400' : 'no-cache',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': permissionsPolicy,
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'"
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();

    if (!isSameOriginMutation(req, parsedUrl)) {
      return sendJson(res, 403, { error: 'Solicitud bloqueada por origen no permitido.' });
    }

    // Short code direct redirect: /codigo/ABC-123
    if (method === 'GET' && pathname.startsWith('/codigo/')) {
      const raw = decodeURIComponent(pathname.slice('/codigo/'.length)).trim().toUpperCase().replace(/\s+/g, '');
      const code = raw.includes('-') ? raw : (raw.length === 6 ? `${raw.slice(0, 3)}-${raw.slice(3)}` : raw);
      const session = db.sessions.find(s => s.code === code);
      if (!session || session.endedAt || new Date(session.expiresAt).getTime() < Date.now()) {
        res.writeHead(302, { Location: '/?codigo_invalido=1' });
        res.end();
        return;
      }
      const activity = parsedUrl.searchParams.get('actividad');
      const suffix = activity ? '&actividad=' + encodeURIComponent(activity) : '';
      const dest = `/apps/${encodeURIComponent(session.plan ? 'guia' : session.app)}/?aula=1${suffix}#sesion=${encodeURIComponent(session.token)}`;
      res.writeHead(302, { Location: dest });
      res.end();
      return;
    }

    // ---- PUBLIC API ----
    if (method === 'GET' && pathname === '/api/apps') {
      const showAll = parsedUrl.searchParams.get('all') === '1' && isTeacherAuthenticated(req);
      const apps = showAll ? db.apps : db.apps.filter(a => a.visible !== false);
      return sendJson(res, 200, {
        aulaName: db.config.aulaName,
        subtitle: db.config.subtitle || '2.º ciclo de Primaria',
        apps
      });
    }

    if (method === 'GET' && pathname === '/api/profile') {
      const classCodeRequired = Boolean(db.config.classCodeEnabled && db.config.classCodeHash);
      const allowGuestStudents = db.config.allowGuestStudents !== false;
      const unlocked = isClassroomUnlocked(req);
      if (!unlocked) {
        return sendJson(res, 200, {
          aulaName: db.config.aulaName,
          sessionTtlHours: db.config.sessionTtlHours || 8,
          classCodeRequired: true,
          unlocked: false,
          allowGuestStudents,
          students: [],
          roster: []
        });
      }
      return sendJson(res, 200, {
        aulaName: db.config.aulaName,
        sessionTtlHours: db.config.sessionTtlHours || 8,
        classCodeRequired,
        unlocked: true,
        allowGuestStudents,
        students: db.students.map(s => (typeof s === 'string' ? s : s.name)),
        roster: db.students.map(s => (typeof s === 'string' ? { name: s, course: '' } : s))
      });
    }

    if (method === 'POST' && pathname === '/api/classroom/unlock') {
      if (!db.config.classCodeEnabled || !db.config.classCodeHash) {
        return sendJson(res, 200, { ok: true });
      }
      const clientHash = getClientHash(req);
      const lockKeys = [`class:${clientHash}`];
      const retryAfter = checkAuthLock(lockKeys);
      if (retryAfter > 0) {
        return sendJson(res, 429, { error: formatRetryMessage(retryAfter) }, { 'Retry-After': String(retryAfter) });
      }
      const body = await readJsonBody(req);
      const code = String(body.code || '').trim();
      const { ok, needsUpgrade } = verifySecret(code, db.config.classCodeSalt, db.config.classCodeHash);
      if (!ok) {
        const resLock = recordAuthFailure(`class:${clientHash}`);
        if (resLock.lockSec > 0) {
          return sendJson(res, 429, { error: formatRetryMessage(resLock.lockSec) }, { 'Retry-After': String(resLock.lockSec) });
        }
        return sendJson(res, 401, { error: 'Clave de aula incorrecta. Inténtalo de nuevo.' });
      }
      clearAuthFailures(lockKeys);
      if (needsUpgrade) {
        db.config.classCodeHash = hashPin(code, db.config.classCodeSalt);
        saveDb(db);
      }
      pruneExpiredMap(classroomCookies);
      const sid = crypto.randomBytes(24).toString('base64url');
      const ttlSec = 30 * 24 * 3600;
      classroomCookies.set(sid, Date.now() + ttlSec * 1000);
      return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `aula_clase=${sid}; ${cookieFlagsFor(req)}; Max-Age=${ttlSec}` });
    }

    if (method === 'POST' && pathname === '/api/sessions') {
      if (!isClassroomUnlocked(req)) {
        return sendJson(res, 403, { error: 'Introduce la clave de aula antes de iniciar una sesión registrada.' });
      }
      const clientHash = getClientHash(req);
      const rate = checkWindowRateLimit(`sess:${clientHash}`, core.SESSION_LIMITS.individual, core.SESSION_LIMITS.windowMs);
      if (!rate.allowed) {
        return sendJson(res, 429, { error: 'Se han creado demasiadas sesiones seguidas desde esta red. Espera unos minutos.' }, { 'Retry-After': String(rate.retryAfterSec) });
      }

      const body = await readJsonBody(req);
      const appId = String(body.app || '').trim();
      const appObj = db.apps.find(a => a.id === appId && a.builtIn);
      if (!appObj) {
        return sendJson(res, 400, { error: 'Aplicación no válida.' });
      }
      let students = Array.isArray(body.students)
        ? [...new Set(body.students.map(s => String(s).trim().slice(0, 60)).filter(Boolean))].slice(0, 12)
        : [];
      if (!students.length) {
        return sendJson(res, 400, { error: 'Selecciona al menos un alumno o alumna.' });
      }
      if (db.config.allowGuestStudents === false) {
        const byLower = new Map(db.students.map(s => {
          const n = typeof s === 'string' ? s : s.name;
          return [n.toLocaleLowerCase('es'), n];
        }));
        const matched = [];
        for (const name of students) {
          const canonical = byLower.get(name.toLocaleLowerCase('es'));
          if (!canonical) {
            return sendJson(res, 400, { error: 'Solo pueden participar alumnos incluidos en la lista oficial de clase.' });
          }
          matched.push(canonical);
        }
        students = [...new Set(matched)];
      }

      const token = crypto.randomBytes(18).toString('base64url');
      const code = generateShortCode();
      const now = new Date();
      const ttlHours = Math.max(1, Math.min(24, Number(db.config.sessionTtlHours) || 8));
      const expiresAt = new Date(now.getTime() + ttlHours * 3600 * 1000);

      const session = {
        token,
        code,
        app: appObj.id,
        appTitle: appObj.title,
        students,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        lastActivityAt: now.toISOString(),
        endedAt: null,
        activeMs: 0,
        events: []
      };

      db.sessions.unshift(session);
      saveDb(db);

      return sendJson(res, 201, {
        token,
        code,
        app: appObj.id,
        appTitle: appObj.title,
        students,
        expiresAt: session.expiresAt,
        ttlHours
      });
    }

    if (method === 'POST' && pathname === '/api/sessions/batch') {
      if (!isClassroomUnlocked(req)) {
        return sendJson(res, 403, { error: 'Introduce la clave de aula antes de preparar sesiones.' });
      }
      const clientHash = getClientHash(req);
      const rate = checkWindowRateLimit(`batch:${clientHash}`, core.SESSION_LIMITS.batch, core.SESSION_LIMITS.windowMs);
      if (!rate.allowed) {
        return sendJson(res, 429, { error: 'Has preparado demasiados lotes seguidos desde esta red. Espera unos minutos.' }, { 'Retry-After': String(rate.retryAfterSec) });
      }

      const body = await readJsonBody(req);
      const appId = String(body.app || '').trim();
      const appObj = db.apps.find(a => a.id === appId && a.builtIn);
      if (!appObj) {
        return sendJson(res, 400, { error: 'Aplicación no válida.' });
      }

      const rawGroups = Array.isArray(body.groups) ? body.groups.slice(0, 32) : [];
      if (!rawGroups.length) {
        return sendJson(res, 400, { error: 'Selecciona al menos un alumno o grupo.' });
      }

      const byLower = new Map(db.students.map(s => {
        const n = typeof s === 'string' ? s : s.name;
        return [n.toLocaleLowerCase('es'), n];
      }));

      const cleanGroups = [];
      for (const grp of rawGroups) {
        let members = Array.isArray(grp)
          ? [...new Set(grp.map(s => String(s).trim().slice(0, 60)).filter(Boolean))].slice(0, 12)
          : [];
        if (!members.length) continue;
        if (db.config.allowGuestStudents === false) {
          const matched = [];
          for (const name of members) {
            const canonical = byLower.get(name.toLocaleLowerCase('es'));
            if (!canonical) {
              return sendJson(res, 400, { error: 'Solo pueden participar alumnos incluidos en la lista oficial de clase.' });
            }
            matched.push(canonical);
          }
          members = [...new Set(matched)];
        }
        cleanGroups.push(members);
      }

      if (!cleanGroups.length) {
        return sendJson(res, 400, { error: 'Selecciona al menos un alumno o grupo.' });
      }

      const now = new Date();
      const ttlHours = Math.max(1, Math.min(24, Number(db.config.sessionTtlHours) || 8));
      const expiresAt = new Date(now.getTime() + ttlHours * 3600 * 1000).toISOString();
      const nowIso = now.toISOString();
      const created = [];

      for (const students of cleanGroups) {
        const token = crypto.randomBytes(18).toString('base64url');
        const code = generateShortCode();
        const session = {
          token,
          code,
          app: appObj.id,
          appTitle: appObj.title,
          students,
          createdAt: nowIso,
          expiresAt,
          lastActivityAt: nowIso,
          endedAt: null,
          activeMs: 0,
          events: []
        };
        db.sessions.unshift(session);
        created.push({
          token,
          code,
          students,
          expiresAt,
          directUrl: `/apps/${encodeURIComponent(appObj.id)}/?aula=1#sesion=${encodeURIComponent(token)}`,
          shortUrl: `/codigo/${encodeURIComponent(code)}`
        });
      }

      saveDb(db);
      return sendJson(res, 201, {
        app: appObj.id,
        appTitle: appObj.title,
        ttlHours,
        sessions: created
      });
    }

    if (method === 'GET' && pathname === '/api/sessions/resolve') {
      const code = String(parsedUrl.searchParams.get('code') || '').trim().toUpperCase().replace(/\s+/g, '');
      const normalized = code.includes('-') ? code : (code.length === 6 ? `${code.slice(0, 3)}-${code.slice(3)}` : code);
      const session = db.sessions.find(s => s.code === normalized);
      if (!session) {
        return sendJson(res, 404, { error: 'No encontramos ninguna sesión con ese código.' });
      }
      if (session.endedAt) {
        return sendJson(res, 410, { error: 'Esta sesión ya ha terminado.' });
      }
      if (new Date(session.expiresAt).getTime() < Date.now()) {
        return sendJson(res, 410, { error: 'Este código ha caducado. Pide uno nuevo al docente.' });
      }
      return sendJson(res, 200, {
        code: session.code,
        app: session.app,
        appTitle: session.appTitle,
        students: session.students,
        url: `/apps/${encodeURIComponent(session.plan ? 'guia' : session.app)}/?aula=1#sesion=${encodeURIComponent(session.token)}`
      });
    }

    if (method === 'GET' && pathname === '/api/sessions/info') {
      const token = String(parsedUrl.searchParams.get('token') || '').trim();
      const session = db.sessions.find(s => s.token === token);
      if (!session) {
        return sendJson(res, 404, { error: 'Sesión no encontrada.' });
      }
      return sendJson(res, 200, {
        code: session.code,
        app: session.app,
        appTitle: session.appTitle,
        students: session.students,
        plan:session.plan, comfort:session.students.length===1 ? plans.reading(plans.localStore(db,saveDb).get('profile',session.students[0]),session.app) : undefined,
        expiresAt: session.expiresAt,
        endedAt: session.endedAt
      });
    }

    if(method==='POST' && pathname==='/api/passport'){
      return sendJson(res,200,await learning.passport(db,saveDb,await readJsonBody(req)));
    }
    if(method==='POST' && (pathname==='/api/pulse'||pathname==='/api/route')){
      const b=await readJsonBody(req);
      const store=plans.localStore(db,saveDb);
      if(pathname==='/api/route')return sendJson(res,200,await plans.route(store,b));
      const session=db.sessions.find(s=>s.token===b.token);
      return sendJson(res,200,await plans.pulse(store,session,b));
    }

    if (method === 'POST' && pathname === '/api/events') {
      const body = await readJsonBody(req);
      const token = String(body.token || '').trim();
      const incoming = Array.isArray(body.events) ? body.events : [];
      const session = db.sessions.find(s => s.token === token);
      if (!session) {
        return sendJson(res, 403, { error: 'La sesión no existe o ha sido eliminada.' });
      }
      if (session.endedAt) {
        const ids=incoming.slice(0,50).filter(e=>e?.id && e.kind!=='heartbeat').map(e=>String(e.id));
        if(ids.length && ids.every(id=>session.events.some(e=>e.id===id))) return sendJson(res,200,{saved:incoming.slice(0,50).map(e=>e?.id)});
        return sendJson(res, 403, { error: 'Esta sesión ya se cerró.' });
      }
      if (new Date(session.expiresAt).getTime() < Date.now()) {
        return sendJson(res, 403, { error: 'El tiempo de la sesión ha expirado.' });
      }

      if (Date.parse(session.plan?.start)>Date.now()) return sendJson(res,425,{error:'La tarea aún no ha comenzado.'});
      const existingIds = new Set(session.events.map(e => e.id));
      const saved = [];
      const nowIso = new Date().toISOString();

      for (const ev of incoming.slice(0, 50)) {
        if (!ev || !ev.id) continue;
        const id = String(ev.id).slice(0, 100);
        saved.push(id);
        if (existingIds.has(id)) continue;
        existingIds.add(id);

        const cleanEvent = {
          id,
          kind: String(ev.kind || 'heartbeat').slice(0, 32),
          taskId: String(ev.taskId || 'session').slice(0, 100),
          mode: String(ev.mode || '').slice(0, 64),
          level: String(ev.level || '').slice(0, 120),
          prompt: String(ev.prompt || '').slice(0, 500),
          answer: String(ev.answer || '').slice(0, 1200),
          correct: ev.correct === null || ev.correct === undefined ? null : Boolean(ev.correct),
          assisted: Boolean(ev.assisted),
          taskMs: Math.max(0, Number(ev.taskMs) || 0),
          activeMs: Math.max(0, Number(ev.activeMs) || 0),
          clientAt: String(ev.clientAt || nowIso),
          receivedAt: nowIso
        };

        if (cleanEvent.activeMs > (session.activeMs || 0)) {
          session.activeMs = cleanEvent.activeMs;
        }
        session.lastActivityAt = nowIso;

        if (cleanEvent.kind === 'end') {
          session.endedAt = nowIso;
        }
        if (cleanEvent.kind !== 'heartbeat') {
          session.events.push(cleanEvent);
        }
      }

      saveDb(db);
      return sendJson(res, 200, { saved });
    }

    // ---- TEACHER AUTH API ----
    if (method === 'GET' && pathname === '/api/teacher/status') {
      return sendJson(res, 200, {
        authenticated: isTeacherAuthenticated(req),
        pinEnabled: Boolean(db.config.pinEnabled),
        isDefaultPin: Boolean(db.config.isDefaultPin),
        aulaName: db.config.aulaName,
        accessEmail: getAccessEmail(req) || null
      });
    }

    if (method === 'POST' && pathname === '/api/teacher/login') {
      const accessEmail = getAccessEmail(req);
      const allowedEmail = (db.config.allowedTeacherEmail || '').trim().toLowerCase();
      if (allowedEmail && accessEmail !== allowedEmail) {
        return sendJson(res, 403, { error: 'Tu cuenta de Cloudflare Access no está autorizada para este panel.' });
      }
      const clientHash = getClientHash(req);
      const ipKey = `login:${clientHash}`;
      const retryAfter = checkAuthLock([ipKey]);
      if (retryAfter > 0) {
        return sendJson(res, 429, { error: formatRetryMessage(retryAfter) }, { 'Retry-After': String(retryAfter) });
      }
      const body = await readJsonBody(req);
      const pin = String(body.pin || '').trim();
      const { ok, needsUpgrade } = db.config.pinEnabled
        ? verifySecret(pin, db.config.pinSalt, db.config.pinHash)
        : { ok: true, needsUpgrade: false };
      if (db.config.pinEnabled && !ok) {
        const ipRes = recordAuthFailure(ipKey, { t1: 5, l1: 300, t2: 8, l2: 900, t3: 10, l3: 1800 });
        if (ipRes.lockSec > 0) {
          return sendJson(res, 429, { error: formatRetryMessage(ipRes.lockSec) }, { 'Retry-After': String(ipRes.lockSec) });
        }
        return sendJson(res, 401, { error: 'PIN incorrecto. Inténtalo de nuevo.' });
      }
      clearAuthFailures([ipKey]);
      if (needsUpgrade && pin) {
        db.config.pinHash = hashPin(pin, db.config.pinSalt);
        saveDb(db);
      }
      pruneExpiredMap(teacherCookies);
      const sid = crypto.randomBytes(24).toString('base64url');
      teacherCookies.set(sid, Date.now() + 12 * 3600 * 1000);
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': `aula_docente=${sid}; ${cookieFlagsFor(req)}; Max-Age=43200` }
      );
    }

    if (method === 'POST' && pathname === '/api/teacher/logout') {
      const cookies = parseCookies(req);
      if (cookies.aula_docente) teacherCookies.delete(cookies.aula_docente);
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': `aula_docente=; ${cookieFlagsFor(req)}; Max-Age=0` }
      );
    }

    // Protected teacher endpoints
    if (pathname.startsWith('/api/teacher/')) {
      if (!isTeacherAuthenticated(req)) {
        return sendJson(res, 401, { error: 'Inicia sesión con el PIN docente.' });
      }

      if(method==='GET' && pathname==='/api/teacher/station-report'){
        const codes=await plans.roomCodes(plans.localStore(db,saveDb),parsedUrl.searchParams.get('key'));
        const rows=db.sessions.filter(s=>codes.includes(s.code)).map(s=>{
          const {correct,attempts}=summarizeSession(s);
          return {code:s.code,ended:s.endedAt,correct,attempts};
        });
        return sendJson(res,200,{rows});
      }

      if(pathname==='/api/teacher/history'&&method==='GET'){
        return sendJson(res,200,await learning.history(db,saveDb,parsedUrl.searchParams.get('student'),parsedUrl.searchParams.get('map')==='1'));
      }
      if(pathname==='/api/teacher/book'&&['GET','PUT'].includes(method)){
        try{return sendJson(res,200,await learning.book(db,saveDb,method==='PUT'?await readJsonBody(req):null));}
        catch(e){return sendJson(res,400,{error:e.message});}
      }
      if (pathname === '/api/teacher/planning' && ['GET','PUT'].includes(method)) {
        try {
          const result = await plans.planner({
            method, body: method==='PUT' ? await readJsonBody(req) : {},
            store: plans.localStore(db,saveDb), apps: db.apps, students: db.students, hours: db.config.sessionTtlHours || 8,
            async history(name){
              const helped=await learning.supportLookup(db,saveDb);
              return db.sessions.filter(s=>s.students.length===1 && s.students[0]===name && !plans.localStore(db,saveDb).get('exclude',s.token))
                .flatMap(s=>s.events.filter(e=>['attempt','reveal'].includes(e.kind)).map(e=>({session:s.token,task:e.taskId,mode:e.mode,prompt:e.prompt,kind:e.kind,at:e.receivedAt,ok:e.correct,help:e.assisted||helped(s.code,e.taskId)})))
                .sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)).slice(0,1000);
            },
            async control(token,action) {
              const end=action==='finish';
              const s=db.sessions.find(s=>s.token===token);
              if(!s||s.endedAt) throw Error('Esta sesión ya terminó.');
              if(end) s.endedAt=new Date().toISOString();
              else s.expiresAt=new Date(Date.parse(s.expiresAt)+300000).toISOString();
              saveDb(db);
            },
            async issue(name,app,plan) {
              const now = new Date().toISOString();
              const token = crypto.randomBytes(18).toString('base64url'), code = generateShortCode();
              db.sessions.unshift({token,code,plan,app:app.id,appTitle:app.title,students:[name],createdAt:now,
                expiresAt:plan.end,lastActivityAt:now,endedAt:null,activeMs:0,events:[]});
              saveDb(db);
              return {name,code,title:plan.title,end:plan.end};
            }
          });
          return sendJson(res,200,result);
        } catch (e) {
          return sendJson(res,400,{error:e.message});
        }
      }

      if (method === 'GET' && pathname === '/api/teacher/dashboard') {
        const range = parsedUrl.searchParams.get('range') || 'all';
        const cutoffIso = resolveDateCutoff(range);
        const scopedSessions = cutoffIso
          ? db.sessions.filter(s => (s.createdAt || '') >= cutoffIso)
          : db.sessions;
        const summaries = scopedSessions.map(s=>({...summarizeSession(s),excluded:!!plans.localStore(db,saveDb).get('exclude',s.token)}));

        const weakMap = new Map();
        for (const rawSession of scopedSessions) {
          if (plans.localStore(db,saveDb).get('exclude',rawSession.token)) continue;
          for (const ev of rawSession.events || []) {
            if (ev.kind !== 'attempt') continue;
            const key = `${rawSession.app}\0${ev.mode || ''}\0${ev.level || ''}`;
            if (!weakMap.has(key)) {
              weakMap.set(key, {
                app: rawSession.app,
                appTitle: rawSession.appTitle,
                mode: ev.mode || '',
                level: ev.level || '',
                attempts: 0,
                correct: 0
              });
            }
            const item = weakMap.get(key);
            item.attempts++;
            if (ev.correct) item.correct++;
          }
        }

        const page = Number(parsedUrl.searchParams.get('page')) || 1;
        const pageSize = Number(parsedUrl.searchParams.get('pageSize')) || 50;
        const filters = {
          student: parsedUrl.searchParams.get('student') || '',
          app: parsedUrl.searchParams.get('app') || '',
          status: parsedUrl.searchParams.get('status') || ''
        };

        const aggregated = core.aggregateDashboard({
          summaries,
          students: db.students,
          weakRows: [...weakMap.values()],
          page,
          pageSize,
          filters
        });

        await plans.enrich(plans.localStore(db,saveDb),aggregated.liveSessions);
        return sendJson(res, 200, {
          range,
          accessEmail: getAccessEmail(req) || null,
          config: {
            aulaName: db.config.aulaName,
            subtitle: db.config.subtitle || '2.º ciclo de Primaria',
            pinEnabled: Boolean(db.config.pinEnabled),
            isDefaultPin: Boolean(db.config.isDefaultPin),
            sessionTtlHours: db.config.sessionTtlHours || 8,
            classCodeEnabled: Boolean(db.config.classCodeEnabled && db.config.classCodeHash),
            allowGuestStudents: db.config.allowGuestStudents !== false,
            allowedTeacherEmail: db.config.allowedTeacherEmail || ''
          },
          ...aggregated, // Enriched with controls for active sessions
          students: db.students,
          apps: db.apps
        });
      }

      if (method === 'GET' && pathname === '/api/teacher/student-report') {
        const studentName = String(parsedUrl.searchParams.get('student') || '').trim();
        if (!studentName) {
          return sendJson(res, 400, { error: 'Indica el nombre del alumno.' });
        }
        const range = parsedUrl.searchParams.get('range') || 'all';
        const cutoffIso = resolveDateCutoff(range);
        const scopedSessions = (cutoffIso
          ? db.sessions.filter(s => (s.createdAt || '') >= cutoffIso)
          : db.sessions
        ).filter(s => s.students.length===1 && s.students.includes(studentName) && !plans.localStore(db,saveDb).get('exclude',s.token));

        const summaries = scopedSessions.map(summarizeSession);
        const helped=await learning.supportLookup(db,saveDb);
        const attemptEvents = [], readingEvents=[];
        for (const rawSession of scopedSessions) {
          for (const ev of rawSession.events || []) {
            if(['lectura','detectives-lectura'].includes(rawSession.app))readingEvents.push({session:rawSession.token,id:ev.taskId,at:rawSession.createdAt,
              mode:ev.mode,kind:ev.kind,correct:ev.correct,assisted:ev.assisted||helped(rawSession.code,ev.taskId)});
            if (ev.kind !== 'attempt') continue;
            attemptEvents.push({
              at:rawSession.createdAt,
              app: rawSession.app,
              appTitle: rawSession.appTitle,
              mode: ev.mode || '',
              level: ev.level || '',
              correct: Boolean(ev.correct)
            });
          }
        }

        const studentRec = db.students.find(st => (typeof st === 'string' ? st : st.name) === studentName);
        const report = core.buildStudentReport({
          studentName,
          studentCourse: typeof studentRec === 'string' ? '' : (studentRec?.course || ''),
          summaries,
          attemptEvents,readingEvents,
          apps: db.apps,
          range
        });

        return sendJson(res, 200, {
          aulaName: db.config.aulaName,
          ...report
        });
      }

      if (method === 'GET' && pathname.startsWith('/api/teacher/sessions/')) {
        const token = decodeURIComponent(pathname.slice('/api/teacher/sessions/'.length));
        const session = db.sessions.find(s => s.token === token);
        if (!session) return sendJson(res, 404, { error: 'Sesión no encontrada.' });
        const tasks = await learning.annotateTasks(db,saveDb,session.code,buildSessionTasks(session));
        return sendJson(res, 200, {
          summary: summarizeSession(session),
          note:(await plans.localStore(db,saveDb).get('control',token))?.note||'',
          evidence: plans.evidence(tasks),
          tasks
        });
      }

      if (method === 'DELETE' && pathname.startsWith('/api/teacher/sessions/')) {
        const token = decodeURIComponent(pathname.slice('/api/teacher/sessions/'.length));
        const before = db.sessions.length;
        db.sessions = db.sessions.filter(s => s.token !== token);
        if(db.planning) db.planning=db.planning.filter(r=>!['exclude','pulse','control'].includes(r.kind)||r.key!==token);
        if (db.sessions.length === before) {
          return sendJson(res, 404, { error: 'Sesión no encontrada.' });
        }
        saveDb(db);
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'PUT' && pathname === '/api/teacher/students') {
        const body = await readJsonBody(req);
        if (!Array.isArray(body.students)) {
          return sendJson(res, 400, { error: 'Lista de alumnado no válida.' });
        }
        const seen = new Set();
        const cleaned = [];
        for (const item of body.students) {
          const name = String(typeof item === 'string' ? item : item?.name || '').trim().slice(0, 60);
          const course = String(typeof item === 'string' ? '' : item?.course || '').trim().slice(0, 20);
          if (!name) continue;
          const key = name.toLocaleLowerCase('es');
          if (seen.has(key)) continue;
          seen.add(key);
          cleaned.push({ name, course });
        }
        db.students = cleaned;
        saveDb(db);
        return sendJson(res, 200, { students: db.students });
      }

      if (method === 'POST' && pathname === '/api/teacher/students/rename') {
        const body = await readJsonBody(req);
        const fromRaw = String(body.from || '').trim().slice(0, 60);
        const to = String(body.to || '').trim().slice(0, 60);
        const hasCourse = typeof body.course === 'string';
        const nextCourse = hasCourse ? body.course.trim().slice(0, 20) : undefined;
        if (!fromRaw || !to) {
          return sendJson(res, 400, { error: 'Indica el nombre actual y el nuevo nombre.' });
        }

        const getName = s => (typeof s === 'string' ? s : s.name);
        const idx = db.students.findIndex(s => getName(s) === fromRaw) >= 0
          ? db.students.findIndex(s => getName(s) === fromRaw)
          : db.students.findIndex(s => getName(s).toLocaleLowerCase('es') === fromRaw.toLocaleLowerCase('es'));
        if (idx < 0) {
          return sendJson(res, 404, { error: 'Alumno no encontrado en la lista.' });
        }
        const from = getName(db.students[idx]);
        const sameIgnoreCase = from.toLocaleLowerCase('es') === to.toLocaleLowerCase('es');
        if (!sameIgnoreCase && db.students.some((s, i) => i !== idx && getName(s).toLocaleLowerCase('es') === to.toLocaleLowerCase('es'))) {
          return sendJson(res, 409, { error: `Ya existe un alumno llamado «${to}» en la lista.` });
        }

        const curCourse = typeof db.students[idx] === 'string' ? '' : (db.students[idx].course || '');
        db.students[idx] = { name: to, course: hasCourse ? nextCourse : curCourse };

        let updatedSessions = 0;
        let updatedPlanning = 0;
        if (from !== to) {
          for (const s of db.sessions) {
            if (Array.isArray(s.students) && s.students.includes(from)) {
              s.students = [...new Set(s.students.map(n => (n === from ? to : n)))];
              updatedSessions++;
            }
          }
          if (Array.isArray(db.planning)) {
            for (const row of db.planning) {
              const r = core.renameInPlanningRow(row.kind, row.key, row.value, from, to);
              if (!r.changed) continue;
              row.key = r.key;
              row.value = r.value;
              updatedPlanning++;
            }
          }
        }

        saveDb(db);
        return sendJson(res, 200, { ok: true, from, to, updated: { sessions: updatedSessions, planning: updatedPlanning } });
      }

      if (method === 'POST' && pathname === '/api/teacher/apps') {
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim().slice(0, 80);
        const area = String(body.area || 'Otras áreas').trim().slice(0, 40);
        const cycle = String(body.cycle || '2.º ciclo').trim().slice(0, 30);
        const unit = String(body.unit || '').trim().slice(0, 30);
        const description = String(body.description || '').trim().slice(0, 240);
        if (!title) return sendJson(res, 400, { error: 'Escribe el nombre de la aplicación.' });
        let externalUrl;
        try {
          externalUrl = safeExternalUrl(body.externalUrl);
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }
        const slug = 'custom-' + crypto.randomBytes(5).toString('hex');
        const newApp = {
          id: slug,
          title,
          area,
          cycle,
          courses: deriveCoursesFromCycle(cycle),
          unit,
          description: description || 'Recurso externo añadido por el docente.',
          coverType: 'custom',
          externalUrl,
          visible: true,
          builtIn: false
        };
        db.apps.push(newApp);
        saveDb(db);
        return sendJson(res, 201, { app: newApp });
      }

      if (method === 'PATCH' && pathname.startsWith('/api/teacher/apps/')) {
        const id = decodeURIComponent(pathname.slice('/api/teacher/apps/'.length));
        const appObj = db.apps.find(a => a.id === id);
        if (!appObj) return sendJson(res, 404, { error: 'Aplicación no encontrada.' });
        const body = await readJsonBody(req);
        if (typeof body.visible === 'boolean') appObj.visible = body.visible;
        saveDb(db);
        return sendJson(res, 200, { app: appObj });
      }

      if (method === 'DELETE' && pathname.startsWith('/api/teacher/apps/')) {
        const id = decodeURIComponent(pathname.slice('/api/teacher/apps/'.length));
        const appObj = db.apps.find(a => a.id === id);
        if (!appObj) return sendJson(res, 404, { error: 'Aplicación no encontrada.' });
        if (appObj.builtIn) return sendJson(res, 400, { error: 'Las aplicaciones integradas solo se pueden ocultar, no eliminar.' });
        db.apps = db.apps.filter(a => a.id !== id);
        saveDb(db);
        return sendJson(res, 200, { ok: true });
      }

      if (method === 'PUT' && pathname === '/api/teacher/config') {
        const body = await readJsonBody(req);
        if (typeof body.aulaName === 'string' && body.aulaName.trim()) {
          db.config.aulaName = body.aulaName.trim().slice(0, 60);
        }
        if (typeof body.subtitle === 'string') {
          db.config.subtitle = body.subtitle.trim().slice(0, 80);
        }
        if (typeof body.pinEnabled === 'boolean') {
          db.config.pinEnabled = body.pinEnabled;
        }
        if (body.sessionTtlHours !== undefined) {
          db.config.sessionTtlHours = Math.max(1, Math.min(24, Number(body.sessionTtlHours) || 8));
        }
        if (typeof body.allowGuestStudents === 'boolean') {
          db.config.allowGuestStudents = body.allowGuestStudents;
        }
        if (typeof body.allowedTeacherEmail === 'string') {
          db.config.allowedTeacherEmail = body.allowedTeacherEmail.trim().toLowerCase().slice(0, 120);
        }
        if (typeof body.newPin === 'string' && body.newPin.trim().length >= 4) {
          const newSalt = crypto.randomBytes(16).toString('hex');
          db.config.pinSalt = newSalt;
          db.config.pinHash = hashPin(body.newPin.trim(), newSalt);
          db.config.isDefaultPin = false;
          const currentSid = parseCookies(req).aula_docente || '';
          for (const sid of teacherCookies.keys()) {
            if (sid !== currentSid) teacherCookies.delete(sid);
          }
        }
        if (typeof body.newClassCode === 'string' && body.newClassCode.trim().length >= 4) {
          const codeSalt = crypto.randomBytes(16).toString('hex');
          db.config.classCodeSalt = codeSalt;
          db.config.classCodeHash = hashPin(body.newClassCode.trim(), codeSalt);
          db.config.classCodeEnabled = true;
          classroomCookies.clear();
        } else if (typeof body.classCodeEnabled === 'boolean') {
          if (body.classCodeEnabled && !db.config.classCodeHash) {
            return sendJson(res, 400, { error: 'Escribe una clave de aula de al menos 4 caracteres para activarla.' });
          }
          db.config.classCodeEnabled = body.classCodeEnabled;
          if (!body.classCodeEnabled) classroomCookies.clear();
        }
        saveDb(db);
        return sendJson(res, 200, {
          ok: true,
          config: {
            aulaName: db.config.aulaName,
            subtitle: db.config.subtitle,
            pinEnabled: db.config.pinEnabled,
            isDefaultPin: db.config.isDefaultPin,
            sessionTtlHours: db.config.sessionTtlHours,
            classCodeEnabled: Boolean(db.config.classCodeEnabled && db.config.classCodeHash),
            allowGuestStudents: db.config.allowGuestStudents !== false,
            allowedTeacherEmail: db.config.allowedTeacherEmail || ''
          }
        });
      }

      if (method === 'GET' && pathname === '/api/teacher/export.csv') {
        const studentFilter = parsedUrl.searchParams.get('student') || '';
        const appFilter = parsedUrl.searchParams.get('app') || '';
        const range = parsedUrl.searchParams.get('range') || 'all';
        const cutoffIso = resolveDateCutoff(range);
        const rows = [
          ['Fecha', 'Código sesión', 'Aplicación', 'Participantes', 'Modo', 'Nivel', 'Actividad', 'Respuesta', 'Acierto', 'Con ayuda', 'Tiempo (s)'].join(';')
        ];
        for (const s of db.sessions) {
          if (cutoffIso && (s.createdAt || '') < cutoffIso) continue;
          if (appFilter && s.app !== appFilter) continue;
          if (studentFilter && !s.students.includes(studentFilter)) continue;
          const attempts = (s.events || []).filter(e => e.kind === 'attempt' || e.kind === 'reveal');
          for (const ev of attempts) {
            rows.push([
              ev.clientAt || s.createdAt,
              s.code,
              s.appTitle,
              s.students.join(' + '),
              ev.mode,
              ev.level,
              ev.prompt,
              ev.kind === 'reveal' ? '[Solución revelada]' : ev.answer,
              ev.kind === 'reveal' ? 'Revelado' : (ev.correct ? 'Sí' : 'No'),
              ev.assisted ? 'Sí' : 'No',
              Math.round((ev.taskMs || 0) / 1000)
            ].map(csvEscape).join(';'));
          }
        }
        const csv = '\uFEFF' + rows.join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="mi-aula-resultados-${new Date().toISOString().slice(0, 10)}.csv"`,
          'X-Robots-Tag': 'noindex, nofollow'
        });
        res.end(csv);
        return;
      }

      if (method === 'GET' && pathname === '/api/teacher/export-additio.csv') {
        const range = parsedUrl.searchParams.get('range') || 'all';
        const scale = parsedUrl.searchParams.get('scale') === '100' ? '100' : '10';
        const cutoffIso = resolveDateCutoff(range);
        const builtInApps = db.apps.filter(a => a.builtIn);

        const byStudent = new Map();
        for (const st of db.students) {
          const name = typeof st === 'string' ? st : st.name;
          const course = typeof st === 'string' ? '' : (st.course || '');
          byStudent.set(name, { name, course, sessions: 0, attempts: 0, correct: 0, hints: 0, activeMs: 0, apps: {} });
        }

        for (const rawSession of db.sessions) {
          if (cutoffIso && (rawSession.createdAt || '') < cutoffIso) continue;
          const s = summarizeSession(rawSession);
          if (s.students.length!==1 || plans.localStore(db,saveDb).get('exclude',s.token)) continue;
          for (const studentName of s.students) {
            if (!byStudent.has(studentName)) {
              byStudent.set(studentName, { name: studentName, course: '', sessions: 0, attempts: 0, correct: 0, hints: 0, activeMs: 0, apps: {} });
            }
            const rec = byStudent.get(studentName);
            rec.sessions++;
            rec.attempts += s.attempts;
            rec.correct += s.correct;
            rec.hints += s.hints;
            rec.activeMs += s.activeMs;
            if (!rec.apps[s.app]) rec.apps[s.app] = { attempts: 0, correct: 0 };
            rec.apps[s.app].attempts += s.attempts;
            rec.apps[s.app].correct += s.correct;
          }
        }

        const formatScore = (correct, attempts) => {
          if (!attempts) return '';
          if (scale === '100') return String(Math.round((correct / attempts) * 100));
          return ((correct / attempts) * 10).toFixed(1).replace('.', ',');
        };

        const sortedStudents = [...byStudent.values()].sort((a, b) =>
          (a.course || 'ZZ').localeCompare(b.course || 'ZZ', 'es') || a.name.localeCompare(b.name, 'es')
        );

        const suffix = scale === '100' ? '(%)' : '(/10)';
        const header = [
          'Alumno',
          'Curso',
          'Sesiones',
          'Intentos',
          'Aciertos',
          'Acierto global (%)',
          'Nota global (/10)',
          'Tiempo activo (min)',
          ...builtInApps.map(a => `${a.title} ${suffix}`)
        ];

        const rows = [header.map(csvEscape).join(';')];
        for (const st of sortedStudents) {
          const globalPct = st.attempts > 0 ? String(Math.round((st.correct / st.attempts) * 100)) : '';
          const globalGrade = st.attempts > 0 ? ((st.correct / st.attempts) * 10).toFixed(1).replace('.', ',') : '';
          const mins = (st.activeMs / 60000).toFixed(1).replace('.', ',');
          const appCells = builtInApps.map(a => {
            const cell = st.apps[a.id];
            return cell ? formatScore(cell.correct, cell.attempts) : '';
          });
          rows.push([
            st.name,
            st.course,
            st.sessions,
            st.attempts,
            st.correct,
            globalPct,
            globalGrade,
            mins,
            ...appCells
          ].map(csvEscape).join(';'));
        }

        const csv = '\uFEFF' + rows.join('\r\n');
        res.writeHead(200, {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="mi-aula-additio-${range}-${new Date().toISOString().slice(0, 10)}.csv"`,
          'X-Robots-Tag': 'noindex, nofollow'
        });
        res.end(csv);
        return;
      }

      if (method === 'GET' && pathname === '/api/teacher/backup') {
        const safeConfig = { ...db.config };
        delete safeConfig.pinHash;
        delete safeConfig.pinSalt;
        delete safeConfig.classCodeHash;
        delete safeConfig.classCodeSalt;
        const payload = {
          version: 1,
          exportedAt: new Date().toISOString(),
          source: 'mi-aula-local',
          config: safeConfig,
          students: db.students,
          apps: db.apps,
          sessions: db.sessions,
          planning: db.planning || []
        };
        const filename = `mi-aula-backup-${new Date().toISOString().slice(0, 10)}.json`;
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow'
        });
        res.end(JSON.stringify(payload, null, 2));
        return;
      }

      if (method === 'POST' && pathname === '/api/teacher/restore') {
        const body = await readJsonBody(req, 15 * 1024 * 1024);
        const mode = body.mode === 'replace' ? 'replace' : 'merge';
        const rawBackup = body.backup && typeof body.backup === 'object' ? body.backup : body;
        let normalized;
        try {
          normalized = core.normalizeBackupPayload(rawBackup,mode);
        } catch (err) {
          return sendJson(res, 400, { error: err.message });
        }

        const counts = { students: 0, apps: 0, sessions: 0, events: 0, planning: 0 };
        const sessionPlanMap = new Map(
          normalized.planning.filter(r => r.kind === 'session').map(r => [r.key, r.value])
        );

        if (mode === 'replace') {
          if (normalized.config.aulaName) db.config.aulaName = normalized.config.aulaName;
          if (normalized.config.subtitle !== undefined) db.config.subtitle = normalized.config.subtitle;
          if (normalized.config.sessionTtlHours !== undefined) db.config.sessionTtlHours = normalized.config.sessionTtlHours;
          if (normalized.config.allowGuestStudents !== undefined) db.config.allowGuestStudents = normalized.config.allowGuestStudents;
          db.students = [];
          db.sessions = [];
          db.planning = [];
          db.apps = BUILT_IN_APPS.map(a => ({ ...a, visible: true, builtIn: true }));
        }

        const existingLower = new Set(db.students.map(s => (typeof s === 'string' ? s : s.name).toLocaleLowerCase('es')));
        for (const st of normalized.students) {
          const k = st.name.toLocaleLowerCase('es');
          if (existingLower.has(k)) continue;
          existingLower.add(k);
          db.students.push({ name: st.name, course: st.course });
          counts.students++;
        }

        const appById = new Map(db.apps.map(a => [a.id, a]));
        for (const app of normalized.apps) {
          if (app.builtIn) {
            if (mode === 'replace' && appById.has(app.id)) {
              appById.get(app.id).visible = app.visible;
              counts.apps++;
            }
          } else if (!appById.has(app.id)) {
            db.apps.push(app);
            appById.set(app.id, app);
            counts.apps++;
          }
        }

        const existingTokens = new Set(db.sessions.map(s => s.token));
        const existingCodes = new Set(db.sessions.map(s => s.code));
        for (const s of normalized.sessions) {
          if (existingTokens.has(s.token) || existingCodes.has(s.code)) continue;
          existingTokens.add(s.token);
          existingCodes.add(s.code);
          const sessionObj = {
            token: s.token,
            code: s.code,
            app: s.app,
            appTitle: s.appTitle,
            students: s.students,
            createdAt: s.createdAt,
            expiresAt: s.expiresAt,
            lastActivityAt: s.lastActivityAt,
            endedAt: s.endedAt,
            activeMs: s.activeMs,
            events: s.events
          };
          const plan = s.plan || sessionPlanMap.get(s.token);
          if (plan) sessionObj.plan = plan;
          db.sessions.push(sessionObj);
          counts.sessions++;
          counts.events += s.events.length;
        }

        db.planning ||= [];
        const existingPlanKeys = new Set(db.planning.map(r => `${r.kind}\0${r.key}`));
        for (const row of normalized.planning) {
          const pk = `${row.kind}\0${row.key}`;
          if (mode === 'merge' && existingPlanKeys.has(pk)) continue;
          if (mode === 'replace' && existingPlanKeys.has(pk)) {
            const idx = db.planning.findIndex(r => r.kind === row.kind && r.key === row.key);
            if (idx >= 0) db.planning[idx] = { kind: row.kind, key: row.key, value: row.value };
          } else {
            db.planning.push({ kind: row.kind, key: row.key, value: row.value });
            existingPlanKeys.add(pk);
          }
          counts.planning++;
        }

        saveDb(db, true);
        return sendJson(res, 200, { ok: true, mode, restored: counts });
      }
    }

    // Static files
    if (method === 'GET' || method === 'HEAD') {
      return serveStatic(req, res, pathname);
    }

    sendJson(res, 405, { error: 'Método no permitido' });
  } catch (err) {
    if (err?.message === 'Cuerpo demasiado grande') {
      return sendJson(res, 413, { error: 'Cuerpo de solicitud demasiado grande.' });
    }
    if (err?.message === 'JSON no válido') {
      return sendJson(res, 400, { error: 'JSON no válido.' });
    }
    console.error('Error en servidor:', err);
    sendJson(res, 500, { error: 'Error interno del servidor.' });
  }
});

async function startServer() {
  core = await import('./functions/_lib/core.mjs');
  learning = await import('./functions/_lib/book.mjs');
  plans = await import('./functions/_lib/plans.mjs');
  BUILT_IN_APPS = core.BUILT_IN_APPS;
  DEFAULT_STUDENTS = core.DEFAULT_STUDENTS;
  db = loadDb();

  server.listen(PORT, HOST, () => {
    console.log(`Mi aula escuchando en http://localhost:${PORT}`);
  });

  const shutdown = () => {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (saveDirty && db) {
      try { saveDbSync(db); } catch {}
    }
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 2000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch(err => {
  console.error('Error iniciando Mi aula:', err);
  process.exit(1);
});
