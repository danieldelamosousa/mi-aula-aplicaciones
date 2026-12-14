(() => {
  'use strict';
  const by = (id) => document.getElementById(id);
  const root = by('vida20'),
    app = root.dataset.app,
    nav = by('vNav'),
    doc = by('vDoc'),
    work = by('vWork'),
    level = by('vLevel');
  const arch = app === 'arquitectos',
    bank = app === 'mercadito',
    agenda = app === 'reloj-medidas',
    extra = (bank || agenda) && !root.dataset.directory;
  const topicList = Retos.lifeTopics[app];
  let seed = Math.floor(Math.random() * 1e6);
  let selected = 0,
    scene,
    stage = 0,
    finished = false,
    round = 0,
    score = 0,
    attempted = false,
    opened = false;
  const node = (tag, parent, text = '', cls = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  };
  function btn(parent, title, action, cls = '') {
    const b = node('button', parent, title, cls);
    b.type = 'button';
    b.onclick = action;
    return b;
  }
  function mark(el) {
    el.setAttribute('data-aula-read', '2');
    return el;
  }
  function message(text, good = false) {
    const box = by('vStatus');
    box.textContent = text;
    box.classList.toggle('good', good);
  }
  function status() {
    const el = node('p', work, '', 'vMessage');
    el.id = 'vStatus';
    el.setAttribute('role', 'status');
  }
  const line = (parent) => node('div', parent, '', 'vLine');
  const tool = (parent) => node('div', parent, '', 'vTools');
  // Herramientas comunes del taller
  const panel = node('details', root, '', 'vPanel');
  nav.after(panel);
  const caption = node(
    'summary',
    panel,
    'Herramientas · Lápiz, parejas y retos',
  );
  const controls = tool(panel);
  const toggle = (label) => {
    const l = node('label', controls, label),
      input = node('input', l);
    input.type = 'checkbox';
    l.prepend(input);
    return input;
  };
  const adaptive = toggle('Ajustar nivel'),
    pair = toggle('En pareja');
  const progress = node('p', panel, '', 'vFoot');
  const scope =
    'vida3:' +
    (root.dataset.directory || app) +
    ':' +
    (location.search.includes('libre=1')
      ? 'libre'
      : sessionStorage.getItem('aula-token:' + (root.dataset.directory || app)) || 'local');
  const read = (key, fallback) => {
    try {
      return JSON.parse(sessionStorage.getItem(scope + key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  function keep(key, data) {
    try {
      sessionStorage.setItem(scope + key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  const performanceByTopic = {};
  let failures = 0,
    usedHelp = false,
    turn = 0;
  function checkpoint() {
    if (!scene || selected >= topicList.length) return;
    if (!restore.hidden && !attempted && !score && !scene.draft) return;
    keep(':progress', {
      selected,
      stage,
      round,
      score,
      level: level.value,
      seed,
      scene,
      finished,
    });
    progress.textContent = 'Progreso de esta pestaña · ' + score + ' aciertos';
  }
  function nextRound() {
    const stats = performanceByTopic[scene.topic] || 0;
    if (adaptive.checked && (stats >= 3 || stats <= -2)) {
      level.value = String(
        Math.min(4, Math.max(1, +level.value + Math.sign(stats))),
      );
      performanceByTopic[scene.topic] = 0;
      caption.textContent =
        'Herramientas · Ritmo actual ' + level.selectedOptions[0].textContent;
    }
    round++;
    start();
  }
  function helpSequence(button, hints) {
    let i = 0;
    button.id = 'vHint';
    button.onclick = () => {
      if (finished) return;
      confirmRoute();
      usedHelp = true;
      Aula.hint(scene.topic);
      message('Pista ' + (i + 1) + ' de 3 · ' + hints[i]);
      i = Math.min(2, i + 1);
      button.textContent = i === 2 ? 'Pista final' : 'Pista ' + (i + 1);
    };
  }
  function errorReview(parent) {
    const labels = [
      'No estoy seguro',
      'Cálculo',
      'Enunciado',
      'Operación',
      'Unidades',
      'Lectura de datos',
      'Posición o forma',
    ];
    const label = node('label', parent, '¿Qué has revisado? ', 'vFoot');
    const select = node('select', label);
    select.className = 'vReview';
    labels.forEach((name) => select.add(new Option(name, name)));
    label.hidden = true;
  }
  function solutionPath(s) {
    const path = node('div', work, '', 'vPath');
    const note = node('div', path, s.h);
    if (s.method) node('strong', note, s.method + ' =', 'vCalculation');
    node('span', path, (s.a + ' ' + s.unit).trim());
  }
  function printLevels() {
    if (selected >= topicList.length) return;
    const w = window.open('', '_blank');
    if (!w) return;
    const page = w.document.body;
    node(
      'style',
      page,
      'body{font:16px/1.5 system-ui}section{break-after:page}p{margin:18px 0}td{padding:5px;border:1px solid}table{border-collapse:collapse}',
    );
    const keys = [];
    for (let i = 1; i <= 4; i++) {
      const s = Retos.life(app, topicList[selected], i, round, seed);
      const sheet = node('section', page);
      node('h2', sheet, s.title + ' · ' + String.fromCharCode(64 + i));
      node(
        'p',
        sheet,
        'Nombre __________________________   Fecha ______________',
      );
      const table = node('table', sheet);
      s.rows.forEach((row) => {
        const tr = node('tr', table);
        row.forEach((v) => node('td', tr, v));
      });
      node('p', sheet, s.note);
      s.steps.forEach((v, j) =>
        node(
          'p',
          sheet,
          j +
            1 +
            '. ' +
            v.q +
            ' ' +
            (v.options ? v.options.join(' / ') : ' __________ ' + v.unit),
        ),
      );
      keys.push(s.steps.map((v) => v.a + ' ' + v.unit).join(' · '));
    }
    if (!new URLSearchParams(location.search).has('aula')) {
      node('h2', page, 'Soluciones del docente');
      keys.forEach((k, i) =>
        node('p', page, String.fromCharCode(65 + i) + ' · ' + k),
      );
    }
    w.print();
  }
  const sheets = btn(
    controls,
    new URLSearchParams(location.search).has('aula')
      ? 'Fichas A–D'
      : 'Fichas A–D y soluciones',
    printLevels,
  );
  function challenge(weekly) {
    const today = new Date(
      new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }),
    );
    let day = Math.floor(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()) /
        86400000,
    );
    if (weekly) day = Math.floor((day + 3) / 7);
    seed = day + (weekly ? 700000 : 0);
    round = 0;
    selected = seed % topicList.length;
    picker.value = String(selected);
    saved.clear();
    start();
    caption.textContent =
      'Herramientas · Reto ' +
      (weekly ? 'semanal' : 'diario') +
      ' · ' +
      scene.topic;
  }
  btn(controls, 'Reto diario', () => challenge(false));
  btn(controls, 'Reto semanal', () => challenge(true));
  const restore = btn(controls, 'Retomar último reto', () => {
    const s = read(':progress', null);
    if (!s || s.selected >= topicList.length) return;
    saved.clear();
    ({ selected, stage, round, score, seed, scene } = s);
    picker.value = String(selected);
    level.value = s.level;
    turn = score;
    panel.open = false;
    if (
      s.finished &&
      ((arch && [0, 3, 4].includes(selected)) ||
        stage + 1 >= scene.steps.length)
    ) {
      round++;
      start();
      return;
    }
    if (s.finished) stage++;
    doc.replaceChildren();
    work.replaceChildren();
    syncNav();
    if (arch) architect(false);
    else {
      ticket();
      question();
    }
    panel.open = false;
  });
  restore.hidden = !read(':progress', null);
  const paper = node('details', panel);
  node('summary', paper, 'Cuaderno de operaciones');
  const canvas = node('canvas', paper);
  canvas.width = 1080;
  canvas.height = 420;
  canvas.setAttribute('aria-label', 'Pizarra para escribir operaciones a mano');
  const ctx = canvas.getContext('2d'),
    strokes = [];
  let drawing = false;
  function paint() {
    ctx.clearRect(0, 0, 1080, 420);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#143d66';
    for (const stroke of strokes) {
      ctx.beginPath();
      for (const [x, y] of stroke) ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  function point(e) {
    const r = canvas.getBoundingClientRect();
    strokes
      .at(-1)
      .push([
        ((e.clientX - r.left) * 1080) / r.width,
        ((e.clientY - r.top) * 420) / r.height,
      ]);
    paint();
  }
  canvas.onpointerdown = (e) => {
    if (drawing) return;
    canvas.setPointerCapture(e.pointerId);
    drawing = true;
    strokes.push([]);
    point(e);
  };
  canvas.onpointermove = (e) => {
    if (drawing && canvas.hasPointerCapture(e.pointerId)) point(e);
  };
  canvas.onlostpointercapture = () => (drawing = false);
  btn(paper, 'Deshacer trazo', () => {
    strokes.pop();
    paint();
  });
  btn(paper, 'Limpiar', () => {
    strokes.length = 0;
    paint();
  });
  const notes = node('textarea', paper);
  notes.placeholder = 'También puedes escribir aquí tus operaciones';
  notes.setAttribute('aria-label', 'Operaciones');
  pair.onchange = () => {
    const role = by('vRole');
    if (role) role.hidden = !pair.checked;
  };

  function meta() {
    const role = node(
      'p',
      work,
      turn % 2 ? 'B resuelve · A comprueba' : 'A resuelve · B comprueba',
      'vBrief',
    );
    role.id = 'vRole';
    role.hidden = !pair.checked;
    const row = line(work);
    node('span', row, 'Ronda ' + (round + 1), 'vBadge');
    node(
      'span',
      row,
      score + (score === 1 ? ' acierto' : ' aciertos'),
      'vBadge',
    );
  }
  function activate() {
    if (!scene) return;
    Aula.activate(scene.topic);
  }
  function begin(q) {
    finished = false;
    failures = 0;
    usedHelp = false;
    checkpoint();
    activate();
    if (scene.routes && !scene.locked) scene.pending = q;
    else Aula.begin(scene.topic, q, 'Nivel ' + level.value);
  }
  function confirmRoute() {
    if (!scene?.pending) return;
    Aula.begin(scene.topic, scene.pending, 'Nivel ' + level.value);
    delete scene.pending;
    scene.locked = true;
    doc.querySelectorAll('.vRoutes button').forEach((b) => (b.disabled = true));
  }
  function report(ok, value) {
    if (finished) return;
    attempted = true;
    confirmRoute();
    if (!ok) failures++;
    const review = work.querySelector('.vReview');
    const note =
      review?.selectedIndex > 0
        ? ' · Revisión indicada por el alumno · ' + review.value
        : '';
    Aula.attempt(scene.topic, ok, String(value) + note);
    if (!ok && review) review.parentElement.hidden = false;
    if (ok || failures === 1) {
      const prev = performanceByTopic[scene.topic] || 0;
      if (!ok) performanceByTopic[scene.topic] = Math.min(0, prev) - 1;
      else if (!failures)
        performanceByTopic[scene.topic] = usedHelp ? 0 : Math.max(0, prev) + 1;
    }
    if (!ok) checkpoint();
    if (ok) {
      score++;
      turn++;
      finished = true;
      checkpoint();
      work.querySelector('.vLine .vBadge:last-child').textContent =
        score + (score === 1 ? ' acierto' : ' aciertos');
    }
  }
  function advance() {
    if (stage + 1 < scene.steps.length) {
      stage++;
      question();
    } else {
      nextRound();
    }
  }
  function icon(n) {
    const shapes = [
      '<rect x="11" y="16" width="92" height="48" rx="9" fill="#ffbf52"/><path d="M17 25h75v20H17z" fill="#fff"/><path d="M36 25v20m20-20v20m20-20v20"/><circle cx="30" cy="65" r="9" fill="#fff"/><circle cx="85" cy="65" r="9" fill="#fff"/>',
      '<rect x="18" y="35" width="82" height="33" rx="5" fill="#ef997f"/><path d="M19 48q10 10 20 0t20 0t20 0t20 0M38 35V19m21 16V19m21 16V19"/><path d="M37 9l2 3m19-3 2 3m19-3 2 3" stroke="#dd6a13" stroke-width="7"/>',
      '<circle cx="60" cy="40" r="34" fill="#fff"/><circle cx="60" cy="40" r="23" fill="#ffc85b"/><path d="M13 11v56m-6-56v17h12V11m86 56V11q-15 10-9 30h9"/>',
      '<path d="M35 9h50q0 40-25 43Q35 48 35 9Zm0 7H17q0 23 23 23m45-23h18q0 23-22 23M60 52v13m-20 4h40" fill="#ffc445"/>',
      '<path d="M10 40L60 6l50 34H98v31H22V40Z" fill="#ffcb70"/><path d="M48 71V44h24v27" fill="#fff"/>',
      '<rect x="26" y="6" width="68" height="56" rx="12" fill="#74b4ec"/><path d="M36 16h48v22H36z" fill="#fff"/><path d="M60 16v22M40 62l-8 12m48-12 8 12M39 50h6m31 0h6"/>',
      '<path d="M31 16h49L69 69H43Z" fill="#fff"/><path d="M38 37h37l-6 32H43Z" fill="#ffcf63"/><path d="M80 24q28-3 17 20l-21 7M54 31L74 5h16"/>',
      '<path d="M12 27L60 6l48 21H12Zm6 40h84M26 34v26m23-26v26m23-26v26m22-26v26" fill="#ffd26b" stroke-width="6"/>',
      '<rect x="21" y="14" width="78" height="57" rx="8" fill="#fff"/><path d="M21 32h78M40 7v14M80 7v14m-41 24h9m8 0h9m8 0h9M39 57h9m8 0h9"/>',
    ];
    return (
      '<svg aria-hidden="true" viewBox="0 0 120 80" fill="none" stroke="#223f53" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">' +
      shapes[n] +
      '</svg>'
    );
  }
  // Dibujar solo los datos del enunciado. Cada marco representa un grupo.
  const illustrations = {
    book: '<rect x="7" y="5" width="38" height="51" rx="4" fill="#ecf7ff"/><rect x="7" y="2" width="38" height="50" rx="4" fill="#3983c8"/><path d="M14 3v48" stroke="#154e87"/><path d="M3 10h8M3 20h8M3 30h8M3 40h8" stroke-linecap="round" stroke-width="3"/><rect x="20" y="12" width="20" height="14" rx="2" fill="#fff"/><path d="M24 17h12m-12 4h8" stroke-width="1"/>',
    milk: '<path d="M16 8h16v6q0 3 6 8v29q0 5-5 5H15q-5 0-5-5V22q6-5 6-8Z" fill="white"/><rect x="14" y="3" width="20" height="7" rx="2" fill="#2265ad"/><path d="M10 26h28v20H10Z" fill="#b9e8ff"/><text x="24" y="40" text-anchor="middle" fill="#153d60" stroke="none" font-size="13" font-weight="800">1 L</text>',
    seat: '<rect x="7" y="8" width="34" height="36" rx="9" fill="#e17160"/><rect x="4" y="32" width="40" height="17" rx="5" fill="#ffb193"/><path d="M10 49v6m28-6v6" stroke-width="4"/>',
  };
  function picture(parent, kind, count = 1) {
    const strip = node('span', parent, '', 'vObjects');
    strip.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const item = node('span', strip, '', 'vObject');
      if (illustrations[kind]) {
        item.innerHTML = '<svg viewBox="0 0 48 60" fill="none" stroke="#21445a" stroke-width="1.8">' + illustrations[kind] + '</svg>';
      } else item.textContent = kind;
    }
    return strip;
  }

  function visualData() {
    if (!bank && app !== 'misiones') return;
    const value = i => scene.rows[i][1];
    const num = i => parseInt(value(i), 10);
    const panel = node('div', doc, '', 'vExamples');
    const card = (title, kind, count, label) => {
      const box = node('div', panel, '', 'vExample');
      node('strong', box, title);
      const group = picture(box, kind, count);
      if (label) node('span', box, label, 'vCaption');
      return group;
    };
    if (bank) {
      switch (selected) {
        case 0:
          card('Entra dinero', '📥', 1, value(1) + ' y ' + value(3));
          card('Sale dinero', '📤', 1, value(2));
          break;
        case 1:
          card('En mi hucha', '🐷', 1, value(0));
          card('Cada semana', '🪙', 1, '+ ' + value(2));
          card('Mi meta', '🚲', 1, value(1));
          break;
        case 2: case 5:
          card('Necesito', '🚌', 1, value(1));
          card('Reservo', '🔒', 1, value(2));
          card('Opcional', '🎮', 1, value(3));
          break;
        case 3:
          card('Tienda A · 1 cuaderno', 'book', 1, value(1) + ' por unidad');
          card('Tienda B · lote de ' + num(0), 'book', num(0), value(2) + ' por todo el lote');
          break;
        case 4:
          card('Antes', '🎒', 1, value(0));
          card('Se descuenta', '🏷️', 1, value(1));
          break;
        case 6: {
          const size = value(0) === '3 × 2' ? 3 : 2;
          const half = value(0).includes('50');
          const group = card('Un grupo · ' + value(0), 'book', size,
            'Si sobra algún cuaderno, se paga entero.');
          Array.from(group.children).forEach((item, i) => {
            const reduced = i === size - 1;
            node('b', item, reduced ? (half ? 'Mitad' : 'Gratis') : 'Pago');
            if (reduced) item.classList.add('vReduced');
          });
          group.removeAttribute('aria-hidden');
          break;
        }
        case 7:
          for (const i of [0, 1]) {
            const count = num(i);
            card('Paquete ' + (i ? 'B' : 'A') + ' · ' + count + ' cuadernos',
              'book', count, value(i).split(' por ')[1] + ' por el paquete');
          }
      }
      return;
    }
    switch (selected) {
      case 0:
        card('Todo el grupo', '🚌', 1, value(1));
        card('Cada viajero', '🎟️', 1, value(2));
        break;
      case 1: card('Una tarta 🎂', '🍰', num(1), value(1) + ' raciones'); break;
      case 2: card('Pedido de una persona', scene.note.includes('fruta') ? '🥖 + 🍎' : '🥖 + 💧', 1, value(3) + ' personas'); break;
      case 3: card('Un equipo', '👕', num(1), value(1) + ' jugadores'); break;
      case 13: {
        const tomatoes = value(0).includes('Tomates');
        card('En cada metro cuadrado', tomatoes ? '🍅' : '🥬', tomatoes ? 2 : 4, value(0));
        break;
      }
      case 4: {
        const grid = card('Largo · ' + value(0), '', 0, 'Ancho · ' + value(1));
        grid.classList.add('vRectangle');
        grid.style.aspectRatio = num(0) + ' / ' + num(1);
        grid.style.backgroundSize = (100 / num(0)) + '% ' + (100 / num(1)) + '%';
        break;
      }
      case 5:
        card('En la estación', '🚉', 1, value(0));
        card('Salida', '🚆', 1, value(1));
        card('Llegada', '🏁', 1, value(2));
        break;
      case 6:
        card('Una jarra · ' + value(0) + ' raciones', '🍌', num(1), value(1) + ' plátanos + ' + value(2) + ' de leche');
        break;
      case 7: card(value(0), '🎟️', num(1), 'Un pase por persona · ' + value(3)); break;
      case 8: {
        const tent = value(0).startsWith('Tiendas');
        card(tent ? '⛺ Una tienda' : '🏠 Una cabaña', '🛏️', tent ? 2 : 4, tent ? '2 plazas' : '4 plazas');
        break;
      }
      case 9:
        card('1 pack de leche', 'milk', 2, '2 botellas de 1 L · ' + value(2) + ' el pack');
        card('Necesitas', '🛒', 1, value(1) + ' de leche');
        break;
      case 10:
        card('Una pareja', value(0).includes('gatos') ? '🐱' : '🐶', 2, '1 L de agua al día');
        card('Por animal', '🥣', 1, value(2));
        break;
      case 11:
        card('Una venta', value(0).includes('fruta') ? '🍎' : '📿', 1, value(2));
        card('Gasto total', '🧾', 1, value(3));
        break;
      case 12:
        for (const i of [1, 2]) card(scene.rows[i][0], '🚌', 1, value(i));
        break;
      case 14: {
        const seats = card('Una fila · ' + value(1) + ' butacas', 'seat', num(1), value(0) + ' filas en la sala');
        seats.style.flexWrap = 'nowrap';
        break;
      }
    }
  }


  function ticket() {
    doc.replaceChildren();
    const cover = node('div', doc, '', 'vTicket'),
      title = node('div', cover);
    node(
      'small',
      title,
      bank
        ? 'BANCO DEL AULA'
        : agenda
          ? 'MI AGENDA'
          : 'MISIÓN ' + String(selected + 1).padStart(2, '0'),
    );
    mark(node('h2', title, scene.title));
    cover.insertAdjacentHTML(
      'beforeend',
      icon(
        bank
          ? 7
          : agenda
            ? 8
            : [0, 1, 2, 3, 4, 5, 6, 3, 4, 2, 6, 1, 0, 4, 5][selected],
      ),
    );
    if (scene.routes) {
      const choices = tool(doc);
      node('strong', choices, 'Elige tu plan');
      scene.routes.forEach((name, i) => {
        const b = btn(choices, name, () => {
          if (scene.locked || i === scene.branch) return;
          const actual = scene.origin;
          scene = Retos.life(
            app,
            topicList[selected],
            +level.value,
            round,
            actual,
            !!i,
          );
          scene.origin = actual;
          scene.branch = i;
          ticket();
          question();
        });
        b.setAttribute('aria-pressed', String(i === scene.branch));
        b.disabled = !!scene.locked;
      });
      choices.classList.add('vRoutes');
    }
    if (scene.map) {
      const route = node('div', doc, '', 'vRoute');
      scene.map.forEach((name) => node('strong', route, name));
    }
    visualData();
    const slip = mark(node('dl', doc, '', 'vSlip'));
    if (!bank && !agenda) {
      slip.classList.add(
        [0, 5, 7, 12, 14].includes(selected) ? 'vPass' : 'vReceipt',
      );
      if (selected === 13) {
        const plot = node('div', doc, '', 'vPlot');
        const w = parseInt(scene.rows[1][1]),
          h = parseInt(scene.rows[2][1]);
        plot.style.gridTemplateColumns = 'repeat(' + w + ',1fr)';
        for (let i = 0; i < w * h; i++) node('span', plot, '✤');
      }
    }
    const mission = app === 'misiones';
    if (mission) {
      const guide = node('p', doc, 'Toca los datos que necesitas para resolver cada paso.', 'vNote');
      slip.before(guide);
    }
    for (const [a, b] of scene.rows) {
      const title = node('dt', slip, a);
      const value = node('dd', slip, mission ? '' : b);
      if (!mission) continue;
      const toggle = btn(value, b, () => {
        const on = toggle.getAttribute('aria-pressed') !== 'true';
        toggle.setAttribute('aria-pressed', String(on));
        title.style.backgroundColor = on ? '#fff1aa' : '';
        toggle.textContent = (on ? '✓ ' : '') + b;
      });
      toggle.setAttribute('aria-label', a + ' · ' + b);
      toggle.setAttribute('aria-pressed', 'false');
      toggle.style.cssText = 'width:100%;padding:6px;overflow-wrap:anywhere;white-space:normal';
      title.style.cursor = 'pointer';
      title.onclick = () => toggle.click();
    }
    if (scene.note) mark(node('p', doc, scene.note, 'vNote'));
    if (agenda && (selected < 2 || selected >= 6)) calendar();
    if (agenda && [2, 4, 5].includes(selected)) {
      const row = tool(doc);
      for (const t of scene.rows[0][1].split(' – ')) {
        const [h, m] = t.split(':').map(Number);
        clock(row, h * 60 + m);
      }
    }
    if (agenda && selected === 3) weekPlan();
    if (bank && selected === 1) {
      const max = parseInt(scene.rows[1][1]),
        start = parseInt(scene.rows[0][1]);
      const meter = node('progress', doc);
      meter.max = max;
      meter.value = start;
      meter.style.width = '100%';
      meter.setAttribute('aria-label', 'Ahorro inicial');
    }
  }
  function context() {
    return [
      scene.title,
      ...scene.rows.map((x) => x.join(' ')),
      scene.note,
    ].join(' · ');
  }
  function question() {
    work.replaceChildren();
    meta();
    const s = scene.steps[stage];
    begin(context() + ' · ' + s.q);
    for (const prev of scene.steps.slice(0, stage))
      node(
        'p',
        work,
        (prev.shown ? 'Solución consultada · ' : '') +
          prev.q +
          ' ' +
          prev.a +
          ' ' +
          prev.unit,
        prev.shown ? 'vNote' : 'vSuccess',
      );
    node('small', work, 'PASO ' + (stage + 1) + ' DE ' + scene.steps.length);
    const h = node('h2', work, s.q);
    h.setAttribute('data-aula-read', '3');
    const controls = node('div', work);
    errorReview(work);
    const actions = tool(work);
    status();
    function complete(ok) {
      controls
        .querySelectorAll('input,button')
        .forEach((el) => (el.disabled = true));
      actions.replaceChildren();
      solutionPath(s);
      checkpoint();
      message(
        ok
          ? '¡Correcto! ' + s.a + ' ' + s.unit
          : 'Solución · ' + s.a + ' ' + s.unit + '. ' + s.h,
        ok,
      );
      const next = btn(
        actions,
        stage + 1 < scene.steps.length ? 'Siguiente paso →' : 'Otro reto →',
        advance,
        'primary',
      );
      next.focus({ preventScroll: true });
    }
    function check(answer) {
      if (finished) return;
      if (!answer.trim()) {
        message('Escribe una respuesta.');
        return;
      }
      const ok = s.options
        ? s.a === answer
        : /^\d+$/.test(answer) && Number(answer) === Number(s.a);
      report(ok, answer);
      if (ok) complete(true);
      else {
        message(
          s.options
            ? 'Revisa los datos antes de elegir otra opción.'
            : 'Revisa tu resultado. Es ' +
                (Number(answer) > Number(s.a) ? 'mayor' : 'menor') +
                ' de lo que buscas.',
        );
        controls.querySelector('input')?.select();
        solution.hidden = false;
      }
    }
    helpSequence(btn(actions, 'Pista'), [
      s.unit
        ? 'Busca los datos para responder en ' + s.unit + '.'
        : 'Lee la pregunta y localiza los datos en el documento.',
      s.h,
      (stage
        ? 'Recuerda el paso anterior · ' +
          scene.steps[stage - 1].a +
          ' ' +
          scene.steps[stage - 1].unit +
          '. '
        : '') +
        (s.options
          ? 'Descarta una opción que contradiga los datos.'
          : Number(s.a) === 0
            ? 'Comprueba si queda algo.'
            : 'El resultado está entre ' +
              Math.max(0, Number(s.a) - 2) +
              ' y ' +
              (Number(s.a) + 3) +
              '.'),
    ]);
    const solution = btn(actions, 'Ver solución', () => {
      Aula.reveal(scene.topic);
      finished = true;
      s.shown = true;
      complete(false);
    });
    solution.hidden = true;
    if (s.options) {
      controls.className = 'vAnswers';
      const options = [...s.options];
      for (let i = options.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [options[i], options[j]] = [options[j], options[i]];
      }
      for (const a of options) btn(controls, a, () => check(a));
    } else {
      const area = node('label', controls, '', 'vInput'),
        input = node('input', area);
      input.inputMode = 'none';
      input.maxLength = 6;
      input.autocomplete = 'off';
      input.setAttribute('aria-label', 'Resultado');
      node('span', area, s.unit);
      input.oninput = () =>
        (input.value = input.value.replace(/\D/g, '').slice(0, 6));
      input.onkeydown = (e) => {
        if (e.key === 'Enter') check(input.value);
      };
      const keys = node('div', controls, '', 'vKeys');
      keys.style.marginTop = '9px';
      for (const n of [7, 8, 9, 4, 5, 6, 1, 2, 3, '←', 0, 'Vaciar']) {
        const b = btn(keys, n, () => {
          input.value =
            n === '←'
              ? input.value.slice(0, -1)
              : n === 'Vaciar'
                ? ''
                : (input.value + n).slice(0, 6);
        });
        if (n === '←') b.setAttribute('aria-label', 'Borrar cifra');
      }
      btn(actions, 'Comprobar', () => check(input.value), 'primary');
    }
  }
  function calendar() {
    let { year, month, day } = scene.calendar,
      annual = false;
    const panel = node('div', doc);
    const weekdays = Retos.weekdays;
    const count = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const offset = (y, m) => (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
    function shift(d) {
      const date = new Date(Date.UTC(year, month + (annual ? 12 * d : d), 1));
      year = date.getUTCFullYear();
      month = date.getUTCMonth();
      draw();
    }
    function draw() {
      panel.replaceChildren();
      const header = line(panel);
      btn(header, '‹', () => shift(-1)).setAttribute('aria-label', 'Anterior');
      node('strong', header, (annual ? '' : Retos.months[month] + ' ') + year);
      btn(header, '›', () => shift(1)).setAttribute('aria-label', 'Siguiente');
      btn(header, annual ? 'Ver mes' : 'Ver año', () => {
        annual = !annual;
        draw();
      });
      const grid = node('div', panel, '', annual ? 'vYear' : 'vMonth');
      grid.style.marginTop = '9px';
      if (annual) {
        Retos.months.forEach((name, m) => {
          const b = btn(grid, name, () => {
            month = m;
            annual = false;
            draw();
          });
          node('span', b, count(year, m) + ' días');
          const mini = node('span', b, '', 'miniMonth');
          for (let i = 0; i < offset(year, m); i++) node('i', mini);
          for (let i = 1; i <= count(year, m); i++) node('i', mini, i);
        });
      } else {
        for (const name of weekdays) node('strong', grid, name.slice(0, 2));
        for (let i = 0; i < offset(year, month); i++) node('span', grid);
        const reading = node('p', panel, '', 'vFoot');
        reading.setAttribute('role', 'status');
        for (let i = 1; i <= count(year, month); i++) {
          const date = new Date(Date.UTC(year, month, i));
          const b = btn(grid, i, () => {
            grid
              .querySelectorAll('button')
              .forEach((other) =>
                other.setAttribute('aria-pressed', String(other === b)),
              );
            reading.textContent =
              weekdays[(date.getUTCDay() + 6) % 7] +
              ', ' +
              Retos.dateText(date);
          });
          if (
            i === day &&
            year === scene.calendar.year &&
            month === scene.calendar.month
          )
            b.className = 'mark';
        }
      }
    }
    draw();
  }
  function weekPlan() {
    const panel = node('details', doc);
    node('summary', panel, 'Organiza tus tardes');
    node(
      'p',
      panel,
      'Ensaya un cambio de horario. Para responder, usa el horario original.',
      'vFoot',
    );
    const names = [...new Set([...scene.rows.map((x) => x[1]), 'Biblioteca'])];
    const fields = scene.rows.map(([day, act]) => {
      const label = node('label', panel, day, 'planrow'),
        select = node('select', label);
      names.forEach((v) => select.add(new Option(v, v)));
      select.value = act;
      return select;
    });
    const note = node('p', panel);
    note.setAttribute('role', 'status');
    fields.forEach(
      (f) =>
        (f.onchange = () => {
          const vals = fields.map((x) => x.value).filter((x) => x !== 'Libre');
          note.textContent =
            vals.length !== new Set(vals).size
              ? 'Hay actividades repetidas.'
              : vals.length + ' tardes ocupadas.';
        }),
    );
  }
  function clock(parent, minutes) {
    const timeLabel = Retos.clockText(minutes);
    const face = node('div', parent, '', 'vClock');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 120 120');
    svg.setAttribute('aria-label', 'Reloj de agujas ' + timeLabel);
    function shape(tag, attributes) {
      const el = document.createElementNS(svg.namespaceURI, tag);
      for (const [key, value] of Object.entries(attributes))
        el.setAttribute(key, value);
      svg.append(el);
      return el;
    }
    shape('circle', {
      cx: 60,
      cy: 60,
      r: 57,
      fill: '#fff',
      stroke: '#674681',
      'stroke-width': 3,
    });
    for (let i = 1; i <= 12; i++) {
      const a = (i * Math.PI) / 6;
      shape('text', {
        x: 60 + 45 * Math.sin(a),
        y: 64 - 45 * Math.cos(a),
        'text-anchor': 'middle',
        'font-size': 11,
        fill: '#163849',
      }).textContent = i;
    }
    for (const [angle, length, color, width] of [
      [minutes * 0.5, 25, '#173746', 5],
      [minutes * 6, 39, '#b74332', 3],
    ]) {
      shape('line', {
        x1: 60,
        y1: 60,
        x2: 60,
        y2: 60 - length,
        stroke: color,
        'stroke-width': width,
        'stroke-linecap': 'round',
        transform: 'rotate(' + angle + ' 60 60)',
      });
    }
    face.append(svg);
    node('strong', face, timeLabel);
    return face;
  }
  function planner() {
    const durations = [35, 60, 20, 15, 45],
      names = [
        'Deberes',
        'Entrenamiento',
        'Merienda',
        'Lectura',
        'Tiempo libre',
      ];
    const n = +level.value + 1,
      day = (seed + round) % 5,
      first = 16 * 60,
      slots = 36;
    const q =
      'Organiza el ' +
      Retos.weekdays[day] +
      ' de 16:00 a 19:00. Coloca cada actividad una vez, sin solapamientos.' +
      (n >= 4 ? ' Merienda antes de entrenar.' : '');
    mark(node('h2', doc, 'Organiza tu día'));
    mark(node('p', doc, q, 'vBrief'));
    node(
      'p',
      doc,
      'Arrastra una actividad a su hora o elígela y toca una casilla. Cada salto son 5 minutos.',
      'vFoot',
    );
    meta();
    begin(q);
    let active = 0,
      weekly = false;
    const times = Array(n).fill(null),
      chips = tool(doc),
      timeline = node('div', doc);
    const events = names.slice(0, n).map((name, i) => {
      const b = btn(chips, name + ' · ' + durations[i] + ' min', () => {
        active = i;
        draw();
      });
      b.classList.add('vHandle');
      b.onpointerdown = (e) => {
        active = i;
        b.setPointerCapture(e.pointerId);
      };
      b.onpointermove = (e) => {
        if (!b.hasPointerCapture(e.pointerId)) return;
        work.querySelector('.target')?.classList.remove('target');
        document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest('[data-minute]')
          ?.classList.add('target');
      };
      b.onpointerup = (e) => {
        const el = document
          .elementFromPoint(e.clientX, e.clientY)
          ?.closest('[data-minute]');
        if (el && work.contains(el)) {
          place(+el.dataset.minute);
          el.classList.remove('target');
        }
      };
      return b;
    });
    const row = tool(work),
      view = btn(row, 'Ver semana', () => {
        weekly = !weekly;
        draw();
      });
    btn(row, 'Quitar actividad', () => {
      if (!finished) {
        times[active] = null;
        draw();
      }
    });
    const board = node('div', work, '', 'vHours'),
      summary = node('div', work);
    const buttons = Array.from({ length: slots }, (_, i) => {
      const t = first + i * 5,
        b = btn(board, Retos.clockText(t), () => place(t));
      b.dataset.minute = t;
      return b;
    });
    function warning() {
      for (let i = 0; i < n; i++) {
        const t = times[i];
        if (t == null) continue;
        if (t + durations[i] > first + 180)
          return names[i] + ' termina después de las 19:00.';
        for (let j = 0; j < i; j++)
          if (
            times[j] != null &&
            times[j] < t + durations[i] &&
            t < times[j] + durations[j]
          )
            return names[j] + ' y ' + names[i] + ' coinciden.';
      }
      if (n >= 4 && times[2] != null && times[1] != null && times[2] > times[1])
        return 'La merienda debe ir antes de entrenar.';
      return '';
    }
    function place(t) {
      if (finished) return;
      times[active] = t;
      draw();
      message(
        warning() || names[active] + ' empieza a las ' + Retos.clockText(t),
        !warning(),
      );
    }
    function outline() {
      return times.map(
        (t, i) =>
          names[i] +
          ' · ' +
          (t == null
            ? 'Pendiente'
            : Retos.clockText(t) + ' – ' + Retos.clockText(t + durations[i])),
      );
    }
    function draw() {
      events.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(i === active)),
      );
      buttons.forEach((b, i) => {
        const t = first + 5 * i;
        const count = times.filter(
          (start, j) =>
            start !== null && start <= t && t < start + durations[j],
        ).length;
        b.dataset.busy = String(Math.min(2, count));
        b.setAttribute(
          'aria-label',
          b.textContent + (count ? ' ocupado' : ' libre'),
        );
      });
      summary.replaceChildren();
      timeline.replaceChildren();
      clock(timeline, times[active] ?? first);
      view.textContent = weekly ? 'Ver día' : 'Ver semana';
      board.hidden = weekly;
      if (weekly)
        Retos.weekdays.forEach((name, i) =>
          node(
            'p',
            summary,
            name +
              ' · ' +
              (i === day ? outline().join(' / ') : 'Sin actividades'),
            'vBrief',
          ),
        );
      else
        outline().forEach((text, i) =>
          btn(
            summary,
            text,
            () => {
              active = i;
              draw();
            },
            'vTask',
          ),
        );
    }
    draw();
    workshopCheck(
      () =>
        warning() ||
        (times.includes(null) ? 'Faltan actividades por colocar.' : ''),
      () => outline().join(' / '),
      [
        'Empieza a las 16:00.',
        'Suma la duración para encontrar el final.',
        n >= 4
          ? 'Prueba primero deberes y merienda.'
          : 'Haz las actividades seguidas.',
      ],
      () => {
        let t = first;
        for (const i of [0, 2, 1, 3, 4])
          if (i < n) {
            times[i] = t;
            t += durations[i];
          }
        weekly = false;
        draw();
      },
    );
  }
  function school() {
    const defaults = ['2028-02-26', '2028-03-03'];
    let [from, to, holidays] = read(':school', [...defaults, []]);
    mark(node('h2', doc, 'Calendario escolar'));
    node(
      'p',
      doc,
      'Marca o desmarca días no lectivos. Los sábados y domingos ya están excluidos. Calendario de práctica configurable.',
      'vNote',
    );
    const fields = tool(doc);
    function dateField(label, value) {
      const input = node('input', node('label', fields, label));
      input.type = 'date';
      input.min = '1900-01-01';
      input.max = '2100-12-31';
      input.value = value;
      input.required = true;
      return input;
    }
    const a = dateField('Desde ', from),
      b = dateField('Hasta ', to),
      note = node('p', doc, '', 'vFoot');
    const list = node('div', doc, '', 'vSchool');

    function build() {
      if (!a.reportValidity() || !b.reportValidity()) return;
      const n = (b.valueAsNumber - a.valueAsNumber) / 86400000 + 1;
      if (n < 1 || n > 366) {
        note.textContent = 'Selecciona entre 1 y 366 días en orden.';
        return;
      }
      from = a.value;
      to = b.value;
      keep(':school', [from, to, holidays]);
      list.replaceChildren();
      work.replaceChildren();
      const dates = Retos.schoolDays(from, to, holidays);
      const q =
        'Cuenta desde ' +
        Retos.dateText(new Date(from)) +
        ' hasta ' +
        Retos.dateText(new Date(to)) +
        ', ambos incluidos.';
      note.textContent = 'Los días marcados con × no tienen clase.';
      dates.forEach((d) => {
        const btnDay = btn(
          list,
          Retos.weekdays[d.weekday].slice(0, 2) +
            ' ' +
            d.iso.slice(5).split('-').reverse().join('/') +
            (d.lesson ? '' : ' ×'),
          () => {
            holidays = holidays.includes(d.iso)
              ? holidays.filter((v) => v !== d.iso)
              : [...holidays, d.iso];
            build();
          },
        );
        btnDay.disabled = d.weekday > 4;
        btnDay.setAttribute('aria-pressed', String(!d.lesson));
      });
      meta();
      mark(node('h2', work, q));
      const count = dates.filter((d) => d.lesson).length;
      const values = ['Días naturales', 'Días lectivos'].map((text) => {
        const el = node('input', node('label', work, text + ' '));
        el.type = 'number';
        el.min = 0;
        el.max = 366;
        el.required = true;
        return el;
      });
      let started = false;
      finished = false;
      failures = 0;
      usedHelp = false;
      function ensure() {
        if (!started) {
          begin(
            q +
              ' Días sin clase entre semana · ' +
              dates
                .filter((d) => !d.lesson && d.weekday < 5)
                .map((d) => d.iso)
                .join(', '),
          );
          started = true;
        }
      }
      scene.onBegin = ensure;
      workshopCheck(
        () => {
          ensure();
          if (values.some((v) => !v.checkValidity()))
            return 'Completa los dos recuentos.';
          if (+values[0].value !== dates.length)
            return 'Cuenta también el día de inicio y el final.';
          if (+values[1].value !== count)
            return 'Retira los fines de semana y los días marcados.';
        },
        () => values.map((v) => v.value).join(' / '),
        [
          'Cuenta todos los días del intervalo.',
          'Febrero puede tener 29 días.',
          'Descuenta las casillas con × solo una vez.',
        ],
        () => {
          values[0].value = dates.length;
          values[1].value = count;
        },
      );
    }
    btn(fields, 'Aplicar fechas', build);
    btn(fields, 'Quitar festivos', () => {
      holidays = [];
      build();
    });
    build();
  }

  // Talleres abiertos con más de una respuesta válida.
  const workshops = arch
    ? {
        'Tres vistas': () => architect(false, 'views'),
        Espejo: () => architect(false, 'mirror'),
        'Cubos limitados': () => architect(false, 'limit'),
        'Diseña tu ciudad': city,
      }
    : agenda
      ? { 'Organiza tu día': planner, 'Calendario escolar': school }
      : bank
        ? { 'Cajero y huchas': cashMachine, 'Sobrevive al mes': monthGame }
        : {};
  const labels = [
    ...topicList,
    ...(bank ? ['Mi cuenta'] : arch ? ['Construcción libre'] : []),
    ...Object.keys(workshops),
  ];
  function workshopCheck(test, describe, clues, example) {
    const row = tool(work);
    row.addEventListener('click', () => scene.onBegin?.(), true);
    status();
    errorReview(work);
    btn(
      row,
      'Comprobar',
      () => {
        if (finished) return;
        const error = test();
        report(!error, describe());
        if (error) {
          message(error);
          show.hidden = false;
          return;
        }
        end(true);
      },
      'primary',
    );
    helpSequence(btn(row, 'Pista'), clues);
    const show = btn(row, 'Ver solución', () => {
      Aula.reveal(scene.topic);
      finished = true;
      example();
      end(false);
    });
    show.hidden = true;
    function end(ok) {
      work
        .querySelectorAll('button,input,select')
        .forEach((el) => (el.disabled = true));
      row.replaceChildren();
      message(
        ok ? '¡Cumple todas las condiciones!' : 'Esta es una solución posible.',
        ok,
      );
      btn(row, 'Otro reto →', nextRound, 'primary');
    }
  }
  function city() {
    const cols = 10,
      rows = 5,
      lot = Array(50).fill(0),
      limit = +level.value;
    const width =
        limit === 3 && round === 0 ? 6 : 3 + ((seed + round + limit) % 5),
      height = limit === 1 ? 2 : limit === 2 ? 3 : 4;
    const goals = [0, width * height, (cols - width) * height];
    const q =
      'En 50 casillas, diseña un colegio de ' +
      goals[1] +
      ' m² y un parque de ' +
      goals[2] +
      ' m². Conecta ambos con una carretera de hasta 10 casillas. Cada zona debe estar unida por los lados.';
    mark(node('h2', doc, scene.topic));
    mark(node('p', doc, q, 'vBrief'));
    node('p', doc, 'Una casilla representa 1 m². Puedes dejar terreno libre.');
    const tally = node('div', doc, '', 'vFigure');
    meta();
    begin(q);
    let mode = 1;
    const actions = tool(work),
      names = ['Borrar', 'Colegio', 'Parque', 'Carretera'];
    const buttons = names.map((name, i) =>
      btn(actions, name, () => {
        mode = i;
        draw();
      }),
    );
    const map = node('div', work, '', 'vCity'),
      changes = [];
    const squares = lot.map((v, i) =>
      btn(map, '', () => {
        if (finished) return;
        changes.push([...lot]);
        lot[i] = lot[i] === mode ? 0 : mode;
        draw();
      }),
    );
    btn(actions, 'Deshacer', () => {
      if (changes.length && !finished) {
        lot.splice(0, 50, ...changes.pop());
        draw();
      }
    });
    const count = (x) => lot.filter((c) => c === x).length;
    function draw() {
      buttons.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(mode === i)),
      );
      squares.forEach((b, i) => {
        b.dataset.tile = lot[i];
        b.textContent = ['·', 'C', 'P', '═'][lot[i]];
        b.setAttribute(
          'aria-label',
          'Fila ' +
            (1 + Math.floor(i / cols)) +
            ', columna ' +
            (1 + (i % cols)) +
            ' · ' +
            (lot[i] ? names[lot[i]] : 'Libre'),
        );
      });
      tally.textContent =
        'Colegio ' +
        count(1) +
        ' / ' +
        goals[1] +
        ' · Parque ' +
        count(2) +
        ' / ' +
        goals[2] +
        ' · Vía ' +
        count(3) +
        ' / 10';
    }
    function check() {
      const near = (i) =>
        [
          i - cols,
          i + cols,
          ...(i % cols ? [i - 1] : []),
          ...(i % cols < cols - 1 ? [i + 1] : []),
        ].filter((j) => j >= 0 && j < cols * rows);
      for (const value of [1, 2, 3]) {
        if (value < 3 && count(value) !== goals[value])
          return 'Revisa la superficie de ' + names[value].toLowerCase() + '.';
        if (!count(value) || (count(value) > 10 && value === 3))
          return 'Usa de una a diez casillas de carretera.';
        const seen = new Set([lot.indexOf(value)]);
        for (const i of seen)
          near(i).forEach((j) => {
            if (lot[j] === value) seen.add(j);
          });
        if (seen.size !== count(value))
          return (
            'Une por los lados todas las casillas de ' +
            names[value].toLowerCase() +
            '.'
          );
        if (
          value < 3 &&
          ![...seen].some((i) => near(i).some((j) => lot[j] === 3))
        )
          return (
            'La carretera debe tocar el ' + names[value].toLowerCase() + '.'
          );
      }
    }
    draw();
    workshopCheck(
      check,
      () => lot.join(''),
      [
        'Cada letra cuenta como un metro cuadrado.',
        'Reserva una fila para la vía.',
        'Usa ' + height + ' filas y ' + width + ' columnas para el colegio.',
      ],
      () => {
        for (let i = 0; i < 50; i++)
          lot[i] =
            i < height * 10
              ? i % 10 < width
                ? 1
                : 2
              : i < (height + 1) * 10
                ? 3
                : 0;
        draw();
      },
    );
  }

  function model(parent, cells, n, editor = null, fixed = 0, pair = null) {
    let view = fixed,
      angle = 0;
    const menu = tool(parent);
    menu.classList.add('vCubeNav');
    const canvas = node('div', parent);
    const tabs = ['3D', 'Frente', 'Lado', 'Arriba'].map((name, i) =>
      btn(menu, name, () => {
        view = i;
        draw();
      }),
    );
    if (fixed) menu.hidden = true;
    else
      btn(menu, 'Girar ↻', () => {
        angle = (angle + 1) % 4;
        view = 0;
        draw();
      });
    if (pair) pair.push({menu, canvas, follow(v,a) { view=v; angle=a; draw(); }});
    function sync() {
      if(pair?.linked) for (const partner of pair)
        if(partner.menu!==menu)partner.follow(view,angle);
    }
    menu.addEventListener('click',sync);
    const index = (r, c) =>
      [
        r * n + c,
        (n - 1 - c) * n + r,
        (n - 1 - r) * n + n - 1 - c,
        c * n + n - 1 - r,
      ][angle];
    let previousAngle = 0;
    function draw() {
      if (previousAngle !== angle) {
        previousAngle = angle;
        draw.onTurn?.(Array.from({length:n*n}, (_,i)=>index(Math.floor(i/n),i%n)));
      }
      tabs[0].textContent = angle && view === 0 ? angle * 90 + '°' : '3D';
      tabs.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(i === view)),
      );
      const max = Math.max(2, ...cells),
        width = 52 * n + 16,
        height = 26 * n + 25 * max + 16;
      let svg =
        '<svg class="vArt" role="img" aria-label="Vista ' +
        tabs[view].textContent +
        '" viewBox="0 0 ' +
        width +
        ' ' +
        height +
        '">';
      const face = (points, color) =>
        (svg +=
          '<polygon stroke="#244867" stroke-width="1.2" stroke-linejoin="round" fill="' +
          color +
          '" points="' +
          points +
          '"/>');
      if (!view) {
        for (let d = 0; d <= 2 * n - 2; d++)
          for (let c = 0; c < n; c++) {
            const r = d - c;
            if (r < 0 || r >= n) continue;
            for (let z = 0; z <= cells[index(r, c)]; z++) {
              svg +=
                '<g data-cell="' +
                index(r, c) +
                '" transform="translate(' +
                (width / 2 + (c - r) * 26) +
                ' ' +
                (8 + max * 25 + d * 13 - z * 25) +
                ')">';
              const color = editor?.colors[index(r, c)]?.[z - 1];
              if (z) {
                face('-26,13 0,26 0,51 -26,38', color || '#86bcee');
                face('26,13 0,26 0,51 26,38', '#3476b2');
              }
              face('0,0 26,13 0,26 -26,13', z ? color || '#ffda88' : '#fff');
              svg += '</g>';
            }
          }
      } else {
        const rows = view === 3 ? n : max,
          s = Math.min((height - 16) / rows, 40);
        for (let c = 0; c < n; c++) {
          const tower = Math.max(
            ...Array.from({length:n}, (_,i) =>
              cells[view === 1 ? index(i,c) : index(n-1-c,i)],
            ),
          );
          for (let r = 0; r < rows; r++) {
            const filled =
              view === 3 ? cells[index(r,c)] > 0 : tower >= rows - r;
            svg +=
              '<rect x="' +
              (width / 2 + s * (c - n / 2)) +
              '" y="' +
              (8 + s * r) +
              '" width="' +
              s +
              '" height="' +
              s +
              '" stroke="#56758d" fill="' +
              (filled ? (view === 3 ? '#ffda88' : '#488ac9') : 'white') +
              '"/>';
          }
        }
      }
      canvas.innerHTML = svg + '</svg>';
    }
    draw();
    if (editor) {
      canvas.className = 'vDrop';
      const cell = (e) =>
        document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]');
      const apply = (e) => {
        const target = cell(e);
        if (target && canvas.contains(target))
          editor.place(+target.dataset.cell);
      };
      canvas.onclick = apply;
      editor.handle.onpointerdown = (e) => {
        editor.handle.setPointerCapture(e.pointerId);
        editor.handle.classList.add('dragging');
      };
      editor.handle.onpointermove = (e) => {
        if (editor.handle.hasPointerCapture(e.pointerId)) {
          canvas.querySelector('.target')?.classList.remove('target');
          cell(e)?.classList.add('target');
        }
      };
      editor.handle.onpointerup = (e) => {
        apply(e);
        editor.handle.classList.remove('dragging');
      };
      editor.handle.onpointercancel = () =>
        editor.handle.classList.remove('dragging');
    }
    return draw;
  }
  function blueprint() {
    const { w, h } = scene;
    if (selected === 0)
      return 'Copia las torres del modelo. La primera fila es la del fondo.';
    if (selected === 3)
      return (
        'Dibuja una figura de ' +
        w * h +
        ' m² y ' +
        2 * (w + h) +
        ' m de perímetro. Une las casillas por los lados.'
      );
    return (
      'Traza un jardín rectangular de ' +
      w +
      ' m de ancho y ' +
      h +
      ' m de alto. Reserva dos casillas contiguas dentro para un banco.'
    );
  }
  function architect(free, kind = '') {
    const advanced = !!kind;
    if (advanced) {
      const base = Retos.life(app, topicList[0], +level.value, round, seed);
      scene = { ...base, topic: labels[selected] };
    }
    const plan = selected === 4,
      flat = !free && !advanced && selected >= 3,
      n = free ? 5 : flat ? Math.max(scene.w, scene.h) + 1 : scene.size;
    const cells =
      !free && scene.draft?.length === n * n
        ? scene.draft.slice()
        : Array(n * n).fill(0);
    node('small', doc, flat ? 'PLANO · 1 CASILLA = 1 m²' : 'TALLER DE CUBOS');
    mark(node('h2', doc, free ? 'Construcción libre' : scene.topic));
    const copying = !free && selected === 0;
    const pair = [];
    pair.linked = true;
    if (!free && selected < 3) {
      const originalHeights = scene.grid;
      const shown = originalHeights.slice();
      const repaint = model(doc, shown, n, null, 0, copying ? pair : null);
      if(selected===2){
        const levels = tool(doc);
        const max = Math.max(...shown);
        node('strong',levels,'Explora las capas desde abajo');
        const views = Array.from({length:max},(_,j)=>btn(levels,j===max-1?'Todas':'Hasta '+(j+1),()=>{
          shown.forEach((_,i)=>shown[i]=Math.min(j+1,scene.grid[i]));
          views.forEach((b,k)=>b.setAttribute('aria-pressed',String(j===k)));
          repaint();
        }));
        views.at(-1).setAttribute('aria-pressed','true');
        node('p',doc,'Vuelve a «Todas» para contar los cubos ocultos de la maqueta completa.','vFoot');
      }
      const info = node('details', doc);
      node('summary', info, 'Consultar alturas por fila');
      const heights = scene.rows.map(row=>node('p',info,row.join(' — ')));
      repaint.onTurn = order => {
        heights.forEach((row,r)=>{
          const values=order.slice(r*n,(r+1)*n).map(i=>originalHeights[i]);
          row.textContent='Fila '+(r+1)+' — '+values.join(' · ');
        });
      };
      node('p', info, scene.note);
      if (selected > 0) {
        question();
        return;
      }
    }
    const target = scene?.grid || [],
      total = target.reduce((a, b) => a + b, 0);
    const reflected = target.map(
      (_, i) => target[Math.floor(i / n) * n + n - 1 - (i % n)],
    );
    if (kind === 'views') {
      const strip = node('div', doc, '', 'vProjections');
      ['Frente', 'Lado', 'Arriba'].forEach((name, i) => {
        const box = node('div', strip);
        node('strong', box, name);
        model(box, target, n, null, i + 1);
      });
    }
    if (kind === 'mirror') model(doc, target, n);
    const q = advanced
      ? {
          views:
            'Construye una maqueta que produzca las tres siluetas. Puede haber varias soluciones.',
          mirror:
            'Refleja la maqueta de izquierda a derecha sin cambiar las filas.',
          limit:
            'Usa exactamente ' +
            total +
            ' cubos repartidos en ' +
            target.filter(Boolean).length +
            ' torres, con un máximo de cinco por torre.',
        }[kind]
      : free
        ? 'Explora las cuatro vistas. Puedes apilar hasta cinco cubos.'
        : blueprint();
    mark(node('p', doc, q, 'vBrief'));
    const colors = cells.map(() => []);
    let ink = '#ffda88';
    const palette = flat ? null : tool(work);
    if (palette) {
      const choices = ['#ffda88', '#ff897a', '#67d3b0', '#ada4ff'];
      const swatches = choices.map((color, i) => {
        const b = btn(palette, i === 0 ? '✓' : '', () => {
          ink = color;
          swatches.forEach((el, j) => (el.textContent = j === i ? '✓' : ''));
        });
        b.style.background = color;
        b.style.width = '42px';
        b.setAttribute('aria-label', ['Miel', 'Coral', 'Menta', 'Violeta'][i]);
        return b;
      });
    }
    const handle = flat
      ? null
      : btn(
          palette,
          '◆ Arrastra un cubo',
          () => {
            mode = 1;
            draw();
          },
          'vHandle',
        );
    const refresh = flat
      ? () => {}
      : model(free ? doc : work, cells, n, {
          colors,
          handle,
          place: (i) => buttons[i].click(),
        },0,copying ? pair : null);
    if(copying){
      const lock=btn(pair[0].menu,'Vistas unidas',()=>{
        pair.linked=!pair.linked;
        lock.textContent=pair.linked?'Vistas unidas':'Vistas separadas';
        lock.setAttribute('aria-pressed',String(pair.linked));
      });
      lock.setAttribute('aria-pressed','true');
      const compare=node('div',work,'','vCompare');
      const reference=node('div',compare);
      node('strong',reference,'Modelo');
      const mini=node('div',reference);
      const mine=node('div',compare);
      node('strong',mine,'Mi maqueta');
      mine.append(pair[1].canvas);
      const copy=()=>mini.innerHTML=pair[0].canvas.innerHTML;
      copy();
      pair.forEach(x=>x.menu.addEventListener('click',copy));
      btn(reference,'Ampliar',e=>{
        const zoom=compare.classList.toggle('zoom');
        e.currentTarget.textContent=zoom?'Reducir':'Ampliar';
      });
    }
    const output = node('div', doc, '', 'vFigure');
    if (!free) {
      meta();
      begin((flat ? '' : context() + ' · ') + q);
    } else {
      finished = false;
      Aula.activate('Construcción libre');
    }
    const tools = tool(work);
    let mode = 1;
    const modes = (
      flat
        ? plan
          ? ['Jardín', 'Banco', 'Borrar']
          : ['Pintar', 'Borrar']
        : ['+ Cubo', '− Cubo']
    ).map((name, i) =>
      btn(tools, name, () => {
        mode = i + 1;
        draw();
      }),
    );
    const snapshot = () => ({
      cells: cells.slice(),
      colors: colors.map((a) => a.slice()),
    });
    function load(data) {
      cells.splice(0, cells.length, ...data.cells);
      colors.splice(0, colors.length, ...data.colors);
    }
    if (free) {
      const slots = node('select', tools);
      slots.setAttribute('aria-label', 'Maqueta');
      for (let i = 1; i <= 3; i++) slots.add(new Option('Maqueta ' + i, i));
      const info = node('p', work, '', 'vFoot');
      info.setAttribute('role', 'status');
      btn(
        tools,
        'Guardar',
        () =>
          (info.textContent = keep(':model' + slots.value, snapshot())
            ? 'Guardada en esta pestaña.'
            : 'No se pudo guardar.'),
      );
      btn(tools, 'Recuperar', () => {
        const data = read(':model' + slots.value, null);
        if (!data) {
          info.textContent = 'Esta maqueta está vacía.';
          return;
        }
        remember();
        load(data);
        draw();
        info.textContent = 'Maqueta recuperada.';
      });
    }
    const edits = [];
    function remember() {
      if (edits.length >= 100) edits.shift();
      edits.push(snapshot());
    }
    const undo = btn(tools, 'Deshacer', () => {
      if (!finished && edits.length) {
        load(edits.pop());
        draw();
      }
    });
    btn(tools, 'Vaciar', () => {
      if (!finished && cells.some(Boolean)) {
        remember();
        cells.fill(0);
        colors.forEach((a) => (a.length = 0));
        draw();
      }
    });
    let guidance=false, showArea=true, showEdge=false, feedbackGuide;
    if(copying){
      feedbackGuide=btn(work,'Ver dónde faltan o sobran cubos',()=>{
        guidance=!guidance;
        if(guidance)Aula.hint(scene.topic);
        feedbackGuide.textContent=guidance?'Ocultar ayuda · + faltan · − sobran · ✓ bien':'Ver dónde faltan o sobran cubos';
        draw();
      });
      feedbackGuide.hidden=true;
    }
    let stopTrace=()=>{};
    if(flat){
      const track=tool(work);
      const shade=btn(track,'Superficie',()=>{showArea=!showArea;shade.setAttribute('aria-pressed',String(showArea));draw()});
      const edge=btn(track,'Perímetro',()=>{showEdge=!showEdge;edge.setAttribute('aria-pressed',String(showEdge));draw()});
      shade.setAttribute('aria-pressed','true');edge.setAttribute('aria-pressed','false');
      const counter=node('output',work,'Cada casilla mide 1 m². Cada lado exterior marcado en naranja mide 1 m.');
      const original=counter.textContent;
      let timer;
      const trace=btn(track,'Recorrer lados',()=>{
        if(timer){draw();return}
        showEdge=false;edge.setAttribute('aria-pressed','false');draw();
        const sides=[];
        for(const i of occupied){
          const x=i%n,y=Math.floor(i/n),point=y*(n+1)+x;
          const corners=[point,point+1,point+n+2,point+n+1];
          [i-n,x===n-1?-1:i+1,i+n,x===0?-1:i-1].forEach((neighbor,d)=>{
            if(!cells[neighbor])sides.push({i,d,from:corners[d],to:corners[(d+1)%4]});
          });
        }
        if(!sides.length){counter.textContent='Pinta alguna casilla para empezar.';return}
        trace.textContent='Parar';
        const total=sides.length;
        let next=0;
        function step(){
          if(!grid.isConnected){stopTrace();return}
          const {i,d,to}=sides.splice(next,1)[0];
          const side=['Top','Right','Bottom','Left'][d];
          buttons[i].style['border'+side]='4px solid #c94909';
          counter.textContent='Contorno · '+(total-sides.length)+' m';
          next=Math.max(0,sides.findIndex(s=>s.from===to));
          if(sides.length)timer=setTimeout(step,300);
          else{
            timer=null;trace.textContent='Recorrer lados';
            showEdge=true;edge.setAttribute('aria-pressed','true');
          }
        }
        step();
      });
      stopTrace=()=>{
        clearTimeout(timer);timer=null;
        counter.textContent=original;trace.textContent='Recorrer lados';
      };
    }

    const grid = node('div', work, '', 'vGrid');
    grid.style.setProperty('--side', n);
    const buttons = cells.map((_, i) =>
      btn(grid, '', () => {
        if (finished) return;
        const value = flat
          ? mode === modes.length || cells[i] === mode
            ? 0
            : mode
          : Math.max(0, Math.min(5, cells[i] + (mode === 1 ? 1 : -1)));
        if (cells[i] === value) return;
        if (
          kind === 'limit' &&
          value > cells[i] &&
          cells.reduce((a, b) => a + b, 0) >= total
        ) {
          message(
            'Has usado todos los cubos. Retira uno antes de volver a colocarlo.',
          );
          return;
        }
        remember();
        if (!flat) {
          if (value > cells[i]) colors[i].push(ink);
          else colors[i].pop();
        }
        cells[i] = value;
        draw();
      }),
    );
    const near = (i) =>
      [
        i - n,
        i + n,
        ...(i % n ? [i - 1] : []),
        ...(i % n < n - 1 ? [i + 1] : []),
      ].filter((j) => cells[j]);
    // Cada botón conserva su torre. Reordenar el DOM también gira el orden del teclado.
    let positions = cells.map((_,i)=>i);
    let lastMismatch = -1;
    function describeMismatch(i) {
      const pos=positions[i];
      message('Fila '+(1+Math.floor(pos/n))+', columna '+(1+pos%n)+
        (cells[i]<target[i]?'. Faltan cubos.':'. Sobran cubos.'));
    }
    if (!flat) refresh.onTurn = order => {
      grid.replaceChildren(...order.map(i=>buttons[i]));
      order.forEach((i,pos)=>{
        positions[i]=pos;
        const b=buttons[i];
        const description=b.getAttribute('aria-label').split(', ').slice(2).join(', ');
        b.setAttribute('aria-label','Fila '+(1+Math.floor(pos/n))+', columna '+(1+pos%n)+', '+description);
      });
      if(copying && lastMismatch>=0 && !finished)describeMismatch(lastMismatch);
    };
    let occupied, perimeter;
    function draw() {
      lastMismatch=-1;
      stopTrace();
      if (!free && !finished && !advanced && (edits.length || scene.draft)) {
        scene.draft = cells.slice();
        checkpoint();
      }
      undo.disabled = finished || !edits.length;
      modes.forEach((b, i) =>
        b.setAttribute('aria-pressed', String(i + 1 === mode)),
      );
      buttons.forEach((b, i) => {
        b.classList.toggle('ink', !!cells[i] && showArea);
        if(flat){
          const sides = [i-n,i%n===n-1?-1:i+1,i+n,i%n===0?-1:i-1];
          b.style.borderColor = sides.map(j=>showEdge&&cells[i]&&!cells[j]?'#c94909':'#b7cee0').join(' ');
          b.style.borderWidth = sides.map(j=>showEdge&&cells[i]&&!cells[j]?'4px':'1px').join(' ');
        }
        b.disabled = finished;
        b.textContent = flat ? ['·', '■', 'B'][cells[i]] : cells[i] || '·';
        let note='';
        if(copying){
          b.style.background='';
          if(guidance){
            const diff=scene.grid[i]-cells[i];
            b.style.background=diff>0?'#ffe19f':diff<0?'#ffc9c9':'#bdebd7';
            b.textContent+=' '+(diff>0?'+':diff<0?'−':'✓');
            note=diff>0?' · faltan':diff<0?' · sobran':' · bien';
          }
        }
        b.setAttribute(
          'aria-label',
          'Fila ' +
            (1 + Math.floor(positions[i] / n)) +
            ', columna ' +
            (1 + (positions[i] % n)) +
            ', ' +
            (flat
              ? ['vacía', 'jardín', 'banco'][cells[i]]
              : cells[i] + ' cubos'+note),
        );
      });
      occupied = cells.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
      perimeter = occupied.reduce((p, i) => p + 4 - near(i).length, 0);
      output.textContent = flat
        ? occupied.length + ' m² · ' + perimeter + ' m de perímetro'
        : cells.reduce((a, b) => a + b, 0) + ' cubos en tu maqueta';
      refresh();
    }
    draw();
    if (free) return;
    if (advanced) {
      const projections = (a) =>
        [
          ...a.map(Boolean),
          ...Array.from({ length: n }, (_, i) =>
            Math.max(...a.slice(i * n, i * n + n)),
          ),
          ...Array.from({ length: n }, (_, i) =>
            Math.max(...a.filter((_, j) => j % n === i)),
          ),
        ].join('/');
      workshopCheck(
        () => {
          if (kind === 'views')
            return projections(cells) !== projections(target)
              ? 'Revisa la base y la torre más alta de cada fila y columna.'
              : '';
          if (kind === 'mirror')
            return cells.some((v, i) => v !== reflected[i])
              ? 'Comprueba las alturas empezando por los extremos.'
              : '';
          return cells.reduce((a, b) => a + b, 0) !== total ||
            occupied.length !== target.filter(Boolean).length
            ? 'Revisa el número de cubos y de torres.'
            : '';
        },
        () => cells.join(''),
        kind === 'limit'
          ? [
              'Empieza con un cubo por torre.',
              'Reparte los cubos que quedan.',
              'Ninguna torre supera cinco cubos.',
            ]
          : [
              'Mira la vista superior.',
              'Compara fila a fila.',
              'Comprueba la altura de cada columna desde el frente.',
            ],
        () => {
          cells.splice(
            0,
            cells.length,
            ...(kind === 'mirror' ? reflected : target),
          );
          draw();
        },
      );
      return;
    }
    const actions = tool(work);
    status();
    const { w, h } = scene;
    const example = flat
      ? cells.map((_, i) =>
          i % n < w && i < n * h ? (plan && i < 2 ? 2 : 1) : 0,
        )
      : scene.grid;
    function check() {
      if (!flat) return cells.every((v, i) => v === scene.grid[i]);
      if (occupied.length !== w * h || perimeter !== 2 * (w + h)) return false;
      const seen = new Set([occupied[0]]);
      for (const i of seen) near(i).forEach((j) => seen.add(j));
      if (seen.size !== occupied.length) return false;
      if (!plan) return true;
      const benches = occupied.filter((i) => cells[i] === 2);
      return (
        new Set(occupied.map((i) => i % n)).size === w &&
        new Set(occupied.map((i) => Math.floor(i / n))).size === h &&
        benches.length === 2 &&
        near(benches[0]).includes(benches[1])
      );
    }
    function done(ok) {
      actions.replaceChildren();
      draw();
      message(ok ? '¡Reto conseguido!' : 'Observa una posible solución.', ok);
      btn(
        actions,
        'Otro reto →',
        () => {
          nextRound();
        },
        'primary',
      );
    }
    btn(
      actions,
      'Comprobar',
      () => {
        const ok = check();
        report(
          ok,
          Array.from({ length: n }, (_, i) =>
            cells.slice(i * n, (i + 1) * n).join(''),
          ).join('/'),
        );
        if (ok) done(true);
        else {
          solution.hidden = false;
          if (!flat) {
            if(feedbackGuide)feedbackGuide.hidden=false;
            lastMismatch = cells.findIndex((v, j) => v !== example[j]);
            describeMismatch(lastMismatch);
          } else if (occupied.length !== w * h) {
            message(
              occupied.length < w * h
                ? 'Faltan casillas para cubrir la superficie.'
                : 'Has cubierto demasiadas casillas.',
            );
          } else if (perimeter !== 2 * (w + h)) {
            message(
              'El área está bien. Revisa los lados exteriores del contorno.',
            );
          } else if (plan && new Set(occupied.map((i) => i % n)).size !== w) {
            message('Revisa el ancho. Cuenta las columnas del jardín.');
          } else {
            message(
              plan
                ? 'Marca dos casillas del jardín con B. Deben compartir un lado.'
                : 'Une las casillas por los lados.',
            );
          }
        }
      },
      'primary',
    );
    errorReview(work);
    helpSequence(
      btn(actions, 'Pista'),
      flat
        ? [
            'Cada casilla ocupa un metro cuadrado.',
            'Cuenta solo los lados exteriores.',
            'Prueba un rectángulo de ' + w + ' columnas y ' + h + ' filas.',
          ]
        : [
            'Empieza por la fila del fondo.',
            'Compara la vista superior y la frontal.',
            'Alturas por filas · ' + scene.rows.map((r) => r[1]).join(' / '),
          ],
    );
    const solution = btn(actions, 'Ver solución', () => {
      Aula.reveal(scene.topic);
      finished = true;
      cells.splice(0, cells.length, ...example);
      done(false);
    });
    solution.hidden = true;
  }
  let historyList = [],
    goal = 4000,
    budget = 1500;
  // Store every amount as integer cents.
  const euros = (cents) => (cents / 100).toFixed(2).replace('.', ',') + ' €';
  const cents = (field) =>
    Math.round(Number(field.value.trim().replace(',', '.')) * 100);
  function cashMachine() {
    const accounts = ['Cartera', 'Cuenta', 'Hucha · Libros', 'Hucha · Bici'];
    const balance = [2000, 3000, 0, 0],
      goals = [0, 0, 1000, 2500],
      ledger = [],
      pieces = [];
    mark(node('h2', doc, 'Cajero y huchas'));
    node(
      'p',
      doc,
      'Simulación independiente de Mi cuenta. Mueve los 50 € de práctica sin crear dinero.',
      'vBrief',
    );
    const cards = node('div', doc, '', 'vBalances');
    const statement = node('details', doc);
    statement.open = true;
    node('summary', statement, 'Extracto de movimientos');
    const log = node('div', statement, '', 'vLedger');
    const options = tool(work);
    function accountSelector(name, index) {
      const select = node('select', node('label', options, name));
      accounts.forEach((v, i) => select.add(new Option(v, i)));
      select.value = String(index);
      return select;
    }
    const source = accountSelector('Desde ', 0),
      target = accountSelector('Hasta ', 1);
    const quick = tool(work);
    for (const [name, a, b] of [
      ['Ingresar', 0, 1],
      ['Retirar', 1, 0],
      ['Ahorrar', 1, 2],
      ['Transferir', 2, 3],
    ]) {
      btn(quick, name, () => {
        source.value = String(a);
        target.value = String(b);
        draw();
      });
    }
    mark(
      node(
        'p',
        work,
        'Elige billetes y monedas para formar el importe. Después confirma el movimiento.',
      ),
    );
    const tray = node('div', work, '', 'vCash');
    const format = (v) => (v < 100 ? v + ' c' : v / 100 + ' €');
    for (const value of [2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1]) {
      const b = btn(
        tray,
        format(value),
        () => {
          if (sum() + value <= 5000) {
            pieces.push(value);
            draw();
          } else message('El máximo disponible son 50 €.');
        },
        value >= 500 ? 'vBill' : 'vCoin',
      );
      b.setAttribute('aria-label', 'Añadir ' + euros(value));
    }
    const total = node('div', work, '', 'vFigure'),
      actions = tool(work);
    status();
    const sum = () => pieces.reduce((a, b) => a + b, 0);
    function draw() {
      cards.replaceChildren();
      balance.forEach((v, i) => {
        const card = node('div', cards, '', 'vBrief');
        node('strong', card, accounts[i]);
        node('p', card, euros(v));
        if (goals[i]) {
          const meter = node('progress', card);
          meter.max = goals[i];
          meter.value = Math.min(v, goals[i]);
          meter.setAttribute('aria-label', accounts[i]);
          node(
            'small',
            card,
            v >= goals[i] ? 'Meta alcanzada' : 'Meta ' + euros(goals[i]),
          );
        }
      });
      total.textContent =
        (pieces.length ? pieces.map(format).join(' + ') + ' = ' : '') +
        euros(sum());
      log.replaceChildren();
      node('p', log, 'Inicio · 20 € en cartera y 30 € en cuenta.');
      ledger.forEach(({ a, b, v, left, right }, i) => {
        const row = node('div', log);
        node(
          'strong',
          row,
          i + 1 + '. ' + accounts[a] + ' → ' + accounts[b] + ' · ' + euros(v),
        );
        node(
          'p',
          row,
          'Saldos tras el movimiento · ' + euros(left) + ' / ' + euros(right),
          'vFoot',
        );
      });
      message(accounts[+source.value] + ' → ' + accounts[+target.value]);
    }
    source.onchange = target.onchange = draw;
    btn(actions, 'Quitar última pieza', () => {
      pieces.pop();
      draw();
    });
    btn(actions, 'Vaciar importe', () => {
      pieces.length = 0;
      draw();
    });
    btn(
      actions,
      'Confirmar movimiento',
      () => {
        const a = +source.value,
          b = +target.value,
          v = sum();
        if (a === b || !v) {
          message(a === b ? 'Elige otro destino.' : 'Selecciona un importe.');
          return;
        }
        if (balance[a] < v) {
          message('Saldo insuficiente en ' + accounts[a] + '.');
          return;
        }
        balance[a] -= v;
        balance[b] += v;
        ledger.push({ a, b, v, left: balance[a], right: balance[b] });
        pieces.length = 0;
        draw();
        message(
          'Has movido ' + euros(v) + '. El total sigue siendo 50 €.',
          true,
        );
      },
      'primary',
    );
    btn(actions, 'Deshacer movimiento', () => {
      const entry = ledger.pop();
      if (!entry) return;
      balance[entry.a] += entry.v;
      balance[entry.b] -= entry.v;
      draw();
    });
    draw();
  }
  function monthGame() {
    const plan = Retos.monthPlan(+level.value, seed, round),
      entries = [];
    let balance = plan.budget;
    function draw() {
      doc.replaceChildren();
      work.replaceChildren();
      mark(node('h2', doc, 'Sobrevive al mes'));
      node(
        'p',
        doc,
        'Presupuesto inicial · ' +
          plan.budget +
          ' €. Paga lo necesario durante cuatro semanas y procura guardar ' +
          plan.goal +
          ' €.',
        'vBrief',
      );
      node('div', doc, 'Saldo · ' + balance + ' €', 'vFigure');
      const list = node('dl', doc, '', 'vSlip');
      entries.forEach((e, i) => {
        node('dt', list, 'Semana ' + (i + 1) + ' · ' + e.description);
        node('dd', list, '−' + e.cost + ' €');
      });
      const spent = entries.reduce((s, e) => s + e.optional, 0);
      if (entries.length === 4 || balance < 0) {
        const met = balance >= plan.goal;
        mark(
          node(
            'h2',
            work,
            balance < 0
              ? 'Presupuesto agotado'
              : met
                ? '¡Meta alcanzada!'
                : 'Mes completado',
          ),
        );
        node(
          'p',
          work,
          'Necesidades e imprevistos · ' +
            (plan.budget - balance - spent) +
            ' €. Gastos opcionales · ' +
            spent +
            ' €.',
        );
        node(
          'p',
          work,
          met
            ? 'Has superado la reserva mínima en ' +
                (balance - plan.goal) +
                ' €.'
            : 'Para cubrir lo necesario y llegar a la meta, habrías tenido que reservar ' +
                (plan.goal - balance) +
                ' € más.',
          'vBrief',
        );
        node(
          'p',
          work,
          'Sin compras opcionales te quedarían ' +
            (balance + spent) +
            ' €. ¿Qué decisión cambiarías?',
        );
        btn(
          work,
          'Nuevo mes',
          () => {
            round++;
            start();
          },
          'primary',
        );
        return;
      }
      const i = entries.length,
        w = plan.weeks[i],
        cost = w.fixed + w.unexpected;
      const q =
        'Semana ' +
        (i + 1) +
        ' de 4 · Tienes ' +
        balance +
        ' €. ' +
        w.need +
        ' cuesta ' +
        w.fixed +
        ' €. ' +
        w.event +
        ' cuesta ' +
        w.unexpected +
        ' €. ¿Qué saldo queda después de pagar ambos gastos?';
      meta();
      begin(q);
      mark(node('h2', work, 'Semana ' + (i + 1) + ' de 4'));
      mark(node('p', work, w.need + ' · ' + w.fixed + ' €'));
      mark(node('p', work, w.event + ' · ' + w.unexpected + ' €', 'vNote'));
      const label = node('label', work, 'Saldo tras pagar los dos gastos (€) ');
      const input = node('input', label);
      input.type = 'number';
      input.required = true;
      const row = tool(work);
      status();
      errorReview(work);
      function decide() {
        row.replaceChildren();
        input.disabled = true;
        const left = balance - cost;
        message(
          balance +
            ' − ' +
            w.fixed +
            ' − ' +
            w.unexpected +
            ' = ' +
            left +
            ' €',
          true,
        );
        node(
          'p',
          work,
          'Te ofrecen ' +
            w.want +
            ' por ' +
            w.price +
            ' €. Quedan ' +
            (3 - i) +
            ' semanas después de esta.',
          'vBrief',
        );
        const choices = tool(work);
        function choose(buy) {
          const optional = buy ? w.price : 0;
          entries.push({
            cost: cost + optional,
            optional,
            description:
              w.need + ', ' + w.event + (buy ? ', ' + w.want : ' · sin extras'),
          });
          balance = left - optional;
          draw();
        }
        btn(choices, 'Reservar el dinero', () => choose(false), 'primary');
        btn(choices, 'Comprar · ' + w.price + ' €', () =>
          choose(true),
        ).disabled = left < w.price;
      }
      btn(
        row,
        'Comprobar',
        () => {
          if (!input.reportValidity()) return;
          const ok = +input.value === balance - cost;
          report(ok, input.value);
          if (ok) decide();
          else {
            message('Comprueba los dos gastos. El saldo puede ser negativo.');
            show.hidden = false;
          }
        },
        'primary',
      );
      helpSequence(btn(row, 'Pista'), [
        'Localiza el saldo de partida.',
        'Suma los dos gastos.',
        'Resta ' + cost + ' € al saldo actual.',
      ]);
      const show = btn(row, 'Ver solución', () => {
        Aula.reveal(scene.topic);
        finished = true;
        input.value = balance - cost;
        decide();
      });
      show.hidden = true;
    }
    draw();
  }

  function account() {
    Aula.activate('Mi cuenta');
    node('h2', doc, 'Mi cuenta de práctica');
    node(
      'p',
      doc,
      'Dinero ficticio. Los movimientos se borran al recargar la página.',
      'vNote',
    );
    const slip = node('dl', doc, '', 'vSlip'),
      balance = node('p', doc, '', 'vFigure');
    const fields = node('div', work, '', 'vMoney');
    function field(name, value) {
      const input = node('input', node('label', fields, name));
      input.type = 'text';
      input.inputMode = 'decimal';
      input.required = true;
      input.value = (value / 100).toFixed(2).replace('.', ',');
      input.oninput = () => {
        const valid =
          /^[0-9]{1,3}([.,][0-9]{1,2})?$/.test(input.value.trim()) &&
          cents(input) > 0 &&
          cents(input) <= 99900;
        input.setCustomValidity(
          valid ? '' : 'Escribe entre 0,01 y 999 euros. Por ejemplo, 2,50.',
        );
      };
      return input;
    }
    const target = field('Meta de ahorro (€)', goal),
      limit = field('Gasto semanal máximo (€)', budget),
      amount = field('Importe (€)', 500);
    const actions = tool(work);
    const plan = node('details', work);
    node('summary', plan, '¿Cuánto tardaré en ahorrar?').style.cssText = 'cursor:pointer;font-weight:800;padding:12px 0';
    const weekly = field('Ahorro semanal (€)', 200);
    node('div', plan, '', 'vMoney').append(weekly.parentElement);
    const journey = node('div', plan, '', 'vExamples');
    const forecast = node('p', plan, '', 'vNote');
    forecast.setAttribute('role', 'status');
    function estimate(sum) {
      journey.replaceChildren();
      if (!weekly.validity.valid || !target.validity.valid) {
        forecast.textContent = 'Escribe una meta y un ahorro semanal válidos.';
        return;
      }
      const missing = Math.max(0, cents(target) - sum);
      const weeks = Math.ceil(missing / cents(weekly));
      for (const [symbol, label, amount] of [['🐷', 'Tengo', sum], ['🪙', 'Cada semana', cents(weekly)], ['🎯', 'Mi meta', cents(target)]]) {
        const box = node('div', journey, '', 'vExample');
        node('strong', box, label);
        picture(box, symbol);
        node('span', box, euros(amount), 'vCaption');
      }
      forecast.textContent = !weeks ? 'Ya has alcanzado tu meta.' :
        'Te faltan ' + euros(missing) + '. Si guardas ' + euros(cents(weekly)) +
        ' cada semana, llegarás en ' + weeks + (weeks === 1 ? ' semana.' : ' semanas.') +
        ' La última semana bastará con ' + euros(missing - (weeks - 1) * cents(weekly)) + '.';
    }
    const preview = () => estimate(historyList.reduce((sum, n) => sum + n, 2000));
    weekly.addEventListener('input', preview);
    target.addEventListener('input', preview);
    status();
    function draw() {
      slip.replaceChildren();
      let sum = 2000,
        spent = 0;
      node('dt', slip, 'Saldo inicial');
      node('dd', slip, euros(sum));
      historyList.forEach((v) => {
        sum += v;
        if (v < 0) spent -= v;
        node('dt', slip, v > 0 ? 'Ingreso' : 'Gasto');
        node('dd', slip, (v > 0 ? '+' : '') + euros(v));
      });
      estimate(sum);
      balance.textContent = 'Saldo · ' + euros(sum);
      message(
        (sum >= goal
          ? 'Meta alcanzada.'
          : 'Faltan ' + euros(goal - sum) + ' para tu meta.') +
          ' ' +
          (spent > budget
            ? 'Has superado el presupuesto en ' + euros(spent - budget) + '.'
            : 'Puedes gastar esta semana hasta ' +
              euros(Math.min(sum, budget - spent)) +
              '.'),
        spent <= budget,
      );
      return sum;
    }
    target.onchange = limit.onchange = () => {
      if (target.reportValidity() && limit.reportValidity()) {
        goal = cents(target);
        budget = cents(limit);
        draw();
      }
    };
    for (const sign of [1, -1])
      btn(
        actions,
        sign === 1 ? 'Ingresar' : 'Gastar',
        () => {
          if (
            !amount.reportValidity() ||
            !limit.reportValidity() ||
            !target.reportValidity()
          )
            return;
          const value = sign * cents(amount);
          if (draw() + value < 0) {
            message('Saldo insuficiente.');
            return;
          }
          historyList.push(value);
          draw();
        },
        sign === 1 ? 'primary' : '',
      );
    btn(actions, 'Deshacer movimiento', () => {
      historyList.pop();
      draw();
    });
    btn(actions, 'Reiniciar semana', () => {
      historyList = [];
      draw();
    });
    draw();
  }
  // Each topic has its own Aula task. Keep its controls and unfinished work
  // together while the pupil visits a different topic.
  const saved = new Map();
  function switchTopic(i) {
    if (i === selected) return;
    saved.set(selected, {
      documentNodes: [...doc.childNodes],
      workNodes: [...work.childNodes],
      scene,
      round,
      stage,
      finished,
      failures,
      usedHelp,
      pace: level.value,
    });
    selected = i;
    picker.value = String(i);
    const previous = saved.get(i);
    if (!previous || (previous.scene && previous.pace !== level.value)) {
      round = 0;
      start();
      return;
    }
    saved.delete(i);
    ({ scene, round, stage, finished, failures, usedHelp } = previous);
    doc.replaceChildren(...previous.documentNodes);
    work.replaceChildren(...previous.workNodes);
    const role = by('vRole');
    if (role) {
      role.hidden = !pair.checked;
      role.textContent =
        turn % 2 ? 'B resuelve · A comprueba' : 'A resuelve · B comprueba';
    }
    const tally = work.querySelector('.vLine .vBadge:last-child');
    if (tally)
      tally.textContent = score + (score === 1 ? ' acierto' : ' aciertos');
    syncNav();
    Aula.activate(scene?.topic || (arch ? 'Construcción libre' : 'Mi cuenta'));
  }
  function syncNav() {
    sheets.hidden = by('vPrint').hidden = selected >= topicList.length;
    Array.from(nav.children).forEach((b, i) =>
      b.setAttribute('aria-pressed', String(i === selected)),
    );
  }
  function start() {
    stage = 0;
    doc.replaceChildren();
    work.replaceChildren();
    const free = selected >= topicList.length;
    syncNav();
    const special = workshops[labels[selected]];
    if (special) {
      scene = { topic: labels[selected], steps: [] };
      finished = false;
      Aula.activate(scene.topic);
      special();
      return;
    }
    if (free) scene = null;
    else {
      const signature = (s) =>
        JSON.stringify(
          arch && selected === 0 ? s.grid : s.steps.map((step) => step.a),
        );
      const last = round && scene ? signature(scene) : null;
      // El enlace de muestra empieza con un lote de dos en los cuatro ritmos.
      const showPair = bank && selected === 3 && !round &&
        new URLSearchParams(location.search).get('ejemplo') === 'lotes';
      const firstSeed = showPair ? 1107 : seed;
      for (let retry = 0; retry < 20; retry++) {
        scene = Retos.life(
          app,
          topicList[selected],
          +level.value,
          round,
          firstSeed + retry * 104729,
        );
        scene.origin = firstSeed + retry * 104729;
        scene.branch = 0;
        if (signature(scene) !== last) break;
      }
    }
    if (arch) architect(free);
    else if (free) account();
    else {
      ticket();
      question();
    }
  }
  function printSheet() {
    const win = window.open('', '_blank');
    if (!win) {
      message('Permite ventanas emergentes para imprimir.');
      return;
    }
    const page = win.document.body;
    win.document.title = scene.topic;
    node(
      'style',
      page,
      'body{font:16px/1.5 system-ui;margin:2em}table{border-collapse:collapse}td{border:1px solid #444;padding:5px 12px}svg{width:260px;display:block;margin:auto}p,table{break-inside:avoid} .blank td{width:35px;height:35px;padding:0}',
    );
    node('h1', page, scene.topic);
    node(
      'p',
      page,
      'Nombre ___________________________________   Fecha ______________',
    );
    if (arch && selected < 3)
      page.append(doc.querySelector('svg').cloneNode(true));
    if (!arch || selected < 3) {
      node('h2', page, scene.title);
      const table = node('table', page);
      for (const row of scene.rows) {
        const tr = node('tr', table);
        row.forEach((v) => node('td', tr, v));
      }
      node('p', page, scene.note);
    }
    if (agenda && (selected < 2 || selected >= 6)) {
      const { year, month } = scene.calendar;
      node('strong', page, Retos.months[month] + ' ' + year);
      const t = node('table', page);
      let tr = node('tr', t);
      Retos.weekdays.forEach((s) => node('td', tr, s.slice(0, 2)));
      const off = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
      for (
        let i = 0;
        i < off + new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        i++
      ) {
        if (i % 7 === 0) tr = node('tr', t);
        node('td', tr, i < off ? '' : i - off + 1);
      }
    }
    if (arch && [0, 3, 4].includes(selected)) {
      node(
        'p',
        page,
        blueprint() + (selected === 0 ? ' Anota las alturas.' : ''),
      );
      const t = node('table', page, '', 'blank'),
        n = selected === 0 ? scene.size : Math.max(scene.w, scene.h) + 1;
      for (let i = 0; i < n; i++) {
        const tr = node('tr', t);
        for (let j = 0; j < n; j++) node('td', tr);
      }
    }
    if (!arch || selected < 3)
      scene.steps.forEach((s, i) =>
        node(
          'p',
          page,
          i +
            1 +
            '. ' +
            s.q +
            '  ' +
            (s.options ? s.options.join('  /  ') : ' __________ ' + s.unit),
        ),
      );
    win.focus();
    win.print();
  }
  by('vPrint').onclick = printSheet;
  labels.forEach((t, i) =>
    btn(nav, t, (e) => {
      switchTopic(i);
      e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }),
  );
  const picker = node('select', root);
  picker.id = 'vPicker';
  picker.setAttribute('aria-label', 'Elegir actividad');
  nav.after(picker);
  Array.from(nav.children).forEach((b, i) =>
    picker.add(new Option(b.textContent, i)),
  );
  picker.onchange = () => switchTopic(Number(picker.value));
  level.onchange = () => {
    if (!scene) return;
    round = 0;
    start();
  };
  window.vidaSupport = (p) => {
    if (attempted) return;
    const change = p.level && level.value !== String(p.level);
    if (change) level.value = String(p.level);
    if (opened)
      queueMicrotask(() => {
        if (!attempted && !root.hidden) {
          if (change && scene) start();
          else activate();
        }
      });
  };
  function openApp() {
    root.hidden = false;
    if (extra) document.body.classList.add('vActive');
    if (!opened) {
      opened = true;
      const example = new URLSearchParams(location.search).get('ejemplo');
      if (bank && example === 'lotes') selected = 3;
      if (app === 'misiones' && example === 'leche') selected = 9;
      picker.value = selected;
      start();
    } else Aula.activate(scene?.topic || 'Mi cuenta');
  }
  if (extra) {
    const trigger = by('vOpen');
    trigger.onclick = openApp;
    btn(root.querySelector('.vHead .vTools'), '← Volver', () => {
      root.hidden = true;
      document.body.classList.remove('vActive');
      window.resumeStore();
      trigger.focus();
    });
    if (
      new URLSearchParams(location.search).get('seccion') ===
      (bank ? 'banco' : 'agenda')
    )
      openApp();
  } else openApp();
})();
