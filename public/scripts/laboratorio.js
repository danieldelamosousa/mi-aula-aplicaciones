(()=>{
const {add,btn,select,speak,piece,drop,start}=TallerUI;
// La pieza central es la parte que se conserva. Los guiones delimitan los afijos.
const families=`pan 🍞 pan -era -adera -adero -adería -ecillo
flor 🌸 flor -al -ecer -ero -ista -ecilla
gato 🐈 gat -illo -uno -ito -ita -azo
casa 🏠 cas -ita -ona -ero
perro 🐶 perr -ito -ita -azo
mesa 🪑 mes -ita -illa -ota
libro 📚 libr -era -illo -ito -ero -ería
zapato 👞 zapat -era -azo -ito -ero -ería
fruta 🍎 frut -ita -era -ero -ería -al
jardín 🌻 jardin -cito -ero -era -ería
papel 📄 papel -ero -era -ería -ito
sol ☀️ sol -ar -ear -ecito
hacer 🛠️ hacer des- re-
orden 🗂️ orden -ado -ada -ar des- des-ar re-ar
pescado 🐟 pesc -ador -adora -adería -ar
leche 🥛 lech -ero -era -ería -ita
pelo 💇 pel -udo -uca -uquero -ito
coche 🚗 coch -ecito -era -azo -ero
cocina 🍲 cocin -ado -ero -era -ar -ita
pintar 🎨 pint -ar -or -ora -ura -ado
feliz 😊 feliz in- -mente in-mente
igual ⚖️ igual -mente des- -dad des-dad -ar
útil 🧰 útil in- -mente in-mente
legal 📜 legal i-idad i- -mente i-mente -idad
mar 🌊 mar -ino -inero -ina -ítimo
árbol 🌳 arbol -ito -eda -ado -illo
montaña ⛰️ montañ -ero -era -oso -ita
sal 🧂 sal -ero -ado -ina -ar
campo 🌾 camp -esino -esina -estre -ito
queso 🧀 ques -ero -era -ería -ito
reloj ⌚ reloj -ero -era -ería -ito
botella 🍶 botell -ita -ero -ín -ón
nube ☁️ nub -oso -osa -ecita -osidad
camino 🥾 camin -ar -ante -ito -ata -ero
color 🎨 color -ido -ante -ear -ación
posible 💡 posible im- -mente
pelota ⚽ pelot -ita -azo -ero -ón -ear
justo ⚖️ just -icia -amente in-o in-icia in-amente
normal 📐 normal a- -mente a-mente -idad a-idad
rosa 🌹 ros -al -aleda -ita -áceo -ado
seguro 🔒 segur -idad -amente in-o in-idad in-amente
cargar 🔋 cargar des- re- sobre-
montar 🧩 montar des- re-
leer 📖 leer re-
escribir ✍️ escribir re-
visible 👁️ visible in- -mente in-mente
activo 🏃 activ -amente -idad -ar re-ar des-ar in-idad
forma 🔷 form re-a -ar re-ar de-ar trans-ar -ación
limpio 🧼 limpi -ar -eza -ador -adora -amente
cantar 🎵 cant -ante -or -ora -ar -ado`.split('\n').map(line=>{
 const [base,icon,stem,...list]=line.split(' ');
 return {base,icon,stem,forms:['-',...list].map(key=>{
   const [pre,post]=key.split('-');return {pre,post,word:pre+stem+post};
 }).filter(x=>x.word===base||x.pre||x.post)};
});
const pairs=[
 ['hacer','deshacer','🧱🏠','🧱 🧱','Deshacer es desarmar lo hecho.','Deshago la torre para guardar los bloques.'],
 ['ordenar','desordenar','📚','📕 📗 📘','Desordenar es quitar el orden.','El viento desordenó mis papeles.'],
 ['feliz','infeliz','😊','😞','Infeliz significa que no está feliz.','El personaje se siente infeliz.'],
 ['igual','desigual','🔵 🔵','🔵 🟧','Desigual significa diferente.','Estos dos dibujos son desiguales.'],
 ['útil','inútil','✏️','✏️💔','Inútil significa que no sirve para esa tarea.','Un lápiz sin punta es inútil para escribir.'],
 ['leer','releer','📖','📖 ↻','Releer es leer otra vez.','Voy a releer el final del cuento.'],
 ['montar','desmontar','🧩','🧩 ↔ 🧩','Desmontar es separar las piezas.','Vamos a desmontar la tienda de campaña.'],
 ['visible','invisible','👁️','🙈','Invisible significa que no se puede ver.','El aire es invisible.'],
 ['posible','imposible','🚶','🚶🌙','Imposible significa que no se puede hacer.','Es imposible llegar a la Luna caminando desde casa.']
];
const levels=[12,20,35,50],states={};
start(['Combina piezas','Árbol de familias','¿Qué cambia?'],({grade,tab,page,refresh})=>{
 const all=families.slice(0,levels[grade-1]);
 const state=states[grade]??={index:0,pre:'',post:'',guided:true,found:new Set(),pair:0};
 const f=all[state.index];
 add(page,'p','Exploración libre · '+grade+'.º · Sin nota','info');
 if(tab===2){
   const list=pairs.slice(0,[2,4,6,9][grade-1]);
   const [base,word,a,b,meaning,example]=list[state.pair];
   add(page,'h2','¿Qué cambia al añadir una pieza?');
   const row=add(page,'div','','grid');
   for(const [text,art] of [[base,a],[word,b]]){
     const card=add(row,'div','','box');
     add(card,'div',art,'picture');
     const label=add(card,'div','','picture');
     if(text!==base)add(label,'strong',text.slice(0,-base.length),'chip subject');
     add(label,'span',base);
   }
   const explanation=add(page,'details');
   add(explanation,'summary','Descubre el significado');
   add(explanation,'p',meaning);add(explanation,'p',example);
   btn(explanation,'Escuchar',()=>speak(meaning+' '+example));
   btn(page,'Otra pareja →',()=>{state.pair=(state.pair+1)%list.length;refresh()},'primary');
   return;
 }
 const bar=add(page,'div','','row');
 select(bar,'Familia',all.map(x=>x.icon+' '+x.base),state.index,i=>{state.index=i;state.pre=state.post='';refresh()});
 if(tab===1){
   add(page,'h2','Haz crecer la familia');
   add(page,'p','Toca las ramas para descubrir las palabras. Explica qué tienen en común.');
   const trunk=add(page,'div',f.icon+' '+f.base,'result picture');
   const branches=add(page,'div','','grid branches');
   for(const form of f.forms.filter(x=>x.word!==f.base)){
     const found=state.found.has(form.word);
     const card=add(branches,'div','','box');
     btn(card,found?'🌿 '+form.word:'🌱 '+[form.pre,f.stem,form.post].filter(Boolean).join(' + '),()=>{
       state.found.add(form.word);refresh();speak(form.word);
     });
     if(found)add(card,'p',[form.pre,f.stem,form.post].filter(Boolean).join(' + '));
   }
   const known=f.forms.filter(x=>state.found.has(x.word)&&x.word!==f.base);
   add(trunk,'div',known.length+' ramas descubiertas','info').style.fontSize='16px';
   return;
 }
 btn(bar,state.guided?'Guía activada':'Exploración libre',()=>{state.guided=!state.guided;state.pre=state.post='';refresh()}).setAttribute('aria-pressed',String(state.guided));
 add(page,'p',state.guided?'Elige las piezas de esta familia. Puedes cambiar o quitar una pieza.':'Prueba cualquier combinación del banco. Algunas no forman palabras.');
 const board=add(page,'div','','result row');
 const options=add(page,'div','','grid');
 const match=f.forms.find(x=>x.pre===state.pre&&x.post===state.post);
 function pick(key,value){
   state[key]=value;
   if(state.guided&&!f.forms.some(x=>x.pre===state.pre&&x.post===state.post))state[key==='pre'?'post':'pre']='';
   refresh();
 }
 for(const [key,title,style] of [['pre','Prefijo','subject'],['stem','Parte común','base'],['post','Sufijo','predicate']]){
   const container=add(board,'span',key==='stem'?f.stem:state[key]||'⋯','chip '+style);
   if(key==='stem')continue;
   const box=add(options,'div','','box');
   add(box,'strong',title);
   const row=add(box,'div','','row');
   const values=[...new Set((state.guided?[f]:all).flatMap(x=>x.forms.map(y=>y[key])).filter(Boolean))];
   for(const v of values){
     const text=key==='pre'?v+'-':'-'+v;
     piece(row,text,()=>pick(key,v),style).setAttribute('aria-pressed',String(state[key]===v));
   }
   if(!values.length)add(row,'span','Sin piezas de este tipo','info');
   if(state[key])btn(row,'Quitar',()=>pick(key,''));
   drop(container,text=>{const v=text.replace('-','');if(values.includes(v))pick(key,v)});
 }
 if(match){
   if(match.word!==f.base)state.found.add(match.word);
   const card=add(page,'div','','box ok');
   add(card,'strong',match.word+' · '+(match.word===f.base?'Palabra de partida':'Familia de '+f.base));
   const example=pairs.find(x=>x[1]===match.word);
   add(card,'p',example?example.slice(4).join(' '):'¿Qué significa? Úsala en una oración.');
   btn(card,'Escuchar',()=>speak(match.word));
 }else add(page,'p',state.pre||state.post?'Esta combinación no figura en el banco. Consulta su significado o prueba otra pieza.':'Añade una pieza a «'+f.stem+'» para construir una palabra.','box');
 btn(page,'Quitar afijos',()=>{state.pre=state.post='';refresh()});
});
})();
