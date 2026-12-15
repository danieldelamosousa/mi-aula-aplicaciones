(()=>{
 const {el,btn,select,input,mix,listen,printText,frame,flow,move,read,save,init,tracked}=Cuaderno;
 const {subjects,actions,places,times,goals}=Oraciones;
 const root=el(document.querySelector('.direct-studio'),'div','','notebook');
 const tabs=['Historias ilustradas','Construye un párrafo','Fábrica de historias','Ordena y conecta'];
 const structures=[['Inicio','Final'],['Inicio','Después','Final'],['Inicio','Problema','Solución'],['Presentación','Conflicto','Desarrollo','Desenlace']];
 const themes=['Animales','Escuela','Familia','Deportes','Viajes','Naturaleza','Fantasía','Profesiones','Vida diaria'];
 const vocab=['🐾 cachorro, huellas, refugio','🎒 aula, recreo, biblioteca','🏠 prima, abuelo, hermana','⚽ equipo, entrenar, meta','🚂 estación, mapa, maleta','🌳 bosque, río, sembrar','✨ hechizo, vuelo, tesoro','🩺 médica, pintor, cocinera','🛒 mercado, desayuno, paseo'];
 const links=['Primero,','Después,','Sin embargo,','Por eso,','Además,','Al final,'];
 let mode=0,grade=2,help=2,story=0,theme=0,doc,undo=[],redo=[],key,box,editor,notice;
 function store(){notice.textContent=save(key,doc)?'Borrador guardado en esta pestaña.':'No se pudo guardar en esta pestaña.';}
 function snapshot(){undo.push(JSON.stringify(doc));if(undo.length>60)undo.shift();redo=[];}
 function edit(fn){snapshot();fn();store();render();}
 function restore(from,to){if(!from.length)return;to.push(JSON.stringify(doc));doc=JSON.parse(from.pop());store();render();}
 function load(){
  key=[mode,grade,mode===0||mode===3?story:''].join('-');
  undo=[];redo=[];
  const ids=[[0,1,4],[0,1,4,5],[0,1,2,4],[0,1,2,3,4,5]][grade];
  const shuffled=mix(ids);
  if(shuffled.every((n,i)=>n===ids[i]))shuffled.reverse();
  doc=read(key,{ids,order:shuffled,rows:[],picks:[0,0,0,0,0,0,0],locked:[],cards:[0,1,2,3],at:0,conn:{},pieces:[],draft:''});
  render();
 }
 function render(){
  root.replaceChildren();
  select(root,'Curso',['1.º','2.º','3.º','4.º'],grade,i=>{grade=i;help=i;load();});
  tabs.forEach((v,i)=>btn(root,v,()=>{mode=i;load();},mode===i));
  box=el(root,'section','','sheet');el(box,'h2',tabs[mode]);
  if(mode===0||mode===3)select(box,'Historia',Escenas.map((s,i)=>(i+1)+' · '+s.name+' · '+s.place),story,i=>{story=i;load();});
  notice=el(root,'small','Cada actividad guarda su borrador en esta pestaña.','notice');
  editor=el(root,'section','','sheet');
  if(mode===1)expand();else if(mode===2)factory();else sequence(Escenas[story]);
  compose();
 }
 const parts=()=>structures[grade];
 const stage=i=>Math.round(i*(parts().length-1)/(doc.ids.length-1));
 function append(text,section=0){
  if(text.trim())doc.rows.push({text:text.trim(),section});
 }
 function sequence(s){
  if(!mode)select(box,'Ayuda',['Dibujos y frases','Piezas de palabras','Preguntas y conectores','Escritura libre'],help,i=>{help=i;render();});
  if(!doc.sorted){
   el(box,'p',mode?'Ordena las oraciones para que formen una historia.':'Ordena las viñetas con las flechas o arrástralas. Toca una para escuchar una pista.');
   const area=el(box,'div');
   flow(area,doc.order,k=>mode?s.lines[k]:'',(i,j)=>edit(()=>move(doc.order,i,j)));
   if(!mode)[...area.children].forEach((row,i)=>{
    const k=doc.order[i],b=btn(row.firstChild,'',()=>listen(s.lines[k]));
    frame(b,s,k);
   });
   const msg=el(box,'p','','notice');
   btn(box,'Comprobar orden',()=>{
    const wrong=doc.order.findIndex((k,i)=>k!==doc.ids[i]);
    if(wrong<0)edit(()=>doc.sorted=true);
    else msg.textContent='Revisa la posición '+(wrong+1)+'. '+['Empieza con el plan del personaje.','Busca el problema.','Busca la primera acción.','¿Qué hace a continuación?','Busca la solución.','¿Cómo termina?'][doc.ids[wrong]];
   },true);
   return;
  }
  if(mode){
   el(box,'p','Elige cómo unir cada frase. Después podrás transformarla en el editor.');
   const options=['Para empezar,','Sin embargo,','Primero,','Luego,','Por fin,','Al final,'];
   doc.ids.forEach(k=>{
    const line=s.lines[k].replace(/^Pero /,'');
    select(box,line,['Elige…',...options],doc.conn[k]||0,i=>{doc.conn[k]=i;store();});
   });
   const msg=el(box,'p','','notice');
   btn(box,'Conectar y añadir',()=>{
    const wrong=doc.ids.find(k=>doc.conn[k]!==k+1);
    if(wrong!==undefined){msg.textContent='Revisa «'+s.lines[wrong]+'». Busca un conector de '+['presentación','contraste','primera acción','continuación','solución','cierre'][wrong]+'.';return;}
    edit(()=>doc.ids.forEach((k,i)=>{
     const l=s.lines[k].replace(/^Pero /,'');
     append(options[k]+' '+(k===0?l:l[0].toLowerCase()+l.slice(1)),stage(i));
    }));
   },true);
  }else if(doc.at<doc.ids.length){
   const k=doc.ids[doc.at],target=s.lines[k],pos=stage(doc.at);
   el(box,'strong',parts()[pos]+' · '+(doc.at+1)+' de '+doc.ids.length+' ');
   frame(box,s,k);
   const msg=el(box,'p',help===3?'Escribe una frase para la viñeta.':['¿Quién está aquí y qué quiere?','¿Qué problema aparece?','¿Qué hace primero?','¿Y después?','¿Cómo lo soluciona?','¿Qué ocurre al final?'][k]);
   const accept=value=>edit(()=>{append(value,pos);doc.at++;doc.draft='';doc.pieces=[];});
   if(!help)mix([s,Escenas[(story+1)%30],Escenas[(story+2)%30]]).forEach(x=>btn(box,x.lines[k],()=>{
    if(x===s)accept(target);else msg.textContent='Fíjate en el personaje y lo que tiene a su lado.';
   }));
   else if(help===1){
    const words=target.split(' '),result=doc.pieces.map(i=>words[i]).join(' ');
    el(box,'p',result||'…','story');
    mix(words.map((_,i)=>i)).forEach(i=>btn(box,words[i],()=>edit(()=>doc.pieces.push(i))).disabled=doc.pieces.includes(i));
    btn(box,'Quitar palabra',()=>edit(()=>doc.pieces.pop()));
    btn(box,'Añadir frase',()=>{if(result===target)accept(result);else msg.textContent='Revisa el orden y el punto final.';},true);
   }else{
    const f=input(box,'Mi frase',doc.draft,v=>{doc.draft=v;store();});
    if(help===2)connectors(box,f);
    btn(box,'Añadir frase',()=>{if(f.value.trim())accept(f.value);},true);
   }
  }else el(box,'p','¡Secuencia completa! Revisa las frases y escucha el texto.');
  btn(box,'Volver a ordenar',()=>edit(()=>{doc.sorted=false;doc.order=mix(doc.ids);doc.at=0;doc.pieces=[];}));
 }
 function connectors(parent,field){
  links.forEach(v=>btn(parent,v,()=>{
   field.setRangeText(v+' ',field.selectionStart,field.selectionEnd,'end');field.oninput();field.focus();
  }));
 }
 function expand(){
  const p=doc.picks,[who,icon,adj]=subjects[p[0]],[topic,verb,objects]=actions[p[1]];
  function pick(label,list,i){
   select(box,label,list,p[i],j=>edit(()=>{p[i]=j;if(!i)p[6]=0;if(i===1)p[2]=0;}));
  }
  pick('¿Quién?',subjects.map(x=>x[1]+' '+x[0]),0);
  pick('¿Cómo es?',['',...adj.split(',')],6);
  const plural=/^(Los|Las|Mis) /.test(who);
  const conjugate=v=>v+(plural?'n':'');
  pick('¿Qué hace?',actions.map(x=>x[0]+' · '+conjugate(x[1])),1);
  pick('¿Qué o a quién?',objects.split(','),2);
  pick('¿Dónde?',places,3);pick('¿Cuándo?',times,4);pick('¿Para qué?',goals,5);
  const sentence=[who,adj.split(',')[p[6]-1],conjugate(verb),objects.split(',')[p[2]],places[p[3]],times[p[4]],goals[p[5]]].filter(Boolean).join(' ')+'.';
  el(box,'p',icon+' '+sentence,'story');
  const f=input(box,'¿Qué ocurre después?',doc.draft,v=>{doc.draft=v;store();});
  connectors(box,f);
  btn(box,'Añadir al texto',()=>edit(()=>{append(sentence);append(f.value,1);doc.draft='';}),true);
 }
 function factory(){
  el(box,'p','Fija las ideas que quieras conservar y sortea las demás. Usa las cuatro en tu historia.');
  const props=['📖 un cuento','🪁 una cometa','🪴 una maceta','🥖 una barra de pan','🖌️ un pincel','👟 una zapatilla','⛑️ un casco','🪣 un cubo','🐚 una concha','🎫 un billete','🎤 un micrófono','🥣 un cuenco','🔦 una linterna','🚲 una bicicleta','✏️ un lápiz','📷 una cámara','🥽 unas gafas','⚓ un ancla','🎼 una partitura','🥫 una lata','📦 una caja','🧭 una brújula','📜 un pergamino','💎 una joya','🥄 una cuchara','🎟️ una entrada','✉️ una carta','🏺 un jarrón','🧤 un guante','🥁 un tambor'];
  ['Personaje','Lugar','Problema','Objeto'].forEach((v,i)=>{
   const s=Escenas[doc.cards[i]];
   const row=el(box,'div','','strip');el(row,'strong',v+' · '+[s.icon+' '+s.name,s.site+' '+s.place,s.art[1]+' '+s.problem,props[s.i]][i]);
   btn(row,doc.locked[i]?'🔒 Soltar':'Fijar',()=>edit(()=>doc.locked[i]=!doc.locked[i]),doc.locked[i]);
  });
  btn(box,'🎲 Sortear',()=>edit(()=>doc.cards=doc.cards.map((x,i)=>doc.locked[i]?x:(x+1+Math.floor(Math.random()*29))%30)),true);
 }
 function compose(){
  el(editor,'h2','Mi texto');
  btn(editor,'↶ Deshacer',()=>restore(undo,redo)).disabled=!undo.length;
  btn(editor,'↷ Rehacer',()=>restore(redo,undo)).disabled=!redo.length;
  select(editor,'Vocabulario',themes,theme,i=>{theme=i;render();});
  el(editor,'p',vocab[theme]);
  const all=()=>parts().map((_,i)=>doc.rows.filter(r=>r.section===i).map(r=>r.text).join(' ')).filter(Boolean).join('\n\n');
  const preview=el(editor,'div');
  parts().forEach((part,i)=>{
   el(editor,'h3',part);
   const rows=doc.rows.filter(r=>r.section===i),zone=el(editor,'div');
   flow(zone,rows,(_,j)=>'Frase '+(j+1),(a,b)=>edit(()=>{
    const x=doc.rows.indexOf(rows[a]),y=doc.rows.indexOf(rows[b]);move(doc.rows,x,y);
   }));
   rows.forEach((r,j)=>{
    const wrap=document.createElement('div');
    zone.children[2*j].after(wrap);
    const f=input(wrap,'Editar',r.text,v=>{r.text=v;store();preview.textContent=all();});
    f.onfocus=()=>{snapshot();editor.querySelector('button').disabled=false;editor.querySelectorAll('button')[1].disabled=true;};
    select(wrap,'Mover a',parts(),i,k=>edit(()=>r.section=k));
    btn(wrap,'Duplicar',()=>edit(()=>doc.rows.splice(doc.rows.indexOf(r)+1,0,{...r})));
    btn(wrap,'Eliminar',()=>edit(()=>doc.rows.splice(doc.rows.indexOf(r),1)));
   });
   const f=input(editor,'Nueva frase · '+part,doc['part'+i],v=>{doc['part'+i]=v;store();});
   if(help!==3)connectors(editor,f);
   btn(editor,'+ '+part,()=>{if(f.value.trim())edit(()=>{append(f.value,i);doc['part'+i]='';});});
   btn(editor,'Escuchar párrafo',()=>listen(rows.map(r=>r.text).join(' '))).disabled=!rows.length;
  });
  preview.className='story';preview.textContent=all()||'Aquí aparecerá tu texto.';
  btn(editor,'Escuchar texto',()=>listen(all()));
  btn(editor,'Imprimir',()=>{if(all())printText(all());});
  if(tracked)btn(editor,'Enviar al docente',e=>{
   if(!all().trim())return;
   const name=tabs[mode];Aula.activate(name);Aula.begin(name,'Texto libre',grade+1);Aula.written(name,all());e.currentTarget.disabled=true;
  });
 }
 init(load);
})();
