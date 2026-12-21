(() => {
  'use strict';

  const app = location.pathname.split('/')[2] || '';
  const skin=document.createElement('link');
  skin.rel='stylesheet';skin.href='/styles/practica.css';
  document.head.append(skin);
  document.documentElement.dataset.activity=app;
  const language=['prensa','diccionario','laboratorio-lectura','detectives-lectura','laboratorio-palabras','constructor-oraciones','detectives-lengua','de-palabras-a-texto','ruta-acentuacion','lectura','palabras','ortografia','clases-palabras','expresion-oral','dictados','taller-escritura'].includes(app);
  document.documentElement.dataset.subject=language?'lengua':'mates';
  const params = new URLSearchParams(location.search);
  // Old bookmarks may open a free activity. Never transfer a classroom token.
  const oldSection=app==='mercadito'&&params.get('seccion')==='banco'?'banco-aula':
    app==='reloj-medidas'&&params.get('seccion')==='agenda'?'mi-agenda':null;
  if(oldSection&&!params.has('aula')&&!location.hash){
    params.delete('seccion');
    params.set('libre','1');
    location.replace('/apps/'+oldSection+'/?'+params);
    return;
  }
  // Capture before removing the session token from the address bar.
  if (params.has('actividad') && app !== 'guia') {
    const script = document.createElement('script');
    script.src='/scripts/catalogo.js';
    script.onload=()=>{
      const item=window.AulaCatalog.shortcuts[app]?.find?.(x=>x.key===params.get('actividad'));
      if (!item || item.initialTable) return;
      const open=()=>document.querySelector(item.selector)?.click();
      if(document.readyState==='complete') open();
      else window.addEventListener('load',open,{once:true});
    };
    document.head.append(script);
  }
  const free = params.get('libre') === '1';
  const DUA_TEXT_KEY = 'mi-aula:dua-text';
  const DUA_SPACING_KEY = 'mi-aula:dua-spacing';
  const TTS_RATE_KEY = 'mi-aula:tts-rate';
  const DARK_MODE_KEY = 'mi-aula-dark';
  let ttsSlow = false;

  let token = '';
  let storeKey = '';
  let queue = [];
  let last = performance.now();
  let lastAction = Date.now();
  let activeMs = 0;
  let mode = '';
  let tasks = {};
  let sending = false;
  let blocked = false;
  let finished = false;
  let ending = false;
  let autoEnd = false;
  let endSaved = false;
  let ready = app !== 'guia';
  let autoSpeak = false, preferences=null;
  function languageSteps(){
    switch(app){
      case 'diccionario':
        return ['Lee la palabra en su frase.', 'Busca su forma en el diccionario.', 'Comprueba que el significado encaja.'];
      case 'laboratorio-lectura':
        return ['Mira el texto.', 'Lee sin prisa y respeta las pausas.', 'Vuelve a leer para entenderlo.'];
      case 'detectives-lectura':case 'lectura':
        return ['Lee la pregunta.', 'Busca una frase que te dé una pista.', 'Comprueba que apoya tu respuesta.'];
      case 'ortografia':case 'ruta-acentuacion':case 'dictados':
        return ['Escucha o lee despacio.', 'Separa las sílabas y busca la que suena más fuerte.', 'Revisa tildes, mayúsculas y signos.'];
      case 'laboratorio-palabras':case 'palabras':
        return ['Encuentra la raíz.', 'Mira qué cambia al principio o al final.', 'Usa la palabra en una frase.'];
      case 'expresion-oral':case 'de-palabras-a-texto':case 'taller-escritura':
        return ['Presenta tu idea.', 'Añade un detalle con «porque» o «después».', 'Repasa el final. ¿Se entiende?'];
      default:
        return ['Lee la frase entera.', 'Busca quién hace qué.', 'Revisa el significado y la concordancia.'];
    }
  }
  let applyingProfile=false;
  function adaptGame(p){
    if(['lectura','detectives-lectura'].includes(app))window.Aula.readingSupport=p;
    if(app==='laboratorio-lectura') window.applyFluencyProfile?.(p);
    preferences=p;guideTotal=p.count||0;
    const lvl=p.level;
    if(!attemptCount){window.mathLabSupport?.(p);window.vidaSupport?.(p);}
    if(lvl && !attemptCount){
      window.workshopSupport?.(lvl);
      window.islasSupport?.(lvl);
      const tier=lvl<3?'facil':lvl===3?'medio':'dificil';
      const grade=lvl<3?'inicial':lvl;
      const button=document.querySelector('button.pick-card[data-level="'+tier+'"],button.pick-card[data-level="'+grade+'"],button[data-grade="'+Math.max(app==='numero-protagonista'?2:3,lvl)+'"]');
      if(button && button.getClientRects().length && button.getAttribute('aria-pressed')!=='true')button.click();
      const select=app==='mercadito'?document.getElementById('buyDifficulty'):app==='palabras'?document.getElementById('course'):null;
      const target=String(app==='mercadito'?Math.max(1,lvl-1):Math.max(3,lvl));
      if(select && [...select.options].some(o=>o.value===target)){
        select.value=target;select.dispatchEvent(new Event('change',{bubbles:true}));
      }
      if(app==='calculadora')document.querySelector('input[name="level"][value="'+(lvl<3?'two':'three')+'"]')?.click();
    }
    if(p.simple)document.querySelector('#aula-bar .focus-btn')?.click();
    if((p.visual||p.simple)&&app!=='lectura'){
      const panel=document.createElement('details');panel.id='aula-support';
      panel.innerHTML='<summary>Apoyo</summary><p>1. Lee o escucha.  2. Responde.  3. Comprueba.</p>';
      if(language){
        const steps=languageSteps();
        panel.querySelector('p').remove();
        const list=document.createElement('ol');
        for(const text of steps){
          const li=document.createElement('li');
          li.textContent=text;
          list.append(li);
        }
        panel.append(list);
      }else if(p.visual && app!=='pizarra-aula'){
        const dots=document.createElement('div');let count=0;
        const show=()=>dots.textContent=count+' · '+Array.from({length:Math.ceil(count/10)},(_,i)=>'●'.repeat(Math.min(10,count-i*10))).join('  ');
        for(const [label,inc] of [['−1',-1],['+1',1],['+10',10],['Borrar',0]]){
          const b=document.createElement('button');b.type='button';b.textContent=label;
          b.onclick=()=>{count=inc?Math.max(0,Math.min(100,count+inc)):0;show();};panel.append(b);
        }
        show();panel.append(dots);
      }
      document.getElementById('aula-bar').append(panel);
    }
  }
  let pausedByStation=false;
  let remote={}, guideTotal=0, consecutive=0, currentCode='', needHelp=false, waitingHelp=false;
  let lastSnapshot='', inFlight=false, activePlan=null;
  function pending(entry){
    try{
      const items=JSON.parse(sessionStorage.getItem('mis-tareas')||'[]').filter(t=>t.code!==currentCode && Date.parse(t.end)>Date.now());
      if(entry) items.unshift(entry);
      sessionStorage.setItem('mis-tareas',JSON.stringify(items.slice(0,12)));
    }catch{}
  }
  function applyRemote(data){
    remote=data;
    const dialog=document.getElementById('aula-pause');
    if(!dialog)return;
    if(remote.closed){
      pending();finished=true;stopSpeech();
      dialog.textContent='La sesión ha terminado. ';
      const home=document.createElement('a');home.href='/';home.textContent='Volver a Mi aula';dialog.append(home);
      if(!dialog.open)dialog.showModal();
    }else if(remote.pause){
      if(!dialog.open){stopSpeech();dialog.showModal();}
    }else if(dialog.open)dialog.close();
  }
  async function pulse(){
    if(free||finished||ending||inFlight||!currentCode||!navigator.onLine)return;
    const t=tasks[mode];
    const snapshot=[t?.id,attemptCount,Math.round(lastAction/15000),guideTotal,!!t?.done].join('/');
    const update=lastSnapshot!==snapshot||needHelp; 
    inFlight=true;
    try{
      const res=await fetch('/api/pulse',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({token,update,prompt:t?.prompt||'',errors:consecutive,total:guideTotal,
          done:window.Aula.completed??correctCount,idle:Date.now()-lastAction,help:needHelp})});
      if(!res.ok)return;
      const data=await res.json();
      if(finished||ending)return;
      if(update)lastSnapshot=snapshot;
      const btn=document.getElementById('aula-help');
      if(needHelp&&update){
        waitingHelp=true;needHelp=false;btn.textContent='Ayuda solicitada';btn.disabled=true;
      }else if(waitingHelp && data.ack && remote.ack!==data.ack){
        waitingHelp=false;btn.textContent='Necesito ayuda';btn.disabled=false;
      }
      applyRemote(data);
    }catch{}finally{inFlight=false;}
  }
  let attemptCount = 0;
  let correctCount = 0;
  let sessionStudents = [];
  let sessionAppTitle = '';
  let speaking = false;

  if (!free) {
    token = location.hash.startsWith('#sesion=')
      ? decodeURIComponent(location.hash.slice(8))
      : (sessionStorage.getItem('aula-token:' + app) || '');
    if (!token) {
      location.replace('/abrir?app=' + encodeURIComponent(app));
      return;
    }
    sessionStorage.setItem('aula-token:' + app, token);
    // Un segundo enlace de la misma app puede cambiar solo el fragmento.
    window.addEventListener('hashchange',()=>{
      if(location.hash.startsWith('#sesion='))location.reload();
    });
    history.replaceState(null, '', location.pathname + '?aula=1' + (params.has('actividad') ? '&actividad='+encodeURIComponent(params.get('actividad')) : ''));
    storeKey = 'aula-pendiente:' + token;
    try {
      const saved = JSON.parse(localStorage.getItem(storeKey) || '{}');
      queue = Array.isArray(saved.queue) ? saved.queue : [];
      activeMs = Number(saved.activeMs) || 0;
      attemptCount = Number(saved.attemptCount) || 0;
      correctCount = Number(saved.correctCount) || 0;
    } catch {
      // Ignore parse errors
    }
  }

  // Restore saved DUA reading comfort & PDI projection modes immediately
  try {
    if (localStorage.getItem(DUA_TEXT_KEY) === '1') {
      document.documentElement.classList.add('aula-dua-text');
    }
    if (localStorage.getItem(DUA_SPACING_KEY) === '1') {
      document.documentElement.classList.add('aula-dua-spacing');
    }
    if (localStorage.getItem(TTS_RATE_KEY) === 'slow') {
      ttsSlow = true;
    }
    if (localStorage.getItem('mi-aula:portal-pdi') === '1') {
      document.documentElement.classList.add('aula-pdi');
    }
    if ((localStorage.getItem(DARK_MODE_KEY)??localStorage.getItem('mi-aula:portal-dark')) === '1') {
      document.documentElement.classList.add('aula-dark');
    }
  } catch {
    // Ignore storage errors
  }

  // Free practice stays in this tab. Only retain basic arithmetic after a reload.
  const journalKey='mi-aula:repaso:'+app;
  const journal=[];
  const practicePath=location.pathname+location.search;
  try{
    const raw=sessionStorage.getItem(journalKey);
    sessionStorage.removeItem(journalKey);
    if(free&&performance.getEntriesByType('navigation')[0]?.type==='reload'&&raw){
      const saved=JSON.parse(raw);
      if(saved.path===practicePath&&Date.now()-saved.at<3600000&&Array.isArray(saved.items)){
        attemptCount=saved.attempts;
        correctCount=saved.correct;
        journal.push(...saved.items);
      }
    }
  }catch{}
  function remember(t,ok,answer){
    if(!t.prompt||app==='guia'&&free)return;
    let entry=journal.find(row=>row.id===t.id);
    if(!ok&&!entry){
      entry={id:t.id,prompt:t.prompt.slice(0,500)};
      // An uncorrected penalty has no later successful attempt to compare against.
      const factors=app==='penaltis-tablas'&&t.mode==='tiros'&&/^(\d{1,2}) × (\d{1,2}) = \?$/.exec(t.prompt);
      if(factors)entry.answer=String(Number(factors[1])*Number(factors[2]));
      journal.push(entry);
      if(journal.length>40)journal.shift();
    }
    if(entry&&ok){
      entry.solved=true;
      const value=String(answer??'').trim();
      if(value.length<=80&&value!=='[object Object]')entry.answer=value;
    }
  }
  function popup(title){
    const dialog=document.createElement('dialog');
    dialog.className='aula-support';
    dialog.setAttribute('aria-label',title);
    const add=(tag,text)=>{
      const el=document.createElement(tag);el.textContent=text;dialog.append(el);return el;
    };
    const close=add('button','Cerrar');
    close.onclick=()=>dialog.close();
    add('h2',title);
    document.body.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.showModal();
    return {add,dialog};
  }
  function review(){
    stopSpeech();
    const {add,dialog}=popup('Mi progreso');
    dialog.id='aula-review';
    add('p',correctCount+' aciertos en '+attemptCount+' intentos');
    if(attemptCount){
      const progress=add('progress','');
      progress.max=attemptCount;progress.value=correctCount;
      progress.setAttribute('aria-label','Aciertos sobre intentos');
    }
    if(!journal.length){
      add('p',attemptCount?'No hay errores guardados para repasar.':'Aquí verás tus resultados al responder.');
      return;
    }
    add('p','Repasa los últimos errores sin cambiar tu puntuación.');
    const list=journal.slice();
    const step=add('strong',''),question=add('p',''),input=add('input',''),answer=add('p','');
    input.placeholder='Escribe tu respuesta';
    input.autocomplete='off';
    input.setAttribute('aria-label','Respuesta de repaso');
    const reveal=add('button','Comprobar'),next=add('button','Siguiente');
    answer.setAttribute('aria-live','polite');
    question.setAttribute('aria-live','polite');
    let i=0;
    function draw(){
      step.textContent='Reto '+(i+1)+' de '+list.length;
      question.textContent=list[i].prompt;
      answer.textContent='';
      input.value='';
      reveal.hidden=!list[i].answer;
      reveal.textContent='Comprobar';
      next.textContent=i===list.length-1?'Terminar repaso':'Siguiente';
      if(reveal.hidden)answer.textContent='Explica cómo lo resolverías. Puedes revisar tu respuesta con tu docente.';
    }
    reveal.onclick=()=>{
      if(reveal.textContent==='Ver respuesta'){
        answer.textContent='Respuesta de referencia · '+list[i].answer;next.focus();return;
      }
      if(!input.value.trim()){input.focus();return;}
      if(input.value.trim().normalize()===list[i].answer.normalize()){
        answer.textContent='¡Coincide con tu respuesta correcta!';next.focus();
      }else{
        answer.textContent='Revisa tu respuesta o compárala con la de referencia.';
        reveal.textContent='Ver respuesta';
      }
    };
    input.oninput=()=>{if(!reveal.hidden){reveal.textContent='Comprobar';answer.textContent='';}};
    input.onkeydown=e=>{if(e.key==='Enter'&&!reveal.hidden){e.preventDefault();reveal.click();}};
    next.onclick=()=>{if(++i===list.length)dialog.close();else{draw();input.focus();}};
    draw();
  }
  function reviewButton(parent){
    const button=document.createElement('button');
    button.type='button';button.textContent='Mi progreso';
    button.setAttribute('aria-haspopup','dialog');
    button.onclick=review;
    parent.prepend(button);return button;
  }
  function persist() {
    if(finished)return;
    if(free){
      if(attemptCount&&app!=='guia')try{
        const items=journal.filter(row=>/^[0-9., +−×÷=()?¿%€-]+$/.test(row.prompt)&&(!row.answer||/^[0-9., +−×÷-]+$/.test(row.answer)));
        sessionStorage.setItem(journalKey,JSON.stringify({path:practicePath,at:Date.now(),attempts:attemptCount,correct:correctCount,items}));
      }catch{}
      return;
    }
    try {
      localStorage.setItem(storeKey, JSON.stringify({ queue, activeMs, attemptCount, correctCount }));
    } catch {
      setStatus('Mantén abierta esta ventana para guardar.', 'warn');
    }
  }

  function formatClock(ms) {
    const totalSec = Math.floor(ms / 1000);
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = String(text ?? '');
    return div.innerHTML;
  }

  function updateHud() {
    const timerEl = document.getElementById('aula-timer');
    if (timerEl) timerEl.textContent = formatClock(activeMs);
    const scoreEl = document.getElementById('aula-score');
    if (scoreEl) {
      scoreEl.textContent = attemptCount > 0
        ? `${correctCount}/${attemptCount} aciertos`
        : 'Sin respuestas aún';
    }
  }

  function tick() {
    const now = performance.now();
    const delta = Math.max(0, Math.min(2000, now - last));
    last = now;
    if (!pausedByStation && !remote.pause && ready && !document.hidden && !finished && Date.now() - lastAction < 90000) {
      activeMs += delta;
      if (tasks[mode] && !tasks[mode].done) tasks[mode].ms += delta;
    }
    updateHud();
  }

  function setStatus(message, tone = 'ok') {
    const el = document.getElementById('aula-save');
    if (!el) return;
    el.textContent = message;
    el.dataset.tone = tone;
  }

  function makeId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function enqueue(kind, t, answer = '', correct = null) {
    if (free || blocked || finished || !ready || (kind!=='end' && queue.some(e=>e.kind==='end')) || (ending && kind!=='end')) return;
    if (kind==='heartbeat' && queue.some(e=>e.kind==='heartbeat')) return;
    tick();
    queue.push({
      id: makeId(),
      kind,
      taskId: t?.id || 'session',
      mode: t?.mode || mode || 'inicio',
      level: t?.level || '',
      prompt: t?.prompt || '',
      answer: String(answer).slice(0, 1200),
      correct,
      assisted: !!t?.assisted,
      taskMs: Math.round(t?.ms || 0),
      activeMs: Math.round(activeMs),
      clientAt: new Date().toISOString()
    });
    persist();
    setStatus('Guardando…', 'sync');
    flush();
  }

  let retryDelayMs = 1500;
  let retryTimer = null;

  function scheduleFlush(delay) {
    if (retryTimer) clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      retryTimer = null;
      flush();
    }, delay);
  }

  async function flush() {
    if (free || sending || !queue.length || blocked) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setStatus(`Sin conexión · ${queue.length} en cola`, 'warn');
      return;
    }
    sending = true;
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, events: queue.slice(0, 15) }),
        keepalive: true
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 403) {
          blocked = true;
          setStatus(data.error || 'Sesión cerrada', 'err');
        } else {
          setStatus(`Pendiente · ${queue.length} en cola`, 'warn');
          retryDelayMs = Math.min(30000, retryDelayMs * 2);
          scheduleFlush(retryDelayMs);
        }
        return;
      }
      const ids = new Set(data.saved || []);
      if(!queue.some(e=>ids.has(e.id)))throw Error('Sin confirmación de guardado');
      if(queue.some(e=>e.kind==='end' && ids.has(e.id))) endSaved=true;
      queue = queue.filter(e => !ids.has(e.id));
      retryDelayMs = 1500;
      persist();
      setStatus(queue.length ? 'Guardando…' : 'Guardado', queue.length ? 'sync' : 'ok');
    } catch {
      setStatus(`Sin conexión · ${queue.length} en cola`, 'warn');
      retryDelayMs = Math.min(30000, retryDelayMs * 2);
      scheduleFlush(retryDelayMs);
    } finally {
      sending = false;
    }
    if(!queue.length && endSaved && !ending && !finished) completeSave();
    if (queue.length && !blocked && retryDelayMs === 1500) {
      scheduleFlush(900);
    }
  }

  // Resync any pending event queues left in localStorage from earlier offline sessions
  let syncingOther=false;
  async function flushOtherStoredQueues() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    if(syncingOther)return;
    syncingOther=true;
    let remaining=false;
    try {
      const prefix = 'aula-pendiente:';
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(prefix) && k !== storeKey) {
          keys.push(k);
        }
      }
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (!raw) continue;
        let saved;
        try { saved = JSON.parse(raw); } catch { continue; }
        if (!saved || !Array.isArray(saved.queue) || !saved.queue.length) {
          continue;
        }
        const otherToken = k.slice(prefix.length);
        if (!otherToken || otherToken.length < 8) continue;
        const res = await fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: otherToken, events: saved.queue.slice(0, 15) })
        });
        if (!res.ok) {
          if (res.status === 403 || res.status === 404 || res.status === 410) {
            localStorage.removeItem(k);
            localStorage.removeItem('avance:'+otherToken);
            localStorage.removeItem('guia:'+otherToken);
          }
          continue;
        }
        const data = await res.json();
        const ids = new Set(data.saved || []);
        const current=JSON.parse(localStorage.getItem(k)||'null');
        if(!current?.queue) continue;
        if(!current.queue.some(e=>ids.has(e.id)))continue;
        const closed=current.queue.some(e=>e.kind==='end' && ids.has(e.id));
        current.queue=current.queue.filter(e=>!ids.has(e.id));
        if(current.queue.length)remaining=true;
        if(closed && !current.queue.length){
          localStorage.removeItem(k);
          localStorage.removeItem('avance:'+otherToken);
          localStorage.removeItem('guia:'+otherToken);
        }
        else localStorage.setItem(k, JSON.stringify(current));
      }
    } catch {
      // A later online event or periodic check will retry unconfirmed batches.
    }finally{
      syncingOther=false;
      if(remaining)setTimeout(flushOtherStoredQueues,900);
    }
  }

  // ---- DUA Text-to-Speech (es-ES) ----
  function stopSpeech() {
    speaking = false;
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
    const btn = document.getElementById('aula-tts');
    if (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.textContent = '🔊 Leer';
    }
  }

  function isVisibleElement(el) {
    if (!el || el.hidden) return false;
    if (el.closest('#aula-bar, #aula-summary-overlay, #aula-confirm-overlay, [hidden], .hidden')) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function formatForSpeech(raw) {
    return String(raw || '')
      .replace(/=\s*\?/g, ', ¿cuánto es?')
      .replace(/×/g, ' por ')
      .replace(/÷/g, ' entre ')
      .replace(/=/g, ' igual a ')
      .replace(/−/g, ' menos ')
      .replace(/\+/g, ' más ')
      .replace(/·/g, '. ')
      .replace(/€/g, ' euros')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getReadableText() {
    // 1. If the student selected specific text, read that exact selection
    try {
      const sel = window.getSelection()?.toString().trim();
      if (sel && sel.length >= 2) return formatForSpeech(sel);
    } catch {
      // Ignore
    }

    const parts = [];
    const seen = new Set();
    const pushUnique = text => {
      const clean = String(text || '').replace(/\s+/g, ' ').trim();
      if (!clean || clean.length < 2) return;
      const key = clean.toLocaleLowerCase('es');
      if (seen.has(key)) return;
      // Avoid duplicating substring already captured
      for (const prev of seen) {
        if (prev.includes(key) || key.includes(prev)) {
          if (key.length > prev.length) {
            seen.delete(prev);
            const idx = parts.findIndex(p => p.toLocaleLowerCase('es') === prev);
            if (idx >= 0) parts.splice(idx, 1);
            break;
          }
          return;
        }
      }
      seen.add(key);
      parts.push(clean);
    };

    // 2. Explicit data-aula-read markers (highest priority, ordered by optional numeric priority)
    const explicit = [...document.querySelectorAll('[data-aula-read]')].filter(isVisibleElement);
    if (explicit.length) {
      explicit.sort((a, b) => {
        const pa = Number(a.dataset.aulaRead) || 99;
        const pb = Number(b.dataset.aulaRead) || 99;
        return pa - pb;
      });
      for (const el of explicit) {
        const custom = el.getAttribute('data-aula-read-text');
        pushUnique(custom || el.innerText);
      }
      if (parts.length) return formatForSpeech(parts.slice(0, 4).join('. '));
    }

    // 3. Visible task instructions & clues inside the active app
    const selectors = [
      '#mark-title',
      '#mark-instruction',
      '#clue',
      '#word-context',
      '#activity-title',
      '#instructions',
      '#heading',
      '#instruction',
      '#sums-equation',
      '#sums-instruction',
      '.sheet h1',
      '.task-heading h2',
      '.task-heading p',
      '.prompt',
      '.question',
      '.stimulus',
      '.problem',
      '#caps-title',
      '#points-title'
    ];
    for (const sel of selectors) {
      document.querySelectorAll(sel).forEach(el => {
        if (isVisibleElement(el)) pushUnique(el.innerText);
      });
    }

    // 4. Active task prompt reported via window.Aula.begin(...)
    if (tasks[mode]?.prompt) {
      pushUnique(tasks[mode].prompt);
    }

    // 5. Fallback to first visible heading / paragraph in main
    if (!parts.length) {
      const root = document.querySelector('main') || document.body;
      root.querySelectorAll('h1, h2, p').forEach(el => {
        if (parts.length < 2 && isVisibleElement(el)) pushUnique(el.innerText);
      });
    }

    return formatForSpeech(parts.slice(0, 4).join('. '));
  }

  let voiceQueueId = 0;
  let voiceQueueTimer = null;
  let cachedSpanishVoice = null;

  function pickSpanishVoice() {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return cachedSpanishVoice;
      const esVoices = voices.filter(v => /^es[-_]/i.test(v.lang) || v.lang === 'es');
      if (!esVoices.length) return null;
      const rank = v => {
        let s = 0;
        if (/^es[-_]ES$/i.test(v.lang)) s += 40;
        if (/natural|neural|online|premium|enhanced/i.test(v.name)) s += 30;
        if (/google|microsoft|m[oó]nica|luc[ií]a|elvira|alvaro|marisol|helena|elena|conchita/i.test(v.name)) s += 20;
        if (v.localService) s += 5;
        return s;
      };
      cachedSpanishVoice = esVoices.slice().sort((a, b) => rank(b) - rank(a))[0];
      return cachedSpanishVoice;
    } catch {
      return null;
    }
  }

  function stopVoiceQueue() {
    voiceQueueId++;
    if (voiceQueueTimer) { clearTimeout(voiceQueueTimer); voiceQueueTimer = null; }
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch {}
  }

  function makeVoiceUtterance(text, opts = {}) {
    const line = String(text || '');
    const u = new SpeechSynthesisUtterance(line);
    u.lang = opts.lang || 'es-ES';
    const v = pickSpanishVoice();
    if (v) u.voice = v;
    u.rate = typeof opts.rate === 'number' ? opts.rate : (opts.mode === 'slow' ? 0.72 : (opts.mode === 'verse' ? 0.86 : 0.92));
    if (typeof opts.pitch === 'number') u.pitch = opts.pitch;
    else if (/[¡!¿?]/.test(line)) u.pitch = 1.07;
    else if (line.trim().endsWith('...')) u.pitch = 0.96;
    else u.pitch = 1.01;
    return u;
  }

  function speakVoiceQueue(steps, onDone) {
    if (!('speechSynthesis' in window) || !Array.isArray(steps) || !steps.length) return false;
    stopVoiceQueue();
    const myId = voiceQueueId;
    let i = 0;
    const next = () => {
      if (myId !== voiceQueueId) return;
      if (i >= steps.length) {
        if (typeof onDone === 'function') onDone();
        return;
      }
      const step = steps[i++];
      if (!step || !String(step.text || '').trim()) { next(); return; }
      if (typeof step.onStart === 'function') { try { step.onStart(step, i - 1); } catch {} }
      const u = makeVoiceUtterance(step.text, step);
      u.onend = () => {
        if (myId !== voiceQueueId) return;
        const gap = typeof step.pause === 'number' ? step.pause : 280;
        if (gap > 0 && i < steps.length) voiceQueueTimer = setTimeout(next, gap);
        else next();
      };
      u.onerror = () => {
        if (myId !== voiceQueueId) return;
        if (typeof step.onError === 'function') { try { step.onError(); } catch {} }
        voiceQueueTimer = setTimeout(next, 120);
      };
      window.speechSynthesis.speak(u);
    };
    next();
    return true;
  }

  function speakWithVoice(text, opts = {}) {
    if (!('speechSynthesis' in window)) return false;
    const raw = String(text || '').trim();
    if (!raw) return false;
    if (opts.mode === 'verse') {
      const blocks = raw.split(/\n\s*\n+|\/\//).map(b => b.trim()).filter(Boolean);
      const queue = [];
      blocks.forEach((blk, bIdx) => {
        const lines = blk.split(/\n+|\s+\/\s+/).map(l => l.trim()).filter(Boolean);
        lines.forEach((l, lIdx) => {
          const isLastLine = lIdx === lines.length - 1;
          const isLastBlk = bIdx === blocks.length - 1;
          const pause = isLastLine ? (isLastBlk ? 0 : (opts.stanzaPause ?? 760)) : (/[.!?…]$/.test(l) ? 350 : (opts.pause ?? 270));
          queue.push({ text: l, mode: 'verse', rate: opts.rate ?? 0.86, pause });
        });
      });
      return speakVoiceQueue(queue, opts.onEnd);
    }
    if (opts.mode === 'steps') {
      const parts = Array.isArray(text) ? text : raw.split(/\n+/).map(s => s.trim()).filter(Boolean);
      const queue = parts.map((p, idx) => ({
        text: p,
        rate: opts.rate ?? 0.91,
        pause: idx === parts.length - 1 ? 0 : (opts.pause ?? 440)
      }));
      return speakVoiceQueue(queue, opts.onEnd);
    }
    stopVoiceQueue();
    const u = makeVoiceUtterance(raw, opts);
    if (typeof opts.onEnd === 'function') u.onend = opts.onEnd;
    if (typeof opts.onError === 'function') u.onerror = opts.onError;
    window.speechSynthesis.speak(u);
    return true;
  }

  if ('speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', pickSpanishVoice);
  }
  window.AulaVoice = {
    pickBestEsVoice: pickSpanishVoice,
    makeUtterance: makeVoiceUtterance,
    speakQueue: speakVoiceQueue,
    speak: speakWithVoice,
    stop: stopVoiceQueue
  };

  function toggleSpeech() {
    if (!('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    const text = getReadableText();
    if (!text) return;

    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-ES';
      utter.rate = ttsSlow ? 0.74 : 0.93;
      const voice = pickSpanishVoice();
      if (voice) utter.voice = voice;

      const btn = document.getElementById('aula-tts');
      utter.onstart = () => {
        speaking = true;
        if (btn) {
          btn.setAttribute('aria-pressed', 'true');
          btn.textContent = '⏹ Parar';
        }
      };
      utter.onend = stopSpeech;
      utter.onerror = stopSpeech;

      speaking = true;
      if (btn) {
        btn.setAttribute('aria-pressed', 'true');
        btn.textContent = '⏹ Parar';
      }
      window.speechSynthesis.speak(utter);
    } catch {
      stopSpeech();
    }
  }

  function completeSave(){
    if(finished) return;
    finished=true;
    pending();
    sessionStorage.removeItem('aula-token:'+app);
    try {
      localStorage.removeItem(storeKey);
      localStorage.removeItem('avance:'+token);
      localStorage.removeItem('guia:'+token);
    } catch {}
    const btn=document.getElementById('aula-end');
    if(btn){btn.disabled=true;btn.textContent='Sesión terminada';}
    showSessionSummary();
    if(activePlan?.rotation){
      const actions=document.querySelector('#aula-summary-overlay .aula-summary-actions');
      if(actions)actions.textContent='Espera al cambio de estación.';
    }
    if(app==='guia') document.querySelector('#aula-summary-overlay a[href^="/abrir"]')?.remove();
  }

  function showSessionSummary() {
    const existing = document.getElementById('aula-summary-overlay');
    if (existing) existing.remove();

    const greeting = '¡Buen trabajo!';
    const pct = attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : null;

    let encouragement = 'Sesión cerrada correctamente. ¡Hasta la próxima!';
    if (pct !== null) {
      if (pct >= 80) encouragement = 'Has trabajado con mucha atención y esfuerzo. ¡Sigue así!';
      else if (pct >= 50) encouragement = 'Buen trabajo: cada intento te ayuda a aprender y mejorar.';
      else encouragement = '¡Gracias por intentarlo! Practicando paso a paso se mejora cada día.';
    }

    const scoreMain = attemptCount > 0 ? `${correctCount}/${attemptCount}` : '—';
    const scoreSub = pct !== null ? `${pct}% de acierto` : 'Actividad explorada';
    const saveTitle = blocked ? 'Sesión finalizada' : 'Guardado para el profe';
    const saveTone = blocked ? 'warn' : 'ok';

    const overlay = document.createElement('div');
    overlay.id = 'aula-summary-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'aula-summary-title');

    overlay.innerHTML = `
      <div class="aula-summary-card">
        <div class="aula-summary-badge" aria-hidden="true">★</div>
        <h2 id="aula-summary-title">${escapeHtml(greeting)}</h2>
        <p class="aula-summary-sub">${escapeHtml(encouragement)}</p>
        ${sessionAppTitle ? `<div class="aula-summary-app">${escapeHtml(sessionAppTitle)}</div>` : ''}
        <div class="aula-summary-grid">
          <div class="aula-summary-stat">
            <span class="aula-stat-label">Aciertos</span>
            <strong class="aula-stat-value">${escapeHtml(scoreMain)}</strong>
            <span class="aula-stat-sub">${escapeHtml(scoreSub)}</span>
          </div>
          <div class="aula-summary-stat">
            <span class="aula-stat-label">Tiempo activo</span>
            <strong class="aula-stat-value">${escapeHtml(formatClock(activeMs))}</strong>
            <span class="aula-stat-sub">Trabajo en el aula</span>
          </div>
        </div>
        <div class="aula-summary-status ${saveTone}">
          ${blocked ? 'ℹ ' : '✓ '}${escapeHtml(saveTitle)}
        </div>
        <div class="aula-summary-actions">
          <a id="aula-summary-home" class="aula-sum-btn primary" href="/">← Volver al portal</a>
          <a class="aula-sum-btn" href="/abrir?app=${encodeURIComponent(app)}">Otra sesión en esta app</a>
        </div>
      </div>
    `;

    if(journal.length&&activePlan?.purpose!=='Prueba'&&!activePlan?.rotation)
      reviewButton(overlay.querySelector('.aula-summary-actions')).className='aula-sum-btn';
    document.body.append(overlay);
    const homeBtn = document.getElementById('aula-summary-home');
    if (homeBtn) homeBtn.focus();
  }

  function confirmEndSession() {
    return new Promise(resolve => {
      const existing = document.getElementById('aula-confirm-overlay');
      if (existing) existing.remove();

      const overlay = document.createElement('div');
      overlay.id = 'aula-confirm-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'aula-confirm-title');

      const progressLine = attemptCount > 0
        ? `Llevas ${correctCount} de ${attemptCount} aciertos y ${formatClock(activeMs)} de trabajo activo.`
        : `Llevas ${formatClock(activeMs)} de trabajo activo (todavía sin respuestas registradas).`;

      overlay.innerHTML = `
        <div class="aula-summary-card aula-confirm-card">
          <h2 id="aula-confirm-title">¿Terminar esta sesión?</h2>
          <p class="aula-summary-sub">Se guardará tu trabajo para el docente y la sesión quedará cerrada en este dispositivo.</p>
          <div class="aula-confirm-meta">${escapeHtml(progressLine)}</div>
          <div class="aula-summary-actions">
            <button type="button" id="aula-confirm-cancel" class="aula-sum-btn">Seguir trabajando</button>
            <button type="button" id="aula-confirm-ok" class="aula-sum-btn primary">Sí, terminar y enviar</button>
          </div>
        </div>
      `;

      const close = answer => {
        document.removeEventListener('keydown', onKey);
        overlay.remove();
        resolve(answer);
      };
      const onKey = e => {
        if (e.key === 'Escape') close(false);
      };

      overlay.addEventListener('click', e => {
        if (e.target === overlay) close(false);
      });
      document.addEventListener('keydown', onKey);
      document.body.append(overlay);

      const cancelBtn = document.getElementById('aula-confirm-cancel');
      const okBtn = document.getElementById('aula-confirm-ok');
      if (cancelBtn) cancelBtn.onclick = () => close(false);
      if (okBtn) okBtn.onclick = () => close(true);
      if (cancelBtn) cancelBtn.focus();
    });
  }

  window.Aula = {
    get control(){return remote;},
    get activeMode(){return mode;},
    startGuide(){ready=true;last=performance.now();},
    begin(m, prompt, level = '', resume = null) {
      tick();
      if (speaking) stopSpeech();
      const old = tasks[m];
      // Switching reading settings before starting is not a skipped oral assessment.
      if (old && !old.done && !applyingProfile &&
          (app!=='laboratorio-lectura'||m.startsWith('Comprensión'))) enqueue('skip', old);
      tasks[m] = {
        id: resume?.id || makeId(),
        mode: m,
        prompt: String(prompt || ''),
        level: String(level || ''),
        ms: 0,
        assisted: !!resume?.assisted,
        done: false
      };
      if (!mode) mode = m; // Keep stable identifiers when resuming an exercise.
      if(autoSpeak && app!=='guia' && prompt && 'speechSynthesis' in window) {
        const u=new SpeechSynthesisUtterance(formatForSpeech(String(prompt)));
        u.lang='es-ES';
        u.rate = ttsSlow ? 0.74 : 0.93;
        const voice = pickSpanishVoice();
        if (voice) u.voice = voice;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
      }
    },
    activate(m) {
      tick();
      mode = m;
    },
    written(m,answer){
      const task=tasks[m];
      if(!task||task.done||!answer.trim())return;
      enqueue('written',task,answer);
      task.done=true;
    },
    attempt(m, ok, answer) {
      const t = tasks[m];
      if (!t || t.done) return;
      consecutive=ok?0:consecutive+1;
      remember(t,ok,answer);
      attemptCount++;
      if (ok) correctCount++;
      const tally=document.getElementById('aula-tally');
      if(free){
        const pieces=document.getElementById('aula-pieces');
        if(pieces)pieces.classList.toggle('suggested',consecutive>=2);
      }
      if(tally&&free){
        tally.hidden=false;
        tally.dataset.result=ok?'yes':'retry';
        tally.textContent=(ok?'✓ Bien':'Revisa')+' · '+correctCount+'/'+attemptCount;
        tally.title='Aciertos sobre intentos en esta práctica';
      }
      updateHud();
      enqueue('attempt', t, answer, !!ok);
      if(free)persist();
      if (ok) t.done = true;
      if(!ok && preferences?.gradual){
        const hint=[...document.querySelectorAll('button[id*="hint" i],button[id*="pista" i]')].find(el=>!el.disabled&&el.getClientRects().length);
        if(hint){
          hint.classList.add('help-glow');setTimeout(()=>hint.classList.remove('help-glow'),5000);
        }
      }
      if(ok&&!activePlan?.workshop&&activePlan?.app!=='lectura'&&app!=='lectura'&&preferences?.count&&correctCount>=preferences.count&&!free){
        setTimeout(()=>window.Aula.finish(),1200);
      }
    },
    hint(m) {
      const t = tasks[m];
      if (!t || t.done) return;
      t.assisted = true;
      enqueue('hint', t);
    },
    reveal(m) {
      const t = tasks[m];
      if (!t || t.done) return;
      t.assisted = true;
      enqueue('reveal', t);
      t.done = true;
    }
  };

  for (const ev of ['pointerdown', 'keydown', 'touchstart', 'pointermove']) {
    document.addEventListener(ev, () => { lastAction = Date.now(); }, { passive: true });
  }

  document.addEventListener('visibilitychange', () => {
    tick();
    if (document.hidden) {
      stopSpeech();
      enqueue('heartbeat', null);
    } else {
      flush();
    }
  });

  window.addEventListener('online', () => {
    retryDelayMs = 1500;
    flush();
    if(!free) flushOtherStoredQueues();
  });
  window.addEventListener('offline', () => {
    if (!free && !blocked) {
      setStatus(queue.length ? `Sin conexión · ${queue.length} en cola` : 'Sin conexión (modo local)', 'warn');
    }
  });
  window.addEventListener('pagehide', () => {
    stopSpeech();
    enqueue('heartbeat', null);
    persist();
  });

  if(!free) setTimeout(() => { flushOtherStoredQueues(); }, 4000);

  let persistTick = 0;
  setInterval(() => {
    tick();
    persistTick++;
    if (!free && !finished && persistTick % 10 === 0) persist();
  }, 1000);

  setInterval(() => {
    if (!free && !finished) {
      enqueue('heartbeat', null);
      flush();
      flushOtherStoredQueues();
    }
  }, 30000);

  document.addEventListener('DOMContentLoaded', async () => {
    if (!document.querySelector('link[rel~="icon"]')) {
      const icon = document.createElement('link');
      icon.rel = 'icon';
      icon.type = 'image/svg+xml';
      icon.href = '/favicon.svg';
      document.head.append(icon);
    }

    const css = document.createElement('style');
    css.textContent = `
      #aula-pause{max-width:min(90vw,540px);padding:32px;border:0;border-radius:22px;font:700 22px/1.5 system-ui;color:#16483a}
      #aula-pause::backdrop{background:#102f2efa}
      html.aula-focus #aula-bar :is(.aula-pill:not(#aula-save),#aula-fs,#aula-symbol){display:none}
      html.aula-focus #aula-bar{position:static;padding:5px 12px}
      html.aula-focus main :is(.confetti,.decorative,.decoration){display:none}
      #aula-support{font-size:16px;max-width:100%;overflow-wrap:anywhere}
      #aula-support summary{cursor:pointer;font-weight:bold}
      #aula-support[open]{width:100%;padding:10px;background:white;border-radius:12px}
      #aula-support button{margin:4px}
      .help-glow{outline:4px solid #eead32!important}
      #aula-bar #aula-help{background:#ffdf92;color:#573a00}
      #aula-bar .aula-group{max-width:100%}
      @media(pointer:coarse){html body #aula-bar button,main :is(button.key,button[data-key],button[data-digit]){min-height:44px}}
      main button:focus-visible{outline:3px solid #d88a17;outline-offset:3px}
      #aula-bar {
        font-family: 'Plus Jakarta Sans', Arial, 'Segoe UI', system-ui, sans-serif;
        font-size: 13px;
        display: flex;
        gap: 10px 14px;
        align-items: center;
        justify-content: space-between;
        padding: 9px 18px;
        background: rgba(247, 245, 238, 0.94);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        color: #143833;
        flex-wrap: wrap;
        border-bottom: 1.5px solid #d7dfd4;
        box-shadow: 0 2px 10px rgba(20, 56, 51, 0.05);
        position: sticky;
        top: 0;
        z-index: 9999;
      }
      #aula-bar .aula-group {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      #aula-bar a, #aula-bar button {
        color: #143833;
        font: inherit;
        font-weight: 700;
        border: 1px solid #c3d1c4;
        background: #ffffff;
        border-radius: 10px;
        padding: 6px 12px;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        line-height: 1.2;
        min-height: 36px;
        transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease;
      }
      #aula-bar a:hover, #aula-bar button:hover {
        background: #eff4ec;
        border-color: #8faea0;
      }
      #aula-bar a:focus-visible, #aula-bar button:focus-visible {
        outline: 3px solid #c2622b;
        outline-offset: 2px;
      }
      #aula-bar button[aria-pressed="true"] {
        background: #e2f1ea;
        border-color: #1a6456;
        color: #12493f;
      }
      #aula-bar #aula-end {
        background: #1a6456;
        border-color: #1a6456;
        color: #ffffff;
      }
      #aula-bar #aula-end:hover {
        background: #134d42;
      }
      #aula-bar #aula-end:disabled {
        opacity: 0.65;
        cursor: wait;
      }
      html.aula-pdi #aula-bar {
        padding: 12px 22px;
        font-size: 14.5px;
      }
      html.aula-pdi #aula-bar a, html.aula-pdi #aula-bar button {
        min-height: 44px;
        padding: 8px 15px;
      }
      .aula-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.78);
        border: 1px solid #d2ddd0;
        font-size: 12px;
        font-weight: 600;
      }
      .aula-pill.live {
        background: #e1f2e9;
        border-color: #b7d9c6;
        color: #15553b;
      }
      .aula-pill.mono {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-variant-numeric: tabular-nums;
      }
      #aula-save[data-tone="ok"] { color: #1a6e4c; }
      #aula-save[data-tone="sync"] { color: #5b6d64; }
      #aula-save[data-tone="warn"] { color: #995814; background: #fdf1da; border-color: #ead099; }
      #aula-save[data-tone="err"] { color: #a83c2b; background: #fceae7; border-color: #e9b9b0; }

      /* DUA reading comfort mode (universal, zero visual stigma) */
      html.aula-dua-text body {
        line-height: 1.65 !important;
        letter-spacing: 0.015em;
        word-spacing: 0.06em;
      }
      html.aula-dua-text main p,
      html.aula-dua-text main li,
      html.aula-dua-text .instruction,
      html.aula-dua-text .instructions,
      html.aula-dua-text .clue,
      html.aula-dua-text .context-line,
      html.aula-dua-text .reading,
      html.aula-dua-text .feedback,
      html.aula-dua-text .hint,
      html.aula-dua-text .prompt,
      html.aula-dua-text .question,
      html.aula-dua-text .stimulus,
      html.aula-dua-text .answer,
      html.aula-dua-text .option,
      html.aula-dua-text .match-item,
      html.aula-dua-text .piece,
      html.aula-dua-text .chip,
      html.aula-dua-text .sums-task p {
        font-size: max(1.08em, 18px) !important;
        line-height: 1.6 !important;
      }

      /* DUA dyslexia-friendly letter & word spacing */
      html.aula-dua-spacing main :is(p, li, label, button, h1, h2, h3, [data-aula-read], .prompt, .question, .reading, .option, .feedback, .hint) {
        letter-spacing: 0.06em !important;
        word-spacing: 0.14em !important;
        line-height: 1.72 !important;
      }

      /* End-of-session motivating summary & confirmation overlays */
      #aula-summary-overlay,
      #aula-confirm-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(20, 56, 51, 0.56);
        backdrop-filter: blur(4px);
        display: grid;
        place-items: center;
        padding: 20px;
        font-family: 'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif;
      }
      .aula-confirm-meta {
        margin: 0 0 20px;
        padding: 10px 14px;
        border-radius: 12px;
        background: #f8faf5;
        border: 1px solid #dde6da;
        font-size: 13.5px;
        font-weight: 600;
        color: #2f554c;
      }
      .aula-summary-card {
        width: 100%;
        max-width: 460px;
        background: #ffffff;
        color: #143833;
        border-radius: 22px;
        border: 1px solid #d1dccd;
        padding: 30px 26px 26px;
        text-align: center;
        box-shadow: 0 20px 50px rgba(20, 56, 51, 0.24);
      }
      .aula-summary-badge {
        width: 58px;
        height: 58px;
        margin: 0 auto 14px;
        border-radius: 18px;
        background: #e1f2e9;
        color: #1a6456;
        display: grid;
        place-items: center;
        font-size: 30px;
      }
      .aula-summary-card h2 {
        margin: 0 0 8px;
        font-size: 24px;
        line-height: 1.2;
        color: #143833;
      }
      .aula-summary-sub {
        margin: 0 0 12px;
        font-size: 15px;
        line-height: 1.5;
        color: #49605b;
      }
      .aula-summary-app {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 999px;
        background: #f3f6ef;
        border: 1px solid #dce5d8;
        font-size: 12.5px;
        font-weight: 700;
        color: #2f554c;
        margin-bottom: 18px;
      }
      .aula-summary-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 16px;
      }
      .aula-summary-stat {
        background: #f8faf5;
        border: 1px solid #dde6da;
        border-radius: 14px;
        padding: 14px 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .aula-stat-label {
        font-size: 11.5px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #5b6d64;
      }
      .aula-stat-value {
        font-family: ui-monospace, SFMono-Regular, monospace;
        font-size: 24px;
        font-weight: 800;
        color: #143833;
      }
      .aula-stat-sub {
        font-size: 12px;
        color: #5b6d64;
      }
      .aula-summary-status {
        padding: 10px 14px;
        border-radius: 12px;
        font-size: 13.5px;
        font-weight: 700;
        margin-bottom: 20px;
      }
      .aula-summary-status.ok {
        background: #e1f2e9;
        color: #15553b;
        border: 1px solid #b7d9c6;
      }
      .aula-summary-status.warn {
        background: #fdf1da;
        color: #8b5110;
        border: 1px solid #ead099;
      }
      .aula-summary-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
        justify-content: center;
      }
      .aula-sum-btn {
        flex: 1 1 160px;
        padding: 12px 16px;
        border-radius: 12px;
        border: 1px solid #bcccb9;
        background: #ffffff;
        color: #143833;
        font-size: 14px;
        font-weight: 700;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .aula-sum-btn:hover {
        background: #f5f8f2;
      }
      .aula-sum-btn.primary {
        background: #1a6456;
        border-color: #1a6456;
        color: #ffffff;
      }
      .aula-sum-btn.primary:hover {
        background: #134d42;
      }
      /* Cohesive dark comfort mode synced with portal & teacher panel (mi-aula-dark) */
      html.aula-dark {
        color-scheme: dark;
        background: #121b19 !important;
      }
      html.aula-dark body {
        background: #121b19 !important;
      }
      html.aula-dark body > :not(#aula-bar):not(#aula-summary-overlay):not(#aula-confirm-overlay):not(#aula-pause):not(dialog) {
        filter: invert(0.9) hue-rotate(180deg);
      }
      html.aula-dark body > :not(#aula-bar):not(#aula-summary-overlay):not(#aula-confirm-overlay):not(#aula-pause):not(dialog) :is(img, picture, video, canvas, [data-no-dark-invert]) {
        filter: invert(1) hue-rotate(180deg);
      }
      html.aula-dark #aula-bar {
        background: rgba(19, 30, 28, 0.96);
        color: #e6efe9;
        border-bottom-color: #29403b;
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.35);
      }
      html.aula-dark #aula-bar a,
      html.aula-dark #aula-bar button {
        background: #1c2c29;
        border-color: #324c46;
        color: #e6efe9;
      }
      html.aula-dark #aula-bar a:hover,
      html.aula-dark #aula-bar button:hover {
        background: #243834;
        border-color: #496e65;
      }
      html.aula-dark #aula-bar button[aria-pressed="true"] {
        background: #1f4d43;
        border-color: #48a18d;
        color: #e9fbf5;
      }
      html.aula-dark #aula-bar #aula-end {
        background: #237a68;
        border-color: #237a68;
        color: #ffffff;
      }
      html.aula-dark #aula-bar #aula-end:hover {
        background: #1c6455;
      }
      html.aula-dark #aula-bar #aula-help {
        background: #5b4108;
        border-color: #8a6514;
        color: #ffeab3;
      }
      html.aula-dark .aula-pill {
        background: rgba(28, 44, 41, 0.9);
        border-color: #324c46;
        color: #d7e6de;
      }
      html.aula-dark .aula-pill.live {
        background: #193d34;
        border-color: #2d6a5a;
        color: #a7ebd4;
      }
      html.aula-dark #aula-save[data-tone="ok"] { color: #7ee0b8; }
      html.aula-dark #aula-save[data-tone="sync"] { color: #a7bdb4; }
      html.aula-dark #aula-save[data-tone="warn"] { color: #ffd685; background: #43300b; border-color: #775512; }
      html.aula-dark #aula-save[data-tone="err"] { color: #ffb4a8; background: #4a1c17; border-color: #7c3027; }
      html.aula-dark #aula-support[open],
      html.aula-dark .aula-summary-card,
      html.aula-dark #aula-pause {
        background: #182523;
        color: #e6efe9;
        border-color: #2f4943;
      }
      html.aula-dark .aula-summary-card h2,
      html.aula-dark .aula-stat-value {
        color: #f0f7f2;
      }
      html.aula-dark .aula-summary-sub,
      html.aula-dark .aula-stat-label,
      html.aula-dark .aula-stat-sub {
        color: #a9bfb5;
      }
      html.aula-dark .aula-summary-stat,
      html.aula-dark .aula-confirm-meta,
      html.aula-dark .aula-summary-app {
        background: #1f312e;
        border-color: #324c46;
        color: #dcebe3;
      }
      html.aula-dark .aula-sum-btn {
        background: #1c2c29;
        border-color: #38544d;
        color: #e6efe9;
      }
      html.aula-dark .aula-sum-btn.primary {
        background: #237a68;
        border-color: #237a68;
        color: #ffffff;
      }
      @media print {
        html.aula-dark, html.aula-dark body { background: #ffffff !important; }
        html.aula-dark body > * { filter: none !important; }
        #aula-bar, #aula-summary-overlay, #aula-confirm-overlay { display: none !important; }
      }
    `;
    document.head.append(css);

    const hasTts = 'speechSynthesis' in window;
    const isDuaText = document.documentElement.classList.contains('aula-dua-text');
    const isDuaSpacing = document.documentElement.classList.contains('aula-dua-spacing');
    const isDarkMode = document.documentElement.classList.contains('aula-dark');

    const bar = document.createElement('div');
    bar.id = 'aula-bar';
    bar.innerHTML = `
      <div class="aula-group">
        <a href="/">← Mi aula</a>
        <span id="aula-mode-pill" class="aula-pill ${free ? '' : 'live'}">
          ${free ? 'Práctica libre · sin registro' : 'Trabajo en el aula'}
        </span>
        ${free ? '' : '<span id="aula-code-pill" class="aula-pill mono" hidden></span>'}
      </div>
      <div class="aula-group">
        ${free ? '' : '<span id="aula-score" class="aula-pill mono">Sin respuestas aún</span>'}
        ${free ? '' : '<span id="aula-timer" class="aula-pill mono">00:00</span>'}
        ${free ? '' : '<span id="aula-save" class="aula-pill" role="status" data-tone="ok">Preparado</span>'}
        ${hasTts ? '<button type="button" id="aula-tts" aria-pressed="false" title="Leer enunciado en voz alta (o texto seleccionado)">🔊 Leer</button>' : ''}
        ${hasTts ? `<button type="button" id="aula-tts-rate" aria-pressed="${ttsSlow ? 'true' : 'false'}" title="Alternar velocidad de lectura (normal / despacio)">${ttsSlow ? '0.75×' : '1×'}</button>` : ''}
        <button type="button" id="aula-text-size" aria-pressed="${isDuaText ? 'true' : 'false'}" title="Texto más amplio y fácil de leer" aria-label="Aumentar tamaño e interlineado del texto">Aa</button>
        <button type="button" id="aula-dua-spacing" aria-pressed="${isDuaSpacing ? 'true' : 'false'}" title="Espaciado amplio de letras y líneas (apoyo lectura / dislexia)" aria-label="Alternar espaciado amplio de lectura">A·a</button>
        <button type="button" id="aula-dark" aria-pressed="${isDarkMode ? 'true' : 'false'}" title="Cambiar entre modo claro y descanso visual" aria-label="Alternar modo descanso visual">◐</button>
        <button type="button" id="aula-fs" title="Pantalla completa" aria-label="Pantalla completa">⛶</button>
        <button type="button" id="aula-end">${free ? 'Cambiar de modo' : 'Terminar sesión'}</button>
      </div>
    `;
    bar.classList.add(free?'practice':'recording');
    bar.setAttribute('role','region');
    bar.setAttribute('aria-label','Herramientas de Mi aula');
    document.body.prepend(bar);
    const focus=document.createElement('button');
    focus.className='focus-btn';focus.type='button';focus.textContent='Concentración';focus.setAttribute('aria-pressed','false');
    focus.onclick=()=>{
      const on=document.documentElement.classList.toggle('aula-focus');
      focus.setAttribute('aria-pressed',String(on));focus.textContent=on?'Ver barra':'Concentración';
    };
    bar.querySelector('.aula-group').append(focus);
    if(!free){
      const help=document.createElement('button');
      help.id='aula-help';help.type='button';help.textContent='Necesito ayuda';
      help.onclick=()=>{needHelp=true;help.textContent='Enviando…';pulse();};
      bar.querySelector('.aula-group').append(help);
      const dialog=document.createElement('dialog');dialog.id='aula-pause';
      dialog.textContent='Sesión en pausa. Espera a que tu docente la reanude.';
      dialog.oncancel=e=>e.preventDefault();document.body.append(dialog);
      setInterval(pulse,9000);window.addEventListener('online',pulse);
    }

    // Retain original controls, keyboard handlers and individual adaptations.
    const [mainTools,actions]=bar.querySelectorAll('.aula-group');
    const languagePieces=['palabras','ortografia','clases-palabras','taller-escritura'].includes(app);
    if((free||languagePieces) && !['arquitectos','misiones','banco-aula','mi-agenda','numeros-romanos','detectives-lectura','ruta-acentuacion'].includes(app) && !document.getElementById('aula-pieces') && !document.getElementById('lab20') && !['guia','ruta','lectura'].includes(app)){
      const pieces=document.createElement('button');
      pieces.type='button';pieces.id='aula-pieces';pieces.hidden=true;
      pieces.textContent='Piezas';pieces.title=free?'Practicar con piezas sin registro':'Practicar con piezas en esta sesión';
      pieces.dataset.record=free?'no':'yes';
      pieces.setAttribute('aria-haspopup','dialog');
      mainTools.append(pieces);
      const script=document.createElement('script');
      script.onload=()=>{
        if(preferences?.level && !attemptCount)window.workshopSupport?.(preferences.level);
      };
      script.src='/scripts/taller.js';
      document.head.append(script);
    }
    const settings=document.createElement('details');
    settings.id='aula-settings';
    settings.innerHTML='<summary title="Ajustes de lectura y pantalla"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 7h5m5 0h10M2 17h10m5 0h5"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/></svg>Ajustes</summary><div class="preferences"><strong>Lectura y pantalla</strong></div>';
    const prefs=settings.querySelector('.preferences');
    const control=id=>document.getElementById('aula-'+id);
    function option(id,label){
      const button=control(id);
      if(!button)return;
      const row=document.createElement('div'),caption=document.createElement('span');
      caption.textContent=label;
      row.append(caption,button);prefs.append(row);
    }
    const guidance=document.createElement('button');
    guidance.type='button';guidance.textContent='Ayuda paso a paso';
    guidance.onclick=()=>{
      settings.open=false;
      const {dialog,add}=popup('Ayuda paso a paso');
      dialog.id='aula-guidance';
      const steps=language?['Lee o escucha la consigna. ¿Qué te pide hacer?','Busca las palabras clave. Relee la frase completa.','Prueba tu respuesta dentro de la frase y revisa si tiene sentido.']:
        ['Lee o escucha la pregunta. ¿Qué tienes que averiguar?','Localiza los datos y representa el problema con un dibujo.','Explica cada paso y comprueba si el resultado tiene sentido.'];
      let i=0;
      const text=add('p',steps[0]),more=add('button','Otra pista');
      text.setAttribute('aria-live','polite');
      more.onclick=()=>{if(++i===steps.length){dialog.close();return;}text.textContent=steps[i];if(i===steps.length-1)more.textContent='Volver';};
      if(!free&&tasks[mode]&&!tasks[mode].assisted)window.Aula.hint(mode);
    };
    if(app!=='guia'&&app!=='pizarra-aula')prefs.append(guidance);
    option('tts-rate','Velocidad');
    option('text-size','Texto grande');
    option('dua-spacing','Más espacio');
    option('dark','Modo oscuro');
    prefs.append(focus);
    focus.addEventListener('click',()=>{settings.open=false;settings.querySelector('summary').focus();});
    if(free)prefs.append(control('end'));
    else{
      prefs.append(control('code-pill'),control('timer'));
      control('end').textContent='Terminar';
    }
    const fs=control('fs');
    actions.insertBefore(settings,fs);
    const small=matchMedia('(max-width:600px)');
    const tally=document.createElement('span');
    tally.id='aula-tally';
    tally.hidden=true;
    mainTools.append(tally);
    if(free&&app!=='guia'){
      const progress=reviewButton(prefs);
      progress.id='aula-progress';
      progress.onclick=()=>{settings.open=false;review();};
      if(attemptCount){tally.hidden=false;tally.textContent=correctCount+'/'+attemptCount+' aciertos';}
    }
    tally.setAttribute('role','status');
    const arrange=()=>{
      if(small.matches){
        if(free)prefs.prepend(tally);
        else prefs.append(control('score'));
        prefs.append(fs);
        fs.textContent='Pantalla completa';
      }else{
        if(free)mainTools.append(tally);
        else actions.prepend(control('score'));
        settings.after(fs);
        fs.textContent='⛶';
      }
    };
    small.addEventListener('change',arrange);arrange();
    document.addEventListener('pointerdown',e=>{if(!settings.contains(e.target))settings.open=false;});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&settings.open){settings.open=false;settings.querySelector('summary').focus();}
    });
    settings.addEventListener('focusout',e=>{if(e.relatedTarget&&!settings.contains(e.relatedTarget))settings.open=false;});
    const artwork=document.createElement('span');
    artwork.id='aula-symbol';
    artwork.textContent=language?'Aa':app==='guia'?'★':'±';
    artwork.setAttribute('aria-hidden','true');
    mainTools.prepend(artwork);
    const assist=document.createElement('button');
    assist.type='button';assist.id='aula-clue';assist.textContent='Pista';
    const findHint=()=>Array.from(document.querySelectorAll('button[id*="hint" i],button[id*="pista" i]')).find(el=>
      !el.closest('#aula-bar,dialog,[hidden],[inert]')&&!el.disabled&&el.getAttribute('aria-disabled')!=='true'&&
      el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&/pista/i.test(el.textContent+' '+el.title+' '+el.getAttribute('aria-label')));
    // Keep every hint inside its own exercise and use the app's original action.
    if(free||app!=='guia'){
      if(free)actions.prepend(assist);
      else prefs.append(assist);
      const syncHint=()=>{assist.hidden=!findHint();};
      assist.onclick=()=>{const hint=findHint();if(hint){settings.open=false;hint.click();hint.scrollIntoView({block:'center'});}};
      syncHint();
      let frame;
      const observer=new MutationObserver(changes=>{
        if(frame||changes.every(c=>bar.contains(c.target)))return;
        frame=requestAnimationFrame(()=>{frame=null;syncHint();});
      });
      observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled','class','aria-disabled']});
    }
    // Space-saving controls for the two workshops with separate tool rows.
    const tools=['ortografia','ruta-acentuacion'].includes(app)?document.querySelector('header .dua-bar'):app==='expresion-oral'?document.querySelector('header .topbar-tools'):null;
    if(tools){
      const drawer=document.createElement('details');
      drawer.className='aula-extra';
      drawer.innerHTML='<summary>Más opciones</summary>';
      tools.before(drawer);drawer.append(tools);
      const wide=matchMedia('(min-width:881px)');
      const expandTools=()=>{drawer.open=wide.matches;};
      wide.addEventListener('change',expandTools);expandTools();
    }
    if (hasTts) {
      const ttsBtn = document.getElementById('aula-tts');
      if (ttsBtn) ttsBtn.onclick = toggleSpeech;
      const rateBtn = document.getElementById('aula-tts-rate');
      if (rateBtn) {
        rateBtn.onclick = () => {
          ttsSlow = !ttsSlow;
          rateBtn.textContent = ttsSlow ? '0.75×' : '1×';
          rateBtn.setAttribute('aria-pressed', String(ttsSlow));
          try { localStorage.setItem(TTS_RATE_KEY, ttsSlow ? 'slow' : 'normal'); } catch {}
        };
      }
      // Warm up voices list asynchronously on Chromium/Android
      try { window.speechSynthesis.getVoices(); } catch {}
    }

    const textBtn = document.getElementById('aula-text-size');
    if (textBtn) {
      textBtn.onclick = () => {
        const next = !document.documentElement.classList.contains('aula-dua-text');
        document.documentElement.classList.toggle('aula-dua-text', next);
        textBtn.setAttribute('aria-pressed', String(next));
        try { localStorage.setItem(DUA_TEXT_KEY, next ? '1' : '0'); } catch {}
      };
    }

    const spacingBtn = document.getElementById('aula-dua-spacing');
    if (spacingBtn) {
      spacingBtn.onclick = () => {
        const next = !document.documentElement.classList.contains('aula-dua-spacing');
        document.documentElement.classList.toggle('aula-dua-spacing', next);
        spacingBtn.setAttribute('aria-pressed', String(next));
        try { localStorage.setItem(DUA_SPACING_KEY, next ? '1' : '0'); } catch {}
      };
    }

    const darkBtn = document.getElementById('aula-dark');
    const syncDark = enabled => {
      document.documentElement.classList.toggle('aula-dark', enabled);
      if (darkBtn) darkBtn.setAttribute('aria-pressed', String(enabled));
    };
    if (darkBtn) {
      darkBtn.onclick = () => {
        const next = !document.documentElement.classList.contains('aula-dark');
        syncDark(next);
        try { localStorage.setItem(DARK_MODE_KEY, next ? '1' : '0'); } catch {}
      };
    }
    window.addEventListener('storage', e => {
      if (e.key === DARK_MODE_KEY) syncDark(e.newValue === '1');
    });

    const fsBtn = document.getElementById('aula-fs');
    if (!document.fullscreenEnabled) {
      fsBtn.hidden = true;
    } else {
      fsBtn.onclick = () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      };
    }

    const endBtn = document.getElementById('aula-end');
    if(free && app==='guia') endBtn.remove();
    if(app==='guia' && window.parent!==window && !free) {
      window.addEventListener('message',e=>{
        if(e.source!==window.parent||e.origin!==location.origin||!activePlan?.rotation)return;
        if(e.data==='pausa-ronda'){pausedByStation=true;stopSpeech();}
        if(e.data==='reanudar-ronda')pausedByStation=false;
        if(e.data==='cambio-estacion'){
          ready=true;window.Aula.finish();
        }
      });
    }
    window.Aula.finish = () => { autoEnd=true; endBtn.click(); };
    endBtn.onclick = async () => {
      stopSpeech();
      if (!free) {
        if (finished || ending || !ready) return;
        const confirmed = autoEnd || await confirmEndSession();
        if (!confirmed) return;
        endBtn.disabled = true;
        endBtn.textContent = 'Guardando…';
        ending = true;
        if(!endSaved && !queue.some(e=>e.kind==='end')) enqueue('end',null);
        while (sending) await new Promise(resolve => setTimeout(resolve, 100));
        while(queue.length && !blocked){
          const before=queue.length;
          await flush();
          if(queue.length>=before) break;
        }
        if (queue.length) {
          ending = false;
          autoEnd=true;
          endBtn.disabled = false;
          endBtn.textContent = 'Reintentar guardado';
          if(!blocked) scheduleFlush(retryDelayMs);
          setStatus('Quedan resultados pendientes. Comprueba la conexión.', 'warn');
          return;
        }
        completeSave();
        return;
      }
      location.href = '/abrir?app=' + encodeURIComponent(app);
    };

    if (!free) {
      updateHud();
      enqueue('heartbeat', null);
      flush();
      // Load the session and reading preferences.
      try {
        const res = await fetch('/api/sessions/info?token=' + encodeURIComponent(token), { cache: 'no-store' });
        if(!res.ok && app==='guia') throw Error('Tarea no disponible.');
        if (res.ok) {
          const info = await res.json();
          currentCode=info.code;
          activePlan=info.plan;
          if(activePlan&&!info.endedAt){
            const passport=document.createElement('button');
            passport.type='button';passport.textContent='Mi pasaporte';
            prefs.prepend(passport);passport.id='aula-passport';
            passport.onclick=()=>{
              const dialog=document.createElement('dialog');
              dialog.style.cssText='max-width:min(440px,93vw);max-height:85vh;border:0;border-radius:20px;padding:24px;color:#153e37;background:white;font:16px/1.5 system-ui';
              const close=document.createElement('button'),card=document.createElement('div');
              close.textContent='Cerrar';close.onclick=()=>dialog.close();
              dialog.append(close,card);document.body.append(dialog);
              dialog.onclose=()=>dialog.remove();dialog.showModal();
              dialog.id='aula-journal';
              dialog.setAttribute('aria-label','Mi pasaporte');
              close.type='button';
              const avatars=['🦊','🐸','🦉','🐳','🐯','🐲','🐼','🦄'];
              const animals=['Zorro','Rana','Búho','Ballena','Tigre','Dragón','Panda','Unicornio'];
              const frames=['Bosque','Mar','Lavanda','Sol'];
              const colors=['#188360','#2772b4','#8054b4','#d68719'];
              async function show(change={}){
                card.textContent='Consultando tus logros…';
                try{
                  await flush();
                  const res=await fetch('/api/passport',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,...change})});
                  const p=await res.json();
                  if(!res.ok||p.unavailable)throw Error();
                  card.replaceChildren();
                  function line(tag,txt,parent=card){
                    const el=document.createElement(tag);el.textContent=txt;parent.append(el);return el;
                  }
                  const hero=line('div','');hero.className='journalHero';
                  const face=line('span',avatars[p.avatar],hero);face.style.borderColor=colors[p.frame];
                  const intro=line('div','',hero);
                  line('h2','Mi pasaporte',intro);
                  line('strong','🪙 '+p.coins+' monedas · '+p.days+' días',intro);
                  function meter(title,n,max,unit=''){
                    const label=line('label',(n>=max?'✓ ':'')+title+' · '+n+' / '+max+' '+unit);
                    const progress=line('progress','',label);
                    progress.max=max;progress.value=Math.min(n,max);
                  }
                  line('h3','Misiones de lunes a domingo');
                  for(const m of p.missions)meter(m.label,m.count,m.goal,m.unit);
                  line('p','Tu meta de retos se ajusta cada lunes según lo que practicaste la semana anterior.');
                  line('h3','Mis últimos 7 días');
                  const bars=line('div','');bars.className='journalBars';
                  const peak=Math.max(1,...p.timeline.map(t=>t.count));
                  p.timeline.forEach((t,i)=>{
                    const col=line('div','',bars);
                    line('b',t.count,col);
                    const bar=line('i','',col);bar.style.height=(3+46*t.count/peak)+'px';
                    line('small',i===6?'Hoy':t.date.slice(8)+'/'+t.date.slice(5,7),col);
                  });
                  meter('Hoy',p.daily,5,'retos');
                  meter('En equipo · últimos 7 días',p.team,30,'sesiones');
                  line('h3','Mis insignias');
                  line('p',p.badges.map(b=>'🏅 '+b).join(' · ')||'Completa un reto para empezar.');
                  line('p','Consigue cada insignia con cinco aciertos sin ver la solución. Puedes usar pistas.');
                  for(const s of p.stamps)meter(s.label,s.count,s.goal);
                  line('h3','Mi personaje');
                  line('p','Cada reto suma una moneda. Ganas otra por acertar a la primera sin ayuda, dos por corregirte y tres por cada día de práctica. Puedes cambiar de personaje sin gastar monedas.');
                  function choices(values,key,limits,score,unit){
                    const grid=line('div','');grid.className='journalChoices';
                    values.forEach((label,i)=>{
                      const locked=score<limits[i],selected=p[key]===i;
                      const suffix=locked?' 🔒 '+limits[i]+' '+unit:'';
                      const b=line('button',(selected?'✓ ':'')+label+suffix,grid);
                      b.type='button';b.disabled=locked;
                      b.setAttribute('aria-pressed',String(selected));
                      if(key==='avatar')b.setAttribute('aria-label',animals[i]+suffix);
                      else b.style.borderBottomColor=colors[i];
                      b.onclick=()=>show({[key]:i});
                      if(change[key]===i)b.focus({preventScroll:true});
                    });
                  }
                  choices(avatars,'avatar',p.costs,p.coins,'🪙');
                  line('h3','Marco del avatar');
                  choices(frames,'frame',p.frames,p.days,'días');
                  if(Object.keys(change).length)dialog.scrollTop=0;
                }catch{
                  card.textContent='Pasaporte no disponible. Comprueba la conexión y la tarea individual.';
                  const retry=document.createElement('button');retry.textContent='Reintentar';retry.onclick=()=>show();card.append(retry);
                }
              }
              show();
            };
          }
          guideTotal=info.plan?.count||0;
          if(!info.endedAt && !info.plan?.rotation)pending({code:currentCode,directed:!!info.plan?.directed,review:info.plan?.app==='repaso',start:info.plan?.start,guided:!!info.plan,title:info.plan?.title||info.appTitle,end:info.expiresAt});
          pulse();
          if(info.plan && app==='guia') {
            try {localStorage.setItem('guia:'+token,JSON.stringify(info.plan));} catch {}
            window.startGuide(info.plan,token,info.endedAt);
          } else if(app==='guia') throw Error('No hay tarea.');
          const p=info.comfort;
          if(p && app!=='guia'){
            autoSpeak=p.speak;
            applyingProfile=true;
            try { adaptGame(p); } finally { applyingProfile=false; }
            if(p.size>100) {
              document.documentElement.classList.add('aula-dua-text');
              const tb = document.getElementById('aula-text-size');
              if (tb) tb.setAttribute('aria-pressed', 'true');
            }
            if(p.spacing) {
              document.documentElement.classList.add('aula-dua-spacing');
              const sb = document.getElementById('aula-dua-spacing');
              if (sb) sb.setAttribute('aria-pressed', 'true');
            }
            if(p.calm) {
              const style=document.createElement('style');
              style.textContent='*{transition:none!important;animation-duration:0.01ms!important}';
              document.head.append(style);
            }
          }
          if (Array.isArray(info.students) && info.students.length) {
            sessionStudents = info.students;
            window.cuadernoAlumno?.(sessionStudents);
            if(app==='laboratorio-lectura')window.fluencyReader?.(sessionStudents);
            const pill = document.getElementById('aula-mode-pill');
            if (pill) pill.textContent = 'Trabajo en el aula';
          }
          if (info.appTitle) sessionAppTitle = info.appTitle;
          const codePill = document.getElementById('aula-code-pill');
          if (codePill && info.code) {
            codePill.textContent = info.code;
            codePill.hidden = false;
          }
        }
      } catch {
        if(app==='guia'){
          let p;
          if(!navigator.onLine) try{p=JSON.parse(localStorage.getItem('guia:'+token));}catch{}
          if(p) window.startGuide(p,token);
          else document.getElementById('guide').textContent='No se pudo abrir la tarea. Comprueba la conexión y vuelve a entrar con tu código.';
        }
      }
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  });
})();
