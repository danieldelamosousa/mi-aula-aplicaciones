/* ==========================================================================
   Taller de Expresión Oral · Fase 4 (Personalización docente)
   1. Gestor de tarjetas propias (crear, borrar, exportar/importar JSON)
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


  // Inicializar al cargar
  applyCustomToBanks();

  return {
    applyCustomToBanks,
    renderCustomModal
  };
})();
