(()=>{
'use strict';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const opt=(k,v)=>`<option value="${esc(k)}">${esc(v)}</option>`;
const dates=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'});
const day=d=>dates.format(new Date(d));
const labels=['Sin evidencias suficientes','Refuerzo','En proceso','Consolidado'];
const advice=['Proponer tres retos breves y observar cómo los resuelve.','Modelar un ejemplo con material y practicar en pequeño grupo.','Repetir con una pista y retirar la ayuda en el siguiente reto.','Proponer un reto de transferencia y pedir que explique su estrategia.'];
function stats(rows,rules){
  const n=rows.filter(t=>!t.written&&(!t.skipped||t.tries||t.reveal)).length;
  const count=fn=>rows.filter(t=>!t.written&&fn(t)).length;
  const first=count(t=>t.first&&!t.teacher);
  const rate=n?first*100/n:null;
  return {n,first,rate,band:n<rules.min?0:rate>=rules.cuts[2]?3:rate>=rules.cuts[1]?2:1,
    retry:count(t=>t.correct&&!t.first&&!t.help&&!t.reveal&&!t.teacher),
    hint:count(t=>t.correct&&t.help&&!t.reveal&&!t.teacher),
    solution:count(t=>t.reveal),teacher:count(t=>t.teacher),skip:count(t=>t.skipped&&!t.correct),
    pending:count(t=>!t.correct&&!t.skipped&&!t.reveal),written:rows.filter(t=>t.written).length};
}
function printView(title,html){
  const w=window.open('','_blank');
  if(!w){alert('Permite abrir una pestaña para imprimir.');return;}
  const d=w.document;d.documentElement.lang='es';d.title=title;
  const css=d.createElement('style');
  const source=[...document.styleSheets].find(sheet=>sheet.href?.endsWith('/aula-panel.css'));
  if(!source){w.close();alert('No se han cargado los estilos de impresión. Actualiza la página.');return;}
  css.textContent=Array.from(source.cssRules,r=>r.cssText).join('\n');
  d.head.append(css);d.body.className='ap-paper';
  const actions=d.createElement('nav');actions.className='ap-hide';
  for(const [text,fn] of [['Imprimir o guardar PDF',()=>w.print()],['Cerrar',()=>w.close()]]){
    const b=d.createElement('button');b.textContent=text;b.onclick=fn;actions.append(b);
  }
  d.body.append(actions);d.body.insertAdjacentHTML('beforeend',html);
}
window.PanelAula={stats};
const format=s=>s.n?Math.round(s.rate)+' %':'—';
const grid=(headers,rows)=>`<div class="ap-scroll"><table><thead><tr>${headers.map(x=>'<th>'+esc(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td data-field="'+esc(headers[i])+'">'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')}</tbody></table></div>`;
const metrics=s=>[s.n,s.first,s.retry,s.hint,s.solution,s.teacher,s.skip,s.pending,s.written];
const heads=['Retos','1.er intento','Reintento','Con pista','Solución vista','Ayuda docente','Omitidos','Sin resolver','Escritos'];
function sample(i,apps){
  return apps.flatMap((a,j)=>[0,1,3,7,15,28,66,120].map((d,k)=>({
    code:'F'+[i,j,k].join('-'),app:a.id,date:new Date(Date.now()-864e5*d).toISOString(),
    tasks:Array.from({length:3},(_,n)=>{
      const mode=Retos.topics[a.id][0],v=(i*3+j+k+n)%10;
      const item=Retos.make({app:a.id,topic:mode,level:3,choices:3},n,8+k);
      return {id:n,mode,prompt:item.q,correct:v!==9,first:v<Math.min(8,(i%3)*3+3),tries:v===9?0:v<Math.min(8,(i%3)*3+3)?1:2,help:v===8,hints:v===8?1:0,skipped:v===9};
    })
  })));
}
function exportCsv(name,rows){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff',bookViews.delimited(rows)],{type:'text/csv;charset=utf-8'}));
  a.download=name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
let selectedStudent='';
const storageKey='aula-mapa-filtros';
window.resetMapFilters=()=>{
  selectedStudent='';
  try{sessionStorage.removeItem(storageKey);}catch{}
};
const shift=(date,n)=>day(Date.parse(date+'T12:00Z')+n*864e5);
function periods(end,kind){
  if(kind==='week')return [shift(end,-13),shift(end,-7),shift(end,-6),end];
  const y=Number(end.slice(0,4)),m=Number(end.slice(5,7));
  const [prev,start]=m>=9?[y+'-04-01',y+'-09-01']:m>=4?[y+'-01-01',y+'-04-01']:[(y-1)+'-09-01',y+'-01-01'];
  return [prev,shift(start,-1),start,end];
}
function prepare(slot,app,topic,selected,group,demo){
  const topics=Retos.topics[app.id];
  const person=group.find(s=>selected.includes(s.name));
  const level=String(person?.course).match(/[1-4]/)?.[0]||3;
  slot.innerHTML='<details class="ap-assignment"><summary>Preparar refuerzo</summary><form>'+
    '<label>Contenido<select required name="topic">'+opt('','Elige un contenido')+topics.map(t=>opt(t,t)).join('')+'</select></label>'+
    '<label>Nivel de partida<select name="level">'+[1,2,3,4].map(n=>opt(n,n+'.º')).join('')+'</select></label>'+
    '<label>Retos<select name="count">'+(app.id==='lectura'?[3,5]:[3,5,10]).map(n=>opt(n,n)).join('')+'</select></label>'+
    '<fieldset><legend>Participantes</legend>'+group.map(s=>'<label><input type="checkbox" name="person" value="'+esc(s.name)+'" '+(selected.includes(s.name)?'checked':'')+'> '+esc(s.name)+'</label>').join('')+'</fieldset>'+
    '<small>Se mantienen los ajustes individuales de Tareas y apoyos.</small><button class="btn">Asignar y generar QR</button></form><div role="status"></div></details>';
  const form=slot.querySelector('form'),out=slot.querySelector('[role=status]'),button=form.querySelector('button');
  form.elements.level.value=level;
  form.elements.count.value='5';
  if(topics.includes(topic))form.elements.topic.value=topic;
  form.onsubmit=async e=>{
    e.preventDefault();
    if(button.disabled)return;
    const input=new FormData(form),names=input.getAll('person'),topic=input.get('topic');
    if(!names.length){out.textContent='Selecciona al menos un participante.';return;}
    if(demo){out.textContent='Simulación para '+names.length+' participantes. No se han creado códigos.';return;}
    const task={app:app.id,topic,title:'Refuerzo · '+topic,level:+input.get('level'),count:+input.get('count'),hints:true,reveal:true,adaptive:true};
    button.disabled=true;out.textContent='Preparando códigos…';
    try{
      const {sessions}=await window.planRequest({kind:'reinforce',key:crypto.randomUUID(),value:{task,names}});
      form.hidden=true;
      out.textContent='Refuerzo asignado · '+topic;
      for(const s of sessions){
        const link=document.createElement('a');
        link.href='/codigo/'+encodeURIComponent(s.code);
        link.target='_blank';link.rel='noopener';
        link.innerHTML=window.renderQrSvg(link.href,150);
        link.append(s.name+' · '+s.code);
        out.append(link);
      }
    }catch(err){out.textContent=err.message;button.disabled=false;}
  };
}
window.openMap=async state=>{
  const host=document.getElementById('tab-mapa');
  const root=document.createElement('section');root.className='ap-tools';
  host.replaceChildren(root);
  const students=state.students.map(s=>typeof s==='string'?{name:s}:s);
  const apps=state.apps.filter(a=>a.builtIn&&Retos.topics[a.id]);
  const nameOf=id=>apps.find(a=>a.id===id)?.title||id;
  const area=a=>/lengua/i.test(a.area)?'L':'M';
  root.textContent='Cargando las sesiones individuales…';
  if(!students.length){root.textContent='Añade alumnos en Alumnado e informes para consultar el mapa.';return;}
  const {request}=bookViews;
  const failed=[],all=[];
  let book;
  try{
    book=state.demo?{records:[],catalog:bookViews.sample()}:await request('book');
    for(let i=0;i<students.length;i+=3){
      if(!root.isConnected)return;
      await Promise.all(students.slice(i,i+3).map(async (s,n)=>{
        try{
          const rows=state.demo?sample(i+n,apps.filter(a=>['penaltis-tablas','ortografia','calculo-mental','palabras','banco-aula','detectives-lectura'].includes(a.id))):
            await request('history?map=1&student='+encodeURIComponent(s.name));
          for(const row of rows)for(const task of row.tasks)all.push({...task,app:task.sourceApp||row.app,name:s.name,date:day(row.date),
            topic:task.sourceTopic||row.plan?.topic||task.mode||'General',key:JSON.stringify([row.code,task.id])});
        }catch{failed.push(s.name);}
      }));
    }
  }catch(e){root.textContent=e.message;return;}
  if(!root.isConnected)return;
  const helped=new Set(book.records.filter(r=>r.kind==='support27'&&r.value).map(r=>r.key));
  for(const t of all){
    t.first=t.rawFirst??t.first;t.help=t.rawHelp??t.help;t.teacher=helped.has(t.key);
  }
  const rules=book.records.find(r=>r.kind==='rules'&&r.key==='all')?.value||{min:5,cuts:[40,60,80,90]};
  const today=day(Date.now()),year=+today.slice(0,4)-(+today.slice(5,7)<9?1:0);
  root.innerHTML=`<div class="ap-title"><div><small>SEGUIMIENTO · SESIONES INDIVIDUALES</small><h2>Mapa de aprendizaje</h2></div><button class="btn" id="reload27">Actualizar datos</button></div>
    ${failed.length?'<p role="alert">No se pudo consultar a '+esc(failed.join(', '))+'. Actualiza antes de interpretar el mapa.</p>':''}
    <div class="ap-fields">
    <label>Curso<select id="course27"><option value="">Todos los cursos</option>${[...new Set(students.map(s=>s.course).filter(Boolean))].sort().map(c=>opt(c,c)).join('')}</select></label>
    <label>Comparar<select id="compare27"><option value="week">Semanas</option><option value="term">Trimestres</option></select></label>
    <label>Alumno<select id="who27"><option value="">Toda la clase</option>${students.map(p=>opt(p.name,p.name)).join('')}</select></label>
    <label>Área<select id="area27"><option value="">Ambas áreas</option><option value="M">Matemáticas</option><option value="L">Lengua</option></select></label>
    <label>Aplicación<select id="app27"></select></label>
    <label>Contenido<select id="topic27"></select></label>
    <label>Periodo<select id="period27"><option value="7">Últimos 7 días</option><option selected value="30">Últimos 30 días</option><option value="year">Curso actual</option><option value="all">Todo el historial disponible</option><option value="custom">Personalizado</option></select></label>
    <label>Desde<input id="from27" type="date"></label><label>Hasta<input id="to27" type="date"></label></div>
    <div class="ap-actions"><button class="btn" id="report27">Imprimir informe</button><button class="btn" id="csv27">CSV para Additio · autonomía</button><button class="btn" id="detailCsv27">CSV detallado</button></div>
    <div id="view27"></div>`;
  const $=id=>root.querySelector('#'+id+'27'),val=id=>$(id).value;
  $('reload').onclick=()=>window.openMap(state);
  function period(){
    const v=val('period');
    if(v==='custom')return;
    $('from').value=v==='all'?'':v==='year'?year+'-09-01':day(Date.parse(today+'T12:00Z')-(+v-1)*864e5);
    $('to').value=today;
  }
  function appList(){
    $('app').innerHTML=opt('','Todas las apps')+apps.filter(a=>!val('area')||area(a)===val('area')).map(a=>opt(a.id,a.title)).join('');
    topicList();
  }
  function topicList(){
    const topics=new Set(all.filter(t=>t.app===val('app')).map(t=>t.topic));
    $('topic').innerHTML=opt('','Todos los contenidos')+[...topics].sort().map(t=>opt(t,t)).join('');
    $('topic').disabled=!val('app');
  }
  const keys=['course','compare','area','app','topic','period','from','to'];
  const inCourse=s=>!val('course')||String(s.course)===val('course');
  function people(name){
    $('who').innerHTML=opt('','Toda la clase')+students.filter(inCourse).map(s=>opt(s.name,s.name)).join('');
    if(students.some(s=>inCourse(s)&&s.name===name))$('who').value=name;
  }
  let prefs={};
  try{prefs=JSON.parse(sessionStorage.getItem(storageKey))||{};}catch{}
  for(const key of keys){
    if(key==='app')appList();
    if(key==='topic')topicList();
    const el=$(key);
    if(prefs[key]&&(el.type==='date'||[...el.options].some(o=>o.value===prefs[key])))el.value=prefs[key];
  }
  people(selectedStudent);period();
  root.querySelectorAll('.ap-fields input,.ap-fields select').forEach(el=>el.onchange=()=>{
    if(el===$('course'))people('');
    if(el===$('period'))period();
    if(el.type==='date')$('period').value='custom';
    if(el===$('area'))appList();
    if(el===$('app'))topicList();
    render();
  });
  const stat=ts=>stats(ts,rules);
  const teachers=book.records.filter(r=>r.kind==='mark').map(r=>r.value).filter(m=>m.include&&!m.archived&&!m.unavailable&&!['Entrenamiento','Refuerzo'].includes(m.purpose));
  function render(selected){
    selectedStudent=val('who');
    try{sessionStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(keys.map(k=>[k,val(k)]))));}catch{}
    const start=val('from'),end=val('to');
    const invalid=start&&end&&start>end;
    for(const id of ['csv','detailCsv','report'])$(id).disabled=!!invalid;
    if(invalid){$('view').textContent='La fecha de inicio debe ser anterior o igual a la fecha final.';return;}
    const within=d=>(!start||d>=start)&&(!end||d<=end);
    const group=students.filter(inCourse).filter(s=>!val('who')||val('who')===s.name);
    const visible=apps.filter(a=>(!val('area')||val('area')===area(a))&&(!val('app')||val('app')===a.id));
    const pool=all.filter(t=>group.some(s=>s.name===t.name)&&visible.some(a=>a.id===t.app)&&(!val('who')||t.name===val('who'))&&(!val('topic')||t.topic===val('topic')));
    const data=pool.filter(t=>within(t.date));
    const [prev,until,current,last]=periods(end||today,val('compare'));
    const bar=s=>s.band?'<span class="ap-bar"><progress max="100" value="'+s.rate+'"></progress> '+format(s)+' · '+s.n+' retos</span>':'Faltan datos · '+s.n+' retos';
    function compare(rows){
      const a=stat(rows.filter(t=>t.date>=prev&&t.date<=until)),b=stat(rows.filter(t=>t.date>=current&&t.date<=last));
      const delta=a.band&&b.band?Math.round(b.rate)-Math.round(a.rate):null;
      return [bar(a),bar(b),delta===null?'—':(delta>0?'+':'')+delta+' puntos',delta!==null&&delta<=-15?'Revisar descenso':b.band===1?'Proponer refuerzo':b.band?labels[b.band]:'Faltan datos'];
    }
    const headings=['Anterior','Actual','Cambio','Orientación'];
    const comparison='<h3>Evolución de la autonomía</h3><p>Comparación independiente del inicio del filtro. Del '+prev+' al '+until+' y del '+current+' al '+last+'. Se señala una bajada de 15 puntos o más. Comprueba si han cambiado las tareas o la dificultad.</p>'+
      grid(['Alumno',...headings],group.map(s=>[esc(s.name),...compare(pool.filter(t=>t.name===s.name))]));
    const cols=visible.filter(a=>val('app')||data.some(t=>t.app===a.id));
    const cells=[],summary=stat(data);
    const matrix=grid(['Alumno',...cols.map(a=>a.title)],group.map(s=>[esc(s.name),...cols.map(a=>{
      if(failed.includes(s.name))return 'Sin conexión';
      const rows=data.filter(t=>t.name===s.name&&t.app===a.id),st=stat(rows);
      const idx=cells.push({s,a,rows,st})-1;
      return `<button class="ap-cell b${st.band}" data-cell="${idx}" aria-label="${esc(s.name+' · '+a.title+' · '+labels[st.band]+' · '+format(st))}">${format(st)}<small>${st.band?labels[st.band]:'Sin datos suficientes'} · ${st.n}</small></button>`;
    })]));
    const lines=group.map(s=>[esc(s.name),...metrics(stat(data.filter(t=>t.name===s.name)))]);
    const caption=[val('course'),val('who')||'Toda la clase',start||'Inicio',end||'Hoy',val('area')==='L'?'Lengua':val('area')==='M'?'Matemáticas':'Ambas áreas',val('app')&&nameOf(val('app')),val('topic')].filter(Boolean).join(' · ');
    const marks=teachers.filter(m=>within(m.date)&&group.some(p=>p.name===m.name)&&(!val('area')||m.area===val('area'))&&(!val('app')||m.app===val('app')));
    const set=new Map();
    for(const m of marks)for(const code of m.codes){
      const k=JSON.stringify([m.name,m.area,code]);
      if(!set.has(k))set.set(k,{name:m.name,area:m.area,code,terms:[[],[],[]]});
      set.get(k).terms[m.term-1].push(m);
    }
    const termRows=[...set.values()].map(({name,area,code,terms})=>[esc(name),area==='M'?'Matemáticas':'Lengua',esc(code),...terms.map(ms=>ms.length?
      (ms.reduce((n,m)=>n+(m.points?.[code]??m.score)*m.weight,0)/ms.reduce((n,m)=>n+Number(m.weight),0)).toLocaleString('es-ES',{maximumFractionDigits:2})+' · '+ms.length+' evid.':'—')]);
    const months=new Map();
    for(const t of data){
      const month=t.date.slice(0,7);
      if(!months.has(month))months.set(month,[]);
      months.get(month).push(t);
    }
    const trend=months.size>1?'<h3>Autonomía por mes</h3><p>Se incluyen solo los días del periodo seleccionado. La composición del grupo y las actividades pueden variar.</p>'+grid(['Mes','Retos','Al primer intento','Autonomía','Estado'],[...months.keys()].sort().map(m=>{
      const s=stat(months.get(m));
      return [esc(m),s.n,s.first,format(s),labels[s.band]];
    })):'';
    const legend=`<p>Porcentaje de retos resueltos al primer intento sin ayuda. Mínimo de ${rules.min} retos. Refuerzo por debajo del ${rules.cuts[1]} %, consolidado desde el ${rules.cuts[2]} %. Se usan hasta 300 sesiones individuales por alumno. No se incluyen sesiones excluidas ni grupales.</p>`;
    const support=`<p>Las ayudas y las soluciones pueden coincidir. Las respuestas escritas quedan fuera del porcentaje. Las omisiones sin intento ni solución se muestran aparte y no reducen la autonomía.</p>`;
    const evidence=`<h3>Evolución por criterio</h3><p>Medias ponderadas sobre 10 por trimestre según las evidencias evaluables del cuaderno en las fechas elegidas. El filtro de contenido solo se aplica a la práctica. Elige «Curso actual» para comparar los trimestres.</p>${termRows.length?grid(['Alumno','Área','Criterio','1.º','2.º','3.º'],termRows):'<p>Sin evidencias calificadas para esta selección.</p>'}`;
    const suggestions=cols.map(a=>{
      const gs=[[],[],[],[]];
      for(const c of cells.filter(c=>c.a===a&&c.rows.length))gs[c.st.band].push(c.s.name);
      return `<article><b>${esc(a.title)}</b>${gs.map((ns,i)=>ns.length?`<p><b>${labels[i]}</b> · ${ns.map(esc).join(', ')}<br>${advice[i]}</p>`:'').join('')}</article>`;
    }).join('');
    const warning=failed.length?'<p>Informe incompleto. Faltan sesiones de '+esc(failed.join(', '))+'.</p>':'';
    const plain=`<h2>Informe de aprendizaje</h2><p>${esc(caption)}</p>${warning}${legend}${grid(['Alumno','Aplicación','Autonomía','Estado','Retos'],cells.filter(c=>c.rows.length).map(c=>[esc(c.s.name),esc(c.a.title),format(c.st),labels[c.st.band],c.st.n]))}<h3>Autonomía y apoyos</h3>${grid(['Alumno',...heads],lines)}${support}${trend}${evidence}<h3>Propuestas de trabajo</h3>${suggestions}`;
    $('view').innerHTML=`<div class="ap-kpis"><div>Autonomía<b>${format(summary)}</b></div><div>Retos<b>${summary.n}</b></div><div>Al primer intento<b>${summary.first}</b></div><div>Escritos<b>${summary.written}</b></div></div>
      ${legend}${cols.length?matrix:'<p>No hay ejercicios registrados en este periodo. Amplía las fechas o cambia los filtros.</p>'}
      <div id="focus27" tabindex="-1"></div>
      <h3>Autonomía y apoyos</h3>${grid(['Alumno',...heads],lines)}${support}${trend}
      ${comparison}<h3>Grupos flexibles por aplicación</h3><div class="ap-groups">${suggestions}</div>${evidence}`;
    root.querySelectorAll('.ap-groups article').forEach((el,i)=>{
      const app=cols[i],slot=document.createElement('div');
      el.append(slot);
      const names=cells.filter(c=>c.a===app&&c.st.band===1).map(c=>c.s.name);
      prepare(slot,app,val('topic'),names,group.filter(s=>!failed.includes(s.name)),state.demo);
    });
    $('report').onclick=()=>printView('Informe de aprendizaje',`<main class="ap-report">${plain}</main>`);
    $('csv').onclick=()=>exportCsv('autonomia-'+today,[['Alumno','Curso',...cols.map(a=>a.title+' · '+(val('topic')||'Autonomía')+' (%)')],...group.map(s=>[s.name,s.course,...cells.filter(c=>c.s===s).map(c=>c.st.band?Math.round(c.st.rate):'')])]);
    $('detailCsv').onclick=()=>exportCsv('seguimiento-'+today,[['Alumno','Aplicación','Contenido','Fecha','Ejercicio','Intentos','Primer acierto autónomo','Pistas','Solución','Ayuda docente','Omitido','Escrito','Resuelto'],...data.map(t=>[t.name,nameOf(t.app),t.topic,t.date,t.prompt,t.tries,+!!(t.first&&!t.teacher),t.hints||0,+!!t.reveal,+!!t.teacher,+!!t.skipped,+!!t.written,t.written?'':+!!t.correct])]);
    function detail(i,focus){
      const {s,a,rows,st}=cells[i];
      const byTopic=[...new Set(rows.map(t=>t.topic))].map(topic=>{
        const statRow=stat(rows.filter(t=>t.topic===topic));
        return [esc(topic),statRow.n,format(statRow),labels[statRow.band],...compare(pool.filter(t=>t.name===s.name&&t.app===a.id&&t.topic===topic))];
      });
      const html=grid(['Fecha','Actividad','Intentos','Resultado','Ayuda docente'],rows.map((t,j)=>[t.date,esc(t.prompt||t.topic),t.tries,t.written?'Escrito':t.reveal?'Solución vista':t.correct?t.teacher?'Con docente':t.help?'Con pista':t.first?'Al primer intento':'Tras reintentar':t.skipped?'Omitido':'Sin resolver',t.written?'—':`<input type="checkbox" aria-label="Ayuda docente en ejercicio ${j+1}" data-help="${j}" ${t.teacher?'checked':''}>`]));
      $('focus').innerHTML=`<h3>${esc(s.name)} · ${esc(a.title)}</h3><p>${advice[st.band]}</p>${grid(['Contenido','Retos','Autonomía','Estado',...headings],byTopic)}<details ${focus?'':'open'}><summary>Ejercicios y ayuda docente · ${rows.length}</summary>${html}<p role="status"></p></details><div id="assign27"></div>`;
      const topics=[...new Set(rows.map(t=>t.topic))];
      prepare($('assign'),a,val('topic')||(topics.length===1?topics[0]:''),[s.name],[s],state.demo);
      $('focus').querySelectorAll('[data-help]').forEach(box=>box.onchange=async()=>{
        const t=rows[+box.dataset.help],before=window.scrollY;
        box.disabled=true;
        try{
          if(!state.demo)await request('book',{kind:'support27',key:t.key,value:box.checked});
          t.teacher=box.checked;
          if(box.isConnected){render(i);window.scrollTo(0,before);}
        }catch(e){box.checked=t.teacher;box.disabled=false;$('focus').querySelector('[role=status]').textContent=e.message;}
      });
      if(focus)$('focus').focus();
    }
    root.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>detail(+b.dataset.cell,true));
    if(selected!=null)detail(selected,false);
  }
  render();
};
})();
