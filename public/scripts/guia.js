window.startGuide=(p,token,ended)=>{
  const main=document.getElementById('guide'), $=id=>document.getElementById(id);
  const key='avance:'+token; // Resume on this device.
  let state={index:0,seed:Math.floor(Math.random()*99999),errors:0,step:0};
  if(token) try {state=JSON.parse(localStorage.getItem(key))||state;}catch{}
  const save=()=>{if(!token)return;try{localStorage.setItem(key,JSON.stringify(state));}catch{}};
  const mode=p.topic;
  let timer,done=false;
  const speak=text=>{
    if(!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text.replace(/×/g,' por ').replace(/÷/g,' entre ').replace(/□/g,' hueco '));
    u.lang='es-ES';u.rate=.88;speechSynthesis.speak(u);
  };
  if(ended || Date.now()>=Date.parse(p.end)){main.textContent='Esta tarea ya ha terminado.';return;}
  if(Date.now()<Date.parse(p.start)){
    main.textContent='Tu tarea estará disponible el '+new Date(p.start).toLocaleString('es-ES')+'.';
    const wait=setInterval(()=>{if(Date.now()>=Date.parse(p.start)){clearInterval(wait);location.reload();}},3000);
    return;
  }
  main.style.fontSize=p.size+'%';
  if(p.spacing) main.style.letterSpacing='.06em';
  if(p.calm) {
    const style=document.createElement('style');
    style.textContent='*{transition:none!important;animation-duration:0.01ms!important;scroll-behavior:auto!important}';
    document.head.append(style);
  }
  main.replaceChildren();
  const heading=document.createElement('h1');heading.textContent=p.title;main.append(heading);
  const start=document.createElement('button');start.className='primary';start.textContent=state.started?'Continuar':'Empezar';
  const desc=document.createElement('p');desc.textContent=(p.app==='lectura'?Math.min(5,p.count)+(p.workshop?' retos de detective':' de opción múltiple y 3 para escribir'):p.count+' ejercicios')+' · '+(p.minutes?p.minutes+' min':'A tu ritmo');
  main.append(desc,start);
  const finish=()=>{
    if(done)return;
    done=true;clearInterval(timer);
    state.done=true;save();
    main.textContent='Has terminado. Si quedan respuestas pendientes, usa el botón de guardado de arriba.';
    if(!token){ main.textContent='Fin de la vista previa. No se ha registrado ninguna respuesta.';return; }
    window.Aula.finish();
  };
  function clock(){
    if(!state.started||Aula.control?.pause||Aula.control?.closed)return;
    const remaining=Math.ceil((Math.min(Date.parse(Aula.control?.expiresAt||p.end),p.minutes?state.started+p.minutes*60000+(Aula.control?.credit||0):Infinity)-Date.now())/1000);
    if(remaining<=0) return finish();
    if($('remaining')&&p.minutes)$('remaining').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  }
  function draw(){
    if(state.index>=p.count || state.done) return finish();
    const item=window.Retos.make(p,state.index,state.seed);
    if(p.app==='dictados' && !('speechSynthesis' in window)){
      clearInterval(timer); main.textContent='Este dispositivo no admite lectura en voz alta. Abre el dictado en un dispositivo con voz.';return;
    }
    main.innerHTML='<h1 id="taskTitle"></h1><div class="meta"><span id="position"></span><strong id="remaining"></strong></div><progress id="progress"></progress><p id="instruction"></p><h2 data-aula-read tabindex="-1" id="question"></h2><aside id="visual" hidden></aside><div class="choices" id="options"></div><div class="tools"><button id="listen">Escuchar</button><button id="hint">Pista</button><button id="solution">Ver solución</button></div><p role="status" id="feedback"></p><button id="nextQ" class="primary" hidden></button>';
    $('taskTitle').textContent=p.title;
    $('position').textContent='Reto '+(state.index+1)+' de '+p.count;
    $('progress').max=p.count;$('progress').value=state.index;
    $('instruction').textContent=p.simple?'Elige una respuesta.':'Lee el reto y selecciona la respuesta que te parezca correcta.';
    $('question').textContent=item.q;
    $('question').focus();
    if(p.visual && item.visual){
      const visual=$('visual');
      visual.hidden=false;visual.textContent=item.visual;
      if(['Suma','Resta','Añadir','Quitar','Compra','Cambio'].includes(p.topic)){
        const counts=item.q.match(/\d+/g).map(Number);
        visual.replaceChildren();
        for(const count of counts){
          const line=document.createElement('div');
          line.textContent=count+'   ';
          for(const [unit,value] of [['C',100],['D',10],['U',1]]){
            const qty=Math.floor(count/value)%10;
            if(!qty)continue;
            const tile=document.createElement('button');
            tile.style.cssText='font-size:.82em;padding:6px;min-height:44px;margin:3px';
            tile.textContent=unit+' · '+'●'.repeat(qty);
            tile.setAttribute('aria-pressed','false');
            tile.onclick=()=>{
              const pressed=tile.getAttribute('aria-pressed')==='true';
              tile.setAttribute('aria-pressed',String(!pressed));
              tile.style.textDecoration=pressed?'none':'line-through';
              tile.style.opacity=pressed?'1':'.55';
            };
            line.append(tile);
          }
          visual.append(line);
        }
        visual.append('Toca un grupo para tacharlo o recuperarlo.');
      }
    }
    const say=()=>speak(item.audio||item.q);
    $('listen').onclick=say;
    if(!('speechSynthesis' in window)){
      $('listen').hidden=true;
      if(p.app==='dictados') $('question').textContent='Se necesita voz en este dispositivo para realizar el dictado.';
    }else if(p.speak||item.audio) say();
    const feedback=$('feedback'),next=$('nextQ');
    const complete=message=>{
      for(const b of $('options').children)b.disabled=true;
      $('solution').hidden=$('hint').hidden=true;
      feedback.textContent=message;
      state.index++;Aula.completed=state.index;state.errors=0;state.step=0;save();
      $('progress').value=state.index;
      next.textContent=state.index===p.count?'Terminar':'Siguiente';
      next.hidden=false; next.onclick=draw; next.focus();
      if(state.index===p.count) setTimeout(finish,1400);
    };
    Aula.completed=state.index;
    Aula.begin(mode,item.audio?item.q+' · '+item.audio:item.q,'Nivel '+p.level,{id:'guia-'+state.seed+'-'+state.index,assisted:!!state.step});
    Aula.activate(mode);
    const hint=()=>{
      if(!p.hints||state.step>=2)return;
      Aula.hint(mode);state.step++;save();
      feedback.textContent=item.hint;
      if(state.step===2){
        const wrong=[...$('options').children].filter(b=>b.textContent!==item.correct&&!b.disabled);
        if(wrong.length>1){wrong[0].disabled=true;feedback.textContent+=' He descartado una opción.';}
        $('hint').disabled=true;
      }
    };
    $('hint').hidden=!p.hints;$('hint').onclick=hint;
    $('solution').hidden=!p.reveal||!state.errors;
    $('solution').onclick=()=>{Aula.reveal(mode);complete('Solución · '+item.correct);};
    for(const v of item.options){
      const b=document.createElement('button');b.textContent=v;
      b.onclick=()=>{
        Aula.attempt(mode,v===item.correct,v);
        if(v===item.correct)return complete('¡Correcto! '+v);
        state.errors++;save();b.disabled=true;feedback.textContent='Prueba otra vez.';
        if(p.gradual)hint();
        if(p.reveal)$('solution').hidden=false;
      };
      $('options').append(b);
    }
    clock();
  }
  start.onclick=()=>{
    state.started ||= Date.now();save();Aula.startGuide();
    timer=setInterval(clock,1000);
    if(p.app==='lectura'){
      main.classList.add('reader');
      if(state.done)return finish();
      window.Club.read(main,{plan:{...p,readAloud:p.speak?speak:null},state,save,finish,recorded:!!token});
      clock();
    }else draw();
  };
  if(state.started)start.click();
};
document.addEventListener('DOMContentLoaded',()=>{
  const params=new URLSearchParams(location.search);
  if(params.get('libre')!=='1'||params.get('prueba')!=='1')return;
  const demo=JSON.parse(sessionStorage.getItem('muestra-aula')||'null');
  if(!demo)return;
  window.startGuide({...demo,start:new Date().toISOString(),end:new Date(Date.now()+86400000).toISOString()},'');
});
