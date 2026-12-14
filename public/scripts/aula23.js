// Herramientas de numeración compartidas por los cuatro talleres.
window.Taller23 = (() => {
  const style = document.createElement('style');
  style.textContent = `
.t23 [data-letter]{min-width:44px}.t23 [data-tile]{cursor:grab}
.t23{--navy:#143755;--blue:#135bb2;--mint:#ddf6ee;font:600 clamp(16px,1.4vw,21px)/1.4 system-ui;color:var(--navy);box-sizing:border-box;text-align:center;max-width:100%;overflow-wrap:anywhere}
dialog.t23{width:min(1060px,98vw);max-height:96dvh;padding:clamp(10px,2vw,24px);background:#f6fafc;border:none;border-radius:22px;overscroll-behavior:contain}
dialog.t23::backdrop{background:#071d39c9}
.t23 *{box-sizing:border-box;min-width:0}
.t23 [hidden]{display:none!important}
.t23 :is(h2,h3,p){margin:.48em auto;line-height:1.24;color:inherit}
.t23 h2{font-size:clamp(23px,2.4vw,36px)}
.t23 :is(button,input,select,summary){font:inherit;min-height:44px;background:white;color:var(--navy);border:1.5px solid #aac3da;border-radius:12px;padding:.44em .72em;max-width:100%;height:auto;width:auto;cursor:pointer;touch-action:manipulation;box-shadow:none}
.t23 input:not([type=checkbox],[type=range]){text-align:center;width:9em;font-size:1.2em}
.t23 input[type=checkbox]{vertical-align:middle;width:21px;min-height:21px;accent-color:var(--blue)}
.t23 button:hover,.t23 button:focus-visible{outline:2px solid #519be4;outline-offset:1px}
.t23 button:is(.go23,[aria-pressed=true]){color:white;background:var(--blue);border-color:var(--blue)}
.t23 button:disabled{opacity:.65;cursor:default}
.t23 .row23{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:.45em auto}
.t23 .sheet23{background:white;border:1px solid #d6e4ee;border-radius:18px;padding:clamp(8px,1.3vw,18px);margin:10px auto}
.t23 .big23{font-size:clamp(28px,4vw,62px);font-weight:850;font-variant-numeric:tabular-nums;letter-spacing:.02em;line-height:1.2;margin:.25em 0}
.t23 .note23{background:#fff0d6;color:#783c09;padding:.6em;border-radius:12px}
.t23 .note23:empty{display:none}
.t23 .note23.ok23{background:var(--mint);color:#075743}
.t23 .tiles23{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:8px}
.t23 .tiles23 button{padding:1em}
.t23 .tiles23 b{display:block;color:#12654f;font-size:1.2em}
.t23 .tiles23 b:empty{display:none}
.t23 .bar23{display:flex;gap:2px;width:100%;margin:5px auto;align-items:stretch}
.t23 .bar23 button,.t23 .bar23 span{padding:0;flex:1;display:grid;place-items:center;min-height:40px;border:1px solid #89a9c5;border-radius:5px;background:#eef5fb;color:#113e68;font-size:.92em}
.t23 .bar23 .paint23{background:#85e1cb;border-color:#228975;color:#063e39}
.t23.pdi23{width:98vw;max-width:98vw;font-size:clamp(18px,1.8vw,32px)}
.t23 .top23{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px}
.t23 .top23 button{font-size:.88em}
.t23 .top23 strong{flex:1;text-align:left}
.t23 .track23{width:100%;accent-color:var(--blue);padding:0}
.t23 .row23.spread23{justify-content:space-between}
@media(max-width:540px){.t23 .row23{gap:5px}.t23 .bar23 button{font-size:13px}.t23 .top23 strong{font-size:14px}.t23 .tiles23{grid-template-columns:1fr 1fr}.t23 .tiles23 button{padding:.55em;font-size:15px}}
`;
  document.head.append(style);
  const names = {
    kind23: 'Actividad',
    limit23: 'Límite',
    round23: 'Longitud de la ronda',
    topic23: 'Actividad',
    sizeNum: 'Cifras',
    fractionTopic: 'Actividad',
    cols23: 'Columnas',
    view23: 'Material',
    op23: 'Operación',
    sign23: 'Operaciones',
    rays23: 'Rayos',
  };
  const select = (id, items, chosen) =>
    `<select id="${id}" aria-label="${names[id] || 'Elige una opción'}">${items.map(([v, t]) => `<option value="${v}" ${chosen == v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  function mount(before, buttons, render) {
    const nav = document.createElement('div');
    nav.className = 't23';
    nav.innerHTML = `<div class="row23">${buttons.map((t) => `<button class="go23">${t}</button>`).join('')}</div>`;
    before.before(nav);
    const d = document.createElement('dialog');
    d.className = 't23';
    document.body.append(d);
    Array.from(nav.querySelectorAll('button')).forEach(
      (btn, i) =>
        (btn.onclick = () => {
          d.innerHTML = `<div class="top23"><strong>${buttons[i]}</strong><button aria-pressed="false">PDI</button><button>Volver ×</button></div><div></div>`;
          d.setAttribute('aria-label', buttons[i]);
          d.classList.remove('pdi23');
          const [zoom, exit] = d.querySelectorAll('button');
          zoom.onclick = () =>
            zoom.setAttribute('aria-pressed', d.classList.toggle('pdi23'));
          exit.onclick = () => d.close();
          d.showModal();
          render(d.lastElementChild, i);
          d.scrollTop = 0;
        }),
    );
  }
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = (arr) => {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = rand(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const lengths = () =>
    select(
      'round23',
      [5, 10, 15].map((n) => [n, n + ' retos']),
      10,
    );
  function quiz(root, settings, make, mode) {
    const $ = (s) => root.querySelector(s);
    root.innerHTML = `<div class="row23">${settings}${lengths()}</div><div class="sheet23"></div>`;
    const panel = $('.sheet23');
    let total, turn, points, missed, q, locked, failed, hints;
    function reset() {
      turn = points = 0;
      missed = [];
      total = +$('#round23').value;
      next();
    }
    function next() {
      if (turn === total) {
        panel.innerHTML = `<h2>¡Ronda completada!</h2><p>${points} de ${total} al primer intento sin pistas</p><div class="row23"><button id="again23">Otra ronda</button>${missed.length ? '<button class="go23" id="review23">Repasar con ayuda (' + missed.length + ')</button>' : ''}</div>`;
        $('#again23').onclick = reset;
        if (missed.length)
          $('#review23').onclick = () => {
            const list = missed.slice();
            turn = points = 0;
            total = list.length;
            missed = [];
            queue = list;
            next();
          };
        return;
      }
      q = queue.shift() || make($, turn);
      failed = locked = false;
      hints = 0;
      const key = mode + ' · ' + q.topic;
      window.Aula?.activate?.(key);
      window.Aula?.begin?.(
        key,
        q.prompt + ' ' + (q.record || q.main || ''),
        q.level || q.topic,
      );
      panel.innerHTML = `<div class="row23 spread23"><small>${q.topic}</small><small>Reto ${turn + 1} de ${total}</small></div><h2 data-aula-read>${q.prompt}</h2><div class="big23">${q.main || ''}</div><div id="work23">${q.html || ''}<div class="row23">${
        q.options
          ? shuffle(q.options)
              .map((t) => `<button data-choice>${t}</button>`)
              .join('')
          : `${q.control || '<input id="answer23" autocomplete="off" inputmode="numeric" aria-label="Tu respuesta">'}<button id="check23" class="go23">Comprobar</button>`
      }</div></div><p role="status" class="note23"></p><div class="row23"><button id="hint23">Pista</button><button id="solve23">Ver solución</button><button id="next23" class="go23" hidden>${turn + 1 === total ? 'Ver resumen' : 'Siguiente →'}</button></div>`;
      const note = $('.note23');
      function finish(ok) {
        locked = true;
        if (!failed && ok && !hints) points++;
        else missed.push(q);
        note.textContent =
          (ok ? '¡Bien! ' : 'Solución · ') + (q.solution ?? q.answer);
        note.classList.toggle('ok23', ok);
        panel
          .querySelectorAll('input,button')
          .forEach((el) => (el.disabled = true));
        const b = $('#next23');
        b.hidden = b.disabled = false;
        b.onclick = () => {
          turn++;
          next();
        };
        b.focus({ preventScroll: true });
      }
      function check(v) {
        if (locked) return;
        v = v.trim().toUpperCase();
        if (!v) {
          note.textContent = 'Introduce una respuesta.';
          return;
        }
        const ok = q.validate
          ? q.validate(v)
          : String(q.answer).toUpperCase() === v;
        window.Aula?.attempt?.(key, ok, v);
        if (ok) return finish(true);
        failed = true;
        note.textContent = q.error?.(v) || q.hints[0];
      }
      q.setup?.($);
      panel
        .querySelectorAll('[data-choice]')
        .forEach((b) => (b.onclick = () => check(b.textContent)));
      if ($('#check23')) {
        $('#check23').onclick = () => check($('#answer23').value);
        $('#answer23').onkeydown = (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            $('#check23').click();
          }
        };
      }
      $('#hint23').onclick = () => {
        window.Aula?.hint?.(key);
        note.textContent = q.hints[Math.min(hints++, q.hints.length - 1)];
      };
      $('#solve23').onclick = () => {
        window.Aula?.reveal?.(key);
        finish(false);
      };
    }
    let queue = [];
    root.querySelectorAll('select').forEach(
      (s) =>
        (s.onchange = () => {
          queue = [];
          reset();
        }),
    );
    reset();
  }
  return { select, mount, quiz, rand, shuffle, lengths };
})();
function order23(numbers, format) {
  const sorted = numbers.slice().sort((a, b) => a - b);
  const labels = sorted.map(format);
  return {
    prompt: 'Ordena de menor a mayor',
    answer: labels.join(' · '),
    hints: [
      'Empieza por la cantidad menor.',
      'Busca el valor ' + sorted[0] + '.',
      'El primero es ' + labels[0] + '.',
    ],
    control: `<div><div class="row23">${Taller23.shuffle(labels)
      .map((t) => `<button data-tile draggable="true">${t}</button>`)
      .join(
        '',
      )}</div><input id="answer23" type="hidden"><p class="note23" id="drop23">Toca o arrastra aquí en orden</p><button id="clear23">Borrar orden</button></div>`,
    setup: ($) => {
      const dest = $('#drop23'),
        input = $('#answer23'),
        tiles = $('#work23').querySelectorAll('[data-tile]');
      let dragged;
      for (const b of tiles) {
        b.ondragstart = (e) => {
          dragged = b;
          e.dataTransfer.setData('text/plain', b.textContent);
        };
        b.onclick = () => {
          input.value += (input.value ? ' · ' : '') + b.textContent;
          dest.textContent = input.value;
          b.disabled = true;
        };
      }
      dest.ondragover = (e) => e.preventDefault();
      dest.ondrop = (e) => {
        e.preventDefault();
        dragged?.click();
      };
      $('#clear23').onclick = () => {
        tiles.forEach((b) => (b.disabled = false));
        input.value = '';
        dest.textContent = 'Toca o arrastra aquí en orden';
      };
    },
  };
}
