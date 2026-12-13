// Planificación común a Pages y al servidor local.
const day = 86400000;
export function schedule(events, now = Date.now(), gaps = [1, 3, 7, 14, 30]) {
  const groups = new Map(),
    seen = new Set();
  const aliases = new Map([
    ['tiros', 'Tablas'],
    ['aros', 'Sumas repetidas'],
    ['total-pelotas', 'Sumas repetidas'],
    ['accents', 'Tildes'],
    ['Patrones y series', 'Patrones y reglas'],
    ['Máquina de reglas', 'Patrones y reglas'],
    ['Conjugación (-ar, -er, -ir)', 'Verbos y conjugación'],
    ['Conjugar verbos en contexto', 'Verbos y conjugación'],
    ['Persona y número del verbo', 'Verbos y conjugación'],
  ]);
  for (const e of [...events].sort(
    (a, b) => Date.parse(a.at) - Date.parse(b.at),
  )) {
    const id = e.session + '|' + e.task;
    if (seen.has(id) || !e.mode || !['attempt', 'reveal'].includes(e.kind))
      continue;
    seen.add(id);
    const at = Date.parse(e.at);
    if (!Number.isFinite(at)) continue;
    const bankId = /^bank-([0-9a-f-]{36})-/.exec(e.task)?.[1];
    const topic = bankId ? 'bank:' + bankId : aliases.get(e.mode) || e.mode;
    // A correct answer to a different multiplication must not clear this one.
    const match = /^(\d{1,2}) × (\d{1,2})(?: = \?)?$/.exec(e.prompt);
    const product = topic === 'Tablas' && match &&
      match.slice(1).every(n => +n >= 1 && +n <= 10)
      ? match.slice(1).map(Number) : null;
    const key = product ? topic + ':' + product.join('x') : topic;
    const prev = groups.get(key);
    const clean = e.kind === 'attempt' && !!e.ok && !e.help;
    // Un acierto distinto de la misma sesión no borra el contenido pendiente.
    if (clean && prev && (prev.session === e.session || at < prev.due))
      continue;
    const stage = !clean
      ? -1
      : !prev
        ? 0
        : Math.min(4, prev.stage + Number(at >= prev.due || prev.stage < 0));
    const due = at + (stage < 0 ? 0 : gaps[stage] * day);
    groups.set(key, {
      topic, stage, due, at, session: e.session, product,
      misses: clean ? 0 : (prev?.misses || 0) + 1,
    });
  }
  return [...groups.values()]
    .filter((x) => x.due <= now)
    .sort((a, b) => (a.stage >= 0) - (b.stage >= 0) || a.due - b.due);
}
export function question(x) {
  const str = (k, n = 100) =>
    String(x[k] ?? '')
      .trim()
      .slice(0, n);
  const item = {};
  for (const k of [
    'area',
    'unit',
    'topic',
    'criterion',
    'type',
    'level',
    'alt',
  ])
    item[k] = str(k);
  item.q = str('q', 800);
  item.text = str('text', 4000);
  item.correct = str('correct', 800);
  item.hint = str('hint', 350);
  item.image = str('image', 90000);
  item.wrong = [
    ...new Set(
      (x.wrong || [])
        .map((v) => String(v).trim().slice(0, 200))
        .filter(Boolean),
    ),
  ];
  if (
    !['Matemáticas', 'Lengua'].includes(item.area) ||
    ![
      'Test',
      'Respuesta corta',
      'Dictado',
      'Lectura',
      'Abierta',
      'Problema',
    ].includes(item.type) ||
    !item.q ||
    !item.topic ||
    !/^[1-4]$/.test(item.level)
  )
    throw Error('Revisa el área, nivel, tipo, contenido y enunciado.');
  if (item.type !== 'Abierta' && !item.correct)
    throw Error('Falta la respuesta correcta.');
  if (
    item.type === 'Test' &&
    (!item.wrong.length ||
      item.wrong.length > 4 ||
      item.wrong.includes(item.correct))
  )
    throw Error(
      'Añade entre una y cuatro alternativas diferentes a la solución.',
    );
  if (item.type === 'Lectura' && !item.text)
    throw Error('Falta el texto de lectura.');
  if (
    item.image &&
    (!item.alt ||
      !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(
        item.image,
      ) ||
      x.image.length > 90000)
  )
    throw Error('Revisa la imagen y su descripción.');
  return item;
}
export async function study({
  kind,
  key,
  value: v,
  store,
  students,
  issue,
  hours,
  history,
  profile,
}) {
  if (kind === 'library')
    return { entries: (await store.get('bank', 'v1')) || [] };
  const entries = (await store.get('bank', 'v1')) || [];
  if (kind === 'editBank') {
    const updated = entries.filter((x) => x.id !== v.remove);
    if (!Array.isArray(v.rows) || v.rows.length > 100)
      throw Error('Importa hasta 100 ejercicios por lote.');
    for (const row of v.rows) {
      const item = question(row);
      const i = updated.findIndex((x) => x.id === row.id);
      if (row.id && i < 0) throw Error('Actualiza el banco antes de editar.');
      if (i < 0) updated.push({ ...item, id: crypto.randomUUID() });
      else updated[i] = { ...item, id: row.id };
    }
    if (new TextEncoder().encode(JSON.stringify(updated)).length > 900000)
      throw Error('Banco lleno. Reduce las imágenes o elimina ejercicios.');
    await store.set('bank', 'v1', updated);
    return { entries: updated };
  }
  const names = [...new Set(v.names)];
  if (
    !names.length ||
    !names.every((n) => students.some((s) => (s.name || s) === n))
  )
    throw Error('Selecciona participantes de la lista.');
  const daily = kind === 'daily',
    sessions = [];
  const selected = daily
    ? []
    : v.ids.map((id) => entries.find((x) => x.id === id));
  if (
    !daily &&
    (!selected.length ||
      selected.length > 30 ||
      selected.includes(undefined) ||
      JSON.stringify(selected).length > 600000)
  )
    throw Error('Elige entre 1 y 30 ejercicios y hasta 600 kB de contenido.');
  const gaps = v.gaps || [1, 3, 7, 14, 30];
  if (
    gaps.length !== 5 ||
    !gaps.every(
      (x, i) =>
        Number.isInteger(x) && x > 0 && x <= 365 && (!i || x > gaps[i - 1]),
    )
  )
    throw Error('Indica cinco intervalos crecientes en días.');
  for (const name of names) {
    const prefs = profile((await store.get('profile', name)) || {});
    const now = Date.now(),
      app = {
        id: daily ? 'repaso' : 'banco',
        title: daily ? 'Entrena tu memoria' : 'Banco de ejercicios',
      };
    let items = selected,
      summary = [];
    if (daily) {
      const available = v.topics.filter(
        (x) =>
          typeof x.topic === 'string' &&
          x.topic.length <= 64 &&
          typeof x.app === 'string' &&
          x.app !== 'lectura',
      );
      if (!available.length) throw Error('No hay contenidos disponibles.');
      const due = schedule(await history(name), now, gaps)
        .map((x) => {
          if (x.topic.startsWith('bank:'))
            return entries.find(
              (row) =>
                row.id === x.topic.slice(5) &&
                (!v.scope || v.scope === 'Ambas' || row.area === v.scope),
            );
          const t = available.find(
            (t) => t.topic.toLowerCase() === x.topic.toLowerCase(),
          );
          return t && { ...t, product: x.product, misses: x.misses };
        })
        .filter(Boolean);
      summary = due.map(x => x.product ? x.topic + ' · ' + x.product.join(' × ') : x.topic);
      const count = Math.min(
        prefs.count || 10,
        Math.max(1, Math.min(10, +v.count || 6)),
      );
      const offset = Math.floor(now / day);
      items = Array.from({ length: count }, (_, i) => {
        const repeat = due.filter((t) => !t.id);
        const t =
          due[i] ||
          (i % 3 !== 2 && repeat.length
            ? repeat[i % repeat.length]
            : available[(offset + i) % available.length]);
        if (t.id) return t;
        return {
          app: t.app,
          topic: t.topic,
          product: due[i]?.product,
          // Start with scaffolding only for repeatedly missed content.
          reinforce: !!v.adaptive && due[i]?.misses >= 2,
          level:
            (t.lang ? prefs.language : prefs.math) ||
            Number(
              students
                .find((s) => s.name === name)
                ?.course?.toString()
                .match(/[34]/)?.[0],
            ) ||
            3,
        };
      });
    } else if (prefs.count) items = items.slice(0, prefs.count);
    if (daily) {
      let size = 0;
      items = items.filter((x) => {
        const bytes = JSON.stringify(x).length;
        if (size + bytes > 600000) return false;
        size += bytes;
        return true;
      });
    }
    const plan = {
      ...prefs,
      app: app.id,
      items,
      count: items.length,
      level: 3,
      topic: app.title,
      title: String(v.title || app.title).slice(0, 80),
      purpose: daily ? 'Refuerzo' : 'Formativa',
      adaptive: !!v.adaptive,
      hints: !!v.hints,
      reveal: !!v.reveal,
      directed: !!v.directed,
      minutes: 0,
      start: new Date(now).toISOString(),
      end: new Date(now + hours * 3600000).toISOString(),
    };
    sessions.push({
      ...(await issue(name, app, plan)),
      summary: [...new Set(items.map((x) => x.topic))],
      due: summary,
      count: items.length,
    });
  }
  return { sessions };
}
