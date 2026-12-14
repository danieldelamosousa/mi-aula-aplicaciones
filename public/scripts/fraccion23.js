(() => {
  const { mount, select, quiz, rand } = Taller23;
  const decimal = (n) => n.toFixed(2).replace('.', ',');
  const strip = (a, b) =>
    `<div class="bar23">${Array.from({ length: b }, (_, i) => `<span class="${i < a ? 'paint23' : ''}"></span>`).join('')}</div>`;
  const topics = [
    'Partes iguales',
    'Numerador y denominador',
    'Escribe la fracción',
    'Equivalentes',
    'Recta numérica',
    'Compara decimales',
    'Fracción, decimal y %',
    'Más de una unidad',
    'Dinero y medidas',
  ];
  mount(
    document.querySelector('#welcomeScreen .section-label'),
    ['Muro de fracciones', 'Taller paso a paso'],
    (root, mode) => {
      const get = (s) => root.querySelector(s);
      if (!mode) {
        const ds = [1, 2, 3, 4, 5, 6, 8, 10, 12];
        let counts = ds.map(() => 0);
        root.innerHTML = `<h2>¿Qué tiras miden lo mismo?</h2><p>Toca las piezas para colorear o quitar. Todas las filas representan una unidad.</p><div class="row23"><button id="half23">Ejemplo · ½</button><button id="reset23">Vaciar</button><button id="test23" class="go23">Comparar</button></div><p class="note23" role="status"></p><div class="sheet23">${ds.map((d, i) => `<div style="display:grid;grid-template-columns:3em 1fr;align-items:center"><b>0/${d}</b><div class="bar23">${Array.from({ length: d }, (_, j) => `<button aria-label="Pieza ${j + 1} de ${d}" aria-pressed="false" data-row="${i}">${d <= 6 ? '1/' + d : ''}</button>`).join('')}</div></div>`).join('')}</div>`;
        const btns = root.querySelectorAll('[data-row]'),
          note = get('[role=status]');
        function draw() {
          note.textContent = '';
          root
            .querySelectorAll('.sheet23 b')
            .forEach((b, i) => (b.textContent = counts[i] + '/' + ds[i]));
        }
        function toggle(b, on) {
          b.setAttribute('aria-pressed', on);
          b.classList.toggle('paint23', on);
        }
        btns.forEach(
          (b) =>
            (b.onclick = () => {
              const on = b.getAttribute('aria-pressed') !== 'true';
              counts[b.dataset.row] += on ? 1 : -1;
              toggle(b, on);
              draw();
            }),
        );
        get('#reset23').onclick = () => {
          counts.fill(0);
          btns.forEach((b) => toggle(b, false));
          draw();
        };
        get('#half23').onclick = () => {
          get('#reset23').click();
          for (const d of [2, 4, 8])
            Array.from(
              root.querySelectorAll('[data-row="' + ds.indexOf(d) + '"]'),
            )
              .slice(0, d / 2)
              .forEach((b) => b.click());
          get('#test23').click();
        };
        get('#test23').onclick = () => {
          const rows = ds
            .map((d, i) => [counts[i], d])
            .filter(([a]) => a)
            .sort(([a, b], [c, d]) => a * d - c * b);
          note.textContent =
            rows.length < 2
              ? 'Colorea al menos dos filas.'
              : rows
                  .map(
                    ([a, b], i) =>
                      (i
                        ? rows[i - 1][0] * b === rows[i - 1][1] * a
                          ? ' = '
                          : ' < '
                        : '') +
                      a +
                      '/' +
                      b,
                  )
                  .join('');
        };
        return;
      }
      quiz(
        root,
        select(
          'fractionTopic',
          topics.map((t, i) => [i, t]),
          0,
        ),
        ($, turn) => {
          const k = +$('#fractionTopic').value,
            topic = topics[k],
            b = rand(2, 6),
            a = rand(1, b - 1);
          const q = {
            topic,
            html: strip(a, b),
            answer: a,
            hints: [
              'Cuenta todas las partes iguales.',
              'El denominador indica cuántas partes iguales tiene la unidad.',
              'El numerador indica cuántas se colorean.',
            ],
          };
          switch (k) {
            case 0: {
              const equal = rand(0, 1);
              return {
                ...q,
                prompt: '¿Se ha dividido en partes iguales?',
                html: `<div class="bar23"><span class="paint23" style="flex:${equal ? 1 : 2}"></span><span></span><span></span></div>`,
                options: ['SÍ', 'NO'],
                answer: equal ? 'SÍ' : 'NO',
                hints: [
                  'Mira el tamaño de las partes.',
                  'Compara la primera parte con la última.',
                  'Para hablar de tercios las tres partes deben medir lo mismo.',
                ],
              };
            }
            case 1:
              return {
                ...q,
                prompt:
                  turn % 2
                    ? '¿Cuál es el denominador?'
                    : '¿Cuál es el numerador?',
                answer: turn % 2 ? b : a,
                solution:
                  a + '/' + b + ' · ' + a + ' partes coloreadas de ' + b,
              };
            case 2:
            case 7: {
              const num = k === 7 ? a + b : a;
              return {
                ...q,
                prompt: 'Escribe la fracción coloreada',
                html: (k === 7 ? strip(b, b) : '') + q.html,
                answer: num + '/' + b,
                control: `<div><input id="num23" inputmode="numeric" aria-label="Numerador" placeholder="Arriba" maxlength="2"><hr><input id="den23" inputmode="numeric" aria-label="Denominador" placeholder="Abajo" maxlength="2"><input id="answer23" type="hidden"></div>`,
                setup: ($) => {
                  $('#num23').oninput = $('#den23').oninput = () =>
                    ($('#answer23').value =
                      $('#num23').value + '/' + $('#den23').value);
                },
                hints: [
                  'Cada barra completa es una unidad.',
                  'Abajo va el número de partes de una sola barra.',
                  'Arriba cuenta todas las piezas pintadas.',
                ],
                error: (v) =>
                  v === b + '/' + num
                    ? 'Has intercambiado las dos cifras.'
                    : 'Cuenta todas las piezas coloreadas y escribe abajo las partes de una sola barra.',
              };
            }
            case 3:
              return {
                ...q,
                prompt: 'Completa la equivalencia',
                main: a + '/' + b + ' = □/' + b * 2,
                html: q.html + strip(0, b * 2),
                answer: 2 * a,
                hints: [
                  'Los trozos de abajo son más pequeños.',
                  'Cada trozo de arriba equivale a dos de abajo.',
                  'Multiplica el numerador por dos.',
                ],
              };
            case 4: {
              const den = [2, 4, 5, 10][rand(0, 3)],
                num = rand(1, den - 1),
                value = (num * 100) / den;
              return {
                ...q,
                prompt: 'Coloca el punto en la recta',
                main: turn % 2 ? decimal(value / 100) : num + '/' + den,
                html: '',
                answer: value,
                solution: num + '/' + den + ' = ' + decimal(value / 100),
                control: `<div style="width:100%"><input class="track23" aria-label="Posición en centésimas" type="range" min="0" max="100" step="5" value="0" id="answer23"><div class="row23 spread23"><span>0</span><b id="marker23">0,00</b><span>1</span></div></div>`,
                setup: ($) =>
                  ($('#answer23').oninput = (e) =>
                    ($('#marker23').textContent = decimal(
                      e.target.value / 100,
                    ))),
                hints: [
                  'El extremo derecho vale 1.',
                  'Cada salto vale 0,05.',
                  'Divide 100 entre ' + den + ' y multiplica por ' + num + '.',
                ],
              };
            }
            case 5: {
              const x = rand(1, 9) * 10,
                y = rand(0, 3) ? rand(1, 99) : x;
              const row = (v) =>
                `<tr><td>0</td><td>${Math.floor(v / 10)}</td><td>${v % 10}</td></tr>`;
              return {
                ...q,
                prompt: 'Compara los dos números',
                main: decimal(x / 100).slice(0, -1) + ' □ ' + decimal(y / 100),
                html: `<details><summary>Tabla de posiciones</summary><table style="margin:auto"><tr><th>U</th><th>Décimas</th><th>Centésimas</th></tr>${row(x) + row(y)}</table></details>`,
                options: ['<', '=', '>'],
                answer: x === y ? '=' : x < y ? '<' : '>',
                hints: [
                  'Compara las décimas.',
                  'Añadir un cero al final de la parte decimal no cambia el valor.',
                  'Compara ' + x + ' y ' + y + ' centésimas.',
                ],
              };
            }
            case 6: {
              const den = [2, 4, 5, 10][rand(0, 3)],
                num = rand(1, den - 1),
                pct = (num * 100) / den;
              return {
                ...q,
                prompt: '¿Qué porcentaje representa?',
                main: num + '/' + den + ' = ' + decimal(pct / 100),
                html: strip(num, den),
                answer: pct,
                solution:
                  num +
                  '/' +
                  den +
                  ' = ' +
                  decimal(pct / 100) +
                  ' = ' +
                  pct +
                  ' %',
                hints: [
                  'Un entero es el 100 %.',
                  'Reparte 100 entre ' + den + ' partes.',
                  'Multiplica cada parte por ' + num + '.',
                ],
              };
            }
            case 8: {
              const x = rand(1, 8),
                y = rand(1, 9) * 10;
              return {
                ...q,
                prompt:
                  turn % 2
                    ? `Una cinta mide ${x} m y ${y} cm. ¿Cuántos centímetros son?`
                    : `Pagas ${x} euros y ${y} céntimos. ¿Cuántos céntimos son?`,
                html: '',
                answer: x * 100 + y,
                hints: [
                  'Cada unidad contiene 100 partes.',
                  'Multiplica ' + x + ' por 100.',
                  'Añade ' + y + ' al resultado.',
                ],
              };
            }
          }
        },
        'Fracciones',
      );
    },
  );
})();
