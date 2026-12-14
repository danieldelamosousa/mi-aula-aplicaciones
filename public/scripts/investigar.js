(()=>{
const {add,btn,shuffle,start,speak}=TallerUI;
const tabs=['Gramática','Ortografía','Significado','Puntuación','Textos','Repaso'];
const phases=['Localiza','Corrige','Justifica'];
const stories=[
 ['🌱','Lola','riega','las plantas','semillas, tierra y agua','huerto','uerto','Las primeras hojas ya asoman entre los surcos. Cada equipo se encargará de cuidar una planta durante el fin de semana.'],
 ['🎒','Marcos','prepara','la mochila','fruta, pan y zumo','bosque','vosque','El sendero pasa junto a un arroyo. Tras cruzar el puente, el grupo se detendrá a observar las huellas de los animales.'],
 ['🎨','Nora','termina','un mural','pinceles, pinturas y papel','colegio','colejio','En el centro del dibujo aparece un dragón enorme. Cada niño ha pintado una escama de un color diferente y ha firmado debajo.'],
 ['📚','Pablo','ordena','las estanterías','cuentos, revistas y cómics','barrio','bario','Los lectores han elegido su cuento favorito. Mañana lo leerán en voz alta para que los más pequeños conozcan a los personajes.'],
 ['🎭','Sofía','ensaya','una obra','máscaras, telas y sombreros','teatro','teatroo','La función empieza a las cinco de la tarde. Las familias ya esperan en la puerta con las entradas en la mano.'],
 ['🏰','Lucas','dibuja','un plano','reglas, lápices y gomas','castillo','castiyo','La torre más alta tiene tres ventanas. Desde allí se ven las casas del pueblo y los campos que rodean la muralla.']
];
const rules=['El nombre de una persona empieza por mayúscula.','Si actúa una sola persona, el verbo va en singular.','Separa con comas los elementos de una lista.','Hay que respetar la ortografía de este lugar.','Al terminar el texto se pone un punto.'];
function texts(grade){
 return stories.map(([picture,name,v,obj,list,where,bad,end],i)=>{
   const a='['+name.toLowerCase()+'|'+name+'] '+(grade===1?v:'['+v+'n|'+v+']')+' '+obj+'.';
   const b=' El grupo necesita '+(grade===2?list:list.replace(/^(\S+),/,'[$1|$1,]'))+'.';
   const c=' Hoy hay una actividad especial en el ['+bad+'|'+where+']. Todos los compañeros quieren participar. Antes de empezar, se reúnen en círculo para repartir las tareas y formar equipos.';
   const d=' '+end.replace(/(\S+)\.$/,'[$1|$1.]');
   return {id:'t'+i,area:4,grade,topic:'Texto '+(i+1),line:[a,b,c,d].slice(0,grade).join(''),picture,rules};
 });
}
const sessions={},pending={},totals={};
const pattern=/\[([^|]+)\|([^\]]+)\]/;
start(tabs,({grade,tab,page,refresh})=>{
 const misses=pending[grade]??=new Map();
 const stats=totals[grade]??=phases.map(()=>[0,0]);
 const pool=tab===5?[...misses.values()]:tab===4?texts(grade):window.CasosLengua.filter(x=>x.grade===grade&&x.area===tab);
 const key=grade+'-'+tab;
 const s=sessions[key]??={topics:new Set(),deck:[],round:null,allow:true};
 const topics=[...new Set(pool.map(x=>tab===5?tabs[x.area]:x.topic))];
 const allowed=pool.filter(x=>!s.topics.size||s.topics.has(tab===5?tabs[x.area]:x.topic));
 const menu=add(page,'details','','noprint');
 add(menu,'summary',allowed.length+(tab===5?' pendientes · Filtrar repaso':' casos · Configurar'));
 const filters=add(menu,'div','','row');
 function check(label,on,fn){
   const l=add(filters,'label'),el=add(l,'input');el.type='checkbox';el.checked=on;l.append(label);
   el.onchange=()=>{fn(el.checked);s.deck=[];s.round=null;refresh();page.querySelector('details').open=true};
 }
 if(topics.length>1||s.topics.size)for(const t of new Set([...topics,...s.topics])){
   check(t,s.topics.has(t),on=>on?s.topics.add(t):s.topics.delete(t));
 }
 if(tab<4)check('Incluir frases correctas',s.allow,on=>s.allow=on);
 add(menu,'p','Sin selección se incluyen todos los tipos.');
 if(!s.round){
   if(!allowed.length){add(page,'p',pool.length?'Quita el filtro para ver otros casos.':'No tienes casos pendientes en este curso.');return}
   s.deck=s.deck.filter(x=>allowed.some(y=>y.id===x.id));
   if(!s.deck.length)s.deck=shuffle(allowed);
   const item=s.deck.pop(),valid=tab<4&&s.allow&&Math.random()<.2;
   let n=0;
   const words=item.line.match(/(?:\[[^\]]+\]|[^\s\[])+/g).map(token=>{
     const right=token.replace(pattern,'$2'),raw=token.replace(pattern,'$1');
     return {raw,right,why:raw!==right?(item.why||item.rules[n++]):null};
   });
   s.round={item,valid,words,phase:0,done:false,error:false,message:'',hint:false};
 }
 const r=s.round,{item,words,phase,valid}=r;
 const left=words.filter(w=>w.why&&!w.fixed);
 const mode='Detectives · '+grade+'º · '+tabs[tab]+' · '+phases[phase];
 const display=w=>valid||w.fixed?w.right:w.raw;
 const sentence=words.map(display).join(' ');
 if(!r.done){
   Aula.activate(mode);
   if(!r.started){Aula.begin(mode,phases[phase]+' · '+item.topic+' · '+sentence,grade+'.º');r.started=true}
 }
 function finish(){
   r.done=true;
   if(!r.error)misses.delete(item.id);
   else misses.set(item.id,item);
   r.message=r.error?'Caso cerrado. Vuelve a practicarlo en Repaso.':'¡Caso resuelto!';
 }
 function answer(ok,text,w){
   if(r.done)return;
   Aula.attempt(mode,ok,text);stats[phase][1]++;
   if(!ok){r.error=true;misses.set(item.id,item);r.message=['Lee otra vez. También puede estar bien.','Lee la frase con esa opción. Prueba otra vez.','Busca la explicación de este cambio.'][phase];refresh();return}
   stats[phase][0]++;r.started=false;r.hint=false;r.message='';
   if(phase===0){
     if(valid)finish();
     else{r.target=w;r.phase=1;r.choices=shuffle([w.raw,w.right])}
   }else if(phase===1){
     r.phase=2;
     const others=['Los nombres de persona llevan mayúscula.','El verbo debe concordar con el sujeto.','Las preguntas se abren y se cierran con signos.','Separa con comas los elementos de una lista.','Delante de p y b se escribe m.','Hay que elegir la palabra que encaja con la imagen.'];
     const choices=others.filter((_,i)=>[1,0,3,3,1,2][i]!==item.area&&item.area!==4);
     r.choices=shuffle([r.target.why,...shuffle(item.area===4?rules.filter(x=>x!==r.target.why):choices).slice(0,2)]);
   }else{
     r.target.fixed=true;r.phase=0;
     if(left.length===1)finish();
   }
   refresh();
 }
 add(page,'p',r.done?'Fin del caso':phases.map((x,i)=>i===phase?'▸ '+x:x).join(' · '),'info');
 if(item.picture)add(page,'div',item.picture,'picture');
 if(!r.done)add(page,'strong',[item.area===4?'Toca un error. Quedan '+left.length+'.':'Toca la palabra que debes revisar o indica si está bien.','¿Cómo debe quedar esta parte?','¿Por qué has hecho este cambio?'][phase]);
 const line=add(page,'div','','line box');
 for(const w of words){
   const b=btn(line,display(w),()=>answer(Boolean(!valid&&w.why&&!w.fixed),display(w),w),'word'+(w.fixed?' fixed':''));
   line.append(' ');
   b.disabled=r.done||phase!==0||!!w.fixed;
   if(phase&&w===r.target)b.setAttribute('aria-pressed','true');
 }
 const row=add(page,'div','','row noprint');
 if(!r.done){
   if(!phase&&item.area!==4)btn(row,'Está bien',()=>answer(valid,'Está bien'));
   if(phase===2)add(row,'strong',r.target.raw+' → '+r.target.right);
   if(phase)for(const opt of r.choices)btn(row,opt,()=>answer(opt===(phase===1?r.target.right:r.target.why),opt));
 }
 add(page,'p',r.message,r.done?'ok':'warn').setAttribute('role','status');
 const tools=add(page,'div','','row noprint');
 if(r.done)btn(tools,'Siguiente →',()=>{s.round=null;refresh()},'primary');
 btn(tools,'Escuchar',()=>speak(sentence));
 if(!r.done){
   btn(tools,'Pista',()=>{if(!r.hint)Aula.hint(mode);r.hint=true;refresh()});
   btn(tools,'Ver solución',()=>{Aula.reveal(mode);r.error=true;left.forEach(w=>w.fixed=true);finish();refresh()});
   if(r.hint){
     const clue=['Comprueba si las palabras se refieren a uno o a varios, en masculino o en femenino.','Lee despacio y revisa cómo se escribe cada palabra.','Mira la imagen. ¿Qué palabra no encaja en esta situación?','Mira los signos del principio, del interior y del final.','Revisa el nombre, el verbo, la lista y los signos.'][item.area];
     add(page,'p',phase===1?r.target.why:phase===2?'Fíjate en qué ha cambiado y busca su regla.':clue,'box');
   }
 }else if(!valid)for(const w of words.filter(w=>w.fixed))add(page,'p',w.raw+' → '+w.right+' · '+w.why);
 add(page,'p',phases.map((x,i)=>x+' '+stats[i].join('/')).join(' · ')+' · Repaso '+misses.size,'info noprint');
});
})();
