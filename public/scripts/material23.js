(() => {
  const { mount, select } = Taller23;
  const css = document.createElement('style');
  css.textContent = `.t23 .rack23{display:grid;grid-template-columns:repeat(var(--places),minmax(0,1fr));gap:4px}.t23 .rod23{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-height:88px;padding:5px 0;background:linear-gradient(90deg,transparent 48%,#688299 48% 52%,transparent 52%),#edf3fc;border-radius:10px}.t23 .rod23 i{background:var(--ink);height:10px;width:75%;border-radius:8px;margin:1px}.t23 .pile23{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:3px;min-height:45px;padding:5px 0}.t23 .pile23 i{background:var(--ink);width:5px;height:5px}.t23 .pile23 i[data-p="1"]{width:5px;height:30px;background:repeating-linear-gradient(var(--ink) 0 2px,#fff 2px 3px)}.t23 .pile23 i[data-p="2"]{width:30px;height:30px;background:repeating-linear-gradient(90deg,transparent 0 2px,#fff 2px 3px),repeating-linear-gradient(var(--ink) 0 2px,#fff 2px 3px)}.t23 .pile23 i[data-p="3"],.t23 .pile23 i[data-p="4"],.t23 .pile23 i[data-p="5"]{width:15px;height:15px;box-shadow:3px -3px #294467}.t23 .rack23 button{padding:0;width:46%;min-width:0}.t23 .rack23 b{display:block;color:var(--ink)}.t23 .bundle23{border:1px solid #cad9e8;border-radius:12px;padding:5px 1px}.t23 .rack23 section{cursor:grab}.t23 .train23{display:flex;flex-wrap:wrap;gap:3px;align-items:center;min-height:34px}.t23 .train23 button{border:1px solid #28465c;color:#122539;min-height:32px;padding:0;border-radius:4px}@media(max-width:540px){.t23 .rack23{font-size:14px}.t23 .rack23[style*="--places:6"] button,.t23 .rack23[style*="--places:5"] button{width:100%;margin-top:3px}}`;
  document.head.append(css);
  mount(
    document.getElementById('materials'),
    ['Exploro', 'Explicamos en PDI', 'Regletas libres'],
    (root, mode) => {
      const $ = (s) => root.querySelector(s);
      if (mode === 1)
        root.closest('dialog').querySelector('.top23 button').click();
      if (mode === 2) {
        const colors = [
          '#fff',
          '#ff8a86',
          '#a0e37e',
          '#df9df8',
          '#ffe06f',
          '#76d4b8',
          '#b6bdcc',
          '#dca985',
          '#8ac3ff',
          '#ffb76a',
        ];
        let rows = [[]],
          active = 0,
          hidden = false;
        root.innerHTML = `<h2>Trenes y repartos</h2><p>Elige una fila y añade regletas. Toca una pieza para retirarla.</p><div class="row23">${colors.map((c, i) => `<button style="background:${c}" data-len="${i + 1}">${i + 1}</button>`).join('')}</div><div class="row23"><button id="plus23">+ Fila</button><button id="copy23">Repetir fila</button><button id="split23">Repartir unidades</button><button id="hide23">Mostrar u ocultar total</button><button id="empty23">Vaciar</button></div><div class="sheet23"></div>`;
        function paint() {
          const total = rows.flat().reduce((s, v) => s + v, 0);
          const scale =
            100 /
            Math.max(10, ...rows.map((row) => row.reduce((s, v) => s + v, 0)));
          $('.sheet23').innerHTML =
            rows
              .map(
                (row, j) =>
                  `<button data-row="${j}" aria-pressed="${active === j}">Fila ${j + 1} ${hidden ? '' : ' · ' + row.reduce((a, b) => a + b, 0)}</button><div class="train23">${row.map((v, k) => `<button data-remove="${j},${k}" style="width:${v * scale * 0.9}%;background:${colors[v - 1]}" aria-label="Quitar regleta de ${v}">${v}</button>`).join('')}</div>`,
              )
              .join('') +
            `<h3>${hidden ? '' : 'Total · ' + total}</h3><p role="status"></p>`;
          root.querySelectorAll('[data-row]').forEach(
            (b) =>
              (b.onclick = () => {
                active = +b.dataset.row;
                paint();
              }),
          );
          root.querySelectorAll('[data-remove]').forEach(
            (b) =>
              (b.onclick = () => {
                const [j, k] = b.dataset.remove.split(',');
                rows[j].splice(k, 1);
                paint();
              }),
          );
          $('#split23').onclick = () => {
            if (total > 100)
              return ($('[role=status]').textContent =
                'Prueba un reparto de hasta 100 unidades.');
            const rest = total % rows.length;
            rows = rows.map(() =>
              Array(Math.floor(total / rows.length)).fill(1),
            );
            if (rest) rows.push(Array(rest).fill(1));
            paint();
            $('[role=status]').textContent = rest
              ? 'La última fila es el resto · ' + rest
              : 'Reparto exacto';
          };
        }
        root.querySelectorAll('[data-len]').forEach(
          (b) =>
            (b.onclick = () => {
              rows[active].push(+b.dataset.len);
              paint();
            }),
        );
        for (const id of ['plus', 'copy'])
          $('#' + id + '23').onclick = () => {
            rows.push(id === 'copy' ? rows[active].slice() : []);
            active = rows.length - 1;
            paint();
          };
        $('#empty23').onclick = () => {
          rows = [[]];
          active = 0;
          paint();
        };
        $('#hide23').onclick = () => {
          hidden = !hidden;
          paint();
        };
        paint();
        return;
      }
      const labels = ['U', 'D', 'C', 'UM', 'DM', 'CM'],
        colors = [
          '#175bbb',
          '#bb3843',
          '#137450',
          '#703daa',
          '#9b5817',
          '#00767c',
        ];
      root.innerHTML = `<div class="row23"><input id="base23" inputmode="numeric" aria-label="Número inicial" maxlength="6" value="342">${select(
        'cols23',
        [2, 3, 4, 5, 6].map((k) => [k, k + ' columnas']),
        3,
      )}<button id="load23" class="go23">Colocar</button></div><div class="row23">${select(
        'view23',
        [
          [0, 'Ábaco y bloques'],
          [1, 'Ábaco'],
          [2, 'Bloques'],
        ],
        0,
      )}<label><input id="auto23" type="checkbox"> Canje automático</label><button id="mask23">Ocultar valor</button><button id="undo23">Deshacer</button></div><div class="sheet23"></div><p role="status" class="note23"></p><details><summary>Resolver paso a paso</summary><p>Coloca el primer número. Elige la operación y modifica las piezas hasta llegar al resultado.</p><div class="row23">${select(
        'op23',
        [
          ['-', 'Restar'],
          ['+', 'Sumar'],
        ],
        '-',
      )}<input id="operand23" aria-label="Segundo número" inputmode="numeric" value="168" maxlength="6"><button id="verify23">Comprobar</button></div><p id="result23" role="status"></p></details>`;
      let state = [],
        undo = [],
        hide = false,
        source,
        initial;
      const total = () => state.reduce((v, n, i) => v + n * 10 ** i, 0);
      const digits = (n) =>
        Array.from(
          { length: state.length },
          (_, i) => Math.floor(n / 10 ** i) % 10,
        );
      const note = (t) => ($('[role=status]').textContent = t);
      function change(i, j) {
        if (Math.abs(i - j) !== 1) return note('Usa una columna vecina.');
        const count = i < j ? 10 : 1;
        if (state[i] < count)
          return note(
            'Necesitas ' + count + ' ' + labels[i] + ' para este canje.',
          );
        undo.push(state.slice());
        state[i] -= count;
        state[j] += count === 1 ? 10 : 1;
        draw(
          count +
            ' ' +
            labels[i] +
            ' = ' +
            (count === 1 ? 10 : 1) +
            ' ' +
            labels[j] +
            ' · Se conserva el valor.',
        );
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
          $('[data-col="' + j + '"]').animate(
            [{ background: '#ffda66' }, { background: 'white' }],
            650,
          );
      }
      function update(i, d) {
        const v = total() + d * 10 ** i;
        if (v < 0 || v >= 10 ** state.length)
          return note(
            'El resultado queda fuera del tablero. Revisa las columnas.',
          );
        const auto = $('#auto23').checked;
        if (!auto && state[i] + d < 0)
          return note('Desagrupa una pieza de la izquierda antes de quitar.');
        undo.push(state.slice());
        if (auto) state = digits(v);
        else state[i] += d;
        draw(
          (d > 0 ? 'Añades ' : 'Quitas ') +
            '1 ' +
            labels[i] +
            (!auto && state[i] >= 10 ? ' · Ya puedes agrupar.' : ''),
        );
      }
      function draw(msg = '') {
        note(msg);
        $('#result23').textContent = '';
        const view = +$('#view23').value;
        const tile = (n, i) =>
          `<section draggable="true" data-col="${i}" class="bundle23" style="--ink:${colors[i]}"><b>${labels[i]}</b>${view !== 2 ? `<div class="rod23">${'<i></i>'.repeat(Math.min(n, 20))}</div>` : ''}${view !== 1 ? `<div class="pile23">${`<i data-p="${i}"></i>`.repeat(Math.min(n, 20))}</div>` : ''}<b>${n > 20 ? '20 + ' + (n - 20) : n}</b><button aria-label="Quitar ${labels[i]}" data-sub="${i}">−</button> <button aria-label="Añadir ${labels[i]}" data-add="${i}">+</button></section>`;
        $('.sheet23').innerHTML =
          `<div class="rack23" style="--places:${state.length}">${state.map(tile).reverse().join('')}</div>${
            hide
              ? ''
              : `<h2>${state
                  .map((n, i) => n * 10 ** i)
                  .reverse()
                  .join(' + ')} = ${total()}</h2>`
          }<div class="row23">${state
            .slice(1)
            .map(
              (_, i) =>
                `<button data-up="${i}">10 ${labels[i]} → 1 ${labels[i + 1]}</button><button data-down="${i}">1 ${labels[i + 1]} → 10 ${labels[i]}</button>`,
            )
            .join('')}</div>`;
        root.querySelectorAll('[data-col]').forEach((el) => {
          const i = +el.dataset.col;
          el.ondragstart = (e) => {
            source = i;
            e.dataTransfer.setData('text/plain', String(i));
          };
          el.ondragover = (e) => e.preventDefault();
          el.ondrop = (e) => {
            e.preventDefault();
            change(source, i);
          };
          el.querySelector('[data-add]').onclick = () => update(i, 1);
          el.querySelector('[data-sub]').onclick = () => update(i, -1);
        });
        root
          .querySelectorAll('[data-up]')
          .forEach(
            (b) => (b.onclick = () => change(+b.dataset.up, +b.dataset.up + 1)),
          );
        root
          .querySelectorAll('[data-down]')
          .forEach(
            (b) =>
              (b.onclick = () => change(+b.dataset.down + 1, +b.dataset.down)),
          );
        $('#undo23').disabled = !undo.length;
      }
      $('#load23').onclick = () => {
        const val = $('#base23').value;
        if (!/^\d{1,6}$/.test(val))
          return note('Introduce de una a seis cifras.');
        initial = +val;
        undo = [];
        state = Array(Math.max(+$('#cols23').value, val.length));
        $('#cols23').value = state.length;
        state = digits(initial);
        draw();
      };
      $('#mask23').onclick = (e) => {
        hide = !hide;
        e.target.textContent = hide ? 'Mostrar valor' : 'Ocultar valor';
        draw();
      };
      $('#undo23').onclick = () => {
        state = undo.pop();
        draw();
      };
      $('#view23').onchange = () => draw();
      $('#verify23').onclick = () => {
        const val = $('#operand23').value,
          sign = $('#op23').value;
        const answer = initial + (sign === '+' ? 1 : -1) * Number(val);
        $('#result23').textContent =
          !/^\d+$/.test(val) || answer < 0 || answer >= 10 ** state.length
            ? 'Revisa el segundo número o amplía el tablero.'
            : answer === total()
              ? '¡Correcto! ' +
                initial +
                ' ' +
                sign +
                ' ' +
                val +
                ' = ' +
                answer
              : 'Aún falta ajustar las piezas. Revisa las unidades y luego las decenas.';
      };
      $('#op23').onchange = $('#operand23').oninput = () =>
        ($('#result23').textContent = '');
      $('#load23').click();
    },
  );
})();
