// Shared Cloudflare D1 database layer & helpers for Mi aula (Pages Functions)
import { BUILT_IN_APPS, BUILT_IN_APP_MAP, DEFAULT_STUDENTS, resolveDateCutoff } from './core.mjs';

export { BUILT_IN_APPS, DEFAULT_STUDENTS, resolveDateCutoff };

const TABLES = [
  "CREATE TABLE IF NOT EXISTS planning (kind TEXT, ref TEXT, payload TEXT NOT NULL, PRIMARY KEY(kind,ref))",
  `CREATE TABLE IF NOT EXISTS config (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL UNIQUE COLLATE NOCASE, course TEXT NOT NULL DEFAULT '', position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS apps (id TEXT PRIMARY KEY, title TEXT NOT NULL, area TEXT NOT NULL, cycle TEXT NOT NULL DEFAULT '', unit TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', cover_type TEXT NOT NULL DEFAULT 'custom', external_url TEXT, visible INTEGER NOT NULL DEFAULT 1, built_in INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, app_id TEXT NOT NULL, app_title TEXT NOT NULL, students_json TEXT NOT NULL, created_at TEXT NOT NULL, expires_at TEXT NOT NULL, last_activity_at TEXT NOT NULL, ended_at TEXT, active_ms INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, session_token TEXT NOT NULL, kind TEXT NOT NULL, task_id TEXT NOT NULL, mode TEXT NOT NULL DEFAULT '', level TEXT NOT NULL DEFAULT '', prompt TEXT NOT NULL DEFAULT '', answer TEXT NOT NULL DEFAULT '', correct INTEGER, assisted INTEGER NOT NULL DEFAULT 0, task_ms INTEGER NOT NULL DEFAULT 0, active_ms INTEGER NOT NULL DEFAULT 0, client_at TEXT NOT NULL, received_at TEXT NOT NULL, FOREIGN KEY (session_token) REFERENCES sessions(token) ON DELETE CASCADE)`,
  `CREATE TABLE IF NOT EXISTS teacher_tokens (sid TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS classroom_tokens (sid TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS auth_attempts (key TEXT PRIMARY KEY, failures INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL)`,
];
const INDEXES = [
  `CREATE INDEX IF NOT EXISTS idx_sessions_code ON sessions(code)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_app_created ON sessions(app_id, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_events_session ON events(session_token)`,
  `CREATE INDEX IF NOT EXISTS idx_events_session_kind ON events(session_token, kind)`,
  `CREATE INDEX IF NOT EXISTS idx_planning_kind ON planning(kind)`
];

const PBKDF2_ITERATIONS = 100000;
let initialized = false;

export function randomHex(bytes = 16) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return [...arr].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function randomToken(bytes = 18) {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  let bin = '';
  for (const b of arr) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function bytesToHex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export function timingSafeEqualStr(a, b) {
  const sa = String(a ?? '');
  const sb = String(b ?? '');
  const len = Math.max(sa.length, sb.length);
  let diff = sa.length ^ sb.length;
  for (let i = 0; i < len; i++) {
    diff |= (sa.charCodeAt(i) || 0) ^ (sb.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  const buf = await crypto.subtle.digest('SHA-256', data);
  return bytesToHex(buf);
}

async function pbkdf2Hex(secret, salt, iterations = PBKDF2_ITERATIONS) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(String(secret)),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(String(salt)),
      iterations,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  return bytesToHex(bits);
}

export async function hashPin(pin, salt) {
  const derived = await pbkdf2Hex(String(pin), String(salt), PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${derived}`;
}

export async function verifySecret(secret, salt, storedHash) {
  if (!storedHash || !salt) return { ok: false, needsUpgrade: false };
  const raw = String(storedHash);
  if (raw.startsWith('pbkdf2$')) {
    const parts = raw.split('$');
    const iters = Math.min(PBKDF2_ITERATIONS, Math.max(1000, Number(parts[1]) || PBKDF2_ITERATIONS));
    const expected = parts[2] || '';
    const actual = await pbkdf2Hex(String(secret), String(salt), iters);
    return { ok: timingSafeEqualStr(actual, expected), needsUpgrade: false };
  }
  // Legacy SHA-256(salt:pin) fallback with automatic upgrade on match
  const legacy = await sha256Hex(`${salt}:${String(secret)}`);
  const ok = timingSafeEqualStr(legacy, raw);
  return { ok, needsUpgrade: ok };
}

export async function getClientHash(request) {
  const ip = (
    request.headers.get('cf-connecting-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0] ||
    'local'
  ).trim();
  const digest = await sha256Hex(`client:${ip}`);
  return digest.slice(0, 24);
}

export function getAccessEmail(request) {
  return String(request.headers.get('cf-access-authenticated-user-email') || '').trim().toLowerCase();
}

export async function checkAuthLock(db, keys) {
  const now = Date.now();
  let maxRetry = 0;
  for (const key of keys) {
    const row = await db.prepare('SELECT locked_until FROM auth_attempts WHERE key = ?').bind(key).first();
    if (row && Number(row.locked_until) > now) {
      const sec = Math.ceil((Number(row.locked_until) - now) / 1000);
      if (sec > maxRetry) maxRetry = sec;
    }
  }
  return maxRetry;
}

export async function recordAuthFailure(db, key, thresholds = { t1: 5, l1: 300, t2: 8, l2: 900, t3: 10, l3: 1800 }) {
  const now = Date.now();
  const row = await db.prepare('SELECT failures, updated_at FROM auth_attempts WHERE key = ?').bind(key).first();
  // Reset stale failures after 1 hour of quiet
  const prev = row && (now - Number(row.updated_at) < 3600 * 1000) ? Number(row.failures) : 0;
  const failures = prev + 1;
  let lockSec = 0;
  if (failures >= thresholds.t3) lockSec = thresholds.l3;
  else if (failures >= thresholds.t2) lockSec = thresholds.l2;
  else if (failures >= thresholds.t1) lockSec = thresholds.l1;

  const lockedUntil = lockSec > 0 ? now + lockSec * 1000 : 0;
  await db.prepare(
    `INSERT OR REPLACE INTO auth_attempts (key, failures, locked_until, updated_at) VALUES (?, ?, ?, ?)`
  ).bind(key, failures, lockedUntil, now).run();
  return { failures, lockSec };
}

export async function clearAuthFailures(db, keys) {
  if (!keys.length) return;
  await db.batch(keys.map(k => db.prepare('DELETE FROM auth_attempts WHERE key = ?').bind(k)));
}

export async function checkWindowRateLimit(db, key, maxHits, windowMs) {
  const now = Date.now();
  // Una única escritura evita perder incrementos si varias aulas empiezan a la vez.
  const cutoff = now - windowMs;
  const result = await db.prepare(`
    INSERT INTO auth_attempts (key, failures, locked_until, updated_at) VALUES (?, 1, 0, ?)
    ON CONFLICT(key) DO UPDATE SET
      failures = CASE WHEN updated_at <= ? THEN 1 ELSE failures + 1 END,
      updated_at = CASE WHEN updated_at <= ? THEN excluded.updated_at ELSE updated_at END
    WHERE updated_at <= ? OR failures < ?
  `).bind(key, now, cutoff, cutoff, cutoff, maxHits).run();
  if (result.meta.changes > 0) return { allowed: true, retryAfterSec: 0 };
  const row = await db.prepare('SELECT updated_at FROM auth_attempts WHERE key = ?').bind(key).first();
  const remaining = Number(row?.updated_at ?? now) + windowMs - now;
  return { allowed: false, retryAfterSec: Math.max(1, Math.ceil(remaining / 1000)) };
}

export async function generateShortCode(db) {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const digits = '23456789';
  const randPick = str => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return str[arr[0] % str.length];
  };
  for (let i = 0; i < 60; i++) {
    const code = `${randPick(letters)}${randPick(letters)}${randPick(letters)}-${randPick(digits)}${randPick(digits)}${randPick(digits)}`;
    const exists = await db.prepare('SELECT 1 FROM sessions WHERE code = ?').bind(code).first();
    if (!exists) return code;
  }
  return `AUL-${randomHex(2).toUpperCase()}`;
}

// En arranques posteriores solo se escriben los cambios del catálogo integrado.
export async function syncCatalog(db) {
  const {results} = await db.prepare(
    'SELECT id, title, area, cycle, unit, description, cover_type, position FROM apps WHERE built_in = 1'
  ).all();
  const current = new Map(results.map(row => [row.id, row]));
  const changes = [];
  for (const app of BUILT_IN_APPS) {
    const row = current.get(app.id);
    current.delete(app.id);
    if (row && row.title === app.title && row.area === app.area &&
        row.cycle === app.cycle && row.unit === app.unit &&
        row.description === app.description && row.cover_type === app.coverType &&
        row.position === app.position) continue;
    changes.push(db.prepare(`
      INSERT INTO apps (id, title, area, cycle, unit, description, cover_type, position, built_in, visible)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
      ON CONFLICT(id) DO UPDATE SET title=excluded.title, area=excluded.area,
        cycle=excluded.cycle, unit=excluded.unit, description=excluded.description,
        cover_type=excluded.cover_type, position=excluded.position
      WHERE apps.built_in = 1
    `).bind(app.id, app.title, app.area, app.cycle, app.unit, app.description, app.coverType, app.position));
  }
  for (const id of current.keys()) {
    changes.push(db.prepare('DELETE FROM apps WHERE id = ? AND built_in = 1').bind(id));
  }
  if (changes.length) await db.batch(changes);
}

export async function ensureDb(db) {
  if (!db) {
    throw new Error('Base de datos D1 (binding "DB") no configurada en Cloudflare Pages.');
  }
  if (initialized) return;

  // Las tablas deben existir antes de preparar las sentencias de índices.
  await db.batch(TABLES.map(sql => db.prepare(sql)));
  await db.batch(INDEXES.map(sql => db.prepare(sql)));
  const {results: flags} = await db.prepare(
    "SELECT key FROM config WHERE key IN ('aulaName','studentsSeeded')"
  ).all();
  const configured = new Set(flags.map(row => row.key));
  if (!configured.has('aulaName')) {
    const salt = randomHex(16);
    const pinHash = await hashPin('1234', salt);
    const defaults = [
      ['aulaName', 'Mi aula'],
      ['subtitle', '2.º ciclo de Primaria'],
      ['pinEnabled', 'true'],
      ['pinSalt', salt],
      ['pinHash', pinHash],
      ['isDefaultPin', 'true'],
      ['sessionTtlHours', '8'],
      ['classCodeEnabled', 'false'],
      ['allowGuestStudents', 'true'],
      ['allowedTeacherEmail', '']
    ];
    await db.batch(defaults.map(([k, v]) =>
      db.prepare('INSERT OR IGNORE INTO config (key, value) VALUES (?, ?)').bind(k, v)
    ));
  }

  await syncCatalog(db);

  if (!configured.has('studentsSeeded')) {
    await db.batch([
      ...DEFAULT_STUDENTS.map((st, idx) =>
        db.prepare('INSERT OR IGNORE INTO students (name, course, position) VALUES (?, ?, ?)').bind(st.name, st.course, idx)
      ),
      db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)').bind('studentsSeeded', 'true')
    ]);
  }

  initialized = true;
}

export async function getConfig(db) {
  const { results } = await db.prepare('SELECT key, value FROM config').all();
  const map = {};
  for (const r of results || []) map[r.key] = r.value;
  return {
    aulaName: map.aulaName || 'Mi aula',
    subtitle: map.subtitle || '2.º ciclo de Primaria',
    pinEnabled: map.pinEnabled !== 'false',
    pinSalt: map.pinSalt || '',
    pinHash: map.pinHash || '',
    isDefaultPin: map.isDefaultPin === 'true',
    sessionTtlHours: Math.max(1, Math.min(24, Number(map.sessionTtlHours) || 8)),
    classCodeEnabled: map.classCodeEnabled === 'true' && Boolean(map.classCodeHash),
    classCodeSalt: map.classCodeSalt || '',
    classCodeHash: map.classCodeHash || '',
    allowGuestStudents: map.allowGuestStudents !== 'false',
    allowedTeacherEmail: (map.allowedTeacherEmail || '').trim().toLowerCase()
  };
}

export async function getApps(db, onlyVisible = false) {
  const sql = onlyVisible
    ? 'SELECT * FROM apps WHERE visible = 1 ORDER BY position ASC, title ASC'
    : 'SELECT * FROM apps ORDER BY position ASC, title ASC';
  const { results } = await db.prepare(sql).all();
  return (results || [])
    .filter(r => !r.built_in || BUILT_IN_APP_MAP.has(r.id))
    .map(r => {
    const builtInMeta = BUILT_IN_APP_MAP.get(r.id);
    return {
      id: r.id,
      title: r.title,
      area: r.area,
      cycle: r.cycle,
      courses: builtInMeta?.courses || (() => {
        const text = String(r.cycle || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const has3 = /\b3[.º°o]/.test(text);
        const has4 = /\b4[.º°o]/.test(text);
        if (has3 && !has4) return ['3.º'];
        if (has4 && !has3) return ['4.º'];
        return ['3.º', '4.º'];
      })(),
      unit: r.unit,
      description: r.description,
      coverType: r.cover_type,
      externalUrl: r.external_url || undefined,
      visible: Boolean(r.visible),
      builtIn: Boolean(r.built_in)
    };
  });
}

export async function getStudents(db) {
  const { results } = await db.prepare('SELECT name, course FROM students ORDER BY position ASC, name ASC').all();
  return (results || []).map(r => ({ name: r.name, course: r.course || '' }));
}

export function parseCookies(request) {
  const header = request.headers.get('cookie') || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      try {
        cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        cookies[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
      }
    }
  }
  return cookies;
}

export function isSameOriginMutation(request) {
  const method = String(request.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  const secFetchSite = String(request.headers.get('sec-fetch-site') || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') return false;
  const origin = String(request.headers.get('origin') || '').trim();
  if (origin) {
    try {
      const reqOrigin = new URL(request.url).origin;
      if (origin !== reqOrigin) return false;
    } catch {
      return false;
    }
  }
  return true;
}

export async function isTeacherAuthenticated(db, request, config = null) {
  const cfg = config || await getConfig(db);
  const accessEmail = getAccessEmail(request);
  if (cfg.allowedTeacherEmail && accessEmail !== cfg.allowedTeacherEmail) {
    return false;
  }
  if (!cfg.pinEnabled) return true;
  const cookies = parseCookies(request);
  const sid = cookies.aula_docente;
  if (!sid) return false;
  const row = await db.prepare('SELECT expires_at FROM teacher_tokens WHERE sid = ?').bind(sid).first();
  if (!row || Number(row.expires_at) < Date.now()) {
    if (row) await db.prepare('DELETE FROM teacher_tokens WHERE sid = ?').bind(sid).run();
    return false;
  }
  return true;
}

export async function isClassroomUnlocked(db, request, config = null) {
  const cfg = config || await getConfig(db);
  if (!cfg.classCodeEnabled) return true;
  if (await isTeacherAuthenticated(db, request, cfg)) return true;
  const cookies = parseCookies(request);
  const sid = cookies.aula_clase;
  if (!sid) return false;
  const row = await db.prepare('SELECT expires_at FROM classroom_tokens WHERE sid = ?').bind(sid).first();
  if (!row || Number(row.expires_at) < Date.now()) {
    if (row) await db.prepare('DELETE FROM classroom_tokens WHERE sid = ?').bind(sid).run();
    return false;
  }
  return true;
}

export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...extraHeaders
    }
  });
}

export function safeExternalUrl(value) {
  const parsed = new URL(String(value || '').trim());
  if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('Enlace no válido. Usa una dirección http:// o https://');
  }
  return parsed.href;
}

export function csvEscape(val) {
  let s = String(val ?? '');
  if (/^[\s\t\r]*[=+@-]/.test(s)) s = `'${s}`;
  if (/[",\r\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function summarizeSessionFromAgg(row, agg) {
  const attempts = Number(agg?.attempts) || 0;
  const correct = Number(agg?.correct) || 0;
  const hints = Number(agg?.hints) || 0;
  const reveals = Number(agg?.reveals) || 0;
  const taskCount = Number(agg?.task_count) || 0;

  let students = [];
  try { students = JSON.parse(row.students_json || '[]'); } catch {}

  const expired = new Date(row.expires_at).getTime() < Date.now();
  const status = row.ended_at ? 'finalizada' : (expired ? 'caducada' : 'activa');

  return {
    token: row.token,
    code: row.code,
    app: row.app_id,
    appTitle: row.app_title,
    students,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    endedAt: row.ended_at || null,
    lastActivityAt: row.last_activity_at || row.created_at,
    activeMs: Number(row.active_ms) || 0,
    status,
    attempts,
    correct,
    accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    hints,
    reveals,
    taskCount
  };
}

export function summarizeSessionRow(row, events) {
  let attempts = 0, correct = 0, hints = 0, reveals = 0;
  const tasks = new Set();
  for (const ev of events) {
    if (ev.task_id && ev.task_id !== 'session') tasks.add(ev.task_id);
    if (ev.kind === 'attempt') {
      attempts++;
      if (ev.correct) correct++;
    } else if (ev.kind === 'hint') hints++;
    else if (ev.kind === 'reveal') reveals++;
  }
  return summarizeSessionFromAgg(row, {
    attempts,
    correct,
    hints,
    reveals,
    task_count: tasks.size
  });
}

export function buildTasksFromDbEvents(events) {
  const map = new Map();
  const order = [];
  for (const ev of events) {
    if (ev.kind === 'heartbeat' || ev.kind === 'end') continue;
    const key = ev.task_id || `ev-${ev.id}`;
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
        startedAt: ev.client_at || ev.received_at
      };
      map.set(key, entry);
      order.push(entry);
    }
    const item = map.get(key);
    if (ev.prompt && item.prompt === 'Actividad sin enunciado') item.prompt = ev.prompt;
    if (ev.level && !item.level) item.level = ev.level;
    if (Number(ev.task_ms) > item.taskMs) item.taskMs = Number(ev.task_ms);
    if (ev.assisted) item.assisted = true;

    if (ev.kind === 'written') {
      item.written = String(ev.answer || '');
    } else if (ev.kind === 'attempt') {
      item.attempts.push({
        answer: ev.answer || '',
        correct: Boolean(ev.correct), assisted: Boolean(ev.assisted),
        at: ev.client_at || ev.received_at,
        taskMs: Number(ev.task_ms) || 0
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
