(()=>{
'use strict';
const $=id=>document.getElementById(id+'46'),root=$('lab'),app=root.dataset.app;
const dict=app==='diccionario',topics=Retos.topics[app],nav=root.querySelector('nav');
const keys=dict?['orden','guia','busca','lema','contexto','abrevia']:['peso','agua','regla','estima','crea','razona'];
const el=(parent,tag,text='',cls='')=>{
  const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
};
const btn=(parent,text,fn,cls)=>{
  const b=el(parent,'button',text,cls);b.onclick=fn;return b;
};
// The same symbols identify each activity on the rail and in the workspace.
const glyphs={
  peso:'M12 3v17M6 21h12M3 7l18-2M5 7l-4 8h8L5 7m14-2-4 8h8l-4-8M1 15q4 6 8 0m6-2q4 6 8 0',
  agua:'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13ZM9 15q0 3 3 3',
  regla:'M2 16L16 2l6 6L8 22ZM6 12l3 3m0-6 2 2m1-5 3 3',
  estima:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0Zm9-6v6l4 2',
  crea:'M7 3h10M9 3v7l-6 9q-1 2 2 2h14q3 0 2-2l-6-9V3M7 14h10',
  razona:'M9 17c0-5-4-4-4-9a7 7 0 0 1 14 0c0 5-4 4-4 9ZM10 21h4',
  orden:'M3 11l3-8 3 8M4 8h4m-5 6h6l-6 7h6M17 3v17m-4-4 4 4 4-4',
  guia:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M16 5v8l2-2 2 2V5',
  busca:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0Zm12 5 6 6M7 10h6m-3-3v6',
  lema:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4m-5 11h8',
  contexto:'M3 4h18v13H10l-6 4v-4H3ZM7 9h10M7 13h6',
  abrevia:'M4 4h16v16H4ZM7 15l3-7 3 7m-5-2h4m4 2h.3',
  check:'M4 12l5 5L20 6',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',
  clear:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
  weight:'M9 6a3 3 0 1 1 6 0 3 3 0 1 1-6 0ZM6 9h12l3 12H3Z',
  glass:'M5 3h14l-2 18H7ZM6 10h12m-5 4h4m-4 3h4'
};
const icon=k=>`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[k]}"/></svg>`;
const brand=el(root.querySelector('header'),'div','','brand46');
brand.innerHTML=`<svg viewBox="0 0 80 74" aria-hidden="true" stroke="#233955" stroke-width="3" stroke-linejoin="round">
${dict?'<path fill="#ac96ef" d="M7 18h59v46H7z"/><path fill="#fffdf3" d="M10 13q16-6 27 3 12-9 26-3v44q-14-4-26 3-13-7-27-3Z"/><path d="M37 16v44M16 24h14m-14 8h14m-14 8h9" fill="none"/><path d="m60 42 13 14" stroke-width="9"/><circle cx="53" cy="33" r="15" fill="#bef0eb"/><path d="M45 32q1-6 8-7" stroke="white" fill="none"/>':'<path d="M26 8h27M32 8v22L13 57q-4 8 5 8h43q10 0 5-8L47 30V8" fill="#fff"/><path d="M24 42q11-7 30 0l11 16q4 7-5 7H19q-9 0-5-7Z" fill="#55d5be"/><circle cx="34" cy="52" r="4" fill="white" stroke="none"/><path d="M48 18h-8m8 7h-5"/><circle cx="59" cy="14" r="5" fill="#ffcb64"/>'}
<path d="m14 4 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#ffc052" stroke-width="2"/></svg>`;
function score(){
  $('serie').textContent=topic;
  const badge=el($('serie'),'span',solved+(solved===1?' resuelto':' resueltos'),'score46');
  badge.insertAdjacentHTML('afterbegin',icon('check'));
}
function decorate(){
  for(const b of desk.querySelectorAll('button')){
    const name=new Map([['Deshacer','undo'],['Vaciar','clear'],['Comprobar','check']]).get(b.textContent);
    if(name)b.insertAdjacentHTML('afterbegin',icon(name));
  }
}

const seed=Math.floor(Math.random()*100000);
const solvedByTopic=new Map();
let mode=dict?2:0,index=0,solved=0,done,topic,item,d,answer,help,extra,attempted;
const desk=$('mesa'),msg=(s,kind='')=>{$('msg').textContent=s;$('msg').dataset.kind=kind;};

const saved=new Set();
let shelf;
function notebook(){
  shelf.replaceChildren();
  shelf.parentElement.querySelector('summary').textContent='Mi diccionario · '+saved.size+(saved.size===1?' palabra':' palabras');
  el(shelf,'p',saved.size?'Estas palabras se conservan hasta que cierres o recargues la página.':'Guarda palabras al terminar cada reto para repasarlas durante esta sesión.');
  for(const name of [...saved].sort((a,b)=>a.localeCompare(b,'es'))){
    const e=Retos.lexicon.find(x=>x[0]===name);
    const row=el(shelf,'div','','entry46');definition(row,e,true);
    btn(row,'Quitar',()=>{saved.delete(name);notebook();});
  }
}
function finish(ok){
  done=true;
  if(ok)solvedByTopic.set(topic,++solved);
  if(!dict&&mode===3){
    const ref=el(desk,'div','','pad46');
    el(ref,'b','Compara las cantidades');
    for(const v of item.options){
      const amount=parseFloat(v.replace(',','.'));
      const bar=el(ref,'div',v+(v===answer?' ✓':''),'bar46');
      bar.style.width=100*amount/Math.max(...item.options.map(x=>parseFloat(x.replace(',','.'))))+'%';
    }
  }
  desk.querySelectorAll('button,input').forEach(b=>b.disabled=true);
  msg((ok?'✓ ¡Resuelto! ':'Solución · '+answer+'. ')+extra,ok?'ok':'');
  if(dict){
    const e=mode===0?Retos.lexicon.find(x=>x[0]===d.list[0]):d.e;
    const card=el(desk,'div','','pad46');definition(card,e,true);
    const b=btn(card,'Guardar «'+e[0]+'» en mi diccionario',()=>{saved.add(e[0]);notebook();b.disabled=true;b.textContent='Guardada ✓';});
    b.disabled=saved.has(e[0]);
  }
  $('clue').hidden=$('show').hidden=true;$('next').hidden=false;
  root.dataset.finished='true';
  $('next').focus({preventScroll:true});
  $('next').scrollIntoView({block:'nearest'});
  score();
}
function check(v,b,feedback){
  if(done)return;
  attempted=true;
  const ok=String(v)===answer;
  if(!dict&&mode===4&&ok&&desk.dataset.count!==String(d.containers.length)){
    msg('Ya tienes la capacidad. Prueba otra combinación con exactamente '+d.containers.length+' recipientes.','bad');
    return;
  }
  Aula.attempt(topic,ok,String(v));
  if(ok)finish(true);
  else{
    if(b)b.disabled=true;
    msg(feedback||'Revisa tu elección. '+help,'bad');
    $('msg').scrollIntoView({block:'nearest'});
  }
}
function choices(items){
  const area=el(desk,'div','','choices46 answers46');
  for(const v of items){const b=btn(area,v,()=>check(v,b));}
}
function draggable(b,zone,add){
  let start;
  b.onpointerdown=e=>{
    if(e.button!==0||done)return;
    start=[e.clientX,e.clientY];b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
    if(!start)return;
    b.style.transform=`translate(${e.clientX-start[0]}px,${e.clientY-start[1]}px)`;
    b.style.position='relative';b.style.zIndex=3;
  };
  b.onpointercancel=()=>{start=null;b.removeAttribute('style');};
  b.onpointerup=e=>{
    if(!start)return;
    const drag=Math.hypot(e.clientX-start[0],e.clientY-start[1])>7;
    b.onpointercancel();
    if(!drag)return;
    const r=zone.getBoundingClientRect();
    const stop=ev=>ev.stopImmediatePropagation();
    b.addEventListener('click',stop,{capture:true,once:true});
    setTimeout(()=>b.removeEventListener('click',stop,true),100);
    if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)add();
  };
}
function definition(row,e,example=false){
  row.classList.add('definition46');
  el(row,'strong',e[0]+' ');
  const part=el(row,'i',e[1]+' ');
  part.title=Retos.abbreviations[e[1]]||'';
  [e[2],e[5]].filter(Boolean).forEach((sense,i)=>{
    el(row,'b',(i+1)+'. ');
    row.append(sense[0].toLocaleUpperCase('es')+sense.slice(1)+'. ');
  });
  if(example)el(row,'em',e[4]);
}
let closeSpread=()=>{};
function findEntry(){
  answer=d.e[0];
  $('reto').textContent='Busca «'+answer+'» y pulsa su entrada.';
  const pages=d.pages;
  const line=el(desk,'div','','line46 turn46');
  const alphabet=el(desk,'div','','alphabet46');
  const spread=el(desk,'div','','spread46');
  const wide=window.matchMedia('(min-width: 760px)');
  const prev=btn(line,'← Anterior',()=>go(pos-size()));
  const mark=el(line,'strong');mark.setAttribute('aria-live','polite');
  const next=btn(line,'Siguiente →',()=>go(pos+size()));
  const size=()=>wide.matches?2:1;
  let pos=(pages.indexOf(d.page)+2)%pages.length;
  const errors=new Set();
  const letters=[...new Set(Retos.lexicon.map(e=>e[0][0]))];
  for(const letter of letters){
    const idx=pages.findIndex(list=>list.some(e=>e[0].startsWith(letter)));
    const b=btn(alphabet,letter.toLocaleUpperCase('es'),()=>go(idx));
    b.setAttribute('aria-label','Ir a la letra '+letter.toLocaleUpperCase('es'));
    b.dataset.page=idx;
  }
  function go(page){
    const start=Math.floor(Math.min(pages.length-1,Math.max(0,page))/size())*size();
    spread.dataset.direction=!spread.firstChild?'initial':start<pos?'back':'forward';
    pos=start;
    spread.replaceChildren();
    const last=Math.min(pages.length,pos+size());
    prev.disabled=!pos;next.disabled=last===pages.length;
    mark.textContent=(last===pos+1?'Página '+last:'Páginas '+(pos+1)+'–'+last)+' de '+pages.length;
    for(const b of alphabet.children)b.setAttribute('aria-pressed',String(+b.dataset.page>=pos&&+b.dataset.page<last));
    for(let i=pos;i<pos+size();i++){
      const leaf=el(spread,'div','','leaf46');
      if(!pages[i]){
        el(leaf,'h3','Abreviaturas');
        for(const [key,value] of Object.entries(Retos.abbreviations)){
          const row=el(leaf,'p');el(row,'b',key+'  ');row.append(value);
        }
        continue;
      }
      const list=pages[i],heading=el(leaf,'div','','running46');
      el(heading,'strong',list[0][0]);el(heading,'strong',list.at(-1)[0]);
      const rows=el(leaf,'div','','pages46');
      for(const e of list){
        const b=btn(rows,'',()=>{
          if(e[0]!==answer)errors.add(e[0]);
          else b.classList.add('found46');
          check(e[0],b,'Compara «'+e[0]+'» con «'+answer+'».');
        });
        definition(b,e);
        b.disabled=errors.has(e[0]);
      }
      el(leaf,'div',String(i+1),'folio46');
    }
  }
  const resize=()=>{if(!done)go(pos);};
  wide.addEventListener('change',resize);
  closeSpread=()=>wide.removeEventListener('change',resize);
  go(pos);
  help='Busca en la página '+(pages.indexOf(d.page)+1)+'.';extra='Palabras guía · '+d.page[0][0]+' — '+d.page.at(-1)[0]+'.';
}
function dictionary(){
  const [sort,guide,search,lemma,,abbr]=Retos.wordModes;
  if(topic===sort){
    answer=d.list.join(' · ');extra='Este es el orden de las entradas.';
    $('reto').textContent='Ordena todas las palabras como aparecen en el diccionario.';
    const zone=el(desk,'div','','pad46'),tray=el(desk,'div','','choices46'),picked=[];
    zone.classList.add('slots46');
    zone.setAttribute('aria-live','polite');
    tray.classList.add('tiles46');
    const paint=()=>{
      zone.replaceChildren();
      for(let i=0;i<d.list.length;i++){
        const slot=el(zone,'div','',picked[i]?'filled46':i===picked.length?'current46':'');
        el(slot,'span',String(i+1));
        el(slot,'b',picked[i]||(i===picked.length?'Aquí':'···'));
      }
      tray.replaceChildren();
      for(const word of d.tiles.filter(w=>!picked.includes(w))){
        const add=()=>{picked.push(word);paint();};
        draggable(btn(tray,word,add,'piece46'),zone,add);
      }
    };
    el(desk,'small','Toca o arrastra las palabras en orden.','tip46');
    paint();
    btn(desk,'Deshacer',()=>{picked.pop();paint();});
    btn(desk,'Comprobar',()=>{
      if(picked.length<d.list.length)return msg('Coloca todas las palabras antes de comprobar.');
      const wrong=picked.findIndex((w,i)=>w!==d.list[i]);
      check(picked.join(' · '),null,'Revisa el puesto '+(wrong+1)+'. Compara la primera letra diferente.');
    },'primary46');
    help+=' «'+d.list[0]+'» va al principio.';
  }else if(topic===search){
    findEntry();
  }else{
    if(topic===guide)el(desk,'p','Cada pareja indica la primera y la última palabra de una página. Ambas están incluidas.','pad46');
    if(topic===lemma){
      const line=el(desk,'div','','choices46'),field=el(line,'input');
      field.autocomplete='off';field.placeholder='Escribe el lema';field.setAttribute('aria-label','Entrada de diccionario');
      const submit=()=>{const v=field.value.trim().toLocaleLowerCase('es');if(v)check(v);};
      field.onkeydown=e=>{if(e.key==='Enter')submit();};
      btn(line,'Comprobar',submit,'primary46');
      if(+$('nivel').value>=3)return;
    }
    if(topic===abbr)help+=' Por ejemplo, «'+d.e[3]+'» aparece en «'+d.e[4]+'».';
    choices(item.options);
  }
}
const svg=(body,label)=>`<svg class="scene46" viewBox="0 0 360 180" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="180" rx="14" fill="#eef7f7"/><g stroke="#183e55" stroke-width="1.7" stroke-linejoin="round">${body}</g></svg>`;
const txt=(x,y,s,size=12)=>`<text x="${x}" y="${y}" font-family="system-ui" text-anchor="middle" fill="#143a52" stroke="none" font-weight="700" font-size="${size}">${s}</text>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function ruler(){
  const area=el(desk,'div'),ctrl=el(desk,'div','','choices46');
  let shift=0;
  const draw=()=>{
    area.innerHTML=svg(`<g transform="translate(${16+d.start*15} 42)"><rect width="${d.len*15-15}" height="18" fill="#f3bd46"/><path d="M0 5H${d.len*15-15}M0 13H${d.len*15-15}" stroke="#b48136"/><path d="M${d.len*15-15} 0l15 9 -15 9Z" fill="#fee2b5"/></g>
      <g transform="translate(${16+shift*15} 72)"><rect x="-7" width="${(21-shift)*15+14}" height="52" rx="5" fill="#fff3c6"/>
      ${repeat(22-shift,i=>`<path d="M${15*i} 0v15"/>`+txt(15*i,30,i,10))}${txt(22,46,'cm')}</g>`,'Lápiz de la marca '+(d.start-shift)+' a la '+(d.start+d.len-shift)+' cm');
  };
  draw();
  const arrow=n=>{shift=Math.max(0,Math.min(d.start,shift+n));draw();};
  if(d.start){btn(ctrl,'← Regla',()=>arrow(-1));btn(ctrl,'Regla →',()=>arrow(1));}
  $('reto').textContent='Mide el lápiz en centímetros. Comprueba dónde empieza la regla.';
  answer=String(d.len);help='Alinea el cero con el extremo izquierdo o resta las dos marcas.';
  extra=`${d.start+d.len} − ${d.start} = ${d.len} cm.`;
  const f=el(ctrl,'input');f.type='number';f.min=0;f.max=21;f.placeholder='cm';f.setAttribute('aria-label','Longitud en cm');
  btn(ctrl,'Comprobar',()=>{if(f.value)check(f.value);},'primary46');
}
// Equal arms with a damped restoring torque. Keep the angular velocity across
// successive changes of load and constrain both trays to stay horizontal.
function balance(zone,target){
  const arm=111,cx=180,cy=96,limit=.315;
  zone.innerHTML=svg(`
    <defs>
      <linearGradient id="brass46"><stop stop-color="#ba742e"/><stop offset=".45" stop-color="#ffe1a0"/><stop offset="1" stop-color="#e49839"/></linearGradient>
      <linearGradient id="metal46"><stop stop-color="#165457"/><stop offset=".4" stop-color="#4caaa4"/><stop offset="1" stop-color="#146662"/></linearGradient>
    </defs>
    <ellipse cx="180" cy="158" rx="120" ry="6" fill="#cfe2df" stroke="none"/>
    <path d="M143 147L173 81Q180 70 187 81L217 147Z" fill="url(#brass46)"/>
    <rect x="131" y="146" width="98" height="11" rx="5" fill="#29475b"/>
    <path d="M147 40Q180 21 213 40L205 54Q180 41 155 54Z" fill="#fffdf3"/>
    ${repeat(9,i=>`<path transform="rotate(${(i-4)*7} 180 96)" d="M180 32v${i===4?13:6}" stroke="${i===4?'#b3311c':'#345064'}"/>`)}
    <g class="beam46">
      <path d="M69 96H291" stroke-linecap="round" stroke-width="9"/>
      <path d="M69 94H291" stroke="#7192a2" stroke-width="2"/>
      <path d="M176 96L180 37L184 96Z" fill="#da523b" stroke="#953b29" stroke-width="1"/>
    </g>
    <circle cx="180" cy="96" r="10" fill="#f3c574"/><circle cx="180" cy="96" r="5" fill="#fff"/>
    ${[0,1].map(side=>`<g class="pan46">
      <circle r="4" fill="#f5bb60"/>
      <path d="M-54-10H54L48-3H-48Z" fill="#9bbac6"/>
      ${side?'<g class="weights46"></g>':`<rect x="-32" y="-55" width="64" height="45" rx="3" fill="#eab065"/><path d="M-32-47h64M-7-55H7v20L0-39l-7 4Z" fill="#ffdf97"/><rect x="-24" y="-33" width="48" height="20" rx="4" fill="#fff9e6" stroke="none"/>${txt(0,-19,target+' g')}`}
    </g>`).join('')}
    ${txt(69,153,'Paquete')}${txt(291,153,'Tus pesas')}
    <text class="total46" x="291" y="170" text-anchor="middle" fill="#075950" font-size="13" font-weight="800" stroke="none"></text>
    <text class="stable46" x="180" y="18" text-anchor="middle" fill="#075950" font-size="12" font-weight="800" stroke="none"></text>`,'Balanza');
  const beam=zone.querySelector('.beam46'),pans=zone.querySelectorAll('.pan46');
  const weights=zone.querySelector('.weights46'),stable=zone.querySelector('.stable46');
  let angle=0,velocity=0,goal=0,frame=0,last=0;
  function paint(){
    beam.dataset.rest=String(angle===goal&&velocity===0);
    beam.setAttribute('transform',`rotate(${angle*180/Math.PI} ${cx} ${cy})`);
    pans.forEach((pan,i)=>{
      const r=i?arm:-arm;
      pan.setAttribute('transform',`translate(${cx+r*Math.cos(angle)} ${cy+r*Math.sin(angle)})`);
    });
  }
  function step(now){
    frame=0;
    if(!zone.isConnected)return;
    let elapsed=Math.min(.06,(now-last)/1000);
    last=now;
    while(elapsed>0){
      const dt=Math.min(elapsed,1/120);
      velocity+=(150*(goal-angle)-13*velocity)*dt;
      angle+=velocity*dt;
      if(Math.abs(angle)>limit){angle=Math.sign(angle)*limit;velocity*=-.12;}
      elapsed-=dt;
    }
    if(Math.abs(goal-angle)<.00045&&Math.abs(velocity)<.005){
      angle=goal;velocity=0;
      if(!goal)stable.textContent='¡En equilibrio!';
    }else frame=requestAnimationFrame(step);
    paint();
  }
  return (v,pieces)=>{
    const groups=[...new Set(pieces)].sort((a,b)=>b-a);
    const cols=Math.min(3,groups.length);
    weights.innerHTML=groups.map((g,i)=>{
      const n=pieces.filter(x=>x===g).length;
      const x=(i%cols-(Math.min(cols,groups.length-Math.floor(i/3)*3)-1)/2)*33;
      const y=-10-24*Math.floor(i/3);
      return `<g transform="translate(${x} ${y})"><rect x="-6" y="-21" width="12" height="6" rx="2" fill="#246d6a"/><path d="M-11-16H11L15 0H-15Z" fill="url(#metal46)"/><text y="-4" text-anchor="middle" font-weight="800" font-size="${n>1?7:9}" stroke="none" fill="white">${n>1?n+'×':''}${g}</text></g>`;
    }).join('');
    zone.querySelector('.total46').textContent=v+' g';
    zone.querySelector('svg').setAttribute('aria-label',`Paquete de ${target} g. Pesas de ${v} g. ${v===target?'En equilibrio':v>target?'Baja el plato derecho':'Baja el plato izquierdo'}`);
    stable.textContent='';
    goal=.302*Math.atan((v-target)/230)/(Math.PI/2);
    paint();
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      cancelAnimationFrame(frame);frame=0;angle=goal;velocity=0;paint();
      if(!goal)stable.textContent='¡En equilibrio!';
    }else if(!frame){last=performance.now();frame=requestAnimationFrame(step);}
  };
}
function instruments(){
  const mass=mode===0,pour=mode===1;
  const zone=el(desk,'div'),tray=el(desk,'div','','choices46'),sum=el(desk,'div','','pad46');
  tray.classList.add('tools46');
  sum.classList.add('sum46');
  sum.setAttribute('aria-live','polite');
  const moveScale=mass?balance(zone,d.target):null;
  const pieces=[],unit=d.unit,target=d.target;
  const total=()=>pieces.reduce((a,b)=>a+b,0);
  answer=String(target);
  $('reto').textContent=mass?'Equilibra la báscula. El paquete pesa '+target+' g.':pour?'Trasvasa agua hasta alcanzar '+target+' ml.':'Construye '+target+' ml con exactamente '+d.containers.length+' recipientes llenos.';
  extra='Una combinación posible · ';
  let remaining=target;
  for(const x of d.pieces){if(remaining>=x){extra+=Math.floor(remaining/x)+' × '+x+' '+unit+'  ';remaining%=x;}}
  help='Compara la cantidad actual con el objetivo. Puedes deshacer el último movimiento.';
  if(d.containers)extra='Una posibilidad · '+d.containers.join(' + ')+' = '+target+' ml.';
  const draw=()=>{
    const v=total();
    const jar=(x,ml,label)=>`<g transform="translate(${x} 23)"><rect y="${120-ml*.12}" width="88" height="${ml*.12}" rx="4" fill="#75d9f3" stroke="none"/><path d="M-5 -3L0 0V120H88V0L93 -3" fill="none"/>${repeat(11,i=>`<path d="M0 ${i*12}h${i%5?10:21}"/>`+(i%5?'':txt(43,i*12+4,1000-i*100,10)))}${txt(44,139,label)}</g>`;
    if(mass)moveScale(v,pieces);
    else zone.innerHTML=svg(jar(45,pour?1000-v:target,pour?'Reserva':'Objetivo')+jar(225,v,'Tu mezcla')+`<path d="M153 82h52l-12 -12m12 12 -12 12" fill="none"/>`,'Cantidad reunida '+v+' ml');
    desk.dataset.count=pieces.length;
    if(d.containers){
      zone.innerHTML=svg(repeat(d.containers.length,i=>{
        const x=180+(i-(d.containers.length-1)/2)*82;
        const v=pieces[i]||0;
        return `<rect x="${x-31}" y="22" width="62" height="112" rx="8" fill="#fff"/><rect x="${x-30}" y="${133-v*.22}" width="60" height="${v*.22}" rx="7" fill="#64c8ed" stroke="none"/>`+txt(x,152,v?v+' ml':'Vacío');
      }),'Recipientes utilizados '+pieces.length);
    }
    sum.replaceChildren();
    const readout=el(sum,'div');
    el(readout,'small',mass?'Peso total':'Cantidad total');
    if(pieces.length>1)el(readout,'span',pieces.join(' + '));
    el(sum,'b',v+' '+unit);
    const meter=el(sum,'progress');meter.max=target;meter.value=v;
    meter.setAttribute('aria-label','Progreso hasta '+target+' '+unit);
    sum.dataset.over=String(v>target);
  };
  draw();
  el(tray,'small',mass?'Toca o arrastra las pesas':pour?'Elige cuánto verter':'Selecciona los recipientes');
  for(const x of d.pieces){
    const add=()=>{
      if(done)return;
      if(mass&&total()+x>2000)return msg('La báscula solo admite hasta 2 kg. Retira pesas.','bad');
      if(d.containers&&pieces.length>=d.containers.length)return msg('Ya has usado todos los recipientes. Deshaz un paso para cambiar uno.');
      if(!mass&&total()+x>1000)return msg('El recipiente solo admite un litro. Retira agua antes de añadir más.','bad');
      pieces.push(x);draw();msg('');
    };
    const piece=btn(tray,'+ '+x+' '+unit,add,'piece46');
    piece.insertAdjacentHTML('afterbegin',icon(mass?'weight':'glass'));
    draggable(piece,zone,add);
  }
  const ctrl=el(desk,'div','','choices46');
  btn(ctrl,'Deshacer',()=>{pieces.pop();draw();});
  btn(ctrl,'Vaciar',()=>{pieces.length=0;draw();});
  btn(ctrl,'Comprobar',()=>check(total(),null,total()>target?'Te has pasado. Prueba con una cantidad menor.':'Aún falta. Prueba a añadir una cantidad pequeña.'),'primary46');
}
function start(){
  closeSpread();
  root.dataset.finished='false';
  topic=topics[mode];solved=solvedByTopic.get(topic)||0;done=attempted=false;
  [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  item=Retos.make({app,topic,choices:+$('nivel').value+1,level:+$('nivel').value},index,seed);
  d=item.workshopData;answer=item.correct;help=item.hint;extra='';
  desk.replaceChildren();msg('');score();
  $('clue').hidden=false;$('show').hidden=$('next').hidden=true;
  $('reto').textContent=item.q;
  if(dict)dictionary();
  else if(mode===2)ruler();
  else if(mode===5){
    const display=el(desk,'div');
    display.innerHTML=svg(`<rect x="16" y="19" width="94" height="128" rx="5" fill="#fff"/><rect x="17" y="${146-d.used*.126}" width="92" height="${d.used*.126}" fill="#64c8ed" stroke="none"/>`+txt(63,12,'1 litro',10)+txt(63,163,d.used+' ml')+
      repeat(d.pours,i=>{const x=137+i%5*44,y=28+Math.floor(i/5)*65;
      return `<path d="M${x} ${y}h34l-4 36h-26Z" fill="#91d6f1"/>`+txt(x+17,y+25,d.size,10);})+txt(241,162,'Vasos de '+d.size+' ml'),'Jarra y vasos de agua');
    extra=d.model;choices(item.options);
  }
  else if(d.icon){el(desk,'div',d.icon,'emoji46');extra='Referencia aproximada · '+d.model+'. '+help;choices(item.options);}
  else instruments();
  decorate();
  root.dataset.mode=keys[mode];
  Aula.activate(topic);Aula.begin(topic,$('reto').textContent,$('nivel').selectedOptions[0].textContent);
}
topics.forEach((name,i)=>{
  const b=btn(nav,name,()=>{if(i!==mode){mode=i;index++;start();}});
  b.dataset.mode=keys[i];b.insertAdjacentHTML('afterbegin',icon(keys[i]));
});
if(dict){
  const book=el($('extras'),'details');el(book,'summary','Mi diccionario · solo durante esta sesión');
  shelf=el(book,'div');notebook();
}
$('clue').onclick=()=>{Aula.hint(topic);msg(help);$('show').hidden=false;
  $('msg').scrollIntoView({block:'nearest'});};
$('show').onclick=()=>{Aula.reveal(topic);finish(false);};
$('next').onclick=$('skip').onclick=()=>{
  index++;start();
  $('reto').tabIndex=-1;$('reto').focus({preventScroll:true});
  if($('serie').getBoundingClientRect().top<65)$('serie').scrollIntoView({block:'start'});
};
$('nivel').onchange=()=>{index++;start();};
window.workshopSupport=level=>{const next=String(Math.max(2,Math.min(4,level)));if(!attempted&&!done&&next!==$('nivel').value){$('nivel').value=next;start();}};
start();
})();
