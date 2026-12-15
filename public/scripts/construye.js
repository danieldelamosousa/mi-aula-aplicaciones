(()=>{
const {add,btn,select,speak,start,piece,drop}=TallerUI;
const {subjects,actions,places,times,goals}=Oraciones;
const scenes=[
 ['parque','🌳','👧','🦋','🌷','La niña observa una mariposa en el parque.'],
 ['playa','🌴','👦','🏰','🐚','El niño construye un castillo de arena.'],
 ['bosque','🌲','🐿️','🌰','🍄','Una ardilla busca una castaña.'],
 ['huerto','🌳','🧑‍🌾','🥕','🥬','El jardinero recoge las zanahorias.'],
 ['campo','🌳','🐶','⚽','🌼','El perro corre detrás del balón.'],
 ['montaña','🌲','🥾','⛺','🎒','Hay una tienda de campaña junto a una mochila.']
];
const links=[
 ['Está lloviendo','me pongo el impermeable','por eso'],
 ['Quiero salir','hace mucho frío','pero'],
 ['Me abrigo','tengo frío','porque'],
 ['Leo un cuento','mi hermana dibuja','mientras'],
 ['Mi abuelo cocina','yo pongo la mesa','y'],
 ['Salimos a pasear','llovía un poco','aunque'],
 ['Primero lavamos las manzanas','las cortamos','después']
];
const memory={};
start(['Construye','Expande','Describe la imagen','Une dos ideas','Escribe'],({grade,tab,page,refresh})=>{
 const s=memory[grade]??={who:0,adj:'',verb:0,obj:0,where:0,when:0,why:0,step:0,pic:0,link:0,words:{},copy:false};
 add(page,'p','Creación libre · '+grade+'.º · Sin nota','info');
 const [who,emoji,adjs]=subjects[s.who];
 const [topic,verb,objects]=actions[s.verb];
 const subject=[who,s.adj].filter(Boolean).join(' ');
 const pred=[verb+(/^(Los|Las|Mis) /.test(who)?'n':''),objects.split(',')[s.obj],tab!==1||s.step>=1?places[s.where]:'',tab!==1||s.step>=2?times[s.when]:'',tab!==1||s.step>=3?goals[s.why]:''].filter(Boolean).join(' ')+'.';
 const sentence=subject+' '+pred;
 function write(key,placeholder){
   const label=add(page,'label',placeholder);
   const area=add(label,'textarea');area.value=s.words[key]||'';
   area.oninput=()=>{s.words[key]=area.value};
   btn(page,'Escuchar mi texto',()=>speak(area.value));
   add(page,'p','Revisa la mayúscula inicial, la concordancia y el punto final.','info');
 }
 if(tab===4){
   btn(page,s.copy?'Mostrar oración':'Ocultar oración',()=>{s.copy=!s.copy;refresh()});
   if(!s.copy)add(page,'div',sentence,'result');
   write('free','Escribe de memoria o inventa otra oración.');
   const d=add(page,'details');add(d,'summary','Comparar con mi modelo');add(d,'p',sentence);return;
 }
 if(tab===3){
   const [first,second,link]=links[s.link];
   add(page,'h2','Une las ideas. Prueba distintos conectores.');
   const row=add(page,'div','','row');
   const choices=add(page,'div','','row noprint');
   const result=add(page,'p','','result');
   add(row,'span',first,'chip subject');
   const slot=add(row,'strong','¿?','chip base');
   add(row,'span',second+'.','chip predicate');
   function join(word){
     if(!links.some(x=>x[2]===word))return;
     slot.textContent=word;
     const text=first+(['pero','aunque'].includes(word)?',':['por eso','después'].includes(word)?'.':'')+' '+(word==='por eso'?'Por eso':word==='después'?'Después':word)+(word==='por eso'||word==='después'?',':'')+' '+second+'.';
     result.textContent=text;
   }
   for(const [,,word] of links)piece(choices,word,()=>join(word));
   drop(slot,join);
   const example=add(page,'details');add(example,'summary','Ver una posibilidad');
   add(example,'p','Prueba con «'+link+'». ¿Qué relación hay entre las dos ideas?');
   btn(page,'Otras ideas',()=>{s.link=(s.link+1)%links.length;refresh()},'primary');return;
 }
 if(tab===2){
   const [place,tree,actor,object,extra,model]=scenes[s.pic];
   add(page,'h2',['¿Quién aparece y qué hace?','Escribe quién, qué hace y dónde.','Añade una cualidad y un lugar.','Escribe varias oraciones y enlázalas.'][grade-1]);
   const pic=add(page,'div','','landscape');
   pic.setAttribute('role','img');pic.setAttribute('aria-label','Escena en '+place+' · '+[actor,object,extra].join(' '));
   pic.innerHTML=`<svg viewBox="0 0 600 245" width="100%" aria-hidden="true">
     <rect width="600" height="245" fill="#c6ebff"/><circle cx="488" cy="50" r="32" fill="#ffca4a"/>
     <path fill="#fff" d="M75 64a24 24 0 0 1 36-26 35 35 0 0 1 65 7q24-2 23 19Z"/>
     <path fill="#90b5ca" d="M0 164 152 61 227 144 343 46 505 181Z"/>
     <path fill="${place==='playa'?'#43b4db':'#85c68c'}" d="M0 135Q120 97 275 144T600 122V245H0Z"/>
     <path fill="${place==='playa'?'#f4d18c':'#b9de80'}" d="M0 170Q260 115 600 176V245H0Z"/>
     <text x="20" y="185" font-size="136">${tree}</text><text x="185" y="199" font-size="98">${actor}</text>
     <text x="345" y="${s.pic===0?122:204}" font-size="70">${object}</text><text x="486" y="220" font-size="64">${extra}</text></svg>`;
   const details=add(page,'details');add(details,'summary','Palabras de apoyo');
   add(details,'p',model.replace('.','').split(' ').reverse().join(' · '));
   write('pic'+s.pic,'Mi descripción');
   const d=add(page,'details');add(d,'summary','Ver y escuchar un ejemplo');add(d,'p',model);btn(d,'Escuchar',()=>speak(model));
   btn(page,'Otra escena →',()=>{s.pic=(s.pic+1)%scenes.length;refresh()},'primary');return;
 }
 const bar=add(page,'div','','row');
 const result=add(page,'div','','result');result.setAttribute('aria-live','polite');
 add(result,'span',emoji+' '+subject,'chip subject');result.append(' ');add(result,'span',pred,'chip predicate');
 add(page,'p','Azul · sujeto   /   Rojo · predicado','info');
 const tools=add(page,'div','','row');
 btn(tools,'Escuchar',()=>speak(sentence));
 btn(tools,'Reiniciar oración',()=>{Object.assign(s,{who:0,adj:'',verb:0,obj:0,where:0,when:0,why:0,step:0});refresh()});
 const questions=[
 ['¿Quién?',subjects.map(([x,icon])=>icon+' '+x),s.who,i=>{s.who=i;s.adj=''}],
 ['¿Qué hace?',actions.map(x=>x[1]),s.verb,i=>{s.verb=i;s.obj=0}],
 ['¿Qué o a quién?',objects.split(','),s.obj,i=>s.obj=i],
 ['¿Cómo es?', ['Sin añadir',...adjs.split(',')],s.adj?adjs.split(',').indexOf(s.adj)+1:0,i=>s.adj=adjs.split(',')[i-1]||''],
 ['¿Dónde?',places,s.where,i=>s.where=i],
 ['¿Cuándo?',times,s.when,i=>s.when=i],
 ['¿Para qué?',goals,s.why,i=>s.why=i]
 ].slice(0,grade+3);
 if(tab===1){
   questions.splice(0,3);
   add(bar,'strong','Paso '+(s.step+1)+' de '+questions.length);
   if(s.step)btn(tools,'Anterior',()=>{s.step--;refresh()});
   if(s.step<questions.length-1)btn(tools,'Siguiente →',()=>{s.step++;refresh()},'primary');
   const [label,choices,index,change]=questions[s.step];
   add(page,'h2',label);
   const row=add(page,'div','','row');
   choices.forEach((v,i)=>btn(row,v||'Sin añadir',()=>{change(i);refresh()}).setAttribute('aria-pressed',String(i===index)));
 }else{
   const themes=[...new Set(actions.map(x=>x[0]))];
   select(bar,'Tema',themes,themes.indexOf(topic),i=>{s.verb=actions.findIndex(x=>x[0]===themes[i]);s.obj=0;refresh()});
   const grid=add(page,'div','','grid'); const picks=new Map();drop(result,text=>picks.get(text)?.());
   questions.forEach(([label,choices,index,change],j)=>{
     const panel=add(grid,'div','','box');
     add(panel,'strong',label);
     const row=add(panel,'div','','row');
     const use=i=>{change(i);refresh()};
     const options=choices.map((v,i)=>[v||'Sin añadir',i]).filter(([,i])=>j!==1||actions[i][0]===topic);
     const box=options.length>6?add(row,'details'):row;
     if(box!==row)add(box,'summary',choices[index]||'Elegir');
     for(const [v,i] of options)piece(box,v,()=>use(i)).setAttribute('aria-pressed',String(index===i));
     for(const [v,i] of options)if(v!=='Sin añadir')picks.set(v,()=>use(i));
   });
 }
});
})();
