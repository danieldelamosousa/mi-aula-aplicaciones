/* ==========================================================================
   Taller de Expresión Oral · Fase 4 (Personalización docente + Impresión A4)
   1. Gestor de tarjetas propias (crear, borrar, exportar/importar JSON)
   2. Generador de tarjetas imprimibles en A4 vertical B/N (Arial 12pt · DUA)
   ========================================================================== */

window.ORAL_FASE4 = (() => {
  'use strict';

  const STORAGE_CUSTOM = 'oral-taller:custom-cards-v1';
  const B = window.BANCOS_ORAL;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadCustom() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_CUSTOM) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  }

  function saveCustom(list) {
    try {
      localStorage.setItem(STORAGE_CUSTOM, JSON.stringify(list));
    } catch {}
  }

  // Inyecta tarjetas personalizadas en window.BANCOS_ORAL (evitando duplicados por id)
  function applyCustomToBanks() {
    const list = loadCustom();
    // Limpiar previas marcadas como _custom
    [1, 2, 3].forEach(lvl => {
      B.TABU[lvl] = B.TABU[lvl].filter(x => !x._custom);
    });
    B.RETOS_ESCENAS = B.RETOS_ESCENAS.filter(x => !x._custom);
    if (B.DEBATES) B.DEBATES = B.DEBATES.filter(x => !x._custom);
    if (B.TRABALENGUAS) B.TRABALENGUAS = B.TRABALENGUAS.filter(x => !x._custom);
    if (B.ADIVINANZAS) B.ADIVINANZAS = B.ADIVINANZAS.filter(x => !x._custom);

    list.forEach(item => {
      if (item.tipo === 'tabu') {
        const lvl = [1, 2, 3].includes(Number(item.nivel)) ? Number(item.nivel) : 2;
        B.TABU[lvl].unshift({
          _custom: true,
          _cid: item.id,
          palabra: String(item.palabra || '').toUpperCase(),
          prohibidas: Array.isArray(item.prohibidas) ? item.prohibidas.map(w => String(w).toUpperCase()) : [],
          icono: '⭐',
          pista: item.pista || 'Tarjeta creada por el docente.'
        });
      } else if (item.tipo === 'reto_escena') {
        B.RETOS_ESCENAS.unshift({
          _custom: true,
          _cid: item.id,
          bloque: 'Personalizado',
          nivel: Number(item.nivel) || 2,
          texto: item.texto || ''
        });
      } else if (item.tipo === 'debate' && B.DEBATES) {
        B.DEBATES.unshift({
          _custom: true,
          _cid: item.id,
          tema: item.tema || '',
          si: item.si || 'Argumentos a favor (SÍ)',
          no: item.no || 'Argumentos en contra (NO)'
        });
      } else if (item.tipo === 'trabalenguas' && B.TRABALENGUAS) {
        B.TRABALENGUAS.unshift({
          _custom: true,
          _cid: item.id,
          nivel: Number(item.nivel) || 1,
          fonema: item.fonema || '/r/',
          texto: item.texto || ''
        });
      } else if (item.tipo === 'adivinanza' && B.ADIVINANZAS) {
        B.ADIVINANZAS.unshift({
          _custom: true,
          _cid: item.id,
          nivel: Number(item.nivel) || 1,
          texto: item.texto || '',
          pista: item.pista || 'Piensa bien en las palabras clave.',
          solucion: item.solucion || ''
        });
      }
    });
    return list;
  }

  // ---------------- RENDER MODAL «MIS TARJETAS (JSON)» ----------------
  function renderCustomModal(container, onChanged, notify) {
    const list = loadCustom();
    let activeFormType = container.dataset.formType || 'tabu';

    function draw() {
      container.dataset.formType = activeFormType;
      const curList = loadCustom();
      container.innerHTML = `
        <p style="color: var(--muted); margin-bottom: 12px;">
          Añade tus propias tarjetas adaptadas a la unidad de Lengua que estés trabajando. Se guardan en este navegador y puedes exportarlas o importarlas en <strong>JSON</strong>.
        </p>

        <div class="controls-group" style="margin-bottom: 12px;">
          <label class="control-label" for="custom-type-sel">Tipo de tarjeta:</label>
          <select id="custom-type-sel" class="select-clean">
            <option value="tabu" ${activeFormType === 'tabu' ? 'selected' : ''}>🚫 Palabras prohibidas (Tabú)</option>
            <option value="reto_escena" ${activeFormType === 'reto_escena' ? 'selected' : ''}>🖼️ Reto para escenas</option>
            <option value="debate" ${activeFormType === 'debate' ? 'selected' : ''}>⚖️ Tema de debate SÍ/NO</option>
            <option value="trabalenguas" ${activeFormType === 'trabalenguas' ? 'selected' : ''}>👅 Trabalenguas (AL)</option>
            <option value="adivinanza" ${activeFormType === 'adivinanza' ? 'selected' : ''}>❓ Adivinanza</option>
          </select>
        </div>

        <form id="custom-card-form" class="custom-form">
          ${activeFormType === 'tabu' ? `
            <div class="form-row">
              <label>Palabra principal <input type="text" name="palabra" required placeholder="Ej.: ZARAGOZA" maxlength="40"></label>
              <label>Nivel
                <select name="nivel" class="select-clean">
                  <option value="1">⭐ Base</option>
                  <option value="2" selected>⭐⭐ Medio</option>
                  <option value="3">⭐⭐⭐ Reto</option>
                </select>
              </label>
            </div>
            <label>Palabras prohibidas (separadas por comas)
              <input type="text" name="prohibidas" required placeholder="Ej.: Ebro, Pilar, Aragón, ciudad">
            </label>
            <label>Pista de inicio (opcional)
              <input type="text" name="pista" placeholder="Ej.: Es una capital muy cercana a nuestro pueblo.">
            </label>
          ` : ''}

          ${activeFormType === 'reto_escena' ? `
            <label>Nivel
              <select name="nivel" class="select-clean">
                <option value="1">⭐ Base</option>
                <option value="2" selected>⭐⭐ Medio</option>
                <option value="3">⭐⭐⭐ Reto</option>
              </select>
            </label>
            <label>Enunciado del reto oral
              <input type="text" name="texto" required placeholder="Ej.: Encuentra 3 palabras agudas en la imagen y di una frase con cada una.">
            </label>
          ` : ''}

          ${activeFormType === 'debate' ? `
            <label>Tema del debate
              <input type="text" name="tema" required placeholder="Ej.: Llevar fruta obligatoria los miércoles al recreo">
            </label>
            <div class="form-row">
              <label>Postura SÍ <input type="text" name="si" placeholder="A favor de..."></label>
              <label>Postura NO <input type="text" name="no" placeholder="En contra de..."></label>
            </div>
          ` : ''}

          ${activeFormType === 'trabalenguas' ? `
            <div class="form-row">
              <label>Fonema trabajado <input type="text" name="fonema" placeholder="Ej.: /r/ · /tr/"></label>
              <label>Nivel
                <select name="nivel" class="select-clean">
                  <option value="1">⭐ Corto</option>
                  <option value="2" selected>⭐⭐ Medio</option>
                  <option value="3">⭐⭐⭐ Reto</option>
                </select>
              </label>
            </div>
            <label>Texto del trabalenguas
              <input type="text" name="texto" required placeholder="Escribe aquí el trabalenguas...">
            </label>
          ` : ''}

          ${activeFormType === 'adivinanza' ? `
            <label>Texto de la adivinanza
              <input type="text" name="texto" required placeholder="Escribe los versos o pistas...">
            </label>
            <div class="form-row">
              <label>Solución <input type="text" name="solucion" required placeholder="Ej.: El río Ebro"></label>
              <label>Pista breve <input type="text" name="pista" placeholder="Ej.: Pasa por Aragón"></label>
            </div>
          ` : ''}

          <div style="display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-teal btn-sm">+ Guardar tarjeta</button>
          </div>
        </form>

        <div style="margin-top: 16px;">
          <strong style="display:block; margin-bottom:8px; color:var(--navy);">Mis tarjetas guardadas (${curList.length})</strong>
          ${curList.length === 0
            ? `<p style="color:var(--muted); font-size:0.9rem;">Todavía no has creado tarjetas personalizadas.</p>`
            : `<ul class="log-list" style="max-height:200px;">
                ${curList.map(it => `
                  <li>
                    <div>
                      <strong>[${esc(it.tipo)}]</strong> ${esc(it.palabra || it.tema || it.texto || '')}
                      ${it.solucion ? ` → <em>${esc(it.solucion)}</em>` : ''}
                    </div>
                    <button type="button" class="btn btn-soft btn-sm" data-del-custom="${esc(it.id)}">🗑️</button>
                  </li>
                `).join('')}
              </ul>`
          }
        </div>

        <div class="action-footer" style="border-top:1px solid var(--border); padding-top:12px;">
          <label class="btn btn-soft btn-sm" style="cursor:pointer;">
            📂 Importar JSON
            <input type="file" id="import-json-input" accept="application/json,.json" hidden>
          </label>
          <button type="button" class="btn btn-primary btn-sm" id="btn-export-custom-json">⬇️ Exportar JSON</button>
        </div>
      `;

      container.querySelector('#custom-type-sel').onchange = ev => {
        activeFormType = ev.target.value;
        draw();
      };

      container.querySelector('#custom-card-form').onsubmit = ev => {
        ev.preventDefault();
        const fd = new FormData(ev.target);
        const item = { id: 'c_' + Date.now(), tipo: activeFormType };
        if (activeFormType === 'tabu') {
          item.palabra = String(fd.get('palabra') || '').trim();
          item.nivel = Number(fd.get('nivel') || 2);
          item.prohibidas = String(fd.get('prohibidas') || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 6);
          item.pista = String(fd.get('pista') || '').trim();
          if (!item.palabra || !item.prohibidas.length) return;
        } else if (activeFormType === 'reto_escena') {
          item.nivel = Number(fd.get('nivel') || 2);
          item.texto = String(fd.get('texto') || '').trim();
        } else if (activeFormType === 'debate') {
          item.tema = String(fd.get('tema') || '').trim();
          item.si = String(fd.get('si') || '').trim();
          item.no = String(fd.get('no') || '').trim();
        } else if (activeFormType === 'trabalenguas') {
          item.nivel = Number(fd.get('nivel') || 1);
          item.fonema = String(fd.get('fonema') || '').trim();
          item.texto = String(fd.get('texto') || '').trim();
        } else if (activeFormType === 'adivinanza') {
          item.texto = String(fd.get('texto') || '').trim();
          item.solucion = String(fd.get('solucion') || '').trim();
          item.pista = String(fd.get('pista') || '').trim();
          item.nivel = 1;
        }
        const next = [item, ...loadCustom()];
        saveCustom(next);
        applyCustomToBanks();
        if (onChanged) onChanged();
        if (notify) notify('✅ Tarjeta añadida y lista en la baraja.');
        draw();
      };

      container.querySelectorAll('[data-del-custom]').forEach(btn => {
        btn.onclick = () => {
          const next = loadCustom().filter(x => x.id !== btn.dataset.delCustom);
          saveCustom(next);
          applyCustomToBanks();
          if (onChanged) onChanged();
          if (notify) notify('Tarjeta eliminada.');
          draw();
        };
      });

      container.querySelector('#btn-export-custom-json').onclick = () => {
        const cur = loadCustom();
        if (!cur.length) {
          if (notify) notify('Crea al menos una tarjeta antes de exportar.');
          return;
        }
        const blob = new Blob([JSON.stringify({ version: 1, tarjetas: cur }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tarjetas_expresion_oral_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        if (notify) notify('JSON de tarjetas descargado.');
      };

      container.querySelector('#import-json-input').onchange = ev => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.tarjetas) ? parsed.tarjetas : []);
            const valid = incoming.filter(x => x && typeof x === 'object' && x.tipo);
            if (!valid.length) throw new Error('vacío');
            const existing = loadCustom();
            const merged = [...valid.map((v, i) => ({ ...v, id: v.id || ('imp_' + Date.now() + '_' + i) })), ...existing];
            saveCustom(merged);
            applyCustomToBanks();
            if (onChanged) onChanged();
            if (notify) notify(`✅ Importadas ${valid.length} tarjetas correctamente.`);
            draw();
          } catch {
            if (notify) notify('El archivo JSON no tiene un formato válido.');
          }
        };
        reader.readAsText(file);
      };
    }

    draw();
  }

  // ---------------- IMPRESIÓN EN A4 VERTICAL B/N (ARIAL 12PT · DUA) ----------------
  function buildPrintableCardsHtml(deckKey, limit) {
    const absUrl = rel => (/^(data:|https?:)/i.test(String(rel || '')) ? rel : new URL(rel, window.location.href).href);
    let title = 'Tarjetas de estación';
    let cardsHtml = '';
    let cols = 2;

    const slice = arr => (limit === 'all' ? arr : arr.slice(0, Number(limit) || 8));

    if (deckKey === 'tabu_0' || deckKey === 'tabu_1' || deckKey === 'tabu_2' || deckKey === 'tabu_3') {
      const lvl = Number(deckKey.split('_')[1]);
      title = `Palabras prohibidas · Nivel ${'★'.repeat(lvl)}`;
      cols = 3;
      cardsHtml = slice(B.TABU[lvl]).map(c => `
        <article class="p-card">
          <div class="p-card-head">${esc(c.palabra)}</div>
          <div class="p-sub">${lvl?"NO SE PUEDE DECIR":esc(c.icono)}</div>
          <ul class="p-list">${c.prohibidas.map(w => `<li>• ${esc(w)}</li>`).join('')}</ul>
        </article>
      `).join('');
    } else if (deckKey === 'objetos') {
      title = 'Describe objetos cotidianos';
      cols = 3;
      cardsHtml = slice(B.OBJETOS).map(o => `
        <article class="p-card p-center">
          <img class="p-img-sm" src="${absUrl(o.img)}" alt="">
          <div class="p-lines">
            <div>1. ¿Qué es?</div>
            <div>2. ¿Para qué sirve?</div>
            <div>3. ¿Cómo se utiliza?</div>
          </div>
        </article>
      `).join('');
    } else if (deckKey === 'escenas') {
      title = 'Escenas para describir';
      cols = 2;
      cardsHtml = slice(B.ESCENAS).map(e => `
        <article class="p-card p-center">
          <img class="p-img-lg" src="${absUrl(e.img)}" alt="">
          <div class="p-caption"><strong>¿Qué observas en la imagen?</strong><br>${esc(e.palabras.join(' · '))}</div>
        </article>
      `).join('');
    } else if (deckKey === 'cabeza_animales') {
      title = '¿Qué tengo en la cabeza? · Animales y profesiones';
      cols = 2;
      const pool = [...(B.CABEZA_ANIMALES || []), ...(B.CABEZA_PROFESIONES || []).filter(p => p.img)];
      cardsHtml = slice(pool).map(a => `
        <article class="p-card p-center">
          <img class="p-img-md" src="${absUrl(a.img)}" alt="">
          <div class="p-card-head" style="margin-top:8px;">${esc(a.nombre)}</div>
        </article>
      `).join('');
    } else if (deckKey === 'roleplay') {
      title = 'Juegos de rol · Personajes y Metas comunicativas';
      cols = 2;
      const pCards = slice(B.ROLEPLAY_PERSONAJES || []).map(p => `
        <article class="p-card">
          <div class="p-sub">PERSONAJE · Formalidad ${p.formalidad}/5</div>
          <div class="p-big">${esc(p.nombre)}</div>
          <div class="p-note">Trato: ${esc(p.trato)}</div>
        </article>
      `).join('');
      const mCards = slice(B.ROLEPLAY_METAS || []).map(m => `
        <article class="p-card">
          <div class="p-sub">META COMUNICATIVA</div>
          <div class="p-body">${esc(m.texto)}</div>
        </article>
      `).join('');
      cardsHtml = pCards + mCards;
    } else if (deckKey === 'retos') {
      title = 'Retos rápidos de expresión oral';
      cols = 2;
      const all = Object.entries(B.RETOS_BLOQUES || {}).flatMap(([k, arr]) => arr.map(r => ({ ...r, bloque: k })));
      cardsHtml = slice(all).map(r => `
        <article class="p-card">
          <div class="p-sub">BLOQUE: ${esc(r.bloque.toUpperCase())}</div>
          <div class="p-body">${esc(r.texto)}</div>
        </article>
      `).join('');
    } else if (deckKey === 'debates') {
      title = 'Tarjetas de debate (SÍ / NO)';
      cols = 2;
      cardsHtml = slice(B.DEBATES || []).map(d => `
        <article class="p-card">
          <div class="p-sub">DEBATE · TEMA</div>
          <div class="p-big">${esc(d.tema)}</div>
          <div class="p-note"><strong>SÍ:</strong> ${esc(d.si)}<br><strong>NO:</strong> ${esc(d.no)}</div>
        </article>
      `).join('');
    } else if (deckKey === 'trabalenguas') {
      title = 'Trabalenguas · Articulación y fluidez';
      cols = 2;
      cardsHtml = slice(B.TRABALENGUAS || []).map(t => `
        <article class="p-card">
          <div class="p-sub">TRABALENGUAS · ${esc(t.fonema)}</div>
          <div class="p-body" style="font-size:13pt;">${esc(t.texto)}</div>
        </article>
      `).join('');
    } else if (deckKey === 'adivinanzas') {
      title = 'Adivinanzas para leer en voz alta';
      cols = 2;
      cardsHtml = slice(B.ADIVINANZAS || []).map(a => `
        <article class="p-card">
          <div class="p-sub">ADIVINANZA</div>
          <div class="p-body">${esc(a.texto)}</div>
          <div class="p-note" style="margin-top:8px;"><strong>Solución:</strong> ${esc(a.solucion)}</div>
        </article>
      `).join('');
    } else if (deckKey === 'poemas') {
      title = 'Poemas para recitar en voz alta';
      cols = 2;
      cardsHtml = slice(B.POEMAS || []).map(p => `
        <article class="p-card">
          <div class="p-card-head">${esc(p.titulo)}</div>
          <div class="p-sub">${esc(p.autor)}</div>
          <div class="p-body" style="white-space:pre-line;">${esc(p.versos.map(v => v.replace(/\s*\/\/?\s*/g, ' ')).join('\n'))}</div>
        </article>
      `).join('');
    }

    return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Imprimir · ${esc(title)}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Arial, 'Liberation Sans', sans-serif;
    font-size: 12pt;
    line-height: 1.5;
    color: #000000;
    background: #ffffff;
    text-align: left;
  }
  .p-header {
    border-bottom: 2px solid #000;
    padding-bottom: 6px;
    margin-bottom: 12px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .p-header h1 { font-size: 14pt; margin: 0; }
  .p-header span { font-size: 10pt; }
  .p-grid {
    display: grid;
    grid-template-columns: repeat(${cols}, minmax(0, 1fr));
    gap: 8mm;
  }
  .p-card {
    border: 1.5pt dashed #000;
    border-radius: 6pt;
    padding: 9pt 10pt;
    break-inside: avoid;
    page-break-inside: avoid;
    background: #fff;
  }
  .p-center { text-align: center; }
  .p-card-head {
    font-weight: 700;
    font-size: 13pt;
    border-bottom: 1pt solid #000;
    padding-bottom: 4pt;
    margin-bottom: 6pt;
  }
  .p-sub {
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    margin-bottom: 4pt;
  }
  .p-big { font-weight: 700; font-size: 12.5pt; margin-bottom: 4pt; }
  .p-body { font-size: 11.5pt; }
  .p-note { font-size: 10pt; margin-top: 6pt; }
  .p-list { list-style: none; padding: 0; margin: 0; font-size: 11pt; }
  .p-list li { margin-bottom: 2pt; }
  .p-lines { text-align: left; font-size: 10.5pt; margin-top: 6pt; }
  .p-caption { font-size: 10pt; margin-top: 6pt; text-align: left; }
  img {
    filter: grayscale(100%) contrast(1.12);
    max-width: 100%;
    object-fit: contain;
    display: block;
    margin: 0 auto;
  }
  .p-img-sm { height: 28mm; }
  .p-img-md { height: 42mm; }
  .p-img-lg { height: 46mm; }
</style>
</head>
<body>
  <header class="p-header">
    <h1>Taller de Expresión Oral · ${esc(title)}</h1>
    <span>Estación de Lengua · 3.º y 4.º EP</span>
  </header>
  <section class="p-grid">${cardsHtml}</section>
</body>
</html>`;
  }

  function printDeck(deckKey, limit, notify) {
    const html = buildPrintableCardsHtml(deckKey, limit);
    let iframe = document.getElementById('oral-print-frame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'oral-print-frame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      } catch {
        if (notify) notify('No se pudo abrir el diálogo de impresión automáticamente.');
      }
    }, 350);
  }

  function renderPrintModal(container, notify) {
    container.innerHTML = `
      <p style="color: var(--muted); margin-bottom: 14px;">
        Genera tarjetas recortables en <strong>A4 vertical, blanco y negro de alto contraste y tipografía Arial 12 pt</strong> (listas para fotocopiar o guardar en PDF para la mesa de biblioteca).
      </p>
      <div class="custom-form">
        <label>Baraja para imprimir
          <select id="print-deck-sel" class="select-clean">
            <option value="tabu_0">Apoyo visual (75)</option><option value="tabu_1">🚫 Palabras prohibidas · ⭐ Base (75)</option>
            <option value="tabu_2" selected>🚫 Palabras prohibidas · ⭐⭐ Medio (75)</option>
            <option value="tabu_3">🚫 Palabras prohibidas · ⭐⭐⭐ Reto (75)</option>
            <option value="objetos">🔎 Objetos cotidianos ilustrados (100)</option>
            <option value="escenas">🖼️ Escenas ilustradas (50)</option>
            <option value="cabeza_animales">👑 ¿Qué tengo en la cabeza? · Animales y profesiones (22)</option>
            <option value="roleplay">🎭 Juegos de rol · Personajes y Metas</option>
            <option value="retos">⚡ Retos rápidos por bloques (48)</option>
            <option value="debates">⚖️ Tarjetas de debate SÍ/NO (14)</option>
            <option value="trabalenguas">👅 Trabalenguas · Articulación AL (20)</option>
            <option value="adivinanzas">❓ Adivinanzas con solución (24)</option>
            <option value="poemas">📜 Poemas para recitar (12)</option>
          </select>
        </label>
        <label>Cantidad de tarjetas
          <select id="print-limit-sel" class="select-clean">
            <option value="6">6 tarjetas (1 hoja A4)</option>
            <option value="8" selected>8 tarjetas</option>
            <option value="12">12 tarjetas</option>
            <option value="all">Todas las de esta baraja</option>
          </select>
        </label>
      </div>
      <div class="action-footer" style="margin-top: 16px;">
        <button type="button" class="btn btn-soft btn-sm" id="btn-download-print-html">⬇️ Descargar hoja imprimible (.html)</button>
        <button type="button" class="btn btn-primary" id="btn-trigger-print">🖨️ Imprimir / Guardar PDF A4</button>
      </div>
    `;

    container.querySelector('#btn-trigger-print').onclick = () => {
      const deck = container.querySelector('#print-deck-sel').value;
      const limit = container.querySelector('#print-limit-sel').value;
      printDeck(deck, limit, notify);
    };

    container.querySelector('#btn-download-print-html').onclick = () => {
      const deck = container.querySelector('#print-deck-sel').value;
      const limit = container.querySelector('#print-limit-sel').value;
      const html = buildPrintableCardsHtml(deck, limit);
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `tarjetas_${deck}_A4_BN.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (notify) notify('Hoja A4 B/N descargada (ábrela e imprime en PDF cuando quieras).');
    };
  }

  // Inicializar al cargar
  applyCustomToBanks();

  return {
    applyCustomToBanks,
    renderCustomModal,
    renderPrintModal,
    buildPrintableCardsHtml
  };
})();
