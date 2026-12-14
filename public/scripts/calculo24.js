(() => {
  const { mount, quiz, rand, shuffle } = Taller23;
  const id = (k) => document.getElementById(k);
  const style = document.createElement('style');
  style.textContent = `
.t23 .pad24{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:380px;margin:10px auto}
.t23 .pad24 button{font-size:1.22em;min-height:44px;padding:4px}
.t23 .pad24 button:last-child{background:#1255aa;color:white}
.t23 .steps24{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:6px;margin:.6em 0}
.t23 .steps24 b{background:#e2eefc;color:#163961;padding:.4em .65em;border-radius:12px;font-size:1.3em}
.t23 .steps24 b.current24{background:#1255aa;color:white}
.t23 .steps24 b.done24{background:#cdf6e8;color:#085544}
.t23 .pitch24{display:grid;gap:5px;margin:12px auto;width:min(100%,360px);padding:10px;background:#d7f6e8;border-radius:16px}
.t23 .pitch24 span{aspect-ratio:1;border-radius:50%;background:#167452;width:min(100%,22px);margin:auto}
.t23 .pitch24 span:nth-child(even){background:#214d8a}
.t23 .pitch24[hidden]{display:none}
.t23 .box24{display:inline-grid;grid-template-columns:1fr 1fr;font:800 clamp(24px,3vw,42px)/1.2 system-ui;font-variant-numeric:tabular-nums;margin:10px}
.t23 .box24 span{padding:5px 16px}
.t23 .box24 span:nth-child(2){border-left:3px solid;border-bottom:3px solid}
.t23 .box24 span:nth-child(4){color:#12654f}
.t23 .settings24{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;margin:8px auto}
.t23 .settings24 input{max-width:6em!important}
.t23 .setting24{display:flex;flex-direction:column;align-items:center;gap:4px}
.t23 .sheet23{color:#143755}
.t23 .sheet23 input{background:#fff;color:#143755}
.t23 .sheet23 button{letter-spacing:normal}
.t23 .sheet23 h2{font-size:clamp(20px,2.1vw,32px)}
.t23 .sheet23 .big23{font-size:clamp(27px,3.2vw,48px)}
@media(max-width:600px){.t23 .pad24{gap:4px;margin:6px auto}.t23 .sheet23{margin:5px auto}.t23 .steps24 b{font-size:1em}.t23 .settings24:has(#dividend24){display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:2px auto}.t23 .settings24:has(#dividend24) input{min-height:44px;padding:3px}.t23 .sheet23:has(.box24) .steps24{gap:3px;margin:0}.t23 .sheet23:has(.box24) .steps24 b{padding:4px;font-size:12px}.t23 .box24{margin:4px}.t23 .sheet23:has(.box24) .row23{margin:4px auto}.t23 .sheet23:has(.box24) summary{font-size:14px}.t23 .sheet23 h2{font-size:18px}}
`;
  document.head.append(style);
  const select = (key, label, items) =>
    `<select id="${key}" aria-label="${label}">${items.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select>`;
  function keypad($) {
    const input = $('#answer23');
    input.inputMode = 'none';
    input.maxLength = 6;
    const grid = document.createElement('div');
    grid.className = 'pad24';
    const check = $('#check23');
    input.onfocus = () => input.select();
    check.parentNode.after(grid);
    for (const key of ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0']) {
      const btn = document.createElement('button');
      btn.textContent = key;
      if (key === '⌫') btn.setAttribute('aria-label', 'Borrar cifra');
      btn.onclick = () => {
        input.value =
          key === '⌫'
            ? input.value.slice(0, -1)
            : (input.value + key).slice(0, 6);
      };
      grid.append(btn);
    }
    check.textContent = '✓';
    check.setAttribute('aria-label', 'Comprobar');
    grid.append(check);
  }
  const choose = (arr) => arr[rand(0, arr.length - 1)];
  if (id('setupCalmBtn')) {
    mount(
      document.querySelector('#welcomeScreen .section-label'),
      ['Cadenas de cálculo', 'Estrategias'],
      (root, mode) => {
        const topics = mode
          ? ['Compensar', 'Casi dobles', 'Pasar por la decena']
          : ['2 pasos', '3 pasos', '4 pasos'];
        quiz(
          root,
          select('kind24', 'Actividad', topics) +
            select('level24', 'Dificultad', [
              'Hasta 20',
              'Hasta 100',
              'Hasta 1.000',
            ]),
          ($) => {
            const k = +$('#kind24').value,
              max = [20, 100, 1000][+$('#level24').value],
              topic = topics[k];
            const base = { topic, level: 'Hasta ' + max, setup: keypad };
            if (!mode) {
              let n = rand(2, max - 2),
                start = n;
              const terms = [],
                steps = [];
              for (let j = 0; j < k + 2; j++) {
                const possible = [];
                if (n < max)
                  possible.push([
                    '+',
                    rand(1, Math.min(max - n, Math.ceil(max / 4))),
                  ]);
                if (n > 0)
                  possible.push([
                    '−',
                    rand(1, Math.min(n, Math.ceil(max / 4))),
                  ]);
                if (n > 0 && n <= max / 2) possible.push(['×', 2]);
                if (n > 0 && n % 2 === 0) possible.push(['÷', 2]);
                const [op, v] = choose(possible);
                const before = n;
                n =
                  op === '+'
                    ? n + v
                    : op === '−'
                      ? n - v
                      : op === '×'
                        ? n * 2
                        : n / 2;
                terms.push(op + ' ' + v);
                steps.push(before + ' ' + op + ' ' + v + ' = ' + n);
              }
              return {
                ...base,
                prompt: 'Empieza en ' + start + ' y sigue las flechas',
                html: `<div class="steps24"><b>${start}</b>${terms.map((t) => ' → <b>' + t + '</b>').join('')}</div>`,
                answer: n,
                solution: steps.join(' · '),
                hints: [
                  'Haz solo un paso cada vez.',
                  steps[0],
                  steps.slice(0, -1).join(' · '),
                ],
                record: terms.join(' → '),
              };
            }
            if (k === 0) {
              const b = choose(
                  max === 20
                    ? [9]
                    : max === 100
                      ? [9, 19, 29]
                      : [9, 19, 99, 199],
                ),
                a = rand(1, max - b - 1);
              return {
                ...base,
                prompt: 'Redondea y compensa',
                main: a + ' + ' + b,
                answer: a + b,
                hints: [
                  'Suma una unidad más y después quítala.',
                  b + ' = ' + (b + 1) + ' − 1',
                  'Calcula ' + (a + b + 1) + ' − 1.',
                ],
                solution: a + ' + ' + (b + 1) + ' − 1 = ' + (a + b),
              };
            }
            if (k === 1) {
              const a = rand(2, max / 2 - 1);
              return {
                ...base,
                prompt: 'Piensa en el doble',
                main: a + ' + ' + (a + 1),
                answer: 2 * a + 1,
                hints: [
                  '¿Qué números se parecen?',
                  'Calcula el doble de ' + a + '.',
                  'Añade 1 a ' + 2 * a + '.',
                ],
                solution: a + ' × 2 + 1 = ' + (2 * a + 1),
              };
            }
            const a = rand(0, max / 10 - 2) * 10 + rand(2, 9),
              gap = 10 - (a % 10),
              b = rand(gap + 1, 9);
            return {
              ...base,
              prompt: 'Completa la siguiente decena',
              main: a + ' + ' + b,
              answer: a + b,
              hints: [
                '¿Cuánto falta para la siguiente decena?',
                'Usa ' + gap + ' de las ' + b + ' unidades.',
                'A ' + (a + gap) + ' añade ' + (b - gap) + '.',
              ],
              solution: a + ' + ' + gap + ' + ' + (b - gap) + ' = ' + (a + b),
            };
          },
          'Cálculo mental',
        );
      },
    );
  }
  if (id('duel-open')) {
    mount(id('shot-settings'), ['Entrenamiento sin opciones'], (root) => {
      let deck = [],
        last = '';
      const topics = [
        'Producto',
        'Factor oculto',
        'División inversa',
        'Mezcla',
      ];
      quiz(
        root,
        select('kind24', 'Tipo de tiro', topics) +
          select('table24', 'Tabla', [
            'Todas las tablas',
            ...Array.from({ length: 10 }, (_, i) => 'Tabla del ' + (i + 1)),
          ]),
        ($, turn) => {
          const table = +$('#table24').value,
            k = +$('#kind24').value,
            kind = k === 3 ? turn % 3 : k;
          if (!deck.length || last !== table || turn === 0) {
            deck = shuffle(
              Array.from({ length: table ? 10 : 100 }, (_, i) => [
                table || Math.floor(i / 10) + 1,
                (i % 10) + 1,
              ]),
            );
            last = table;
          }
          const [a, b] = deck.pop(),
            product = a * b;
          const main = [
            a + ' × ' + b + ' = □',
            a + ' × □ = ' + product,
            product + ' ÷ ' + a + ' = □',
          ][kind];
          const answer = kind === 0 ? product : b;
          return {
            topic: topics[kind],
            level: 'Tabla del ' + a,
            main,
            prompt: kind
              ? 'Encuentra el número que falta'
              : 'Escribe el resultado',
            answer,
            html: `<details><summary>Ver grupos de ${a}</summary><div class="pitch24" style="grid-template-columns:repeat(${a},1fr)">${'<span></span>'.repeat(product)}</div></details>`,
            setup: ($) => {
              keypad($);
              $('#work23 details').ontoggle = (e) => {
                if (e.target.open && !$('#hint23').disabled)
                  $('#hint23').click();
              };
            },
            hints: kind
              ? [
                  'Piensa cuántos grupos de ' + a + ' necesitas.',
                  'Cuenta de ' + a + ' en ' + a + ' hasta ' + product + '.',
                  a +
                    ' × ' +
                    (b - 1) +
                    ' = ' +
                    (product - a) +
                    '. Falta un grupo.',
                ]
              : [
                  'Suma ' + a + ' un total de ' + b + ' veces.',
                  'Usa la multiplicación anterior.',
                  a +
                    ' × ' +
                    (b - 1) +
                    ' = ' +
                    (product - a) +
                    '. Suma ' +
                    a +
                    '.',
                ],
            solution:
              a +
              ' × ' +
              b +
              ' = ' +
              product +
              ' · ' +
              product +
              ' ÷ ' +
              a +
              ' = ' +
              b,
          };
        },
        'Entrenamiento de tablas',
      );
    });
  }

  if (id('settingsDialog') && window.CalculatorCore) {
    mount(
      document.querySelector('.workspace'),
      ['Crear reto para la clase'],
      (root) => {
        const $ = (s) => root.querySelector(s);
        root.innerHTML = `<h2>¿A qué número llegamos?</h2><p>Elige el objetivo y las teclas que no se podrán usar. Comprobaremos que haya una solución antes de empezar.</p>
<div class="settings24"><label class="setting24">Objetivo<input id="goal24" inputmode="numeric" maxlength="3" value="42"></label>
<label class="setting24">Operaciones${select('ops24', 'Operaciones', ['Todas', 'Sumas y restas', 'Solo sumas', 'Solo restas', 'Solo multiplicaciones'])}</label>
<label class="setting24">Límite${select('limit24', 'Límite', ['1 operación', '2 operaciones', '3 operaciones', '4 operaciones'])}</label></div>
<div class="sheet23"><h3>Teclas bloqueadas</h3><div class="row23">${Array.from({ length: 10 }, (_, i) => `<button aria-pressed="${i === 4 || i === 2}" data-block="${i}">${i}</button>`).join('')}</div>
<details><summary>Proponer una solución para las pistas</summary><p>Opcional. Puedes usar +, − y ×. Por ejemplo, 6 × 7.</p><input aria-label="Solución de ejemplo" id="path24" maxlength="24" autocomplete="off"></details></div>
<p class="note23" role="status"></p><button class="go23">Jugar este reto</button>`;
        const report = (t) => ($('[role=status]').textContent = t);
        root
          .querySelectorAll('[data-block]')
          .forEach(
            (b) =>
              (b.onclick = () =>
                b.setAttribute(
                  'aria-pressed',
                  b.getAttribute('aria-pressed') !== 'true',
                )),
          );
        $('.go23').onclick = () => {
          const target = +$('#goal24').value;
          if (!/^[1-9]\d{1,2}$/.test($('#goal24').value))
            return report('Escribe un objetivo de 10 a 999.');
          const blocked = Array.from(
            root.querySelectorAll('[data-block][aria-pressed=true]'),
            (b) => b.dataset.block,
          );
          if (!blocked.length) return report('Bloquea al menos una tecla.');
          const operations = ['all', 'both', 'plus', 'minus', 'multiply'][
              +$('#ops24').value
            ],
            maxOps = +$('#limit24').value + 1;
          const level = target < 100 ? 'two' : 'three';
          const task = { target, blocked, operations, maxOps, level };
          const core = window.CalculatorCore;
          let solution = $('#path24')
            .value.replace(/\s/g, '')
            .replace(/[xX×]/g, '*')
            .replace(/−/g, '-');
          if (solution) {
            const result = core.validate(solution, task);
            if (!result.ok || /(^|[+*-])0\d/.test(solution))
              return report(
                'Revisa el camino propuesto. ' +
                  (result.ok ? 'Evita ceros iniciales.' : result.message),
              );
          } else {
            const allowed = (n) =>
              Number.isInteger(n) &&
              n > 0 &&
              n <= core.levels[level].max &&
              ![...String(n)].some((x) => blocked.includes(x));
            function path(goal) {
              for (const op of ['*', '+', '-'].filter((s) =>
                core.operations[operations].includes(s),
              )) {
                for (let a = 1; a <= core.levels[level].max; a++) {
                  const b =
                    op === '*' ? goal / a : op === '+' ? goal - a : a - goal;
                  if (allowed(a) && allowed(b)) return a + op + b;
                }
              }
            }
            solution = path(target);
            if (!solution && maxOps > 1) {
              for (let i = 1; i <= core.levels[level].max && !solution; i++) {
                if (!allowed(i)) continue;
                for (const sign of core.operations[operations]) {
                  const before =
                    sign === '+'
                      ? target - i
                      : sign === '-'
                        ? target + i
                        : target / i;
                  if (before <= 0 || !Number.isInteger(before)) continue;
                  const first = path(before);
                  if (first && core.validate(first + sign + i, task).ok) {
                    solution = first + sign + i;
                    break;
                  }
                }
              }
            }
            if (!solution)
              return report(
                'No encontré un camino corto. Desbloquea alguna cifra o propón una solución dentro del límite elegido.',
              );
          }
          if (!core.validate(solution, task).ok)
            return report('Revisa el objetivo y las teclas bloqueadas.');
          root.closest('dialog').close();
          document.dispatchEvent(
            new CustomEvent('reto24', {
              detail: { ...task, solution, custom: true },
            }),
          );
        };
      },
    );
  }
  if (id('openCustomBtn')) {
    mount(
      document.querySelector('#welcomeScreen .section-label'),
      ['División guiada'],
      (root) => {
        const $ = (s) => root.querySelector(s);
        root.innerHTML = `<div class="settings24"><label class="setting24">Dividendo<input id="dividend24" inputmode="numeric" maxlength="5" value="816"></label><label class="setting24">Divisor<input id="divisor24" inputmode="numeric" maxlength="2" value="4"></label><button class="go23" id="start24">Empezar</button><button id="random24">Al azar</button></div><p role="status" id="warning24" class="note23"></p><section class="sheet23"></section>`;
        const panel = $('.sheet23');
        const key = 'División guiada';
        function start() {
          const x = $('#dividend24').value.trim(),
            y = $('#divisor24').value.trim(),
            a = Number(x),
            d = Number(y);
          if (!/^[1-9]\d{0,4}$/.test(x) || !/^[1-9]\d?$/.test(y) || d < 2) {
            panel.replaceChildren();
            $('#warning24').textContent =
              'Usa un dividendo entre 1 y 99 999 y un divisor entre 2 y 99.';
            return;
          }
          $('#warning24').textContent = '';
          let end = 1;
          while (end < x.length && Number(x.slice(0, end)) < d) end++;
          let part = Number(x.slice(0, end)),
            quotient = '',
            stage = 0,
            history = [],
            usedHelp = false;
          window.Aula?.activate?.(key);
          function render() {
            const q = Math.floor(part / d),
              product = q * d,
              r = part - product;
            const questions = [
              [
                'Divide',
                `¿Cuántas veces cabe ${d} en ${part}?`,
                q,
                `Busca el mayor múltiplo de ${d} que no pase de ${part}. Si no cabe, escribe 0.`,
              ],
              [
                'Multiplica',
                `¿Cuánto es ${q} × ${d}?`,
                product,
                'Multiplica la última cifra del cociente por el divisor.',
              ],
              [
                'Resta',
                `¿Cuánto queda de ${part} al quitar ${product}?`,
                r,
                'El resto debe ser menor que ' + d + '.',
              ],
              [
                'Baja',
                `Quedan ${r}. Baja el ${x[end]} a su derecha. ¿Qué número formas?`,
                r * 10 + Number(x[end]),
                'Multiplica el resto por 10 y suma la cifra que bajas.',
              ],
              [
                'Comprueba',
                `${quotient} × ${d} + ${r} = □`,
                a,
                'Multiplica el cociente por el divisor y suma el resto.',
              ],
            ];
            const [name, text, answer, hint] = questions[stage];
            const context = x + ' ÷ ' + d + ' · ' + name;
            window.Aula?.begin?.(
              key,
              context + ' · ' + text,
              d > 9 ? 'Dos cifras' : 'Una cifra',
            );
            panel.innerHTML = `<div class="steps24">${questions.map(([label], i) => `<b class="${i === stage ? 'current24' : ''}">${label}</b>`).join('')}</div>
<div class="box24"><span>${x.slice(0, end)}<span style="padding:0;color:#8495ad">${x.slice(end)}</span></span><span>${d}</span><span>${stage >= 2 ? part + ' − ' + product : part}</span><span>${quotient || '□'}</span></div>
<h2 data-aula-read>${text}</h2><div class="row23"><input inputmode="numeric" id="answer23" aria-label="Resultado"><button id="check23">Comprobar</button></div>
<p class="note23" role="status"></p><div class="row23"><button id="hint24">Pista</button><button id="see24">Ver paso</button></div><details><summary>Pasos anteriores (${history.length})</summary>${history.map((t) => '<p>' + t + '</p>').join('')}</details>`;
            keypad($);
            const note = panel.querySelector('[role=status]'),
              input = $('#answer23');
            $('#hint24').onclick = () => {
              usedHelp = true;
              window.Aula?.hint?.(key);
              note.textContent = hint;
            };
            $('#see24').onclick = () => {
              usedHelp = true;
              window.Aula?.reveal?.(key);
              note.textContent =
                name + ' · ' + answer + '. Escríbelo para continuar.';
            };
            input.onkeydown = (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                $('#check23').click();
              }
            };
            $('#check23').onclick = () => {
              if (!/^\d+$/.test(input.value)) {
                note.textContent = 'Escribe una respuesta.';
                return;
              }
              const ok = +input.value === answer;
              window.Aula?.attempt?.(key, ok, input.value);
              if (!ok) {
                note.textContent =
                  stage === 0
                    ? +input.value > q
                      ? 'Te pasas. Prueba con una cifra menor.'
                      : 'Todavía cabe otra vez. Prueba con una cifra mayor.'
                    : hint;
                input.value = '';
                return;
              }
              history.push(text + ' → ' + answer);
              if (stage === 0) quotient += String(q);
              if (stage === 4) {
                panel.innerHTML = `<h2>¡División comprobada!</h2><div class="big23">${a} ÷ ${d}</div><h3>Cociente ${quotient} · Resto ${r}</h3><p class="note23 ok23">${quotient} × ${d} + ${r} = ${a}</p><p>${r ? 'División entera' : 'División exacta'}${usedHelp ? ' · Con apoyo' : ''}</p><button class="go23" id="repeat24">Repetir</button><details><summary>Ver los pasos</summary>${history.map((t) => '<p>' + t + '</p>').join('')}</details>`;
                $('#repeat24').onclick = start;
                return;
              }
              if (stage === 3) {
                part = answer;
                end++;
                stage = 0;
              } else if (stage === 2 && end === x.length) stage = 4;
              else stage++;
              render();
            };
          }
          render();
        }
        $('#start24').onclick = start;
        $('#random24').onclick = () => {
          $('#dividend24').value = rand(100, 9999);
          $('#divisor24').value = rand(2, 9);
          start();
        };
        for (const el of root.querySelectorAll('.settings24 input'))
          el.oninput = () => {
            panel.replaceChildren();
            $('#warning24').textContent =
              'Pulsa Empezar para resolver la nueva división.';
          };
        start();
      },
    );
  }
})();
