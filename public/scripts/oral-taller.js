window.OralTaller=(()=>{
 const {el,btn,input,select,mix}=Cuaderno;
 const {things,scenes}=OralBank;
 const modes=['Escucha y responde','Sigue las instrucciones','Escucha y ordena','Detecta el cambio','Verdadero o falso','Mensaje secreto','Dictado gráfico','¿Qué información falta?'];
 function listening(k,i){
  const s=Escenas[i],t=Escenas[(i+1)%30],u=Escenas[(i+2)%30],p=things[i],q=things[i+1],r=things[i+2];
  const options=[p,q,r].map(x=>x.icono+' '+x.nombre);
  const a=options[i%3],b=options[(i+1)%3];
  const name=v=>v.slice(v.indexOf(' ')+1);
  switch(k){
   case 0:return {audio:s.lines.join(' '),q:'¿Cuál era el problema?',choices:[s.problem,t.problem,u.problem]};
   case 1:return {audio:'Primero toca el dibujo de '+name(a)+'. Después toca el de '+name(b)+'.',q:'Toca los dibujos en el orden que escuches.',choices:options,order:[a,b]};
   case 2:return {audio:s.lines.join(' '),q:'Ordena el plan, el problema y la solución.',choices:[0,1,4].map(j=>s.art[j]+' '+s.lines[j]),sequence:true};
   case 3:return {audio:'Primera versión. '+s.name+' quiere '+s.goal+' en '+s.place+'. Segunda versión. '+[t.name+' quiere '+s.goal+' en '+s.place,s.name+' quiere '+t.goal+' en '+s.place,s.name+' quiere '+s.goal+' en '+t.place][i%3]+'.',q:'¿Qué ha cambiado?',choices:[0,1,2].map(j=>['La persona','El plan','El lugar'][(i+j)%3])};
   case 4:return {audio:s.lines.join(' '),q:s.name+' quiere '+(i%2?t.goal:s.goal)+'.',choices:i%2?['Falso','Verdadero']:['Verdadero','Falso']};
   case 5:return {audio:'Dile a '+s.name+' que lleve este objeto a un lugar. El objeto es '+p.nombre+'. El lugar es '+s.place+'.',q:'Pasa el mensaje al oído. La última persona dirá el nombre, el objeto y el lugar.',model:s.name+' · '+options[0]+' · '+s.site+' '+s.place};
   case 6:{
    const shapes=['círculo','cuadrado','triángulo'],colors=['rojo','azul','verde','amarillo','morado'];
    const color=colors[i%5],shape=shapes[i%3],right=i%2;
    return {audio:'Dibuja un '+shape+' '+color+' en el centro. A su '+(right?'derecha':'izquierda')+' dibuja '+(1+i%3)+' '+(i%3?'estrellas':'estrella')+'.',q:'Dibuja en el cuaderno y compara al final.',model:(right?'':'★'.repeat(1+i%3))+' '+['●','■','▲'][i%3]+' '+(right?'★'.repeat(1+i%3):'')+' · '+color};
   }
   default:return {audio:[ 'Alguien quiere '+s.goal+' en '+s.place+'.',s.name+' tiene un plan en '+s.place+'.',s.name+' quiere '+s.goal+'.'][i%3],q:'¿Qué pregunta completa la información?',choices:[0,1,2].map(j=>['¿Quién es?','¿Qué quiere hacer?','¿Dónde está?'][(i+j)%3])};
  }
 }
 let task=0,index=0,speed=1,topic=0,steps=['','','','',''],stage=0,seconds=120,interval,viewMode=0;
 function stop(){clearInterval(interval);window.speechSynthesis?.cancel();}
 function box(root,title){
  stop();root.replaceChildren();const area=el(root,'section','','notebook sheet oral-work');el(area,'h2',title);return area;
 }
 function recorder(area,ctx,key,detail){
  el(area,'div').id='recorder-slot';
  area.insertAdjacentHTML('beforeend',ctx.buildEvalHtml(key,'Oral',detail));
  ctx.renderRecorderBox();ctx.bindEvalEvents();
 }
 function listen(root,ctx){
  const area=box(root,'7. Escucha activa');
  const rerun=()=>{ctx.clearRecording(true);listen(root,ctx);};
  select(area,'Modalidad',modes,task,k=>{task=k;index=0;rerun();});
  select(area,'Actividad',Escenas.map((s,i)=>(i+1)+' de 30'),index,i=>{index=i;rerun();});
  select(area,'Velocidad',['Despacio','Normal','Ágil'],speed,j=>speed=j);
  const item=listening(task,index),key='Escucha · '+modes[task];
  Aula.activate(key);Aula.begin(key,modes[task]+' · '+(index+1),task+1);
  el(area,'h3',item.q);
  const speak=btn(area,'🔊 Escuchar',()=>{
   if(!window.speechSynthesis)return ctx.showToast('Sin voz instalada. Usa el texto para lectura en voz alta.');
   stop();const voice=new SpeechSynthesisUtterance(item.audio);voice.lang='es-ES';voice.rate=[.7,.93,1.12][speed];
   speechSynthesis.speak(voice);speak.textContent='🔁 Repetir audio';
  },true);
  btn(area,'Parar audio',stop);
  const choices=el(area,'div'),feedback=el(area,'p','','notice');feedback.setAttribute('role','status');
  if(item.choices){
   const target=item.order||(item.sequence?item.choices:[item.choices[0]]);
   let chosen=[];
   function paint(){
    choices.replaceChildren();
    mix(item.choices).forEach(o=>{
     const b=btn(choices,o,()=>{
      chosen.push(o);b.disabled=true;feedback.textContent=chosen.join(' → ');
      if(chosen.length!==target.length)return;
      const ok=chosen.every((v,i)=>v===target[i]);Aula.attempt(key,ok,chosen.join(' · '));
      if(ok){feedback.textContent+=' ✓ ¡Correcto!';choices.querySelectorAll('button').forEach(x=>x.disabled=true);}
      else{feedback.textContent='Escucha de nuevo y fíjate en las palabras clave.';chosen=[];paint();}
     });
    });
   }
   paint();
  }else btn(area,'Comparar con el modelo',()=>{feedback.textContent=item.model;});
  const text=el(area,'details');el(text,'summary','Apoyo · Leer transcripción');el(text,'p',item.audio);
  text.ontoggle=()=>{if(text.open)Aula.hint(key);};
  btn(area,'Siguiente →',()=>{index=(index+1)%30;rerun();},true);
  if(!item.choices)recorder(area,ctx,modes[task],item.q+' · '+(index+1));
 }
 const themes=['Mi animal favorito','La historia de mi pueblo','Un deporte','Los planetas','Cómo ahorrar agua','Mi libro favorito','Una profesión','Un invento','Un paisaje de Aragón','Tema libre'];
 const parts=['Saludo y presentación','Introduzco mi tema','Desarrollo tres ideas','Comparto una curiosidad','Conclusión y despedida'];
 const cues=['Me llamo… y os voy a hablar de…','Lo he elegido porque…','Primero… También… Por último…','¿Sabíais que…?','En resumen… Gracias por escucharme.'];
 function talk(root,ctx){
  const area=box(root,'8. Exposición oral');
  select(area,'Tema',themes,topic,j=>{topic=j;stage=0;steps=['','','','',''];ctx.clearRecording(true);talk(root,ctx);});
  const cards=el(area,'div'),paper=el(area,'div','','story');
  function paint(){
   cards.replaceChildren();paper.replaceChildren();
   parts.forEach((v,i)=>btn(cards,(i+1)+' · '+v,()=>{stage=i;paint();},i===stage));
   el(paper,'strong',cues[stage]);
   input(paper,stage===2?'Mis tres ideas, una por línea':'Palabras clave',steps[stage],v=>steps[stage]=v);
   btn(paper,stage===4?'Ver guion':'Siguiente paso →',()=>{
    if(stage===4){paper.replaceChildren();parts.forEach((p,i)=>el(paper,'p',p+' · '+(steps[i]||cues[i])));}
    else{stage++;paint();}
   });
  }
  paint();
  const clock=el(area,'strong','','notice');let running=false;
  function show(){clock.textContent=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'Tiempo terminado';}
  select(area,'Tiempo',['Sin límite','1 minuto','2 minutos','3 minutos','5 minutos'],2,j=>{stop();running=false;seconds=[0,60,120,180,300][j];show();if(!j)clock.textContent='Sin límite';});
  seconds=120;show();
  btn(area,'Iniciar / Pausar',()=>{if(running){stop();running=false;return;}if(!seconds)return;running=true;interval=setInterval(()=>{seconds--;show();if(!seconds){stop();running=false;ctx.playTone('time');}},1000);});
  btn(area,'Imprimir guion',()=>Cuaderno.printText(themes[topic]+'\n\n'+parts.map((v,i)=>v+'\n'+steps[i]).join('\n\n')));
  recorder(area,ctx,'Exposición oral',themes[topic]);
 }
 let sceneIndex=0;
 function describe(root,ctx){
  const area=box(root,'Laboratorio de escenas');
  const redraw=()=>{ctx.clearRecording(true);describe(root,ctx);};
  select(area,'Reto',['Describe sin nombrar','Encuentra las diferencias','Describe para que dibuje','Reconstruye la escena'],viewMode,i=>{viewMode=i;redraw();});
  select(area,'Lámina',scenes.map((s,i)=>'Lámina '+(i+1)),sceneIndex,i=>{sceneIndex=i;redraw();});
  const s=scenes[sceneIndex];
  el(area,'p',['Explica el objeto de arriba a la derecha sin decir su nombre.','Explica qué objeto ha cambiado y qué dos dibujos han intercambiado su sitio.','Sin enseñar la lámina, explica a tu pareja dónde dibujar cada elemento.','Una persona memoriza la lámina. Ocúltala y guía al compañero para colocar cada pieza.'][viewMode]);
  const wrap=el(area,'div', '',viewMode===1?'studio-duo':'');
  function picture(src,alt){const a=el(wrap,'img');a.src=src;a.alt=alt;a.style.cssText='width:100%;max-width:440px;display:block;margin:auto';}
  picture(s.img,'Lámina de seis elementos');
  if(viewMode===1)picture(s.changed,'Segunda lámina');
  btn(area,'Mostrar / ocultar lámina',()=>wrap.hidden=!wrap.hidden);
  if(viewMode===3){
   const tray=el(area,'div'),grid=el(area,'div','','scene-board'),msg=el(area,'p');
   const positions=Array(6).fill(null);let pick;
   const pieces=mix(s.art.map((_,i)=>i));
   function draw(){
    tray.replaceChildren();grid.replaceChildren();
    pieces.forEach(i=>btn(tray,s.art[i],()=>{pick=i;draw();},pick===i).disabled=positions.includes(i));
    positions.forEach((v,i)=>btn(grid,v===null?String(i+1):s.art[v],()=>{
     if(pick===undefined)positions[i]=null;else positions[i]=pick;
     pick=undefined;msg.textContent='';draw();
    }));
   }
   draw();btn(area,'Comprobar',()=>msg.textContent=positions.every((v,i)=>s.art[v]===s.art[i])?'✓ Todo en su sitio.':'Revisa las posiciones. Toca una casilla para vaciarla.');
  }else if(viewMode!==2)btn(area,'Solución',()=>ctx.showToast(viewMode===1?'Arriba a la derecha cambia el objeto. Abajo se intercambian los extremos.':s.palabras[1]));
  btn(area,'Otra lámina',()=>{sceneIndex=(sceneIndex+1)%50;redraw();},true);
  recorder(area,ctx,'Descripción espacial',s.titulo);
 }
 return {listen,talk,describe,stop,listening};
})();
