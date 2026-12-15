(()=>{
 const {el,btn,select,input,mix,listen,printText,frame,flow,move,read,save,init,tracked}=Cuaderno;
 const categories=['Orden','Causa y consecuencia','Contraste y suma','Ordenar párrafos','Evitar repeticiones','Vocabulario','Estructura textual','Comienzos y finales','Lenguaje figurado','Revisar y corregir'];
 const bank=categories.map(()=>[]);
 Escenas.forEach((s,i)=>{
  const [a,b,c,d,e,f]=s.lines,t=Escenas[(i+1)%30],u=Escenas[(i+2)%30];
  const add=(j,prompt,sentence,options,hint)=>bank[j].push({category:categories[j],prompt,sentence,options,hint,answer:0,explain:hint});
  const low=x=>x[0].toLowerCase()+x.slice(1);
  add(0,'Introduce el '+(i%2?'último':'primer')+' paso.',i%2?c+' '+d+' _____, '+low(e):'_____, '+low(c)+' Luego, '+low(d),i%2?['Por último','Antes de empezar','En primer lugar']:['Primero','Por último','Para terminar'],'Busca las palabras que indican el orden.');
  add(1,'Introduce la consecuencia.',a+' '+b+' _____ '+low(c),['Por eso','Porque','Aunque'],'Lo que hace el personaje responde al problema.');
  if(i%2)add(2,'Introduce el obstáculo.',a+' _____ '+s.problem+'.',['Pero','Además de','A causa de'],'El plan se complica.');
  else add(2,'Añade una segunda acción sin contraponerla.',c+' _____, '+low(d),['Además','En cambio','Por el contrario'],'Busca un conector que sume información.');
  add(3,'¿En qué orden contarías los hechos?','A. '+e+' B. '+a+' C. '+b,['B → C → A','A → B → C','C → A → B'],'Primero el plan, luego el problema y después la solución.');
  add(4,'Quita el nombre repetido sin cambiar la acción.',a+' '+s.name+' '+s.one+'.',[c,s.name+' '+s.one+'.',d],'El verbo permite saber quién continúa actuando.');
  add(5,'Sustituye «hace algo» por una acción precisa que resuelva el problema.',b.slice(5,-1)+'… '+s.name+' hace algo.',[e,t.lines[4],u.lines[4]],'Piensa qué necesita solucionar.');
  add(6,'¿Qué parte del relato introduce la dificultad?',a+' «'+b+'» '+e,['Nudo','Presentación','Desenlace'],'El nudo introduce el conflicto.');
  if(i%2)add(7,'Elige un final coherente.',s.lines.slice(0,5).join(' '),[f,t.lines[5],u.lines[5]],'El final debe tener relación con el propósito inicial.');
  else add(7,'¿Qué comienzo explica el plan del personaje?',s.lines.slice(1).join(' '),[a,t.lines[0],u.lines[0]],'Relaciona la solución con el objetivo.');
  add(8,'Expresa lo mismo sin usar una frase hecha.',s.name+' '+s.idiom+'.',[s.meaning,t.meaning,u.meaning],'Busca el sentido figurado.');
  add(9,'Revisa el nombre propio y el punto.',low(a).slice(0,-1),[a,low(a),a.slice(0,-1)],'Los nombres llevan mayúscula y el enunciado termina con punto.');
 });
 window.RetosDeEscritura=bank;
 const root=$('redactorView'),quiz=$('retosView'),buttons=[$('modeRetosBtn'),$('modeRedactorBtn'),btn(document.querySelector('.mode-pills'),'3. Mejora este texto',()=>{})];
 buttons[2].className='pill-btn';root.className='notebook';
 let genre=0,phase=0,sample=0,support=0,tab=0,deck=[],index=0,missed=new Set(),score=0,attempts=0,category=0,loaded=false;
 const filter=el(quiz,'div','','notebook');quiz.prepend(filter);
 select(filter,'Practicar',['Mezcla',...categories,'Retos originales'],0,i=>{category=i;reset();});
 const retry=btn(filter,'Repasar fallos',()=>{deck=mix(missed);index=0;challenge();});
 function reset(){deck=mix(category===0?bank.flat():category===11?CHALLENGES:bank[category-1]);index=0;challenge();}
 function challenge(){
  const item=deck[index],key=item.category,answer=item.options[item.answer];
  const feedback=$('retoFeedback'),next=$('nextBtn'),hint=$('hintBtn'),solution=$('revealBtn');
  function count(){
   $('retoCounter').textContent=(index+1)+' de '+deck.length+' · Aciertos '+score+' / '+attempts;
   retry.hidden=!missed.size;
  }
  count();$('retoTag').textContent=key;$('retoPrompt').textContent=item.prompt;$('retoSentence').textContent=item.sentence;
  feedback.hidden=next.hidden=true;hint.hidden=solution.hidden=false;$('retoOptions').replaceChildren();
  Aula.activate(key);Aula.begin(key,item.sentence+' '+item.prompt,3);
  function close(msg){
   feedback.hidden=next.hidden=false;feedback.textContent=msg+' '+item.explain;
   hint.hidden=solution.hidden=true;
   for(const b of $('retoOptions').children)b.disabled=true;
  }
  let first=true;
  mix(item.options).forEach(o=>{
   const b=btn($('retoOptions'),o,()=>{
    attempts++;Aula.attempt(key,o===answer,o);
    if(o===answer){
     score++;if(first)missed.delete(item);close('✓ '+answer+'.');
    }else{
     first=false;missed.add(item);feedback.hidden=false;feedback.textContent='Vuelve a leer. '+item.hint;b.disabled=true;
    }
    count();
   });b.className='btn';
  });
  hint.onclick=()=>{feedback.hidden=false;feedback.textContent=item.hint;Aula.hint(key);};
  solution.onclick=()=>{Aula.reveal(key);missed.add(item);close('Solución · '+answer);count();};
  next.onclick=()=>{if(++index===deck.length)reset();else challenge();};
 }
 for(const row of [
  ['Diario personal','Fecha','¿Qué pasó hoy?','¿Cómo me sentí?','¿Qué quiero recordar?'],
  ['Texto expositivo','Tema','¿Qué es?','Datos y ejemplos','Conclusión'],
  ['Cómic','Título','Viñeta 1 · Lugar y personajes','Viñeta 2 · Diálogo y problema','Viñeta 3 · Solución'],
  ['Poesía','Título','Versos sobre lo que veo','Versos sobre lo que siento','Último verso o estribillo']
 ]){
  const [label,...parts]=row;
  GENRES.push({label,id:label,title:label,tip:parts.join(' → '),connectors:['Hoy','Después,','Por ejemplo,','Como','Al final,'],fields:parts.map((v,i)=>({id:'f'+(i+1),label:v,help:v,single:i===0}))});
 }
 const steps=['Planifico','Escribo','Reviso','Mejoro','Presento'];
 function write(){
  root.replaceChildren();
  select(root,'Tipo de texto',GENRES.map(g=>g.label),genre,i=>{genre=i;phase=0;write();});
  const g=GENRES[genre],key=g.id,obj=read(key,{plan:'',draft:{},checks:[],versions:[]});
  steps.forEach((v,i)=>btn(root,(i+1)+' · '+v,()=>{phase=i;write();},i===phase));
  const box=el(root,'div','','sheet');
  el(box,'h2',g.title);el(box,'p',g.tip);
  const status=el(root,'p','Borrador por género · Se conserva en esta pestaña.','notice');
  function store(){status.textContent=save(key,obj)?'Guardado en esta pestaña.':'No se pudo guardar. Copia el texto antes de salir.';}
  const text=data=>g.fields.map(f=>data[f.id]?.trim()).filter(Boolean).join('\n\n');
  const draft=text(obj.draft),final=text(obj.final||obj.draft);
  if(!phase){
   select(box,'Inspiración',['Animales 🐆 🦜 🐘','Personas 👨‍🍳 👩‍🚒 🧑‍🌾','Lugares 🏰 🏖️ 🌲','Objetos 🎒 🪁 🚲','Secuencia ilustrada'],obj.pic||0,i=>{obj.pic=i;store();write();});
   if(obj.pic===4){
    select(box,'Historia',Escenas.map(s=>s.name),obj.story||0,i=>{obj.story=i;store();write();});
    [0,1,4].forEach(i=>frame(box,Escenas[obj.story||0],i));
   }else el(box,'div',['🐆 🦜 🐘','👨‍🍳 👩‍🚒 🧑‍🌾','🏰 🏖️ 🌲','🎒 🪁 🚲'][obj.pic||0]).style.fontSize='2.6rem';
   g.fields.forEach(f=>input(box,f.label,obj['idea'+f.id],v=>{obj['idea'+f.id]=v;store();},true).placeholder=f.help);
  }else if(phase===1||phase===3){
   if(phase===3&&!obj.final){obj.final={...obj.draft};store();}
   if(phase===1&&obj.final)el(box,'p','La versión mejorada se conserva aparte. Puedes actualizarla en «Mejoro».');
   const target=phase===1?obj.draft:obj.final;
   if(phase===3)btn(box,'Volver a partir del borrador',()=>{if(confirm('¿Sustituir la mejora por el borrador?')){obj.final={...obj.draft};store();write();}});
   let current;
   g.fields.forEach(f=>{
    if(obj['idea'+f.id])el(box,'small','💡 '+obj['idea'+f.id]);
    const field=input(box,f.label,target[f.id],v=>{target[f.id]=v;store();},f.single);
    field.placeholder=f.help;field.id=f.id;field.onfocus=()=>current=field;
    if(!f.single&&!current)current=field;
   });
   el(box,'h3','Insertar en el cursor');
   g.connectors.forEach(v=>btn(box,v,()=>{
    const f=current,l=f.selectionStart,r=f.selectionEnd;
    f.setRangeText((l&&!/\s/.test(f.value[l-1])?' ':'')+v+(/\s/.test(f.value[r]||'')?'':' '),l,r,'end');
    f.oninput();f.focus();
   }));
   btn(box,'Guardar versión',()=>{obj.versions.push({...target});store();write();});
   btn(box,'Limpiar campos',()=>{if(confirm('¿Vaciar esta versión? Se guardará una copia.')){obj.versions.push({...target});for(const k in target)delete target[k];store();write();}});
   obj.versions.forEach((v,i)=>btn(box,'Recuperar copia '+(i+1),()=>{obj.versions.push({...target});obj[phase===1?'draft':'final']={...v};store();write();}));
  }else if(phase===2){
   el(box,'p',draft||'Aún no has escrito el borrador.','story');
   const repeated=draft.match(/(?<!\p{L})([\p{L}]+)\s+\1(?!\p{L})/iu);
   if(repeated)el(box,'p','Revisa la repetición «'+repeated[0]+'».');
   if(/ {2}/.test(draft))el(box,'p','Hay espacios dobles.');
   if(draft&&!/[.!?…»]$/.test(draft))el(box,'p','Comprueba si falta el punto final.');
   [...g.fields.map(f=>'He revisado «'+f.label+'»'), 'He leído el texto en voz alta.','He revisado mayúsculas y signos.'].forEach((v,i)=>{
    const label=el(box,'label'),c=el(label,'input');c.type='checkbox';label.append(' '+v);
    c.checked=!!obj.checks[i];c.onchange=()=>{obj.checks[i]=c.checked;store();};
   });
  }else{
   if(obj.final){el(box,'h3','Borrador');el(box,'p',draft,'story');}
   el(box,'h3','Texto final');el(box,'p',final||'Escribe primero un texto.','story');
   if(final){
    btn(box,'Escuchar',()=>listen(final));btn(box,'Imprimir texto',()=>printText(final));
    if(tracked)btn(box,'Enviar al docente',e=>{Aula.activate(g.label);Aula.begin(g.label,g.title,3);Aula.written(g.label,final);e.currentTarget.disabled=true;});
   }
  }
  if(phase>0)btn(root,'← '+steps[phase-1],()=>{phase--;write();});
  if(phase<4)btn(root,steps[phase+1]+' →',()=>{phase++;write();},true);
 }
 function improve(){
  root.replaceChildren();
  select(root,'Escena',Escenas.map(s=>s.name),sample,i=>{sample=i;improve();});
  select(root,'Ayuda',['Elegir','Ordenar fragmentos','Reescribir'],support,i=>{support=i;improve();});
  const s=Escenas[sample],box=el(root,'div','','sheet'),key='rewrite'+sample;
  frame(box,s,1);el(box,'p',s.lines[0]+' '+s.lines[1]+' '+s.name+' hace algo.','story');
  const msg=el(box,'p','Sustituye «hace algo» por una solución más precisa.');
  const mode='Mejora este texto · '+['Elegir','Ordenar','Reescribir'][support];
  Aula.activate(mode);
  if(support!==2)Aula.begin(mode,box.querySelector('.story').textContent,3);
  let solved=false;
  function check(ok,answer,yes,no){
   if(solved)return;
   Aula.attempt(mode,ok,answer);solved=ok;
   msg.textContent=ok?yes:no;
  }
  if(!support)mix([s,Escenas[(sample+1)%30],Escenas[(sample+2)%30]]).forEach(x=>btn(box,x.lines[4],()=>check(x===s,x.lines[4],'✓ La acción soluciona el problema.','¿Resuelve esa dificultad?')));
  else if(support===1){
   const list=mix([2,3,4]),area=el(box,'div');
   function paint(){area.replaceChildren();flow(area,list,i=>s.lines[i],(a,b)=>{move(list,a,b);paint();});}
   paint();btn(box,'Comprobar',()=>check(list.join('')==='234',list.map(i=>s.lines[i]).join(' '),'✓ Secuencia completa.','Piensa qué hay que hacer primero.'));
  }else{
   const f=input(box,'Mi versión',read(key,''),v=>save(key,v));
   if(tracked)btn(box,'Enviar al docente',e=>{
    if(!f.value.trim())return;
    Aula.begin(mode,s.name,3);Aula.written(mode,f.value);e.currentTarget.disabled=true;e.currentTarget.textContent='Enviado';
   });
   btn(box,'Escuchar',()=>listen(f.value));btn(box,'Imprimir',()=>printText(f.value));
  }
 }
 buttons.forEach((b,i)=>b.onclick=()=>{
  tab=i;buttons.forEach((v,j)=>v.setAttribute('aria-pressed',String(i===j)));
  quiz.hidden=!!i;root.hidden=!i;
  if(!i)Aula.activate(deck[index].category);else if(loaded)(i===1?write:improve)();
 });
 init(()=>{loaded=true;if(tab)buttons[tab].click();});
 reset();
})();
