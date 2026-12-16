window.mountPdi=({state:s,persist,renderStations,renderTeams,buildFairTeams,renderTimer,stopTimer,playSoftChime,loadNextChallenge,BOARD_CHALLENGES,switchView})=>{
 const {el,btn,input,select,mix}=Cuaderno,$=id=>document.getElementById(id);
 function insert(id,where='before'){
  const box=document.createElement('div');box.className='notebook pdi-config';$(id)[where](box);return box;
 }
 function fold(parent,label){
  const d=el(parent,'details');el(d,'summary',label);return d;
 }
 function number(parent,name,value,max=60,min=1){
  const f=input(parent,name,value,()=>{},true);f.type='number';f.min=min;f.max=max;
  f.onchange=()=>f.value=Math.min(max,Math.max(min,Math.floor(+f.value||min)));return f;
 }
 function check(parent,name,on=false){
  const l=el(parent,'label'),c=el(l,'input');c.type='checkbox';c.checked=on;l.append(' '+name);return c;
 }
 const nav=el($('view-stations'),'div','','notebook mobile-switch');
 $('view-stations').prepend(nav);
 function section(index){
  $('view-stations').dataset.focus=index;
  [...nav.children].forEach((b,j)=>b.classList.toggle('chosen',j===index));
 }
 ['Reloj','Voz','Estaciones'].forEach((label,i)=>btn(nav,label,()=>section(i)));
 section(0);
 const config=insert('stationsGrid'),setup=fold(config,'⚙️ Configurar estaciones y rotación');
 el(config,'p','','notice').id='mobileTime';
 const count=number(setup,'Estaciones',s.stations.length,6,2);
 btn(setup,'Aplicar',()=>{
  count.onchange();
  if(+count.value<s.stations.length&&!confirm('¿Quitar las últimas estaciones?'))return;
  s.stations=Array.from({length:+count.value},(_,i)=>s.stations[i]||{name:'Estación '+(i+1),task:''});
  s.rotation=0;persist();renderStations();
 });
 $('stationPreset').addEventListener('change',()=>count.value=s.stations.length);
 const auto=check(setup,'Rotar al acabar el tiempo'),gap=number(setup,'Transición (s)',15,120,1);
 el(setup,'p','La ronda común dura lo que marque el reloj. Cada rincón puede tener su propio tiempo de tarea.');
 el(config,'strong','','notice').id='waiting';
 const apps=['Sin enlace','laboratorio-medidas','diccionario','lectura','expresion-oral','taller-escritura','calculo-mental','taller-problemas','matematicas-manipulativas','ortografia','clases-palabras','laboratorio-lectura','de-palabras-a-texto','penaltis-tablas'];
 function station(card,st,i){
  const info=el(card,'div','','notebook'),title=el(info,'strong',(st.icon||'📍')+' '+st.name,'only-screen');
  el(info,'p',st.task,'only-screen');
  const extra=el(info,'div','', 'notice');
  function refresh(){
   card.style.borderTop='6px solid '+(st.color||['#237c67','#386eb1','#ce7b18'][i%3]);
   title.textContent=(st.icon||'📍')+' '+st.name;
   extra.textContent=[st.icon,st.adult,st.material,st.minutes&&st.minutes+' min'].filter(Boolean).join(' · ');
   persist();
  }
  const localClock=el(info,'strong');if(st.minutes)localClock.dataset.taskMinutes=st.minutes;
  const link=el(info,'a');
  function updateLink(){
   const id=apps.includes(st.app)&&st.app!==apps[0]?st.app:'';
   link.hidden=!id;link.href=id?'/apps/'+id+'/?libre=1':'';
   link.target='_blank';link.rel='noopener';link.textContent='Abrir '+id.replaceAll('-',' ')+' ↗';
  }
  updateLink();
  const d=fold(info,'Detalles del rincón');
  for(const [key,name] of [['icon','Icono'],['adult','Responsable'],['material','Material'],['color','Color']]){
   const f=input(d,name,st[key]||(key==='color'?'#237c67':''),v=>{st[key]=v;refresh();},true);if(key==='color')f.type='color';
  }
  const minutes=number(d,'Minutos de tarea',st.minutes||12,180);
  minutes.addEventListener('change',()=>{st.minutes=+minutes.value;localClock.dataset.taskMinutes=st.minutes;refresh();});
  select(d,'Aplicación',apps,Math.max(0,apps.indexOf(st.app)),j=>{st.app=apps[j];updateLink();refresh();});
  refresh();
 }
 const controls=insert('teamsGrid'),options=fold(controls,'⚙️ Tamaño, condiciones y cambios manuales');
 el(controls,'p','','notice').id='ruleStatus';
 function regroup(){buildFairTeams();renderTeams();renderStations();}
 select(options,'Reparto',['Parejas y tríos','Priorizar tríos',...Array.from({length:6},(_,i)=>(i+1)+' equipos')],0,i=>{s.count=['pairs','trios',1,2,3,4,5,6][i];regroup();});
 const rules=el(options,'div'),manual=el(options,'div');
 function arrange(){
  rules.replaceChildren();manual.replaceChildren();
  const names=s.roster.filter(v=>v.present).map(v=>v.name);
  if(names.length>1){
   const a=select(rules,'Alumno A',names,0,()=>{}),b=select(rules,'Alumno B',names,1,()=>{});
   for(const together of [true,false])btn(rules,together?'Mantener juntos':'Separar',()=>{
    if(a.value===b.value)return;
    s.rules.push({names:[a.value,b.value],together});regroup();
   });
  }
  s.rules.forEach((r,i)=>btn(rules,r.names.join(r.together?' + ':' ≠ ')+' ×',()=>{s.rules.splice(i,1);regroup();}));
  if(s.teams.length<2)return;
  const person=select(manual,'Mover',names,0,()=>{}),to=select(manual,'Destino',s.teams.map(t=>t.name),0,()=>{});
  btn(manual,'Mover al equipo',()=>{
   const src=s.teams.find(t=>t.members.some(m=>m.name===person.value)),dest=s.teams[to.selectedIndex];
   if(src===dest||src.members.length<2)return alert('Elige otro destino sin dejar equipos vacíos.');
   if(s.rules.some(r=>r.names.includes(person.value)&&r.names.every(x=>names.includes(x))&&r.together!==dest.members.some(m=>r.names.includes(m.name))))return alert('El movimiento contradice una condición.');
   dest.members.push(src.members.splice(src.members.findIndex(m=>m.name===person.value),1)[0]);renderTeams();renderStations();
  });
 }
 // Cuenta por fecha de fin para compensar los intervalos que el navegador aplaza.
 const clock=fold(insert('timerBox','after'),'⚙️ Reloj, descansos y avisos');
 const kind=select(clock,'Uso',['Cuenta atrás','Cronómetro','Intervalos'],0,reset);
 const work=number(clock,'Minutos',12,180,0),seconds=number(clock,'Segundos',0,59,0),rest=number(clock,'Descanso (s)',30,600),cycles=number(clock,'Series',3,20);
 const sound=$('soundToggle');
 let deadline=0,phase='Trabajo',series=1;
 function reset(){
  document.querySelectorAll('[data-task-minutes]').forEach(node=>node.textContent='');
  stopTimer();series=1;phase='Trabajo';
  s.timerLeft=s.timerTotal=kind.selectedIndex===1?0:Math.max(1,+work.value*60+ +seconds.value);renderTimer();
  $('addOneMinBtn').disabled=kind.selectedIndex===1;$('timerStartBtn').disabled=false;$('mobileTime').textContent='';
  if(kind.selectedIndex===1)$('timerStatus').textContent='Cronómetro';
 }
 btn(clock,'Preparar reloj',reset);
 btn(clock,'Ampliar reloj',()=>{document.body.classList.add('clock-only');});
 btn($('timerBox'),'Volver a la clase',()=>document.body.classList.remove('clock-only')).className='btn clock-close';
 $('timerResetBtn').addEventListener('click',reset);
 $('rotateStationsBtn').addEventListener('click',()=>{if(!s.timerRunning){phase='Trabajo';reset();}});
 $('stationPreset').addEventListener('change',reset);
 $('giantBtn').addEventListener('click',()=>{renderStations();});
 $('addOneMinBtn').addEventListener('click',()=>{if(kind.selectedIndex===1)reset();});
 $('timerPauseBtn').addEventListener('click',()=>{
  if(kind.selectedIndex===1){$('timerStartBtn').disabled=false;$('timerStatus').textContent='Cronómetro en pausa';}
  $('mobileTime').textContent=$('timerClock').textContent+' · En pausa';
 });
 document.querySelectorAll('[data-min]').forEach(b=>b.addEventListener('click',()=>{kind.selectedIndex=0;work.value=b.dataset.min;seconds.value=0;reset();}));
 function start(){
  const up=kind.selectedIndex===1;
  s.timerRunning=true;
  deadline=Date.now()+(up?-1:1)*s.timerLeft*1000;
  function tick(){
   s.timerLeft=Math.max(0,up?Math.floor((Date.now()-deadline)/1000):Math.ceil((deadline-Date.now())/1000));
   renderTimer();
   $('timerStatus').textContent=up?'Cronómetro':phase+(kind.selectedIndex===2?' · Serie '+series:'')+(s.timerLeft<=60?' · Último minuto':'');
   $('mobileTime').textContent=$('timerClock').textContent+' · '+$('timerStatus').textContent;
   document.querySelectorAll('[data-task-minutes]').forEach(node=>{
    const left=+node.dataset.taskMinutes*60-(s.timerTotal-s.timerLeft);
    node.textContent=up||phase!=='Trabajo'?'':left<=0?'✓ Tarea terminada':Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' de tarea';
   });
   if(up||s.timerLeft)return;
   if(sound.checked)playSoftChime();
   let duration=0;
   if(kind.selectedIndex===2){
    if(phase==='Descanso'){phase='Trabajo';series++;duration=Math.max(1,+work.value*60+ +seconds.value);}
    else if(series<+cycles.value){phase='Descanso';duration=+rest.value;}
   }else if(auto.checked){
    if(phase==='Transición'){phase='Trabajo';duration=Math.max(1,+work.value*60+ +seconds.value);}
    else if(s.rotation+1<Math.max(s.teams.length,s.stations.length)){
     $('rotateStationsBtn').click();phase='Transición';duration=+gap.value;section(2);
    }
   }
   if(!duration){stopTimer();renderTimer();$('mobileTime').textContent='Tiempo completado';return;}
   s.timerLeft=s.timerTotal=duration;deadline=Date.now()+duration*1000;
  }
  s.timerId=setInterval(tick,200);tick();
 }
 const bank=Pizarra.bank(Escenas),bar=insert('boardEyebrow');
 $('boardPrompt').parentNode.before(bar);
 const topic=select(bar,'Contenido',['Todos',...Pizarra.topics,'Ocho retos originales'],0,()=>{const j=topic.selectedIndex;if(j&&j<=12)$('boardAreaSelect').value=j<=6?'mates':'lengua';loadNextChallenge();});
 const level=select(bar,'Nivel',['Todos','Apoyo','3.º','4.º'],0,loadNextChallenge);
 $('boardAreaSelect').addEventListener('change',()=>topic.selectedIndex=0,true);
 let deck=[],signature='',turnIndex=-1,points=[],scored=false;
 const game=select(bar,'Dinámica',['Turnos individuales','Cooperativo','2 equipos','3 equipos','4 equipos'],0,restart);
 function restart(){points=[];turnIndex=-1;loadNextChallenge();}
 btn(bar,'Reiniciar puntos',restart);
 const label=el(bar,'strong','','notice');
 const judge=btn(bar,'✓ Objetivo oral logrado',()=>score(true),true);
 function draw(){
  level.disabled=topic.selectedIndex===13;
  const id=[topic.selectedIndex,level.selectedIndex,s.boardArea].join('/');
  if(!deck.length||id!==signature){
   signature=id;
   deck=mix((topic.selectedIndex===13?BOARD_CHALLENGES:bank).filter(c=>
    (s.boardArea==='all'||s.boardArea===c.area)&&(!topic.selectedIndex||topic.selectedIndex===13||c.topic===topic.value)&&(!c.level||!level.selectedIndex||c.level===level.selectedIndex)));
  }
  return deck.pop();
 }
 function display(){
  const n=game.selectedIndex;
  label.textContent=n<2?(n?'Clase · '+(points[0]||0)+' aciertos':'Turno '+(turnIndex+1)+' · '+(points[0]||0)+' aciertos'):'Juega el equipo '+(turnIndex%n+1)+' · '+Array.from({length:n},(_,i)=>'E'+(i+1)+' '+(points[i]||0)).join(' / ');
 }
 function turn(ch){scored=false;turnIndex++;judge.hidden=ch.topic!=='Expresión oral';display();}
 function reveal(){scored=true;judge.hidden=true;}
 function score(ok){
  if(scored)return;
  const i=turnIndex%Math.max(1,game.selectedIndex);
  points[i]=(points[i]||0)+Number(ok);reveal();display();
 }
 // Dos actividades independientes. Las respuestas abiertas quedan a criterio del docente.
 function side(parent,grade){
  const pane=el(parent,'article','','pdi-card');
  el(pane,'h2',grade+'.º · Mi reto');
  const filter=select(pane,'Actividad',['Todas',...Pizarra.topics,'Instrucciones propias'],0,()=>{available=[];next();});
  const own=input(pane,'Consigna','',v=>prompt.textContent=v);
  const prompt=el(pane,'h2','','story'),answers=el(pane,'div'),info=el(pane,'p','','notice');
  const hint=btn(pane,'💡 Pista',()=>info.textContent=item.hint);
  btn(pane,'Siguiente',next,true);
  let item,available=[];
  function next(){
   info.textContent='';answers.replaceChildren();
   const custom=filter.selectedIndex===13;own.parentNode.hidden=!custom;hint.hidden=custom;
   if(custom){prompt.textContent=own.value;return;}
   if(!available.length||!available.every(x=>!filter.selectedIndex||x.topic===filter.value))available=mix(bank.filter(x=>x.level===grade-1&&(!filter.selectedIndex||x.topic===filter.value)));
   item=available.pop();prompt.textContent=item.prompt;
   item.options.forEach(o=>btn(answers,o,()=>{info.textContent=o===item.answer?'✓ '+item.solution:'Prueba otra vez';}));
  }
  next();smallTimer(pane);
 }
 function smallTimer(pane){
  pane=el(pane,'div','','mini-clock');
  const min=number(pane,'Minutos',5,120),out=el(pane,'strong','05:00','notice');
  let id,remaining=300,end;
  function update(){out.textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');}
  const run=btn(pane,'Iniciar',()=>{
   if(id){clearInterval(id);id=null;run.textContent='Continuar';return;}
   if(!remaining)return;
   end=Date.now()+remaining*1000;run.textContent='Pausa';
   id=setInterval(()=>{remaining=Math.max(0,Math.ceil((end-Date.now())/1000));update();if(!remaining){clearInterval(id);id=null;run.textContent='Fin';playSoftChime();}},250);
  });
  function reset(){clearInterval(id);id=null;remaining=+min.value*60;run.textContent='Iniciar';update();}
  min.addEventListener('change',reset);btn(pane,'Reiniciar',reset);
  return value=>{min.value=value;reset();};
 }
 side($('split'),3);side($('split'),4);
 const routine=$('routine'),plan=fold(routine,'Editar jornada');
 let rows;
 try{rows=JSON.parse(localStorage.getItem('rutina-pdi'));}catch{}
 rows=rows||[['📚 Corrección',10],['💡 Explicación',15],['✏️ Trabajo individual',20],['🤝 Puesta en común',10],['🎒 Recogida',5]];
 let at=0;
 const schedule=el(routine,'div'),setTime=smallTimer(routine);
 function paint(){
  plan.replaceChildren();schedule.replaceChildren();
  const save=()=>{try{localStorage.setItem('rutina-pdi',JSON.stringify(rows));}catch{}};
  rows.forEach((r,i)=>{
   const line=el(plan,'div','','strip');
   const title=input(line,'Actividad '+(i+1),r[0],v=>{r[0]=v;save();},true);
   title.onchange=()=>{schedule.children[i].textContent=(i<at?'✓ ':i===at?'▶ ':'○ ')+r[0]+' · '+r[1]+' min';};
   number(line,'Min',r[1],120).addEventListener('change',e=>{r[1]=+e.target.value;save();paint();});
   btn(line,'×',()=>{rows.splice(i,1);at=0;save();paint();}).disabled=rows.length===1;
   btn(schedule,(i<at?'✓ ':i===at?'▶ ':'○ ')+r[0]+' · '+r[1]+' min',()=>{at=i;paint();},i===at).classList.add('routine-step');
  });
  btn(plan,'Añadir actividad',()=>{rows.push(['⭐ Nueva tarea',10]);save();paint();});
  btn(schedule,at===rows.length?'Repetir jornada':'Completar paso',()=>{at=(at+1)%(rows.length+1);paint();},true);
  setTime(rows[at]?.[1]||5);
 }
 paint();
 const tools=$('tools'),area=el(tools,'div'),stage=el(tools,'div','','sheet');
 const names=['🎲 Dados','🎡 Ruleta','🔢 Número','🪙 Moneda','🏆 Marcador','🚦 Semáforo','✋ Turnos','✏️ Pizarra','🔔 Aviso','🎯 Objetivo'];
 let list='',goal='',scores=Array(6).fill(0),teams=2;
 function tool(i){
  if(i===5||i===6){if(i===5)section(1);switchView(i===5?'stations':'teams');$(i===5?'signalBanner':'pickTurnBtn').scrollIntoView({block:'center'});return;}
  stage.replaceChildren();el(stage,'h2',names[i]);const output=el(stage,'div','','big-result');
  const roll=(n)=>Math.floor(Math.random()*n);
  if(i===0){const n=number(stage,'Dados',2,6);btn(stage,'Lanzar',()=>output.textContent=Array.from({length:+n.value},()=>String.fromCodePoint(9856+roll(6))).join(' '));}
  if(i===1){
   const f=input(stage,'Una opción por línea',list||s.roster.filter(x=>x.present).map(x=>x.name).join('\n'),v=>list=v);
   const dial=el(stage,'div','★','dial');
   btn(stage,'Girar',()=>{const a=f.value.split('\n').filter(x=>x.trim());if(!a.length)return;dial.animate([{transform:'rotate(0)'},{transform:'rotate(1080deg)'}],{duration:900});output.textContent=a[roll(a.length)];});
  }
  if(i===2){const a=number(stage,'Desde',1,999999,0),b=number(stage,'Hasta',100,999999,0);btn(stage,'Sortear',()=>output.textContent=Math.min(+a.value,+b.value)+roll(1+Math.abs(+a.value-b.value)));}
  if(i===3)btn(stage,'Lanzar moneda',()=>output.textContent=roll(2)?'Cara':'Cruz');
  if(i===4){
   select(stage,'Equipos',[2,3,4,5,6],teams-2,j=>{teams=j+2;tool(i);});
   scores.slice(0,teams).forEach((v,j)=>{const box=el(stage,'div','','strip');el(box,'strong','Equipo '+(j+1)+' · '+v);for(const d of [-1,1])btn(box,d>0?'+1':'−1',()=>{scores[j]+=d;tool(i);});});
   btn(stage,'Reiniciar',()=>{scores.fill(0);tool(i);});
  }
  if(i===7){
   const canvas=el(stage,'canvas');canvas.width=1440;canvas.height=720;
   const ctx=canvas.getContext('2d');ctx.lineWidth=6;ctx.lineCap='round';
   const xy=e=>[e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight];
   canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...xy(e));};
   canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){ctx.lineTo(...xy(e));ctx.stroke();}};
   for(const c of ['#173359','#c03723','#006a50','white'])btn(stage,c==='white'?'Goma':'●',()=>{ctx.strokeStyle=c;ctx.lineWidth=c==='white'?40:6;}).style.color=c==='white'?'black':c;
   btn(stage,'Limpiar',()=>ctx.clearRect(0,0,1440,720));
  }
  if(i===8)btn(stage,'🔔 Llamar la atención',playSoftChime);
  if(i===9){output.textContent=goal;input(stage,'Objetivo del día',goal,v=>{goal=output.textContent=v;});}
 }
 names.forEach((n,i)=>btn(area,n,()=>tool(i)));tool(0);
 return {up:()=>kind.selectedIndex===1,start,station,arrange,score,turn,draw,reveal,extend(){if(kind.selectedIndex!==1)deadline+=60000;},view(){document.querySelector('.pdi-main').scrollIntoView({block:'start'});}};
};
