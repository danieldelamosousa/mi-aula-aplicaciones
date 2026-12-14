(() => {
  const { mount, quiz, select, rand } = Taller23;
  const size = () =>
    select(
      'sizeNum',
      [2, 3, 4, 5, 6].map((k) => [k, k + ' cifras']),
      4,
    );
  const topics = [
    'Vecinos',
    'Comparo',
    'Ordeno',
    'Recta numérica',
    'Número secreto',
    'Otra descomposición',
  ];
  mount(
    document.querySelector('#home .choose-title'),
    ['Número del día', 'Personalizar', 'Retos de numeración'],
    (root, i) => {
      const get = (s) => root.querySelector(s);
      if (i === 2) {
        quiz(
          root,
          size() +
            select(
              'topic23',
              topics.map((t, j) => [j, t]),
              0,
            ),
          ($, turn) => {
            const d = +$('#sizeNum').value,
              min = 10 ** (d - 1),
              k = +$('#topic23').value;
            const n = rand(min + 2, 10 * min - 3);
            const topic = topics[k],
              level = d + ' cifras';
            const unit = n % 10,
              tens = Math.floor(n / 10);
            const base = {
              topic,
              level,
              main: n,
              answer: n,
              hints: [
                'Fíjate en las unidades.',
                'Cuenta de uno en uno.',
                'Empieza por ' + (n - 2) + '.',
              ],
            };
            switch (k) {
              case 0:
                return {
                  ...base,
                  prompt:
                    turn % 2
                      ? '¿Cuál es el posterior?'
                      : '¿Cuál es el anterior?',
                  answer: n + (turn % 2 ? 1 : -1),
                  hints: [
                    turn % 2 ? 'Suma uno.' : 'Resta uno.',
                    'Prueba con la recta numérica.',
                    turn % 2 ? 'Avanza un paso.' : 'Retrocede un paso.',
                  ],
                };
              case 1: {
                const m = n + rand(-2, 2);
                return {
                  ...base,
                  prompt: 'Elige el signo',
                  main: n + ' □ ' + m,
                  options: ['<', '=', '>'],
                  answer: n === m ? '=' : n < m ? '<' : '>',
                  hints: [
                    'Compara de izquierda a derecha.',
                    'Detente en la primera cifra diferente.',
                    'La abertura mira al mayor.',
                  ],
                };
              }
              case 2:
                return {
                  ...order23([n - 1, n, n + 1, n + 2], String),
                  topic,
                  level,
                };
              case 3: {
                const a = Math.floor(n / 10) * 10;
                return {
                  ...base,
                  prompt: 'Sitúa el número en la recta',
                  control: `<div style="width:100%"><input class="track23" aria-label="Posición" id="answer23" type="range" min="${a}" max="${a + 10}" value="${a + 5}"><div class="row23 spread23"><span>${a}</span><b id="marker23">${a + 5}</b><span>${a + 10}</span></div></div>`,
                  setup: ($) =>
                    ($('#answer23').oninput = (e) =>
                      ($('#marker23').textContent = e.target.value)),
                  hints: [
                    'Cada salto vale uno.',
                    'Parte del extremo izquierdo.',
                    'Avanza ' + unit + ' pasos.',
                  ],
                };
              }
              case 4:
                return {
                  ...base,
                  main: '?',
                  prompt: `Soy mayor que ${n - 2} y menor que ${n + 2}. Termino en ${unit}. ¿Quién soy?`,
                  hints: [
                    'Hay tres candidatos.',
                    'Escribe los números intermedios.',
                    'Tengo ' + tens + ' decenas completas.',
                  ],
                };
              case 5:
                return {
                  ...base,
                  prompt: 'Completa con unidades',
                  main: n + ' = ' + (tens - 1) + ' D + □ U',
                  answer: unit + 10,
                  hints: [
                    'Una decena son diez unidades.',
                    'Cambia una decena por diez unidades.',
                    'Suma 10 + ' + unit + '.',
                  ],
                };
            }
          },
          'Número protagonista',
        );
        return;
      }
      root.innerHTML = `<div class="row23">${size()}<input aria-label="Número concreto" id="fixed23" inputmode="numeric" placeholder="Opcional" maxlength="6"><button id="roll23">Al azar</button></div><p id="warn23" role="status"></p><section class="sheet23"></section>`;
      const input = get('#fixed23'),
        sel = get('#sizeNum'),
        panel = get('section');
      function roll() {
        const a = 10 ** (sel.value - 1);
        input.value = rand(a, 10 * a - 1);
        render();
      }
      function read() {
        const n = Number(input.value);
        if (!/^[1-9]\d{1,5}$/.test(input.value)) {
          get('#warn23').textContent = 'Escribe un número entre 10 y 999 999.';
          return;
        }
        get('#warn23').textContent = '';
        sel.value = String(n).length;
        return n;
      }
      sel.onchange = roll;
      get('#roll23').onclick = roll;
      input.oninput = () => {
        if (!i) render();
        else if (input.value.length >= 2) read();
      };
      function render() {
        if (i) return;
        panel.replaceChildren();
        const n = read();
        if (!n) return;
        const parts = [...String(n)]
          .map((c, j) => +c * 10 ** (String(n).length - 1 - j))
          .filter(Boolean);
        const cards = [
          ['En letra', numberInWords(n)],
          ['Anterior', n - 1],
          ['Posterior', n + 1],
          ['10 más', n + 10],
          ['10 menos', n - 10],
          ['Paridad', n % 2 ? 'Impar' : 'Par'],
          ['A la decena', Math.round(n / 10) * 10],
          ['Descompón', parts.join(' + ')],
          [
            'En decenas y unidades',
            Math.floor(n / 10) + ' D + ' + (n % 10) + ' U',
          ],
        ];
        if (n >= 100)
          cards.push(
            ['100 menos', n - 100],
            ['A la centena', Math.round(n / 100) * 100],
            ['100 más', n + 100],
          );
        panel.innerHTML = `<div class="big23">${numberFormat(n)}</div><p>Toca cada tarjeta para descubrir la respuesta.</p><div class="tiles23">${cards.map(([t]) => `<button aria-expanded="false">${t}<b></b></button>`).join('')}</div><div class="row23"><button id="hide23">Ocultar todo</button><button id="all23">Mostrar todo</button></div>`;
        function reveal(b, j, on) {
          b.setAttribute('aria-expanded', on);
          b.lastElementChild.textContent = on ? cards[j][1] : '';
        }
        const buttons = panel.querySelectorAll('.tiles23 button');
        buttons.forEach(
          (b, j) =>
            (b.onclick = () => reveal(b, j, !b.lastElementChild.textContent)),
        );
        get('#hide23').onclick = () =>
          buttons.forEach((b, j) => reveal(b, j, false));
        get('#all23').onclick = () =>
          buttons.forEach((b, j) => reveal(b, j, true));
      }
      if (!i) {
        roll();
        return;
      }
      panel.innerHTML = `<h2>Elige tu recorrido</h2><div class="tiles23" style="text-align:left">${activityNames.map((t, j) => `<label><input type="checkbox" checked value="${j}"> ${t}</label>`).join('')}</div><p><label><input id="dict23" type="checkbox"> Dictado desde el inicio</label></p><h3>Número sol</h3><div class="row23">${select(
        'rays23',
        [3, 4, 6].map((n) => [n, n + ' rayos']),
        6,
      )}${select(
        'sign23',
        [
          ['+', 'Solo sumas'],
          ['+-', 'Sumas y restas'],
          ['+-*', 'También multiplicaciones'],
          ['+-*/', 'Todas las operaciones'],
        ],
        '+-*/',
      )}</div><button class="go23">Empezar</button>`;
      get('.go23').onclick = () => {
        if (!input.value) roll();
        const value = read(),
          route = Array.from(
            panel.querySelectorAll('.tiles23 input:checked'),
            (b) => +b.value,
          );
        if (!value) return;
        if (!route.length) {
          get('#warn23').textContent = 'Elige al menos una actividad.';
          return;
        }
        root.closest('dialog').close();
        start(+sel.value <= 3 ? 2 : +sel.value === 4 ? 3 : 4, {
          size: +sel.value,
          value,
          route,
          rays: +get('#rays23').value,
          signs: get('#sign23').value,
          dictation: get('#dict23').checked,
        });
      };
    },
  );
})();
