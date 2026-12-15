/* ==========================================================================
   Taller de Expresión Oral · Lógica interactiva (Fase 1)
   Módulo 1: Describe y adivina (Escenas · Objetos · Quién es quién · Guías)
   Módulo 2: Palabras prohibidas (Tabú escolar · 3 niveles · 114 tarjetas)
   Módulo 3: Dados de historias (Story Cubes · 6 dados · 36 caras · 20 giros)
   + Grabadora efímera local · TTS es-ES · Semáforo DUA · Exportación CSV
   ========================================================================== */

(() => {
  'use strict';

  const B = window.BANCOS_ORAL;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------------- UTILIDADES ----------------
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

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

  function speakText(text, rate = 0.94) {
    if (!('speechSynthesis' in window)) {
      showToast('Este navegador no dispone de lectura en voz alta.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(String(text || ''));
      utter.lang = 'es-ES';
      utter.rate = rate;
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => /^es[-_]?ES/i.test(v.lang)) || voices.find(v => /^es/i.test(v.lang));
      if (esVoice) utter.voice = esVoice;
      window.speechSynthesis.speak(utter);
    } catch {
      showToast('No se pudo activar la lectura en voz alta.');
    }
  }

  function playTone(type) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === 'ok') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'bad') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.setValueAtTime(185, now + 0.1);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
      } else if (type === 'time') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(440, now + 0.16);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.start(now);
        osc.stop(now + 0.4);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(390, now);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.13);
      }
      setTimeout(() => ctx.close().catch(() => {}), 500);
    } catch {
      // Silencio si el navegador bloquea Web Audio
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#app-toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  // ---------------- PUENTE COMPATIBLE CON MI-AULA ----------------
  function reportToPortal(entry) {
    try {
      if (window.Aula && typeof window.Aula.attempt === 'function') {
        const modeName = entry.modulo || 'Expresión oral';
        if (typeof window.Aula.activate === 'function') window.Aula.activate(modeName);
        if (typeof window.Aula.begin === 'function') {
          window.Aula.begin(modeName, entry.detalle, entry.nivel || '');
        }
        if (entry.resultado === 'con_ayuda' && typeof window.Aula.hint === 'function') {
          window.Aula.hint(modeName);
        }
        const ok = entry.resultado === 'conseguido' || entry.resultado === 'con_ayuda';
        const ans = entry.etiquetas.length ? `${entry.resultado} (${entry.etiquetas.join(', ')})` : entry.resultado;
        window.Aula.attempt(modeName, ok, ans);
      }
    } catch {
      // Sin puente externo en modo prototipo
    }
  }

  // ---------------- ESTADO GLOBAL DE LA APP ----------------
  const STORAGE_PREFS = 'oral-taller:prefs-v1';
  const STORAGE_STUDENTS = 'oral-taller:students-v1';

  const defaultStudents = ['3.º A · Alumno 1', '3.º A · Alumno 2', '3.º A · Alumno 3', '4.º A · Alumno 1', '4.º A · Alumno 2', '4.º A · Alumno 3', '4.º A · Alumno 4'];

  function loadJson(key, fallback) {
    try {
      const val = JSON.parse(localStorage.getItem(key) || 'null');
      return val ?? fallback;
    } catch {
      return fallback;
    }
  }

  const savedPrefs = loadJson(STORAGE_PREFS, { dua: false, pdi: false });
  const savedStudentData = loadJson(STORAGE_STUDENTS, { list: defaultStudents, active: [] });

  const state = {
    view: 'home', // 'home' | 'describe' | 'tabu' | 'dados'
    dua: !!savedPrefs.dua,
    pdi: !!savedPrefs.pdi,
    studentList: Array.isArray(savedStudentData.list) && savedStudentData.list.length ? savedStudentData.list : defaultStudents,
    activeStudents: Array.isArray(savedStudentData.active) ? savedStudentData.active : [],

    // Registro de la sesión actual
    sessionLog: [],
    evalChecks: { claro: false, frases: false, respeto: false },

    // Módulo 1: Describe y adivina
    describeTab: 'escenas', // 'escenas' | 'objetos' | 'avatares' | 'guias'
    escenas: {
      cat: 'todas',
      retoNivel: 'todos',
      queue: [],
      index: 0,
      retoQueue: [],
      retoIndex: 0,
      showWords: true,
      showTitle: false
    },
    objetos: {
      cat: 'todos',
      queue: [],
      index: 0,
      hidden: false,
      showName: false,
      showHint: false
    },
    avatares: {
      count: 8, // 6, 8 o 12
      board: [],
      targetId: null,
      eliminated: new Set(),
      solved: false
    },
    guias: {
      tipo: 'todos', // 'todos' | 'lugar' | 'persona'
      queue: [],
      index: 0
    },

    // Módulo 2: Palabras prohibidas (Tabú)
    tabu: {
      nivel: 2, // 1, 2, 3
      teams:1, scores:[0,0,0,0], player:0, failed:new Set(), filter:'Todo',queues: {0:[], 1: [], 2: [], 3: [] },
      indices: {0:0, 1: 0, 2: 0, 3: 0 },
      hidden: false,
      showHint: false,
      duration: 45, // 0 = libre, 30, 45, 60
      remaining: 45,
      running: false,
      timerId: null,
      stats: { ok: 0, bad: 0, skip: 0 }
    },

    // Módulo 3: Dados de historias (Story Cubes)
    dados: {
      count: 4, // 3, 4, 5, 6
      rolled: [], // [{ dieId, dieName, color, bg, faceIdx, locked }]
      showLabels: true,
      twist: '',
      twistQueue: [],
      twistIdx: 0,
      isRolling: false
    },

    // Grabadora de voz efímera (solo local)
    rec: {
      recording: false,
      mediaRecorder: null,
      stream: null,
      chunks: [],
      audioUrl: null,
      seconds: 0,
      timerId: null,
      error: ''
    }
  };

  // ---------------- INICIALIZACIÓN DE MAZOS SIN REPETICIÓN ----------------
  function buildEscenasQueue() {
    const pool = state.escenas.cat === 'todas'
      ? B.ESCENAS
      : B.ESCENAS.filter(e => e.cat === state.escenas.cat);
    state.escenas.queue = shuffle(pool);
    state.escenas.index = 0;
  }

  function buildRetosQueue() {
    const pool = state.escenas.retoNivel === 'todos'
      ? B.RETOS_ESCENAS
      : B.RETOS_ESCENAS.filter(r => String(r.nivel) === String(state.escenas.retoNivel));
    state.escenas.retoQueue = shuffle(pool);
    state.escenas.retoIndex = 0;
  }

  function buildObjetosQueue() {
    const pool = state.objetos.cat === 'todos'
      ? B.OBJETOS
      : B.OBJETOS.filter(o => o.cat === state.objetos.cat);
    state.objetos.queue = shuffle(pool);
    state.objetos.index = 0;
    state.objetos.hidden = false;
    state.objetos.showName = false;
    state.objetos.showHint = false;
  }

  function buildAvataresBoard() {
    const board = shuffle(B.AVATARES).slice(0, state.avatares.count);
    const target = board[Math.floor(Math.random() * board.length)];
    state.avatares.board = board;
    state.avatares.targetId = target.id;
    state.avatares.eliminated = new Set();
    state.avatares.solved = false;
  }

  function buildGuiasQueue() {
    const pool = state.guias.tipo === 'todos'
      ? B.GUIAS_DESCRIBE
      : B.GUIAS_DESCRIBE.filter(g => g.tipo === state.guias.tipo);
    state.guias.queue = shuffle(pool);
    state.guias.index = 0;
  }

  function buildTabuQueue(nivel) {
    const t=state.tabu;
    let pool=B.TABU[nivel].filter(c=>t.filter==='Todo'||(t.filter==='Repaso'?t.failed.has(c):(c.category||'Propias')===t.filter));
    if(!pool.length){pool=B.TABU[nivel];t.filter='Todo';}
    t.queues[nivel]=shuffle(pool);
    state.tabu.indices[nivel] = 0;
  }

  function initDados(keepLocked = false) {
    const count = state.dados.count;
    if (keepLocked && state.dados.rolled.length === count) {
      state.dados.rolled = state.dados.rolled.map(item => {
        if (item.locked) return item;
        const die = [...B.DADOS,...OralBank.dice].find(d => d.id === item.dieId);
        return { ...item, faceIdx: Math.floor(Math.random() * die.caras.length) };
      });
    } else {
      const selectedDice = (state.dados.thematic?OralBank.dice:shuffle(B.DADOS)).slice(0, count);
      state.dados.rolled = selectedDice.map(d => ({
        dieId: d.id,
        dieName: d.nombre,
        color: d.color,
        bg: d.bg,
        faceIdx: Math.floor(Math.random() * d.caras.length),
        locked: false
      }));
    }
  }

  function initTwistQueue() {
    state.dados.twistQueue = shuffle(B.GIROS_HISTORIA);
    state.dados.twistIdx = 0;
  }

  // Inicializar todos los mazos
  buildEscenasQueue();
  buildRetosQueue();
  buildObjetosQueue();
  buildAvataresBoard();
  buildGuiasQueue();
  buildTabuQueue(1);
  buildTabuQueue(2);
  buildTabuQueue(3);
  initDados(false);
  initTwistQueue();

  // ---------------- GRABADORA DE VOZ EFÍMERA (LOCAL · SIN SERVIDOR) ----------------
  function clearRecording(silent = true) {
    if (state.rec.timerId) {
      clearInterval(state.rec.timerId);
      state.rec.timerId = null;
    }
    if (state.rec.mediaRecorder && state.rec.recording) {
      try { state.rec.mediaRecorder.stop(); } catch {}
    }
    if (state.rec.stream) {
      state.rec.stream.getTracks().forEach(t => t.stop());
      state.rec.stream = null;
    }
    if (state.rec.audioUrl) {
      URL.revokeObjectURL(state.rec.audioUrl);
      state.rec.audioUrl = null;
    }
    state.rec.recording = false;
    state.rec.chunks = [];
    state.rec.seconds = 0;
    state.rec.error = '';
    if (!silent) renderRecorderBox();
  }

  async function startRecording() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      state.rec.error = 'Este navegador o dispositivo no permite grabar audio aquí.';
      renderRecorderBox();
      return;
    }
    clearRecording(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.rec.stream = stream;
      state.rec.chunks = [];
      const mr = new MediaRecorder(stream);
      state.rec.mediaRecorder = mr;
      mr.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) state.rec.chunks.push(ev.data);
      };
      mr.onstop = () => {
        if (state.rec.chunks.length) {
          const blob = new Blob(state.rec.chunks, { type: mr.mimeType || 'audio/webm' });
          state.rec.audioUrl = URL.createObjectURL(blob);
        }
        if (state.rec.stream) {
          state.rec.stream.getTracks().forEach(t => t.stop());
          state.rec.stream = null;
        }
        state.rec.recording = false;
        if (state.rec.timerId) {
          clearInterval(state.rec.timerId);
          state.rec.timerId = null;
        }
        renderRecorderBox();
      };
      mr.start();
      state.rec.recording = true;
      state.rec.seconds = 0;
      state.rec.error = '';
      state.rec.timerId = setInterval(() => {
        state.rec.seconds += 1;
        const clk = $('#rec-clock');
        if (clk) clk.textContent = formatSec(state.rec.seconds);
        if (state.rec.seconds >= 120) stopRecording();
      }, 1000);
      renderRecorderBox();
    } catch {
      state.rec.error = 'Permiso de micrófono denegado o no disponible. Puedes seguir usando la app normalmente.';
      state.rec.recording = false;
      renderRecorderBox();
    }
  }

  function stopRecording() {
    if (state.rec.mediaRecorder && state.rec.recording) {
      try { state.rec.mediaRecorder.stop(); } catch {}
    }
  }

  function formatSec(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  function renderRecorderBox() {
    const slot = $('#recorder-slot');
    if (!slot) return;
    const r = state.rec;
    slot.innerHTML = `
      <div class="recorder-box ${r.recording ? 'is-recording' : ''}">
        <div class="recorder-head">
          <span class="recorder-title">
            ${r.recording ? '<span class="rec-dot" aria-hidden="true"></span> Grabando voz...' : '🎙️ Grabar y escucharme'}
          </span>
          <strong id="rec-clock" style="font-variant-numeric: tabular-nums;">${formatSec(r.seconds)}</strong>
        </div>
        <p class="recorder-privacy">Solo se escucha en este dispositivo. Se borra al cambiar de tarjeta.</p>
        <div class="recorder-controls">
          ${r.recording
            ? `<button type="button" class="btn btn-danger btn-sm" id="btn-rec-stop">⏹️ Parar</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="btn-rec-start">🎙️ ${r.audioUrl ? 'Grabar otra vez' : 'Grabar'}</button>`
          }
          ${r.audioUrl && !r.recording
            ? `<button type="button" class="btn btn-soft btn-sm" id="btn-rec-clear">🗑️ Borrar</button>`
            : ''
          }
        </div>
        ${r.audioUrl && !r.recording
          ? `<audio class="recorder-audio" controls src="${r.audioUrl}"></audio>`
          : ''
        }
        ${r.error ? `<p class="recorder-msg" style="color: var(--danger);">${escapeHtml(r.error)}</p>` : ''}
      </div>
    `;
    const btnStart = $('#btn-rec-start', slot);
    const btnStop = $('#btn-rec-stop', slot);
    const btnClear = $('#btn-rec-clear', slot);
    if (btnStart) btnStart.onclick = startRecording;
    if (btnStop) btnStop.onclick = stopRecording;
    if (btnClear) btnClear.onclick = () => clearRecording(false);
  }

  // ---------------- SEMÁFORO / DIANA Y REGISTRO DE TURNO ----------------
  function logTurn(modulo, nivel, detalle, resultado) {
    const etiquetas = [];
    const rubric=$('#eval-panel');
    if(rubric&&rubric.dataset.mod===modulo){
      const grades=[...rubric.querySelectorAll('select')];
      if(grades.slice(1).some(f=>f.selectedIndex))etiquetas.push(grades[0].value,...grades.slice(1).filter(f=>f.selectedIndex).map(f=>f.dataset.criterion+' · '+f.value));
    }
    if (state.evalChecks.claro) etiquetas.push('Claro');
    if (state.evalChecks.frases) etiquetas.push('Frases completas');
    if (state.evalChecks.respeto) etiquetas.push('Buena idea / respeto');

    const entry = {
      hora: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      fechaIso: new Date().toISOString(),
      alumnos: state.activeStudents.length ? state.activeStudents.join(', ') : 'Práctica libre',
      modulo,
      nivel: nivel || '',
      detalle,
      resultado, // 'conseguido' | 'con_ayuda' | 'repetir' | 'prohibida'
      etiquetas
    };
    state.sessionLog.unshift(entry);
    state.evalChecks = { claro: false, frases: false, respeto: false };
    updateTopbarCounters();
    reportToPortal(entry);
  }

  function buildEvalHtml(modulo, nivel, detalle) {
    const c = state.evalChecks;
    return `
      <div class="panel-box" id="eval-panel" data-mod="${escapeHtml(modulo)}" data-lvl="${escapeHtml(nivel)}" data-det="${escapeHtml(detalle)}">
        <h3>🚦 Cierre rápido del turno</h3>
        <details class="notebook"><summary>Rúbrica · Valorar este turno</summary>
          <label>Quién valora <select><option>Autoevaluación</option><option>Coevaluación</option><option>Docente</option></select></label>
          ${['Vocalización','Volumen','Orden de ideas','Vocabulario','Escucha y respeto','Autonomía',({describe:'Precisión de detalles',tabu:'Reformula sin usar las palabras',dados:'Coherencia del relato',cabeza:'Formula preguntas útiles',roleplay:'Adapta el tono',recita:'Ritmo y pausas',talk:'Desarrolla tres ideas',listen:'Retiene el mensaje'})[state.view]||'Participación'].map(x=>`<label>${x}<select data-criterion="${x}"><option>Sin valorar</option><option>Con ayuda</option><option>En proceso</option><option>Conseguido</option></select></label>`).join('')}
        </details>
        <div class="eval-checks"  role="group" aria-label="Aspectos logrados">
          <button type="button" class="check-chip" data-check="claro" aria-pressed="${c.claro}">🗣️ Se entendió claro</button>
          <button type="button" class="check-chip" data-check="frases" aria-pressed="${c.frases}">🧩 Frases completas</button>
          <button type="button" class="check-chip" data-check="respeto" aria-pressed="${c.respeto}">✨ Buena idea / respeto</button>
        </div>
        <div class="eval-buttons">
          <button type="button" class="eval-btn ok" data-eval="conseguido"><span>🟢</span><span>¡Conseguido!</span></button>
          <button type="button" class="eval-btn help" data-eval="con_ayuda"><span>🟡</span><span>Con ayuda</span></button>
          <button type="button" class="eval-btn retry" data-eval="repetir"><span>🔵</span><span>Repetir</span></button>
        </div>
      </div>
    `;
  }

  function bindEvalEvents() {
    const panel = $('#eval-panel');
    if (!panel) return;
    if(matchMedia('(max-width:760px)').matches||state.pdi){
      const drawer=document.createElement('details');
      drawer.className='notebook oral-drawer';
      const title=document.createElement('summary');title.textContent='Valorar y registrar el turno';
      panel.before(drawer);drawer.append(title,panel);
    }
    $$('.check-chip', panel).forEach(btn => {
      btn.onclick = () => {
        const k = btn.dataset.check;
        state.evalChecks[k] = !state.evalChecks[k];
        btn.setAttribute('aria-pressed', String(state.evalChecks[k]));
      };
    });
    $$('.eval-btn', panel).forEach(btn => {
      btn.onclick = () => {
        const res = btn.dataset.eval;
        logTurn(panel.dataset.mod, panel.dataset.lvl, panel.dataset.det, res);
        panel.querySelectorAll('[data-criterion]').forEach(x=>x.selectedIndex=0);
        playTone(res === 'repetir' ? 'click' : 'ok');
        const labels = { conseguido: '¡Turno guardado como conseguido!', con_ayuda: 'Turno guardado con ayuda.', repetir: 'Anotado para volver a intentar.' };
        showToast(labels[res] || 'Turno registrado.');
        $$('.check-chip', panel).forEach(b => b.setAttribute('aria-pressed', 'false'));
      };
    });
  }

  function buildHelpAccordionHtml(key, openByDefault = false) {
    const h = B.AYUDAS[key];
    if (!h) return '';
    return `
      <details class="help-accordion" ${openByDefault && !matchMedia('(max-width:760px)').matches ? 'open' : ''}>
        <summary>💡 Ayudas para hablar · ${escapeHtml(h.titulo)}</summary>
        <div class="help-content">
          <ul class="help-steps">
            ${h.pasos.map(p => `<li>${escapeHtml(p)}</li>`).join('')}
          </ul>
          <div style="font-size: 0.82rem; font-weight: 700; color: var(--muted); margin-bottom: 6px;">Conectores e inicios útiles:</div>
          <div class="connector-chips">
            ${h.conectores.map(c => `<span class="connector-chip">${escapeHtml(c)}</span>`).join('')}
          </div>
        </div>
      </details>
    `;
  }

  // ---------------- TEMPORIZADOR TABÚ ----------------
  function stopTabuTimer() {
    if (state.tabu.timerId) {
      clearInterval(state.tabu.timerId);
      state.tabu.timerId = null;
    }
    state.tabu.running = false;
  }

  function resetTabuTimer() {
    stopTabuTimer();
    state.tabu.remaining = state.tabu.duration;
  }

  function toggleTabuTimer() {
    if (state.tabu.duration === 0) return;
    if (state.tabu.running) {
      stopTabuTimer();
      renderCurrentView();
      return;
    }
    if (state.tabu.remaining <= 0) state.tabu.remaining = state.tabu.duration;
    state.tabu.running = true;
    state.tabu.timerId = setInterval(() => {
      state.tabu.remaining -= 1;
      const clockEl = $('#tabu-clock');
      const fillEl = $('#tabu-bar-fill');
      if (clockEl) {
        clockEl.textContent = formatSec(Math.max(0, state.tabu.remaining));
        clockEl.classList.toggle('urgent', state.tabu.remaining <= 10);
      }
      if (fillEl && state.tabu.duration > 0) {
        fillEl.style.width = `${Math.max(0, (state.tabu.remaining / state.tabu.duration) * 100)}%`;
      }
      if (state.tabu.remaining <= 0) {
        stopTabuTimer();
        playTone('time');
        showToast('⏰ ¡Tiempo terminado!');
        renderCurrentView();
      }
    }, 1000);
    renderCurrentView();
  }

  // ---------------- PREFERENCIAS DUA / PDI / BARRA SUPERIOR ----------------
  function applyPrefs() {
    document.documentElement.classList.toggle('modo-dua', state.dua);
    document.documentElement.classList.toggle('modo-pdi', state.pdi);
    $('#btn-toggle-dua').setAttribute('aria-pressed', String(state.dua));
    $('#btn-toggle-pdi').setAttribute('aria-pressed', String(state.pdi));
    try {
      localStorage.setItem(STORAGE_PREFS, JSON.stringify({ dua: state.dua, pdi: state.pdi }));
    } catch {}
  }

  function updateTopbarCounters() {
    $('#summary-count').textContent = String(state.sessionLog.length);
    const lbl = $('#students-label');
    if (state.activeStudents.length === 0) {
      lbl.textContent = 'Libre';
    } else if (state.activeStudents.length === 1) {
      lbl.textContent = state.activeStudents[0].split(' ')[0];
    } else {
      lbl.textContent = `${state.activeStudents.length} alumnos`;
    }
    $$('.nav-pill').forEach(btn => {
      if (btn.dataset.view === state.view) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function getPhase2Context() {
    return {
      escapeHtml,
      speakText,
      playTone,
      showToast,
      formatSec,
      clearRecording,
      renderRecorderBox,
      buildEvalHtml,
      bindEvalEvents,
      buildHelpAccordionHtml,
      logTurn
    };
  }

  function randomizeStationOnEnter(view) {
    if (view === 'describe') {
      state.escenas.index = randInt(Math.max(1, state.escenas.queue.length));
      state.escenas.retoIndex = randInt(Math.max(1, state.escenas.retoQueue.length));
      state.escenas.showTitle = false;
      state.objetos.index = randInt(Math.max(1, state.objetos.queue.length));
      state.objetos.hidden = false;
      state.objetos.showName = false;
      state.objetos.showHint = false;
      buildAvataresBoard();
      state.guias.index = randInt(Math.max(1, state.guias.queue.length));
    } else if (view === 'tabu') {
      const lvl = state.tabu.nivel;
      if(!state.tabu.queues[lvl].length)buildTabuQueue(lvl);
      state.tabu.indices[lvl] = randInt(Math.max(1, state.tabu.queues[lvl].length));
      state.tabu.showHint = false;
      state.tabu.hidden = false;
    } else if (view === 'dados') {
      initDados(false);
    } else if (window.ORAL_MODULOS_FASE2 && typeof window.ORAL_MODULOS_FASE2.randomizeOnEnter === 'function') {
      window.ORAL_MODULOS_FASE2.randomizeOnEnter(view);
    }
  }

  function navigateTo(view) {
    OralTaller.stop();
    const prevView = state.view;
    document.documentElement.dataset.oral=view;
    stopTabuTimer();
    if (window.ORAL_MODULOS_FASE2) window.ORAL_MODULOS_FASE2.stopTimers();
    clearRecording(true);
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    state.view = view;
    if (view !== 'home' && view !== prevView) {
      randomizeStationOnEnter(view);
    }
    if (window.Aula && typeof window.Aula.activate === 'function') {
      try { window.Aula.activate(view); } catch {}
    }
    updateTopbarCounters();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------------- RENDERIZADO DE VISTAS ----------------
  function renderCurrentView() {
    const root = $('#app-root');
    if(['listen','talk'].includes(state.view))return OralTaller[state.view](root,getPhase2Context());
    if (state.view === 'home') {
      renderHome(root);
    } else if (state.view === 'describe') {
      renderDescribe(root);
    } else if (state.view === 'tabu') {
      renderTabu(root);
    } else if (state.view === 'dados') {
      renderDados(root);
    } else if (state.view === 'cabeza' && window.ORAL_MODULOS_FASE2) {
      window.ORAL_MODULOS_FASE2.renderCabeza(root, getPhase2Context());
    } else if (state.view === 'roleplay' && window.ORAL_MODULOS_FASE2) {
      window.ORAL_MODULOS_FASE2.renderRoleplay(root, getPhase2Context());
    } else if (state.view === 'recita' && window.ORAL_MODULOS_FASE2) {
      window.ORAL_MODULOS_FASE2.renderRecita(root, getPhase2Context());
    }
  }

  // ---- PORTADA (HOME · 6 ESTACIONES COMPLETAS) ----
  function renderHome(root) {
    const inPortal = !!(window.Aula && typeof window.Aula.attempt === 'function');
    const heroScenes = shuffle(B.ESCENAS).slice(0, 4);
    root.innerHTML = `
      <section class="hero">
        <div>
          <span class="hero-eyebrow">Estación completa de Expresión Oral · 3.º y 4.º EP</span>
          <h1>Hablar, describir e imaginar sin miedo</h1>
          <p class="hero-desc">
            Ocho estaciones interactivas con <strong>más de 500 propuestas, 172 ilustraciones, tarjetas personalizables e impresión en A4 B/N</strong> para trabajar la oralidad en PDI, parejas o biblioteca con AL.
          </p>
          <div class="hero-actions">
            <button type="button" class="btn btn-teal" data-go="describe">🖼️ Empezar en Describe y adivina</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-home-print">🖨️ Imprimir baraja A4</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-home-custom">✏️ Mis tarjetas</button>
            ${!inPortal ? `<button type="button" class="btn btn-soft btn-sm" id="btn-home-students">👥 ${state.activeStudents.length ? 'Cambiar alumnado' : 'Elegir alumnado'}</button>` : ''}
            <button type="button" class="btn btn-soft btn-sm" id="btn-open-credits">ℹ️ Créditos</button>
          </div>
        </div>
        <div class="hero-visual" aria-hidden="true">
          ${heroScenes.map(s => `<div class="hero-thumb"><img src="${s.img}" alt=""></div>`).join('')}
        </div>
      </section>

      <div class="section-heading">
        <span>Elige una estación para trabajar hoy</span>
      </div>

      <section class="module-grid" aria-label="Las 8 estaciones disponibles">
        <button type="button" class="module-card mod-teal" data-go="describe">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">🖼️</span>
            <span class="module-count">290 recursos</span>
          </div>
          <h2>1. Describe y adivina</h2>
          <p>Escenas ilustradas con ruleta de 40 retos, objetos cotidianos en modo secreto, tablero interactivo de ¿Quién es quién? y guías de lugares y personas.</p>
          <div class="module-tags">
            <span class="tag-chip">100 escenas × 40 retos</span>
            <span class="tag-chip">100 objetos</span>
            <span class="tag-chip">40 personajes</span>
            <span class="tag-chip">50 guías</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>

        <button type="button" class="module-card mod-coral" data-go="tabu">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">🚫</span>
            <span class="module-count">300 tarjetas</span>
          </div>
          <h2>2. Palabras prohibidas</h2>
          <p>Explica un concepto sin decir las palabras prohibidas. Graduado en cuatro niveles (Apoyo, ⭐ Base, ⭐⭐ Medio y ⭐⭐⭐ Reto), con temporizador y pistas.</p>
          <div class="module-tags">
            <span class="tag-chip">⭐ 75 Base</span>
            <span class="tag-chip">⭐⭐ 75 Medio</span>
            <span class="tag-chip">⭐⭐⭐ 75 Reto</span>
            <span class="tag-chip">Temporizador</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>

        <button type="button" class="module-card mod-indigo" data-go="dados">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">🎲</span>
            <span class="module-count">6 dados · 36 caras</span>
          </div>
          <h2>3. Dados de historias</h2>
          <p>Lanza de 3 a 6 dados ilustrados, ordénalos, bloquea tus favoritos y narra una historia con la plantilla de inicio, nudo y desenlace más 20 giros creativos.</p>
          <div class="module-tags">
            <span class="tag-chip">36 pictogramas</span>
            <span class="tag-chip">20 giros creativos</span>
            <span class="tag-chip">Plantilla 3 pasos</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>

        <button type="button" class="module-card mod-amber" data-go="cabeza">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">👑</span>
            <span class="module-count">200 tarjetas</span>
          </div>
          <h2>4. ¿Qué tengo en la cabeza?</h2>
          <p>Deducción con preguntas de SÍ o NO. Modo pantalla gigante para la frente o la PDI, contador de preguntas y banco de preguntas modelo con iconos.</p>
          <div class="module-tags">
            <span class="tag-chip">40 animales</span>
            <span class="tag-chip">28 profesiones</span>
            <span class="tag-chip">100 objetos</span>
            <span class="tag-chip">32 lugares</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>

        <button type="button" class="module-card mod-rose" data-go="roleplay">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">🎭</span>
            <span class="module-count">400+ retos</span>
          </div>
          <h2>5. Role-play, Retos y Debate</h2>
          <p>Juegos de rol con termómetro de formalidad (1–5), 48 retos rápidos por bloques, entrevistas de periodista, argumentación en 2 fases y debates SÍ/NO.</p>
          <div class="module-tags">
            <span class="tag-chip">20×20 Role-play</span>
            <span class="tag-chip">48 retos</span>
            <span class="tag-chip">14 debates SÍ/NO</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>

        <button type="button" class="module-card mod-emerald" data-go="recita">
          <div class="module-head">
            <span class="module-icon" aria-hidden="true">📜</span>
            <span class="module-count">74 propuestas</span>
          </div>
          <h2>6. Cuenta y recita</h2>
          <p>Fluidez, articulación y voz: trabalenguas por fonema con 3 velocidades (ideal AL), adivinanzas con pistas, poemas con marcas de pausa y relatos breves.</p>
          <div class="module-tags">
            <span class="tag-chip">20 trabalenguas</span>
            <span class="tag-chip">24 adivinanzas</span>
            <span class="tag-chip">12 poemas</span>
            <span class="tag-chip">18 relatos/chistes</span>
          </div>
          <span class="module-cta">Abrir estación →</span>
        </button>
        <button class="module-card mod-teal" data-go="listen"><span class="module-icon">🎧</span><h2>7. Escucha activa</h2><p>Escucha, sigue instrucciones, reconstruye historias y dibuja lo que oyes.</p><span class="module-cta">8 modalidades · 240 retos →</span></button>
        <button class="module-card mod-coral" data-go="talk"><span class="module-icon">🎤</span><h2>8. Exposición oral</h2><p>Prepara tus ideas clave, ensaya con el reloj y escucha tu grabación.</p><span class="module-cta">Preparar el guion →</span></button>
      </section>

      <section class="info-strip" aria-label="Características pedagógicas">
        <div class="info-item">
          <strong>♿ Accesibilidad DUA y apoyo paso a paso</strong>
          <p>Tipografía Arial, lectura en voz alta (🔊), modo Lectura Cómoda (Aa), modo PDI y panel de ayudas con inicios de frase y conectores.</p>
        </div>
        <div class="info-item">
          <strong>🎙️ Grabadora de voz privada (AL)</strong>
          <p>Permite grabarse y escucharse para mejorar vocalización y ritmo sin subir ni almacenar ningún audio fuera del dispositivo.</p>
        </div>
        <div class="info-item">
          <strong>🖨️ Impresión A4 B/N y personalización</strong>
          <p>Crea tus propias tarjetas en JSON e imprime cualquier baraja recortable en A4 vertical blanco y negro para la mesa de biblioteca.</p>
        </div>
      </section>
    `;

    $$('[data-go]', root).forEach(btn => {
      btn.onclick = () => navigateTo(btn.dataset.go);
    });
    const stBtn = $('#btn-home-students', root);
    if (stBtn) stBtn.onclick = openStudentsModal;
    $('#btn-home-custom', root).onclick = openCustomModal;
    $('#btn-home-print', root).onclick = openPrintModal;
    $('#btn-open-credits', root).onclick = () => openModal('modal-credits');
  }

  // ---- MÓDULO 1: DESCRIBE Y ADIVINA ----
  function renderDescribe(root) {
    const tab = state.describeTab;
    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>1. Describe y adivina</h1>
          <p>Elige entre escenas ilustradas, objetos cotidianos, personajes de ¿Quién es quién? o guías de lugares y personas.</p>
        </div>
      </div>

      <div class="subtabs" role="tablist" aria-label="Barajas de Describe y adivina">
        <button type="button" class="subtab" role="tab" data-subtab="escenas" aria-selected="${tab === 'escenas'}">🖼️ Escenas ilustradas (100)</button>
        <button type="button" class="subtab" role="tab" data-subtab="objetos" aria-selected="${tab === 'objetos'}">🔎 Objetos cotidianos (100)</button>
        <button type="button" class="subtab" role="tab" data-subtab="avatares" aria-selected="${tab === 'avatares'}">🧑‍🤝‍🧑 ¿Quién es quién? (40)</button>
        <button type="button" class="subtab" role="tab" data-subtab="guias" aria-selected="${tab === 'guias'}">🗺️ Lugares y personas (50)</button>
        <button class="subtab" role="tab" data-subtab="lab" aria-selected="${tab==='lab'}">🧩 Laboratorio de escenas</button>
      </div>

      <div id="describe-subcontent"></div>
    `;

    $$('[data-subtab]', root).forEach(btn => {
      btn.onclick = () => {
        clearRecording(true);
        state.describeTab = btn.dataset.subtab;
        renderDescribe(root);
      };
    });

    const container = $('#describe-subcontent', root);
    if(tab==='lab')return OralTaller.describe(container,getPhase2Context());
    if (tab === 'escenas') renderDescribeEscenas(container);
    else if (tab === 'objetos') renderDescribeObjetos(container);
    else if (tab === 'avatares') renderDescribeAvatares(container);
    else renderDescribeGuias(container);
  }

  // 1A: Escenas ilustradas
  function renderDescribeEscenas(container) {
    const esc = state.escenas;
    if (!esc.queue.length) buildEscenasQueue();
    if (!esc.retoQueue.length) buildRetosQueue();
    const card = esc.queue[esc.index % esc.queue.length];
    const reto = esc.retoQueue[esc.retoIndex % esc.retoQueue.length];
    const catNames = { todas: 'Todas (100)', escuela: 'Escuela y amigos', familia: 'Familia y casa', naturaleza: 'Naturaleza y campo', ciudad: 'Ciudad, feria y viajes' };
    const lvlStars = { 1: '⭐ Base', 2: '⭐⭐ Medio', 3: '⭐⭐⭐ Reto' };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <label class="control-label" for="sel-escena-cat">Tema:</label>
          <select id="sel-escena-cat" class="select-clean">
            ${Object.entries(catNames).map(([k, v]) => `<option value="${k}" ${esc.cat === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>

          <span class="control-label" style="margin-left: 6px;">Nivel del reto:</span>
          <div class="seg-group">
            ${[['todos', 'Todos'], ['1', '⭐ Base'], ['2', '⭐⭐ Medio'], ['3', '⭐⭐⭐ Reto']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-reto-lvl="${k}" aria-pressed="${String(esc.retoNivel) === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>

        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-words">${esc.showWords ? '👁️ Ocultar palabras' : '💡 Ver palabras clave'}</button>
          <button type="button" class="btn btn-teal btn-sm" id="btn-change-both">🔀 Nueva escena + reto</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat">${escapeHtml(catNames[card.cat] || 'Escena')}</span>
            <span class="counter-pill">Escena ${(esc.index % esc.queue.length) + 1} de ${esc.queue.length}</span>
          </div>

          <div class="visual-frame scene-frame">
            <img src="${card.img}" alt="${escapeHtml(card.titulo)}">
          </div>

          <div class="challenge-box">
            <div class="challenge-box-head">
              <span class="challenge-tag">🎯 Reto · ${escapeHtml(reto.bloque)} · ${lvlStars[reto.nivel]}</span>
              <div style="display:flex; gap:6px;">
                <button type="button" class="btn btn-soft btn-sm" id="btn-tts-reto">🔊 Escuchar reto</button>
                <button type="button" class="btn btn-soft btn-sm" id="btn-next-reto">🎲 Otro reto</button>
              </div>
            </div>
            <p class="challenge-text">${escapeHtml(reto.texto)}</p>
          </div>

          ${esc.showWords ? `
            <div style="margin-bottom: 14px;">
              <div style="font-size: 0.84rem; font-weight: 700; color: var(--muted);">Banco de palabras de apoyo:</div>
              <div class="word-bank">
                ${card.palabras.map(w => `<span class="word-chip">${escapeHtml(w)}</span>`).join('')}
              </div>
            </div>
          ` : ''}

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-prev-escena">← Anterior</button>
            <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-title">${esc.showTitle ? `📌 ${escapeHtml(card.titulo)}` : '🏷️ Ver título'}</button>
            <button type="button" class="btn btn-teal" id="btn-next-escena">Siguiente escena →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml('escenas', true)}
          ${buildEvalHtml('Describe · Escenas', lvlStars[reto.nivel], `${card.titulo} — ${reto.texto}`)}
        </aside>
      </div>
    `;

    $('#sel-escena-cat', container).onchange = ev => {
      esc.cat = ev.target.value;
      buildEscenasQueue();
      clearRecording(true);
      renderDescribeEscenas(container);
    };
    $$('[data-reto-lvl]', container).forEach(btn => {
      btn.onclick = () => {
        esc.retoNivel = btn.dataset.retoLvl;
        buildRetosQueue();
        renderDescribeEscenas(container);
      };
    });
    $('#btn-toggle-words', container).onclick = () => {
      esc.showWords = !esc.showWords;
      renderDescribeEscenas(container);
    };
    $('#btn-toggle-title', container).onclick = () => {
      esc.showTitle = !esc.showTitle;
      renderDescribeEscenas(container);
    };
    $('#btn-tts-reto', container).onclick = () => speakText(`${reto.texto}`);
    $('#btn-next-reto', container).onclick = () => {
      esc.retoIndex += 1;
      if (esc.retoIndex >= esc.retoQueue.length) buildRetosQueue();
      playTone('click');
      renderDescribeEscenas(container);
    };
    $('#btn-next-escena', container).onclick = () => {
      esc.index += 1;
      esc.showTitle = false;
      if (esc.index >= esc.queue.length) buildEscenasQueue();
      clearRecording(true);
      renderDescribeEscenas(container);
    };
    $('#btn-prev-escena', container).onclick = () => {
      esc.index = (esc.index - 1 + esc.queue.length) % esc.queue.length;
      esc.showTitle = false;
      clearRecording(true);
      renderDescribeEscenas(container);
    };
    $('#btn-change-both', container).onclick = () => {
      esc.index += 1;
      esc.retoIndex += 1;
      esc.showTitle = false;
      if (esc.index >= esc.queue.length) buildEscenasQueue();
      if (esc.retoIndex >= esc.retoQueue.length) buildRetosQueue();
      clearRecording(true);
      playTone('click');
      renderDescribeEscenas(container);
    };

    renderRecorderBox();
    bindEvalEvents();
  }

  // 1B: Objetos cotidianos (100)
  function renderDescribeObjetos(container) {
    const objState = state.objetos;
    if (!objState.queue.length) buildObjetosQueue();
    const item = objState.queue[objState.index % objState.queue.length];
    const catNames = {
      todos: 'Todos los objetos (100)',
      casa: 'Casa y hogar',
      cocina: 'Cocina',
      tecnologia: 'Tecnología',
      colegio: 'Colegio y oficina',
      aventura: 'Música, ciencia y aventura'
    };

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <label class="control-label" for="sel-obj-cat">Categoría:</label>
          <select id="sel-obj-cat" class="select-clean">
            ${Object.entries(catNames).map(([k, v]) => `<option value="${k}" ${objState.cat === k ? 'selected' : ''}>${v}</option>`).join('')}
          </select>
        </div>
        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-secret-obj">
            ${objState.hidden ? '👁️ Mostrar objeto' : '🙈 Tapar (modo secreto)'}
          </button>
          <button type="button" class="btn btn-teal btn-sm" id="btn-next-obj-top">Siguiente objeto →</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat">${escapeHtml(catNames[item.cat] || 'Objeto')}</span>
            <span class="counter-pill">Objeto ${(objState.index % objState.queue.length) + 1} de ${objState.queue.length}</span>
          </div>

          <div class="visual-frame">
            <img src="${item.img}" alt="Objeto cotidiano para describir">
            ${objState.hidden ? `
              <div class="secret-curtain">
                <div class="curtain-icon" aria-hidden="true">🤫</div>
                <h3>Objeto oculto</h3>
                <p>Solo mira quien describe. Pulsa el botón cuando quieras volver a verlo.</p>
                <button type="button" class="btn btn-teal" id="btn-unhide-obj">👁️ Ver objeto</button>
              </div>
            ` : ''}
          </div>

          <ul class="steps-list" aria-label="Preguntas guía">
            <li>1. ¿Qué es? (tipo de objeto, forma, color o material)</li>
            <li>2. ¿Para qué sirve?</li>
            <li>3. ¿Cómo se utiliza y dónde suele estar?</li>
          </ul>

          ${objState.showHint ? `
            <div class="challenge-box" style="margin-bottom: 12px;">
              <span class="challenge-tag">💡 Pista de apoyo</span>
              <p class="challenge-text" style="font-size: 1rem;">${escapeHtml(item.pista)}</p>
            </div>
          ` : ''}

          <div class="action-footer">
            <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-tts-obj">🔊 Escuchar preguntas</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-hint-obj">${objState.showHint ? 'Ocultar pista' : '💡 Pista'}</button>
              ${objState.showName
                ? `<span class="object-title-reveal">✅ ${escapeHtml(item.nombre)}</span>`
                : `<button type="button" class="btn btn-soft btn-sm" id="btn-reveal-obj">🏷️ Ver nombre</button>`
              }
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-ok" id="btn-guessed-obj">✓ ¡Adivinado!</button>
              <button type="button" class="btn btn-teal" id="btn-next-obj">Otro objeto →</button>
            </div>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml('objetos', true)}
          ${buildEvalHtml('Describe · Objetos', item.cat, item.nombre)}
        </aside>
      </div>
    `;

    $('#sel-obj-cat', container).onchange = ev => {
      objState.cat = ev.target.value;
      buildObjetosQueue();
      clearRecording(true);
      renderDescribeObjetos(container);
    };
    const toggleSecret = () => {
      objState.hidden = !objState.hidden;
      renderDescribeObjetos(container);
    };
    $('#btn-secret-obj', container).onclick = toggleSecret;
    const unhide = $('#btn-unhide-obj', container);
    if (unhide) unhide.onclick = toggleSecret;

    $('#btn-tts-obj', container).onclick = () => speakText('Describe este objeto sin decir su nombre. Uno: ¿Qué es? Dos: ¿Para qué sirve? Tres: ¿Cómo se utiliza?');
    $('#btn-hint-obj', container).onclick = () => {
      objState.showHint = !objState.showHint;
      renderDescribeObjetos(container);
    };
    const revBtn = $('#btn-reveal-obj', container);
    if (revBtn) revBtn.onclick = () => {
      objState.showName = true;
      renderDescribeObjetos(container);
    };

    const nextObj = () => {
      objState.index += 1;
      if (objState.index >= objState.queue.length) buildObjetosQueue();
      objState.hidden = false;
      objState.showName = false;
      objState.showHint = false;
      clearRecording(true);
      renderDescribeObjetos(container);
    };

    $('#btn-next-obj', container).onclick = nextObj;
    $('#btn-next-obj-top', container).onclick = nextObj;
    $('#btn-guessed-obj', container).onclick = () => {
      logTurn('Describe · Objetos', item.cat, `Adivinado: ${item.nombre}`, 'conseguido');
      playTone('ok');
      showToast(`¡Genial! Era: ${item.nombre}`);
      objState.showName = true;
      objState.hidden = false;
      renderDescribeObjetos(container);
    };

    renderRecorderBox();
    bindEvalEvents();
  }

  // 1C: ¿Quién es quién? (40 personajes ilustrados)
  function renderDescribeAvatares(container) {
    const av = state.avatares;
    if (!av.board.length) buildAvataresBoard();
    const target = av.board.find(p => p.id === av.targetId) || av.board[0];
    const remaining = av.board.filter(p => !av.eliminated.has(p.id));

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Tablero:</span>
          <div class="seg-group">
            ${[[6, '⭐ 6 personajes'], [8, '⭐⭐ 8 personajes'], [12, '⭐⭐⭐ 12 personajes']].map(([n, lbl]) => `
              <button type="button" class="seg-btn" data-av-count="${n}" aria-pressed="${av.count === n}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="controls-group">
          <button type="button" class="btn btn-primary btn-sm" id="btn-show-secret-av">🤫 Ver personaje secreto</button>
          <button type="button" class="btn btn-soft btn-sm" id="btn-reset-marks">↩️ Quitar tachados</button>
          <button type="button" class="btn btn-teal btn-sm" id="btn-new-av-game">🔄 Nueva partida</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat">Toca un personaje para descartarlo</span>
            <span class="counter-pill">Quedan ${remaining.length} de ${av.board.length}</span>
          </div>

          <div class="avatar-grid ${av.count === 6 ? 'cols-3' : ''}">
            ${av.board.map(p => {
              const elim = av.eliminated.has(p.id);
              const win = av.solved && p.id === av.targetId;
              return `
                <button type="button" class="avatar-tile ${elim ? 'eliminated' : ''} ${win ? 'winner' : ''}" data-av-id="${p.id}" aria-pressed="${elim}">
                  <img src="${p.img}" alt="${escapeHtml(p.nombre)}">
                  <span class="avatar-name">${escapeHtml(p.nombre)}</span>
                </button>
              `;
            }).join('')}
          </div>

          <div class="action-footer">
            <p style="margin:0; font-size:0.9rem; color:var(--muted);">
              ${av.solved
                ? `🎉 ¡Correcto! El personaje secreto era <strong>${escapeHtml(target.nombre)}</strong>.`
                : 'Quien describe mira el personaje secreto. El grupo tacha hasta dejar solo 1 y comprueba.'}
            </p>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              ${!av.solved ? `<button type="button" class="btn btn-ok" id="btn-check-av">🎯 Comprobar sospechoso</button>` : ''}
              <button type="button" class="btn btn-teal" id="btn-next-av-game">Siguiente ronda →</button>
            </div>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml('avatares', true)}
          ${buildEvalHtml('Describe · Quién es quién', `${av.count} personajes`, `Personaje: ${target.nombre}`)}
        </aside>
      </div>
    `;

    $$('[data-av-count]', container).forEach(btn => {
      btn.onclick = () => {
        av.count = Number(btn.dataset.avCount);
        buildAvataresBoard();
        clearRecording(true);
        renderDescribeAvatares(container);
      };
    });

    $$('[data-av-id]', container).forEach(btn => {
      btn.onclick = () => {
        if (av.solved) return;
        const id = btn.dataset.avId;
        if (av.eliminated.has(id)) av.eliminated.delete(id);
        else av.eliminated.add(id);
        playTone('click');
        renderDescribeAvatares(container);
      };
    });

    $('#btn-show-secret-av', container).onclick = () => {
      const body = $('#secret-avatar-body');
      body.innerHTML = `
        <div class="secret-avatar-preview">
          <img src="${target.img}" alt="${escapeHtml(target.nombre)}">
          <h3 style="margin:0; font-size:1.5rem; color:var(--navy);">${escapeHtml(target.nombre)}</h3>
          <div class="word-bank" style="justify-content:center;">
            ${target.rasgos.map(r => `<span class="word-chip">${escapeHtml(r)}</span>`).join('')}
          </div>
          <div style="display:flex; gap:8px; margin-top:8px;">
            <button type="button" class="btn btn-soft btn-sm" id="btn-tts-secret-av">🔊 Escuchar rasgos</button>
            <button type="button" class="btn btn-teal btn-sm" data-close-modal="modal-secret-avatar">¡Listo, ocultar!</button>
          </div>
        </div>
      `;
      $('#btn-tts-secret-av', body).onclick = () => speakText(`Tu personaje es ${target.nombre}. Rasgos: ${target.rasgos.join(', ')}.`);
      $$('[data-close-modal]', body).forEach(b => b.onclick = () => closeModal(b.dataset.closeModal));
      openModal('modal-secret-avatar');
    };

    $('#btn-reset-marks', container).onclick = () => {
      av.eliminated = new Set();
      av.solved = false;
      renderDescribeAvatares(container);
    };

    const newRound = () => {
      buildAvataresBoard();
      clearRecording(true);
      playTone('click');
      renderDescribeAvatares(container);
    };
    $('#btn-new-av-game', container).onclick = newRound;
    $('#btn-next-av-game', container).onclick = newRound;

    const checkBtn = $('#btn-check-av', container);
    if (checkBtn) {
      checkBtn.onclick = () => {
        if (remaining.length > 1) {
          showToast(`Todavía quedan ${remaining.length} personajes sin tachar. ¡Descarta hasta dejar solo 1!`);
          return;
        }
        if (remaining.length === 0) {
          showToast('Has tachado a todos. Quita la cruz al personaje que creas correcto.');
          return;
        }
        const guess = remaining[0];
        if (guess.id === av.targetId) {
          av.solved = true;
          logTurn('Describe · Quién es quién', `${av.count} personajes`, `Adivinado: ${target.nombre}`, 'conseguido');
          playTone('ok');
          showToast(`🎉 ¡Acertaste! Era ${target.nombre}.`);
          renderDescribeAvatares(container);
        } else {
          playTone('bad');
          showToast(`No es ${guess.nombre}. Pide otra pista y revisa los personajes tachados.`);
        }
      };
    }

    renderRecorderBox();
    bindEvalEvents();
  }

  // 1D: Guías de lugares y personas (036)
  function renderDescribeGuias(container) {
    const g = state.guias;
    if (!g.queue.length) buildGuiasQueue();
    const item = g.queue[g.index % g.queue.length];

    container.innerHTML = `
      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Mostrar:</span>
          <div class="seg-group">
            ${[['todos', 'Todos (20)'], ['lugar', '🗺️ Lugares (10)'], ['persona', '👤 Personas (10)']].map(([k, lbl]) => `
              <button type="button" class="seg-btn" data-guia-tipo="${k}" aria-pressed="${g.tipo === k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <button type="button" class="btn btn-teal btn-sm" id="btn-next-guia-top">Siguiente tarjeta →</button>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat">${item.tipo === 'lugar' ? '🗺️ Describe un lugar' : '👤 Describe una persona'}</span>
            <span class="counter-pill">Tarjeta ${(g.index % g.queue.length) + 1} de ${g.queue.length}</span>
          </div>

          <div style="background: var(--teal-soft); border: 2px solid var(--teal-border); border-radius: 18px; padding: 24px; text-align: center; margin-bottom: 18px;">
            <div style="font-size: 3rem; margin-bottom: 6px;" aria-hidden="true">${item.icono}</div>
            <h2 style="margin: 0; font-size: clamp(1.4rem, 3vw, 2rem); color: var(--navy);">${escapeHtml(item.titulo)}</h2>
          </div>

          <ul class="steps-list">
            ${item.pasos.map((p, i) => `<li>${i + 1}. ${escapeHtml(p)}</li>`).join('')}
          </ul>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-tts-guia">🔊 Escuchar guía</button>
            <button type="button" class="btn btn-teal" id="btn-next-guia">Siguiente tarjeta →</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml(item.tipo === 'lugar' ? 'escenas' : 'avatares', false)}
          ${buildEvalHtml('Describe · Guías 036', item.tipo, item.titulo)}
        </aside>
      </div>
    `;

    $$('[data-guia-tipo]', container).forEach(btn => {
      btn.onclick = () => {
        g.tipo = btn.dataset.guiaTipo;
        buildGuiasQueue();
        clearRecording(true);
        renderDescribeGuias(container);
      };
    });

    const nextGuia = () => {
      g.index += 1;
      if (g.index >= g.queue.length) buildGuiasQueue();
      clearRecording(true);
      playTone('click');
      renderDescribeGuias(container);
    };
    $('#btn-next-guia', container).onclick = nextGuia;
    $('#btn-next-guia-top', container).onclick = nextGuia;
    $('#btn-tts-guia', container).onclick = () => speakText(`Describe: ${item.titulo}. ${item.pasos.join(' ')}`);

    renderRecorderBox();
    bindEvalEvents();
  }

  // ---- MÓDULO 2: PALABRAS PROHIBIDAS (TABÚ · 114 TARJETAS) ----
  function renderTabu(root) {
    const t = state.tabu;
    const lvl = t.nivel;
    if (!t.queues[lvl].length) buildTabuQueue(lvl);
    const queue = t.queues[lvl];
    const idx = t.indices[lvl] % queue.length;
    const card = queue[idx];
    const lvlNames = {0:'Apoyo · Con imagen', 1: '⭐ Base (1 prohibida)', 2: '⭐⭐ Medio (3 prohibidas)', 3: '⭐⭐⭐ Reto (5 prohibidas)' };
    const pct = t.duration > 0 ? Math.max(0, (t.remaining / t.duration) * 100) : 100;

    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>2. Palabras prohibidas</h1>
          <p>Explica la palabra principal para que tu equipo la adivine, ¡pero sin decir ninguna palabra prohibida!</p>
        </div>
        <div class="score-row">
          <span class="score-chip ok">✓ Acertadas: ${t.stats.ok}</span>
          <span class="score-chip bad">✗ Prohibidas: ${t.stats.bad}</span>
          <span class="score-chip">↻ Pasadas: ${t.stats.skip}</span>
        </div>
      </div>

      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Nivel:</span>
          <div class="seg-group">
            <button type="button" class="seg-btn" data-tabu-lvl="0" aria-pressed="${lvl===0}">Apoyo (75)</button>
            <button type="button" class="seg-btn" data-tabu-lvl="1" aria-pressed="${lvl === 1}">⭐ Base (75)</button>
            <button type="button" class="seg-btn" data-tabu-lvl="2" aria-pressed="${lvl === 2}">⭐⭐ Medio (75)</button>
            <button type="button" class="seg-btn" data-tabu-lvl="3" aria-pressed="${lvl === 3}">⭐⭐⭐ Reto (75)</button>
          </div>
        </div>

        <div class="controls-group">
          <span class="control-label">Tiempo:</span>
          <div class="seg-group">
            ${[[0, 'Libre'], [30, '30 s'], [45, '45 s'], [60, '60 s'], [90,'90 s']].map(([sec, lbl]) => `
              <button type="button" class="seg-btn" data-tabu-dur="${sec}" aria-pressed="${t.duration === sec}">${lbl}</button>
            `).join('')}
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-tabu-hide">${t.hidden ? '👁️ Mostrar' : '🙈 Tapar'}</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          ${t.duration > 0 ? `
            <div class="timer-strip">
              <div class="timer-top">
                <span class="timer-clock ${t.remaining <= 10 ? 'urgent' : ''}" id="tabu-clock">⏱️ ${formatSec(t.remaining)}</span>
                <div style="display:flex; gap:8px;">
                  <button type="button" class="btn btn-coral btn-sm" id="btn-timer-toggle">${t.running ? '⏸️ Pausar' : '▶️ Empezar tiempo'}</button>
                  <button type="button" class="btn btn-soft btn-sm" id="btn-timer-reset">↺ Reiniciar</button>
                </div>
              </div>
              <div class="timer-bar-track">
                <div class="timer-bar-fill" id="tabu-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
          ` : ''}

          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--coral-soft); color:var(--coral); border-color:var(--coral-border);">${lvlNames[lvl]}</span>
            <span class="counter-pill">Tarjeta ${idx + 1} de ${queue.length}</span>
          </div>

          <div class="tabu-card-wrap">
            <div class="tabu-card">
              <div class="tabu-card-header">
                <span class="tabu-level-badge">EXPLICA ESTA PALABRA</span>
                <div class="tabu-word-row">
                  <span class="tabu-icon" aria-hidden="true">${card.icono}</span>
                  <h2 class="tabu-word">${escapeHtml(card.palabra)}</h2>
                </div>
              </div>
              <div class="tabu-body">
                <p class="tabu-subtitle">${lvl?'🚫 Palabras prohibidas':'Cuenta cómo es y para qué sirve.'}</p>
                <ul class="tabu-forbidden-list">
                  ${card.prohibidas.map(p => `<li><span aria-hidden="true">✕</span> ${escapeHtml(p)}</li>`).join('')}
                </ul>
              </div>
              ${t.hidden ? `
                <div class="secret-curtain">
                  <div class="curtain-icon" aria-hidden="true">🤫</div>
                  <h3>Tarjeta tapada</h3>
                  <p>Pasa el dispositivo al siguiente compañero. Cuando esté listo, pulsa para verla.</p>
                  <button type="button" class="btn btn-coral" id="btn-tabu-unhide">👁️ Ver tarjeta</button>
                </div>
              ` : ''}
            </div>
          </div>

          ${t.showHint ? `
            <div class="challenge-box" style="background:var(--warn-soft); border-color:#f0cf88; margin-bottom:14px;">
              <span class="challenge-tag" style="color:var(--warn);">💡 Pista sin palabras prohibidas</span>
              <p class="challenge-text" style="font-size: 1rem;">${escapeHtml(card.pista)}</p>
            </div>
          ` : ''}

          <div class="tabu-actions">
            <button type="button" class="btn btn-ok" id="btn-tabu-ok">✓ ¡Acertada!</button>
            <button type="button" class="btn btn-danger" id="btn-tabu-bad">✗ Dijo prohibida</button>
            <button type="button" class="btn btn-soft" id="btn-tabu-skip">↻ Pasar</button>
          </div>

          <div class="action-footer">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-soft btn-sm" id="btn-tabu-hint">${t.showHint ? 'Ocultar pista' : '💡 Ver pista de inicio'}</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-tabu-tts">🔊 Escuchar pista</button>
            </div>
            <button type="button" class="btn btn-soft btn-sm" id="btn-tabu-shuffle">🔀 Barajar mazo</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml('tabu', true)}
          ${buildEvalHtml('Palabras prohibidas', lvlNames[lvl], card.palabra)}
        </aside>
      </div>
    `;

    const tools=Cuaderno.el(root,'div','','notebook oral-row');root.querySelector('.controls-bar').after(tools);
    const filters=['Todo',...new Set(B.TABU[lvl].map(c=>c.category||'Propias'))];
    if(B.TABU[lvl].some(c=>t.failed.has(c)))filters.push('Repaso');
    Cuaderno.select(tools,'Baraja',filters,Math.max(0,filters.indexOf(t.filter)),i=>{
      t.filter=filters[i];buildTabuQueue(lvl);t.showHint=false;renderTabu(root);
    });
    Cuaderno.select(tools,'Equipos',['Individual',2,3,4],t.teams-1,i=>{t.teams=i+1;t.player=0;t.scores.fill(0);renderTabu(root);});
    if(t.teams>1){
      Cuaderno.el(tools,'strong','Equipo '+(t.player+1)+' · Puntos '+t.scores.slice(0,t.teams).join(' / '));
      Cuaderno.btn(tools,'Cambiar turno',()=>{t.player=(t.player+1)%t.teams;resetTabuTimer();t.hidden=true;renderTabu(root);});
    }
    if(matchMedia('(max-width:760px)').matches||state.pdi){
      const drawer=Cuaderno.el(root,'details','','notebook oral-drawer');
      const controls=root.querySelector('.controls-bar');
      controls.before(drawer);
      Cuaderno.el(drawer,'summary',lvlNames[lvl]+' · '+(t.duration?t.duration+' s':'Libre')+' · Ajustes');
      drawer.append(controls,tools);
      if(t.teams>1)drawer.after(tools.querySelector('strong'),tools.querySelector('button'));
    }
    $$('[data-tabu-lvl]', root).forEach(btn => {
      btn.onclick = () => {
        t.nivel = Number(btn.dataset.tabuLvl);t.filter='Todo';buildTabuQueue(t.nivel);
        t.showHint = false;
        t.hidden = false;
        resetTabuTimer();
        clearRecording(true);
        renderTabu(root);
      };
    });

    $$('[data-tabu-dur]', root).forEach(btn => {
      btn.onclick = () => {
        t.duration = Number(btn.dataset.tabuDur);
        resetTabuTimer();
        renderTabu(root);
      };
    });

    const toggleHide = () => {
      t.hidden = !t.hidden;
      renderTabu(root);
    };
    $('#btn-tabu-hide', root).onclick = toggleHide;
    const unhide = $('#btn-tabu-unhide', root);
    if (unhide) unhide.onclick = toggleHide;

    const timerToggle = $('#btn-timer-toggle', root);
    const timerReset = $('#btn-timer-reset', root);
    if (timerToggle) timerToggle.onclick = toggleTabuTimer;
    if (timerReset) timerReset.onclick = () => { resetTabuTimer(); renderTabu(root); };

    function advanceTabu(outcome) {
      if(t.duration&&t.remaining<=0)return showToast('Reinicia el tiempo para seguir.');
      if(outcome==='ok'){t.scores[t.player]++;t.failed.delete(card);}else t.failed.add(card);
      if (outcome === 'ok') {
        t.stats.ok += 1;
        logTurn('Palabras prohibidas', lvlNames[lvl], card.palabra, t.showHint ? 'con_ayuda' : 'conseguido');
        playTone('ok');
        showToast(`✓ ¡Bien explicado! (${card.palabra})`);
      } else if (outcome === 'bad') {
        t.stats.bad += 1;
        logTurn('Palabras prohibidas', lvlNames[lvl], `${card.palabra} (palabra prohibida)`, 'repetir');
        playTone('bad');
        showToast('✗ ¡Ups! Se escapó una palabra prohibida.');
      } else {
        t.stats.skip += 1;
        playTone('click');
      }
      if(t.teams>1&&!t.duration)t.player=(t.player+1)%t.teams;
      t.indices[lvl] += 1;
      if (t.indices[lvl] >= t.queues[lvl].length) {
        buildTabuQueue(lvl);
        showToast('🔀 ¡Has completado todo el mazo! Barajando de nuevo.');
      }
      t.showHint = false;
      clearRecording(true);
      renderTabu(root);
    }

    $('#btn-tabu-ok', root).onclick = () => advanceTabu('ok');
    $('#btn-tabu-bad', root).onclick = () => advanceTabu('bad');
    $('#btn-tabu-skip', root).onclick = () => advanceTabu('skip');

    $('#btn-tabu-hint', root).onclick = () => {
      t.showHint = !t.showHint;
      renderTabu(root);
    };
    $('#btn-tabu-tts', root).onclick = () => speakText(`Pista: ${card.pista}`);
    $('#btn-tabu-shuffle', root).onclick = () => {
      buildTabuQueue(lvl);
      t.showHint = false;
      playTone('click');
      showToast('Mazo barajado.');
      renderTabu(root);
    };

    renderRecorderBox();
    bindEvalEvents();
  }

  // ---- MÓDULO 3: DADOS DE HISTORIAS (STORY CUBES · 6 DADOS / 36 CARAS) ----
  function renderDados(root) {
    const d = state.dados;
    const faceItems = d.rolled.map(item => {
      const dieObj = [...B.DADOS,...OralBank.dice].find(x => x.id === item.dieId);
      const face = dieObj.caras[item.faceIdx];
      return { ...item, face };
    });
    const storySummary = faceItems.map(f => f.face.texto).join(' · ');

    root.innerHTML = `
      <div class="module-header">
        <div>
          <h1>3. Dados de historias</h1>
          <p>Lanza los dados ilustrados, ordénalos en el orden que prefieras e inventa una historia oral con inicio, nudo y desenlace.</p>
        </div>
      </div>

      <div class="controls-bar">
        <div class="controls-group">
          <span class="control-label">Número de dados:</span>
          <div class="seg-group">
            ${[[3, '⭐ 3 dados'], [4, '⭐⭐ 4 dados'], [5, '⭐⭐⭐ 5 dados'], [6, 'Todos (6)']].map(([n, lbl]) => `
              <button type="button" class="seg-btn" data-dice-count="${n}" aria-pressed="${d.count === n}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div class="controls-group">
          <button type="button" class="btn btn-soft btn-sm" id="btn-toggle-dice-labels">
            ${d.showLabels ? '🏷️ Ocultar palabras' : '🏷️ Mostrar palabras'}
          </button>
          <button type="button" class="btn btn-indigo" id="btn-roll-all">🎲 Lanzar dados</button>
        </div>
      </div>

      <div class="stage-grid">
        <div class="stage-card">
          <div class="card-meta-row">
            <span class="badge-cat" style="background:var(--indigo-soft); color:var(--indigo); border-color:var(--indigo-border);">Ordena con ← → o bloquea 🔒 tus favoritos</span>
            <span class="counter-pill">${d.count} dados activos (de 36 caras)</span>
          </div>

          <div class="dice-board">
            ${faceItems.map((item, idx) => `
              <div class="die-card ${d.isRolling && !item.locked ? 'rolling' : ''} ${item.locked ? 'locked' : ''}" style="border-color: ${item.locked ? 'var(--warn)' : item.color};">
                <span class="die-step-badge" style="background:${item.bg}; color:${item.color};">${d.thematic?item.dieName:'Dado '+(idx+1)}</span>
                <div class="die-face">
                  <img src="${item.face.img}" alt="${escapeHtml(item.face.texto)}">
                </div>
                <div class="die-label">${d.showLabels ? escapeHtml(item.face.texto) : ''}</div>
                <div class="die-controls">
                  <button type="button" class="die-mini-btn" data-die-move="${idx}:-1" ${idx === 0 ? 'disabled' : ''} title="Mover a la izquierda" aria-label="Mover dado ${idx + 1} a la izquierda">←</button>
                  <button type="button" class="die-mini-btn ${item.locked ? 'active' : ''}" data-die-lock="${idx}" title="${item.locked ? 'Desbloquear dado' : 'Bloquear dado'}" aria-pressed="${item.locked}">${item.locked ? '🔒' : '🔓'}</button>
                  <button type="button" class="die-mini-btn" data-die-reroll="${idx}" title="Volver a tirar solo este dado" aria-label="Relanzar dado ${idx + 1}">🎲</button>
                  <button type="button" class="die-mini-btn" data-die-move="${idx}:1" ${idx === faceItems.length - 1 ? 'disabled' : ''} title="Mover a la derecha" aria-label="Mover dado ${idx + 1} a la derecha">→</button>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="twist-banner">
            <div>
              <div style="font-size:0.78rem; font-weight:700; text-transform:uppercase; color:var(--indigo); margin-bottom:2px;">✨ Giro creativo (opcional)</div>
              <div class="twist-text">${d.twist ? escapeHtml(d.twist) : 'Pulsa «Sacar giro» si quieres añadir un reto extra a la historia.'}</div>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-indigo btn-sm" id="btn-new-twist">✨ Sacar giro</button>
              ${d.twist ? `<button type="button" class="btn btn-soft btn-sm" id="btn-clear-twist">Quitar</button>` : ''}
            </div>
          </div>

          <div class="story-template" aria-label="Plantilla narrativa en tres pasos">
            <div class="story-step">
              <strong>1. Al principio</strong>
              <p>Había una vez... ¿Quién aparece y dónde empieza la historia?</p>
            </div>
            <div class="story-step">
              <strong>2. Después (El problema)</strong>
              <p>De repente... ¿Qué ocurre con los objetos o personajes?</p>
            </div>
            <div class="story-step">
              <strong>3. Al final</strong>
              <p>Por suerte... ¿Cómo lo resuelven y cómo acaba todo?</p>
            </div>
          </div>

          <div class="action-footer">
            <button type="button" class="btn btn-soft btn-sm" id="btn-tts-dice">🔊 Leer palabras de los dados</button>
            <button type="button" class="btn btn-indigo" id="btn-roll-bottom">🎲 Lanzar de nuevo</button>
          </div>
        </div>

        <aside class="side-stack">
          <div id="recorder-slot"></div>
          ${buildHelpAccordionHtml('dados', true)}
          ${buildEvalHtml('Dados de historias', `${d.count} dados`, storySummary)}
        </aside>
      </div>
    `;

    const game=Cuaderno.el(root,'div','','notebook oral-row');
    root.querySelector('.controls-bar').before(game);
    Cuaderno.select(game,'Dados',['Originales','Personaje, lugar, objeto y trama'],d.thematic?1:0,i=>{d.thematic=i;d.count=6;initDados(false);renderDados(root);});
    const modes=['Individual','Encadenada','Cooperativa','Giro sorpresa','Otro punto de vista'];
    Cuaderno.select(game,'Narración',modes,d.mode||0,i=>{d.mode=i;d.round=0;renderDados(root);});
    const turn=d.round||0;
    Cuaderno.el(game,'strong',['Crea un inicio, un problema y una solución.','Turno '+(turn+1)+' · Continúa la última frase e incorpora el dado '+(turn%faceItems.length+1),['Presenta a los personajes','Explica el conflicto','Inventa la solución'][turn%3],'Incluye esta sorpresa · '+['Cambia el tiempo','Desaparece un objeto','Aparece una carta','La puerta está cerrada'][turn%4],'Narra como si fueras '+['el protagonista','un testigo','el personaje que ayuda'][turn%3]][d.mode||0]);
    if(d.mode)Cuaderno.btn(game,'Siguiente turno',()=>{d.round=turn+1;renderDados(root);});
    $$('[data-dice-count]', root).forEach(btn => {
      btn.onclick = () => {
        d.count = Number(btn.dataset.diceCount);
        initDados(false);
        clearRecording(true);
        triggerDiceAnimation(root);
      };
    });

    $('#btn-toggle-dice-labels', root).onclick = () => {
      d.showLabels = !d.showLabels;
      renderDados(root);
    };

    const rollAll = () => {
      initDados(true);
      clearRecording(true);
      triggerDiceAnimation(root);
    };
    $('#btn-roll-all', root).onclick = rollAll;
    $('#btn-roll-bottom', root).onclick = rollAll;

    $$('[data-die-lock]', root).forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.dieLock);
        d.rolled[i].locked = !d.rolled[i].locked;
        playTone('click');
        renderDados(root);
      };
    });

    $$('[data-die-reroll]', root).forEach(btn => {
      btn.onclick = () => {
        const i = Number(btn.dataset.dieReroll);
        const item = d.rolled[i];
        const dieObj = [...B.DADOS,...OralBank.dice].find(x => x.id === item.dieId);
        let nextFace = Math.floor(Math.random() * dieObj.caras.length);
        if (nextFace === item.faceIdx) nextFace = (nextFace + 1) % dieObj.caras.length;
        item.faceIdx = nextFace;
        item.locked = false;
        playTone('click');
        renderDados(root);
      };
    });

    $$('[data-die-move]', root).forEach(btn => {
      btn.onclick = () => {
        const [idxStr, dirStr] = btn.dataset.dieMove.split(':');
        const idx = Number(idxStr);
        const target = idx + Number(dirStr);
        if (target < 0 || target >= d.rolled.length) return;
        [d.rolled[idx], d.rolled[target]] = [d.rolled[target], d.rolled[idx]];
        playTone('click');
        renderDados(root);
      };
    });

    $('#btn-new-twist', root).onclick = () => {
      if (!d.twistQueue.length || d.twistIdx >= d.twistQueue.length) initTwistQueue();
      d.twist = d.twistQueue[d.twistIdx++];
      playTone('click');
      renderDados(root);
    };
    const clearTwistBtn = $('#btn-clear-twist', root);
    if (clearTwistBtn) {
      clearTwistBtn.onclick = () => {
        d.twist = '';
        renderDados(root);
      };
    }

    $('#btn-tts-dice', root).onclick = () => {
      const msg = `Tus dados son: ${faceItems.map((f, i) => `dado ${i + 1}, ${f.face.texto}`).join('; ')}.${d.twist ? ' Giro creativo: ' + d.twist : ''}`;
      speakText(msg);
    };

    renderRecorderBox();
    bindEvalEvents();
  }

  function triggerDiceAnimation(root) {
    state.dados.isRolling = true;
    playTone('click');
    renderDados(root);
    setTimeout(() => {
      state.dados.isRolling = false;
      $$('.die-card.rolling', root).forEach(el => el.classList.remove('rolling'));
    }, 440);
  }

  // ---------------- MODALES: ALUMNADO Y RESUMEN CSV ----------------
  function openModal(id) {
    const m = $('#' + id);
    if (m) m.hidden = false;
  }

  function closeModal(id) {
    const m = $('#' + id);
    if (m) m.hidden = true;
  }

  function saveStudents() {
    try {
      localStorage.setItem(STORAGE_STUDENTS, JSON.stringify({
        list: state.studentList,
        active: state.activeStudents
      }));
    } catch {}
    updateTopbarCounters();
  }

  function renderStudentsPills() {
    const box = $('#student-pills-container');
    box.innerHTML = state.studentList.map(name => {
      const active = state.activeStudents.includes(name);
      return `<button type="button" class="student-pill" data-st="${escapeHtml(name)}" aria-pressed="${active}">${escapeHtml(name)}</button>`;
    }).join('');

    $$('.student-pill', box).forEach(btn => {
      btn.onclick = () => {
        const name = btn.dataset.st;
        if (state.activeStudents.includes(name)) {
          state.activeStudents = state.activeStudents.filter(x => x !== name);
        } else {
          state.activeStudents.push(name);
        }
        saveStudents();
        renderStudentsPills();
      };
    });
  }

  function openStudentsModal() {
    renderStudentsPills();
    openModal('modal-students');
  }

  function openSummaryModal() {
    const log = state.sessionLog;
    const total = log.length;
    const ok = log.filter(e => e.resultado === 'conseguido').length;
    const help = log.filter(e => e.resultado === 'con_ayuda').length;
    const retry = log.filter(e => e.resultado === 'repetir').length;
    const resLabels = { conseguido: '🟢 Conseguido', con_ayuda: '🟡 Con ayuda', repetir: '🔵 Repetir' };

    $('#summary-body').innerHTML = `
      <p style="color:var(--muted); margin-bottom:14px;">
        <strong>Sesión:</strong> ${escapeHtml(state.activeStudents.length ? state.activeStudents.join(', ') : 'Práctica libre')}
      </p>
      <div class="summary-stats">
        <div class="stat-box"><strong>${total}</strong><span>Turnos totales</span></div>
        <div class="stat-box"><strong style="color:var(--ok);">${ok}</strong><span>Conseguidos</span></div>
        <div class="stat-box"><strong style="color:var(--warn);">${help}</strong><span>Con ayuda</span></div>
        <div class="stat-box"><strong style="color:var(--info);">${retry}</strong><span>Repetir</span></div>
      </div>
      ${total === 0
        ? `<p style="color:var(--muted); text-align:center; padding: 18px 0;">Aún no hay turnos registrados en esta sesión. Usa el semáforo 🚦 o los botones de Tabú/Objetos para ir guardando evidencias.</p>`
        : `<ul class="log-list">
            ${log.map(e => `
              <li>
                <div>
                  <strong>${escapeHtml(e.modulo)}</strong> ${e.nivel ? `<span style="color:var(--muted);">(${escapeHtml(e.nivel)})</span>` : ''}
                  <div style="color:var(--muted); font-size:0.84rem;">${escapeHtml(e.detalle)} ${e.etiquetas.length ? '· ' + escapeHtml(e.etiquetas.join(', ')) : ''}</div>
                </div>
                <div style="text-align:right; white-space:nowrap;">
                  <div>${resLabels[e.resultado] || escapeHtml(e.resultado)}</div>
                  <small style="color:var(--muted);">${escapeHtml(e.hora)}</small>
                </div>
              </li>
            `).join('')}
          </ul>`
      }
    `;
    openModal('modal-summary');
  }

  function exportSummaryCsv() {
    if (!state.sessionLog.length) {
      showToast('No hay turnos registrados todavía para exportar.');
      return;
    }
    const headers = ['Fecha', 'Hora', 'Alumnado', 'Módulo', 'Nivel', 'Actividad', 'Resultado', 'Indicadores'];
    const csvEscape = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = [
      headers.map(csvEscape).join(';'),
      ...state.sessionLog.slice().reverse().map(e => [
        e.fechaIso.slice(0, 10),
        e.hora,
        e.alumnos,
        e.modulo,
        e.nivel,
        e.detalle,
        e.resultado,
        e.etiquetas.join(', ')
      ].map(csvEscape).join(';'))
    ];
    const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expresion_oral_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('CSV descargado (compatible con Excel y Additio).');
  }

  function openCustomModal() {
    if (!window.ORAL_FASE4) return;
    window.ORAL_FASE4.renderCustomModal(
      $('#custom-modal-body'),
      () => {
        buildRetosQueue();
        buildTabuQueue(0);buildTabuQueue(1);
        buildTabuQueue(2);
        buildTabuQueue(3);
        if (window.ORAL_MODULOS_FASE2) window.ORAL_MODULOS_FASE2.rebuildQueues();
        renderCurrentView();
      },
      showToast
    );
    openModal('modal-custom');
  }

  function openPrintModal() {
    if (!window.ORAL_FASE4) return;
    window.ORAL_FASE4.renderPrintModal($('#print-modal-body'), showToast);
    openModal('modal-print');
  }

  // ---------------- EVENTOS GLOBALES ----------------
  function bindGlobalEvents() {
    $('#btn-home-brand').onclick = () => navigateTo('home');
    $$('.nav-pill').forEach(btn => {
      btn.onclick = () => navigateTo(btn.dataset.view);
    });

    $('#btn-toggle-dua').onclick = () => {
      state.dua = !state.dua;
      applyPrefs();
      showToast(state.dua ? 'Modo lectura cómoda DUA activado.' : 'Modo lectura cómoda desactivado.');
    };

    $('#btn-toggle-pdi').onclick = () => {
      state.pdi = !state.pdi;
      applyPrefs();
      showToast(state.pdi ? 'Modo Pizarra Digital (PDI) activado.' : 'Modo PDI desactivado.');
    };

    const btnCustom = $('#btn-open-custom');
    const btnPrint = $('#btn-open-print');
    if (btnCustom) btnCustom.onclick = openCustomModal;
    if (btnPrint) btnPrint.onclick = openPrintModal;

    const btnStudents = $('#btn-open-students');
    if (btnStudents) {
      btnStudents.onclick = openStudentsModal;
      if (window.Aula && typeof window.Aula.attempt === 'function') {
        btnStudents.hidden = true;
      }
    }
    $('#btn-open-summary').onclick = openSummaryModal;

    $('#btn-add-student').onclick = () => {
      const inp = $('#new-student-input');
      const val = inp.value.trim();
      if (!val) return;
      if (!state.studentList.includes(val)) state.studentList.push(val);
      if (!state.activeStudents.includes(val)) state.activeStudents.push(val);
      inp.value = '';
      saveStudents();
      renderStudentsPills();
    };

    $('#new-student-input').addEventListener('keydown', ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        $('#btn-add-student').click();
      }
    });

    $('#btn-clear-students').onclick = () => {
      state.activeStudents = [];
      saveStudents();
      renderStudentsPills();
      showToast('Sesión cambiada a práctica libre.');
    };

    $('#btn-export-csv').onclick = exportSummaryCsv;
    $('#btn-reset-session').onclick = () => {
      state.sessionLog = [];
      state.tabu.stats = { ok: 0, bad: 0, skip: 0 };
      updateTopbarCounters();
      openSummaryModal();
      showToast('Sesión reiniciada.');
    };

    $$('[data-close-modal]').forEach(btn => {
      btn.onclick = () => closeModal(btn.dataset.closeModal);
    });
    $$('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', ev => {
        if (ev.target === bd) bd.hidden = true;
      });
    });
    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        $$('.modal-backdrop').forEach(bd => { bd.hidden = true; });
      }
    });
  }

  // ---------------- ARRANQUE ----------------
  applyPrefs();
  updateTopbarCounters();
  bindGlobalEvents();
  renderCurrentView();
})();
