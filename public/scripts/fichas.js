(()=>{
'use strict';
const {esc,opt,printView}=PanelAula;
const levels=['','Apoyo','3.º','4.º','Ampliación'];
const stamp=l=>'ABCD'[l-1];
function calendar({year,month}){
  const skip=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;
  const days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
  return '<div class="ap-calendar">'+Array.from('LMXJVSD',x=>'<b>'+x+'</b>').join('')+'<i></i>'.repeat(skip)+Array.from({length:days},(_,i)=>'<span>'+(i+1)+'</span>').join('')+'</div>';
}
function visualFor(item,topic){
  if(item.material?.parts)return item.material.parts.map(n=>'<span class="ap-rods">'+'<i></i>'.repeat(n)+'</span>').join(' ');
  if(topic==='Perímetro')return '<div class="ap-square"></div>'+esc(item.visual.slice(1));
  if(['Tablas','Producto','Grupos iguales','Sumas repetidas'].includes(topic)){
    const nums=item.q.match(/\d+/g).map(Number);
    const groups=topic==='Sumas repetidas'?nums.length:topic==='Grupos iguales'?nums[0]:nums[1];
    const size=topic==='Grupos iguales'?nums[1]:nums[0];
    return ('<span class="ap-dots">'+'●'.repeat(size)+'</span> ').repeat(groups);
  }
  if(['Decenas','Unidades'].includes(topic)){
    const digits=item.q.match(/\d+/)[0].split('');
    return digits.map((x,i)=>'<span class="ap-digit"><b>'+['U','D','C','UM','DM','CM'][digits.length-i-1]+'</b>'+x+'</span>').join('');
  }
  if(topic==='Mitad'||topic==='Cuarta parte')return '<span class="ap-rods">'+'<i></i>'.repeat(topic==='Mitad'?2:4)+'</span>';
  if(topic==='Pasos del robot')return esc(item.visual);
  return '';
}
function makeOne(app,topic,level,i,seed){
  if(Retos.lifeTopics[app]){
    const s=Retos.life(app,topic,level,i,seed,i%2===1),step=s.steps[0];
    const q=s.title+' · '+step.q+(step.unit?' ('+step.unit+')':'');
    const chart='<div class="ap-facts">'+s.rows.map(([k,v])=>`<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('')+'</div>';
    return {q,context:chart+(s.note?'<p>'+esc(s.note)+'</p>':'')+(topic==='Fechas y calendario'?calendar(s.calendar):''),hint:step.h,correct:String(step.a),options:step.options||[]};
  }
  // Recorre las parejas en distinto orden para variar ambos factores en fichas cortas.
  let product;
  if(['Tablas','Grupos iguales','Sumas repetidas','Producto'].includes(topic)){
    const width=Math.min(10,level*3),height=level===1?4:9;
    const index=(seed+i*17)%(width*height);
    product=[1+index%width,2+Math.floor(index/width)];
  }
  const t=Retos.make({app,topic,level,product,choices:level===1?2:level===2?3:4},i,seed);
  if(topic==='Leer pictogramas'){
    t.q=t.q.replace('🍎','●');t.context='<p>'+esc(t.visual.replaceAll('🍎','●'))+'</p>';
  }
  if(topic==='Tildes'){
    t.q='Escribe correctamente la palabra «'+t.correct.normalize('NFD').replace(/\u0301/g,'')+'».';
    t.hint='Pronuncia la palabra y comprueba la regla de acentuación.';
  }
  if(topic==='Mayúsculas')t.q='Corrige este nombre de persona. '+t.correct.toLowerCase();
  if(topic.startsWith('Palabras con ')){
    t.q='Escribe la palabra que dicta tu docente ('+topic.toLowerCase()+').';
    t.options=[];t.hint='Revisa la primera letra y la terminación.';
  }
  if(topic.startsWith('Conectores'))t.q='Completa con un conector de '+(topic.endsWith('orden')?'orden':'causa')+'. '+t.q;
  if(topic==='Sustantivos')t.hint='¿Quién se mueve?';
  if(topic==='Sucesos de azar'&&t.q.includes('ruleta'))t.q='Una ruleta tiene cuatro partes rojas y cuatro azules del mismo tamaño. Sacar rojo o sacar azul es…';
  if(app==='detectives-error')t.q=t.q.replace('Elige el resultado','Escribe el resultado');
  t.art=visualFor(t,topic);
  return t;
}
function generate(app,topics,level,count,seed){
  const rows=[],seen=new Set();
  for(let i=0;i<100&&rows.length<count;i++){
    for(let j=0;j<topics.length&&rows.length<count;j++){
      const topic=topics[j],n=seed+j*97;
      const item=makeOne(app,topic,level,i,n);
      const key=[item.q,item.context,item.audio].join('|');
      if(seen.has(key))continue;
      seen.add(key);rows.push({...item,topic});
    }
  }
  return rows;
}
function rules(kind,count){
  if(kind==='blank')return `<div style="height:${count*10}mm"></div>`;
  return Array.from({length:count},()=>`<div class="ap-line ${kind}">${kind==='lamela'?'<i></i>':''}</div>`).join('');
}
function renderSheet(o,level,rows){
  const story=o.app==='lectura'?Lecturas.find(x=>x.title===o.topics[0]):null;
  const text=story?`<section class="ap-reading"><h2>${esc(story.title)}</h2>${(level===1?story.short:story.full).map(p=>'<p>'+esc(p)+'</p>').join('')}</section>`:'';
  const tasks=rows.map((t,i)=>{
    const help=o.aids==='yes'||(o.aids==='auto'&&level===1);
    const choices=t.options?.length&&(!/^\d+$/.test(t.correct)||level===1)&&o.app!=='dictados';
    const opts=choices?'<div class="ap-options">'+t.options.map(v=>'<span>□ '+esc(v)+'</span>').join('')+'</div>':'';
    return `<article class="ap-task"><h3><span>${i+1}</span> ${esc(t.q)}</h3>
      ${t.context||''}${help&&t.art?'<div class="ap-art">'+t.art+'</div>':''}${opts}
      ${help&&t.hint?'<p class="ap-hint"><b>Pista</b> · '+esc(t.hint)+'</p>':''}
      ${level===4?'<p>Explica cómo lo has pensado.</p>':''}
      ${rules(o.paper,o.lines+(level===4?1:0))}</article>`;
  }).join('');
  const header=`<header><div><small>${esc(o.area.toUpperCase())} · ${esc(o.course)} · ${stamp(level)}</small><h1>${esc(o.title)}</h1></div><b>${esc(o.ref)}</b></header>`;
  const sheet=`<section class="ap-sheet ${o.color?'ap-color':''}">${header}<div class="ap-name">Nombre <i></i> Fecha <i></i></div>${text}${tasks}</section>`;
  const key=`<section class="ap-sheet ap-key">${header}<h2>Solucionario · ${levels[level]}</h2>
    ${o.app==='dictados'?'<p>Dicta las palabras de esta lista en orden, sin enseñar la página.</p>':''}
    ${o.codes?'<p><b>Criterios para revisar</b> · '+esc(o.codes)+'</p>':''}
    ${rows.map((t,i)=>`<article><b>${i+1}. ${esc(t.correct)}</b> · ${esc(t.topic)}${t.material?.proof?' · '+esc(t.material.proof):''}</article>`).join('')}</section>`;
  return {sheet,key};
}
window.PanelAula.generate=generate;
window.openSheets=(state,preset)=>{
  const host=document.getElementById('tab-fichas');
  if(!preset&&host.firstChild)return;
  const root=document.createElement('section');root.className='ap-tools';
  host.replaceChildren(root);
  const apps=state.apps.filter(a=>a.builtIn&&Retos.topics[a.id]&&a.id!=='pizarra-aula');
  const area=a=>/lengua/i.test(a.area)?'Lengua':'Matemáticas';
  const $=id=>root.querySelector('#'+id+'30'),value=id=>$(id).value;
  root.innerHTML=`<div class="ap-title"><div><small>MATERIAL IMPRIMIBLE · A4</small><h2>Fichas multinivel</h2></div><button id="refresh30" class="btn">Otros ejercicios</button></div>
    <div class="ap-fields">
    <label>Área<select id="area30"><option>Matemáticas</option><option>Lengua</option></select></label>
    <label>Curso de la ficha<select id="course30"><option>3.º y 4.º</option><option>3.º</option><option>4.º</option></select></label>
    <label>Aplicación<select id="app30"></select></label>
    <label>Título<input id="title30" maxlength="80"></label>
    <label>Ejercicios por versión<input id="count30" type="number" min="1" max="24" value="6"></label></div>
    <div class="ap-pick"><fieldset><legend id="legend30">Contenidos</legend><div class="ap-options ap-topics" id="topics30"></div></fieldset>
    <fieldset><legend>Versiones</legend><div class="ap-options">${levels.slice(1).map((v,i)=>`<label><input type="checkbox" name="version" value="${i+1}" ${i===1?'checked':''}> ${stamp(i+1)} · ${v}</label>`).join('')}</div>
    <button class="btn" id="all30">Las cuatro versiones</button><p>El curso identifica al grupo. Las versiones regulan la dificultad y los apoyos. El alumnado solo ve la letra de la versión.</p></fieldset></div>
    <div class="ap-fields">
    <label>Apoyos visuales y pistas<select id="aids30"><option value="auto">Solo en A</option><option value="yes">En todas</option><option value="no">Sin pistas</option></select></label>
    <label>Pauta<select id="paper30"><option value="lamela">Lamela · 4 mm</option><option value="line">Líneas</option><option value="blank">Espacio libre</option></select></label>
    <label>Espacio por ejercicio<select id="lines30"><option value="2">2 renglones</option><option value="3" selected>3 renglones</option><option value="5">5 renglones</option></select></label>
    <label>Impresión<select id="color30"><option value="mono">Blanco y negro</option><option value="color">Color</option></select></label>
    <label>Criterios sugeridos · editables<input id="codes30" maxlength="120"></label></div>
    <div class="ap-actions"><button class="btn btn-primary" id="print30">Imprimir fichas / PDF</button><button class="btn" id="answers30">Solo soluciones</button><button class="btn" id="both30">Fichas y soluciones</button></div>
    <p id="status30" role="status"></p><div id="preview30" class="ap-preview"></div>`;
  let seed=Math.floor(Math.random()*1e6),pack=[],message='';
  const versions=[...root.querySelectorAll('[name=version]')];
  function appList(id){
    const choices=apps.filter(a=>area(a)===value('area'));
    $('app').innerHTML=choices.map(a=>opt(a.id,a.title)).join('');
    if(choices.some(a=>a.id===id))$('app').value=id;
  }
  function topics(preferred){
    const app=value('app'),list=Retos.topics[app],one=app==='lectura';
    $('title').value=apps.find(a=>a.id===app)?.title||'Ficha de práctica';
    $('codes').value=bookViews.suggestions[app]||'';
    $('legend').textContent=one?'Elige una lectura':'Contenidos';
    const match=list.find(t=>t===preferred||preferred?.endsWith(' · '+t));
    message=preferred&&!match?'El modo de pantalla no tiene una ficha equivalente. Revisa el contenido seleccionado. ':'';
    $('topics').innerHTML=list.map((t,i)=>`<label><input name="topic" type="${one?'radio':'checkbox'}" value="${i}" ${(match?t===match:i===0)?'checked':''}> ${esc(t)}</label>`).join('');
    $('count').max=one?5:24;
    if(one&&+value('count')>5)$('count').value=5;
  }
  function update(){
    const app=value('app'),selected=[...root.querySelectorAll('[name=topic]:checked')].map(b=>Retos.topics[app][+b.value]);
    const count=+value('count'),chosen=versions.filter(v=>v.checked).map(v=>+v.value);
    const error=!selected.length?'Elige algún contenido.':!chosen.length?'Elige al menos una versión.':!$('count').checkValidity()||!count?'Indica entre 1 y '+$('count').max+' ejercicios.':selected.length>count?'Aumenta los ejercicios para incluir todos los contenidos.':'';
    for(const id of ['print','answers','both'])$(id).disabled=!!error;
    $('preview').replaceChildren();pack=[];
    if(error){$('status').textContent=error;return;}
    const o={app,topics:selected,title:value('title').trim()||'Ficha de práctica',course:value('course'),area:value('area'),aids:value('aids'),color:value('color')==='color',paper:value('paper'),lines:+value('lines'),codes:value('codes'),ref:String(seed).padStart(6,'0')};
    const counts=[];
    for(const l of chosen){
      const rows=generate(app,selected,l,count,seed);
      counts.push(stamp(l)+' · '+rows.length);
      pack.push(renderSheet(o,l,rows));
    }
    $('status').textContent=message+counts.join('   /   ')+' ejercicios. Si se agota el banco, se muestran solo los distintos. Los criterios aparecen en el solucionario. Imprime al 100 % para mantener los 4 mm.';
    $('preview').innerHTML=pack.map(p=>p.sheet).join('');
  }
  if(preset){
    $('area').value=area(apps.find(a=>a.id===preset.app));
    const grade=String(preset.course||'').match(/[34]/)?.[0];
    if(grade){$('course').value=grade+'.º';versions.forEach(v=>v.checked=+v.value===+grade-1);}
  }
  appList(preset?.app);topics(preset?.topic);update();
  root.onchange=e=>{
    if(e.target===$('area')){appList();topics();}
    if(e.target===$('app'))topics();
    if(e.target.name==='topic')message='';
    update();
  };
  $('refresh').onclick=()=>{seed=(seed+7919)%1000000;update();};
  $('all').onclick=()=>{versions.forEach(v=>v.checked=true);update();};
  for(const id of ['print','answers','both'])$(id).onclick=()=>{
    update();if(!pack.length)return;
    printView('Fichas · '+value('title'),(id==='answers'?'':pack.map(p=>p.sheet).join(''))+(id==='print'?'':pack.map(p=>p.key).join('')));
  };
};
})();
