// Shared domain catalog & analytics core for Mi aula
// Used by both Cloudflare Pages Functions (ESM) and local Node server.js (dynamic import).

// Tres clases de 30 dispositivos en la misma red. Los lotes tienen su propia cuota.
export const SESSION_LIMITS = Object.freeze({ individual: 90, batch: 15, windowMs: 600_000 });

export const BUILT_IN_APPS = [
  {
    id: 'mercadito',
    title: 'El mercadito',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Dinero y cálculo',
    description: 'Compra, paga con monedas y billetes y devuelve el cambio. Practica también como cajero.',
    coverType: 'market',
    position: 1
  },
  {
    id: 'palabras',
    title: 'Taller de palabras',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Léxico y vocabulario',
    description: 'Subraya prefijos y sufijos, forma palabras derivadas y practica polisémicas, sinónimos, antónimos, familias de palabras, aumentativos, diminutivos, compuestas, gentilicios, palabra intrusa, superlativos y rimas.',
    coverType: 'words',
    position: 2
  },
  {
    id: 'ortografia',
    title: 'Taller de ortografía',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Ortografía',
    description: 'Practica tildes, mayúsculas, tipos de punto, letras dudosas y signos en las listas.',
    coverType: 'ortho',
    position: 3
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
    position: 4
  },
  {
    id: 'numero-protagonista',
    title: 'El número protagonista',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Numeración',
    description: 'Descompón, aproxima y representa números de 3, 4 y 6 cifras. Practica con el número del día y los retos de numeración.',
    coverType: 'number',
    position: 5
  },
  {
    id: 'entrenamiento-tablas',
    title: 'Entrenamiento de tablas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Tablas',
    description: 'Escribe el producto, busca el factor oculto y practica la división inversa con las tablas del 1 al 10.',
    coverType: 'tablas',
    position: 35
  },
  {
    id: 'operaciones-combinadas',
    title: 'Operaciones combinadas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Operaciones',
    description: 'Elige qué operación va primero (desde paréntesis con sumas y restas en 3.º hasta jerarquía completa en 4.º) y reduce línea a línea.',
    coverType: 'combinadas',
    position: 36
  },
  {
    id: 'taller-division',
    title: 'Taller de la división',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Operaciones',
    description: 'Reparte monedas de 1 €, lápices o pinturas entre personas, forma agrupamientos, identifica los términos y comprueba la propiedad del resto (r < d).',
    coverType: 'division-share',
    position: 37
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
    position: 6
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
    title: 'Clases de palabras, verbos y oraciones',
    area: 'Lengua',
    cycle: '3.º y 4.º',
    courses: ['3.º', '4.º'],
    unit: 'Gramática',
    description: 'Clasifica palabras y trabaja concordancia, sujeto y predicado, tiempos verbales, conjugación y modalidades de oración.',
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
    description: 'Ocho estaciones para describir, jugar con palabras, contar historias, adivinar, dramatizar, recitar, escuchar y exponer.',
    coverType: 'oral',
    position: 11
  },
  {
    id: 'comunicacion-lenguas',
    title: 'Comunicación y lenguas',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Comunicación y lenguas',
    description: 'Elementos de la comunicación, lenguaje coloquial y formal, gestos, lengua de signos (LSE), Braille, lenguas de España, aragonés y variedades del español.',
    coverType: 'oral',
    position: 11.5
  },
  {
    id: 'taller-poesia',
    title: 'Taller de poesía',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Poesía y literatura',
    description: 'Prosa y verso, estrofas, rimas consonantes y asonantes, ritmo, recursos literarios, laboratorio de estrofas y antología infantil con Gloria Fuertes, Lorca, Machado y canciones tradicionales.',
    coverType: 'oral',
    position: 11.7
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
    description: 'Sumas y restas con préstamo, multiplicación por 1 y 2 cifras con doble fila de llevadas, división española en caja con tabla de apoyo y modo «Mi propia operación».',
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
    description: 'Lee y coloca las agujas del reloj, calcula duraciones y convierte medidas.',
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
    id: 'taller-escritura',
    title: 'Taller de escritura guiada',
    area: 'Lengua',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Expresión escrita',
    description: 'Ordena párrafos, entrena conectores y lenguaje figurado (dobles sentidos), y redacta 8 tipologías textuales (cuento, noticia, entrevista, receta, cartel, reseña, carta y descripción).',
    coverType: 'writing',
    position: 18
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
    position: 19
  },
  { id: 'lectura', title: 'El club de lectura', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Comprensión lectora', description: 'Elige entre 80 lecturas, lee por párrafos y justifica tus respuestas. También puedes resolver el reto diario.', coverType: 'reading', position: 20 },
  {
    id: 'pizarra-aula',
    title: 'Pizarra de aula y estaciones',
    area: 'Aula y PDI',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'PDI y estaciones',
    description: 'Temporizador visual silencioso, semáforo de voz, rotaciones de estaciones multinivel, generador justo de parejas y tríos con roles y pizarra por turnos sin tablets.',
    coverType: 'pdi-board',
    position: 19
  },
  {
    id: 'logica-balanzas',
    title: 'Club de lógica y balanzas',
    area: 'Matemáticas',
    cycle: '2.º ciclo',
    courses: ['3.º', '4.º'],
    unit: 'Lógica y patrones',
    description: 'Descubre valores en balanzas visuales equilibradas, ordena vitrinas con pistas de solución única y averigua la regla secreta de patrones y máquinas matemáticas.',
    coverType: 'logic-scales',
    position: 20
  },
  { id: 'matematicas-manipulativas', title: 'Matemáticas manipulativas', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Elige regletas, ábaco o bloques multibase para construir números y calcular.', coverType: 'matematicas-manipulativas', position: 21 },
  { id: 'detectives-error', title: 'Detectives del error', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Decide si el cálculo está bien. Si hay un error, corrígelo y explica por qué.', coverType: 'detectives-error', position: 22 },
  { id: 'misiones', title: 'Misiones de la vida cotidiana', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas competenciales', description: 'Resuelve quince misiones con billetes, menús, recetas y presupuestos.', coverType: 'misiones', position: 23 },
  { id: 'arquitectos', title: 'Arquitectos', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas competenciales', description: 'Construye con cubos, descubre vistas y dibuja planos a escala.', coverType: 'arquitectos', position: 24 },
  { id: 'banco-aula', title: 'El banco del aula', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Dinero y ahorro', description: 'Gestiona tu cuenta, organiza un presupuesto y compara ofertas.', coverType: 'banco-aula', position: 25 },
  { id: 'mi-agenda', title: 'Mi agenda', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Tiempo y calendario', description: 'Organiza horarios, planifica la semana y resuelve conflictos de fechas.', coverType: 'mi-agenda', position: 26 },
  { id: 'numeros-romanos', title: 'Números romanos', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Numeración', description: 'Lee y escribe números romanos con una tabla de ayuda.', coverType: 'numeros-romanos', position: 27 },
  { id: 'laboratorio-palabras', title: 'Laboratorio de palabras', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Morfología', description: 'Combina bases, prefijos y sufijos y descubre qué palabras puedes formar.', coverType: 'laboratorio-palabras', position: 28 },
  { id: 'constructor-oraciones', title: 'Constructor de oraciones', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Gramática', description: 'Amplía el sujeto y el predicado y observa cómo cambia el verbo.', coverType: 'constructor-oraciones', position: 29 },
  { id: 'detectives-lengua', title: 'Detectives de Lengua', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Revisión de oraciones', description: 'Revisa concordancia, ortografía, significado y puntuación. También hay frases correctas.', coverType: 'detectives-lengua', position: 30 },
  { id: 'de-palabras-a-texto', title: 'De palabras a texto', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Expresión escrita', description: 'Crea oraciones, enlaza párrafos y escucha o imprime tu texto.', coverType: 'de-palabras-a-texto', position: 31 },
  { id: 'detectives-lectura', title: 'Detectives de lectura', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Comprensión lectora', description: 'Investiga pistas, interpreta emociones y lee entre líneas en siete talleres.', coverType: 'detectives-lectura', position: 32 },
  { id: 'ruta-acentuacion', title: 'Ruta de acentuación', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Ortografía', description: 'Recorre seis etapas desde las sílabas hasta las tildes diacríticas.', coverType: 'ruta-acentuacion', position: 33 },
  { id: 'laboratorio-medidas', title: 'Laboratorio de medidas', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Magnitudes', description: 'Pesa objetos, trasvasa agua, mide y comprueba tus estimaciones.', coverType: 'laboratorio-medidas', position: 35 },
  { id: 'diccionario', title: 'Detectives del diccionario', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Vocabulario', description: 'Ordena palabras, utiliza las guías y descubre significados en contexto.', coverType: 'diccionario', position: 36 },
  { id: 'laboratorio-lectura', title: 'Laboratorio de lectura', area: 'Lengua', cycle: '2.º ciclo', courses: ['3.º','4.º'], unit: 'Fluidez lectora', description: 'Lee por partes, escucha un modelo y practica el ritmo y la entonación.', coverType: 'laboratorio-lectura', position: 34 },
  {id: 'gimnasio', "title": "Gimnasio de funciones ejecutivas", "area": "Transversal", "cycle": "2.º ciclo", "courses": ["3.º", "4.º"], "unit": "Atención y memoria", "description": "Recuerda secuencias, cambia de regla y organiza tareas con apoyos visuales y auditivos.", "coverType": "gimnasio", "position": 42},
  {id: 'exploradores', "title": "Exploradores y orientación", "area": "Matemáticas", "cycle": "2.º ciclo", "courses": ["3.º", "4.º"], "unit": "Mapas y orientación", "description": "Busca tesoros, usa la brújula y crea recorridos con balizas para el patio.", "coverType": "exploradores", "position": 43},
  {id: 'prensa', "title": "Detectives digitales", "area": "Lengua", "cycle": "2.º ciclo", "courses": ["3.º", "4.º"], "unit": "Lectura crítica", "description": "Contrasta fuentes y distingue noticias, opiniones, anuncios y mensajes engañosos.", "coverType": "prensa", "position": 44},
  {id: 'mosaicos', "title": "Puzles geométricos", "area": "Matemáticas", "cycle": "2.º ciclo", "courses": ["3.º", "4.º"], "unit": "Geometría y arte", "description": "Gira, voltea y encaja las piezas del tangram, los pentominós y los mosaicos.", "coverType": "mosaicos", "position": 45},
  {id: 'argumenta', "title": "¿Siempre, a veces o nunca?", "area": "Matemáticas", "cycle": "2.º ciclo", "courses": ["3.º", "4.º"], "unit": "Razonamiento", "description": "Prueba afirmaciones con ejemplos y contraejemplos. Defiende tus ideas en equipo.", "coverType": "argumenta", "position": 46},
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

const localDay=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'});
// Medianoche en Madrid, incluido el cambio de horario de marzo y octubre.
export function madridStart(now){
  const midnight=Date.parse(localDay.format(now));
  const probe=new Date(midnight-3*3600000);
  const hour=Number(new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',hourCycle:'h23'}).format(probe));
  return new Date(midnight-(hour-21)*3600000).toISOString();
}
export function dailyBoard(students,summaries,now){
  const start=Date.parse(madridStart(now));
  const group=new Map(students.map(st=>{
    const name=typeof st==='string'?st:st.name;
    return [name,{name,course:st.course||'',apps:[],active:0,individual:0,team:0,attempts:0,correct:0,hints:0}];
  }));
  for(const s of summaries){
    const stamp=Date.parse(s.createdAt);
    if(s.excluded||!(stamp>=start&&stamp<=now))continue;
    for(const name of new Set(s.students||[])){
      const row=group.get(name);
      if(!row)continue;
      if(s.status==='activa')row.active++;
      if(s.students.length!==1){row.team++;continue;}
      row.individual++;
      if(!row.apps.includes(s.app))row.apps.push(s.app);
      row.attempts+=s.attempts||0;row.correct+=s.correct||0;row.hints+=s.hints||0;
    }
  }
  return {date:localDay.format(now),rows:[...group.values()]};
}
export function resolveDateCutoff(range) {
  const now = new Date();
  if (range === 'today') {
    return madridStart(now);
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
    today: dailyBoard(students,summaries,nowMs),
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

// Las dos partes de una inferencia se miden por separado. Un reintento
// nunca genera un segundo ejercicio en el perfil.
export function readingProfile(events=[]){
  const tasks=new Map(), skills=new Map();
  const names={Localiza:'Localizar información',Deduce:'Busco pistas',Relaciona:'Relacionar información',
    'Palabras en contexto':'Vocabulario en contexto',Interpreta:'Interpretación global'};
  for(const e of events){
    if(!['attempt','hint','reveal'].includes(e.kind)||!e.id)continue;
    const mode=String(e.mode||''), pieces=mode.split(' · ');
    const skill=pieces[0]==='Detectives'?(pieces[2]==='Pruebas'?'Justificar con pistas':pieces[1]):
      pieces[0]==='Lectura'?names[pieces.at(-1)]:null;
    if(!skill)continue;
    const key=JSON.stringify([e.session,e.id]);
    if(!tasks.has(key))tasks.set(key,{skill,at:e.at,tries:0});
    const t=tasks.get(key);
    if(t.result)continue;
    if(e.kind==='hint'||e.assisted)t.help=true;
    if(e.kind==='reveal')t.result='revealed';
    if(e.kind==='attempt'){
      t.tries++;
      if(e.correct)t.result=t.help?'helped':t.tries===1?'first':'retry';
    }
  }
  for(const t of tasks.values()){
    if(!t.tries&&!t.result)continue;
    if(!skills.has(t.skill))skills.set(t.skill,{skill:t.skill,total:0,first:0,retry:0,helped:0,revealed:0,pending:0,weeks:new Map()});
    const g=skills.get(t.skill);
    g.total++;g[t.result||'pending']++;
    const week=getIsoWeekKey(t.at);
    if(!week)continue;
    if(!g.weeks.has(week.key))g.weeks.set(week.key,{label:week.label,at:t.at,total:0,first:0});
    const w=g.weeks.get(week.key);w.total++;if(t.result==='first')w.first++;
  }
  return [...skills.values()].map(({weeks,...g})=>({...g,weeks:[...weeks.values()].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)).slice(-4)}));
}

export function buildStudentReport({
  readingEvents=[],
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
    reading:readingProfile(readingEvents),
    progress:[...history].map(([label,days])=>({label,days})),
    trendDelta,
    timeline,
    byApp,
    strengths,
    toReinforce,
    recentSessions: matching.slice(0, 10)
  };
}

export function renameInPlanningRow(kind, key, value, from, to) {
  let nextKey = key;
  let nextValue = value;
  let changed = false;

  if ((kind === 'profile' || kind === 'avatar') && key === from) {
    nextKey = to;
    changed = true;
  } else if (kind === 'profile8' && (key === `M|${from}` || key === `L|${from}`)) {
    nextKey = `${key.slice(0, 2)}${to}`;
    changed = true;
  } else if (kind === 'mark' && value && typeof value === 'object' && value.name === from) {
    nextValue = { ...value, name: to };
    changed = true;
  } else if (kind === 'room' && value && Array.isArray(value.people) && value.people.some(p => p && p.name === from)) {
    nextValue = {
      ...value,
      people: value.people.map(p => (p && p.name === from ? { ...p, name: to } : p))
    };
    changed = true;
  }

  return { changed, key: nextKey, value: nextValue };
}

export function normalizeBackupPayload(raw,mode='merge') {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Archivo de copia de seguridad no válido.');
  }
  const hasAnySection = Array.isArray(raw.students) || Array.isArray(raw.sessions) || Array.isArray(raw.apps) || Array.isArray(raw.planning);
  if (!hasAnySection) {
    throw new Error('La copia no contiene secciones reconocibles (alumnado, sesiones, aplicaciones o planificación).');
  }

  if(mode==='replace'&&(!['students','sessions','apps','planning'].every(k=>Array.isArray(raw[k]))||
      !raw.apps.length||raw.source==='mi-aula-cloudflare'&&!Array.isArray(raw.events))){
    throw Error('Para reemplazar necesitas una copia completa. Puedes fusionar las copias parciales.');
  }
  for(const [key,max] of Object.entries({students:500,apps:200,sessions:10000,events:100000,planning:5000})){
    if(raw[key]!==undefined&&(!Array.isArray(raw[key])||raw[key].length>max))
      throw Error('La sección '+key+' no es válida o supera el límite de '+max+'. No se han importado datos.');
  }

  // Config (only non-secret display/classroom settings)
  const cfgIn = raw.config && typeof raw.config === 'object' ? raw.config : {};
  const config = {};
  if (typeof cfgIn.aulaName === 'string' && cfgIn.aulaName.trim()) config.aulaName = cfgIn.aulaName.trim().slice(0, 60);
  if (typeof cfgIn.subtitle === 'string') config.subtitle = cfgIn.subtitle.trim().slice(0, 80);
  if (cfgIn.sessionTtlHours !== undefined) {
    const ttl = Number(cfgIn.sessionTtlHours);
    if (Number.isFinite(ttl)) config.sessionTtlHours = Math.max(1, Math.min(24, Math.round(ttl)));
  }
  if (typeof cfgIn.allowGuestStudents === 'boolean') config.allowGuestStudents = cfgIn.allowGuestStudents;

  // Students
  const seenStudents = new Set();
  const students = [];
  for (const item of (Array.isArray(raw.students) ? raw.students : []).slice(0, 500)) {
    const name = String(typeof item === 'string' ? item : item?.name || '').trim().slice(0, 60);
    const course = String(typeof item === 'string' ? '' : item?.course || '').trim().slice(0, 20);
    if (!name) continue;
    const k = name.toLocaleLowerCase('es');
    if (seenStudents.has(k)) continue;
    seenStudents.add(k);
    students.push({ name, course });
  }

  // Apps (visibility of built-ins + custom external apps)
  const apps = [];
  const seenAppIds = new Set();
  for (const item of (Array.isArray(raw.apps) ? raw.apps : []).slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || '').trim().slice(0, 80);
    if (!id || seenAppIds.has(id)) continue;
    const builtIn = BUILT_IN_APP_MAP.has(id);
    const visible = item.visible === undefined ? true : Boolean(item.visible);
    if (builtIn) {
      seenAppIds.add(id);
      apps.push({ ...BUILT_IN_APP_MAP.get(id), visible, builtIn: true });
      continue;
    }
    const extRaw = String(item.externalUrl || item.external_url || '').trim();
    if (!extRaw) continue;
    let safeUrl = '';
    try {
      const parsed = new URL(extRaw);
      if (!['https:', 'http:'].includes(parsed.protocol) || parsed.username || parsed.password) continue;
      safeUrl = parsed.href;
    } catch {
      continue;
    }
    const title = String(item.title || '').trim().slice(0, 80);
    if (!title) continue;
    seenAppIds.add(id);
    apps.push({
      id,
      title,
      area: String(item.area || 'Otras áreas').trim().slice(0, 40),
      cycle: String(item.cycle || '2.º ciclo').trim().slice(0, 30),
      unit: String(item.unit || '').trim().slice(0, 30),
      description: String(item.description || 'Recurso externo añadido por el docente.').trim().slice(0, 240),
      coverType: String(item.coverType || item.cover_type || 'custom').slice(0, 30),
      externalUrl: safeUrl,
      visible,
      builtIn: false
    });
  }

  // Events (separate array from Cloudflare backups OR nested inside local sessions)
  const eventsByToken = new Map();
  const pushEvent = (token, ev) => {
    if (!token || !ev || typeof ev !== 'object') return;
    const id = String(ev.id || '').trim().slice(0, 100);
    if (!id) return;
    if (!eventsByToken.has(token)) eventsByToken.set(token, []);
    const list = eventsByToken.get(token);
    if (list.length >= 2000) throw Error('Una sesión supera los 2000 eventos. No se han importado datos.');
    list.push({
      id,
      kind: String(ev.kind || 'attempt').slice(0, 32),
      taskId: String(ev.taskId ?? ev.task_id ?? 'session').slice(0, 100),
      mode: String(ev.mode || '').slice(0, 64),
      level: String(ev.level || '').slice(0, 120),
      prompt: String(ev.prompt || '').slice(0, 500),
      answer: String(ev.answer || '').slice(0, 1200),
      correct: ev.correct === null || ev.correct === undefined ? null : Boolean(ev.correct),
      assisted: Boolean(ev.assisted),
      taskMs: Math.max(0, Number(ev.taskMs ?? ev.task_ms) || 0),
      activeMs: Math.max(0, Number(ev.activeMs ?? ev.active_ms) || 0),
      clientAt: String(ev.clientAt || ev.client_at || new Date().toISOString()),
      receivedAt: String(ev.receivedAt || ev.received_at || new Date().toISOString())
    });
  };

  if (Array.isArray(raw.events)) {
    for (const ev of raw.events.slice(0, 100000)) {
      const tk = String(ev?.session_token || ev?.sessionToken || '').trim();
      pushEvent(tk, ev);
    }
  }

  // Planning
  const planning = [];
  const seenPlanning = new Set();
  const ALLOWED_KINDS = new Set(['bank', 'template', 'profile', 'exclude', 'session', 'control', 'room', 'seat', 'profile8', 'mark', 'rubric', 'rules', 'links', 'avatar', 'curriculum', 'support27']);
  for (const row of (Array.isArray(raw.planning) ? raw.planning : []).slice(0, 5000)) {
    if (!row || typeof row !== 'object') continue;
    const kind = String(row.kind || '').trim();
    const key = String(row.key ?? row.ref ?? '').trim().slice(0, 250);
    if (!ALLOWED_KINDS.has(kind) || !key) continue;
    let value = row.value !== undefined ? row.value : row.payload;
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch {}
    }
    const pk = `${kind}\0${key}`;
    if (seenPlanning.has(pk)) continue;
    seenPlanning.add(pk);
    if(kind==='support27'&&typeof value!=='boolean')throw Error('Marca de ayuda docente no válida.');
    planning.push({ kind, key, value });
  }

  // Sessions
  const sessions = [];
  const seenTokens = new Set();
  const seenCodes = new Set();
  for (const s of (Array.isArray(raw.sessions) ? raw.sessions : []).slice(0, 10000)) {
    if (!s || typeof s !== 'object') continue;
    const token = String(s.token || '').trim().slice(0, 120);
    const code = String(s.code || '').trim().slice(0, 32);
    if (!token || !code || seenTokens.has(token) || seenCodes.has(code)) continue;
    seenTokens.add(token);
    seenCodes.add(code);

    let stList = [];
    if (Array.isArray(s.students)) {
      stList = s.students.map(x => String(x || '').trim().slice(0, 60)).filter(Boolean);
    } else if (typeof s.students_json === 'string') {
      try {
        const parsed = JSON.parse(s.students_json);
        if (Array.isArray(parsed)) stList = parsed.map(x => String(x || '').trim().slice(0, 60)).filter(Boolean);
      } catch {}
    }
    if (!stList.length) continue;

    if (Array.isArray(s.events)) {
      for (const ev of s.events) pushEvent(token, ev);
    }

    const createdAt = String(s.createdAt || s.created_at || new Date().toISOString());
    const expiresAt = String(s.expiresAt || s.expires_at || createdAt);
    const lastActivityAt = String(s.lastActivityAt || s.last_activity_at || createdAt);
    const endedAt = s.endedAt ?? s.ended_at ?? null;
    const app = String(s.app || s.app_id || '').trim().slice(0, 80);
    const appTitle = String(s.appTitle || s.app_title || BUILT_IN_APP_MAP.get(app)?.title || app).trim().slice(0, 100);
    if (!app) continue;

    // Ensure local session.plan is also represented in planning if absent
    if (s.plan && typeof s.plan === 'object') {
      const pk = `session\0${token}`;
      if (!seenPlanning.has(pk)) {
        seenPlanning.add(pk);
        planning.push({ kind: 'session', key: token, value: s.plan });
      }
    }

    sessions.push({
      token,
      code,
      app,
      appTitle,
      students: stList,
      createdAt,
      expiresAt,
      lastActivityAt,
      endedAt: endedAt ? String(endedAt) : null,
      activeMs: Math.max(0, Number(s.activeMs ?? s.active_ms) || 0),
      plan: s.plan && typeof s.plan === 'object' ? s.plan : undefined,
      events: eventsByToken.get(token) || []
    });
  }

  if(mode==='replace'){
    const events=(raw.events?.length||0)+raw.sessions.reduce((n,r)=>n+(r?.events?.length||0),0);
    if(students.length!==raw.students.length||sessions.length!==raw.sessions.length||
       apps.length!==raw.apps.length||sessions.reduce((n,r)=>n+r.events.length,0)!==events)
      throw Error('La copia contiene datos duplicados o incompletos. Revisa el archivo antes de reemplazar.');
  }
  return { config, students, apps, sessions, planning };
}
