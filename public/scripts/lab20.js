(() => {
  const $ = (id) => document.getElementById(id),
    root = $('lab20'),
    app = root.dataset.lab;
  const labelSets = {
    regletas: ['Trenes', 'Iguala', 'Grupos iguales'],
    abaco: ['Representa', 'Suma', 'Resta'],
    'bloques-base': ['Construye', 'Agrupa', 'Desagrupa'],
    'detectives-error': [
      'Suma',
      'Resta',
      'Multiplicación',
      'División',
      'Mixto',
    ],
  };
  const detect = app === 'detectives-error',
    saved = new Map();
  let active, labels, topics, rods, abacus;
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
  let bag = [];
  // Cada caso fallado queda pendiente hasta resolverlo de nuevo sin errores.
  const pending = new Map();
  let replay = false, missed = false;
  function refreshReview(){
    if(!detect)return;
    $('reviewCases').hidden = !done || !pending.size;
    $('reviewCases').textContent = 'Repasar casos ('+pending.size+')';
  }
  if(detect) $('reviewCases').onclick=()=>{
    if(!done || !pending.size)return;
    const [item] = pending.values();
    task=item.task;
    topic=item.topic;
    mode=item.mode;
    $('pace').value=item.level;
    replay=true;
    missed=done=false;
    showTask();
    clean();
    Aula.activate(topic);
    Aula.begin(topic, 'Repaso · '+$('goal').textContent,'Nivel '+item.level);
  };
  function newTask() {
    replay = missed = false;
    done = false;
    const mixed = detect && mode === 4;
    if (mixed && !bag.length) {
      bag = [0, 1, 2, 3];
      for (let j = 3; j > 0; j--) {
        const k = Math.floor(Math.random() * (j + 1));
        [bag[k], bag[j]] = [bag[j], bag[k]];
      }
      if (topics[bag[3]] === topic) bag.reverse();
    }
    topic = topics[mixed ? bag.pop() : mode];
    const level = +$('pace').value;
    const item = Retos.make(
      { app, topic, level, choices: 4, avoid: detect ? task?.kind : null },
      index++,
      seed,
    );
    task = item.material;
    showTask();
    clean();
    Aula.activate(topic);
    Aula.begin(topic, $('goal').textContent, 'Nivel ' + level);
  }
  function showTask() {
    refreshReview();
    $('turn').textContent = (replay?'Repaso':'Reto ' + index) + ' · ' + labels[mode];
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
        ? 'Comprueba ' +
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
        ? 'Calcula antes de decidir. Algunas operaciones ya están bien.'
        : abacus
          ? 'Toca las cuentas o usa + y −. Cada varilla tiene un valor diferente.'
          : mode
            ? 'Usa las flechas para intercambiar las piezas.'
            : 'Añade piezas con + y quítalas con −.';
    $('check').hidden = detect;
    $('next').hidden = $('solve').hidden = true;
    $('reset').hidden = $('hint').hidden = false;
    mat.inert = false;
    updateScore();
  }
  function record(ok, answer, why) {
    if(detect&&!ok){
      missed=true;
      pending.delete(task);
      pending.set(task,{task,topic,mode,level:$('pace').value});
    }
    Aula.attempt(topic, ok, answer);
    if (ok) {
      if(!replay)score++;
      if(replay&&!missed)pending.delete(task);
      updateScore();
      end('¡Lo has conseguido! ' + why, true);
    } else {
      $('solve').hidden = false;
      feedback(why);
    }
  }
  function end(message, ok) {
    done = true;
    refreshReview();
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
    const shown = step === 3 || step === 4 ? task.answer : task.bad;
    if (step !== 1) {
      for (const digit of String(shown)) node('span', row, '', digit);
    } else {
      const positions = String(shown).padStart(width(), '□');
      [...positions].forEach((n, j) => {
        const place = long[width() - j - 1];
        button(
          row,
          n,
          () => {
            if (n === String(task.answer).padStart(width(), '□')[j])
              return record(
                false,
                'Marcó ' + place,
                'Esa posición está bien. Revisa otra columna.',
              );

            step = 2;
            feedback('Bien visto. Escribe el resultado completo.', true);
            render();
          },
          'Columna de ' + place + ': ' + (n === '□' ? 'vacía' : n),
        );
      });
    }
    const pane = node('div', scene);
    node(
      'div',
      pane,
      'step',
      [
        '¿Está bien resuelta?',
        'Señala una posición que debas cambiar.',
        'Escribe el resultado correcto.',
        'Comprobación',
        '¿Qué explica el resultado inicial?',
      ][step],
    );
    if (step === 0) {
      const verdict = node('div', pane, 'verdict');
      for (const [text, yes] of [
        ['Está bien', true],
        ['Hay un error', false],
      ]) {
        button(verdict, text, () => {
          if (yes !== task.valid)
            return record(false, text, 'Vuelve a comprobarlo. ' + task.hint);
          if (yes) {
            step = 3;
            render();
            record(
              true,
              text + ' · ' + task.answer,
              'La operación estaba bien.',
            );
            return;
          }
          step = 1;
          feedback('Has detectado un error.', true);
          render();
        });
      }
    } else if (step === 1) {
      node(
        'p',
        pane,
        '',
        'Puede haber más de una cifra incorrecta. Si falta una cifra, toca el hueco.',
      );
    } else if (step === 2) {
      const field = node('input', pane, 'correction');
      field.inputMode = 'none';
      field.maxLength = 4;
      field.autocomplete = 'off';
      field.setAttribute('aria-label', 'Resultado completo');
      field.value = state.join('');
      function update() {
        field.value = field.value.replace(/[^0-9]/g, '').slice(0, 4);
        state = [...field.value];
      }
      field.oninput = update;
      const keys = node('div', pane, 'keys');
      for (const digit of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) {
        button(keys, digit, () => {
          field.value += digit;
          update();
        });
      }
      const actions = node('div', pane, 'line');
      button(actions, 'Borrar', () => {
        field.value = field.value.slice(0, -1);
        update();
      });
      function verify() {
        if (done || step !== 2) return;
        if (!field.value) return feedback('Escribe primero un número.');
        if (Number(field.value) !== task.answer)
          return record(
            false,
            'Corrección: ' + field.value,
            'Revisa el cálculo. ' + task.hint,
          );
        step = 4;
        feedback('Resultado correcto. Ahora explica el fallo.', true);
        render();
      }
      field.onkeydown = (e) => {
        if (e.key === 'Enter') verify();
      };
      button(actions, 'Comprobar', verify, null, 'main');
      field.focus({ preventScroll: true });
    } else if (step === 4) {
      node(
        'p',
        pane,
        'original',
        'Antes: ' +
          task.left +
          ' ' +
          task.sign +
          ' ' +
          task.right +
          ' = ' +
          task.bad,
      );
      const options = node('div', pane, 'reason');
      for (const reason of task.reasons) {
        button(options, reason, () => {
          if (reason !== task.reason)
            return record(
              false,
              reason,
              'Comprueba si ese cambio daría ' + task.bad + '.',
            );
          step = 3;
          render();
          record(true, task.reason + ' · ' + task.answer, task.reason);
        });
      }
    } else {
      node('div', pane, 'result', task.proof);
      if (!task.valid)
        node(
          'p',
          pane,
          'original',
          'Resultado inicial y resultado correcto · ' +
            task.bad +
            ' a ' +
            task.answer +
            '.',
        );
    }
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
    } else
      state = rods
        ? mode === 1
          ? [task.parts[0], task.answer]
          : task.parts
        : targetDigits();
    render();
    if (detect)
      return end('Solución · ' + task.answer + '. ' + task.reason, false);
    end('Solución · ' + task.answer + '. ' + task.hint, false);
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
  const switches = [...root.querySelectorAll('[data-tool]')];
  function choose(tool) {
    if (active === tool) return;
    if (active)
      saved.set(active, {
        mode,
        index,
        score,
        task,
        topic,
        done,
        state,
        changes,
        step,
        level: $('pace').value,
        feedback: $('feedback').textContent,
        ok: $('feedback').dataset.ok === 'yes',
        hideSolution: $('solve').hidden,
      });
    active = tool;
    root.dataset.lab = tool;
    labels = labelSets[tool];
    topics = Retos.materials[tool];
    rods = tool === 'regletas';
    abacus = tool === 'abaco';
    switches.forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.tool === tool)),
    );
    $('modes').replaceChildren();
    labels.forEach((text, i) => {
      const b = node('button', $('modes'), '', text);
      b.onclick = () => {
        if (mode === i && !done) return;
        mode = i;
        newTask();
      };
    });
    const prev = saved.get(tool);
    if (!prev) {
      index = score = mode = 0;
      newTask();
      return;
    }
    ({ mode, index, score, task, topic, done, state, changes, step } = prev);
    $('pace').value = prev.level;
    showTask();
    render();
    Aula.activate(topic);
    if (done) end(prev.feedback, prev.ok);
    else {
      $('solve').hidden = prev.hideSolution;
      feedback(prev.feedback, prev.ok);
    }
  }
  switches.forEach((b) => (b.onclick = () => choose(b.dataset.tool)));
  $('pace').onchange = newTask;
  window.mathLabSupport = (p) => {
    if (p.level && $('pace').value !== String(p.level)) {
      $('pace').value = p.level;
      newTask();
    }
  };
  const requested = new URLSearchParams(location.search).get('material');
  choose(
    detect
      ? app
      : switches.find((b) => b.dataset.tool === requested)?.dataset.tool ||
          'regletas',
  );
})();
