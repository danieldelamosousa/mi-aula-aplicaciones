(()=>{
  const $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
  const action=(id,label)=>'<button type="button" class="btn btn-sm" id="'+id+'">'+label+'</button>';
  const duration=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
  let timer,refresh,ctx;
  function bell(){
    try{
      ctx ||=new AudioContext();ctx.resume();
      const tone=ctx.createOscillator(),gain=ctx.createGain();
      tone.connect(gain);gain.connect(ctx.destination);
      gain.gain.value=.1;gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.8);
      tone.frequency.value=740;tone.start();tone.stop(ctx.currentTime+.8);
    }catch{}
  }
  window.stopStations=()=>{clearInterval(timer);clearInterval(refresh);};
  window.openStations=async(state,request=window.planRequest)=>{
    clearInterval(timer);clearInterval(refresh);
    const root=$('tab-turnos');
    const names=state.students.map(s=>s.name||s);
    const {records}=await request();
    const templates=records.filter(r=>r.kind==='template');
    const rooms=records.filter(r=>r.kind==='room').sort((a,b)=>b.value.created-a.value.created);
    root.innerHTML=`
      <section class="panel station-form">
        <h2>Estaciones de aprendizaje</h2>
        <p>Prepara de dos a seis estaciones. Cada grupo avanza una posición cuando suena el aviso.</p>
        <div class="st-row"><label>Rotación guardada<select id="chooseRoom"><option value="">Nueva rotación</option>
          ${rooms.map(r=>'<option value="'+esc(r.key)+'">'+esc(r.value.title)+' · '+new Date(r.value.created).toLocaleDateString('es-ES')+'</option>').join('')}</select></label>
        </div>
        <div id="newRoom">
          <div class="st-row">
            <label>Nombre<input id="roomTitle" maxlength="70" value="Estaciones de hoy"></label>
            <label>Estaciones<select id="stationCount">${[2,3,4,5,6].map(n=>'<option '+(n===3?'selected':'')+'>'+n+'</option>').join('')}</select></label>
            <label>Minutos por ronda<input id="turnMinutes" type="number" value="12" min="1" max="60"></label>
          </div>
          <div id="stepList"></div>
          <h3>Grupos</h3>
          <p>Elige quién participa y su grupo inicial. Puedes colocar a varias personas en el mismo grupo.</p>
          <div class="st-buttons">${action('randomize','Mezclar')}${action('solo','Individual')}${action('pairs','Parejas')}${action('triples','Tríos')}</div>
          <div id="groupList" class="st-row"></div>
          <button type="button" class="btn btn-primary" id="prepareRoom">Preparar rotación y códigos</button>
        </div>
      </section>
      <p role="status" id="stationMsg"></p>
      <section class="panel" id="stationBoard" hidden></section>
      <section class="panel" id="stationDetails" hidden></section>`;
    const msg=t=>$('stationMsg').textContent=t;
    const count=()=>Number($('stationCount').value);
    const choices=()=>Array.from($('groupList').querySelectorAll('select'));
    function groups(size=0,mix=false){
      const ids=names.map((_,i)=>i);
      if(mix)for(let i=ids.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
      $('groupList').innerHTML=names.map((n,i)=>{
        const id=ids.indexOf(i);
        const g=size?Math.floor(id/size):id%count();
        return '<label>'+esc(n)+'<select><option value="-1">No participa</option>'+
          names.map((_,j)=>'<option value="'+j+'" '+(g===j?'selected':'')+'>Grupo '+(j+1)+'</option>').join('')+'</select></label>';
      }).join('');
    }
    function steps(){
      const list=$('stepList');
      while(list.children.length>count())list.lastChild.remove();
      while(list.children.length<count()){
        const i=list.children.length;
        const row=document.createElement('div');row.className='st-row st-step';
        row.innerHTML='<label>Estación '+(i+1)+'<select><option>Digital</option><option>Manipulativa</option><option>Escrita</option></select></label>'+
        '<label>Plantilla de Tareas y apoyos<select><option value="">Elige una plantilla</option>'+templates.map(t=>'<option value="'+esc(t.key)+'">'+esc(t.value.title)+'</option>').join('')+'</select></label>'+
        '<label>Instrucciones<input maxlength="180" placeholder="Material y tarea"></label>';
        const [type,ref]=row.querySelectorAll('select');
        type.selectedIndex=i===0&&templates.length?0:1+i%2;
        if(templates.length)ref.selectedIndex=1;
        row.querySelector('input').value=['Construid números con bloques','Escribid un problema en el cuaderno','Representad tres multiplicaciones con fichas','Anotad dos estrategias','Ordenad las tarjetas','Revisad las respuestas'][i];
        type.onchange=()=>{ref.parentNode.hidden=type.selectedIndex!==0;row.lastChild.hidden=type.selectedIndex===0;};
        type.onchange();list.append(row);
      }
    }
    steps();groups();
    $('stationCount').onchange=()=>{steps();groups();};
    $('randomize').onclick=()=>groups(0,true);
    for(const [id,n] of [['solo',1],['pairs',2],['triples',3]])$(id).onclick=()=>groups(n);
    let room,key,old=-1,seats={},version=0;
    async function prepare(){
      const assigned=Array.from({length:names.length},()=>[]);
      choices().forEach((el,i)=>{if(el.value!=='-1')assigned[Number(el.value)].push(names[i]);});
      const stations=Array.from($('stepList').children,row=>{
        const [type,ref]=row.querySelectorAll('select');
        return {type:type.value,ref:ref.value,title:row.querySelector('input').value};
      });
      if(!$('turnMinutes').reportValidity()||!$('turnMinutes').value)return;
      if(!assigned.flat().length)return msg('Elige al menos una persona.');
      const value={title:$('roomTitle').value,minutes:Number($('turnMinutes').value),groups:assigned.filter(g=>g.length),steps:stations};
      const id=crypto.randomUUID();
      await request({kind:'room',key:id,value});
      $('chooseRoom').add(new Option(value.title,id));$('chooseRoom').value=id;
      await open(id);
    }
    $('prepareRoom').onclick=async()=>{
      $('prepareRoom').disabled=true;
      try{await prepare();}catch(e){msg(e.message);}finally{$('prepareRoom').disabled=false;}
    };
    $('chooseRoom').onchange=()=>open($('chooseRoom').value).catch(e=>msg(e.message));
    function paint(){
      if(!room||!$('timeLeft')||root.hidden)return;
      const len=room.minutes*60000,elapsed=room.started?Math.max(0,(room.pause||Date.now())-room.started):0;
      const n=Math.floor(elapsed/len),finished=room.closed||n>=room.steps.length;
      const tick=finished?-2:n;
      if(!root.hidden&&old>=0&&old!==tick&&$('audioOn').checked)bell();
      old=tick;
      $('timeLeft').textContent=finished?'00:00':duration(Math.ceil((len-elapsed%len)/1000));
      $('roundLabel').textContent=finished?'Rotación terminada':!room.started?'Todo preparado':room.pause?'Pausa':'Ronda '+(n+1)+' de '+room.steps.length;
      if($('groupBoard').dataset.round!==String(tick)){
      $('groupBoard').dataset.round=tick;
      $('groupBoard').innerHTML=finished?'':room.steps.map((s,i)=>{
        const gs=[...new Set(room.people.filter(p=>(p.group+n)%room.steps.length===i).map(p=>p.group+1))];
        return '<article><small>Estación '+(i+1)+' · '+esc(s.type)+'</small><h3>'+(gs.length?'Grupo '+gs.join(' · '):'Libre')+'</h3><div>'+esc(s.title)+'</div></article>';
      }).join('');
      }
      for(const id of ['start','pause','resume','next','finish'])$('room-'+id).hidden=!!finished||(id==='start'?!!room.started:!room.started||(id==='pause'&&!!room.pause)||(id==='resume'&&!room.pause));
    }
    async function summary(){
      const id=key;
      const data=await request({kind:'board',key:id});
      if(id!==key||!$('combined'))return;
      seats=data.seats;room=data.room;
      const results=new Map();
      if(!state.demo){
        const res=await fetch('/api/teacher/station-report?key='+encodeURIComponent(id),{cache:'no-store'});
        if(!res.ok)throw Error('No se pudo actualizar el informe.');
        for(const r of (await res.json()).rows)results.set(r.code,r);
      }
      $('combined').innerHTML='<table><thead><tr><th>Participante</th>'+room.steps.map((s,i)=>'<th>'+(i+1)+' · '+esc(s.title)+'</th>').join('')+'</tr></thead><tbody>'+
        room.people.map(p=>'<tr><td>'+esc(p.name)+' · G'+(p.group+1)+'</td>'+room.steps.map((s,i)=>{
          const seat=seats[p.id],r=results.get(seat?.codes[i]);
          return '<td>'+(!s.task?(seat?.checks?.includes(i)?'Hecha ✓':'Pendiente'):r?(r.ended?'Terminada':r.attempts?'En curso':'Sin respuestas')+' · '+r.correct+'/'+r.attempts:'Sin respuestas')+'</td>';
        }).join('')+'</tr>').join('')+'</tbody></table>';
      paint();
    }
    async function open(id){
      clearInterval(timer);clearInterval(refresh);old=-1;key=id;room=null;
      const v=++version;
      $('newRoom').hidden=!!id;$('stationBoard').hidden=$('stationDetails').hidden=true;msg('');
      if(!id)return;
      const data=await request({kind:'board',key:id});
      if(v!==version)return;
      room=data.room;
      if(!room.started&&!room.closed){
        for(const [i,p] of room.people.entries()){
          if(v!==version)return;
          if(!data.seats[p.id]){
            msg('Preparando código '+(i+1)+' de '+room.people.length+'…');
            await request({kind:'seat',key:id,value:p.id});
          }
        }
      }
      if(v!==version)return;
      msg('');
      const board =$('stationBoard');
      board.hidden=false;
      board.innerHTML='<div class="st-head"><div><h2>'+esc(room.title)+'</h2><strong id="roundLabel"></strong></div><b id="timeLeft"></b></div><div id="groupBoard"></div><div class="st-buttons">'+
        ['start','pause','resume','next','finish'].map((a,i)=>action('room-'+a,['Empezar','Pausa','Reanudar','Siguiente ronda','Terminar'][i])).join('')+
        action('project','Proyectar')+'<label><input id="audioOn" type="checkbox" checked> Aviso sonoro</label></div>';
      $('project').onclick=async()=>{
        if(document.fullscreenElement){await document.exitFullscreen();return;}
        try{await board.requestFullscreen();}catch{board.classList.toggle('projected');$('project').textContent=board.classList.contains('projected')?'Salir':'Proyectar';}
      };
      for(const op of ['start','pause','resume','next','finish'])$('room-'+op).onclick=async e=>{
        if(op==='finish'&&!confirm('¿Terminar la rotación para toda la clase?'))return;
        if($('audioOn').checked&&op==='start')bell();
        const b=e.currentTarget;b.disabled=true;
        try{room=(await request({kind:'clock',key:id,value:op})).room;paint();}
        catch(e){msg(e.message);}finally{b.disabled=false;}
      };
      $('stationDetails').hidden=false;
      $('stationDetails').innerHTML='<h2>Informe conjunto</h2><p>Aciertos sobre intentos en digital. El alumnado marca el trabajo en papel y con materiales. Los códigos duran 24 horas.</p><div class="table-wrap" id="combined"></div><div class="st-buttons">'+action('reloadRoom','Actualizar informe')+action('printRoom','Imprimir informe y QR')+'</div><div id="roomCodes"></div>';
      $('reloadRoom').onclick=()=>summary().catch(e=>msg(e.message));
      $('printRoom').onclick=()=>{document.body.classList.add('printing-room');window.print();document.body.classList.remove('printing-room');};
      for(const p of room.people){
        const link=location.origin+'/apps/ruta/#'+encodeURIComponent(p.id);
        const card=document.createElement('article');
        card.innerHTML=state.demo?'<b>Simulación</b>':window.renderQrSvg(link,150);
        const a=document.createElement(state.demo?'span':'a');a.textContent=p.name+' · G'+(p.group+1);
        if(!state.demo){a.href=link;a.target='_blank';}
        card.append(a);$('roomCodes').append(card);
      }
      paint();timer=setInterval(paint,1000);
      await summary();
      refresh=setInterval(()=>{if(!root.hidden &&!document.hidden)summary().catch(e=>msg(e.message));},20000);
    }
  };
})();