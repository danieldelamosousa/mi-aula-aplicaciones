window.startGuide = (p, token, ended) => {
  const readingTask=p.app==='lectura'||(p.app==='detectives-lectura'&&Number(p.workshop)>0);
  const main = document.getElementById('guide'),
    $ = (id) => document.getElementById(id);
  const key = 'avance:' + token; // Resume on this device.
  let state = {
    index: 0,
    seed: Math.floor(Math.random() * 99999),
    errors: 0,
    step: 0,
  };
  if (token)
    try {
      state = JSON.parse(localStorage.getItem(key)) || state;
    } catch {}
  const save = () => {
    if (!token) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  };
  let mode = p.topic;
  const adapt = p.adaptive && p.purpose !== 'Prueba';
  // Revisit a missed generated exercise after intervening practice. Never
  // displace teacher-selected items, reading questions or daily review slots.
  const revisit = adapt && !p.items && !readingTask;
  state.reviews ||= {};
  state.skills ||= {};
  const models = {
    Suma: '23 + 15 → 23 + 10 + 5 = 38',
    Resta: '34 − 12 → 34 − 10 − 2 = 22',
    Tablas: '3 × 4 → 3 + 3 + 3 + 3 = 12',
    Multiplicar: '12 × 3 → 30 + 6 = 36',
    Dividir: '18 ÷ 3 = 6 porque 6 × 3 = 18',
    Tildes: 'Canción lleva tilde porque es aguda y termina en n.',
    Mayúsculas:
      'Ana vive en Aragón. Los nombres propios empiezan con mayúscula.',
    Sinónimos: 'Contento y feliz tienen un significado parecido.',
  };
  let timer,
    done = false;
  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(
      text
        .replace(/×/g, ' por ')
        .replace(/÷/g, ' entre ')
        .replace(/□/g, ' hueco '),
    );
    u.lang = 'es-ES';
    u.rate = 0.88;
    speechSynthesis.speak(u);
  };
  if (ended || Date.now() >= Date.parse(p.end)) {
    main.textContent = 'Esta tarea ya ha terminado.';
    return;
  }
  if (Date.now() < Date.parse(p.start)) {
    main.textContent =
      'Tu tarea estará disponible el ' +
      new Date(p.start).toLocaleString('es-ES') +
      '.';
    const wait = setInterval(() => {
      if (Date.now() >= Date.parse(p.start)) {
        clearInterval(wait);
        location.reload();
      }
    }, 3000);
    return;
  }
  main.style.fontSize = p.size + '%';
  if (p.spacing) main.style.letterSpacing = '.06em';
  if (p.calm) {
    const style = document.createElement('style');
    style.textContent =
      '*{transition:none!important;animation-duration:0.01ms!important;scroll-behavior:auto!important}';
    document.head.append(style);
  }
  main.replaceChildren();
  const heading = document.createElement('h1');
  heading.textContent = p.title;
  main.append(heading);
  const start = document.createElement('button');
  start.className = 'primary';
  start.textContent = state.started ? 'Continuar' : 'Empezar';
  const desc = document.createElement('p');
  desc.textContent =
    (readingTask
      ? Math.min(5, p.count) +
        (p.workshop
          ? ' retos de detective'
          : ' de opción múltiple y 3 para escribir')
      : p.count + ' ejercicios') +
    ' · ' +
    (p.minutes ? p.minutes + ' min' : 'A tu ritmo');
  main.append(desc, start);
  const finish = () => {
    if (done) return;
    done = true;
    clearInterval(timer);
    state.done = true;
    save();
    main.textContent =
      'Has terminado. Si quedan respuestas pendientes, usa el botón de guardado de arriba.';
    if (!token) {
      main.textContent =
        'Fin de la vista previa. No se ha registrado ninguna respuesta.';
      return;
    }
    window.Aula.finish();
  };
  function clock() {
    if (!state.started || Aula.control?.pause || Aula.control?.closed) return;
    const remaining = Math.ceil(
      (Math.min(
        Date.parse(Aula.control?.expiresAt || p.end),
        p.minutes
          ? state.started + p.minutes * 60000 + (Aula.control?.credit || 0)
          : Infinity,
      ) -
        Date.now()) /
        1000,
    );
    if (remaining <= 0) return finish();
    if ($('remaining') && p.minutes)
      $('remaining').textContent =
        Math.floor(remaining / 60) +
        ':' +
        String(remaining % 60).padStart(2, '0');
  }
  function draw() {
    if (state.index >= p.count || state.done) return finish();
    const source = p.items?.[state.index] || p;
    const bank = !!source.type && !!source.id;
    mode = source.topic.slice(0, 64);
    const skill = (state.skills['topic:' + mode] ||= { offset: 0, run: 0 });
    const review = revisit && state.reviews[state.index];
    const reinforce = adapt && !bank && source.reinforce;
    const level = review ? review.level : Math.min(
      4,
      Math.max(1, Number(source.level) + (adapt && !bank ? skill.offset : 0)),
    );
    const choices = Math.max(
      2,
      Number(p.choices || 4) + (adapt ? Math.min(reinforce ? -1 : 0, skill.offset) : 0),
    );
    const item = bank
      ? {
          ...source,
          audio: source.type === 'Dictado' ? source.correct : '',
          options: [],
        }
      : window.Retos.make(
          { ...p, ...source, choices, level },
          review ? review.index : state.index,
          state.seed,
        );
    if (review && item.options.length > 1) {
      // Preserve the prompt but change the position of the correct option.
      item.options.push(item.options.shift());
    }
    if (bank && item.type === 'Test') {
      item.options = item.wrong.slice(0, choices - 1);
      item.options.splice(
        (state.seed + state.index) % (item.options.length + 1),
        0,
        item.correct,
      );
    }
    const typed = bank && item.type !== 'Test',
      open = item.type === 'Abierta';
    if (
      (source.app === 'dictados' || item.type === 'Dictado') &&
      !('speechSynthesis' in window)
    ) {
      clearInterval(timer);
      main.textContent =
        'Este dispositivo no admite lectura en voz alta. Abre el dictado en un dispositivo con voz.';
      return;
    }
    main.innerHTML =
      '<h1 id="taskTitle"></h1><div class="meta"><span id="position"></span><strong id="remaining"></strong></div><progress id="progress"></progress><p id="instruction"></p><h2 data-aula-read tabindex="-1" id="question"></h2><aside id="visual" hidden></aside><div class="choices" id="options"></div><div class="tools"><button id="listen">Escuchar</button><button id="hint">Pista</button><button id="solution">Ver solución</button></div><p role="status" id="feedback"></p><button id="nextQ" class="primary" hidden></button>';
    $('taskTitle').textContent = p.title;
    $('position').textContent = 'Reto ' + (state.index + 1) + ' de ' + p.count;
    $('progress').max = p.count;
    $('progress').value = state.index;
    $('instruction').textContent = p.simple
      ? 'Elige una respuesta.'
      : 'Lee el reto y selecciona la respuesta que te parezca correcta.';
    if (review) $('instruction').textContent = 'Vuelve a intentarlo a tu ritmo.';
    $('question').textContent = item.q;
    if (typed)
      $('instruction').textContent = open
        ? 'Escribe tu respuesta para que la revise tu docente.'
        : 'Escribe tu respuesta y pulsa Comprobar.';
    if (item.text) {
      const text = document.createElement('p');
      text.style.whiteSpace = 'pre-wrap';
      text.textContent = item.text;
      text.setAttribute('data-aula-read', '');
      $('question').before(text);
    }
    if (item.image) {
      const img = new Image();
      img.src = item.image;
      img.alt = item.alt;
      img.style.cssText = 'max-width:100%;max-height:230px';
      $('question').before(img);
    }
    $('question').focus();
    if (p.visual && item.visual) {
      const visual = $('visual');
      visual.hidden = false;
      visual.textContent = item.visual;
      if (
        ['Suma', 'Resta', 'Añadir', 'Quitar', 'Compra', 'Cambio'].includes(mode)
      ) {
        const counts = item.q.match(/\d+/g).map(Number);
        visual.replaceChildren();
        for (const count of counts) {
          const line = document.createElement('div');
          line.textContent = count + '   ';
          for (const [unit, value] of [
            ['C', 100],
            ['D', 10],
            ['U', 1],
          ]) {
            const qty = Math.floor(count / value) % 10;
            if (!qty) continue;
            const tile = document.createElement('button');
            tile.style.cssText =
              'font-size:.82em;padding:6px;min-height:44px;margin:3px';
            tile.textContent = unit + ' · ' + '●'.repeat(qty);
            tile.setAttribute('aria-pressed', 'false');
            tile.onclick = () => {
              const pressed = tile.getAttribute('aria-pressed') === 'true';
              tile.setAttribute('aria-pressed', String(!pressed));
              tile.style.textDecoration = pressed ? 'none' : 'line-through';
              tile.style.opacity = pressed ? '1' : '.55';
            };
            line.append(tile);
          }
          visual.append(line);
        }
        visual.append('Toca un grupo para tacharlo o recuperarlo.');
      }
    }
    const say = () =>
      speak(item.audio || [item.text, item.q].filter(Boolean).join(' '));
    $('listen').onclick = say;
    if (!('speechSynthesis' in window)) {
      $('listen').hidden = true;
      if (source.app === 'dictados' || item.type === 'Dictado')
        $('question').textContent =
          'Se necesita voz en este dispositivo para realizar el dictado.';
    } else if (p.speak || item.audio) say();
    const feedback = $('feedback'),
      next = $('nextQ');
    const complete = (message, revealed = false) => {
      if (adapt && !open) {
        const clean = !revealed && !state.errors && !state.step;
        if (revisit && !review && !clean) {
          const slot = state.index + 3;
          if (slot < p.count) state.reviews[slot] = { index: state.index, level };
        }
        if (review && clean) message += ' Esta vez lo has resuelto sin ayuda.';
        skill.run = clean ? skill.run + 1 : 0;
        if (!bank && skill.run >= 3 && level < 4) {
          skill.offset++;
          skill.run = 0;
          message += ' Vamos a probar un reto más difícil.';
        }
        if (state.errors >= 2 && (bank || level > 1))
          skill.offset = Math.max(-3, skill.offset - 1);
      }
      delete state.draft;
      delete state.failed;
      for (const b of $('options').children) b.disabled = true;
      $('solution').hidden = $('hint').hidden = true;
      feedback.textContent = message;
      state.index++;
      Aula.completed = state.index;
      state.errors = 0;
      state.step = 0;
      save();
      $('progress').value = state.index;
      next.textContent = state.index === p.count ? 'Terminar' : 'Siguiente';
      next.hidden = false;
      next.onclick = draw;
      next.focus();
      if (state.index === p.count) setTimeout(finish, 1400);
    };
    Aula.completed = state.index;
    Aula.begin(
      mode,
      [item.q, item.audio, item.criterion && 'Criterio ' + item.criterion]
        .filter(Boolean)
        .join(' · '),
      'Nivel ' + level,
      {
        id:
          (bank ? 'bank-' + source.id + '-' : 'guia-') +
          state.seed +
          '-' +
          state.index,
        assisted: !!state.step,
      },
    );
    Aula.activate(mode);
    const hint = () => {
      if (!p.hints || state.step >= 2 || !item.hint) return;
      Aula.hint(mode);
      state.step++;
      save();
      feedback.textContent = item.hint;
      if (state.step === 2) {
        const wrong = typed
          ? []
          : [...$('options').children].filter(
              (b) => b.textContent !== item.correct && !b.disabled,
            );
        if (wrong.length > 1) {
          wrong[0].disabled = true;
          feedback.textContent += ' He descartado una opción.';
        }
        $('hint').disabled = true;
      }
    };
    $('hint').hidden = !p.hints || !item.hint;
    $('hint').onclick = hint;
    if (reinforce && p.hints && !state.errors && !state.step && item.hint) {
      // Offer help without recording it as used until the learner requests it.
      $('hint').textContent = 'Resolver paso a paso';
      $('hint').onclick = () => {
        hint();
        if (mode === 'Tablas' && source.product) {
          const [a,b] = source.product;
          $('visual').hidden = false;
          $('visual').textContent = item.visual + ' → ' + Array(b).fill(a).join(' + ');
        }
      };
    }
    $('solution').hidden = open || !p.reveal || !state.errors;
    $('solution').onclick = () => {
      Aula.reveal(mode);
      complete('Solución · ' + item.correct, true);
    };
    function retry() {
      state.errors++;
      save();
      feedback.textContent = 'Prueba otra vez.';
      if (p.gradual || (adapt && state.errors >= 2)) hint();
      if (adapt && p.hints && state.errors >= 2) {
        if (!state.step) {
          Aula.hint(mode);
          state.step++;
          save();
        }
        if (!bank && mode === 'Tablas' && /^\d+ × \d+$/.test(item.q)) {
          const [a,b] = item.q.split(' × ').map(Number);
          $('visual').hidden = false;
          $('visual').textContent = item.visual + ' → ' + Array(b).fill(a).join(' + ');
        } else if (!bank && models[mode])
          feedback.textContent += ' Ejemplo · ' + models[mode];
        else if (item.visual) {
          $('visual').hidden = false;
          $('visual').textContent = item.visual;
        }
        if (!typed) {
          const wrong = [...$('options').children].filter(
            (b) => b.textContent !== item.correct && !b.disabled,
          );
          for (const b of wrong.slice(1)) b.disabled = true;
        }
      }
      if (p.reveal) $('solution').hidden = false;
    }
    if (typed) {
      const input = document.createElement('textarea'),
        check = document.createElement('button');
      input.rows = open ? 5 : 2;
      input.maxLength = 1200;
      input.setAttribute('aria-label', 'Tu respuesta');
      input.style.cssText =
        'width:100%;font:inherit;border:2px solid #678c82;border-radius:12px;padding:12px;grid-column:1/-1';
      input.value = state.draft || '';
      input.oninput = () => {
        state.draft = input.value;
        save();
      };
      input.spellcheck = item.type !== 'Dictado';
      input.autocapitalize = 'off';
      input.autocomplete = 'off';
      check.textContent = open ? 'Enviar para revisión' : 'Comprobar';
      check.onclick = () => {
        const v = input.value.trim();
        if (!v) {
          feedback.textContent = 'Escribe tu respuesta.';
          return;
        }
        if (open) {
          Aula.written(mode, v);
          return complete('Respuesta enviada para revisión.');
        }
        const norm = (x) => x.normalize('NFC').trim().replace(/\s+/g, ' ');
        const ok = norm(v) === norm(item.correct);
        Aula.attempt(mode, ok, v);
        if (ok) return complete('¡Correcto!');
        retry();
        input.focus();
      };
      $('options').append(input, check);
    }
    for (const v of item.options) {
      const b = document.createElement('button');
      b.textContent = v;
      b.onclick = () => {
        Aula.attempt(mode, v === item.correct, v);
        if (v === item.correct) return complete('¡Correcto! ' + v);
        b.disabled = true;
        (state.failed ||= []).push(v);
        retry();
      };
      b.disabled = !!state.failed?.includes(v);
      $('options').append(b);
    }
    clock();
  }
  start.onclick = () => {
    state.started ||= Date.now();
    save();
    Aula.startGuide();
    timer = setInterval(clock, 1000);
    if (readingTask) {
      main.classList.add('reader');
      if (state.done) return finish();
      window.Club.read(main, {
        plan: { ...p, readAloud: p.speak ? speak : null },
        state,
        save,
        finish,
        recorded: !!token,
      });
      clock();
    } else draw();
  };
  if (state.started) start.click();
};
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(location.search);
  if (params.get('libre') !== '1' || params.get('prueba') !== '1') return;
  const demo = JSON.parse(sessionStorage.getItem('muestra-aula') || 'null');
  if (!demo) return;
  window.startGuide(
    {
      ...demo,
      start: new Date().toISOString(),
      end: new Date(Date.now() + 86400000).toISOString(),
    },
    '',
  );
});
