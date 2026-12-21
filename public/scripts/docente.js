(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  let state = null;
  let liveMode = false;
  let liveTimer = null;
  let lastLoadedAt = null;
  let currentPage = 1;
  let pageSize = 50;
  const LIVE_SOUND_KEY = 'mi-aula-live-sound';
  const BASE_DOC_TITLE = document.title;
  let liveSoundEnabled = false;
  let helpAudioCtx = null;
  let helpTrackerInitialized = false;
  const seenHelpByToken = new Map();

  function playHelpChime() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      helpAudioCtx ||= new Ctx();
      if (helpAudioCtx.state === 'suspended') helpAudioCtx.resume();
      const now = helpAudioCtx.currentTime;
      for (const [freq, start, dur] of [[587.33, 0, 0.18], [880, 0.16, 0.28]]) {
        const osc = helpAudioCtx.createOscillator();
        const gain = helpAudioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.08, now + start);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(helpAudioCtx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur);
      }
    } catch {}
  }

  function applyLiveSound(enabled) {
    liveSoundEnabled = Boolean(enabled);
    const btn = $('liveSoundBtn');
    const lbl = $('liveSoundLabel');
    if (btn) btn.setAttribute('aria-pressed', String(liveSoundEnabled));
    if (lbl) lbl.textContent = liveSoundEnabled ? '🔔 Aviso ayuda' : '🔕 Aviso ayuda';
  }
  try {
    applyLiveSound(localStorage.getItem(LIVE_SOUND_KEY) === '1');
  } catch {}
  if ($('liveSoundBtn')) {
    $('liveSoundBtn').addEventListener('click', () => {
      const next = !liveSoundEnabled;
      applyLiveSound(next);
      try { localStorage.setItem(LIVE_SOUND_KEY, next ? '1' : '0'); } catch {}
      if (next) playHelpChime();
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
  }

  function formatDuration(ms) {
    const sec = Math.max(0, Math.round((Number(ms) || 0) / 1000));
    if (sec < 60) return `${sec} s`;
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    if (mins < 60) return rem > 0 ? `${mins} min ${rem} s` : `${mins} min`;
    const hrs = Math.floor(mins / 60);
    return `${hrs} h ${mins % 60} min`;
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      return new Intl.DateTimeFormat('es-ES', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  function showNotice(text, isError = false) {
    const el = $('dashNotice');
    if (!text) {
      el.hidden = true;
      return;
    }
    el.textContent = text;
    el.className = isError ? 'notice error' : 'notice';
    el.hidden = false;
    setTimeout(() => {
      if (el.textContent === text) el.hidden = true;
    }, 4500);
  }

  function renderAccuracy(acc, attempts) {
    if (!attempts || acc === null || acc === undefined) {
      return '<span style="color:var(--ink-muted)">Sin intentos</span>';
    }
    const cls = acc >= 80 ? '' : (acc >= 50 ? 'mid' : 'low');
    return `
      <div class="acc-wrap">
        <div class="acc-bar"><div class="acc-fill ${cls}" style="width:${acc}%"></div></div>
        <span class="acc-num">${acc}%</span>
      </div>`;
  }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      if(target==='turnos' && !$('tab-turnos').querySelector('#chooseRoom')?.value)window.openStations(state).catch(e=>showNotice(e.message,true));
      if(target==='mapa'&&state)window.openMap(state);
      if(target==='book' && state) window.openBook(state);
      if (target==='planes' && state) window.openPlanner(state,showNotice,loadDashboard);
      document.querySelectorAll('.tab-btn').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
      document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.hidden = panel.id !== `tab-${target}`;
      });
    });
  });

  // Dark comfort mode synced with portal
  const DARK_KEY = 'mi-aula-dark';
  function applyDarkMode(enabled) {
    document.documentElement.classList.toggle('portal-dark', enabled);
    const btn = $('darkModeBtn');
    if (btn) btn.setAttribute('aria-pressed', String(enabled));
  }
  try {
    applyDarkMode(localStorage.getItem(DARK_KEY) === '1');
  } catch {}
  if ($('darkModeBtn')) {
    $('darkModeBtn').addEventListener('click', () => {
      const next = !document.documentElement.classList.contains('portal-dark');
      applyDarkMode(next);
      try { localStorage.setItem(DARK_KEY, next ? '1' : '0'); } catch {}
    });
  }

  // Auth check & login
  async function checkAuth() {
    const res = await fetch('/api/teacher/status', { cache: 'no-store' });
    const status = await res.json();
    if (status.aulaName) $('headerAulaName').textContent = status.aulaName;
    if ($('headerSub')) {
      $('headerSub').textContent = status.accessEmail
        ? `Panel docente · ${status.accessEmail}`
        : 'Panel docente';
    }

    if (status.authenticated) {
      $('loginView').hidden = true;
      $('dashView').hidden = false;
      $('logoutBtn').hidden = !status.pinEnabled;
      if ($('defaultPinDashWarn')) {
        $('defaultPinDashWarn').hidden = !(status.pinEnabled && status.isDefaultPin);
      }
      await loadDashboard();
    } else {
      $('dashView').hidden = true;
      $('loginView').hidden = false;
      $('logoutBtn').hidden = true;
      $('defaultPinTip').hidden = !status.isDefaultPin;
      if ($('accessLoginBadge')) {
        if (status.accessEmail) {
          $('accessLoginBadge').textContent = `Sesión Cloudflare Access verificada: ${status.accessEmail}`;
          $('accessLoginBadge').hidden = false;
        } else {
          $('accessLoginBadge').hidden = true;
        }
      }
      $('pinInput').focus();
    }
  }

  $('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    $('loginError').hidden = true;
    try {
      const res = await fetch('/api/teacher/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: $('pinInput').value })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
      $('pinInput').value = '';
      await checkAuth();
    } catch (err) {
      $('loginError').textContent = err.message;
      $('loginError').hidden = false;
      $('pinInput').select();
    }
  });

  $('logoutBtn').addEventListener('click', async () => {
    window.resetMapFilters?.();
    window.stopStations?.();
    $('tab-turnos').replaceChildren();
    $('tab-turnos').hidden=true;
    $('tab-mapa').replaceChildren();
    $('tab-book').replaceChildren();
    $('tab-planes').replaceChildren();
    document.querySelector('.tab-btn[data-tab="sesiones"]').click();
    state=null;
    setLiveMode(false);
    await fetch('/api/teacher/logout', { method: 'POST' });
    await checkAuth();
  });

  // Las pestañas necesitan los datos de la primera carga. Actualizar queda disponible si falla.
  function setInitialStatus(message, failed=false) {
    const notice=$('dashNotice');
    document.querySelectorAll('.tab-btn').forEach(button => {button.disabled=!!message;});
    $('dashView').setAttribute('aria-busy',String(!!message && !failed));
    notice.className=failed?'notice error':'notice';
    notice.textContent=message;
    notice.hidden=!message;
  }

  // Load Dashboard
  async function loadDashboard() {
    const url = new URL('/api/teacher/dashboard', location.origin);
    const range = $('filterRange') ? $('filterRange').value : 'all';
    const fStudent = $('filterStudent') ? $('filterStudent').value : '';
    const fApp = $('filterApp') ? $('filterApp').value : '';
    const fStatus = $('filterStatus') ? $('filterStatus').value : '';

    if (range && range !== 'all') url.searchParams.set('range', range);
    if (fStudent) url.searchParams.set('student', fStudent);
    if (fApp) url.searchParams.set('app', fApp);
    if (fStatus) url.searchParams.set('status', fStatus);
    url.searchParams.set('page', String(currentPage));
    url.searchParams.set('pageSize', String(pageSize));

    const initial=!state;
    if(initial) setInitialStatus('Cargando los datos del aula…');
    try {
      const res = await fetch(url.pathname + url.search, { cache: 'no-store' });
      if (res.status === 401) {
        setLiveMode(false);
        state=null;
        return checkAuth();
      }
      if (!res.ok) throw Error('Carga incompleta');
      const data=await res.json();
      if (!Array.isArray(data?.apps) || !Array.isArray(data.students)) throw Error('Datos incompletos');
      state=data;
    } catch {
      const message='No se pudieron cargar los datos. Pulsa Actualizar para reintentar.';
      if(!state) setInitialStatus(message,true);
      else showNotice(message,true);
      return;
    }
    if(initial) setInitialStatus('');
    if (state.pagination && state.pagination.page) {
      currentPage = state.pagination.page;
    }
    lastLoadedAt = new Date();
    renderAll();
  }

  function formatTimeShort(dateObj) {
    if (!dateObj) return '';
    try {
      return new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(dateObj);
    } catch {
      return '';
    }
  }

  function renderLiveSection() {
    const panel = $('livePanel');
    const grid = $('liveGrid');
    if (!panel || !grid || !state) return;

    const live = Array.isArray(state.liveSessions) ? state.liveSessions : [];
    const helpSessions = live.filter(s => s.help);
    document.title = helpSessions.length > 0
      ? `(${helpSessions.length} ayuda) ${BASE_DOC_TITLE}`
      : BASE_DOC_TITLE;

    const newlyAsking = [];
    const activeTokens = new Set();
    for (const s of live) {
      activeTokens.add(s.token);
      const helpAt = Number(s.activity?.help || 0);
      if (s.help && helpAt) {
        const prev = seenHelpByToken.get(s.token) || 0;
        if (helpAt > prev) {
          seenHelpByToken.set(s.token, helpAt);
          if (helpTrackerInitialized) newlyAsking.push(s);
        }
      } else if (!s.help && seenHelpByToken.has(s.token)) {
        seenHelpByToken.delete(s.token);
      }
    }
    for (const k of [...seenHelpByToken.keys()]) {
      if (!activeTokens.has(k)) seenHelpByToken.delete(k);
    }
    helpTrackerInitialized = true;

    if (newlyAsking.length) {
      if (liveSoundEnabled) playHelpChime();
      const who = newlyAsking.map(s => s.students.join(', ')).join(' · ');
      showNotice(`🔔 Solicitud de ayuda: ${who}`);
    }

    if (!live.length) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    if ($('liveUpdated')) {
      const t = formatTimeShort(lastLoadedAt);
      $('liveUpdated').textContent = t ? `Actualizado: ${t}` : '';
    }
    if ($('livePanelSub')) {
      const attentionCount = live.filter(s => s.needsAttention).length;
      $('livePanelSub').textContent = attentionCount > 0
        ? `${live.length} ${live.length === 1 ? 'sesión activa' : 'sesiones activas'} · ${attentionCount} con aviso de apoyo recomendado.`
        : `${live.length} ${live.length === 1 ? 'sesión activa' : 'sesiones activas'} ahora. Pulsa una tarjeta para ver las respuestas.`;
    }

    grid.replaceChildren();
    for (const s of live) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'live-card' + (s.needsAttention ? ' attention' : '');

      const badge = s.needsAttention
        ? '<span class="live-flag">Apoyo recomendado</span>'
        : (s.isRecentlyActive ? '<span class="live-flag ok">Trabajando</span>' : '<span class="code-chip">' + escapeHtml(s.code) + '</span>');

      btn.innerHTML = `
        <div class="live-card-top">
          <span class="live-card-who">${escapeHtml(s.students.join(', '))}</span>
          ${badge}
        </div>
        <div class="live-card-app">${escapeHtml(s.appTitle)} · <span style="font-family:var(--font-mono);font-size:11.5px;">${escapeHtml(s.code)}</span></div>
        <div>${renderAccuracy(s.accuracy, s.attempts)}</div>
        <div class="live-card-meta">
          <span>${s.correct}/${s.attempts} aciertos · ${s.hints} pistas</span>
          <span>${escapeHtml(formatDuration(s.activeMs))}</span>
        </div>
      `;
      btn.addEventListener('click', () => openSessionDetail(s.token));
      const box=document.createElement('article');
      box.className='follow-card';
      const a=s.activity||{}, c=s.command||{};
      const alert=s.help?'Solicita ayuda':c.pause?'En pausa':a.errors>=3?'Tres o más errores seguidos':s.idle?'Dos minutos sin interacción':'';
      const detail=document.createElement('div');
      detail.innerHTML=(alert?'<strong class="attention-label">'+alert+'</strong>':'')+
        '<p>'+escapeHtml(a.prompt||'Esperando el primer ejercicio')+'</p>'+
        (a.total?'<progress max="'+Number(a.total)+'" value="'+Number(a.done||0)+'"></progress> '+(a.done||0)+' de '+a.total:'')+
        (c.note?'<p><b>Observación</b> '+escapeHtml(c.note)+'</p>':'');
      const controls=document.createElement('div');controls.className='st-buttons';
      const add=(action,label)=>{
        const b=document.createElement('button');b.type='button';b.className='btn btn-sm';b.textContent=label;
        b.onclick=async()=>{
          if(action==='finish'&&!confirm('¿Finalizar la sesión de '+s.students.join(', ')+'? Las respuestas pendientes sin conexión podrían quedar sin enviar.'))return;
          const text=action==='note'?prompt('Observación docente para esta sesión',c.note||''):'';
          if(text===null)return;
          b.disabled=true;
          try{
            await window.planRequest({kind:'control',key:s.token,value:{action,text}});
            await loadDashboard();
          }catch(e){showNotice(e.message,true);b.disabled=false;}
        };
        controls.append(b);
      };
      if(s.help)add('ack','Atender ayuda');
      add(c.pause?'resume':'pause',c.pause?'Reanudar':'Pausar');
      add('extend','+5 min');add('note','Anotar');add('finish','Finalizar');
      box.append(btn,detail,controls);grid.append(box);
    }
  }

  function renderWeakSpotsSection() {
    const panel = $('weakPanel');
    const grid = $('weakGrid');
    if (!panel || !grid || !state) return;

    const spots = Array.isArray(state.weakSpots) ? state.weakSpots : [];
    if (!spots.length) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    grid.replaceChildren();
    for (const w of spots) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'weak-card';
      const label = [w.mode, w.level].filter(Boolean).join(' · ') || 'Actividad general';
      btn.innerHTML = `
        <div class="weak-card-head">
          <span class="weak-card-app">${escapeHtml(w.appTitle)}</span>
          <span class="live-flag">${w.accuracy}%</span>
        </div>
        <div class="weak-card-title">${escapeHtml(label)}</div>
        <div class="weak-card-meta">${w.correct} de ${w.attempts} aciertos · Pulsar para filtrar sesiones</div>
      `;
      btn.addEventListener('click', async () => {
        $('filterApp').value = w.app || '';
        $('filterStudent').value = '';
        currentPage = 1;
        await loadDashboard();
        $('sessionsBody').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      grid.append(btn);
    }
  }

  function renderDay(){
    const root=$('day16');
    if(!root||!state.today){if(root)root.hidden=true;return;}
    root.hidden=false;
    const {rows,date}=state.today;
    const touched=rows.filter(r=>r.attempts).length;
    const title=id=>state.apps.find(a=>a.id===id)?.title||id;
    const focus=root.contains(document.activeElement)?document.activeElement.dataset.row:null;
    const opened=root.querySelector('details')?.open??true;
    root.innerHTML='<details '+(opened?'open':'')+'><summary>Hoy en el aula · '+escapeHtml(date.split('-').reverse().join('/'))+' · '+touched+' de '+rows.length+' con respuestas individuales</summary>'+
      '<p>Sesiones iniciadas hoy en Madrid. Los equipos se cuentan aparte. Los filtros de sesiones no modifican esta vista.</p>'+
      '<div class="grid8">'+rows.map((r,i)=>{
        const status=r.active?'En curso':r.attempts?'Con respuestas':r.individual?'Sin intentos':r.team?'En equipo':'Sin sesión';
        return '<article><small>'+escapeHtml(r.course||'')+' · '+status+'</small><h3>'+escapeHtml(r.name)+'</h3>'+
          '<div>'+(r.attempts?r.correct+' aciertos de '+r.attempts+' intentos':'Sin respuestas individuales')+'</div>'+
          '<small>'+r.hints+' pistas · '+r.team+' sesiones en equipo</small><p>'+r.apps.map(a=>escapeHtml(title(a))).join(' · ')+'</p>'+
          '<button class="btn btn-sm" type="button" data-row="'+i+'">Ver informe</button></article>';
      }).join('')+'</div></details>';
    root.querySelectorAll('button[data-row]').forEach(b=>{
      b.onclick=()=>openStudentReport(rows[+b.dataset.row].name);
      if(b.dataset.row===focus)b.focus({preventScroll:true});
    });
  }

  function renderAll() {
    if (!state) return;

    $('headerAulaName').textContent = state.config.aulaName || 'Mi aula';
    if ($('headerSub')) {
      $('headerSub').textContent = state.accessEmail
        ? `Panel docente · ${state.accessEmail}`
        : 'Panel docente';
    }
    $('logoutBtn').hidden = !state.config.pinEnabled;

    renderDay();
    // Metrics
    $('mSessions').textContent = state.metrics.totalSessions;
    $('mActiveSub').textContent = `${state.metrics.activeSessions} ${state.metrics.activeSessions === 1 ? 'activa' : 'activas'} ahora`;
    $('mAttempts').textContent = state.metrics.totalAttempts;
    $('mCorrectSub').textContent = `${state.metrics.totalCorrect} aciertos`;
    $('mAccuracy').textContent = state.metrics.accuracy === null ? '—' : `${state.metrics.accuracy}%`;
    $('mTime').textContent = formatDuration(state.metrics.totalActiveMs);

    const truncNote = $('sessionsTruncatedNote');
    if (truncNote) {
      const p = state.pagination;
      if (p && p.totalItems > p.pageSize) {
        truncNote.textContent = `Mostrando ${p.startIndex}–${p.endIndex} de ${p.totalItems} sesiones (página ${p.page} de ${p.totalPages}). Los totales y la matriz incluyen todo el periodo.`;
        truncNote.hidden = false;
      } else {
        truncNote.hidden = true;
      }
    }

    // Populate filters
    const prevStudent = $('filterStudent').value;
    const prevApp = $('filterApp').value;

    const studentNames = [...new Set([
      ...state.students.map(s => (typeof s === 'string' ? s : s.name)),
      ...(state.byStudent || []).map(s => s.name)
    ])].sort((a, b) => a.localeCompare(b, 'es'));

    $('filterStudent').innerHTML = '<option value="">Todos</option>' +
      studentNames.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
    $('filterStudent').value = prevStudent;

    $('filterApp').innerHTML = '<option value="">Todas</option>' +
      state.apps.filter(a => a.builtIn).concat([{id:'repaso',title:'Entrena tu memoria'},{id:'banco',title:'Banco de ejercicios'}]).map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join('');
    $('filterApp').value = prevApp;

    renderLiveSection();
    renderWeakSpotsSection();
    renderSessionsTable();
    renderStudentsSection();
    renderAppsSection();
    renderConfigSection();
  }

  function renderSessionsTable() {
    const fRange = $('filterRange') ? $('filterRange').value : 'all';
    const fStudent = $('filterStudent').value;
    const fApp = $('filterApp').value;

    // Update CSV export link with active filters
    const csvUrl = new URL('/api/teacher/export.csv', location.origin);
    if (fRange && fRange !== 'all') csvUrl.searchParams.set('range', fRange);
    if (fStudent) csvUrl.searchParams.set('student', fStudent);
    if (fApp) csvUrl.searchParams.set('app', fApp);
    $('exportCsvBtn').href = csvUrl.pathname + csvUrl.search;

    const rows = Array.isArray(state.sessions) ? state.sessions : [];
    const tbody = $('sessionsBody');
    tbody.replaceChildren();

    const pagBar = $('sessionsPagination');
    const pag = state.pagination;
    if (pagBar && pag) {
      if (pag.totalItems === 0) {
        pagBar.hidden = true;
      } else {
        pagBar.hidden = false;
        $('paginationInfo').textContent = `Mostrando ${pag.startIndex}–${pag.endIndex} de ${pag.totalItems} ${pag.totalItems === 1 ? 'sesión' : 'sesiones'}`;
        $('pageIndicator').textContent = `Página ${pag.page} de ${pag.totalPages}`;
        $('prevPageBtn').disabled = !pag.hasPrev;
        $('nextPageBtn').disabled = !pag.hasNext;
        if ($('pageSizeSelect')) $('pageSizeSelect').value = String(pag.pageSize);
      }
    }

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">Todavía no hay sesiones que coincidan con este filtro.<br><small>Abre una aplicación en modo «Trabajo en el aula» para empezar a registrar resultados.</small></td></tr>`;
      return;
    }

    for (const s of rows) {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${escapeHtml(formatDate(s.createdAt))}</td>
        <td><span class="code-chip">${escapeHtml(s.code)}</span></td>
        <td><strong>${escapeHtml(s.students.join(', '))}</strong><br><small>${s.students.length>1?'Cooperativa':'Individual'}${s.excluded?' · Excluida':''}</small></td>
        <td>${escapeHtml(s.appTitle)}</td>
        <td><span class="status-badge status-${escapeHtml(s.status)}">${escapeHtml(s.status)}</span></td>
        <td>
          ${renderAccuracy(s.accuracy, s.attempts)}
          <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px;">${s.correct}/${s.attempts} · ${s.hints} pistas</div>
        </td>
        <td style="white-space:nowrap;">${escapeHtml(formatDuration(s.activeMs))}</td>
        <td class="no-print" style="white-space:nowrap;">
          <button class="btn btn-sm detail-btn" type="button">Ver detalle</button>
          <button type="button" class="btn btn-sm stats-toggle">${s.excluded?'Incluir':'Excluir'}</button>
          <button class="btn btn-danger btn-sm del-session-btn" type="button" title="Eliminar sesión">×</button>
        </td>
      `;

      tr.querySelector('.stats-toggle').onclick=async()=>{
        try {
          await window.planRequest({kind:'exclude',key:s.token,value:!s.excluded});
          await loadDashboard();
        } catch(e) { showNotice(e.message,true); }
      };
      tr.querySelector('.detail-btn').addEventListener('click', () => openSessionDetail(s.token));
      tr.querySelector('.del-session-btn').addEventListener('click', async () => {
        if (!confirm(`¿Eliminar la sesión ${s.code} de ${s.students.join(', ')}?`)) return;
        const r = await fetch(`/api/teacher/sessions/${encodeURIComponent(s.token)}`, { method: 'DELETE' });
        if (r.ok) {
          showNotice('Sesión eliminada.');
          await loadDashboard();
        }
      });
      tbody.append(tr);
    }
  }

  async function openSessionDetail(token) {
    const res = await fetch(`/api/teacher/sessions/${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (!res.ok) return showNotice('No se pudo abrir el detalle de la sesión.', true);
    const { summary, tasks, note, evidence=[] } = await res.json();

    $('detailTitle').textContent = `${summary.appTitle} · ${summary.code}`;
    $('detailSubtitle').textContent = `${summary.students.join(', ')} · ${formatDate(summary.createdAt)} · ${formatDuration(summary.activeMs)}`;

    const body = $('detailBody');
    if (!tasks.length) {
      body.innerHTML = '<div class="empty-cell">Esta sesión todavía no tiene actividades registradas.</div>';
    } else {
      body.innerHTML = tasks.map((t, idx) => {
        const flags = [];
        if (t.hints > 0) flags.push(`${t.hints} ${t.hints === 1 ? 'pista' : 'pistas'}`);
        if (t.teacher) flags.push('Ayuda docente');
        if (t.revealed) flags.push('Solución revelada');
        if (t.skipped && !t.solved) flags.push('Omitida');

        const guidance = t.written!=null && window.Lecturas?.flatMap(b=>b.write.filter(([q])=>t.prompt===b.title+' · '+q))[0]?.[2];
        const attemptsHtml = t.written!=null
          ? '<div style="white-space:pre-wrap;overflow-wrap:anywhere;padding:12px"><strong>Respuesta escrita · revisión docente</strong><p>'+escapeHtml(t.written)+'</p>'+(guidance?'<details><summary>Orientación para revisar</summary>'+escapeHtml(guidance)+'</details>':'')+'</div>'
          : t.attempts.length
          ? t.attempts.map(a => `
              <div class="attempt-item ${a.correct ? 'ok' : 'ko'}">
                <span><strong>${a.correct ? '✓ Correcto' : '✗ Error'}</strong> · ${escapeHtml(a.answer || 'Sin texto')}</span>
                <span style="font-size:12px;opacity:.8;">${escapeHtml(formatDuration(a.taskMs))}</span>
              </div>`).join('')
          : '<div style="font-size:13px;color:var(--ink-muted);margin-top:6px;">Sin respuesta enviada.</div>';

        return `
          <div class="task-card">
            <div class="task-top">
              <div>
                <div class="task-prompt">${idx + 1}. ${escapeHtml(t.prompt)}</div>
                <div class="task-meta">${escapeHtml([t.mode, t.level, flags.join(' · ')].filter(Boolean).join(' · '))}</div>
              </div>
              <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-muted);white-space:nowrap;">${escapeHtml(formatDuration(t.taskMs))}</span>
            </div>
            <div class="attempt-list">${attemptsHtml}</div>
          </div>`;
      }).join('');
    }
    if(evidence.length) body.insertAdjacentHTML('afterbegin',evidence.map(g=>
      `<section class="task-card"><strong>${escapeHtml([g.mode,g.level].filter(Boolean).join(' · '))}</strong>
       <p>${g.exercises} ejercicios · ${g.attempts} intentos · ${g.meanSeconds} s por ejercicio</p>
       <p>A la primera sin ayuda ${g.first} · Autocorrecciones ${g.recovered} · Resueltos con pista ${g.helped} · Soluciones vistas ${g.revealed}</p></section>`).join(''));
    if(note)body.insertAdjacentHTML('afterbegin','<p><b>Observación docente</b> '+escapeHtml(note)+'</p>');
    $('detailDialog').showModal();
  }

  $('closeDetailBtn').addEventListener('click', () => $('detailDialog').close());
  $('detailDialog').addEventListener('click', e => {
    if (e.target === $('detailDialog')) $('detailDialog').close();
  });

  // Individual Student Report Dialog
  async function openStudentReport(studentName) {
    const fRange = $('reportWindow').value || $('filterRange').value || 'all';
    const url = new URL('/api/teacher/student-report', location.origin);
    url.searchParams.set('student', studentName);
    if (fRange && fRange !== 'all') url.searchParams.set('range', fRange);

    const res = await fetch(url.pathname + url.search, { cache: 'no-store' });
    if (!res.ok) {
      showNotice('No se pudo generar el informe individual.', true);
      return;
    }
    const r = await res.json();

    $('studentReportTitle').textContent = `Informe individual · ${r.student.name}`;
    $('studentReportSubtitle').textContent = `${formatRangeLabel(r.range)} · Generado el ${formatDate(r.generatedAt)}`;

    const ov = r.overview || {};
    const gradeStr = ov.attempts > 0 ? ((ov.correct / ov.attempts) * 10).toFixed(1).replace('.', ',') : '—';
    const accStr = ov.accuracy === null || ov.accuracy === undefined ? '—' : `${ov.accuracy}%`;

    let trendHtml = '<span class="trend-pill">Sin suficientes semanas para comparar</span>';
    if (typeof r.trendDelta === 'number') {
      if (r.trendDelta >= 5) {
        trendHtml = `<span class="trend-pill up">↗ Mejora de +${r.trendDelta} % frente a semanas anteriores</span>`;
      } else if (r.trendDelta <= -5) {
        trendHtml = `<span class="trend-pill down">↘ Descenso de ${r.trendDelta} % frente a semanas anteriores</span>`;
      } else {
        const sign = r.trendDelta > 0 ? '+' : '';
        trendHtml = `<span class="trend-pill">→ Evolución estable (${sign}${r.trendDelta} %)</span>`;
      }
    }

    const timelineHtml = (r.timeline && r.timeline.length)
      ? `<div class="timeline-chart">${r.timeline.map(w => {
          const pct = w.accuracy === null ? 0 : w.accuracy;
          const tone = pct >= 80 ? '' : (pct >= 50 ? 'mid' : 'low');
          return `
            <div class="timeline-col">
              <div class="timeline-pct">${w.accuracy === null ? '—' : `${pct}%`}</div>
              <div class="timeline-bar-wrap">
                <div class="timeline-bar ${tone}" style="height:${w.accuracy === null ? 4 : Math.max(8, pct)}%"></div>
              </div>
              <div class="timeline-lbl">${escapeHtml(w.label)}</div>
              <div class="timeline-meta">${w.sessions} ses. · ${w.attempts} int.</div>
            </div>`;
        }).join('')}</div>`
      : '<p class="report-empty">Todavía no hay suficientes sesiones en este periodo para mostrar la evolución semanal.</p>';

    const strengthsHtml = (r.strengths && r.strengths.length)
      ? `<ul class="report-pill-list">${r.strengths.map(b => {
          const lbl = [b.mode, b.level].filter(Boolean).join(' · ') || 'General';
          return `<li class="report-pill-item good"><span><strong>${escapeHtml(b.appTitle)}</strong> · ${escapeHtml(lbl)}</span><strong>${b.accuracy}% (${b.correct}/${b.attempts})</strong></li>`;
        }).join('')}</ul>`
      : '<p class="report-empty">Aún sin bloques consolidados (se necesitan al menos 2 intentos con ≥ 80 % de acierto).</p>';

    const reinforceHtml = (r.toReinforce && r.toReinforce.length)
      ? `<ul class="report-pill-list">${r.toReinforce.map(b => {
          const lbl = [b.mode, b.level].filter(Boolean).join(' · ') || 'General';
          return `<li class="report-pill-item warn"><span><strong>${escapeHtml(b.appTitle)}</strong> · ${escapeHtml(lbl)}</span><strong>${b.accuracy}% (${b.correct}/${b.attempts})</strong></li>`;
        }).join('')}</ul>`
      : '<p class="report-empty">No se detectan bloques por debajo del 80 % de acierto en este periodo.</p>';

    const appsTableHtml = (r.byApp && r.byApp.length)
      ? `<div class="table-wrap"><table><thead><tr><th>Aplicación</th><th>Área</th><th>Sesiones</th><th>Acierto</th><th>Pistas</th><th>Tiempo</th></tr></thead><tbody>${r.byApp.map(a => `
          <tr>
            <td><strong>${escapeHtml(a.title)}</strong></td>
            <td>${escapeHtml(a.area || '—')}</td>
            <td>${a.sessions}</td>
            <td>${renderAccuracy(a.accuracy, a.attempts)}</td>
            <td>${a.hints || 0}</td>
            <td>${escapeHtml(formatDuration(a.activeMs))}</td>
          </tr>`).join('')}</tbody></table></div>`
      : '<p class="report-empty">Todavía no hay sesiones registradas para este alumno en el periodo seleccionado.</p>';

    const recentHtml = (r.recentSessions && r.recentSessions.length)
      ? `<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Aplicación</th><th>Resultado</th><th>Pistas</th><th>Tiempo</th></tr></thead><tbody>${r.recentSessions.map(s => `
          <tr>
            <td>${escapeHtml(formatDate(s.createdAt))}</td>
            <td><strong>${escapeHtml(s.appTitle)}</strong></td>
            <td>${s.attempts > 0 ? `${s.accuracy}% (${s.correct}/${s.attempts})` : 'Sin intentos'}</td>
            <td>${s.hints || 0}</td>
            <td>${escapeHtml(formatDuration(s.activeMs))}</td>
          </tr>`).join('')}</tbody></table></div>`
      : '<p class="report-empty">Sin sesiones recientes.</p>';

    $('studentReportBody').innerHTML = `
      <div class="report-header-card">
        <div>
          <h3 class="report-student-name">${escapeHtml(r.student.name)}</h3>
          <div class="report-meta">
            ${escapeHtml([r.aulaName || 'Mi aula', r.student.course ? `Curso: ${r.student.course}` : '', `Periodo: ${formatRangeLabel(r.range)}`].filter(Boolean).join(' · '))}
          </div>
        </div>
        <div class="report-meta">Fecha: ${escapeHtml(formatDate(r.generatedAt))}</div>
      </div>

      <div class="report-kpis">
        <div class="report-kpi">
          <div class="report-kpi-label">Sesiones</div>
          <div class="report-kpi-value">${ov.sessions || 0}</div>
          <div class="report-kpi-sub">${(r.byApp || []).length} apps trabajadas</div>
        </div>
        <div class="report-kpi">
          <div class="report-kpi-label">Acierto global</div>
          <div class="report-kpi-value">${accStr}</div>
          <div class="report-kpi-sub">Nota orientativa: ${gradeStr} / 10</div>
        </div>
        <div class="report-kpi">
          <div class="report-kpi-label">Respuestas</div>
          <div class="report-kpi-value">${ov.correct || 0}/${ov.attempts || 0}</div>
          <div class="report-kpi-sub">${ov.hints || 0} pistas · ${ov.reveals || 0} soluciones</div>
        </div>
        <div class="report-kpi">
          <div class="report-kpi-label">Tiempo activo</div>
          <div class="report-kpi-value">${escapeHtml(formatDuration(ov.activeMs || 0))}</div>
          <div class="report-kpi-sub">Trabajo efectivo</div>
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head">
          <h3>Evolución temporal (por semana)</h3>
          ${trendHtml}
        </div>
        ${timelineHtml}
      </div>

      <div class="report-two-col">
        <div class="report-section">
          <div class="report-section-head"><h3>Fortalezas (≥ 80 %)</h3></div>
          ${strengthsHtml}
        </div>
        <div class="report-section">
          <div class="report-section-head"><h3>Contenidos para reforzar (&lt; 80 %)</h3></div>
          ${reinforceHtml}
        </div>
      </div>

      <div class="report-section">
        <div class="report-section-head"><h3>Resumen por aplicación</h3></div>
        ${appsTableHtml}
      </div>

      <div class="report-section">
        <div class="report-section-head"><h3>Últimas sesiones</h3></div>
        ${recentHtml}
      </div>
    `;

    if(r.reading?.length){
      const section=document.createElement('section');
      section.className='report-section';
      const map={
        'Justificar con pistas':'Busco pistas',
        'Localizar información':'Entiendo la pregunta',
        'Relacionar información':'Desmonto oraciones',
        'Vocabulario en contexto':'Entre líneas',
        'Interpretación global':'Busco pistas'
      };
      const rows=r.reading.slice().sort((a,b)=>a.first/a.total-b.first/b.total);
      const weakest=rows.find(x=>x.total>=3&&x.first/x.total<.8);
      const target=weakest&&window.Detectives.find(g=>g.name===(map[weakest.skill]||weakest.skill));
      let advice='Recoge al menos tres respuestas por habilidad para orientar el refuerzo.';
      if(target){
        advice='Refuerzo sugerido para «'+weakest.skill+'» · '+target.name+'. '+target.description+
          ' Prueba una ronda de cinco y compara el primer intento en la próxima sesión.';
      }else if(rows.some(x=>x.total>=3)){
        advice='Alterna talleres con el reto del día y recoge más respuestas en las habilidades menos practicadas.';
      }
      section.innerHTML='<h3>Perfil lector</h3><p>Solo sesiones individuales incluidas en el periodo. Cada pregunta cuenta una vez. Justificar con pistas se valora aparte. Las respuestas escritas quedan para revisión.</p>'+
        '<div style="overflow:auto"><table style="width:100%"><thead><tr><th>Habilidad</th><th>Primer intento sin pista</th><th>Tras reintento sin pista</th><th>Con pista</th><th>Solución vista</th><th>Sin resolver</th><th>Primer intento por semana</th></tr></thead><tbody>'+
        rows.map(g=>'<tr><th scope="row">'+escapeHtml(g.skill)+'</th><td>'+g.first+'/'+g.total+' · '+Math.round(100*g.first/g.total)+' %</td><td>'+g.retry+'</td><td>'+g.helped+'</td><td>'+g.revealed+'</td><td>'+g.pending+'</td><td>'+
          g.weeks.map(w=>escapeHtml(w.label)+' · '+w.first+'/'+w.total).join('<br>')+'</td></tr>').join('')+
        '</tbody></table></div><p>Se muestran hasta cuatro semanas de práctica por habilidad.</p><p><strong>'+escapeHtml(advice)+'</strong></p>';
      $('studentReportBody').querySelector('.report-header-card').after(section);
    }
    if(r.progress?.length){
      const section=document.createElement('section');
      section.className='content-history';
      section.innerHTML='<h3>Evolución por contenido</h3><p>Porcentaje de aciertos por día de práctica. Cada barra indica aciertos e intentos.</p>';
      for(const row of r.progress){
        const h=document.createElement('h4');h.textContent=row.label;section.append(h);
        for(const [day,v] of Object.entries(row.days).sort()){
          const bar=document.createElement('div');
          bar.innerHTML='<span>'+escapeHtml(day.split('-').reverse().join('/'))+'</span><progress max="'+v.attempts+'" value="'+v.correct+'"></progress><b>'+Math.round(v.correct*100/v.attempts)+' % · '+v.correct+'/'+v.attempts+'</b>';
          section.append(bar);
        }
      }
      $('studentReportBody').append(section);
    }
    $('studentReportDialog').showModal();
  }

  if ($('closeStudentReportBtn')) {
    $('closeStudentReportBtn').addEventListener('click', () => $('studentReportDialog').close());
  }
  if ($('studentReportDialog')) {
    $('studentReportDialog').addEventListener('click', e => {
      if (e.target === $('studentReportDialog')) $('studentReportDialog').close();
    });
  }
  if ($('printStudentReportBtn')) {
    $('printStudentReportBtn').addEventListener('click', () => {
      document.body.classList.add('printing-student-report');
      const cleanup = () => {
        document.body.classList.remove('printing-student-report');
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);
      window.print();
      setTimeout(cleanup, 1500);
    });
  }

  // Students section
  function renderStudentsSection() {
    const tbody = $('studentProgressBody');
    tbody.replaceChildren();

    const sorted = [...state.byStudent].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (!sorted.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-cell">Añade alumnado para ver su evolución aquí.</td></tr>';
    } else {
      for (const st of sorted) {
        const acc = st.attempts > 0 ? Math.round((st.correct / st.attempts) * 100) : null;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${escapeHtml(st.name)}</strong></td>
          <td>${escapeHtml(st.course || '—')}</td>
          <td>${st.sessions}</td>
          <td>${renderAccuracy(acc, st.attempts)}</td>
          <td>${escapeHtml(formatDuration(st.activeMs))}</td>
          <td class="no-print">
            <div class="student-actions">
              <button class="btn btn-primary btn-sm report-st-btn" type="button">📄 Informe</button>
              <button class="btn btn-sm view-st-btn" type="button">Sesiones</button>
            </div>
          </td>
        `;
        tr.querySelector('.report-st-btn').addEventListener('click', () => openStudentReport(st.name));
        tr.querySelector('.view-st-btn').addEventListener('click', async () => {
          $('filterStudent').value = st.name;
          currentPage = 1;
          await loadDashboard();
          document.querySelector('.tab-btn[data-tab="sesiones"]').click();
        });
        tbody.append(tr);
      }
    }

    const list = $('rosterList');
    list.replaceChildren();
    if (!state.students.length) {
      list.innerHTML = '<div class="empty-cell" style="padding:20px;">Lista vacía</div>';
      return;
    }

    for (const st of state.students) {
      const name = typeof st === 'string' ? st : st.name;
      const course = typeof st === 'string' ? '' : (st.course || '');
      const row = document.createElement('div');
      row.className = 'roster-item';
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(name)}</strong>
          ${course ? `<span style="margin-left:8px;font-size:12px;color:var(--ink-muted);">${escapeHtml(course)}</span>` : ''}
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button class="btn btn-ghost btn-sm rename-st-btn" type="button" aria-label="Renombrar a ${escapeHtml(name)}">Renombrar</button>
          <button class="btn btn-ghost btn-sm remove-st-btn" type="button" aria-label="Quitar a ${escapeHtml(name)}">Quitar</button>
        </div>
      `;
      row.querySelector('.rename-st-btn').addEventListener('click', async () => {
        const proposed = prompt(`Nuevo nombre para «${name}» (se actualizarán sus sesiones, apoyos DUA y cuaderno):`, name);
        if (proposed === null) return;
        const to = proposed.trim();
        if (!to || to === name) return;
        const res = await fetch('/api/teacher/students/rename', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: name, to })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showNotice(data.error || 'No se pudo renombrar al alumno.', true);
          return;
        }
        const extra = [];
        if (data.updated?.sessions) extra.push(`${data.updated.sessions} sesiones`);
        if (data.updated?.planning) extra.push(`${data.updated.planning} registros de apoyos/cuaderno`);
        showNotice(`Renombrado «${name}» → «${to}»${extra.length ? ' (' + extra.join(' y ') + ' actualizados)' : ''}.`);
        await loadDashboard();
      });
      row.querySelector('.remove-st-btn').addEventListener('click', async () => {
        const next = state.students.filter(item => (typeof item === 'string' ? item : item.name) !== name);
        await saveStudents(next, `Se quitó a ${name} de la lista.`);
      });
      list.append(row);
    }

    renderStudentAppMatrix();
  }

  function formatRangeLabel(range) {
    switch (range) {
      case 'today': return 'Hoy';
      case '7d': return 'Últimos 7 días';
      case '30d': return 'Últimos 30 días';
      case '90d': return 'Último trimestre';
      default: return 'Todo el histórico';
    }
  }

  function renderStudentAppMatrix() {
    const thead = $('matrixHead');
    const tbody = $('matrixBody');
    if (!thead || !tbody || !state) return;

    const scale = $('matrixScale') ? $('matrixScale').value : '10';
    const fRange = $('filterRange') ? $('filterRange').value : 'all';

    // Update Additio CSV export URL
    const additioBtn = $('exportAdditioBtn');
    if (additioBtn) {
      const additioUrl = new URL('/api/teacher/export-additio.csv', location.origin);
      if (fRange && fRange !== 'all') additioUrl.searchParams.set('range', fRange);
      additioUrl.searchParams.set('scale', scale);
      additioBtn.href = additioUrl.pathname + additioUrl.search;
    }

    if ($('matrixSubtitle')) {
      $('matrixSubtitle').textContent = `Periodo: ${formatRangeLabel(fRange)} · Pulsa cualquier celda con resultados para ver sus sesiones.`;
    }

    const builtInApps = (state.apps || []).filter(a => a.builtIn);
    thead.innerHTML = `
      <tr>
        <th>Alumno</th>
        <th>Global</th>
        ${builtInApps.map(a => `<th class="matrix-app-col" title="${escapeHtml(a.title)}">${escapeHtml(a.title)}</th>`).join('')}
      </tr>`;

    tbody.replaceChildren();
    const sorted = [...(state.byStudent || [])].sort((a, b) =>
      (a.course || 'ZZ').localeCompare(b.course || 'ZZ', 'es') || a.name.localeCompare(b.name, 'es')
    );

    if (!sorted.length) {
      tbody.innerHTML = `<tr><td colspan="${builtInApps.length + 2}" class="empty-cell">Añade alumnado para ver la matriz por aplicación.</td></tr>`;
      return;
    }

    const formatCellScore = (correct, attempts) => {
      if (!attempts) return null;
      const pct = Math.round((correct / attempts) * 100);
      const grade = ((correct / attempts) * 10).toFixed(1).replace('.', ',');
      const tone = pct >= 80 ? 'high' : (pct >= 50 ? 'mid' : 'low');
      return {
        label: scale === '100' ? `${pct}%` : grade,
        sub: `${correct}/${attempts}`,
        tone,
        pct
      };
    };

    for (const st of sorted) {
      const tr = document.createElement('tr');
      const globalScore = formatCellScore(st.correct, st.attempts);

      const firstCell = `
        <td>
          <strong>${escapeHtml(st.name)}</strong>
          ${st.course ? `<span class="matrix-course-tag">${escapeHtml(st.course)}</span>` : ''}
        </td>`;

      const globalCell = globalScore
        ? `<td><button type="button" class="matrix-cell-btn ${globalScore.tone}" data-student="${escapeHtml(st.name)}" data-app=""><span class="matrix-score">${escapeHtml(globalScore.label)}</span><span class="matrix-sub">${escapeHtml(globalScore.sub)}</span></button></td>`
        : '<td><span class="matrix-empty">—</span></td>';

      const appCells = builtInApps.map(app => {
        const rec = st.apps && st.apps[app.id];
        if (!rec || (!rec.attempts && !rec.sessions)) {
          return '<td><span class="matrix-empty">—</span></td>';
        }
        const sc = formatCellScore(rec.correct, rec.attempts);
        if (!sc) {
          return `<td><button type="button" class="matrix-cell-btn neutral" data-student="${escapeHtml(st.name)}" data-app="${escapeHtml(app.id)}" title="${escapeHtml(rec.sessions || 1)} sesión sin intentos"><span class="matrix-score">•</span><span class="matrix-sub">${escapeHtml(formatDuration(rec.activeMs || 0))}</span></button></td>`;
        }
        const titleTip = `${st.name} en ${app.title}: ${rec.correct}/${rec.attempts} aciertos (${sc.pct}%) · ${formatDuration(rec.activeMs || 0)}`;
        return `<td><button type="button" class="matrix-cell-btn ${sc.tone}" data-student="${escapeHtml(st.name)}" data-app="${escapeHtml(app.id)}" title="${escapeHtml(titleTip)}"><span class="matrix-score">${escapeHtml(sc.label)}</span><span class="matrix-sub">${escapeHtml(sc.sub)}</span></button></td>`;
      }).join('');

      tr.innerHTML = firstCell + globalCell + appCells;
      tr.querySelectorAll('.matrix-cell-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          $('filterStudent').value = btn.dataset.student || '';
          $('filterApp').value = btn.dataset.app || '';
          currentPage = 1;
          await loadDashboard();
          document.querySelector('.tab-btn[data-tab="sesiones"]').click();
        });
      });
      tbody.append(tr);
    }
  }

  async function saveStudents(students, message) {
    const res = await fetch('/api/teacher/students', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ students })
    });
    if (res.ok) {
      showNotice(message);
      await loadDashboard();
    } else {
      showNotice('No se pudo guardar la lista de alumnado.', true);
    }
  }

  $('addStudentForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('newStudentName').value.trim();
    const course = $('newStudentCourse').value;
    if (!name) return;
    const next = [...state.students, { name, course }];
    $('newStudentName').value = '';
    await saveStudents(next, `${name} añadido a la lista de clase.`);
  });

  function parseBulkLines(text) {
    return text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map(line => {
      const [namePart, coursePart] = line.split(/[,;\t]/);
      return { name: (namePart || '').trim(), course: (coursePart || '').trim() };
    }).filter(s => s.name);
  }

  $('bulkAddBtn').addEventListener('click', async () => {
    const items = parseBulkLines($('bulkStudents').value);
    if (!items.length) return;
    $('bulkStudents').value = '';
    await saveStudents([...state.students, ...items], `Se añadieron ${items.length} alumnos a la lista.`);
  });

  $('bulkReplaceBtn').addEventListener('click', async () => {
    const items = parseBulkLines($('bulkStudents').value);
    if (!items.length) return;
    if (!confirm(`¿Reemplazar toda la lista actual por estos ${items.length} nombres?`)) return;
    $('bulkStudents').value = '';
    await saveStudents(items, `Lista reemplazada (${items.length} alumnos).`);
  });

  // Apps section
  function renderAppsSection() {
    const container = $('appsManageList');
    container.replaceChildren();
    for (const app of state.apps) {
      const row = document.createElement('div');
      row.className = 'app-row';
      const visible = app.visible !== false;
      row.innerHTML = `
        <div>
          <div class="app-row-title">${escapeHtml(app.title)} ${!visible ? '<span class="status-badge status-caducada" style="margin-left:6px;">Oculta</span>' : ''}</div>
          <div class="app-row-meta">${escapeHtml([app.area, app.cycle, app.unit, app.builtIn ? 'Integrada' : 'Externa'].filter(Boolean).join(' · '))}</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <button class="btn btn-sm toggle-vis-btn" type="button">${visible ? 'Ocultar' : 'Mostrar'}</button>
          ${app.builtIn ? '' : '<button class="btn btn-danger btn-sm del-app-btn" type="button">Eliminar</button>'}
        </div>
      `;
      row.querySelector('.toggle-vis-btn').addEventListener('click', async () => {
        const res = await fetch(`/api/teacher/apps/${encodeURIComponent(app.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visible: !visible })
        });
        if (res.ok) {
          showNotice(`${app.title} ahora está ${!visible ? 'visible' : 'oculta'} en el portal.`);
          await loadDashboard();
        }
      });
      const delBtn = row.querySelector('.del-app-btn');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!confirm(`¿Eliminar el recurso externo «${app.title}»?`)) return;
          const res = await fetch(`/api/teacher/apps/${encodeURIComponent(app.id)}`, { method: 'DELETE' });
          if (res.ok) {
            showNotice('Recurso eliminado.');
            await loadDashboard();
          }
        });
      }
      container.append(row);
    }
  }

  $('addAppForm').addEventListener('submit', async e => {
    e.preventDefault();
    const payload = {
      title: $('customAppTitle').value.trim(),
      area: $('customAppArea').value.trim(),
      cycle: $('customAppCycle').value.trim(),
      externalUrl: $('customAppUrl').value.trim(),
      description: $('customAppDesc').value.trim()
    };
    const res = await fetch('/api/teacher/apps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showNotice(data.error || 'No se pudo añadir el recurso.', true);
      return;
    }
    $('addAppForm').reset();
    $('customAppArea').value = 'Lengua';
    $('customAppCycle').value = '2.º ciclo';
    showNotice(`«${data.app.title}» añadida al portal.`);
    await loadDashboard();
  });

  // Config section
  function renderConfigSection() {
    $('cfgAulaName').value = state.config.aulaName || 'Mi aula';
    $('cfgSubtitle').value = state.config.subtitle || '';
    $('cfgTtl').value = state.config.sessionTtlHours || 8;
    $('cfgPinEnabled').checked = Boolean(state.config.pinEnabled);
    $('cfgNewPin').value = '';
    if ($('cfgClassCodeEnabled')) $('cfgClassCodeEnabled').checked = Boolean(state.config.classCodeEnabled);
    if ($('cfgNewClassCode')) $('cfgNewClassCode').value = '';
    if ($('cfgAllowGuests')) $('cfgAllowGuests').checked = state.config.allowGuestStudents !== false;
    if ($('cfgAllowedEmail')) $('cfgAllowedEmail').value = state.config.allowedTeacherEmail || '';
  }

  $('configForm').addEventListener('submit', async e => {
    e.preventDefault();
    const newPin = $('cfgNewPin').value.trim();
    if (newPin && newPin.length < 4) {
      showNotice('El nuevo PIN debe tener al menos 4 caracteres.', true);
      return;
    }
    const newClassCode = $('cfgNewClassCode') ? $('cfgNewClassCode').value.trim() : '';
    if (newClassCode && newClassCode.length < 4) {
      showNotice('La clave de aula debe tener al menos 4 caracteres.', true);
      return;
    }
    const payload = {
      aulaName: $('cfgAulaName').value.trim(),
      subtitle: $('cfgSubtitle').value.trim(),
      sessionTtlHours: Number($('cfgTtl').value) || 8,
      pinEnabled: $('cfgPinEnabled').checked,
      classCodeEnabled: $('cfgClassCodeEnabled') ? $('cfgClassCodeEnabled').checked : false,
      allowGuestStudents: $('cfgAllowGuests') ? $('cfgAllowGuests').checked : true,
      allowedTeacherEmail: $('cfgAllowedEmail') ? $('cfgAllowedEmail').value.trim() : ''
    };
    if (newPin) payload.newPin = newPin;
    if (newClassCode) payload.newClassCode = newClassCode;

    const res = await fetch('/api/teacher/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      showNotice('Configuración guardada correctamente.');
      await loadDashboard();
    } else {
      showNotice(data.error || 'No se pudo guardar la configuración.', true);
    }
  });

  if ($('restoreBackupBtn')) {
    $('restoreBackupBtn').addEventListener('click', async () => {
      const fileInput = $('restoreBackupFile');
      const modeSelect = $('restoreBackupMode');
      const statusEl = $('restoreBackupStatus');
      const file = fileInput?.files?.[0];
      if (!file) {
        if (statusEl) statusEl.textContent = 'Selecciona primero un archivo JSON de copia de seguridad.';
        return;
      }
      const mode = modeSelect?.value === 'replace' ? 'replace' : 'merge';
      const warnMsg = mode === 'replace'
        ? '¿Seguro que quieres REEMPLAZAR todo el alumnado, sesiones, tareas y cuaderno con esta copia? (Tu PIN y claves actuales se conservan).'
        : '¿Fusionar los datos de esta copia con los actuales? No se borrará ningún dato existente.';

      const btn = $('restoreBackupBtn');
      btn.disabled = true;
      if (statusEl) statusEl.textContent = 'Revisando copia…';
      try {
        const parsed = JSON.parse(await file.text());
        const count=k=>Array.isArray(parsed?.[k])?parsed[k].length:0;
        if(!['students','apps','sessions','planning'].some(k=>Array.isArray(parsed?.[k])))
          throw Error('No se reconoce esta copia.');
        const marks=(parsed.planning||[]).filter(r=>r?.kind==='support27'&&(r.value??r.payload)===true).length;
        const summary=[count('students')+' alumnos',count('sessions')+' sesiones',count('apps')+' aplicaciones',
          count('planning')+' registros de planificación y cuaderno',marks+' marcas de ayuda docente'].join(' · ');
        const when=Date.parse(parsed.exportedAt);
        const info=(Number.isFinite(when)?new Date(when).toLocaleString('es-ES')+' · ':'')+summary;
        if(statusEl)statusEl.textContent=info;
        if(!confirm(info+'\n\n'+warnMsg))return;
        if(statusEl)statusEl.textContent='Restaurando copia…';
        const res = await fetch('/api/teacher/restore', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode, backup: parsed })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'No se pudo restaurar la copia.');
        const r = data.restored || {};
        const msg = `Copia restaurada (${mode === 'replace' ? 'reemplazo' : 'fusión'}): ${r.students || 0} alumnos, ${r.sessions || 0} sesiones, ${r.planning || 0} registros de planificación/cuaderno.`;
        if (statusEl) statusEl.textContent = msg;
        fileInput.value = '';
        showNotice(msg);
        await loadDashboard();
      } catch (err) {
        if (statusEl) statusEl.textContent = err.message || 'Archivo JSON no válido.';
        showNotice(err.message || 'No se pudo restaurar la copia.', true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  function setLiveMode(enabled) {
    liveMode = Boolean(enabled);
    if (liveTimer) {
      clearInterval(liveTimer);
      liveTimer = null;
    }
    const btn = $('liveToggleBtn');
    const lbl = $('liveToggleLabel');
    if (btn) btn.setAttribute('aria-pressed', String(liveMode));
    if (lbl) lbl.textContent = liveMode ? 'En directo · 15 s' : 'En directo';
    if (liveMode) {
      liveTimer = setInterval(() => {
        if (!document.hidden && !$('detailDialog')?.open && !$('studentReportDialog')?.open) loadDashboard();
      }, 15000);
    }
  }

  function reloadFromFirstPage() {
    currentPage = 1;
    loadDashboard();
  }

  // Filter, pagination & toolbar listeners
  if ($('liveToggleBtn')) {
    $('liveToggleBtn').addEventListener('click', () => {
      setLiveMode(!liveMode);
      if (liveMode) loadDashboard();
    });
  }
  if ($('filterRange')) $('filterRange').addEventListener('change', reloadFromFirstPage);
  if ($('matrixScale')) $('matrixScale').addEventListener('change', renderStudentAppMatrix);
  $('filterStudent').addEventListener('change', reloadFromFirstPage);
  $('filterApp').addEventListener('change', reloadFromFirstPage);
  $('filterStatus').addEventListener('change', reloadFromFirstPage);
  if ($('pageSizeSelect')) {
    $('pageSizeSelect').addEventListener('change', () => {
      pageSize = Number($('pageSizeSelect').value) || 50;
      currentPage = 1;
      loadDashboard();
    });
  }
  if ($('prevPageBtn')) {
    $('prevPageBtn').addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        loadDashboard();
      }
    });
  }
  if ($('nextPageBtn')) {
    $('nextPageBtn').addEventListener('click', () => {
      if (state?.pagination?.hasNext) {
        currentPage++;
        loadDashboard();
      }
    });
  }
  $('refreshBtn').addEventListener('click', loadDashboard);
  $('printBtn').addEventListener('click', () => window.print());

  checkAuth();
})();
