(() => {
  const { select, quiz, rand, shuffle } = Taller23;
  const root = document.getElementById('roman-screen');
  const digits = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  function roman(n) {
    let out = '';
    for (const [v, s] of digits)
      while (n >= v) {
        n -= v;
        out += s;
      }
    return out;
  }
  const rules =
    'I solo resta delante de V y X. X solo delante de L y C. C solo delante de D y M.';
  const topics = [
    'Elige',
    'Construye',
    'Lee',
    'Detectives',
    'Compara',
    'Ordena',
    'Vida cotidiana',
    'Desafío',
  ];
  const levels = [10, 20, 50, 100, 500, 1000, 2000, 3999];
  const errors = [
    [4, 'IIII'],
    [9, 'VIIII'],
    [10, 'VV'],
    [14, 'XIIII'],
    [19, 'XVIIII'],
    [40, 'XXXX'],
    [49, 'IL'],
    [90, 'LXXXX'],
    [99, 'IC'],
    [100, 'LL'],
    [400, 'CCCC'],
    [490, 'XD'],
    [900, 'DCCCC'],
    [1000, 'DD'],
    [1999, 'MIM'],
  ];
  function challenge($, turn) {
    const max = +$('#limit23').value;
    let kind = +$('#kind23').value;
    if (kind === 7) kind = turn % 7;
    const topic = topics[kind],
      level = 'Hasta ' + max;
    let n = rand(1, max),
      wrong;
    if (kind === 3) [n, wrong] = shuffle(errors.filter(([k]) => k <= max))[0];
    if (kind === 6) n = rand(1, Math.min(max, 21));
    const r = roman(n);
    const groups = r.match(/CM|CD|XC|XL|IX|IV|[MDCLXVI]/g);
    const parts = groups
      .map((g) => digits.find((d) => d[1] === g)[0])
      .join(' + ');
    const q = {
      topic,
      level,
      solution: r + ' = ' + n,
      answer: r,
      main: n,
      hints: [
        rules,
        'Descompón en ' + parts + '.',
        'Lee por grupos · ' + groups.join(' · '),
      ],
    };
    const numbers = [n];
    while (numbers.length < 4) {
      const x = rand(Math.max(1, n - 10), Math.min(n + 10, max));
      if (!numbers.includes(x)) numbers.push(x);
    }
    const read = kind === 2 || kind === 6 || (kind === 0 && rand(0, 1));
    q.prompt = read ? 'Escribe su valor en cifras' : 'Escribe el número romano';
    if (read) {
      q.answer = n;
      q.main = r;
      q.hints = [
        'Busca primero las parejas IV, IX, XL, XC, CD o CM.',
        groups.join(' · '),
        'Suma ' + parts,
      ];
      if (kind === 6)
        ((q.prompt =
          turn % 2
            ? '¿Qué siglo indica esta fecha?'
            : '¿Qué capítulo vas a leer?'),
          (q.main = (turn % 2 ? 'Siglo ' : 'Capítulo ') + r));
    }
    if (kind === 0) {
      q.options = read ? numbers : numbers.map(roman);
      q.prompt = 'Elige la escritura equivalente';
    }
    if (kind === 3) {
      q.prompt = 'Corrige la inscripción para escribir ' + n;
      q.main = wrong;
    }
    if (kind === 1 || kind === 3) {
      q.control = `<div><input id="answer23" aria-label="Número romano" maxlength="20" autocomplete="off" style="text-transform:uppercase"><div class="row23">${[...'IVXLCDM⌫'].map((l) => `<button data-letter>${l}</button>`).join('')}</div></div>`;
      q.setup = ($) =>
        $('#work23')
          .querySelectorAll('[data-letter]')
          .forEach(
            (b) =>
              (b.onclick = () => {
                const el = $('#answer23');
                el.value =
                  b.textContent === '⌫'
                    ? el.value.slice(0, -1)
                    : (el.value + b.textContent).slice(0, 20);
              }),
          );
      q.error = (v) =>
        /IIII|XXXX|CCCC|VV|LL|DD/.test(v)
          ? 'I, X, C y M se repiten hasta tres veces. V, L y D solo una.'
          : /I[LCDM]|X[DM]|V[XLCDM]|L[CDM]|DM/.test(v)
            ? rules
            : 'Revisa desde la izquierda. Descompón ' +
              n +
              ' en ' +
              parts +
              '.';
    }
    if (kind === 4) {
      const b = rand(0, 4) ? numbers[1] : n;
      q.prompt = 'Elige el signo';
      q.main = r + ' □ ' + roman(b);
      q.options = ['<', '=', '>'];
      q.answer = n === b ? '=' : n > b ? '>' : '<';
      q.solution =
        r +
        ' ' +
        q.answer +
        ' ' +
        roman(b) +
        ' · ' +
        n +
        ' ' +
        q.answer +
        ' ' +
        b;
      q.hints = [
        'Calcula cada número por separado.',
        r + ' vale ' + n,
        'Compara ' + n + ' y ' + b,
      ];
    }
    if (kind === 5) return { ...order23(numbers, roman), topic, level };
    return q;
  }
  function duel23(board) {
    const max = +root.querySelector('#limit23').value;
    const count = +root.querySelector('#round23').value;
    let run = 0;
    board.innerHTML = `<p>Hasta ${max} · ${count} turnos · Acierto +1 · Fallo −1</p><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px"></div><h2 role="status"></h2><button class="go23">Otra partida</button>`;
    board.lastElementChild.onclick = start;
    function start() {
      const id = ++run;
      const scores = [0, 0],
        finished = [false, false];
      const result = board.querySelector('h2'),
        pitch = board.querySelector('div');
      result.textContent = '';
      pitch.replaceChildren();
      const deck = [];
      while (deck.length < count)
        deck.push(...shuffle(Array.from({ length: max }, (_, i) => i + 1)));
      for (const side of [0, 1]) {
        const zone = document.createElement('section');
        zone.style.cssText =
          'border-radius:16px;padding:8px;background:' +
          (side ? '#ffe4d1' : '#d7efff');
        pitch.append(zone);
        let index = 0;
        function play() {
          if (id !== run) return;
          const n = deck[(index + side * Math.floor(count / 2)) % count];
          const choices = new Set([n]);
          while (choices.size < 4)
            choices.add(rand(Math.max(1, n - 8), Math.min(n + 8, max)));
          zone.innerHTML = `<strong>${side ? 'Naranja' : 'Azul'} · ${scores[side]} pts</strong><p>${index + 1} / ${count}</p><h2 style="min-height:2.6em;display:grid;align-items:center">${roman(n)}</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,95px),1fr));gap:6px">${shuffle(
            [...choices],
          )
            .map(
              (c) =>
                `<button style="min-height:54px;padding:4px;font-size:1.2em">${c}</button>`,
            )
            .join('')}</div><p role="status">Elige el valor</p>`;
          const buttons = zone.querySelectorAll('button');
          buttons.forEach(
            (b) =>
              (b.onclick = () => {
                if (b.disabled) return;
                const ok = +b.textContent === n;
                scores[side] += ok ? 1 : -1;
                zone.querySelector('strong').textContent =
                  (side ? 'Naranja' : 'Azul') + ' · ' + scores[side] + ' pts';
                buttons.forEach((btn) => {
                  btn.disabled = true;
                  if (+btn.textContent === n) btn.style.background = '#7ce3b9';
                });
                zone.lastElementChild.textContent = ok
                  ? '¡Bien! +1'
                  : '−1 · ' + roman(n) + ' = ' + n;
                index++;
                if (index < count) setTimeout(play, 1100);
                else {
                  finished[side] = true;
                  if (finished.every(Boolean))
                    result.textContent =
                      scores[0] === scores[1]
                        ? '¡Empate!'
                        : scores[0] > scores[1]
                          ? '¡Gana Azul!'
                          : '¡Gana Naranja!';
                }
              }),
          );
        }
        play();
      }
    }
    start();
  }

  window.startRomans = () => {
    root.classList.add('t23');
    root.innerHTML = `<div class="top23"><h2 id="roman-heading" tabindex="-1">Números romanos</h2><button aria-pressed="false">PDI</button></div><details><summary>Valores y reglas</summary><p>I = 1 · V = 5 · X = 10 · L = 50 · C = 100 · D = 500 · M = 1000</p><p>De mayor a menor, suma. En IV, IX, XL, XC, CD y CM resta el primero al segundo. ${rules}</p><p>I, X, C y M se pueden repetir hasta tres veces seguidas. V, L y D no se repiten.</p></details><div></div>`;
    const zoom = root.querySelector('button');
    zoom.onclick = () => {
      const on = root.classList.toggle('pdi23');
      root.style.maxWidth = on ? '100%' : '850px';
      zoom.setAttribute('aria-pressed', on);
    };
    Taller23.mount(root.lastElementChild, ['Duelo en PDI'], duel23);
    quiz(
      root.lastElementChild,
      select(
        'kind23',
        topics.map((t, i) => [i, t]),
        0,
      ) +
        select(
          'limit23',
          levels.map((v) => [v, 'Hasta ' + v]),
          100,
        ),
      challenge,
      'Romanos',
    );
  };
  if (!document.getElementById('open-roman')) window.startRomans();
})();
