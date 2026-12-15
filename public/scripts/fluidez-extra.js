(()=>{
 const {el,btn,select,mix,read,save,init,tracked}=Cuaderno;
 const $=id=>document.getElementById(id),nav=$('modes'),old=nav.nextElementSibling;
 const panel=el(nav.parentNode,'section','','notebook');panel.hidden=true;
 const names=['Lectura cronometrada','Pirámides de lectura','Lectura con pausas','Sílabas complejas'];
 const modes=['Un minuto','Texto completo','Sin límite de tiempo'];
 const types=['Última palabra','Omisión','Sustitución','Adición','Inversión','Repetición','Autocorrección','Silabeo'];
 const sets=`bl blanco bluna El bloque blanco brilla.
br brazo bripa Bruno abre el sobre.
pl pluma pleto La planta tiene flores.
pr premio prufa Prueba el primer premio.
cl clase cloma Clara toca la tecla.
cr crema crupi El cromo tiene una cruz.
gl globo glape Gloria infla un globo.
gr grillo grumoza El grillo canta en grupo.
fl flor flipoza La flauta suena entre flores.
fr fruta frupe La fresa está fría.
tr tren trime El tren pasa tras el árbol.
dr dragón drupo El dragón duerme en la piedra.
inversas isla ulme El árbol alto da sombra.
mixtas mantel sulpa El pan está sobre el mantel.
PLA/PAL plato paldro Pablo da palmas junto al plato.
BRA/BAR brazo barpu El barco mueve su brazo mecánico.
TRA/TAR trapo tarpo Trae la tarta en una bandeja.`.split('\n').map(x=>x.split(' '));
 let mode=-1,index=0,style=0,kind=0,group=0,unit=0,assist=true,hidden=false,timer,ready=false;
 init(()=>{ready=true;if(mode===0)render();});
 const endings=[
  'Entre las páginas aparece un marcapáginas con forma de búho. En el reverso hay una lista de cuentos recomendados por otros lectores.',
  'En el cielo se cruzan dos cometas de colores. La de Leo tiene una cola de lazos que se agita con el viento.',
  'A la mañana siguiente aparece una pequeña flor amarilla. Dentro de unas semanas, en ese mismo lugar, crecerá un tomate rojo.',
  'El olor a pan caliente llega hasta la plaza. Una vecina entra en la tienda y pide dos barras para el desayuno.',
  'Sobre el paisaje verde pinta un árbol, un camino y tres casas. Una de ellas tiene una ventana de color azul.',
  'Al cruzar la meta busca a su equipo entre el público. Sus compañeros levantan una pancarta que han preparado durante el recreo.',
  'Antes del siguiente turno deja una etiqueta en la caja. Así cualquier persona del equipo podrá localizar el material que necesita.',
  'El pollito se refugia bajo un ala de la gallina. Sus hermanos se acercan y picotean los granos esparcidos por el suelo.',
  'Esta vez las torres resisten hasta la hora de comer. Un cangrejo diminuto se instala en el foso que rodea la muralla.',
  'Desde la ventanilla ve pasar campos y pueblos. Cuando el tren llega a su destino, su abuelo ya espera en el andén.',
  'Al bajar el telón busca a su compañero para darle las gracias. Los dos se inclinan ante el público entre grandes sonrisas.',
  'En el centro de la mesa quedan unas hojas verdes. Hugo añade tomate y unas gotas de aceite antes de probarlas.',
  'Fuera de la tienda se oye el canto de un grillo. Inés guarda la linterna en el bolsillo del saco de dormir.',
  'Junto al río hay un carril para bicicletas. Joel lo recorre despacio hasta llegar a la fuente donde espera su familia.',
  'El retrato muestra a una mujer con gafas redondas. Sara sombrea con cuidado el pelo y firma en una esquina del dibujo.',
  'En la imagen se distinguen los océanos y largas franjas de nubes. Desde tan lejos apenas se reconoce la costa del continente.',
  'En el fondo de la piscina descubre un aro amarillo. Ahora puede verlo con claridad a través de los cristales de sus gafas.',
  'Al salir del puerto ve un barco de pesca. Una bandada de gaviotas blancas sigue su recorrido hasta la entrada de la bahía.',
  'Las últimas notas suenan muy suaves. Lola guarda las hojas en una carpeta y escribe el título de la pieza en la portada.',
  'El gato ya no intenta esconderse. Antes de volver a su cesta se frota contra la mano que le ofrece un poco de comida.',
  'En casa prepara un zumo para la merienda. La caja vacía se convierte en una cama para su muñeco de peluche favorito.',
  'La siguiente flecha señala una fuente de piedra. Teo llena allí su botella y descansa unos minutos a la sombra de los árboles.',
  'En lo alto de la torre hay una sala circular. Un libro abierto flota sobre una mesa y pasa las páginas sin ayuda.',
  'Entre las joyas aparece una piedra que cambia de color. Al tocarla con los dedos se escucha el suave ronquido del dragón.',
  'Cuando llega el resto de la clase ya hay un sitio preparado para cada persona. Hoy toca sopa caliente de letras.',
  'La escena más divertida ocurre cuando un perro se lleva el sombrero del protagonista. Toda la sala se llena de risas.',
  'Unos días después recibe una postal con un dibujo del mar. Su amiga ha recibido la carta y le contesta desde la playa.',
  'El ramo combina flores rojas y amarillas. Una cinta verde mantiene unidos los tallos mientras el cliente lo lleva a su casa.',
  'Al llegar al borde de la pista mira hacia atrás. Sobre el hielo quedan las dos líneas curvas que han trazado sus patines.',
  'El grupo decide repetir la última parte de la canción. Esta vez el sonido del tambor acompaña a las guitarras hasta el final.'
 ];
 function passage(s,level){
  const [a,b,c,d,e,f]=s.lines;
  return [a+' '+b+' ¿Qué puede hacer? '+s.name+' piensa un poco. '+c+' '+d+' '+e+' '+f+' ¡Qué bien ha salido todo!',
   endings[s.i],
   ['Después de cenar, '+s.name+' dibuja tres escenas en su cuaderno. En la primera se ve el lugar donde empezó todo. La segunda muestra el problema y la tercera explica cómo terminó la aventura.',
    'Esa misma tarde, '+s.name+' decide escribir una carta para explicar la aventura. Al principio le cuesta encontrar las palabras. Después recuerda los detalles y hace un pequeño dibujo al final de la página.',
    'Cuando vuelve a casa, '+s.name+' cuenta la historia a su familia. Todos quieren saber más. ¿Qué fue lo más difícil? ¿Cómo se le ocurrió la solución? Las preguntas se suceden durante la cena.'][s.i%3],
   ['A la mañana siguiente lleva el cuaderno a clase y propone un juego. Sin enseñar el último dibujo, pide al grupo que invente un final diferente. Hay tantas ideas que deciden reunirlas en un pequeño libro para la biblioteca. ¿Qué final habrías imaginado tú?',
    'Antes de enviarla, lee la carta en voz alta. Descubre que se ha olvidado de explicar lo más importante. Añade dos líneas, cierra el sobre y escribe la dirección con mucho cuidado. Ahora solo queda esperar la respuesta. ¿Qué le contestarán?',
    'De todas las preguntas, hay una que se queda dando vueltas en su cabeza. ¿Qué consejo le daría a alguien que tuviera el mismo problema? Después de pensarlo un rato, decide que lo primero sería mantener la calma y observar con atención.'][s.i%3]
  ].slice(0,level).join(' ');
 }
 window.TextoFluidez=passage;
 function show(active){
  clearInterval(timer);mode=active;panel.hidden=active<0;old.hidden=active>=0;
  $('size').parentNode.hidden=active>=0;
  if(active>=0)render();
 }
 for(const b of nav.children)b.addEventListener('click',()=>show(-1));
 names.forEach((v,i)=>{
  const b=btn(nav,'',()=>show(i));b.dataset.mode=['crono','piramide','pausas','complejas'][i];el(b,'span',String(9+i).padStart(2,'0'));b.append(v);
 });
 $('level').addEventListener('change',()=>{if(mode>=0)render();});
 function render(){
  clearInterval(timer);
  panel.replaceChildren();
  [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===8+mode)));
  const level=+$('level').value,s=Escenas[index],topic=names[mode];
  el(panel,'h2',topic);Aula.activate(topic);
  if(mode===3){
   select(panel,'Grupo',sets.map(x=>x[0]),group,i=>{group=i;render();});
   select(panel,'Practica',['Sílabas','Palabras','Pseudopalabras','Frases'],unit,i=>{unit=i;render();});
   const [g,w,f,...phrase]=sets[group];
   const syl=group<12?Array.from('aeiou',v=>g+v).join(' · '):['al · en · is · or · un','pan · sol · mar · luz · fin','pla · pal · ple · pel','bra · bar · bri · bir','tra · tar · tro · tor'][group-12];
   const line=[syl,w,f,phrase.join(' ')][unit];
   el(panel,'p',line,'story').style.fontSize='2em';
   if(unit===2)el(panel,'p','Es una palabra inventada. Lee cada sonido.');
   Aula.begin(topic,line,level);
   btn(panel,'Siguiente grupo →',()=>{group=(group+1)%sets.length;render();});return;
  }
  select(panel,'Historia',Escenas.map((x,j)=>(j+1)+' · '+x.name),index,i=>{index=i;render();});
  const text=passage(s,level);
  if(!mode)return chrono(s,text,level,topic);
  Aula.begin(topic,text,level);
  if(mode===1){
   select(panel,'Lectura',['Creciente','Inversa','Palabras que desaparecen'],style,i=>{style=i;render();});
   const chunks=[s.name,'quiere',s.goal,'en '+s.place+'.',...s.lines.slice(1,level)];
   let step=0;
   const box=el(panel,'div','','story');
   function line(){
    const n=chunks.length;
    const value=style===2?chunks.map((x,i)=>i>0&&i<=step?'_____':x).join(' '):chunks.slice(0,style?n-step:step+1).join(' ');
    el(box,'div',value);step++;
    if(step===n){next.disabled=true;el(box,'strong',chunks.join(' '));}
   }
   const next=btn(panel,'Otra línea',line);line();
  }else{
   btn(panel,assist?'Ocultar apoyos':'Mostrar apoyos',()=>{assist=!assist;render();});
   if(assist)el(panel,'p','Coma / pausa breve · Punto // pausa larga · Pregunta ↗ · Exclamación ↘');
   const box=el(panel,'p','','story');
   for(const word of ('Al principio, '+text).split(' ')){
    const mark={',':[' /','#fdecc0'],'.':[' //','#d7ecff'],'?':[' ↗','#bcf4de'],'!':[' ↘','#ffd9dc']}[word.at(-1)];
    if(assist&&mark)el(box,'span',word+mark[0]).style.background=mark[1];else box.append(word);
    box.append(' ');
   }
  }
  btn(panel,'Siguiente historia',()=>{index=(index+1)%30;render();});
 }
 function chrono(s,text,level,topic){
  if(!ready){el(panel,'p','Esperando la identificación de la sesión…');return;}
  const words=text.split(/\s+/),key='oral-'+level+'-'+s.i,records=read(key,[]);
  const choice=select(panel,'Duración',modes,kind,i=>{kind=i;render();});
  const clock=el(panel,'strong','','notice');
  const toggle=btn(panel,'',()=>{hidden=!hidden;display();});
  function display(){clock.hidden=hidden||kind===2;toggle.textContent=hidden?'Mostrar reloj':'Ocultar reloj';toggle.hidden=kind===2;}
  display();clock.textContent=words.length+' palabras';
  el(panel,'p','Pulsa Iniciar al empezar a leer. Marca los errores tocando las palabras. Al parar, indica hasta dónde ha leído.');
  let start,seconds,last=-1,marks={},hits=0,answers=0;
  const startBtn=btn(panel,'Iniciar',()=>{
   start=performance.now();startBtn.hidden=true;choice.disabled=true;
   stopBtn.hidden=finishBtn.hidden=tools.hidden=false;
   Aula.begin(topic,text,level);
   timer=setInterval(()=>{
    const elapsed=(performance.now()-start)/1000;
    clock.textContent=(kind?Math.floor(elapsed):Math.max(0,60-Math.floor(elapsed)))+' s';
    if(kind===0&&elapsed>=60)stop(false);
   },150);
  },true);
  const stopBtn=btn(panel,'Parar',()=>stop(false)),finishBtn=btn(panel,'Texto terminado',()=>stop(true));
  const tools=el(panel,'div');
  tools.hidden=stopBtn.hidden=finishBtn.hidden=true;
  const type=select(tools,'Marcar o quitar',types,0,()=>{});
  el(tools,'small','Restan precisión las cuatro primeras incidencias. Repetir, autocorregir y silabear son observaciones.');
  const book=el(panel,'div','','story'),info=el(panel,'p','','notice'),quiz=el(panel,'div');
  const buttons=words.map((w,i)=>{
   const b=btn(book,w,()=>{
    if(!start||saved)return;
    const k=type.selectedIndex;
    if(!k)last=i;
    else if(marks[i]===k)delete marks[i];else marks[i]=k;
    update();
   });
   b.className='word';book.append(' ');return b;
  });
  let saved=false;
  const auto=select(quiz,'Autonomía',['Sin ayuda','Con pista','Con modelo'],0,()=>{});
  const record=btn(panel,'Guardar lectura',()=>{
   const r=update();if(!r||saved)return;
   if($('must').checked&&answers<3){info.textContent='Responde a las tres preguntas antes de guardar.';return;}
   r.date=new Date().toLocaleDateString('es-ES');r.auto=auto.value;r.quiz=hits+'/'+answers;
   records.push(r);saved=true;record.disabled=type.disabled=true;
   quiz.querySelectorAll('button,select').forEach(b=>b.disabled=true);
   const ok=save(key,records.slice(-40));
   Aula.written(topic,s.name+' · Nivel '+level+' · '+summary(r));
   info.textContent=ok?'Lectura guardada en esta pestaña.':'No se pudo guardar en esta pestaña.';
   history();
  },true);
  record.hidden=quiz.hidden=true;
  const hist=el(panel,'div');
  function summary(r){return r.date+' · '+r.total+' palabras · '+r.precision+' % de precisión'+(r.rate==null?'':' · '+r.rate+' correctas/min en '+r.seconds+' s')+' · Comprensión '+(r.quiz==='0/0'?'sin responder':r.quiz)+' · '+r.auto+' · '+r.detail;}
  function history(){
   hist.replaceChildren();
   if(!records.length)return;
   el(hist,'h3','Mis lecturas de este texto · Esta pestaña');
   records.forEach((r,i)=>el(hist,'p',(i+1)+'. '+summary(r)));
   if(records.length>=3)el(hist,'strong','Primera → tercera · Precisión '+records[0].precision+' % → '+records[2].precision+' %');
   btn(hist,'Volver a leer',render);
  }
  history();
  function update(){
   const counts=types.map(()=>0);
   buttons.forEach((b,i)=>{
    b.classList.toggle('last',i===last);b.classList.toggle('marked',!!marks[i]);b.title=types[marks[i]]||'';
    if(marks[i]&&(last<0||i<=last))counts[marks[i]]++;
   });
   const detail=counts.map((n,i)=>n?types[i]+' × '+n:'').filter(Boolean).join(', ')||'Sin incidencias';
   if(last<0){info.textContent='Toca la última palabra leída. '+detail;record.disabled=true;return;}
   const total=last+1,correct=total-counts.slice(1,5).reduce((a,b)=>a+b,0);
   const precision=Math.round(100*correct/total),rate=kind===2?null:Math.round(correct*60/seconds);
   info.textContent=total+' palabras · '+detail+(seconds?' · '+precision+' %'+(rate==null?'':' · '+rate+' correctas/min'):'');
   record.disabled=false;
   return {total,detail,precision,seconds,rate};
  }
  function stop(full){
   clearInterval(timer);seconds=Math.max(1,Math.round((performance.now()-start)/1000));
   if(!kind)seconds=Math.min(60,seconds);
   if(full)last=words.length-1;
   type.selectedIndex=0;stopBtn.hidden=finishBtn.hidden=true;quiz.hidden=record.hidden=false;
   clock.textContent=seconds+' s';update();
   el(quiz,'h3','Comprensión · Tres preguntas');
   for(const [q,k] of [['¿Dónde ocurre?','place'],['¿Qué quería hacer?','goal'],['¿Cuál era el problema?','problem']]){
    const row=el(quiz,'div');el(row,'p',q);
    for(const x of mix([s,Escenas[(s.i+1)%30],Escenas[(s.i+2)%30]]))btn(row,x[k],()=>{
     answers++;if(x===s)hits++;
     row.querySelectorAll('button').forEach(b=>b.disabled=true);
     el(row,'strong',x===s?' ✓':' Revisa el texto · '+s[k]);
    });
   }
  }
 }
})();
