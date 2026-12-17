(() => {
  const request = async body => {
    const res = await fetch('/api/teacher/planning',body ? {method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)} : {cache:'no-store'});
    const data=await res.json();
    if(!res.ok) throw Error(data.error || 'No se pudo guardar.');
    return data;
  };
  window.planRequest=request;
  const $=id=>document.getElementById(id);
  const options=(select,items)=>select.replaceChildren(...items.map(([v,t])=>new Option(t,v)));
  const level=['Según tarea','1.º','2.º','3.º','4.º'].map((t,i)=>[i,t]);
  const check=(name,t)=>'<label><input type="checkbox" name="'+name+'"> '+t+'</label>';
  const dates=['start','end'];
  const local=d=>new Date(Date.parse(d)-new Date(d).getTimezoneOffset()*60000).toISOString().slice(0,16);
  function fill(form,v) {
    for(const el of form.elements) {
      if(!el.name) continue;
      const x=v[el.name];
      if(el.type==='checkbox') el.checked=!!x;
      else el.value=dates.includes(el.name) && x ? local(x) : x ?? el.defaultValue ?? '';
    }
  }
  function read(form) {
    const v=Object.fromEntries(new FormData(form));
    for(const k of dates) if(v[k]) v[k]=new Date(v[k]).toISOString();
    if(v.app==='detectives-lectura'){
      v.workshop=Number(v.workshop)||0;v.round=Number(v.round)||1;
      v.topic=v.workshop?window.Detectives[v.workshop-1].name:'Inferencias breves';
    }
    return v;
  }
  window.openPlanner=async (state,notice,reload,request=window.planRequest)=>{
    const root=$('tab-planes');
    let records;
    try { ({records}=await request()); }
    catch(e){root.textContent=e.message; return;}
    const people=state.students.map(s=>typeof s==='string'?{name:s}:s);
    const apps=state.apps.filter(a=>a.builtIn && window.Retos.topics[a.id]);
    root.innerHTML=`
      <style>
      #tab-planes [hidden]{display:none!important}
      #tab-planes .gridP{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(215px,100%),1fr));gap:16px;margin:18px 0}
      #tab-planes label{display:block;font-weight:600;line-height:1.55}
      #tab-planes :is(select,input:not([type=checkbox])){display:block;width:100%;padding:11px;border:1px solid #aebdbc;border-radius:10px;font:inherit;background:white;color:#163834}
      #tab-planes input[type=checkbox]{width:19px;height:19px;vertical-align:middle;accent-color:#146659}
      #tab-planes button{margin:5px 5px 5px 0}
      #tab-planes h2{margin-bottom:10px}
      #tab-planes .qr-card{background:white;color:#123733;border-radius:14px;padding:14px;text-align:center;break-inside:avoid}
      #tab-planes .qr-card svg{display:block;margin:auto;max-width:100%}
      @media print{#tab-planes:has(.qr-card)>:not(#links){display:none!important}}
      </style>
      <section class="panel"><h2>Preparar una tarea guiada</h2>
      <p>Ejercicios breves con opciones de respuesta. Las actividades originales siguen disponibles en el portal.</p>
      <div class="gridP"><label>Mis plantillas<select id="presets"></select></label></div>
      <form id="planForm">
      <div class="gridP">
      <label>Título<input name="title" maxlength="80" required placeholder="Tablas del viernes"></label>
      <label>Aplicación<select name="app"></select></label>
      <label id="typeReading">Modalidad de lectura<select name="workshop"></select></label>
      <label id="roundReading">Ronda<select name="round"></select></label>
      <div id="stopsReading">${check('prediction','Anticipa y comprueba')}${check('proof','Subrayar pruebas')}${check('intruder','Frase intrusa')}${check('rebuild','Reconstruir el texto')}${check('compare','Comparar dos lecturas')}${check('pause','Pausa tras el segundo párrafo')}${check('deepen','Reto final de interpretación')}</div>
      <label id="topicP">Contenido<select name="topic"></select></label>
      <label>Nivel<select name="level"></select></label>
      <label id="tablesRow">Tablas del 1 al 10<input placeholder="2, 3, 5 o vacío según nivel" name="tables" pattern="(10|[1-9])( *, *(10|[1-9]))*"></label>
      <label>Finalidad<select name="purpose"><option>Entrenamiento</option><option>Refuerzo</option><option>Inicial</option><option>Formativa</option><option>Prueba</option></select></label>
      <label>Unidad · 0 sin asignar<input type="number" min="0" max="12" value="0" name="unit"></label>
      <label>Ejercicios<input name="count" type="number" min="1" max="50" value="10" required></label>
      <label>Minutos · 0 sin límite<input name="minutes" type="number" min="0" max="120" value="0" required></label>
      <label>Desde · opcional<input name="start" type="datetime-local"></label>
      <label>Hasta · opcional<input name="end" type="datetime-local"></label>
      ${check('adaptive','Ajustar dificultad y retomar retos con errores o ayuda dentro de la ronda')}${check('directed','Mostrar solo las tareas en este dispositivo')}
      ${check('hints','Permitir pistas')}${check('reveal','Mostrar solución tras un error')}
      </div>
      <p>Sin fecha final se aplican las ${Number(state.config.sessionTtlHours)||8} horas de sesión desde el inicio. Los cambios se aplican a nuevas asignaciones.</p>
      <button class="btn" type="button" id="previewP">Probar sin registrar</button>
      <button class="btn" type="submit">Guardar plantilla</button>
      <button class="btn" id="duplicatePlan" type="button">Duplicar</button>
      <h2 style="margin-top:24px">Asignar a la clase</h2>
      <div id="courseP"></div><div class="gridP" id="whoP"></div>
      <button class="btn btn-primary" type="submit" id="issueP">Guardar y generar QR individuales</button>
      </form></section>
      <div role="status" id="resultP"></div><div id="links" class="gridP"></div>
      <section class="panel"><h2>Apoyos individuales</h2>
      <p>El perfil se aplica a nuevas tareas guiadas. En actividades originales individuales se aplican los ajustes de lectura compatibles. Los niveles solo aparecen aquí.</p>
      <div class="gridP"><label>Alumno o alumna<select id="profileName"></select></label></div>
      <form id="prefs"><div class="gridP">
      <label>Matemáticas<select name="math"></select></label><label>Lengua<select name="language"></select></label>
      <label>Ejercicios · 0 según tarea<input type="number" name="count" min="0" max="50" value="0"></label>
      <label>Minutos adicionales<input type="number" name="extra" min="0" max="60" value="0"></label>
      <label>Máximo de opciones de respuesta<select name="choices"></select></label><label>Texto<select name="size"></select></label>
      ${check('spacing','Mayor espaciado')}${check('speak','Leer automáticamente')}${check('simple','Instrucciones breves')}
      ${check('visual','Apoyo visual')}${check('gradual','Pistas progresivas si están permitidas')}${check('calm','Reducir movimiento')}
      </div><button class="btn btn-primary">Guardar apoyos</button><span id="prefMessage" role="status"></span></form></section>`;
    if(!state.demo){
      const backup=document.createElement('section');
      backup.className='panel';
      backup.innerHTML='<h2>Copia de tareas y apoyos</h2><p>El archivo incluye nombres y preferencias. Guárdalo en un lugar privado. La recuperación añade plantillas y perfiles ausentes para alumnos de tu lista. Conserva los ya guardados. Las respuestas y sesiones se exportan aparte desde el resumen.</p><button class="btn" type="button">Descargar copia</button><label>Recuperar copia JSON<input type="file" accept=".json,application/json"></label><p role="status"></p>';
      root.append(backup);
      backup.querySelector('button').onclick=async()=>{
        try{
          const data=(await request()).records.filter(r=>['profile','template'].includes(r.kind));
          const link=document.createElement('a');
          link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'mi-aula-v1',data})],{type:'application/json'}));
          link.download='tareas-apoyos-'+new Date().toISOString().slice(0,10)+'.json';
          link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000);
        }catch(e){backup.lastElementChild.textContent=e.message;}
      };
      backup.querySelector('input').onchange=async e=>{
        const file=e.target.files[0];if(!file)return;
        try{
          const data=JSON.parse(await file.text());
          if(data.format!=='mi-aula-v1')throw Error('Copia no reconocida.');
          if(!confirm('¿Añadir las plantillas y perfiles que faltan?'))return;
          const {added}=await request({kind:'restore',key:'backup',value:data.data});
          await window.openPlanner(state,notice,reload);
          notice('Registros recuperados · '+added);
        }catch(err){backup.lastElementChild.textContent=err.message;}
      };
    }
    if(!state.demo)window.mountStudy(root,people,apps,request);
    const form=$('planForm'), f=form.elements, prefs=$('prefs'), pp=prefs.elements, select=$('presets');
    const list=()=>options(select,[['','Nueva tarea'],...records.filter(r=>r.kind==='template').map(r=>[r.key,r.value.title])]);
    list();
    options(f.app,apps.map(a=>[a.id,a.title]));
    options(f.level,level.slice(1));
    const note=document.createElement('small');
    note.textContent='Elige la lectura. Hasta 5 preguntas cerradas y 3 escritas para revisión. Los niveles 1 y 2 empiezan con frases cortas. Cada párrafo se puede ajustar.';
    f.topic.after(note);
    options(f.workshop,[[0,'Inferencias breves'],...window.Detectives.map((g,i)=>[i+1,g.name])]);
    options(f.round,Array.from({length:6},(_,i)=>[i+1,'Ronda '+(i+1)]));
    function setReading(){
      const reading=f.app.value==='lectura', detectives=f.app.value==='detectives-lectura', workshop=detectives&&Number(f.workshop.value)>0;
      if(!f.round.value)f.round.value='1';
      if(!f.workshop.value)f.workshop.value='0';
      $('typeReading').hidden=f.workshop.disabled=!detectives;
      $('roundReading').hidden=f.round.disabled=!workshop;
      $('stopsReading').hidden=f.proof.disabled=f.prediction.disabled=f.intruder.disabled=f.rebuild.disabled=f.compare.disabled=f.pause.disabled=f.deepen.disabled=!reading||workshop;
      $('topicP').hidden=f.topic.disabled=detectives;
      const guided=reading||workshop;
      f.adaptive.disabled=guided||f.purpose.value==='Prueba';
      f.adaptive.parentElement.hidden=guided;
      f.count.max=guided?5:50;
      if(guided&&+f.count.value>5)f.count.value=5;
    }
    const topics=()=>{
      const reading=f.app.value==='lectura';
      note.hidden=!reading;setReading();
      options(f.topic,(window.Retos.topics[f.app.value]||[]).map(t=>[t,t]));
      $('tablesRow').hidden=!['penaltis-tablas','entrenamiento-tablas'].includes(f.app.value);
      f.tables.disabled=$('tablesRow').hidden;
    };
    let suggested='';
    function suggestTitle(){
      const previous=records.find(r=>r.kind==='template'&&r.key===select.value)?.value;
      const automatic=!f.title.value.trim()||f.title.value===suggested||f.title.value===previous?.title;
      if(previous&&previous.app!==f.app.value)select.value='';
      suggested=f.app.value==='lectura'?f.topic.value:f.app.value==='detectives-lectura'?Number(f.workshop.value)?window.Detectives[f.workshop.value-1].name+' · Ronda '+f.round.value:'Inferencias breves':'';
      if(automatic)f.title.value=suggested;
    }
    f.workshop.onchange=f.round.onchange=()=>{setReading();suggestTitle();};
    f.purpose.onchange=setReading;
    f.app.onchange=()=>{f.workshop.value='0';topics();suggestTitle();};
    f.topic.onchange=()=>{if(f.app.value==='lectura')suggestTitle();};
    select.onchange=()=>{
      const v=records.find(r=>r.kind==='template'&&r.key===select.value)?.value;
      suggested=''; form.reset(); f.level.value=3; f.hints.checked=true;
      if(v) f.app.value=v.app;
      topics();
      if(v) fill(form,{purpose:'Entrenamiento',unit:0,...v});
      if(!f.topic.value)f.topic.selectedIndex=0;
      setReading();f.purpose.onchange();
    };
    select.onchange();
    $('duplicatePlan').onclick=()=>{select.value=''; f.title.value=(f.title.value+' · Copia').slice(0,80); f.title.focus();};
    for(const student of people){
      const label=document.createElement('label'), box=document.createElement('input');
      box.type='checkbox'; box.value=student.name; box.dataset.group=student.course||'';
      label.append(box,' '+student.name); $('whoP').append(label);
    }
    const boxes=()=>[...$('whoP').querySelectorAll('input')];
    for(const course of ['Todos',...new Set(people.map(s=>s.course).filter(Boolean)),'Ninguno']){
      const b=document.createElement('button'); b.type='button'; b.className='btn'; b.textContent=course;
      b.onclick=()=>boxes().forEach(x=>x.checked=course==='Todos'||x.dataset.group===course);
      $('courseP').append(b);
    }
    $('previewP').onclick=()=>{
      if(!form.reportValidity())return;
      const v=read(form);
      const chosen=boxes().filter(x=>x.checked);
      const pref=chosen.length===1 ? records.find(r=>r.kind==='profile' && r.key===chosen[0].value)?.value : null;
      const area=apps.find(a=>a.id===v.app)?.area;
      const p={...v,tables:(v.tables||'').split(',').map(Number).filter(Boolean),
        count:Number(pref?.count)||Number(v.count),choices:Number(pref?.choices)||4,
        level:Number(/Lengua/i.test(area)?pref?.language:pref?.math)||Number(v.level),
        minutes:Number(v.minutes)?Number(v.minutes)+Number(pref?.extra||0):0,
        size:Number(pref?.size)||100,speak:!!pref?.speak,gradual:!!pref?.gradual,
        simple:!!pref?.simple,spacing:!!pref?.spacing,visual:!!pref?.visual,calm:!!pref?.calm};
      if(v.app==='lectura'||v.workshop)p.count=Math.min(5,Number(v.count),p.count);
      sessionStorage.setItem('muestra-aula',JSON.stringify(p));
      const dialog=document.createElement('dialog');
      dialog.style.cssText='width:min(920px,94vw);height:88vh;border:0;border-radius:20px;padding:12px';
      dialog.innerHTML='<button class="btn" type="button">Cerrar vista previa</button><iframe title="Tarea sin registro" style="border:0;width:100%;height:90%" src="/apps/guia/?libre=1&amp;prueba=1"></iframe>';
      document.body.append(dialog);
      dialog.querySelector('button').onclick=()=>dialog.close();
      dialog.onclose=()=>{dialog.remove();sessionStorage.removeItem('muestra-aula');};
      dialog.showModal();
    };
    form.onsubmit=async e=>{
      e.preventDefault();
      const names=boxes().filter(x=>x.checked).map(x=>x.value);
      const assign=e.submitter===$('issueP');
      const status=$('resultP');
      if(assign&&!names.length) {status.textContent='Selecciona participantes.';return;}
      const key=select.value||crypto.randomUUID();
      const value=read(form);
      value.tables=(value.tables||'').split(',').map(Number).filter(Boolean);
      $('issueP').disabled=true;
      try{
        await request({kind:'template',key,value});
        records=records.filter(r=>r.kind!=='template'||r.key!==key);
        records.push({kind:'template',key,value}); list(); select.value=key;
        status.textContent='Plantilla guardada.';
        if(!assign) return;
        const {sessions}=await request({kind:'assign',key,value:names});
        $('links').replaceChildren();
        for(const s of sessions){
          const card=document.createElement('div'), a=document.createElement('a');
          card.className='qr-card'; a.href=location.origin+'/codigo/'+encodeURIComponent(s.code);
          a.textContent=s.name+' · '+s.code; a.target='_blank';
          card.innerHTML=window.renderQrSvg(a.href,156); card.append(a); $('links').append(card);
        }
        if(state.demo) {status.textContent='Simulación terminada. Los QR son de muestra.';return;}
        status.textContent=sessions.length+' tareas preparadas. Usa Imprimir informe para obtener los QR.';
        await reload();
      }catch(err){status.textContent=err.message;}
      finally{$('issueP').disabled=false;}
    };
    const student=$('profileName');
    options(student,people.map(s=>[s.name,s.name]));
    options(pp.math,level); options(pp.language,level);
    options(pp.size,[[100,'Normal'],[125,'Grande'],[150,'Muy grande']]);
    options(pp.choices,[2,3,4,5].map(x=>[x,x]));
    student.onchange=()=>{
      const v=records.find(r=>r.kind==='profile'&&r.key===student.value)?.value;
      fill(prefs,v||{math:0,language:0,size:100,choices:4,count:0,extra:0});
      $('prefMessage').textContent='';
    };
    student.onchange();
    prefs.onsubmit=async e=>{
      e.preventDefault();
      const row={kind:'profile',key:student.value,value:read(prefs)};
      try{
        await request(row);
        records=records.filter(r=>r.kind!=='profile'||r.key!==row.key);
        records.push(row); $('prefMessage').textContent=' Apoyos guardados.';
      }catch(err){$('prefMessage').textContent=err.message;}
    };
  };
})();
