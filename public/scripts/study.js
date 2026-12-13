window.mountStudy = (root, people, apps, request) => {
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.id = 'study';
  root.prepend(panel);
  panel.innerHTML = `
 <style>
 #study{border-top:5px solid #197967}
 #study summary{cursor:pointer;font-size:1.12em;font-weight:750;padding:12px 0}
 #study details+details{border-top:1px solid #9faea94a}
 #study textarea{display:block;width:100%;font:inherit;border:1px solid #aebdbc;border-radius:10px;padding:12px}
 #study .soft{padding:14px;background:#1587680c;border:1px solid #20826440;border-radius:14px;margin:12px 0}
 #study .questions{max-height:420px;overflow:auto}
 #study article{border-bottom:1px solid #82918c55;padding:12px 4px;overflow-wrap:anywhere}
 #study article label{font-size:1.07rem}
 #study .btn{min-height:42px}
 #study [role=status]{font-weight:bold;white-space:pre-line}
 #study img{max-width:180px;max-height:150px}
 </style>
 <h2>Trabajo personalizado</h2>
 <details id="memory"><summary>Entrena tu memoria · Repaso diario</summary>
 <p>Genera una ronda por alumno. Se priorizan los contenidos con errores o ayudas y los repasos pendientes. Se completan las plazas con práctica variada. Los fallos del banco recuperan el ejercicio original. En los demás contenidos se proponen retos del mismo tema. Se usa el primer intento individual en contenidos compatibles de las últimas 1000 respuestas, sin sesiones excluidas.</p>
 <div class="gridP"><label>Ejercicios por ronda<input type="number" min="1" max="10" value="6" id="amount"></label>
 <label>Intervalos de repaso en días<input id="gaps" value="1, 3, 7, 14, 30"></label>
 <label>Área<select id="scope"><option>Ambas</option><option>Matemáticas</option><option>Lengua</option></select></label></div>
 <div id="daily"></div></details>
 <details id="bank"><summary>Banco de ejercicios · Crear, asignar e imprimir</summary>
 <details class="soft" id="editor"><summary id="editTitle">Crear ejercicio</summary>
 <form id="questionForm">
 <div class="gridP">
 <label>Área<select name="area"><option>Matemáticas</option><option>Lengua</option></select></label>
 <label>Nivel<select name="level"><option>1</option><option>2</option><option selected>3</option><option>4</option></select></label>
 <label>Unidad<input name="unit" placeholder="U3"></label>
 <label>Contenido<input name="topic" required placeholder="Tablas"></label>
 <label>Criterio de evaluación<input name="criterion" placeholder="Por ejemplo, 2.1"></label>
 <label>Tipo<select name="type"><option>Test</option><option>Respuesta corta</option><option>Problema</option><option>Lectura</option><option>Dictado</option><option>Abierta</option></select></label>
 </div>
 <label>Texto de lectura o contexto<textarea name="text" rows="4" maxlength="4000"></textarea></label>
 <label>Enunciado<textarea required name="q" maxlength="800" rows="2"></textarea></label>
 <label id="answerLabel"><span>Solución</span><textarea name="correct" maxlength="800" rows="2"></textarea></label>
 <label id="distractors">Alternativas incorrectas · Una por línea, hasta cuatro<textarea name="wrong" rows="3"></textarea></label>
 <p id="typeNote"></p>
 <label>Pista<textarea name="hint" rows="2" maxlength="350"></textarea></label>
 <div class="gridP"><label>Imagen opcional<input type="file" id="attachment" accept="image/jpeg,image/png,image/webp"></label>
 <label>Descripción de la imagen<input name="alt" maxlength="100"></label></div>
 <img id="thumb" hidden alt=""><button type="button" class="btn" id="removePic" hidden>Quitar imagen</button>
 <p role="status" id="editMsg"></p>
 <button class="btn btn-primary" type="submit">Guardar ejercicio</button><button type="button" class="btn" id="cancelEdit">Cancelar</button>
 </form></details>
 <details class="soft"><summary>Importar desde Excel</summary>
 <p>Usa la primera hoja de un archivo .xlsx, hasta 100 filas de ejercicios. Abre el modelo CSV con Excel, conserva la cabecera y guarda como .xlsx. También puedes copiar las celdas con la cabecera y pegarlas aquí. Se añadirán como ejercicios nuevos.</p>
 <button id="templateBank" class="btn">Descargar modelo para Excel</button>
 <label>Libro de Excel<input type="file" id="xlsx" accept=".xlsx"></label>
 <label>Pegar celdas de Excel<textarea id="cells" rows="4"></textarea></label>
 <button class="btn" id="importBank">Comprobar e importar</button><p role="status" id="importMsg"></p></details>
 <details class="soft"><summary>Crear ejercicios de Matemáticas manipulativas y competenciales</summary>
 <p>Genera preguntas de respuesta corta para asignar o imprimir. Las piezas interactivas están en las aplicaciones del portal.</p>
 <div class="gridP"><label>Contenido<select id="labTopic"></select></label>
 <label>Nivel<select id="labLevel"><option>1</option><option>2</option><option selected>3</option><option>4</option></select></label>
 <label>Cantidad<input id="labCount" type="number" value="6" min="1" max="12" required></label>
 <label>Criterio editable<input id="labCriterion" maxlength="100"></label></div>
 <button class="btn" id="customLab">Personalizar un reto antes de guardar</button> <button class="btn" id="createLab">Añadir y seleccionar</button><p role="status" id="labStatus"></p></details>
 <label>Buscar por área, nivel, contenido, unidad, criterio o pregunta<input id="searchBank" type="search" placeholder="Por ejemplo, U3"></label>
 <button class="btn" id="selectAll">Seleccionar visibles</button><button class="btn" id="selectNone">Desmarcar todo</button>
 <div class="questions" id="questions"></div>
 <p id="bankState" role="status"></p>
 <label>Título de la actividad<input id="sheetTitle" maxlength="80" value="Practico lo aprendido"></label>
 <button class="btn" id="printQ">Imprimir ficha</button><button class="btn" id="printA">Imprimir solucionario</button>
 <button class="btn" id="trySheet">Probar sin registrar</button>
 <div id="worksheet"></div></details>`;
  const $ = (id) => panel.querySelector('#' + id);
  const el = (tag, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  };
  const btn = (host, text, action) => {
    const b = el('button', text);
    b.type = 'button';
    b.className = 'btn';
    b.onclick = action;
    host.append(b);
    return b;
  };
  const check = (host, text, value, yes = false) => {
    const l = el('label', ''),
      c = document.createElement('input');
    c.type = 'checkbox';
    c.value = value;
    c.checked = yes;
    l.append(c, ' ' + text);
    host.append(l);
    return c;
  };
  let entries = [],
    chosen = new Set(),
    editing = '',
    image = '',
    loaded = false;
  const selected = () => entries.filter((e) => chosen.has(e.id));
  const title = () => $('sheetTitle').value.trim() || 'Mi ficha';
  function assign(kind) {
    const host = $(kind);
    host.className = 'soft';
    const daily = kind === 'daily';
    host.append(
      el('h3', 'Asignar a la clase'),
      el(
        'p',
        'Se aplican los apoyos y el máximo de ejercicios del perfil individual. Genera códigos nuevos para cada ronda. El modo dirigido oculta el catálogo mientras haya tareas dirigidas abiertas en esta pestaña.',
      ),
    );
    const grid = el('div', '');
    grid.className = 'gridP';
    host.append(grid);
    const boxes = people.map((s) => check(grid, s.name, s.name));
    for (const name of [
      'Todos',
      ...new Set(people.map((s) => s.course).filter(Boolean)),
      'Ninguno',
    ])
      btn(host, name, () =>
        boxes.forEach(
          (b, i) => (b.checked = name === 'Todos' || people[i].course === name),
        ),
      );
    const adaptive = check(
      host,
      daily
        ? 'Ajustar dificultad y reforzar contenidos con errores repetidos'
        : 'Reducir opciones tras varios errores',
      '',
      true,
    );
    const hints = check(host, 'Permitir pistas', '', true),
      reveal = check(host, 'Permitir ver la solución tras un error', ''),
      directed = check(host, 'Mostrar solo tareas al volver al portal', '');
    const msg = el('p', '');
    msg.setAttribute('role', 'status');
    const codes = el('div', '');
    codes.className = 'gridP';
    const send = btn(host, 'Generar QR individuales', async () => {
      send.disabled = true;
      msg.textContent = 'Preparando…';
      codes.replaceChildren();
      try {
        if (daily && !$('amount').reportValidity())
          throw Error('Indica entre 1 y 10 ejercicios.');
        const topics = apps
          .filter(
            (a) =>
              a.id !== 'lectura' &&
              a.id !== 'pizarra-aula' &&
              a.visible !== false &&
              ($('scope').value === 'Ambas' ||
                a.area.includes($('scope').value)),
          )
          .flatMap((a) =>
            Retos.topics[a.id].map((topic) => ({
              app: a.id,
              topic,
              lang: /lengua/i.test(a.area),
            })),
          );
        const value = {
          names: boxes.filter((b) => b.checked).map((b) => b.value),
          adaptive: adaptive.checked,
          hints: hints.checked,
          reveal: reveal.checked,
          directed: directed.checked,
          ...(daily
            ? {
                topics,
                scope: $('scope').value,
                count: +$('amount').value,
                gaps: $('gaps').value.split(',').map(Number),
              }
            : { ids: selected().map((e) => e.id), title: title() }),
        };
        const { sessions } = await request({ kind, key: 'new', value });
        for (const s of sessions) {
          const card = el('div', ''),
            link = el('a', s.name + ' · ' + s.code);
          link.href = location.origin + '/codigo/' + encodeURIComponent(s.code);
          link.target = '_blank';
          card.className = 'qr-card';
          card.innerHTML = window.renderQrSvg(link.href, 156);
          card.append(
            link,
            el('p', s.count + ' ejercicios · ' + s.summary.join(', ')),
          );
          if (daily)
            card.append(
              el(
                'small',
                s.due.length
                  ? 'Para reforzar · ' +
                      s.summary.filter((x) => s.due.includes(x)).join(', ')
                  : 'Práctica variada',
              ),
            );
          codes.append(card);
        }
        msg.textContent = 'Tareas preparadas · ' + sessions.length;
      } catch (e) {
        msg.textContent = e.message;
      } finally {
        send.disabled = false;
      }
    });
    send.classList.add('btn-primary');
    host.append(msg, codes);
  }
  assign('daily');
  assign('worksheet');
  const form = $('questionForm'),
    f = form.elements;
  function type() {
    const t = f.type.value;
    $('distractors').hidden = t !== 'Test';
    f.wrong.required = t === 'Test';
    f.text.required = t === 'Lectura';
    f.correct.required = t !== 'Abierta';
    $('answerLabel').firstElementChild.textContent =
      t === 'Dictado'
        ? 'Texto que se dictará'
        : t === 'Abierta'
          ? 'Orientación para corregir · opcional'
          : 'Solución';
    $('typeNote').textContent =
      t === 'Test'
        ? 'El orden se mezclará al practicar.'
        : t === 'Abierta'
          ? 'La respuesta queda pendiente de revisión docente.'
          : 'Corrección exacta, incluidas tildes, mayúsculas y puntuación.';
  }
  f.type.onchange = type;
  type();
  const pic = (src) => {
    image = src;
    $('thumb').hidden = $('removePic').hidden = !src;
    $('thumb').src = src;
    f.alt.required = !!src;
  };
  $('removePic').onclick = () => {
    pic('');
    $('attachment').value = '';
  };
  $('attachment').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const img = await createImageBitmap(file),
        c = document.createElement('canvas'),
        scale = Math.min(1, 640 / Math.max(img.width, img.height));
      c.width = img.width * scale;
      c.height = img.height * scale;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      img.close();
      let data = c.toDataURL('image/jpeg', 0.78);
      if (data.length > 90000) data = c.toDataURL('image/jpeg', 0.45);
      if (data.length > 90000) throw Error('Usa una imagen más sencilla.');
      pic(data);
      $('editMsg').textContent = '';
    } catch (err) {
      $('editMsg').textContent = err.message;
    }
  };
  function edit(row = {}, copy = false) {
    form.reset();
    editing = copy ? '' : row.id || '';
    for (const k of Object.keys(row))
      if (f.namedItem(k))
        f.namedItem(k).value = k === 'wrong' ? row[k].join('\n') : row[k];
    pic(row.image || '');
    type();
    $('editMsg').textContent = '';
    $('editTitle').textContent = editing
      ? 'Editar ejercicio'
      : copy
        ? 'Crear una copia'
        : 'Crear ejercicio';
    $('editor').open = !!row.id;
    if (row.id) f.q.focus();
  }
  $('cancelEdit').onclick = () => edit();
  const state = () => {
    $('bankState').textContent =
      entries.length + ' en el banco · ' + chosen.size + ' seleccionados';
  };
  const visible = () =>
    entries.filter((x) =>
      [x.area, x.topic, x.unit, x.level, x.criterion, x.type, x.q]
        .join(' ')
        .toLowerCase()
        .includes($('searchBank').value.trim().toLowerCase()),
    );
  function list() {
    const host = $('questions');
    host.replaceChildren();
    for (const row of visible()) {
      const card = el('article', ''),
        c = check(card, row.q, row.id, chosen.has(row.id));
      c.onchange = () => {
        if (c.checked) chosen.add(row.id);
        else chosen.delete(row.id);
        state();
      };
      card.append(
        el(
          'p',
          [
            row.area,
            row.level + '.º',
            row.unit,
            row.topic,
            row.criterion,
            row.type,
          ]
            .filter(Boolean)
            .join(' · '),
        ),
      );
      btn(card, 'Editar', () => edit(row));
      btn(card, 'Duplicar', () => edit(row, true));
      btn(card, 'Eliminar', async () => {
        if (
          confirm(
            '¿Eliminar este ejercicio del banco? Las tareas ya asignadas se conservan.',
          )
        )
          try {
            await change([], row.id);
            if (editing === row.id) edit();
          } catch (e) {
            $('bankState').textContent = e.message;
          }
      });
      host.append(card);
    }
    if (!host.children.length)
      host.append(
        el(
          'p',
          entries.length
            ? 'Sin coincidencias.'
            : 'Crea tu primer ejercicio o importa una hoja de Excel.',
        ),
      );
    state();
  }
  async function change(rows, remove) {
    const r = await request({
      kind: rows ? 'editBank' : 'library',
      key: 'v1',
      value: { rows, remove },
    });
    entries = r.entries;
    loaded = true;
    chosen.delete(remove);
    list();
  }
  $('bank').ontoggle = () => {
    if ($('bank').open && !loaded)
      change().catch((e) => ($('bankState').textContent = e.message));
  };
  const labTopics=Object.entries({...Retos.labTopics,...Retos.lifeTopics}).flatMap(([app,topics])=>topics.map(topic=>({app,topic})));
  labTopics.forEach(({topic},i)=>$('labTopic').add(new Option(topic,i)));
  $('labTopic').onchange=()=>{
    const {app,topic}=labTopics[+$('labTopic').value];
    $('labCriterion').value=({misiones:'1.1',arquitectos:'5.1',mercadito:'2.2','reloj-medidas':'5.1'})[app] || (app==='detectives-error'||Retos.materials.abaco.includes(topic)?'2.2':'5.1');
  };
  $('labTopic').onchange();
  $('customLab').onclick=()=>{
    const {app,topic}=labTopics[+$('labTopic').value];
    const level=+$('labLevel').value;
    const item=Retos.make({app,topic,choices:4,level},Math.floor(Math.random()*100),Math.floor(Math.random()*1e6));
    const test=!item.material&&!/^\d+$/.test(item.correct);
    edit({q:item.material?.q??item.q,correct:item.correct,hint:item.hint,level,topic,
      area:'Matemáticas',criterion:$('labCriterion').value,unit:item.material?'Matemáticas manipulativas':'Matemáticas competenciales',
      type:test?'Test':'Respuesta corta',wrong:test?item.options.filter(v=>v!==item.correct):[]});
    $('editor').open=true;f.q.focus();
  };
  $('createLab').onclick=async()=>{
    if(!$('labCount').reportValidity())return;
    const {app,topic}=labTopics[+$('labTopic').value];
    const level=+$('labLevel').value,amount=+$('labCount').value;
    const seed=Math.floor(Math.random()*1e6),rows=new Map();
    for(let i=0;i<200&&rows.size<amount;i++){
      const item=Retos.make({app,topic,choices:4,level},i,seed);
      const {correct,hint}=item;
      const q=item.material?.q??item.q;
      const test=!item.material&&!/^\d+$/.test(correct);
      const wrong=test?item.options.filter(v=>v!==correct):[];
      rows.set(q,{q,correct,hint,area:'Matemáticas',level,wrong,type:test?'Test':'Respuesta corta',topic,unit:item.material?'Matemáticas manipulativas':'Matemáticas competenciales',criterion:$('labCriterion').value});
    }
    $('createLab').disabled=true;
    try{
      await change([...rows.values()]);
      for(const row of entries.slice(-rows.size))chosen.add(row.id);
      $('searchBank').value='';list();
      $('labStatus').textContent=rows.size+' ejercicios distintos añadidos y seleccionados.';
    }catch(error){$('labStatus').textContent=error.message}
    finally{$('createLab').disabled=false}
  };
  $('selectAll').onclick = () => {
    visible().forEach((x) => chosen.add(x.id));
    list();
  };
  $('selectNone').onclick = () => {
    chosen.clear();
    list();
  };
  $('searchBank').oninput = list;
  form.onsubmit = async (e) => {
    e.preventDefault();
    const row = Object.fromEntries(new FormData(form));
    e.submitter.disabled = true;
    try {
      await change([
        {
          ...row,
          id: editing,
          image,
          wrong: row.type === 'Test' ? row.wrong.split('\n') : [],
        },
      ]);
      edit();
      $('bankState').textContent += ' · Guardado';
    } catch (err) {
      $('editMsg').textContent = err.message;
    } finally {
      e.submitter.disabled = false;
    }
  };
  const columns = [
    'Área',
    'Nivel',
    'Unidad',
    'Contenido',
    'Criterio',
    'Tipo',
    'Enunciado',
    'Solución',
    'Alternativa 1',
    'Alternativa 2',
    'Alternativa 3',
    'Alternativa 4',
    'Pista',
    'Texto',
  ];
  const sample = [
    columns,
    [
      'Matemáticas',
      3,
      'U3',
      'Tablas',
      '2.1',
      'Test',
      '¿Cuánto es 4 × 3?',
      12,
      7,
      9,
      16,
      '',
      'Suma 4 tres veces.',
      '',
    ],
    [
      'Lengua',
      4,
      'U3',
      'Inferencias',
      '',
      'Abierta',
      '¿Por qué lleva botas?',
      'Ha llovido.',
      '',
      '',
      '',
      '',
      'Busca una pista.',
      'Sara evita los charcos con sus botas.',
    ],
  ];
  $('templateBank').onclick = () => {
    const a = el('a', '');
    a.href = URL.createObjectURL(
      new Blob(['\ufeff' + sample.map((r) => r.join(';')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    );
    a.download = 'Modelo_Ejercicios.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  $('cells').oninput = () => ($('xlsx').value = '');
  $('xlsx').onchange = () => ($('cells').value = '');
  $('importBank').onclick = async () => {
    const msg = $('importMsg');
    msg.textContent = 'Leyendo…';
    $('importBank').disabled = true;
    try {
      const file = $('xlsx').files[0];
      if (file?.size > 5000000) throw Error('Usa un archivo de menos de 5 MB.');
      const rows = file
        ? await (
            await import('/scripts/excel.js')
          ).readSheet(await file.arrayBuffer())
        : $('cells')
            .value.trim()
            .split(/\r?\n/)
            .map((x) => x.split(x.includes('\t') ? '\t' : ';'));
      if (
        !rows[0] ||
        columns.slice(0, 8).some((c, i) => c !== String(rows[0][i]).trim())
      )
        throw Error('Revisa la cabecera con el modelo de Excel.');
      const items = rows
        .slice(1)
        .filter((r) => r.some((v) => v != null && v !== ''))
        .map(
          ([
            area,
            level,
            unit,
            topic,
            criterion,
            type,
            q,
            correct,
            a,
            b,
            c,
            d,
            hint,
            text,
          ]) => ({
            area,
            level,
            unit,
            topic,
            criterion,
            type,
            q,
            correct,
            wrong: [a, b, c, d].filter((v) => v != null && v !== ''),
            hint,
            text,
          }),
        );
      if (!items.length) throw Error('Sin ejercicios.');
      if (confirm('¿Añadir ' + items.length + ' ejercicios al banco?')) {
        await change(items);
        msg.textContent = 'Importados · ' + items.length;
        $('cells').value = $('xlsx').value = '';
      } else msg.textContent = 'Importación cancelada.';
    } catch (e) {
      msg.textContent = e.message;
    } finally {
      $('importBank').disabled = false;
    }
  };
  $('trySheet').onclick = () => {
    const items = selected();
    if (!items.length) return alert('Selecciona ejercicios.');
    sessionStorage.setItem(
      'muestra-aula',
      JSON.stringify({
        app: 'banco',
        title: title(),
        items,
        count: items.length,
        choices: 5,
        size: 100,
        hints: true,
        reveal: true,
      }),
    );
    const d = el('dialog', '');
    d.style.cssText =
      'width:min(920px,94vw);height:90vh;border:0;border-radius:18px';
    btn(d, 'Cerrar', () => d.close());
    const frame = el('iframe', '');
    frame.title = 'Vista previa';
    frame.style.cssText = 'width:100%;height:90%;border:0';
    frame.src = '/apps/guia/?libre=1&prueba=1';
    d.append(frame);
    document.body.append(d);
    d.showModal();
    d.onclose = () => {
      d.remove();
      sessionStorage.removeItem('muestra-aula');
    };
  };
  async function printSheet(answers) {
    if (!selected().length) return alert('Selecciona ejercicios.');
    const w = window.open('', '_blank');
    if (!w) return alert('Permite abrir la ficha en una pestaña.');
    const doc = w.document;
    doc.title = title();
    doc.head.append(
      el(
        'style',
        '@page{size:A4;margin:16mm}body{max-width:178mm;margin:auto;font:14pt/1.5 Arial;color:black;overflow-wrap:anywhere}h1{font-size:20pt;border-bottom:2px solid}article{break-inside:avoid;padding:4mm 0}p{white-space:pre-wrap;margin:2mm 0}img{display:block;max-width:100%;max-height:52mm;filter:grayscale(1)}div{border-bottom:1px solid #888;height:10mm}small{display:block}@media print{button{display:none}}',
      ),
    );
    btn(doc.body, 'Imprimir o guardar como PDF', () => w.print());
    doc.body.append(el('h1', title() + (answers ? ' · Solucionario' : '')));
    if (!answers)
      doc.body.append(
        el('p', 'Nombre __________________________________   Fecha __________'),
      );
    selected().forEach((x, i) => {
      const a = el('article', '');
      if (x.text) a.append(el('p', x.text));
      if (x.image) {
        const img = el('img', '');
        img.src = x.image;
        img.alt = x.alt;
        a.append(img);
      }
      a.append(el('strong', i + 1 + '. ' + x.q));
      if (answers)
        a.append(
          el('p', x.correct || 'Respuesta libre'),
          el(
            'small',
            [x.topic, x.criterion && 'Criterio ' + x.criterion]
              .filter(Boolean)
              .join(' · '),
          ),
        );
      else if (x.type === 'Test') {
        const opts = [...x.wrong];
        opts.splice((i + 1) % (opts.length + 1), 0, x.correct);
        for (const v of opts) a.append(el('p', '☐  ' + v));
      } else
        for (let j = 0; j < (x.type === 'Respuesta corta' ? 1 : 4); j++)
          a.append(el('div', ''));
      doc.body.append(a);
    });
    await Promise.all(
      [...doc.images].map((img) => img.decode().catch(() => {})),
    );
    w.focus();
    w.print();
  }
  $('printQ').onclick = () => printSheet(false);
  $('printA').onclick = () => printSheet(true);
};
