(() => {
'use strict';
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const date=x=>new Date(x).toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
const today=()=>date(Date.now());
const fmt=n=>n==null?'—':Number(n).toLocaleString('es-ES',{maximumFractionDigits:2});
const avg=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const blocks=['Pruebas','Trabajo diario','Actitud'],purposes=['Prueba','Inicial','Formativa','Entrenamiento','Refuerzo'];
const areas={M:'Matemáticas',L:'Lengua'};
const suggestions={
  'entrenamiento-tablas':'2.2','operaciones-combinadas':'2.2','taller-division':'2.2 5.1','numeros-romanos':'5.1','banco-aula':'1.1 2.2','mi-agenda':'5.1 5.2',
  'laboratorio-palabras':'9.1','constructor-oraciones':'9.1','detectives-lengua':'9.2',
  'de-palabras-a-texto':'5.1 5.2','detectives-lectura':'4.1 4.2','laboratorio-lectura':'4.1','ruta-acentuacion':'5.1 9.2',
  'misiones':'1.1 2.1 2.2','arquitectos':'4.1 5.1 6.1','matematicas-manipulativas':'2.2 5.1 6.1','detectives-error':'2.2 2.3',lectura:'4.1 4.2',mercadito:'1.1 2.2',calculadora:'2.1 4.1','numero-protagonista':'5.1 6.1','taller-multiplicacion':'2.2 5.1','penaltis-tablas':'2.2','taller-problemas':'1.1 2.1 2.2','calculo-mental':'2.1 2.2','operaciones-caja':'2.2','reloj-medidas':'5.1 5.2','fracciones-decimales':'5.1 6.1','geometria-robot':'4.1 4.2','graficos-datos':'3.1 6.1',palabras:'9.1',ortografia:'5.1 9.2','taller-lengua-u3':'9.1','clases-palabras':'9.1','expresion-oral':'3.1','comunicacion-lenguas':'1.1 10.1','taller-poesia':'8.1 8.2',dictados:'5.1 9.2','taller-escritura':'5.1 5.2','pizarra-aula':'3.1','logica-balanzas':'2.1 4.1'};
const options=(pairs,v)=>pairs.map(([k,t])=>'<option value="'+esc(k)+'" '+(String(k)===String(v)?'selected':'')+'>'+esc(t)+'</option>').join('');
const list=xs=>xs.map((s,i)=>[i,s]);
const select=(id,label,pairs,v)=>'<label>'+esc(label)+'<select id="b'+id+'">'+options(pairs,v)+'</select></label>';
const btn=(id,label,primary=false)=>'<button type="button" class="btn '+(primary?'btn-primary':'')+'" id="b'+id+'">'+esc(label)+'</button>';
const input=(id,label,v,extra='')=>'<label>'+esc(label)+'<input id="b'+id+'" value="'+esc(v)+'" '+extra+'></label>';
const table=(heads,rows)=>'<div class="scroll8"><table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(s=>'<td>'+esc(s)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
// The criterion weights are already expressed as percentages of the area.
function pccResult(plan,rows){
  const values={},groups={};
  let coverage=0,total=0;
  for(const [code,item] of Object.entries(plan.items)){
    const ce=code.split('.')[0];
    const group=groups[ce]??={coverage:0,total:0,weight:plan.groups[ce]};
    let sum=0,count=0;
    for(const m of rows){
      if(!m.include||m.archived||m.unavailable||['Entrenamiento','Refuerzo'].includes(m.purpose)||!m.codes.includes(code))continue;
      const score=m.points?.[code]??m.score;
      if(!Number.isFinite(score)||!(m.weight>0))continue;
      sum+=score*m.weight;count+=Number(m.weight);
    }
    values[code]=count?sum/count:null;
    if(!count)continue;
    const contribution=values[code]*item.weight;
    group.coverage+=item.weight;group.total+=contribution;
    coverage+=item.weight;total+=contribution;
  }
  for(const g of Object.values(groups))g.mean=g.coverage?g.total/g.coverage:null;
  return {values,groups,coverage,partial:coverage?total/coverage:null,official:coverage===100?total/100:null};
}
// Cada barra agrupa los ejercicios de una aplicación y un día local.
function appTrend(history,app,unit){
  const days=new Map();
  for(const s of history){
    if(s.app!==app||s.excluded||(unit&&+s.plan?.unit!==unit))continue;
    const day=date(s.date);
    for(const t of s.tasks){
      if(!t.tries&&!t.reveal)continue;
      if(!days.has(day))days.set(day,{day,total:0,correct:0,first:0,help:0});
      const row=days.get(day);
      row.total++;
      if(t.correct)row.correct++;
      if(t.first)row.first++;
      if(t.help||t.hints||t.reveal)row.help++;
    }
  }
  return [...days.values()].sort((a,b)=>a.day.localeCompare(b.day)).slice(-8);
}
function band16(v,cut){
  return v==null?'Sin evidencia':v<cut?'Revisar':'Alcanza';
}
function delimited(rows,separator=';'){
  return rows.map(row=>row.map(v=>{
    const value=String(v==='—'?'':v??'').replace(/^[\s]*([=+@-])/,"'$1");
    return separator==='\t'?value.replace(/[\t\r\n]/g,' '):'"'+value.replaceAll('"','""')+'"';
  }).join(separator)).join('\r\n');
}
window.bookViews={appTrend,band16,delimited,request,sample};
window.pccResult=pccResult;
function sample(){
  function area(ids){
    return {criteria:Object.fromEntries(ids.map(k=>[k,{cycles:['Ejemplo de primer ciclo','Ejemplo de segundo ciclo'],detail:{}}])),units:[3,4].map(grade=>({grade,num:1,title:'Práctica',ids,concrete:{}})),blocks:Array(3).fill(ids.join(' '))};
  }
  function example(a){
    const items={},groups={};
    for(const [id,w] of Object.entries(a)){
      const g=id.split('.')[0];groups[g]=(groups[g]||0)+w;
      items[id]={label:'Ejemplo de segundo ciclo',weight:w,tools:['Rúbrica','Prueba escrita','Escala cuantitativa o cualitativa']};
    }
    return {items,groups};
  }
  const pcc={M:example({'1.1':15,'2.1':15,'2.2':20,'4.1':20,'5.1':30}),L:example({'3.1':25,'5.1':25,'9.1':25,'9.2':25})};
  return {pcc,M:area(['1.1','2.1','2.2','4.1','5.1']),L:area(['3.1','5.1','9.1','9.2']),rubrics:[{area:'M',stage:2,title:'Resolución · ejemplo',scale:[10,7,5,0],items:[{label:'Estrategia',description:'Elige y explica cómo resolver el problema.',codes:['2.1']}]}]};
}
async function request(path,body){
  const r=await fetch('/api/teacher/'+path,{cache:'no-store',...(body?{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  const data=await r.json();
  if(!r.ok)throw Error(data.error||'Vuelve a iniciar sesión.');
  return data;
}
window.openBook=async(state,planner=window.planRequest)=>{
  const root=document.createElement('div');
  document.getElementById('tab-book').replaceChildren(root);
  root.textContent='Abriendo el cuaderno…';
  const $=id=>root.querySelector('#b'+id),val=id=>$(id).value;
  const people=state.students.map(s=>typeof s==='string'?{name:s}:s);
  if(!people.length){root.textContent='Añade alumnado para abrir el cuaderno.';return;}
  const demo=state.demo;
  let catalog,records,history=[],name=people[0].name,area='M',unit=0,term=1,page=0,editing='',grade,version=0;
  const course=n=>Number(String(people.find(p=>p.name===n)?.course).match(/[34]/)?.[0]||3);
  grade=course(name);
  const get=(kind,key)=>records.find(r=>r.kind===kind&&r.key===key)?.value;
  const defaults=ref=>ref&&area==='M'?[40,40,20]:[50,30,20];
  const profile=n=>get('profile8',area+'|'+n)||{ref:0,weights:defaults(0)};
  const say=s=>{if($('msg'))$('msg').textContent=s;else root.textContent=s;};
  const on=(id,fn,event='onclick')=>$(id)[event]=async e=>{
    const el=e.currentTarget;
    try{el.disabled=true;await fn(e);}catch(err){say(err.message);$('msg')?.scrollIntoView({block:'nearest'});}finally{el.disabled=false;}
  };
  async function save(kind,key,value){
    if(!demo)value=(await request('book',{kind,key,value})).value;
    records=records.filter(r=>r.kind!==kind||r.key!==key);
    records.push({kind,key,value});
  }
  async function loadHistory(){
    const seq=++version;
    const rows=demo?['penaltis-tablas','ortografia'].flatMap((app,j)=>[0,1,2,3].map(d=>({
      app,code:'DEMO'+j+d,title:j?'Ortografía':'Tablas',date:new Date(Date.now()-(d+1)*86400000).toISOString(),
      plan:{purpose:'Formativa',topic:j?'Tildes':'Tablas',level:course(name),unit:1},
      tasks:Array.from({length:6},(_,i)=>({id:i,mode:j?'Tildes':'Tablas',level:course(name),prompt:j?'Tilde en pájaro':'3 × '+(i+2),tries:1,correct:i>=d,first:i>=d,error:i<d?(j?'pajaro':'4'):''}))
    }))):await request('history?student='+encodeURIComponent(name));
    if(seq===version){history=rows;render();}
  }
  const bank=()=>catalog[area],units=()=>bank().units.filter(u=>+u.grade===grade&&(!unit||+u.num===unit));
  const keys=()=>Object.keys(bank().criteria);
  const inArea=app=>state.apps.some(a=>a.id===app&&(/lengua/i.test(a.area)?'L':'M')===area);
  function planFor(n){
    const plan=catalog.pcc?.[area];
    if(profile(n).ref||!plan||Object.keys(plan.items).length!==keys().length||!keys().every(k=>plan.items[k]))return null;
    return plan;
  }
  const ceName=g=>(area==='M'?'CE.M.':'CE.LCL.')+g;
  const percent=v=>fmt(v)+' %';
  const instrument=m=>m.instrument||blocks[m.block];
  const pccTable=plan=>table(['Competencia','Peso del área','Criterio','Peso del área','Instrumentos'],keys().map(k=>{
    const g=k.split('.')[0],a=plan.items[k];
    return [ceName(g),percent(plan.groups[g]),k,percent(a.weight),a.tools.join(' · ')];
  }));
  function criteria(k){
    const c=bank().criteria[k],ref=profile(name).ref;
    const notes=ref?Object.values(c.detail||{}).map(a=>a[ref-1]):[...new Set(units().flatMap(u=>Object.entries(u.concrete||{}).filter(([id])=>id.startsWith(k+'.')).map(([,i])=>bank().indicators[i])))];
    const item=planFor(name)?.items[k];
    return '<details><summary>'+(item?'<b>'+percent(item.weight)+'</b> · ':'')+esc(item?.label||c.cycles[ref&&ref<3?0:1])+'</summary>'+(item?'<p>'+esc(item.tools.join(' · '))+'</p>':'')+notes.filter(Boolean).map(s=>'<p>'+esc(s)+'</p>').join('')+'</details>';
  }
  const marks=(allUnits=false)=>records.filter(r=>r.kind==='mark'&&r.value.area===area&&!r.value.archived&&(allUnits||!unit||+r.value.unit===unit)).map(r=>({...r.value,key:r.key}));
  const current=()=>marks().filter(m=>m.name===name&&m.term===term);
  const byCode=(m,k)=>m.points?.[k]??m.score;
  function result(n,t,k){
    const rows=marks().filter(m=>m.name===n&&m.term===t&&m.include&&!m.unavailable&&!['Entrenamiento','Refuerzo'].includes(m.purpose)&&(!k||m.codes.includes(k)));
    const plan=planFor(n);
    if(plan&&k==null){
      const summary=pccResult(plan,rows);
      return {...summary,mean:summary.values[k]??null};
    }
    const weights=profile(n).weights;
    const parts=blocks.map((_,b)=>{
      const group=rows.filter(m=>m.block===b);
      return group.length?group.reduce((a,m)=>a+byCode(m,k)*m.weight,0)/group.reduce((a,m)=>a+m.weight,0):null;
    });
    const official=parts.some((v,i)=>v==null&&weights[i])?null:parts.reduce((a,v,i)=>a+v*weights[i]/100,0);
    const mean=rows.length?rows.reduce((a,m)=>a+byCode(m,k)*m.weight,0)/rows.reduce((a,m)=>a+m.weight,0):null;
    return {parts,official,mean};
  }
  function render(msg=''){
    if(demo&&!msg)msg='Ejemplo ficticio con un PCC simplificado. Los porcentajes reales están en el panel privado.';
    const pages=['Evidencias','Matriz y CSV','Informe individual','Errores y retos','Referentes y rúbricas','Mapa de criterios','Evolución por app'];
    root.innerHTML='<section class="book8"><div class="filters8 grid8">'+select('name','Alumno',people.map(p=>[p.name,p.name]),name)+select('area','Área',Object.entries(areas),area)+select('grade','Programación',[[3,'3.º'],[4,'4.º']],grade)+select('term','Periodo',[1,2,3].map(t=>[t,'Trimestre '+t]),term)+select('unit','Unidad',[[0,'Todas'],...bank().units.filter(u=>u.grade===grade).map(u=>[u.num,'U'+u.num+' · '+u.title])],unit)+'</div><nav>'+pages.map((p,i)=>btn('page'+i,p,i===page)).join('')+'</nav><div id="bmsg" role="status">'+esc(msg)+'</div><div id="bbody"></div></section>';
    pages.forEach((_,i)=>on('page'+i,()=>{page=i;editing='';render();}));
    for(const id of ['name','area','grade','term','unit'])on(id,async()=>{
      editing='';
      name=val('name');area=val('area');term=+val('term');unit=+val('unit');grade=+val('grade');
      if(id==='name'){grade=course(name);$('body').replaceChildren();history=[];await loadHistory();}else render();
    },'onchange');
    [evidence,matrix,report,reinforce,settings,heatmap,evolution][page]();
  }
  function evidence(){
    const plan=planFor(name);
    const old=current().find(m=>m.key===editing);
    const apps=state.apps.filter(a=>inArea(a.id)),rows=history.filter(s=>inArea(s.app)&&(!unit||!s.plan?.unit||s.plan.unit===unit));
    const rubrics=[...catalog.rubrics,...records.filter(r=>r.kind==='rubric').map(r=>r.value)].filter(r=>r.area===area);
    $('body').innerHTML='<h2>Evidencias de '+esc(name)+'</h2><p>Elige una sesión individual o registra una observación. Solo cuentan las evidencias que marques. Los datos de práctica son orientativos.</p>'+
      '<div class="grid8">'+select('source','Origen', [['','Observación manual'],...rows.map(s=>[s.code,date(s.date)+' · '+s.title+' · '+s.code])],old?.source)+select('task','Ejercicio',[])+select('app','Aplicación',[['','Sin aplicación'],...apps.map(a=>[a.id,a.title])],old?.app)+'</div><p id="bsummary"></p>'+
      '<div class="grid8">'+input('title','Evidencia',old?.title||'','maxlength="100"')+input('date','Fecha',old?.date||today(),'type="date"')+select('purpose','Finalidad',purposes.map(x=>[x,x]),old?.purpose||'Formativa')+(plan?'<div hidden>'+select('block','Bloque anterior',list(blocks),old?.block??1)+'</div>'+select('instrument','Instrumento del PCC',[]) :select('block','Instrumento',list(blocks),old?.block??1))+input('weight',plan?'Peso relativo en cada criterio':'Peso dentro del bloque',old?.weight||1,'type="number" min="1" max="100"')+'</div>'+
      '<h3>Valoración docente</h3><div class="grid8">'+select('rub','Escala',[['','Numérica o cualitativa'],...rubrics.map((r,i)=>[i,r.title+' · '+(r.stage===1?'Adaptada':r.stage===2?'2.º ciclo':'Personal')])],old?.rubric?rubrics.findIndex(r=>r.title===old.rubric&&r.stage===old.stage):'')+input('score','Puntuación sobre 10',old?.score,'type="number" min="0" max="10" step=".01"')+select('level','Seguimiento',[['','Sin nivel'],['NC','NC · No conseguido'],['EP','EP · En proceso'],['C','C · Conseguido']],old?.level)+'</div><div id="bitems"></div>'+
      '<h3>Criterios de evaluación</h3><p>Revisa la propuesta de la aplicación. ★ indica un criterio programado para la unidad. Abre cada descripción para consultar sus concreciones.</p><div id="bchecks"></div>'+btn('link','Recordar criterios para esta actividad')+
      '<label>Observaciones sobre los criterios seleccionados<textarea id="bnote" maxlength="1500">'+esc(old?.note)+'</textarea></label><label><input id="binclude" type="checkbox" '+(old?.include?'checked':'')+'> Incluir en la evaluación del trimestre</label><p id="bwhere"></p>'+btn('save',old?'Actualizar evidencia':'Guardar evidencia',true)+(old?btn('cancel','Cancelar edición')+btn('archive','Retirar evidencia'):'')+
      '<h3>Registro del trimestre</h3>'+table(['Fecha','Evidencia','Criterios','Valor','Computa'],current().map(m=>[m.date,m.title,m.codes.join(', '),[fmt(m.score),m.level].join(' '),m.unavailable?'Origen excluido o retirado':m.include?'Sí':'No']))+current().map((m,i)=>btn('edit'+i,'Editar · '+m.title)).join('');
    const session=()=>rows.find(s=>s.code===val('source'));
    const tasks=()=>session()?.tasks.filter((_,i)=>val('task')===''||i===+val('task'))||[];
    const linkKey=()=>[area,grade,unit,val('app'),session()?.plan?.topic||tasks()[0]?.mode||''].join('|');
    const chosen=()=>[...$('checks').querySelectorAll('input:checked')].map(e=>e.value);
    const rubric=()=>val('rub')===''?null:rubrics[+val('rub')];
    function updateTools(){
      if(!plan)return;
      const codes=chosen(),previous=val('instrument')||old?.instrument;
      const all=[...new Set(Object.values(plan.items).flatMap(it=>it.tools))];
      const available=all.filter(t=>codes.every(k=>plan.items[k].tools.includes(t)));
      const preferred=rubric()?'Rúbrica':previous;
      $('instrument').innerHTML=options([['','Selecciona un instrumento'],...available.map(t=>[t,t])],preferred);
      $('instrument').disabled=!!rubric();
    }
    function checks(ids){
      const recommended=ids||get('links',linkKey())?.codes||(suggestions[val('app')]||'').split(' ');
      $('checks').innerHTML=keys().map(k=>'<div class="criterion8"><label><input type="checkbox" value="'+k+'" '+(recommended.includes(k)?'checked':'')+'> '+k+(unit&&units().some(u=>u.ids.includes(k))?' ★':'')+'</label>'+criteria(k)+'</div>').join('');
      $('checks').onchange=updateTools;
      updateTools();
    }
    function purpose(){
      const locked=['Entrenamiento','Refuerzo'].includes(val('purpose'));
      $('include').disabled=locked;
      if(locked)$('include').checked=false;
      $('purpose').disabled=!!session()?.plan;
      const targetUnit=unit||session()?.plan?.unit||old?.unit;
      $('where').textContent='T'+term+' · '+(targetUnit?'Unidad '+targetUnit:'Sin unidad')+' · '+(plan?'PCC · La nota se pondera por criterio':blocks[+val('block')]+' · '+profile(name).weights[+val('block')]+' % del trimestre')+(locked?' · Solo práctica':'');
    }
    function summary(init=false){
      const ts=tasks(),s=session();
      $('summary').textContent=s?ts.length+' ejercicios · '+ts.filter(t=>t.first).length+' autónomos al primer intento · '+ts.filter(t=>t.help||t.hints||t.reveal).length+' con ayuda · '+ts.filter(t=>t.correct).length+' resueltos':'';
      if(s&&!init)$('title').value=(s.plan?.title||s.title)+(val('task')!==''?' · '+ts[0].prompt:'');
      checks(init?old?.codes:null);
    }
    function source(init=false){
      const s=session();
      $('task').innerHTML=options([['','Toda la sesión'],...(s?.tasks||[]).map((t,i)=>[i,(i+1)+' · '+(t.prompt||t.mode)])],init?old?.task:'');
      $('app').disabled=!!s;
      if(s){$('app').value=s.app;$('date').value=date(s.date);$('purpose').value=s.plan?.purpose||old?.purpose||'Formativa';}
      if(!init){$('include').checked=false;if(s)$('block').value=s.plan?.purpose==='Prueba'?'0':'1';if(!s){$('purpose').value='Formativa';$('title').value='';}}
      purpose();summary(init);
    }
    function levels(init=false){
      const r=rubric();$('score').disabled=!!r;
      $('items').innerHTML=r?r.items.map((it,i)=>'<div class="criterion8">'+select('row'+i,'Ítem '+(i+1),[['','Sin valorar'],...r.scale.map((n,j)=>[n,'Nivel '+(r.scale.length-j)+' · '+fmt(n)])],init?old?.ratings?.[i]:'')+'<details><summary>'+esc(it.label)+' · '+esc(it.codes.join(', '))+'</summary>'+esc(it.description)+'</details></div>').join(''):'';
      updateTools();
      if(!init&&r){const ids=r.items.flatMap(it=>it.codes);if(ids.length)checks(ids);}
    }
    source(true);levels(true);
    on('source',()=>source(),'onchange');on('task',()=>summary(),'onchange');on('app',()=>checks(),'onchange');on('rub',()=>levels(),'onchange');
    for(const id of ['block','purpose'])on(id,purpose,'onchange');
    on('link',async()=>{if(!val('app'))throw Error('Selecciona una aplicación.');await save('links',linkKey(),{codes:chosen()});say('Vínculo guardado para esta programación y contenido.');});
    current().forEach((m,i)=>on('edit'+i,()=>{editing=m.key;render();root.scrollIntoView();}));
    if(old){
      on('cancel',()=>{editing='';render();});
      on('archive',async()=>{if(confirm('¿Retirar esta evidencia del cálculo y del informe?')){await save('mark',editing,{...old,archived:true});editing='';render('Evidencia retirada.');}});
    }
    on('save',async()=>{
      const codes=chosen(),r=rubric(),s=session(),points={},ratings=r?.items.map((_,i)=>val('row'+i)===''?null:+val('row'+i))||[];
      const values=ratings.filter(n=>n!=null);
      if(r&&!values.length)throw Error('Valora al menos un ítem.');
      if(r)for(const k of codes){
        const matched=ratings.filter((n,i)=>n!=null&&(!r.items[i].codes.length||r.items[i].codes.includes(k)));
        if(!matched.length)throw Error('Revisa el criterio '+k+'. No tiene ítems valorados en esta rúbrica.');
        points[k]=avg(matched);
      }
      const score=r?avg(values):val('score')===''?null:+val('score');
      if(old?.source&&!s)throw Error('La sesión de origen no está disponible. Retira la evidencia si ya no procede.');
      const include=$('include').checked&&!$('include').disabled;
      if(s&&s.plan?.purpose==='Prueba'&&val('purpose')!=='Prueba')throw Error('Revisa la finalidad de la tarea.');
      if(!codes.length||!val('title').trim()||!val('date')||(include&&score==null)||score>10||score<0)throw Error('Revisa título, fecha, criterios y puntuación.');
      const ids=tasks().map(t=>t.id);
      if(include&&s&&marks(true).some(m=>m.key!==editing&&m.include&&m.source===s.code&&m.name===name&&m.ids?.some(id=>ids.includes(id))&&m.codes.some(k=>codes.includes(k))))throw Error('Ya se está evaluando este ejercicio para uno de esos criterios.');
      if(plan&&!val('instrument'))throw Error('Elige un instrumento común a los criterios seleccionados.');
      const value={instrument:plan?val('instrument'):undefined,area,name,term,unit:unit||s?.plan?.unit||old?.unit||0,grade,ref:profile(name).ref,source:s?.code||'',task:val('task'),ids,app:val('app'),title:val('title'),date:val('date'),purpose:val('purpose'),block:+val('block'),weight:+val('weight'),level:val('level'),score,note:val('note'),include,codes,points,ratings,rubric:r?.title,stage:r?.stage,summary:$('summary').textContent};
      await save('mark',editing||crypto.randomUUID(),value);editing='';render('Evidencia guardada.');
    });
  }
  let threshold=5,chosenApp='';
  function reference(n){
    const ref=profile(n).ref;
    return ref?'Referente individual · '+ref+'.º':planFor(n)?'PCC de ciclo':'Por instrumentos';
  }
  function chart(id){
    const rows=appTrend(history,id,unit);
    if(!rows.length)return '<p>Sin ejercicios individuales para esta aplicación y unidad.</p>';
    return '<div class="trend16">'+rows.map(r=>{
      const pct=Math.round(100*r.first/r.total);
      return '<div><strong>'+r.day.slice(5).split('-').reverse().join('/')+'</strong><span class="rail16"><i style="width:'+pct+'%"></i></span><b>'+pct+' %</b>'+
        '<small>'+r.first+' de '+r.total+' a la primera · '+r.correct+' resueltos · '+r.help+' con ayuda o solución</small></div>';
    }).join('')+'</div>';
  }
  function evolution(){
    const available=state.apps.filter(a=>inArea(a.id)&&appTrend(history,a.id,unit).length);
    if(!available.some(a=>a.id===chosenApp))chosenApp=available[0]?.id||'';
    $('body').innerHTML='<h2>Evolución de '+esc(name)+' · '+areas[area]+'</h2>'+
      '<p>Últimos ocho días con actividad por aplicación, dentro de las 300 sesiones individuales más recientes. Se aplica el filtro de unidad. El trimestre se reserva para las evidencias del cuaderno.</p>'+
      '<p>Las barras muestran el porcentaje resuelto al primer intento sin ayuda. Incluyen entrenamiento y refuerzo. No son calificaciones.</p>'+
      (available.length?select('trend','Aplicación',available.map(a=>[a.id,a.title]),chosenApp)+'<div id="bchart">'+chart(chosenApp)+'</div>':'<p>Aún no hay sesiones para esta selección.</p>')+
      btn('paper','Imprimir evolución');
    if(available.length)on('trend',()=>{chosenApp=val('trend');$('chart').innerHTML=chart(chosenApp);},'onchange');
    on('paper',()=>window.print());
  }
  function heatmap(){
    const ids=keys();
    const rows=people.map(({name:n},i)=>{
      const r=result(n,term);
      const cells=ids.map(k=>{
        const v=r.values?r.values[k]:result(n,term,k).mean;
        const label=band16(v,threshold);
        return '<td class="'+(v==null?'empty16':v<threshold?'watch16':'ready16')+'"><b>'+fmt(v)+'</b><br><small>'+label+'</small></td>';
      });
      return '<tr><td>'+btn('focus'+i,n)+'<br><small>'+reference(n)+'</small></td><td>'+(r.values?percent(r.coverage):'Por bloques')+'</td>'+cells.join('')+'</tr>';
    });
    $('body').innerHTML='<h2>Mapa de criterios · '+areas[area]+' · T'+term+(unit?' · U'+unit:'')+'</h2>'+
      '<p>Solo evidencias confirmadas. El umbral orienta la revisión y no modifica las calificaciones. Cada fila usa su referente. Elige un nombre para revisar el informe.</p>'+
      '<div class="grid8">'+input('cut','Umbral visual sobre 10',threshold,'type="number" min="0" max="10" step="0.5"')+'</div>'+
      '<div class="scroll8"><table><thead><tr><th>Alumno y referente</th><th>Cobertura PCC</th>'+ids.map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table></div>'+
      '<h3>Referente de '+esc(name)+'</h3><p>'+reference(name)+'</p>'+ids.map(k=>'<div class="criterion8"><b>'+esc(k)+'</b>'+criteria(k)+'</div>').join('');
    on('cut',()=>{if(!val('cut')||!$('cut').checkValidity())throw Error('Indica un umbral de 0 a 10 en pasos de 0,5.');threshold=+val('cut');heatmap();},'onchange');
    people.forEach((p,i)=>on('focus'+i,async()=>{
      name=p.name;grade=course(name);page=2;history=[];editing='';render();await loadHistory();
    }));
  }
  function individual(){
    const ref=profile(name).ref;
    const assessed=current().filter(m=>m.include&&!m.unavailable&&!['Entrenamiento','Refuerzo'].includes(m.purpose));
    const ids=keys().filter(k=>assessed.some(m=>m.codes.includes(k)));
    const header='<h3>'+reference(name)+'</h3><p>'+ids.length+' criterios con evidencias confirmadas · '+assessed.length+' evidencias evaluables</p>';
    if(!ref)return header;
    return header+'<p>Seguimiento individual por instrumentos. Los pesos del PCC ordinario no se aplican a este referente.</p>'+
      (ids.length?table(['Criterio','Concreción del referente','Evidencias','Media'],ids.map(k=>{
        const c=bank().criteria[k];
        const description=Object.values(c.detail||{}).map(v=>v[ref-1]).filter(Boolean).join(' · ')||c.cycles[ref<3?0:1];
        return [k,description,assessed.filter(m=>m.codes.includes(k)).length,fmt(result(name,term,k).mean)];
      })):'<p>Sin evidencias evaluables para este periodo.</p>');
  }
  function matrix(){
    const headers=['Alumno','Referente','Cobertura PCC','Media parcial','Ponderada',...keys()];
    function row(n){
      const r=result(n,term);
      return [n,reference(n),r.values?percent(r.coverage):'—',r.values&&r.coverage<100?fmt(r.partial):'—',fmt(r.official),...keys().map(k=>fmt(r.values?r.values[k]:result(n,term,k).mean))];
    }
    $('body').innerHTML='<h2>Matriz de '+esc(areas[area])+' · T'+term+'</h2><p>La cobertura indica qué porcentaje del PCC tiene evidencias. La media parcial usa solo esos criterios. La ponderada se muestra al cubrir el 100 %. Los perfiles por instrumentos conservan sus propios pesos. El guion indica que faltan datos.</p>'+table(headers,people.map(p=>row(p.name)))+
    '<h3>Exportar para Additio</h3><div class="grid8">'+select('who','Alumnado',[['','Toda la clase'],...people.map(p=>[p.name,p.name])],name)+select('code','Criterio',[['','Todos'],...keys().map(k=>[k,k])])+'</div><p>Solo se incluyen valoraciones confirmadas del periodo y unidad elegidos. El archivo de detalle distingue las ayudas.</p>'+btn('csv','CSV de calificaciones',true)+btn('detail','CSV de evidencias')+'<h3>Solo notas por criterio</h3>'+btn('additio','CSV para Additio',true)+btn('copy','Copiar tabla')+'<div id="bpreview"></div>';
    function transfer(){
      const k=val('code'),ids=k?[k]:keys();
      const names=people.map(p=>p.name).filter(n=>!val('who')||val('who')===n);
      const header=['Alumno',...ids.map(c=>areas[area]+' T'+term+(unit?' U'+unit:'')+' · '+c)];
      const rows=names.map(n=>[n,...ids.map(c=>fmt(result(n,term,c).mean))]);
      return [header,...rows];
    }
    function preview(){
      const rows=transfer();
      $('preview').innerHTML='<p>Comprueba el orden y los nombres antes de trasladar las notas. Las celdas sin evidencia se exportan vacías. Los ceros se conservan.</p>'+table(rows[0],rows.slice(1));
    }
    on('who',preview,'onchange');on('code',preview,'onchange');preview();
    on('additio',()=>{
      const rows=transfer();
      if(!rows.slice(1).some(row=>row.slice(1).some(v=>v!=='—')))throw Error('Selecciona criterios con valoraciones confirmadas.');
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob(['\ufeff'+delimited(rows)],{type:'text/csv;charset=utf-8'}));
      a.download='Additio-'+area+'-T'+term+'-U'+unit+'.csv';
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    });
    on('copy',async()=>{
      const rows=transfer();
      await navigator.clipboard.writeText(delimited(rows,'\t'));
      say('Tabla copiada con encabezados y nombres. Revisa las filas en tu hoja de cálculo.');
    });

    function download(detail){
      const k=val('code'),ns=people.map(p=>p.name).filter(n=>!val('who')||val('who')===n);
      const data=marks().filter(m=>m.include&&m.term===term&&ns.includes(m.name)&&(!k||m.codes.includes(k)));
      if(!data.length)throw Error('Todavía no hay evidencias evaluables para esta selección.');
      const rows=detail?[['Alumno','Área','Trimestre','Unidad','Fecha','Instrumento','Evidencia','Código de sesión','Criterio','Peso PCC (%)','Nota','Peso de evidencia','Autonomía y ayudas'],...data.flatMap(m=>m.codes.filter(c=>!k||c===k).map(c=>[m.name,areas[area],term,m.unit,m.date,instrument(m),m.title,m.source,c,fmt(planFor(m.name)?.items[c]?.weight),fmt(byCode(m,c)),m.weight,m.summary]))]:
        [k?['Alumno',areas[area]+' '+k]:headers,...ns.filter(n=>data.some(m=>m.name===n)).map(n=>k?[n,fmt(result(n,term,k).mean)]:row(n))];
      const csv=rows.map(r=>r.map(v=>'"'+String(v==='—'?'':v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n');
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download=areas[area]+'-T'+term+'-U'+unit+(detail?'-detalle':'')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
    on('csv',()=>download(false));on('detail',()=>download(true));
  }
  function report(){
    const p=profile(name),r=result(name,term),plan=planFor(name);
    function summary(title,s){
      return '<h3>'+title+' · '+percent(s.coverage)+' evaluado</h3><p>'+
        (s.official!=null?'Ponderada · '+fmt(s.official):s.coverage?'Media parcial · '+fmt(s.partial)+' sobre los criterios evaluados. Ponderada pendiente.':'Sin evidencias evaluables.')+'</p>'+
        table(['Competencia','Peso en el área','Peso evaluado en el área','Media de lo evaluado'],Object.entries(s.groups).map(([g,v])=>[ceName(g),percent(v.weight),percent(v.coverage),fmt(v.mean)]));
    }
    $('body').innerHTML='<h2>'+esc(name)+' · '+areas[area]+' · T'+term+(unit?' · U'+unit:'')+'</h2>'+
      individual()+(plan?summary('PCC del periodo',r)+(unit?'':summary('Curso completo',pccResult(plan,marks().filter(m=>m.name===name)))):'<p>'+blocks.map((b,i)=>b+' ('+p.weights[i]+' %) · '+fmt(r.parts[i])).join(' &nbsp; / &nbsp; ')+'</p><h3>Ponderada · '+(r.official==null?'Pendiente de evidencias':fmt(r.official))+'</h3>')+
      table(['Criterio','T1','T2','T3','Observaciones de T'+term],keys().filter(k=>plan||marks().some(m=>m.name===name&&m.codes.includes(k))).map(k=>[plan?k+' · '+percent(plan.items[k].weight):k,...[1,2,3].map(t=>fmt(result(name,t,k).mean)),current().filter(m=>m.codes.includes(k)).map(m=>[m.level,m.note].filter(Boolean).join(' · ')).filter(Boolean).join(' / ')]))+
      '<h3>Evidencias</h3>'+table(['Fecha','Actividad','Instrumento','Criterios','Nivel','Nota','Registro'],current().map(m=>[m.date,m.title,instrument(m),m.codes.join(', '),m.level,fmt(m.score),m.unavailable?'Origen excluido o retirado':m.include?'Evaluación':'Seguimiento']))+btn('print','Imprimir o guardar PDF',true);
    const trend=state.apps.filter(a=>inArea(a.id)&&appTrend(history,a.id,unit).length);
    if(trend.length)$('body').insertAdjacentHTML('beforeend','<h3>Práctica por aplicación</h3><p>Aciertos a la primera sin ayuda. Últimos ocho días activos de cada app en la unidad seleccionada, sin filtro trimestral ni efecto en la nota.</p>'+trend.map(a=>'<section class="print16"><h4>'+esc(a.title)+'</h4>'+chart(a.id)+'</section>').join(''));
    on('print',()=>window.print());
  }
  function attachCurriculumImporter(box,isUpdate=false){
    box.innerHTML=(isUpdate?'<h3>Actualizar banco curricular privado</h3>':'<h3 style="margin-top:16px;">Importar banco curricular (JSON)</h3>')
      +'<p class="dash-sub" style="margin:4px 0 10px;">Sube tu archivo JSON privado con criterios y rúbricas (formato <code>{ M, L, rubrics }</code> o claves <code>2627-0</code>..<code>2627-6</code>). Se guarda solo en tu base privada.</p>'
      +'<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">'
      +'<input type="file" class="bCurFile" accept=".json,application/json">'
      +'<button type="button" class="btn btn-primary btn-sm bCurImport">Importar banco JSON</button>'
      +'<button type="button" class="btn btn-sm bCurTpl">Descargar plantilla ejemplo</button>'
      +'</div><p class="bCurMsg" role="status" style="margin-top:8px;"></p>';
    const fileInput=box.querySelector('.bCurFile');
    const importBtn=box.querySelector('.bCurImport');
    const tplBtn=box.querySelector('.bCurTpl');
    const msgEl=box.querySelector('.bCurMsg');
    tplBtn.onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([JSON.stringify(sample(),null,2)],{type:'application/json'}));
      a.download='banco-curricular-plantilla.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
    importBtn.onclick=async()=>{
      const file=fileInput.files?.[0];
      if(!file){msgEl.textContent='Selecciona primero un archivo JSON.';return;}
      if(isUpdate&&!confirm('¿Sustituir el banco curricular actual por este archivo JSON? Tus evidencias ya guardadas se conservan.'))return;
      importBtn.disabled=true;
      msgEl.textContent='Validando e importando banco curricular…';
      try{
        const parsed=JSON.parse(await file.text());
        const res=await request('book',{kind:'curriculum',key:'import',value:parsed});
        const st=res.imported||{};
        msgEl.textContent='Banco importado: '+(st.criteriaM||0)+' criterios de Matemáticas, '+(st.criteriaL||0)+' de Lengua y '+(st.rubrics||0)+' rúbricas.';
        await window.openBook(state,planner);
      }catch(err){
        msgEl.textContent=err.message||'No se pudo importar el archivo JSON.';
      }finally{
        importBtn.disabled=false;
      }
    };
  }
  function settings(){
    const p=profile(name),plan=catalog.pcc?.[area];
    const matched=plan&&keys().every(k=>plan.items[k])&&Object.keys(plan.items).length===keys().length;
    $('body').innerHTML='<h2>Referente de '+esc(name)+' · '+areas[area]+'</h2><div class="grid8">'+select('ref','Programación individual',list([matched?'Ordinaria · PCC':'Ordinaria · instrumentos','Adaptada · 1.º','Adaptada · 2.º','Adaptada · 3.º']),p.ref)+'</div><div class="grid8" id="bweights">'+blocks.map((s,i)=>input('w'+i,s+' (%)',p.weights[i],'type="number" min="0" max="100"')).join('')+'</div><p id="bhelp"></p>'+btn('profile','Guardar referente',true)+
    (matched?'<h3>PCC · '+areas[area]+(demo?' · datos de ejemplo':'')+'</h3><p>El peso de cada criterio ya forma parte del 100 % del área. Cada competencia agrupa sus criterios.</p>'+pccTable(plan):'<p>Sin PCC compatible para este banco. Se usan los pesos por instrumento.</p>')+
    '<h3>Banco de rúbricas</h3>'+[...catalog.rubrics,...records.filter(r=>r.kind==='rubric').map(r=>r.value)].filter(r=>r.area===area).map(r=>'<details><summary>'+esc(r.title)+' · '+(r.stage===1?'Adaptada':r.stage===2?'2.º ciclo':'Personal')+' · '+r.scale.map(fmt).join(' / ')+'</summary>'+r.items.map(it=>'<p>'+esc(it.description)+'</p>').join('')+'</details>').join('')+
    '<h3>Crear rúbrica personal</h3><div class="grid8">'+input('rt','Nombre','')+input('scale','Puntos de mayor a menor, separados por espacios','10 8 6 5 0')+'</div><label>Un indicador por línea. Puedes añadir criterios después de | <textarea placeholder="Explica la estrategia | 2.1 2.2" id="brit"></textarea></label>'+btn('new','Añadir rúbrica')+
    (demo?'':'<details style="margin-top:20px;"><summary style="cursor:pointer;font-weight:700;">Actualizar banco curricular privado (JSON)</summary><div id="bCurBox"></div></details>');
    if(!demo&&$('CurBox'))attachCurriculumImporter($('CurBox'),true);
    function switchProfile(){
      const ordinary=matched&&!+val('ref');
      $('weights').style.display=ordinary?'none':'grid';
      $('help').textContent=ordinary?'La evaluación ordinaria aplica los porcentajes del PCC. Cada evidencia se pondera dentro de su criterio.':'Los pesos por instrumento se aplican a todos los trimestres del área.';
    }
    switchProfile();
    on('ref',()=>{
      defaults(+val('ref')).forEach((w,i)=>$('w'+i).value=w);
      switchProfile();
    },'onchange');
    on('profile',async()=>{
      const weights=blocks.map((_,i)=>+val('w'+i));
      if(weights.reduce((a,b)=>a+b,0)!==100)throw Error('Los pesos deben sumar 100.');
      await save('profile8',area+'|'+name,{ref:+val('ref'),weights});render('Referente guardado.');
    });
    on('new',async()=>{
      const title=val('rt').trim(),scale=val('scale').trim().split(/\s+/).map(s=>Number(s.replace(',','.')));
      const items=val('rit').split('\n').filter(s=>s.trim()).map(s=>{
        const [label,c='']=s.split('|');
        return {label,description:label,codes:c.trim().split(/\s+/).filter(Boolean)};
      });
      if(!title||!items.length||items.some(it=>!it.label.trim()||it.codes.some(c=>!keys().includes(c)))||scale.length<2||scale.some((v,i)=>!Number.isFinite(v)||v<0||v>10||(i&&v>=scale[i-1])))throw Error('Revisa la escala descendente, los indicadores y sus criterios.');
      await save('rubric',crypto.randomUUID(),{title,scale,items,area,stage:0});render('Rúbrica disponible en Evidencias.');
    });
  }
  function reinforce(){
    const rules=get('rules','all')||{min:5,cuts:[40,60,80,90]},groups=new Map();
    for(const s of [...history].reverse()){
      if(!inArea(s.app))continue;
      for(const t of s.tasks){
        const mode=s.plan?.topic||t.mode,level=s.plan?.level||t.level,key=JSON.stringify([s.app,mode,level,s.plan?.tables]);
        if(!groups.has(key))groups.set(key,{app:s.app,title:s.title,mode,level,tables:s.plan?.tables,entries:[],step:0});
        const g=groups.get(key),day=Date.parse(date(s.date));
        g.entries.push({...t,day});
        if(!t.first){g.step=0;g.due=day+86400000;g.last=t;}
        else if(day>=g.due&&g.step<3){g.step++;g.due=day+[1,3,7,0][g.step]*86400000;}
      }
    }
    const now=Date.parse(today());
    const all=[...groups.values()].map(g=>{
      const recent=g.entries.slice(-Math.max(20,rules.min)),rate=100*recent.filter(t=>t.first).length/recent.length;
      const band=recent.length<rules.min?-1:rules.cuts.filter(n=>rate>=n).length;
      return {...g,rate,band,dueNow:g.last&&g.step<3&&g.due<=now};
    }).sort((a,b)=>Number(!!b.dueNow)-Number(!!a.dueNow)||a.rate-b.rate);
    const daily=all.find(g=>g.dueNow&&g.band>=0)||all.find(g=>!g.last&&g.band>=0);
    $('body').innerHTML='<h2>Cuaderno de errores · '+esc(name)+'</h2><p>Historial individual del área, hasta 300 sesiones de todos los periodos. Se mide el acierto autónomo al primer intento en los últimos '+Math.max(20,rules.min)+' ejercicios por contenido y nivel. Repasos al cabo de 1, 3 y 7 días. Un nuevo error reinicia el ciclo.</p>'+
    '<details><summary>Ajustar recomendaciones de la clase</summary><div class="grid8">'+input('min','Mínimo de ejercicios',rules.min,'type="number"')+rules.cuts.map((n,i)=>input('cut'+i,['Apoyo','Práctica','Consolidación','Ampliación'][i]+' desde (%)',n,'type="number"')).join('')+'</div>'+btn('rules','Guardar umbrales')+'</details>'+
    '<h3>Reto de hoy</h3><p>'+esc(daily?daily.title+' · '+daily.mode+' · 5 ejercicios propuestos':'Sin propuestas pendientes con datos suficientes.')+'</p><div id="bQR"></div>'+
    (all.length?'':'<p>Aún no hay ejercicios individuales en esta área.</p>')+
    all.map((g,i)=>{
      const topics=window.Retos.topics[g.app]||[],n=g.entries.filter(t=>!t.first).length;
      return '<article><h3>'+esc(g.title)+' · '+esc(g.mode)+' · '+esc(g.level)+'</h3><p>'+fmt(g.rate)+' % · '+(g.band<0?'Faltan datos': ['Apoyo intensivo','Apoyo','Práctica','Consolidación','Ampliación'][g.band])+' · '+n+' por revisar de '+g.entries.length+' · '+(!g.last?'Sin errores':g.step===3?'Repaso completado':g.dueNow?'Repasar hoy':'Próximo repaso '+date(g.due))+'</p>'+
      (g.last?'<details><summary>Ver errores y correcciones</summary>'+table(['Fecha','Ejercicio','Respuesta inicial','Resultado'],g.entries.filter(t=>!t.first).reverse().map(t=>[date(t.day),t.prompt,t.error||'—',t.reveal?'Solución vista':t.help?'Con ayuda':t.correct?'Corregido':'Pendiente']))+'</details>':'')+
      (topics.length?'<div class="grid8">'+select('topic'+i,'Contenido para la nueva serie',topics.map(t=>[t,t]),g.mode)+select('lvl'+i,'Nivel de partida',[1,2,3,4].map(v=>[v,v+'.º']),Math.max(1,Math.min(4,(parseInt(g.level)||grade)+(g.band===0?-1:g.band===4?1:0))))+'</div>'+btn('send'+i,g===daily?'Asignar reto de hoy':'Asignar refuerzo',g===daily):'')+'</article>';
    }).join('');
    on('rules',async()=>{
      const min=+val('min'),cuts=rules.cuts.map((_,i)=>+val('cut'+i));
      if(!Number.isInteger(min)||min<2||min>50||cuts.some((v,i)=>!Number.isInteger(v)||v<1||v>100||(i&&v<=cuts[i-1])))throw Error('Indica un mínimo de 2 a 50 y cuatro porcentajes crecientes.');
      await save('rules','all',{min,cuts});render('Recomendaciones actualizadas.');
    });
    all.forEach((g,i)=>{
      if(!$('send'+i))return;
      on('send'+i,async()=>{
        const key=crypto.randomUUID(),topic=val('topic'+i),person=name;
        const value={app:g.app,topic,title:'Reto · '+topic,level:+val('lvl'+i),count:5,tables:g.tables||[],hints:true,reveal:true,purpose:'Refuerzo',unit};
        await planner({kind:'template',key,value});
        const {sessions}=await planner({kind:'assign',key,value:[person]});
        const code=sessions[0].code,url=location.origin+'/codigo/'+encodeURIComponent(code);
        $('QR').innerHTML='<article><b>'+esc(person)+' · '+esc(topic)+' · '+esc(code)+'</b><p>Se respetan los ajustes individuales de Tareas y apoyos.</p>'+(demo?'Simulación':window.renderQrSvg(url,150)+'<p><a href="'+esc(url)+'" target="_blank" rel="noopener">Abrir reto</a></p>')+'</article>';
        $('QR').scrollIntoView({block:'center'});
      });
    });
  }
  try{
    ({catalog,records}=demo?{catalog:sample(),records:[]}:await request('book'));
    if(demo){
      for(const [index,person] of people.entries()){
        for(const subject of ['M','L']){
          if(index===1)records.push({kind:'profile8',key:subject+'|'+person.name,value:{ref:2,weights:[40,40,20]}});
          Object.keys(catalog[subject].criteria).slice(0,3).forEach((code,i)=>{
            records.push({kind:'mark',key:'sample-'+subject+index+i,value:{area:subject,term:1,unit:1,name:person.name,include:true,
              date:today(),block:i,weight:1,codes:[code],title:'Ejemplo '+(i+1),score:[8,4,7][(i+index)%3],purpose:'Formativa'}});
          });
        }
      }
    }
    if(!catalog){
      root.innerHTML='<section class="panel" style="max-width:760px;">'
        +'<div class="panel-head"><div><h2>Cuaderno curricular privado no cargado</h2>'
        +'<p class="dash-sub">El banco de criterios y rúbricas privado no se incluye en el repositorio público por privacidad.</p></div></div>'
        +'<p style="margin:0 0 14px;line-height:1.6;">Puedes importar tu archivo JSON curricular aquí mismo (sin tocar SQL), o explorar <strong>Evaluación, refuerzo espaciado y pasaporte</strong> con datos ficticios.</p>'
        +'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">'
        +'<a class="btn btn-sm" href="/demostracion">Abrir modo demostración ↗</a>'
        +'<button type="button" class="btn btn-sm" id="bTryDemoHere">Probar ejemplo aquí (sin guardar)</button>'
        +'</div><div id="bCurEmptyBox" style="padding-top:12px;border-top:1px solid var(--border-subtle,#d7dfd4);"></div></section>';
      const tryBtn=root.querySelector('#bTryDemoHere');
      if(tryBtn)tryBtn.onclick=()=>window.openBook({...state,students:['Ejemplo A','Ejemplo B'],demo:true},planner);
      const curBox=root.querySelector('#bCurEmptyBox');
      if(curBox)attachCurriculumImporter(curBox,false);
      return;
    }
    await loadHistory();
  }catch(err){say(err.message);}
};
})();
