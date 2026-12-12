// Shared domain catalog & analytics core for Mi aula
// Used by both Cloudflare Pages Functions (ESM) and local Node server.js (dynamic import).

export const BUILT_IN_APPS = [
  {
    id: 'mercadito',
    title: 'El mercadito',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Dinero y cálculo',
    description: 'Compra, paga y devuelve el cambio con monedas y billetes. Elige el nivel y practica a tu ritmo.',
    coverType: 'market',
    position: 1
  },
  {
    id: 'palabras',
    title: 'Taller de palabras',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'U2',
    description: 'Subraya prefijos y sufijos, forma palabras derivadas y practica Léxico Anaya (gentilicios, compuestas, palabra intrusa, superlativos y rimas).',
    coverType: 'words',
    position: 2
  },
  {
    id: 'ortografia',
    title: 'Taller de ortografía',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'U2',
    description: 'Practica tildes, mayúsculas, tipos de punto, letras dudosas (b/v, g/j, h, r/rr, ll/y, -d/-z) y signos de puntuación (¿? ¡! , : —).',
    coverType: 'ortho',
    position: 3
  },
  {
    id: 'taller-lengua-u3',
    title: 'Taller de Lengua U3',
    area: 'Lengua',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'U3',
    description: 'En 3.º, practica palabras polisémicas, aumentativos, diminutivos, palabras compuestas y listas. En 4.º, repasa sinónimos, adjetivos, descripciones de animales, diptongos e hiatos.',
    coverType: 'lengua-u3',
    position: 4
  },
  {
    id: 'calculadora',
    title: 'Calculadora bloqueada',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Cálculo mental',
    description: 'Alcanza el número objetivo con sumas, restas y multiplicaciones sin usar las teclas bloqueadas. Retos aleatorios de 2 y 3 cifras.',
    coverType: 'calc',
    position: 5
  },
  {
    id: 'numero-protagonista',
    title: 'El número protagonista',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Numeración',
    description: 'Explora un número de 3, 4 o 6 cifras (valor posicional, descomposición, redondeo y Número sol) y practica Números romanos (I–M) de 3.º y 4.º.',
    coverType: 'number',
    position: 6
  },
  {
    id: 'taller-multiplicacion',
    title: 'Taller de multiplicación U3',
    area: 'Matemáticas',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'U3',
    description: 'Elige tu curso y practica grupos iguales, tablas y problemas, con un teclado numérico para responder.',
    coverType: 'multiply',
    position: 7
  },
  {
    id: 'penaltis-tablas',
    title: 'Penaltis de las tablas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Tablas',
    description: 'Practica las tablas del 1 al 10 chutando el resultado correcto o forma sumas repetidas con pelotas y aros.',
    coverType: 'penalty',
    position: 8
  },
  {
    id: 'taller-problemas',
    title: 'Taller de problemas paso a paso',
    area: 'Matemáticas',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'Problemas',
    description: 'Lee despacio, selecciona los datos clave (incluye modo «Datos que sobran»), elige el esquema visual y resuelve problemas paso a paso.',
    coverType: 'problems',
    position: 9
  },
  {
    id: 'clases-palabras',
    title: 'Clases de palabras y oraciones',
    area: 'Lengua',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'Gramática',
    description: 'Identifica clases de palabras con código de color DUA, practica concordancia, sujeto/predicado, tiempos verbales y tipos de oración.',
    coverType: 'grammar',
    position: 10
  },
  {
    id: 'expresion-oral',
    title: 'Taller de Expresión Oral',
    area: 'Lengua',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'Expresión oral',
    description: 'Seis estaciones ilustradas: describe escenas y objetos, palabras prohibidas, dados de historias, ¿qué tengo en la cabeza?, role-play con termómetro, debates y recital.',
    coverType: 'oral',
    position: 11
  },
  {
    id: 'calculo-mental',
    title: 'Cálculo mental exprés',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Cálculo mental',
    description: 'Entrena estrategias de cálculo mental en tres niveles con trucos visuales paso a paso, teclado táctil u opciones y repaso de fallos.',
    coverType: 'mental',
    position: 12
  },
  {
    id: 'operaciones-caja',
    title: 'Operaciones y división en caja',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Operaciones',
    description: 'Sumas y restas con préstamo en columna, multiplicación por 1 y 2 cifras, división española en caja con resto y pruebas de la operación.',
    coverType: 'ops-box',
    position: 13
  },
  {
    id: 'dictados',
    title: 'Taller de dictados con audio',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Ortografía',
    description: 'Dictados interactivos con voz normal o lenta, signos dictados, tres modos DUA (huecos, guiado y completo) y corrección palabra a palabra.',
    coverType: 'dictation',
    position: 14
  },
  {
    id: 'reloj-medidas',
    title: 'Taller de reloj y medidas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Medida',
    description: 'Lee y pon la hora en relojes analógicos, calcula duraciones y practica conversiones con escalera visual DUA y forma compleja e incompleja.',
    coverType: 'clock-measure',
    position: 15
  },
  {
    id: 'fracciones-decimales',
    title: 'Fracciones, decimales y porcentajes',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Fracciones',
    description: 'Colorea y compara fracciones con barras y círculos manipulativos, calcula la fracción de una cantidad, opera decimales cotidianos y porcentajes.',
    coverType: 'fractions',
    position: 16
  },
  {
    id: 'geometria-robot',
    title: 'Geometría y el robot de las flechas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Geometría',
    description: 'Traza y programa rutas con el robot de las flechas, dibuja simetrías en cuadrícula y practica perímetros, rectas, ángulos y figuras.',
    coverType: 'geo-robot',
    position: 17
  },
  {
    id: 'comprension-lectora',
    title: 'Taller de comprensión lectora',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Lectura',
    description: 'Incluye Viajes por Aragón (Alhama y Zaragoza) y textos variados en 3 niveles (Lectura Fácil ACS, 3.º y 4.º) con audio y pistas resaltadas.',
    coverType: 'reading',
    position: 18
  },
  {
    id: 'taller-escritura',
    title: 'Taller de escritura guiada',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Expresión escrita',
    description: 'Entrena conectores y lenguaje figurado (dobles sentidos), y redacta 8 tipologías textuales (cuento, noticia, entrevista, receta, cartel, reseña, carta y descripción).',
    coverType: 'writing',
    position: 19
  },
  {
    id: 'graficos-datos',
    title: 'Gráficos, tablas y probabilidad',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Estadística',
    description: 'Interpreta gráficos de barras, pictogramas con clave, tablas de doble entrada, gráficos de líneas y moda, y sucesos de probabilidad.',
    coverType: 'charts',
    position: 20
  }
];

export const BUILT_IN_APP_MAP = new Map(BUILT_IN_APPS.map(app => [app.id, app]));

export const DEFAULT_STUDENTS = [
  { name: 'Lucía G.', course: '3.º' },
  { name: 'Mateo R.', course: '3.º' },
  { name: 'Sofía M.', course: '3.º' },
  { name: 'Hugo P.', course: '3.º' },
  { name: 'Valeria C.', course: '4.º' },
  { name: 'Leo D.', course: '4.º' },
  { name: 'Martina S.', course: '4.º' },
  { name: 'Daniel V.', course: '4.º' }
];

export function resolveDateCutoff(range) {
  const now = new Date();
  if (range === 'today') {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return start.toISOString();
  }
  if (range === '7d') return new Date(now.getTime() - 7 * 86400 * 1000).toISOString();
  if (range === '30d') return new Date(now.getTime() - 30 * 86400 * 1000).toISOString();
  if (range === '90d') return new Date(now.getTime() - 90 * 86400 * 1000).toISOString();
  return null;
}

export function computeWeakSpots(rawRows = [], limit = 6) {
  return rawRows
    .map(r => {
      const attempts = Number(r.attempts) || 0;
      const correct = Number(r.correct) || 0;
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : 100;
      return {
        app: r.app || r.app_id || '',
        appTitle: r.appTitle || r.app_title || '',
        mode: r.mode || '',
        level: r.level || '',
        attempts,
        correct,
        accuracy
      };
    })
    .filter(w => w.attempts >= 3 && w.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, limit);
}

export function paginateSessions(items = [], rawPage = 1, rawPageSize = 50) {
  const pageSize = Math.max(10, Math.min(300, Number(rawPageSize) || 50));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.max(1, Math.min(totalPages, Number(rawPage) || 1));
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: items.slice(start, end),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
      startIndex: totalItems === 0 ? 0 : start + 1,
      endIndex: Math.min(totalItems, end)
    }
  };
}

export function aggregateDashboard({
  summaries = [],
  students = [],
  weakRows = [],
  page = 1,
  pageSize = 50,
  filters = {},
  nowMs = Date.now()
}) {
  let totalAttempts = 0;
  let totalCorrect = 0;
  let totalActiveMs = 0;
  let activeSessions = 0;
  const byApp = {};
  const byStudent = {};
  const liveSessions = [];

  for (const st of students) {
    const name = typeof st === 'string' ? st : st.name;
    const course = typeof st === 'string' ? '' : (st.course || '');
    if (!name) continue;
    byStudent[name] = {
      name,
      course,
      sessions: 0,
      attempts: 0,
      correct: 0,
      hints: 0,
      activeMs: 0,
      apps: {}
    };
  }

  for (const s of summaries) {
    if (s.excluded) continue;
    totalAttempts += s.attempts;
    totalCorrect += s.correct;
    totalActiveMs += s.activeMs;

    if (s.status === 'activa') {
      activeSessions++;
      const lastMs = new Date(s.lastActivityAt || s.createdAt).getTime() || 0;
      const isRecentlyActive = nowMs - lastMs < 5 * 60 * 1000;
      const needsAttention =
        (s.attempts >= 2 && s.accuracy !== null && s.accuracy < 55) ||
        (s.hints + (s.reveals || 0) >= 3);
      liveSessions.push({
        ...s,
        isRecentlyActive,
        needsAttention
      });
    }

    if (!byApp[s.app]) {
      byApp[s.app] = {
        app: s.app,
        title: s.appTitle,
        sessions: 0,
        attempts: 0,
        correct: 0,
        activeMs: 0
      };
    }
    byApp[s.app].sessions++;
    byApp[s.app].attempts += s.attempts;
    byApp[s.app].correct += s.correct;
    byApp[s.app].activeMs += s.activeMs;

    if (s.students?.length !== 1) continue;
    for (const studentName of s.students || []) {
      if (!byStudent[studentName]) {
        byStudent[studentName] = {
          name: studentName,
          course: '',
          sessions: 0,
          attempts: 0,
          correct: 0,
          hints: 0,
          activeMs: 0,
          apps: {}
        };
      }
      const rec = byStudent[studentName];
      rec.sessions++;
      rec.attempts += s.attempts;
      rec.correct += s.correct;
      rec.hints += s.hints;
      rec.activeMs += s.activeMs;
      if (!rec.apps[s.app]) {
        rec.apps[s.app] = {
          title: s.appTitle,
          sessions: 0,
          attempts: 0,
          correct: 0,
          hints: 0,
          activeMs: 0
        };
      }
      rec.apps[s.app].sessions++;
      rec.apps[s.app].attempts += s.attempts;
      rec.apps[s.app].correct += s.correct;
      rec.apps[s.app].hints += s.hints;
      rec.apps[s.app].activeMs += s.activeMs;
    }
  }

  liveSessions.sort((a, b) =>
    Number(b.needsAttention) - Number(a.needsAttention) ||
    new Date(b.lastActivityAt || b.createdAt).getTime() - new Date(a.lastActivityAt || a.createdAt).getTime()
  );

  const fStudent = String(filters.student || '').trim();
  const fApp = String(filters.app || '').trim();
  const fStatus = String(filters.status || '').trim();

  const filteredSessions = summaries.filter(s => {
    if (fStudent && !(s.students || []).includes(fStudent)) return false;
    if (fApp && s.app !== fApp) return false;
    if (fStatus && s.status !== fStatus) return false;
    return true;
  });

  const paged = paginateSessions(filteredSessions, page, pageSize);

  return {
    metrics: {
      totalSessions: summaries.filter(s=>!s.excluded).length,
      activeSessions,
      totalAttempts,
      totalCorrect,
      accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
      totalActiveMs
    },
    byApp: Object.values(byApp),
    byStudent: Object.values(byStudent),
    weakSpots: computeWeakSpots(weakRows, 6),
    liveSessions: liveSessions.slice(0, 40),
    totalSessionsCount: summaries.length,
    filteredSessionsCount: filteredSessions.length,
    sessionsTruncated: paged.pagination.totalPages > 1,
    pagination: paged.pagination,
    sessions: paged.items
  };
}

function getIsoWeekKey(isoStr) {
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return null;
  // Monday-based week start (UTC)
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() - (day - 1));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  return {
    key: `${y}-${m}-${dd}`,
    label: `Sem. ${dd}/${m}`
  };
}

export function buildStudentReport({
  studentName,
  studentCourse = '',
  summaries = [],
  attemptEvents = [],
  apps = [],
  range = 'all',
  nowMs = Date.now()
}) {
  const appMeta = new Map((apps || []).map(a => [a.id, a]));
  const matching = summaries
    .filter(s => Array.isArray(s.students) && s.students.includes(studentName))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  let attempts = 0;
  let correct = 0;
  let hints = 0;
  let reveals = 0;
  let activeMs = 0;

  const byAppMap = new Map();
  const byWeekMap = new Map();

  for (const s of matching) {
    attempts += s.attempts || 0;
    correct += s.correct || 0;
    hints += s.hints || 0;
    reveals += s.reveals || 0;
    activeMs += s.activeMs || 0;

    if (!byAppMap.has(s.app)) {
      const meta = appMeta.get(s.app) || BUILT_IN_APP_MAP.get(s.app);
      byAppMap.set(s.app, {
        app: s.app,
        title: s.appTitle || meta?.title || s.app,
        area: meta?.area || '',
        sessions: 0,
        attempts: 0,
        correct: 0,
        hints: 0,
        activeMs: 0
      });
    }
    const appRec = byAppMap.get(s.app);
    appRec.sessions++;
    appRec.attempts += s.attempts || 0;
    appRec.correct += s.correct || 0;
    appRec.hints += s.hints || 0;
    appRec.activeMs += s.activeMs || 0;

    const wk = getIsoWeekKey(s.createdAt);
    if (wk) {
      if (!byWeekMap.has(wk.key)) {
        byWeekMap.set(wk.key, {
          weekKey: wk.key,
          label: wk.label,
          sessions: 0,
          attempts: 0,
          correct: 0,
          activeMs: 0
        });
      }
      const wRec = byWeekMap.get(wk.key);
      wRec.sessions++;
      wRec.attempts += s.attempts || 0;
      wRec.correct += s.correct || 0;
      wRec.activeMs += s.activeMs || 0;
    }
  }

  const byApp = [...byAppMap.values()]
    .map(a => ({
      ...a,
      accuracy: a.attempts > 0 ? Math.round((a.correct / a.attempts) * 100) : null
    }))
    .sort((a, b) => a.area.localeCompare(b.area, 'es') || a.title.localeCompare(b.title, 'es'));

  const timeline = [...byWeekMap.values()]
    .sort((a, b) => a.weekKey.localeCompare(b.weekKey))
    .slice(-8)
    .map(w => ({
      ...w,
      accuracy: w.attempts > 0 ? Math.round((w.correct / w.attempts) * 100) : null
    }));

  // Compute temporal trend comparing earlier half vs recent half of active weeks with attempts
  const activeWeeks = timeline.filter(w => w.accuracy !== null);
  let trendDelta = null;
  if (activeWeeks.length >= 2) {
    const mid = Math.floor(activeWeeks.length / 2);
    const prevSlice = activeWeeks.slice(0, mid);
    const recentSlice = activeWeeks.slice(mid);
    const prevAttempts = prevSlice.reduce((sum, w) => sum + w.attempts, 0);
    const prevCorrect = prevSlice.reduce((sum, w) => sum + w.correct, 0);
    const recAttempts = recentSlice.reduce((sum, w) => sum + w.attempts, 0);
    const recCorrect = recentSlice.reduce((sum, w) => sum + w.correct, 0);
    if (prevAttempts > 0 && recAttempts > 0) {
      trendDelta = Math.round((recCorrect / recAttempts) * 100) - Math.round((prevCorrect / prevAttempts) * 100);
    }
  }

  // Group attempt events by (app, mode, level) for strengths & toReinforce
  const blockMap = new Map();
  for (const ev of attemptEvents || []) {
    const key = `${ev.app}::${ev.mode || ''}::${ev.level || ''}`;
    if (!blockMap.has(key)) {
      blockMap.set(key, {
        app: ev.app,
        appTitle: ev.appTitle || appMeta.get(ev.app)?.title || ev.app,
        mode: ev.mode || '',
        level: ev.level || '',
        attempts: 0,
        correct: 0
      });
    }
    const b = blockMap.get(key);
    b.attempts++;
    if (ev.correct) b.correct++;
  }

  const history=new Map();
  for(const ev of attemptEvents){
    if(!ev.at) continue;
    const label=[ev.appTitle||ev.app,ev.mode,ev.level].filter(Boolean).join(' · ');
    const day=ev.at.slice(0,10);
    if(!history.has(label)) history.set(label,{});
    const dates=history.get(label);
    const rec=dates[day] ||= {attempts:0,correct:0};
    rec.attempts++;
    if(ev.correct) rec.correct++;
  }
  const blocks = [...blockMap.values()]
    .filter(b => b.attempts >= 2)
    .map(b => ({
      ...b,
      accuracy: Math.round((b.correct / b.attempts) * 100)
    }));

  const strengths = blocks
    .filter(b => b.accuracy >= 80)
    .sort((a, b) => b.accuracy - a.accuracy || b.attempts - a.attempts)
    .slice(0, 5);

  const toReinforce = blocks
    .filter(b => b.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempts - a.attempts)
    .slice(0, 5);

  return {
    generatedAt: new Date(nowMs).toISOString(),
    range,
    student: {
      name: studentName,
      course: studentCourse
    },
    overview: {
      sessions: matching.length,
      attempts,
      correct,
      hints,
      reveals,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
      activeMs
    },
    progress:[...history].map(([label,days])=>({label,days})),
    trendDelta,
    timeline,
    byApp,
    strengths,
    toReinforce,
    recentSessions: matching.slice(0, 10)
  };
}
