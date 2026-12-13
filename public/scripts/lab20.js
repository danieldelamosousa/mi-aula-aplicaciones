(() => {
  const $ = (id) => document.getElementById(id),
    root = $('lab20'),
    app = root.dataset.lab,
    topics = Retos.labTopics[app];
  const labels = {
    regletas: ['Trenes', 'Iguala', 'Grupos iguales'],
    abaco: ['Representa', 'Suma', 'Resta'],
    'bloques-base': ['Construye', 'Agrupa', 'Desagrupa'],
    'detectives-error': ['Suma', 'Resta', 'Multiplicación', 'División'],
  }[app];
  const rods = app === 'regletas',
    abacus = app === 'abaco',
    detect = app === 'detectives-error';
  const seed = Math.floor(Math.random() * 1e6),
    mat = $('material');
  const names = ['U', 'D', 'C', 'UM'],
    long = ['unidades', 'decenas', 'centenas', 'unidades de millar'],
    inks = ['#2061b6', '#b53442', '#167258', '#7644a5'];
  let mode = 0,
    index = 0,
    score = 0,
    task,
    topic,
    done,
    step,
    selected,
    state,
    changes;
  const node = (tag, parent, cls = '', text = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    parent.append(el);
    return el;
  };
  function button(parent, text, action, label, cls = '') {
    const b = node('button', parent, cls, text);
    if (label) b.setAttribute('aria-label', label);
    b.onclick = () => {
      if (!done) action();
    };
    return b;
  }
  function feedback(message, ok = false) {
    $('feedback').dataset.ok = ok ? 'yes' : 'no';
    $('feedback').textContent = message;
  }
  function updateScore() {
    $('score').textContent = score + (score === 1 ? ' superado' : ' superados');
  }
  function clean() {
    state = rods
      ? mode === 1
        ? [task.parts[0]]
        : []
      : detect
        ? []
        : abacus
          ? digits(task.from)
          : [...task.start];
    step = 0;
    selected = null;
    changes = [];
    feedback('');
    render();
  }
  function digits(n) {
    return Array.from(
      { length: task.cols },
      (_, i) => Math.floor(n / 10 ** i) % 10,
    );
  }
  const total = () =>
    state.reduce((s, n, i) => s + n * (rods ? 1 : 10 ** i), 0);
  function newTask() {
    done = false;
    topic = topics[mode];
    const level = +$('pace').value;
    const item = Retos.make({ app, topic, level, choices: 4 }, index++, seed);
    task = item.material;
    $('turn').textContent = 'Reto ' + index + ' · ' + labels[mode];
    [...$('modes').children].forEach((b, i) =>
      b.setAttribute('aria-pressed', String(mode === i)),
    );
    $('goal').textContent = rods
      ? [
          'Construye un tren que mida ' + task.answer + '.',
          task.q,
          'Forma ' + task.parts.length + ' grupos de ' + task.parts[0] + '.',
        ][mode]
      : detect
        ? 'Encuentra el error en ' +
          task.left +
          ' ' +
          task.sign +
          ' ' +
          task.right +
          ' = ' +
          task.bad +
          '.'
        : !mode
          ? 'Representa el número ' + task.answer + '.'
          : task.q;
    $('how').textContent = rods
      ? [
          'Junta dos o más regletas. Puedes tocarlas o arrastrarlas.',
          'Añade una sola regleta al tramo inicial.',
          'Elige varias regletas de la misma longitud.',
        ][mode]
      : detect
        ? 'Toca la cifra incorrecta del resultado. Después explica el fallo y corrígelo.'
        : abacus
          ? 'Toca las cuentas o usa + y −. Cada varilla tiene un valor diferente.'
          : mode
            ? 'Usa las flechas para intercambiar las piezas.'
            : 'Añade piezas con + y quítalas con −.';
    $('check').hidden = detect;
    $('next').hidden = $('solve').hidden = true;
    $('reset').hidden = $('hint').hidden = false;
    mat.inert = false;
    clean();
    updateScore();
    Aula.activate(topic);
    Aula.begin(
      topic,
      detect ? task.q : $('goal').textContent,
      'Nivel ' + level,
    );
  }
  function record(ok, answer, why) {
    Aula.attempt(topic, ok, answer);
    if (ok) {
      score++;
      updateScore();
      end('¡Lo has conseguido! ' + why, true);
    } else {
      $('solve').hidden = false;
      feedback(why);
    }
  }
  function end(message, ok) {
    done = true;
    mat
      .querySelectorAll('button')
      .forEach((b) => b.setAttribute('aria-disabled', 'true'));
    feedback(message, ok);
    for (const id of ['check', 'hint', 'solve', 'reset']) $(id).hidden = true;
    $('next').hidden = false;
    $('next').focus({ preventScroll: true });
  }
  function render() {
    const focus = mat.contains(document.activeElement)
      ? document.activeElement?.getAttribute('aria-label')
      : null;
    mat.replaceChildren();
    if (rods) drawRods();
    else if (detect) drawError();
    else drawColumns();
    if (focus)
      [...mat.querySelectorAll('button')]
        .find((x) => x.getAttribute('aria-label') === focus)
        ?.focus({ preventScroll: true });
  }
  function save() {
    changes.push([...state]);
    if (changes.length > 60) changes.shift();
    feedback('');
  }
  function undo(parent) {
    const b = button(parent, 'Deshacer', () => {
      state = changes.pop();
      feedback('');
      render();
    });
    b.disabled = !changes.length;
  }
  const paint = [
    '',
    '#fff',
    '#c6263c',
    '#aada64',
    '#8c509d',
    '#ffd44a',
    '#15714e',
    '#263342',
    '#865233',
    '#4384d9',
    '#ff963c',
  ];
  function color(el, n) {
    el.style.setProperty('--paint', paint[n]);
    el.style.setProperty(
      '--letter',
      [2, 4, 6, 7, 8, 9].includes(n) ? 'white' : '#143552',
    );
  }
  function rodGoal() {
    return task.answer + (mode === 1 ? task.parts[0] : 0);
  }
  function addRod(n) {
    if (mode === 1 && state.length === 2) {
      feedback('Retira la segunda regleta antes de probar otra.');
      return;
    }
    if (total() + n > rodGoal()) {
      feedback('La regleta sobresale. Prueba otra más corta.');
      return;
    }
    save();
    state.push(n);
    render();
  }
  function drawRods() {
    const n = rodGoal();
    node('div', mat, 'line', 'Meta · ' + n + ' unidades');
    const bar = node('div', mat, 'ruler');
    bar.style.setProperty('--step', 100 / n + '%');
    state.forEach((v, i) => {
      const fixed = mode === 1 && !i;
      const el = fixed
        ? node('span', bar, 'rod', v)
        : button(
            bar,
            v,
            () => {
              save();
              state.splice(i, 1);
              render();
            },
            'Quitar regleta de ' + v,
            'rod',
          );
      el.style.width = (100 * v) / n + '%';
      color(el, v);
    });
    const row = node('div', mat, 'line');
    node(
      'span',
      row,
      'equation',
      state.length ? state.join(' + ') + ' = ' + total() : 'Elige una regleta',
    );
    undo(row);
    const tray = node('div', mat, 'tray');
    for (const n of [1, 6, 2, 7, 3, 8, 4, 9, 5, 10]) {
      let dragged = false;
      const b = button(
        tray,
        '',
        () => {
          if (!dragged) addRod(n);
        },
        'Añadir regleta de ' + n,
      );
      node('b', b, '', n);
      const rod = node('span', b, 'rod');
      color(rod, n);
      rod.style.width = n * 8 + '%';
      b.onpointerdown = (e) => {
        if (done || !e.isPrimary || e.button !== 0) return;
        dragged = false;
        const start = e.clientY,
          x = e.clientX;
        let ghost;
        b.setPointerCapture(e.pointerId);
        const inside = (e) => {
          const r = bar.getBoundingClientRect();
          return (
            e.clientX >= r.left &&
            e.clientX <= r.right &&
            e.clientY >= r.top - 15 &&
            e.clientY <= r.bottom + 15
          );
        };
        b.onpointermove = (ev) => {
          if (!dragged && Math.hypot(ev.clientY - start, ev.clientX - x) < 8)
            return;
          dragged = true;
          if (!ghost) {
            ghost = node('div', root, 'rod ghost', n);
            color(ghost, n);
            ghost.style.width = rod.offsetWidth + 'px';
          }
          ghost.style.left = ev.clientX + 'px';
          ghost.style.top = ev.clientY + 'px';
          bar.classList.toggle('over', inside(ev));
        };
        b.onpointerup =
          b.onpointercancel =
          b.onlostpointercapture =
            (ev) => {
              b.onpointermove =
                b.onpointerup =
                b.onpointercancel =
                b.onlostpointercapture =
                  null;
              ghost?.remove();
              bar.classList.remove('over');
              if (dragged && ev.type === 'pointerup' && inside(ev)) addRod(n);
              setTimeout(() => (dragged = false), 0);
            };
      };
    }
  }
  function block(i) {
    const grid = Array.from(
      { length: 9 },
      (_, j) => 'M0 ' + (j + 1) * 10 + 'h100 M' + (j + 1) * 10 + ' 0v100',
    ).join(' ');
    const edge = i === 3 ? 28 : 0,
      w = i < 2 ? 10 : 100,
      h = i ? 100 : 10;
    return (
      '<svg aria-hidden="true" class="piece' +
      i +
      '" viewBox="-1 ' +
      (-edge - 1) +
      ' ' +
      (w + edge + 2) +
      ' ' +
      (h + edge + 2) +
      '" stroke="#163750" stroke-width="1.2"><rect width="' +
      w +
      '" height="' +
      h +
      '" fill="' +
      ['#62a3f6', '#ff8276', '#5bcea3', '#bb91ea'][i] +
      '"/>' +
      (i === 3
        ? '<path fill="#d9bffa" d="M0 0l28 -28h100L100 0Z"/><path fill="#8f6ac2" d="M100 0l28 -28v100l-28 28Z"/>' +
          Array.from(
            { length: 9 },
            (_, j) =>
              '<path d="M' +
              (j + 1) * 10 +
              ' 0l28 -28 M100 ' +
              (j + 1) * 10 +
              'l28 -28"/>',
          ).join('')
        : '') +
      (i
        ? '<path stroke-width=".8" d="' +
          (i === 1
            ? grid.replaceAll('h100', 'h10').replace(/M\d+ 0v100/g, '')
            : grid) +
          '"/>'
        : '') +
      '</svg>'
    );
  }
  function modify(i, d) {
    if (abacus) {
      const value = total() + d * 10 ** i;
      if (value < 0 || value >= 10 ** task.cols)
        return feedback('Ese cambio queda fuera del ábaco.');
      const exchange = state[i] + d < 0 || state[i] + d >= 10;
      save();
      state = digits(value);
      if (exchange)
        feedback(
          d > 0
            ? 'Diez ' + long[i] + ' pasan a la columna de la izquierda.'
            : 'Cambiamos una pieza de la izquierda por diez ' + long[i] + '.',
          true,
        );
    } else {
      if (state[i] + d < 0 || state[i] + d > 9)
        return feedback('En esta columna puedes poner de 0 a 9 piezas.');
      save();
      state[i] += d;
    }
    render();
  }
  function trade(i, dir) {
    if (dir === 1 && state[i] < 10)
      return feedback('Necesitas diez piezas para agrupar.');
    if (dir === -1 && state[i + 1] < 1)
      return feedback('No hay piezas de ese tamaño para cambiar.');
    if (dir === -1 && state[i] >= 10)
      return feedback('Ya tienes diez piezas para reagrupar.');
    save();
    state[i] -= 10 * dir;
    state[i + 1] += dir;
    render();
    feedback('El valor sigue siendo ' + total() + '.', true);
  }
  function drawColumns() {
    const cols = node('div', mat, 'columns');
    cols.style.setProperty('--cols', task.cols);
    for (let i = task.cols - 1; i >= 0; i--) {
      const col = node('div', cols, 'column');
      col.style.setProperty('--tone', inks[i]);
      node('strong', col, '', names[i] + ' · ' + 10 ** i).title = long[i];
      if (abacus) {
        const pole = node('div', col, 'post');
        for (let n = 1; n <= 9; n++) {
          const target = n === state[i] ? n - 1 : n;
          const bead = button(
            pole,
            '',
            () => modify(i, target - state[i]),
            'Poner ' + target + ' ' + long[i],
            n <= state[i] ? 'filled' : '',
          );
          bead.setAttribute('aria-pressed', String(n <= state[i]));
        }
      } else {
        const pieces = node('div', col, 'pieces');
        pieces.innerHTML = block(i).repeat(state[i]);
      }
      node('strong', col, '', state[i] + ' ' + names[i]);
      if (abacus || !mode) {
        const row = node('div', col, 'line');
        for (const d of [-1, 1]) {
          const b = button(
            row,
            d < 0 ? '−' : '+',
            () => modify(i, d),
            (d < 0 ? 'Quitar ' : 'Añadir ') + 10 ** i,
          );
          if (!abacus && d > 0) b.insertAdjacentHTML('beforeend', block(i));
        }
      }
    }
    const summary = node('div', mat, 'line');
    node(
      'span',
      summary,
      'equation',
      state
        .map((n, i) => n * 10 ** i)
        .reverse()
        .join(' + ') +
        ' = ' +
        total(),
    );
    undo(summary);
    if (!abacus && mode) {
      const row = node('div', mat, 'line trade');
      for (let i = 0; i < task.cols - 1; i++) {
        button(
          row,
          mode === 1
            ? '10 ' + names[i] + ' → 1 ' + names[i + 1]
            : '1 ' + names[i + 1] + ' → 10 ' + names[i],
          () => trade(i, mode === 1 ? 1 : -1),
        );
      }
    }
  }
  function width() {
    return Math.max(String(task.answer).length, String(task.bad).length);
  }
  function padded(n) {
    return Array.from(String(n).padStart(width(), '0'));
  }
  function drawError() {
    const scene = node('div', mat, 'case'),
      paper = node('div', scene, 'paper');
    const line = (n, sign = '') => {
      const row = node('div', paper);
      if (sign) node('span', row, '', sign);
      for (const digit of String(n)) node('span', row, '', digit);
    };
    if (task.sign === '÷') {
      paper.classList.add('division');
      line(task.left);
      line(task.right);
    } else {
      line(task.left);
      line(task.right, task.sign);
      node('hr', paper);
    }
    const row = node('div', paper);
    padded(step === 3 ? task.answer : task.bad).forEach((n, j) => {
      const d = button(
        row,
        n,
        () => {
          if (n === padded(task.answer)[j])
            return record(
              false,
              'Marcó ' + long[width() - j - 1],
              'Esa cifra está bien. Revisa otra columna.',
            );
          selected = j;
          step = 1;
          feedback('Has localizado la cifra. Ahora busca la causa.', true);
          render();
        },
        'Cifra de ' + long[width() - j - 1] + ': ' + n,
      );
      d.setAttribute('aria-pressed', String(j === selected));
      if (step) d.disabled = j !== selected;
      if (step) d.onclick = null;
    });
    const pane = node('div', scene);
    node(
      'div',
      pane,
      'step',
      [
        '1 · ¿En qué cifra está el fallo?',
        '2 · ¿Qué ha pasado?',
        '3 · ¿Qué cifra debe ir ahí?',
        'Caso resuelto',
      ][step],
    );
    if (step === 0)
      node(
        'p',
        pane,
        '',
        task.sign === '÷'
          ? 'Comprueba el cociente. Toca una cifra debajo del divisor.'
          : 'Comprueba el cálculo por columnas. Toca una cifra debajo de la línea.',
      );
    if (step === 1) {
      const options = node('div', pane, 'reason');
      for (let j = 0; j < 3; j++) {
        const reason = task.reasons[(j + index + seed) % 3];
        button(options, reason, () => {
          if (reason !== task.reason)
            return record(false, reason, 'Revisa el cálculo. ' + task.hint);
          step = 2;
          feedback('Bien explicado. Cambia la cifra marcada.', true);
          render();
        });
      }
    }
    if (step === 2) {
      const keys = node('div', pane, 'keys');
      for (let n = 0; n < 10; n++)
        button(keys, n, () => {
          const result = padded(task.bad);
          result[selected] = String(n);
          if (Number(result.join('')) !== task.answer)
            return record(
              false,
              result.join(''),
              'Comprueba el resultado de nuevo.',
            );
          step = 3;
          render();
          record(true, task.reason + ' · ' + task.answer, task.hint);
        });
    }
    if (step === 3)
      node(
        'div',
        pane,
        'result',
        task.left + ' ' + task.sign + ' ' + task.right + ' = ' + task.answer,
      );
  }
  $('check').onclick = () => {
    if (done) return;
    if (rods) {
      const target = rodGoal();
      const ok =
        total() === target &&
        (mode === 2
          ? state.length === task.parts.length &&
            state.every((v) => v === task.parts[0])
          : state.length >= 2);
      record(
        ok,
        state.join(' + ') || 'Sin piezas',
        ok
          ? state.join(' + ') + ' = ' + target
          : total() !== target
            ? 'Mira el espacio que falta hasta la meta.'
            : mode === 2
              ? 'Usa grupos iguales del tamaño indicado.'
              : 'Usa al menos dos regletas.',
      );
    } else {
      const expected = targetDigits();
      const ok = expected.every((n, i) => state[i] === n);
      const answer = state
        .map((v, i) => v + ' ' + names[i])
        .reverse()
        .join(' + ');
      record(
        ok,
        answer,
        ok
          ? answer + ' = ' + total()
          : !abacus && mode
            ? 'El valor se conserva, pero falta el cambio indicado.'
            : total() > task.answer
              ? 'Te has pasado. Quita alguna pieza.'
              : 'Todavía falta. Comprueba las columnas.',
      );
    }
  };
  function targetDigits() {
    const expected = digits(task.answer);
    if (!abacus && mode === 2) {
      expected[task.place] += 10;
      expected[task.place + 1]--;
    }
    return expected;
  }
  $('solve').onclick = () => {
    Aula.reveal(topic);
    if (detect) {
      step = 3;
      selected = null;
    } else
      state = rods
        ? mode === 1
          ? [task.parts[0], task.answer]
          : task.parts
        : targetDigits();
    render();
    end(
      'Solución · ' +
        (detect ? task.reason + ' ' : '') +
        task.answer +
        '. ' +
        task.hint,
      false,
    );
  };
  $('hint').onclick = () => {
    Aula.hint(topic);
    const note =
      rods && mode === 0
        ? 'Prueba a empezar con una regleta de ' + task.parts[0] + '.'
        : !detect && !rods && !mode
          ? 'Busca ' +
            digits(task.answer).at(-1) +
            ' ' +
            long[task.cols - 1] +
            '.'
          : task.hint;
    feedback(note);
  };
  $('reset').onclick = clean;
  $('next').onclick = newTask;
  labels.forEach((text, i) => {
    const b = node('button', $('modes'), '', text);
    b.onclick = () => {
      if (mode === i && !done) return;
      mode = i;
      newTask();
    };
  });
  $('pace').onchange = newTask;
  window.mathLabSupport = (p) => {
    if (p.level && $('pace').value !== String(p.level)) {
      $('pace').value = p.level;
      newTask();
    }
  };
  newTask();
})();
