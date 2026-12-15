/* ==========================================================================
   Taller de Expresión Oral · Módulos Fase 2 (4: Cabeza · 5: Role-play · 6: Recita)
   ========================================================================== */

window.ORAL_MODULOS_FASE2 = (() => {
  'use strict';

  const B = window.BANCOS_ORAL;

  // Estado propio de los módulos 4, 5 y 6
  const st = {
    // Módulo 4: ¿Qué tengo en la cabeza?
    cabeza: {
      deck: 'animales', // 'animales' | 'profesiones' | 'objetos' | 'lugares' | 'mezcla'
      queue: [],
      index: 0,
      hidden: false,
      giant: false,
      hintLevel: 0,
      yesCount: 0,
      noCount: 0
    },
    // Módulo 5: Role-play, Retos y Debate
    roleplayTab: 'rol', // 'rol' | 'retos' | 'debate'
    rol: {
      pIdx: 0,
      mIdx: 0,
      pQueue: [],
      mQueue: [],
      selectedThermo: 0,
      showPhrases: true
    },
    retos: {
      bloque: 'todos', // 'todos' | 'vocabulario' | 'secuencias' | 'sociales' | 'define'
      nivel: 'todos',
      queue: [],
      index: 0
    },
    debateMode: 'debate', // 'argumenta' | 'entrevista' | 'debate'
    arg: {
      queue: [],
      index: 0,
      phase: 'prep', // 'prep' (60s) | 'talk' (120s)
      remaining: 60,
      running: false,
      timerId: null
    },
    ent: {
      queue: [],
      index: 0
    },
    deb: {
      queue: [],
      index: 0,
      stance: Math.random() < 0.5 ? 'si' : 'no'
    },
    // Módulo 6: Cuenta y recita
    recitaTab: 'trabalenguas', // 'trabalenguas' | 'adivinanzas' | 'poemas' | 'cuenta'
    traba: {
      nivel: 'todos',
      speed: 'lento', // 'lento' | 'normal' | 'rapido'
      queue: [],
      index: 0
    },
    adiv: {
      nivel: 'todos',
      queue: [],
      index: 0,
      showHint: false,
      showSol: false
    },
    poema: {
      index: Math.floor(Math.random() * (B.POEMAS ? B.POEMAS.length : 1)),
      showPauses: true
    },
    cuenta: {
      tipo: 'todos', // 'todos' | 'anecdota' | 'recuerdo' | 'chiste'
      queue: [],
      index: 0
    }
  };

  function randInt(max) {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return buf[0] % max;
    }
    return Math.floor(Math.random() * max);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = randInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getCabezaPool(deck) {
    const objCards = B.OBJETOS.map(o => ({
      id: o.id,
      nombre: o.nombre,
      img: o.img,
      tipo: 'objetos',
      pistas: [o.pista, 'Es un objeto cotidiano que usamos en casa, el cole o al salir.']
    }));
    const animCards = B.CABEZA_ANIMALES.map(a => ({ ...a, tipo: 'animales' }));
    const profCards = B.CABEZA_PROFESIONES.map(p => ({ ...p, tipo: 'profesiones' }));
    const lugCards = B.CABEZA_LUGARES.map(l => ({ ...l, tipo: 'lugares' }));

    if (deck === 'animales') return animCards;
    if (deck === 'profesiones') return profCards;
    if (deck === 'objetos') return objCards;
    if (deck === 'lugares') return lugCards;
    return [...animCards, ...profCards, ...objCards, ...lugCards];
  }

  function rebuildQueues() {
    st.cabeza.queue = shuffle(getCabezaPool(st.cabeza.deck));
    st.cabeza.index = 0;

    st.rol.pQueue = shuffle(B.ROLEPLAY_PERSONAJES);
    st.rol.mQueue = shuffle(B.ROLEPLAY_METAS);
    st.rol.used=new Set();st.rol.pIdx = 0;
    st.rol.mIdx = 0;

    rebuildRetosQueue();
    st.arg.queue = shuffle(B.ARGUMENTA);
    st.arg.index = 0;
    st.ent.queue = shuffle(B.ENTREVISTAS);
    st.ent.index = 0;
    st.deb.queue = shuffle(B.DEBATES);
    st.deb.index = 0;

    rebuildTrabaQueue();
    rebuildAdivQueue();
    rebuildCuentaQueue();
  }

  function rebuildRetosQueue() {
    let pool = [];
    if (st.retos.bloque === 'todos') {
      Object.entries(B.RETOS_BLOQUES).forEach(([k, arr]) => {
        arr.forEach(item => pool.push({ ...item, bloque: k }));
      });
    } else {
      pool = (B.RETOS_BLOQUES[st.retos.bloque] || []).map(item => ({ ...item, bloque: st.retos.bloque }));
    }
    if (st.retos.nivel !== 'todos') {
      pool = pool.filter(r => String(r.nivel) === String(st.retos.nivel));
    }
    st.retos.queue = shuffle(pool);
    st.retos.index = 0;
  }

  function rebuildTrabaQueue() {
    const pool = st.traba.nivel === 'todos'
      ? B.TRABALENGUAS
      : B.TRABALENGUAS.filter(t => String(t.nivel) === String(st.traba.nivel));
    st.traba.queue = shuffle(pool);
    st.traba.index = 0;
  }

  function rebuildAdivQueue() {
    const pool = st.adiv.nivel === 'todos'
      ? B.ADIVINANZAS
      : B.ADIVINANZAS.filter(a => String(a.nivel) === String(st.adiv.nivel));
    st.adiv.queue = shuffle(pool);
    st.adiv.index = 0;
    st.adiv.showHint = false;
    st.adiv.showSol = false;
  }

  function rebuildCuentaQueue() {
    const pool = st.cuenta.tipo === 'todos'
      ? B.CUENTA_HISTORIAS
      : B.CUENTA_HISTORIAS.filter(c => c.tipo === st.cuenta.tipo);
    st.cuenta.queue = shuffle(pool);
    st.cuenta.index = 0;
  }

  function stopTimers() {
    if (st.arg.timerId) {
      clearInterval(st.arg.timerId);
      st.arg.timerId = null;
    }
    st.arg.running = false;
  }

  rebuildQueues();

  // ==================== MÓDULO 4: ¿QUÉ TENGO EN LA CABEZA? ====================
  function renderCabeza(root, ctx) {
    const c = st.cabeza;
    if (!c.queue.length) c.queue = shuffle(getCabezaPool(c.deck));
    const card = c.queue[c.index % c.queue.length];
    const totalQ = c.yesCount + c.noCount;
    const deckNames = {
      animales: '🐾 Animales (40)',
      profesiones: '👩‍🚒 Profesiones (28)',
      objetos: '🔎 Objetos (100)',
      lugares: '🗺️ Lugares (32)',
      mezcla: '🔀 Mezcla total (200)'
    };
    const modelQuestions = B.CABEZA_PREGUNTAS[card.tipo] || B.CABEZA_PREGUNTAS.animales;

    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>4. ¿Qué tengo en la cabeza?</h1>
          <p>Quien adivina no mira la pantalla y hace preguntas de <strong>SÍ o NO</strong> hasta descubrir qué le ha tocado.</p>
        </div>
        <div class="score-row">
          <span class="score-chip">❓ Preguntas: ${totalQ}</span>
          <span class="score-chip ok">👍 SÍ: ${c.yesCount}</span>
          <span class="score-chip bad">👎 NO: ${c.noCount}</span>
        </div>
      </div>

      <div class="controls-bar">
        <div class="controls-group">
          <label class="control-label" for="sel-cabeza-deck">Baraja:</label>
          <select id="sel-cabeza-deck" class="select-clean">
            ${Object.entries(deckNames).map(([k, v]) => `<option value="${k}" ${c.deck === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-cab-hide">${c.hidden ? '👁️ Mostrar carta' : '🙈 Tapar carta'}</button>
          <button type="button" class="btn btn-amber btn-sm" id="btn-cab-giant">📺 Pantalla gigante (frente / PDI)</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--amber-soft); color:var(--amber-mod); border-color:var(--amber-border);">${ctx.escapeHtml(deckNames[c.deck])}</span>
            <span class="counter-pill">Carta ${(c.index % c.queue.length) + 1} de ${c.queue.length}</span>
          </div>

          <div class="head-card-box ${c.giant ? 'giant-mode' : ''}">
            ${c.giant ? `<button type="button" class="btn btn-soft btn-sm" id="btn-cab-exit-giant" style="position:absolute; top:16px; right:16px;">✕ Salir de pantalla gigante</button>` : ''}
            ${card.img
              ? `<img src="${card.img}" alt="${ctx.escapeHtml(card.nombre)}">`
              : `<div class="head-emoji-big" aria-hidden="true">${card.icono || '❓'}</div>`
            }
            <h2 class="head-card-name">${ctx.escapeHtml(card.nombre)}</h2>
            ${c.giant ? `<div style="display:flex; gap:10px; margin-top:10px;"><button type="button" class="btn btn-ok" id="btn-cab-giant-win">🎉 ¡Acertado!</button><button type="button" class="btn btn-amber" id="btn-cab-giant-next">Siguiente carta →</button></div>` : ''}
            ${c.hidden && !c.giant ? `
              <div class="secret-curtain">
                <div class="curtain-icon" aria-hidden="true">👑</div>
                <h3>Carta oculta</h3>
                <p>Coloca la tablet mirando al grupo (o que el jugador se ponga de espaldas a la PDI) y pulsa para mostrarla.</p>
                <button type="button" class="btn btn-amber" id="btn-cab-unhide">👁️ Mostrar al grupo</button>
              </div>
            ` : ''}
          </div>

          ${c.hintLevel > 0 ? `
            <div class="challenge-box" style="background:var(--amber-soft); border-color:var(--amber-border); margin-bottom:14px;">
              <span class="challenge-tag" style="color:var(--amber-mod);">💡 Pista ${c.hintLevel} de ${card.pistas.length}</span>
              <p class="challenge-text" style="font-size:1rem;">${ctx.escapeHtml(card.pistas.slice(0, c.hintLevel).join(' · '))}</p>
            </div>
          ` : ''}

          <div class="yesno-actions">
            <div class="notebook question-log">
              <label>Mi pregunta <input id="cab-question" list="cab-models" placeholder="¿Soy un ser vivo?" maxlength="140"></label>
              <datalist id="cab-models">${modelQuestions.map(x=>`<option value="${ctx.escapeHtml(x)}"></option>`).join('')}</datalist>
              ${(c.history||[]).map(x=>`<p>${ctx.escapeHtml(x)}</p>`).join('')}
            </div>
            <button type="button" class="btn btn-ok" id="btn-cab-yes">👍 SÍ (+1 pregunta)</button>
            <button type="button" class="btn btn-danger" id="btn-cab-no">👎 NO (+1 pregunta)</button>
            <button type="button" class="btn btn-amber" id="btn-cab-win">🎉 ¡Lo adiviné!</button>
          </div>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-cab-hint" ${c.hintLevel >= card.pistas.length ? 'disabled' : ''}>💡 Dar una pista</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-cab-tts-q">🔊 Escuchar preguntas modelo</button>
            <button type="button" class="btn btn-amber" id="btn-cab-next">Siguiente carta →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div class="panel-box">
            <h3>❓ Ideas de preguntas (apoyo SÍ / NO)</h3>
            <ul class="question-bank-list">
              ${modelQuestions.map(q => `<li>${ctx.escapeHtml(q)}</li>`).join('')}
            </ul>
          </div>
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('cabeza', false)}
          ${ctx.buildEvalHtml('¿Qué tengo en la cabeza?', c.deck, `${card.nombre} (${totalQ} preguntas)`)}
        </aside>
      </div>
    `;

    root.querySelector('#sel-cabeza-deck').onchange = ev => {
      c.deck = ev.target.value;
      c.queue = shuffle(getCabezaPool(c.deck));
      c.index = 0;
      c.hintLevel = 0;
      c.history=[];c.yesCount = 0;
      c.noCount = 0;
      c.hidden = false;
      ctx.clearRecording(true);
      renderCabeza(root, ctx);
    };

    const nextCard = () => {
      c.index += 1;
      if(c.index>=c.queue.length){c.index=0;c.queue=shuffle(getCabezaPool(c.deck));}
      c.hintLevel = 0;
      c.history=[];c.yesCount = 0;
      c.noCount = 0;
      c.hidden = false;
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderCabeza(root, ctx);
    };

    const toggleHide = () => { c.hidden = !c.hidden; renderCabeza(root, ctx); };
    root.querySelector('#btn-cab-hide').onclick = toggleHide;
    const unhide = root.querySelector('#btn-cab-unhide');
    if (unhide) unhide.onclick = toggleHide;

    root.querySelector('#btn-cab-giant').onclick = () => { c.giant = true; c.hidden = false; renderCabeza(root, ctx); };
    const exitGiant = root.querySelector('#btn-cab-exit-giant');
    if (exitGiant) exitGiant.onclick = () => { c.giant = false; renderCabeza(root, ctx); };

    const winFn = () => {
      ctx.logTurn('¿Qué tengo en la cabeza?', c.deck, `Adivinado: ${card.nombre} en ${c.yesCount + c.noCount} preguntas`, c.hintLevel > 0 ? 'con_ayuda' : 'conseguido');
      ctx.playTone('ok');
      ctx.showToast(`🎉 ¡Genial! Era ${card.nombre} (${c.yesCount + c.noCount} preguntas).`);
      c.giant = false;
      nextCard();
    };

    root.querySelector('#btn-cab-yes').onclick = () => { (c.history??=[]).push((root.querySelector('#cab-question').value.trim()||'Pregunta '+(totalQ+1))+' · ✅ Sí');c.yesCount += 1; ctx.playTone('ok'); renderCabeza(root, ctx); };
    root.querySelector('#btn-cab-no').onclick = () => { (c.history??=[]).push((root.querySelector('#cab-question').value.trim()||'Pregunta '+(totalQ+1))+' · ❌ No');c.noCount += 1; ctx.playTone('click'); renderCabeza(root, ctx); };
    root.querySelector('#btn-cab-win').onclick = winFn;
    root.querySelector('#btn-cab-next').onclick = nextCard;

    const gWin = root.querySelector('#btn-cab-giant-win');
    const gNext = root.querySelector('#btn-cab-giant-next');
    if (gWin) gWin.onclick = winFn;
    if (gNext) gNext.onclick = nextCard;

    root.querySelector('#btn-cab-hint').onclick = () => {
      if (c.hintLevel < card.pistas.length) c.hintLevel += 1;
      renderCabeza(root, ctx);
    };
    root.querySelector('#btn-cab-tts-q').onclick = () => {
      ctx.speakText('Puedes preguntar cosas como: ' + modelQuestions.slice(0, 4).map(q => q.replace(/^[^\w¿]+/, '')).join(' '));
    };

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  // ==================== MÓDULO 5: ROLE-PLAY, RETOS Y DEBATE ====================
  function renderRoleplay(root, ctx) {
    const tab = st.roleplayTab;
    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>5. Role-play, Retos y Debate</h1>
          <p>Practica situaciones reales con el termómetro de formalidad, retos rápidos por bloques, entrevistas y debates SÍ/NO.</p>
        </div>
      </div>

      <div class="subtabs" role="tablist" aria-label="Submodos de Role-play y Debate">
        <button type="button" class="subtab" role="tab" data-rp-tab="rol" aria-selected="${tab === 'rol'}">🎭 Juegos de rol (400)</button>
        <button type="button" class="subtab" role="tab" data-rp-tab="retos" aria-selected="${tab === 'retos'}">⚡ Retos por bloques (48)</button>
        <button type="button" class="subtab" role="tab" data-rp-tab="debate" aria-selected="${tab === 'debate'}">⚖️ Argumenta, Entrevista y Debate (50)</button>
      </div>

      <div id="rp-subcontent"></div>
    `;

    root.querySelectorAll('[data-rp-tab]').forEach(btn => {
      btn.onclick = () => {
        stopTimers();
        ctx.clearRecording(true);
        st.roleplayTab = btn.dataset.rpTab;
        renderRoleplay(root, ctx);
      };
    });

    const box = root.querySelector('#rp-subcontent');
    if (tab === 'rol') renderSubRol(box, ctx);
    else if (tab === 'retos') renderSubRetos(box, ctx);
    else renderSubDebate(box, ctx);
  }

  function renderSubRol(container, ctx) {
    const r = st.rol;
    if (!r.pQueue.length) r.pQueue = shuffle(B.ROLEPLAY_PERSONAJES);
    if (!r.mQueue.length) r.mQueue = shuffle(B.ROLEPLAY_METAS);
    const pers = r.pQueue[r.pIdx % r.pQueue.length];
    const base=r.mQueue[r.mIdx % r.mQueue.length];
    (r.used??=new Set()).add(r.pIdx+':'+r.mIdx);
    const schoolmate=[3,13,16].includes(B.ROLEPLAY_PERSONAJES.indexOf(pers));
    const goal=B.ROLEPLAY_METAS.indexOf(base);
    const meta={...base};
    if(!schoolmate&&goal===16){
      meta.texto='Explica cómo incluirías en un juego a alguien que está solo en el recreo.';
      meta.frases=['Se me ocurre que podríamos…','¿Qué le parece si…?'];
    }
    if(goal===7&&!schoolmate){
      meta.texto='Explica por qué has olvidado algo que necesitabas para tu visita y pide una alternativa.';
      meta.frases=['Hoy he olvidado…','¿Sería posible…?'];
    }
    const scaleLabels = [
      [1, '1', 'Muy cercano'],
      [2, '2', 'Cercano'],
      [3, '3', 'Educado'],
      [4, '4', 'Formal'],
      [5, '5', 'Muy formal']
    ];

    let thermoMsg = '';
    if (r.selectedThermo > 0) {
      const diff = Math.abs(r.selectedThermo - pers.formalidad);
      if (diff <= 1) {
        thermoMsg = `✅ ¡Buen registro! Con «${pers.nombre}» encaja un nivel <strong>${pers.formalidad}/5</strong> (${pers.trato}).`;
      } else {
        thermoMsg = `💡 Pista de registro: con «${pers.nombre}» suele encajar mejor un nivel <strong>${pers.formalidad}/5</strong> (${pers.trato}). ¡Probad cómo cambia el saludo!`;
      }
    }

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-rp-next-p">🎲 Cambiar personaje</button>
          <button type="button" class="btn btn-soft btn-sm" id="btn-rp-next-m">🎲 Cambiar meta</button>
        </div>
        <button type="button" class="btn btn-rose btn-sm" id="btn-rp-both">🔀 Nueva situación</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="notebook"><details><summary>💬 Situaciones de aula</summary>
          <p>En el recreo, dos grupos quieren la misma pista. Acordad un reparto.</p>
          <p>En asamblea, convence al grupo para elegir una excursión. Escucha otra propuesta y responde.</p>
          <p>Habéis entendido de forma diferente las reglas. Explicadlas y acordad cómo seguir.</p></details></div>
          <div class="roleplay-pair">
            <article class="rp-card rp-personaje">
              <span class="rp-tag">👤 ¿Con quién hablas?</span>
              <div style="font-size:2.3rem;" aria-hidden="true">${pers.icono}</div>
              <h2 class="rp-title">${ctx.escapeHtml(pers.nombre)}</h2>
            </article>
            <article class="rp-card rp-meta">
              <span class="rp-tag">🎯 Tu meta comunicativa</span>
              <p class="rp-title" style="font-size:1.08rem; line-height:1.45;">${ctx.escapeHtml(meta.texto)}</p>
            </article>
          </div>

          <div class="thermo-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <strong style="color:var(--navy);">🌡️ Termómetro de formalidad · ¿Qué tono usas?</strong>
              <span style="font-size:0.82rem; color:var(--muted);">Toca un nivel del 1 al 5</span>
            </div>
            <div class="thermo-scale" role="group" aria-label="Nivel de formalidad">
              ${scaleLabels.map(([n, num, lbl]) => `
                <button type="button" class="thermo-btn" data-thermo="${n}" aria-pressed="${r.selectedThermo === n}">
                  <span style="font-size:1.1rem;">${num}</span>
                  <span>${lbl}</span>
                </button>
              `).join('')}
            </div>
            ${thermoMsg ? `<div class="thermo-feedback">${thermoMsg}</div>` : ''}
          </div>

          ${r.showPhrases ? `
            <div class="challenge-box" style="background:var(--rose-soft); border-color:var(--rose-border); margin-bottom:14px;">
              <span class="challenge-tag" style="color:var(--rose-mod);">💬 Fórmulas útiles para empezar</span>
              <ul class="help-steps" style="margin-top:8px; margin-bottom:0;">
                ${meta.frases.map(f => `<li>«${ctx.escapeHtml(f)}»</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <div class="action-footer">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-rp-tts">🔊 Escuchar situación</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-rp-phrases">${r.showPhrases ? 'Ocultar fórmulas' : '💬 Ver fórmulas'}</button>
            </div>
            <button type="button" class="btn btn-rose" id="btn-rp-both-bottom">Nueva situación →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('roleplay', true)}
          ${ctx.buildEvalHtml('Role-play pragmático', `Formalidad ${pers.formalidad}/5`, `${pers.nombre} — ${meta.texto}`)}
        </aside>
      </div>
    `;

    container.querySelector('#btn-rp-next-p').onclick = () => {
      r.pIdx = (r.pIdx + 1) % r.pQueue.length;
      r.selectedThermo = 0;
      ctx.playTone('click');
      renderSubRol(container, ctx);
    };
    container.querySelector('#btn-rp-next-m').onclick = () => {
      r.mIdx = (r.mIdx + 1) % r.mQueue.length;
      r.selectedThermo = 0;
      ctx.playTone('click');
      renderSubRol(container, ctx);
    };
    const both = () => {
      const left=[];
      for(let p=0;p<r.pQueue.length;p++)for(let m=0;m<r.mQueue.length;m++)
        if(!r.used.has(p+':'+m))left.push([p,m]);
      if(!left.length){r.used.clear();r.used.add(r.pIdx+':'+r.mIdx);return both();}
      [r.pIdx,r.mIdx]=left[randInt(left.length)];
      r.selectedThermo = 0;
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubRol(container, ctx);
    };
    container.querySelector('#btn-rp-both').onclick = both;
    container.querySelector('#btn-rp-both-bottom').onclick = both;
    container.querySelector('#btn-rp-phrases').onclick = () => { r.showPhrases = !r.showPhrases; renderSubRol(container, ctx); };
    container.querySelector('#btn-rp-tts').onclick = () => ctx.speakText(`Hablas con: ${pers.nombre}. Tu objetivo es: ${meta.texto}`);

    container.querySelectorAll('[data-thermo]').forEach(btn => {
      btn.onclick = () => {
        r.selectedThermo = Number(btn.dataset.thermo);
        ctx.playTone(Math.abs(r.selectedThermo - pers.formalidad) <= 1 ? 'ok' : 'click');
        renderSubRol(container, ctx);
      };
    });

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function renderSubRetos(container, ctx) {
    const rt = st.retos;
    if (!rt.queue.length) rebuildRetosQueue();
    const card = rt.queue[rt.index % rt.queue.length];
    const bloqueNames = {
      todos: 'Todos los bloques (48)',
      vocabulario: '🔤 Vocabulario e intruso',
      secuencias: '🔢 Secuencias y conectores',
      sociales: '💛 Habilidades sociales',
      define: '📘 Define y explica (036)'
    };
    const lvlStars = { 1: '⭐ Base', 2: '⭐⭐ Medio', 3: '⭐⭐⭐ Reto' };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <label class="control-label" for="sel-reto-bloque">Bloque:</label>
          <select id="sel-reto-bloque" class="select-clean">
            ${Object.entries(bloqueNames).map(([k, v]) => `<option value="${k}" ${rt.bloque === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
          <div class="seg-group">
            ${[['todos', 'Todos'], ['1', '⭐ Base'], ['2', '⭐⭐ Medio'], ['3', '⭐⭐⭐ Reto']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-rt-lvl="${k}" aria-pressed="${String(rt.nivel) === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-rose btn-sm" id="btn-rt-next-top">Siguiente reto →</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--rose-soft); color:var(--rose-mod); border-color:var(--rose-border);">${ctx.escapeHtml(bloqueNames[card.bloque])} · ${lvlStars[card.nivel]}</span>
            <span class="counter-pill">Reto ${(rt.index % rt.queue.length) + 1} de ${rt.queue.length}</span>
          </div>

          <div class="twister-card" style="background:var(--rose-soft); border-color:var(--rose-border);">
            <p class="twister-text">${ctx.escapeHtml(card.texto)}</p>
          </div>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-rt-tts">🔊 Escuchar reto</button>
            <button type="button" class="btn btn-rose" id="btn-rt-next">Otro reto →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml(card.bloque === 'secuencias' ? 'dados' : 'debate', true)}
          ${ctx.buildEvalHtml('Retos por bloques', `${card.bloque} · ${lvlStars[card.nivel]}`, card.texto)}
        </aside>
      </div>
    `;

    container.querySelector('#sel-reto-bloque').onchange = ev => {
      rt.bloque = ev.target.value;
      rebuildRetosQueue();
      ctx.clearRecording(true);
      renderSubRetos(container, ctx);
    };
    container.querySelectorAll('[data-rt-lvl]').forEach(btn => {
      btn.onclick = () => {
        rt.nivel = btn.dataset.rtLvl;
        rebuildRetosQueue();
        renderSubRetos(container, ctx);
      };
    });
    const nextRt = () => {
      rt.index += 1;
      if (rt.index >= rt.queue.length) rebuildRetosQueue();
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubRetos(container, ctx);
    };
    container.querySelector('#btn-rt-next').onclick = nextRt;
    container.querySelector('#btn-rt-next-top').onclick = nextRt;
    container.querySelector('#btn-rt-tts').onclick = () => ctx.speakText(card.texto);

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function renderSubDebate(container, ctx) {
    const mode = st.debateMode;

    const topBar = `<div class="debate-map"><span>💬 Opino que…</span><span>💡 Porque…</span><span>🌱 Por ejemplo…</span><span>🎯 En conclusión…</span></div>
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Modalidad:</span>
          <div class="seg-group">
            <button type="button" class="seg-btn" data-dm="debate" aria-pressed="${mode === 'debate'}">⚖️ Debate SÍ / NO (14)</button>
            <button type="button" class="seg-btn" data-dm="argumenta" aria-pressed="${mode === 'argumenta'}">💬 Argumenta (16)</button>
            <button type="button" class="seg-btn" data-dm="entrevista" aria-pressed="${mode === 'entrevista'}">🎤 Entrevista y Conversa (20)</button>
          </div>
        </div>
      </div>
    `;

    if (mode === 'debate') {
      const db = st.deb;
      if (!db.queue.length) db.queue = shuffle(B.DEBATES);
      const item = db.queue[db.index % db.queue.length];
      const isSi = db.stance === 'si';

      container.innerHTML = topBar + `
        <div class="stage-grid">
          <div class="stage-card">
            <div class="card-meta-row">
              <span class="badge-cat" style="background:var(--rose-soft); color:var(--rose-mod); border-color:var(--rose-border);">⚖️ Debate con postura asignada</span>
              <span class="counter-pill">Tema ${(db.index % db.queue.length) + 1} de ${db.queue.length}</span>
            </div>

            <h2 style="font-size:clamp(1.35rem, 3vw, 1.85rem); color:var(--navy); margin-bottom:14px;">${ctx.escapeHtml(item.tema)}</h2>

            <div class="debate-stance ${isSi ? 'stance-si' : 'stance-no'}">
              <span class="debate-stance-badge">${isSi ? '👍 TE TOCA DEFENDER: SÍ' : '👎 TE TOCA DEFENDER: NO'}</span>
              <p style="margin:0; font-size:1.08rem; font-weight:700; color:var(--ink);">
                ${ctx.escapeHtml(isSi ? item.si : item.no)}
              </p>
            </div>

            <div class="action-footer">
              <div style="display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-soft btn-sm" id="btn-deb-flip">🎲 Sortear SÍ / NO</button>
                <button type="button" class="btn btn-soft btn-sm" id="btn-deb-tts">🔊 Escuchar tema</button>
              </div>
              <button type="button" class="btn btn-rose" id="btn-deb-next">Otro tema de debate →</button>
            </div>
          </div>

          <aside class="side-stack">
            <div id="recorder-slot"></div>
            ${ctx.buildHelpAccordionHtml('debate', true)}
            ${ctx.buildEvalHtml('Debate SÍ/NO', isSi ? 'Postura SÍ' : 'Postura NO', item.tema)}
          </aside>
        </div>
      `;

      container.querySelector('#btn-deb-flip').onclick = () => {
        db.stance = db.stance === 'si' ? 'no' : 'si';
        ctx.playTone('click');
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-deb-next').onclick = () => {
        db.index += 1;
        if (db.index >= db.queue.length) db.queue = shuffle(B.DEBATES);
        db.stance = Math.random() < 0.5 ? 'si' : 'no';
        ctx.clearRecording(true);
        ctx.playTone('click');
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-deb-tts').onclick = () => ctx.speakText(`Tema de debate: ${item.tema}. Te toca defender: ${isSi ? item.si : item.no}`);
    } else if (mode === 'argumenta') {
      const a = st.arg;
      if (!a.queue.length) a.queue = shuffle(B.ARGUMENTA);
      const item = a.queue[a.index % a.queue.length];
      const maxDur = a.phase === 'prep' ? 60 : 120;
      const pct = Math.max(0, (a.remaining / maxDur) * 100);

      container.innerHTML = topBar + `
        <div class="stage-grid">
          <div class="stage-card">
            <div class="timer-strip">
              <div class="timer-top">
                <span class="timer-clock ${a.remaining <= 10 ? 'urgent' : ''}" id="arg-clock">
                  ${a.phase === 'prep' ? '🧠 Preparo' : '🎤 Expongo'} · ${ctx.formatSec(a.remaining)}
                </span>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-soft btn-sm" id="btn-arg-phase">
                    ${a.phase === 'prep' ? 'Pasar a Expongo (2 min)' : 'Volver a Preparo (1 min)'}
                  </button>
                  <button type="button" class="btn btn-rose btn-sm" id="btn-arg-toggle">${a.running ? '⏸️ Pausar' : '▶️ Iniciar'}</button>
                </div>
              </div>
              <div class="timer-bar-track"><div class="timer-bar-fill" id="arg-bar" style="width:${pct}%; background:var(--rose-mod);"></div></div>
            </div>

            <div class="card-meta-row">
              <span class="badge-cat" style="background:var(--rose-soft); color:var(--rose-mod); border-color:var(--rose-border);">💬 Argumenta · ${'⭐'.repeat(item.nivel)}</span>
              <span class="counter-pill">Pregunta ${(a.index % a.queue.length) + 1} de ${a.queue.length}</span>
            </div>

            <div class="twister-card" style="background:var(--rose-soft); border-color:var(--rose-border);">
              <p class="twister-text">${ctx.escapeHtml(item.pregunta)}</p>
            </div>

            <div class="action-footer">
              <button type="button" class="btn btn-soft btn-sm" id="btn-arg-tts">🔊 Escuchar pregunta</button>
              <button type="button" class="btn btn-rose" id="btn-arg-next">Siguiente pregunta →</button>
            </div>
          </div>

          <aside class="side-stack">
            <div id="recorder-slot"></div>
            ${ctx.buildHelpAccordionHtml('debate', true)}
            ${ctx.buildEvalHtml('Argumenta', '⭐'.repeat(item.nivel), item.pregunta)}
          </aside>
        </div>
      `;

      container.querySelector('#btn-arg-phase').onclick = () => {
        stopTimers();
        a.phase = a.phase === 'prep' ? 'talk' : 'prep';
        a.remaining = a.phase === 'prep' ? 60 : 120;
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-arg-toggle').onclick = () => {
        if (a.running) {
          stopTimers();
          renderSubDebate(container, ctx);
          return;
        }
        if (a.remaining <= 0) a.remaining = a.phase === 'prep' ? 60 : 120;
        a.running = true;
        a.timerId = setInterval(() => {
          a.remaining -= 1;
          const clk = container.querySelector('#arg-clock');
          const bar = container.querySelector('#arg-bar');
          if (clk) clk.textContent = `${a.phase === 'prep' ? '🧠 Preparo' : '🎤 Expongo'} · ${ctx.formatSec(Math.max(0, a.remaining))}`;
          if (bar) bar.style.width = `${Math.max(0, (a.remaining / (a.phase === 'prep' ? 60 : 120)) * 100)}%`;
          if (a.remaining <= 0) {
            stopTimers();
            ctx.playTone('time');
            ctx.showToast(a.phase === 'prep' ? '⏰ ¡Preparación lista! Pulsa «Pasar a Expongo».' : '⏰ ¡Tiempo de exposición completado!');
            renderSubDebate(container, ctx);
          }
        }, 1000);
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-arg-next').onclick = () => {
        stopTimers();
        a.index += 1;
        if (a.index >= a.queue.length) a.queue = shuffle(B.ARGUMENTA);
        a.phase = 'prep';
        a.remaining = 60;
        ctx.clearRecording(true);
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-arg-tts').onclick = () => ctx.speakText(item.pregunta);
    } else {
      const e = st.ent;
      if (!e.queue.length) e.queue = shuffle(B.ENTREVISTAS);
      const item = e.queue[e.index % e.queue.length];
      const isEnt = item.tipo === 'entrevista';

      container.innerHTML = topBar + `
        <div class="stage-grid">
          <div class="stage-card">
            <div class="card-meta-row">
              <span class="badge-cat" style="background:var(--indigo-soft); color:var(--indigo); border-color:var(--indigo-border);">${isEnt ? '🎤 Rol de Periodista' : '🗣️ Conversación en pareja'}</span>
              <span class="counter-pill">Tarjeta ${(e.index % e.queue.length) + 1} de ${e.queue.length}</span>
            </div>

            <div style="background:var(--indigo-soft); border:2px solid var(--indigo-border); border-radius:18px; padding:24px; text-align:center; margin-bottom:16px;">
              <div style="font-size:3rem; margin-bottom:6px;" aria-hidden="true">${item.icono}</div>
              <h2 style="margin:0 0 8px; color:var(--navy);">${ctx.escapeHtml(item.titulo)}</h2>
              <p style="margin:0; color:var(--ink);">${ctx.escapeHtml(item.pista)}</p>
            </div>

            <ul class="steps-list">
              <li>1. Saluda y presenta quién eres (periodista o compañero/a).</li>
              <li>2. Haz al menos 3 preguntas abiertas: <strong>¿Qué...? · ¿Cómo...? · ¿Por qué...?</strong></li>
              <li>3. Escucha con atención, mira a la persona y despídete con cortesía.</li>
            </ul>

            <div class="action-footer">
              <button type="button" class="btn btn-soft btn-sm" id="btn-ent-tts">🔊 Escuchar propuesta</button>
              <button type="button" class="btn btn-indigo" id="btn-ent-next">Siguiente tarjeta →</button>
            </div>
          </div>

          <aside class="side-stack">
            <div id="recorder-slot"></div>
            ${ctx.buildHelpAccordionHtml('roleplay', true)}
            ${ctx.buildEvalHtml(isEnt ? 'Entrevista' : 'Conversación', 'Parejas', item.titulo)}
          </aside>
        </div>
      `;

      container.querySelector('#btn-ent-next').onclick = () => {
        e.index += 1;
        if (e.index >= e.queue.length) e.queue = shuffle(B.ENTREVISTAS);
        ctx.clearRecording(true);
        ctx.playTone('click');
        renderSubDebate(container, ctx);
      };
      container.querySelector('#btn-ent-tts').onclick = () => ctx.speakText(`${item.titulo}. ${item.pista}`);
    }

    container.querySelectorAll('[data-dm]').forEach(btn => {
      btn.onclick = () => {
        stopTimers();
        ctx.clearRecording(true);
        st.debateMode = btn.dataset.dm;
        renderSubDebate(container, ctx);
      };
    });

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  // ==================== MÓDULO 6: CUENTA Y RECITA ====================
  function renderRecita(root, ctx) {
    const tab = st.recitaTab;
    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>6. Cuenta y recita</h1>
          <p>Trabaja la articulación, el ritmo, la memoria y la expresividad oral con trabalenguas, adivinanzas, poemas e historias.</p>
        </div>
      </div>

      <div class="subtabs" role="tablist" aria-label="Submodos de Cuenta y recita">
        <button type="button" class="subtab" role="tab" data-rec-tab="trabalenguas" aria-selected="${tab === 'trabalenguas'}">👅 Trabalenguas (20)</button>
        <button type="button" class="subtab" role="tab" data-rec-tab="adivinanzas" aria-selected="${tab === 'adivinanzas'}">❓ Adivinanzas (24)</button>
        <button type="button" class="subtab" role="tab" data-rec-tab="poemas" aria-selected="${tab === 'poemas'}">📜 Poemas (12)</button>
        <button type="button" class="subtab" role="tab" data-rec-tab="cuenta" aria-selected="${tab === 'cuenta'}">💬 Anécdotas y chistes (18)</button>
      </div>

      <div id="recita-subcontent"></div>
    `;

    root.querySelectorAll('[data-rec-tab]').forEach(btn => {
      btn.onclick = () => {
        ctx.clearRecording(true);
        st.recitaTab = btn.dataset.recTab;
        renderRecita(root, ctx);
      };
    });

    const box = root.querySelector('#recita-subcontent');
    if (tab === 'trabalenguas') renderSubTraba(box, ctx);
    else if (tab === 'adivinanzas') renderSubAdiv(box, ctx);
    else if (tab === 'poemas') renderSubPoemas(box, ctx);
    else renderSubCuenta(box, ctx);
  }

  function renderSubTraba(container, ctx) {
    const tr = st.traba;
    if (!tr.queue.length) rebuildTrabaQueue();
    const item = tr.queue[tr.index % tr.queue.length];
    const rates = { lento: 0.72, normal: 0.96, rapido: 1.18 };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Dificultad:</span>
          <div class="seg-group">
            ${[['todos', 'Todos (20)'], ['1', '⭐ Corto'], ['2', '⭐⭐ Medio'], ['3', '⭐⭐⭐ Reto']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-tr-lvl="${k}" aria-pressed="${String(tr.nivel) === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-emerald btn-sm" id="btn-tr-next-top">Otro trabalenguas →</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--emerald-soft); color:var(--emerald-mod); border-color:var(--emerald-border);">🎯 Fonema (AL): ${ctx.escapeHtml(item.fonema)} · ${'⭐'.repeat(item.nivel)}</span>
            <span class="counter-pill">Trabalenguas ${(tr.index % tr.queue.length) + 1} de ${tr.queue.length}</span>
          </div>

          <div class="twister-card">
            <p class="twister-text">${ctx.escapeHtml(item.texto)}</p>
            <div class="speed-pills" role="group" aria-label="Velocidad de práctica">
              <button type="button" class="speed-pill" data-tr-speed="lento" aria-pressed="${tr.speed === 'lento'}">🐢 1. Lento y claro</button>
              <button type="button" class="speed-pill" data-tr-speed="normal" aria-pressed="${tr.speed === 'normal'}">🚶 2. Ritmo normal</button>
              <button type="button" class="speed-pill" data-tr-speed="rapido" aria-pressed="${tr.speed === 'rapido'}">🐇 3. ¡Reto rápido!</button>
            </div>
          </div>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-tr-tts">🔊 Escuchar modelo (${tr.speed})</button>
            <button type="button" class="btn btn-emerald" id="btn-tr-next">Siguiente trabalenguas →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('recita', true)}
          ${ctx.buildEvalHtml('Trabalenguas', `${item.fonema} · ${tr.speed}`, item.texto.slice(0, 60))}
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-tr-lvl]').forEach(btn => {
      btn.onclick = () => { tr.nivel = btn.dataset.trLvl; rebuildTrabaQueue(); renderSubTraba(container, ctx); };
    });
    container.querySelectorAll('[data-tr-speed]').forEach(btn => {
      btn.onclick = () => { tr.speed = btn.dataset.trSpeed; renderSubTraba(container, ctx); };
    });
    const nextTr = () => {
      tr.index += 1;
      if (tr.index >= tr.queue.length) rebuildTrabaQueue();
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubTraba(container, ctx);
    };
    container.querySelector('#btn-tr-next').onclick = nextTr;
    container.querySelector('#btn-tr-next-top').onclick = nextTr;
    container.querySelector('#btn-tr-tts').onclick = () => ctx.speakText(item.texto, rates[tr.speed] || 0.94);

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function renderSubAdiv(container, ctx) {
    const ad = st.adiv;
    if (!ad.queue.length) rebuildAdivQueue();
    const item = ad.queue[ad.index % ad.queue.length];

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Nivel:</span>
          <div class="seg-group">
            ${[['todos', 'Todas (24)'], ['1', '⭐ Base'], ['2', '⭐⭐ Medio'], ['3', '⭐⭐⭐ Reto']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-ad-lvl="${k}" aria-pressed="${String(ad.nivel) === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-emerald btn-sm" id="btn-ad-next-top">Otra adivinanza →</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--emerald-soft); color:var(--emerald-mod); border-color:var(--emerald-border);">❓ Adivinanza · ${'⭐'.repeat(item.nivel)}</span>
            <span class="counter-pill">Adivinanza ${(ad.index % ad.queue.length) + 1} de ${ad.queue.length}</span>
          </div>

          <div class="twister-card">
            <p class="twister-text">${ctx.escapeHtml(item.texto)}</p>
          </div>

          ${ad.showHint ? `
            <div class="challenge-box" style="background:var(--warn-soft); border-color:#f0cf88; margin-bottom:14px;">
              <span class="challenge-tag" style="color:var(--warn);">💡 Pista</span>
              <p class="challenge-text" style="font-size:1rem;">${ctx.escapeHtml(item.pista)}</p>
            </div>
          ` : ''}

          ${ad.showSol ? `<div class="riddle-solution">✅ Solución: ${ctx.escapeHtml(item.solucion)}</div>` : ''}

          <div class="action-footer">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-ad-tts">🔊 Escuchar</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-ad-hint">${ad.showHint ? 'Ocultar pista' : '💡 Pista'}</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-ad-sol">${ad.showSol ? 'Ocultar solución' : '👁️ Ver solución'}</button>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-ok" id="btn-ad-win">✓ ¡Adivinada!</button>
              <button type="button" class="btn btn-emerald" id="btn-ad-next">Siguiente →</button>
            </div>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('recita', false)}
          ${ctx.buildEvalHtml('Adivinanzas', '⭐'.repeat(item.nivel), item.solucion)}
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-ad-lvl]').forEach(btn => {
      btn.onclick = () => { ad.nivel = btn.dataset.adLvl; rebuildAdivQueue(); renderSubAdiv(container, ctx); };
    });
    container.querySelector('#btn-ad-hint').onclick = () => { ad.showHint = !ad.showHint; renderSubAdiv(container, ctx); };
    container.querySelector('#btn-ad-sol').onclick = () => { ad.showSol = !ad.showSol; renderSubAdiv(container, ctx); };
    container.querySelector('#btn-ad-tts').onclick = () => ctx.speakText(item.texto);

    const nextAd = () => {
      ad.index += 1;
      if (ad.index >= ad.queue.length) rebuildAdivQueue();
      ad.showHint = false;
      ad.showSol = false;
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubAdiv(container, ctx);
    };
    container.querySelector('#btn-ad-next').onclick = nextAd;
    container.querySelector('#btn-ad-next-top').onclick = nextAd;
    container.querySelector('#btn-ad-win').onclick = () => {
      ad.showSol = true;
      ctx.logTurn('Adivinanzas', '⭐'.repeat(item.nivel), `Acertada: ${item.solucion}`, ad.showHint ? 'con_ayuda' : 'conseguido');
      ctx.playTone('ok');
      ctx.showToast(`✅ ¡Correcto! Era: ${item.solucion}`);
      renderSubAdiv(container, ctx);
    };

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function renderSubPoemas(container, ctx) {
    const pm = st.poema;
    const item = B.POEMAS[pm.index % B.POEMAS.length];

    const formatVerse = v => {
      if (!pm.showPauses) return ctx.escapeHtml(v.replace(/\s*\/\/?\s*/g, ' '));
      return ctx.escapeHtml(v).replace(/\/\/|\//g, m => (
        m === '//'
          ? '<span class="pause-mark" title="Pausa larga">//</span>'
          : '<span class="pause-mark" title="Pausa corta">/</span>'
      ));
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <label class="control-label" for="sel-poema">Poema:</label>
          <select id="sel-poema" class="select-clean">
            ${B.POEMAS.map((p, i) => `<option value="${i}" ${pm.index === i ? 'selected' : ''}>${i + 1}. ${ctx.escapeHtml(p.titulo)} (${ctx.escapeHtml(p.autor)})</option>`).join('')}
          </select>
        </div>
        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-poema-pauses">${pm.showPauses ? '👁️ Ocultar marcas de pausa' : '🫁 Mostrar marcas de pausa (/)'}</button>
          <button type="button" class="btn btn-emerald btn-sm" id="btn-poema-next-top">Siguiente poema →</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="poem-sheet">
            <h2 class="poem-title">${ctx.escapeHtml(item.titulo)}</h2>
            <p class="poem-author">${ctx.escapeHtml(item.autor)}</p>
            <div class="poem-verses">
              ${item.versos.map(v => `<p>${formatVerse(v)}</p>`).join('')}
            </div>
          </div>

          <div class="challenge-box" style="background:var(--emerald-soft); border-color:var(--emerald-border); margin-bottom:14px;">
            <span class="challenge-tag" style="color:var(--emerald-mod);">🎭 Consejo de expresividad</span>
            <p class="challenge-text" style="font-size:1rem;">${ctx.escapeHtml(item.consejo)}</p>
          </div>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-poema-tts">🔊 Escuchar poema</button>
            <button type="button" class="btn btn-emerald" id="btn-poema-next">Siguiente poema →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('recita', true)}
          ${ctx.buildEvalHtml('Recital de poemas', item.autor, item.titulo)}
        </aside>
      </div>
    `;

    container.querySelector('#sel-poema').onchange = ev => {
      pm.index = Number(ev.target.value);
      ctx.clearRecording(true);
      renderSubPoemas(container, ctx);
    };
    container.querySelector('#btn-poema-pauses').onclick = () => { pm.showPauses = !pm.showPauses; renderSubPoemas(container, ctx); };
    const nextPm = () => {
      pm.index = (pm.index + 1) % B.POEMAS.length;
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubPoemas(container, ctx);
    };
    container.querySelector('#btn-poema-next').onclick = nextPm;
    container.querySelector('#btn-poema-next-top').onclick = nextPm;
    container.querySelector('#btn-poema-tts').onclick = () => {
      const clean = item.versos.map(v => v.replace(/\s*\/\/?\s*/g, ', ')).join('. ');
      ctx.speakText(`${item.titulo}, de ${item.autor}. ${clean}`, 0.88);
    };

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function renderSubCuenta(container, ctx) {
    const cu = st.cuenta;
    if (!cu.queue.length) rebuildCuentaQueue();
    const item = cu.queue[cu.index % cu.queue.length];
    const tipoLabels = { todos: 'Todas (18)', anecdote: 'Anécdotas', anecdota: '😄 Anécdotas (6)', recuerdo: '💭 Recuerdos (6)', chiste: '🤡 Chistes (6)' };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Tipo:</span>
          <div class="seg-group">
            ${[['todos', 'Todas (18)'], ['anecdota', '😄 Anécdotas'], ['recuerdo', '💭 Recuerdos'], ['chiste', '🤡 Chistes']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-cu-tipo="${k}" aria-pressed="${cu.tipo === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-emerald btn-sm" id="btn-cu-next-top">Siguiente tarjeta →</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--emerald-soft); color:var(--emerald-mod); border-color:var(--emerald-border);">${ctx.escapeHtml(tipoLabels[item.tipo] || 'Cuenta')}</span>
            <span class="counter-pill">Tarjeta ${(cu.index % cu.queue.length) + 1} de ${cu.queue.length}</span>
          </div>

          <div style="background:var(--emerald-soft); border:2px solid var(--emerald-border); border-radius:18px; padding:22px; text-align:center; margin-bottom:16px;">
            <div style="font-size:2.8rem; margin-bottom:6px;" aria-hidden="true">${item.icono}</div>
            <h2 style="margin:0 0 8px; color:var(--navy);">${ctx.escapeHtml(item.titulo)}</h2>
            ${item.texto ? `<p style="margin:0; font-size:1.12rem; font-weight:700; color:var(--ink);">${ctx.escapeHtml(item.texto)}</p>` : ''}
          </div>

          <ul class="steps-list">
            ${item.preguntas.map((p, i) => `<li>${i + 1}. ${ctx.escapeHtml(p)}</li>`).join('')}
          </ul>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-cu-tts">🔊 Escuchar propuesta</button>
            <button type="button" class="btn btn-emerald" id="btn-cu-next">Otra propuesta →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${ctx.buildHelpAccordionHtml('recita', false)}
          ${ctx.buildEvalHtml('Cuenta una historia', item.tipo, item.titulo)}
        </aside>
      </div>
    `;

    container.querySelectorAll('[data-cu-tipo]').forEach(btn => {
      btn.onclick = () => { cu.tipo = btn.dataset.cuTipo; rebuildCuentaQueue(); ctx.clearRecording(true); renderSubCuenta(container, ctx); };
    });
    const nextCu = () => {
      cu.index += 1;
      if (cu.index >= cu.queue.length) rebuildCuentaQueue();
      ctx.clearRecording(true);
      ctx.playTone('click');
      renderSubCuenta(container, ctx);
    };
    container.querySelector('#btn-cu-next').onclick = nextCu;
    container.querySelector('#btn-cu-next-top').onclick = nextCu;
    container.querySelector('#btn-cu-tts').onclick = () => ctx.speakText(`${item.titulo}. ${item.texto || ''} ${item.preguntas.join(' ')}`);

    ctx.renderRecorderBox();
    ctx.bindEvalEvents();
  }

  function randomizeOnEnter(view) {
    if (view === 'cabeza') {
      st.cabeza.index = randInt(Math.max(1, st.cabeza.queue.length));
      st.cabeza.hintLevel = 0;
      st.cabeza.history=[];st.cabeza.yesCount = 0;
      st.cabeza.noCount = 0;
      st.cabeza.hidden = false;
    } else if (view === 'roleplay') {
      st.rol.used=new Set();st.rol.pIdx = randInt(Math.max(1, st.rol.pQueue.length));
      st.rol.mIdx = randInt(Math.max(1, st.rol.mQueue.length));
      st.rol.selectedThermo = 0;
      st.retos.index = randInt(Math.max(1, st.retos.queue.length));
      st.arg.index = randInt(Math.max(1, st.arg.queue.length));
      st.ent.index = randInt(Math.max(1, st.ent.queue.length));
      st.deb.index = randInt(Math.max(1, st.deb.queue.length));
      st.deb.stance = randInt(2) === 0 ? 'si' : 'no';
    } else if (view === 'recita') {
      st.traba.index = randInt(Math.max(1, st.traba.queue.length));
      st.adiv.index = randInt(Math.max(1, st.adiv.queue.length));
      st.adiv.showHint = false;
      st.adiv.showSol = false;
      st.poema.index = randInt(Math.max(1, B.POEMAS.length));
      st.cuenta.index = randInt(Math.max(1, st.cuenta.queue.length));
    }
  }

  return {
    renderCabeza,
    renderRoleplay,
    renderRecita,
    rebuildQueues,
    randomizeOnEnter,
    stopTimers
  };
})();
