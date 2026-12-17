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
  estima:'M1 12Q12-4 23 12Q12 28 1 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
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
const txt=(x,y,s,size=12)=>`<text x="${x}" y="${y}" font-family="system-ui" text-anchor="middle" fill="#143a52" stroke="none" font-weight="700" font-size="${size}">${s}</text>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
// All dimensions are in the same local coordinate system as the graduations.
const gradient=(id,colors,vertical=false)=>`<linearGradient id="${id}" ${vertical?'x2="0" y2="1"':''}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
function bench(body,label,h=240){
  return `<svg class="scene46 bench46" role="img" aria-label="${label}" viewBox="0 0 400 ${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    ${gradient('glass46',['#91bbc6','#ffffff','#b5deeb','#e4faff','#7bafbe','#d5faff'])}
    ${gradient('water46',['#138bc6','#45c4ee','#8ae1fa','#34b5ed','#148ac4'])}
    ${gradient('steel46',['#405968','#a6c1ca','#f5fafc','#7b95a1','#3d515c'])}
    ${gradient('amber46',['#ffde81','#ffb915','#ffda65','#dc8509'],true)}
    ${gradient('wood46',['#fff0d6','#e3b675','#f4c996'],true)}
    ${gradient('wall46',['#e4f0f3','#fbfcf8'],true)}
  </defs>
  <rect width="400" height="${h}" fill="url(#wall46)"/>
  <rect y="${h-57}" width="400" height="57" fill="#ead9bd"/>
  ${repeat(8,i=>`<path d="M0 ${h-55+i*7}q110 -3 223 0t177 0" fill="none" stroke="#bb966e" opacity=".21"/>`)}
  <g stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
}
const shadow=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="5" fill="#503e30" opacity=".17"/>`;
function glass(x,y,w,h,fill,graduated=false,handle=false){
  const r=w/2, top=-fill*h;
  return `<g transform="translate(${x} ${y})">${shadow(0,3,r+5)}
    ${handle?`<path d="M${r} ${-h+7}q50 -10 23 43l-23 23" fill="none" stroke="#749ead" stroke-width="10"/><path d="M${r} ${-h+7}q50 -10 23 43l-23 23" fill="none" stroke="#d4f1f6" stroke-width="6"/>`:''}
    <rect x="${-r}" y="${-h-10}" width="${w}" height="${h+13}" rx="5" fill="url(#glass46)" fill-opacity=".54" stroke="#6995a4" stroke-width="1.5"/>
    <ellipse cy="${-h-10}" rx="${r}" ry="3" fill="#fff" fill-opacity=".42" stroke="#86aeb7"/>
    <g class="liquid46" opacity="${fill?1:0}">
      <rect x="${2-r}" y="${top}" width="${w-4}" height="${-top}" fill="url(#water46)" opacity=".86"/>
      <ellipse cy="${top}" rx="${r-2}" ry="${Math.min(3,-top/2)}" fill="#91ebff" stroke="#138db9" stroke-width="1"/>
    </g>
    <path d="M${7-r} ${-h-5}V-5" stroke="white" opacity=".77" stroke-width="4"/>
    <path d="M${r-6} ${-h-4}V-3M${4-r} 1H${r-5}" stroke="#fff" opacity=".75" stroke-width="2"/>
    ${graduated?repeat(41,i=>`<path d="M${r-2} ${-i*h/40}h-${i%10===0?19:i%2?5:10}" stroke="#1b4858" stroke-width="${i%10===0?1.6:.8}"/>`+(i&&i%10===0?txt(r-40,4-i*h/40,i*25,12):'')):''}
  </g>`;
}
function transfer(zone,target){
  const height=116,base=210,lip=base-height*target/1000;
  zone.innerHTML=bench(`<g transform="translate(0 28)">${shadow(88,213,55)}
    ${glass(274,base,106,height,0,true,true)}
    <path d="M213 ${lip}h122" stroke="#ae3924" stroke-width="2" stroke-dasharray="5 4"/>
    <path d="M336 ${lip}l9 -5v10Z" fill="#ae3924"/>
    <rect x="208" y="12" width="157" height="32" rx="16" fill="#fff1df" stroke="#db9b69"/>
    ${txt(286,33,'Objetivo · '+target+' ml',14)}
    <g class="pour46" fill="none" opacity="0"><path stroke="#26b6ea" stroke-width="7"/><path stroke="#a4efff" stroke-width="2" stroke-dasharray="8 10"/></g>
    <g class="source46">
      <path d="M-78 16C-115 -4 -100 63 -80 73" fill="none" stroke="#688f9e" stroke-width="10"/>
      <path d="M-78 16C-115 -4 -100 63 -80 73" fill="none" stroke="#ddf8ff" stroke-width="6"/>
      <path d="M-80 0H0V101Q0 106 -6 106H-74Q-80 106 -80 101Z" stroke="#5d94a6" stroke-width="2" fill="url(#glass46)" fill-opacity=".65"/>
      <path class="supply46" fill="url(#water46)" opacity=".88"/>
      <path class="surface46" stroke="#4abde0" stroke-width="2"/>
      <path d="M-73 6V98M-7 11V98M-72 102H-6" fill="none" stroke="white" stroke-width="3" opacity=".75"/>
      <path d="M-82 0H2" stroke="#699aab" stroke-width="4"/>
      <path d="M-82 -1H2" stroke="#e4fbff" stroke-width="2"/>
    </g>
    <g class="labels46">${txt(92,239,'',14)}${txt(278,239,'',14)}</g></g>`,'Trasvase de agua',280);
  const get=sel=>zone.querySelector(sel);
  const jar=get('.source46'),flow=get('.pour46'),water=get('.liquid46'),labels=get('.labels46').children;
  let amount=0,frame=0,currentLift=0;
  // Clip a rectangular water column against the horizontal free surface.
  // At pouring angle the surface passes exactly through the lip.
  function draw(v,lift,stream,time){
    const fraction=1-v/1000;
    const W=80,H=104;
    const slope=fraction>=.5?2*H*(1-fraction)/W:H/(2*W*Math.max(fraction,.001));
    const a=lift*Math.atan(slope),m=Math.tan(a);
    const depth=H*fraction;
    const fall=m*W;
    const offset=fall<=2*depth?H-depth-fall/2:H-Math.sqrt(2*fall*depth);
    const edge=m>0?Math.min(W,Math.sqrt(2*W*depth/m)):W;
    const end=offset+m*edge;
    const x=128+69*lift,y=105-30*lift;
    jar.setAttribute('transform',`translate(${x} ${y}) rotate(${a*180/Math.PI})`);
    get('.supply46').setAttribute('d',`M0 ${offset}L${-edge} ${end}V${H}H0Z`);
    get('.surface46').setAttribute('d',fraction?`M0 ${offset}L${-edge} ${end}`:'');
    const h=height*v/1000,top=base-h;
    water.setAttribute('opacity',v?1:0);
    const [body,surface]=water.children;
    body.setAttribute('y',-h);body.setAttribute('height',h);
    surface.setAttribute('cy',-h);surface.setAttribute('ry',Math.min(h*.45,3+stream*Math.sin(time/48)));
    flow.setAttribute('opacity',stream);
    for(const path of flow.children)path.setAttribute('d',`M${x} ${y}Q228 ${y+1} 241 ${top}`);
    flow.lastChild.setAttribute('stroke-dashoffset',-time/7);
    labels[0].textContent='Quedan '+(1000-Math.round(v))+' ml';
    labels[1].textContent='Jarra · '+Math.round(v)+' ml';
  }
  return value=>{
    cancelAnimationFrame(frame);
    const startLift=currentLift,from=amount,delta=value-from;
    const scene=get('svg');
    scene.setAttribute('aria-label',`Jarra de ${value} ml. Quedan ${1000-value} ml en la reserva. Objetivo de ${target} ml.`);
    const duration=450+Math.abs(delta)*.85;
    const instant=!delta||matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start=performance.now();
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
    function tick(now){
      if(!zone.isConnected)return;
      const t=instant?1:Math.min(1,(now-start)/duration);
      const pouring=delta>0;
      const f=pouring?ease((t-.28)/.46):ease(t);
      currentLift=pouring?(startLift+(1-startLift)*ease(t/.28))*ease((1-t)/.26):startLift*(1-ease(t));
      amount=t===1?value:from+delta*f;
      draw(amount,currentLift,pouring?ease((t-.28)/.05)*ease((.74-t)/.05):0,now);
      scene.dataset.rest=String(t===1);
      if(t<1)frame=requestAnimationFrame(tick);
    }
    tick(start);
  };
}
function containers(zone,pieces,count){
  zone.innerHTML=bench(repeat(count,i=>{
    const v=pieces[i]||0,x=200+(i-(count-1)/2)*94;
    const scale=Math.cbrt(v/500);
    return v?glass(x,175,84*scale,131*scale,1)+txt(x,204,v+' ml',15):
      `<rect x="${x-36}" y="50" width="72" height="128" rx="12" fill="#fff" opacity=".6" stroke="#608da2" stroke-width="2" stroke-dasharray="5 5"/>${txt(x,117,i+1,19)}${txt(x,204,'Vacío')}`;
  }),'Recipientes · '+pieces.join(', ')+' ml',220);
}
function capacity(zone,data){
  const {pours,size,used}=data;
  const cols=Math.min(5,pours),rows=Math.ceil(pours/cols);
  zone.innerHTML=bench(glass(77,178,104,144,used/1000,true,true)+txt(77,209,used+' ml',15)+
    repeat(pours,i=>{
      const row=Math.floor(i/cols),n=Math.min(cols,pours-row*cols);
      const x=278+(i%cols-(n-1)/2)*44;
      const y=178-(rows-1-row)*79;
      return `<g transform="translate(${x} ${y})">${glass(0,0,36,52,1)}</g>`;
    })+txt(277,209,`${pours} ${pours===1?'vaso':'vasos'} de ${size} ml`,14),'Jarra y vasos de agua',225);
}
function pencil(length){
  return `<rect x="0" y="-8" width="${length-14}" height="16" rx="3" fill="url(#amber46)" stroke="#99511d"/>
    <path d="M12-3H${length-14}M12 4H${length-14}" stroke="#c67916" fill="none"/>
    <rect x="0" y="-8" width="8" height="16" rx="2" fill="#dc716b"/>
    <rect x="7" y="-8" width="7" height="16" fill="url(#steel46)"/>
    <path d="M${length-15} -8L${length} 0l-15 8q-5-3 0-5q-5-3 0-6q-5-2 0-5" fill="#f3cf95" stroke="#a06a33"/>
    <path d="M${length} 0l-6-3v6Z" fill="#293642"/>`;
}
function estimate(zone,icon){
  const wheel=x=>`<g transform="translate(${x} 125)">
    ${repeat(12,i=>`<path transform="rotate(${i*30})" d="M0 0V-44" stroke="#90a5ab"/>`)}
    <circle r="46" stroke="#263846" stroke-width="8" fill="none"/>
    <circle r="41" stroke="white" fill="none"/></g>`;
  const objects={
    '🍎':()=>`<defs><radialGradient id="apple46" cx=".28" cy=".29" r=".75"><stop stop-color="#ffab70"/><stop offset=".45" stop-color="#eb4335"/><stop offset=".85" stop-color="#ae1521"/><stop offset="1" stop-color="#741928"/></radialGradient></defs>
      <path d="M200 57C134 27 117 107 160 161Q172 178 199 170C240 193 272 115 256 73Q240 38 200 57" fill="url(#apple46)"/>
      <path d="M199 62q0-26 13-38" stroke="#694028" stroke-width="6" fill="none"/>
      <path d="M201 46Q168 48 158 18Q196 16 201 46" fill="#498647"/>
      <path d="M195 42l-29-20M159 96q0-14 11-22" fill="none" stroke="#fff" stroke-width="4" opacity=".48"/>`,
    '🚲':()=>`${wheel(114)}${wheel(286)}
      <g fill="none" stroke-width="7"><path d="M114 125L163 65L186 125ZM186 125L253 59L163 65M246 42L286 125" stroke="#117e87"/>
      <path d="M254 58L240 27h25M162 64l-7-21M139 43h33M184 126l12 16h12" stroke="#354254"/>
      <path d="M114 117L186 111a14 14 0 1 1 0 28L114 133a8 8 0 1 1 0-16" stroke="#516571" stroke-width="3"/></g>`,
    '✏️':()=>`<g transform="translate(45 163) rotate(-21) scale(1.3)">${pencil(252)}</g>`,
    '🚪':()=>`<path d="M149 173V14H251V173" stroke="#734933" stroke-width="9" fill="url(#wood46)"/>
      <path d="M165 32h70v48h-70ZM165 98h70v59h-70Z" fill="#a9612922" stroke="#b17443" stroke-width="3"/>
      <circle cx="238" cy="90" r="6" fill="#586572"/><path d="M238 90h-16" stroke="#fffde8" stroke-width="4"/>`,
    '🥛':()=>glass(200,171,94,122,.89),
    '🛁':()=>`<path d="M97 92V43q0-36 37-21v16M125 38h18M119 160v14M281 160v14" fill="none" stroke="#617c88" stroke-width="9"/>
      <ellipse cx="200" cy="91" rx="137" ry="17" stroke="white" stroke-width="8" fill="url(#water46)"/>
      <path d="M60 92Q200 111 340 92Q326 164 282 164H118Q78 164 60 92Z" stroke="#93b3bf" stroke-width="2" fill="url(#glass46)"/>
      <path d="M59 93Q200 115 341 93" fill="none" stroke="white" stroke-width="10"/>`,
    '📎':()=>`<g transform="translate(203 100) rotate(54)" fill="none" stroke="url(#steel46)" stroke-width="9"><path d="M-31 22V-48a31 31 0 0 1 62 0V53a23 23 0 0 1-46 0V-43a14 14 0 0 1 28 0v75"/></g>`,
    '📚':()=>`<path d="M185 40a15 18 0 0 1 30 0M141 100Q110 183 159 158M259 100Q290 183 241 158" fill="none" stroke="#203e52" stroke-width="10"/>
      <rect x="137" y="33" width="126" height="141" rx="40" fill="#18455e"/>
      <rect x="149" y="37" width="102" height="135" rx="34" fill="#217583"/>
      <rect x="158" y="104" width="84" height="56" rx="15" fill="#60acb6"/>
      <path d="M161 119h78M174 120v11" stroke="#233f54" stroke-width="4"/>
      <path d="M200 55l15 15-15 15-15-15Z" fill="url(#amber46)"/>`,
    '🥄':()=>`<g transform="rotate(-16 200 110)">
      <path d="M110 100Q165 113 323 99a13 13 0 0 1 0 26Q182 111 110 127" fill="url(#steel46)" stroke="#567484"/>
      <ellipse cx="107" cy="113" rx="55" ry="33" fill="url(#steel46)"/>
      <ellipse cx="107" cy="113" rx="47" ry="26" fill="url(#water46)"/>
      <path d="M69 112q7-17 37-17" stroke="white" stroke-width="4" fill="none"/></g>`,
    '⚽':()=>`<defs><radialGradient id="ball46" cx=".35" cy=".26" r=".78"><stop offset=".45" stop-color="white"/><stop offset="1" stop-color="#9daebd"/></radialGradient></defs>
      <g transform="translate(200 98)"><circle r="76" stroke="#98abb4" fill="url(#ball46)"/>
      ${repeat(5,i=>`<g transform="rotate(${72*i})"><path d="M0-26V-51L23-66L54-49" fill="none" stroke="#748698" stroke-width="2"/><path d="M0-51L-23-66L-15-74Q0-78 15-74L23-66Z" fill="#1c3246"/></g>`)}
      <path d="M0-26L25-8L15 21H-15L-25-8Z" fill="#22384f"/></g>`
  };
  zone.innerHTML=bench(shadow(200,176,icon==='🚲'?145:65)+objects[icon](),'Objeto para estimar',207);
}

function ruler(){
  const area=el(desk,'div','','measure46'),ctrl=el(desk,'div','','choices46');
  const pitch=16,base=24,left=base+d.start*pitch,right=left+d.len*pitch;
  const max=d.start+2;
  let shift=0,drag;
  area.innerHTML=bench(`<defs><clipPath id="strip46"><rect width="374" height="200"/></clipPath></defs>
    ${shadow((left+right)/2,66,d.len*pitch*.5)}
    <g transform="translate(${left} 55)">${pencil(d.len*pitch)}</g>
    <g clip-path="url(#strip46)">
      <g class="tape46">
        <rect y="81" width="370" height="49" fill="#47350c" opacity=".22" rx="3"/>
        <rect y="78" width="370" height="49" fill="url(#amber46)" stroke="#916029"/>
        ${repeat(221,i=>{
          const x=i*pitch/10;
          const cm=i/10;
          return `<path d="M${x} 78v${i%10===0?19:i%5===0?13:7}" stroke="#272417" stroke-width="${i%10===0?1.35:.65}"/>`+
            (i%10===0?`<text x="${x}" y="112" font-family="system-ui" text-anchor="middle" fill="${cm%10===0?'#ab2820':'#172432'}" font-size="12" font-weight="800">${cm}</text>`:'');
        })}
        <path d="M0 78h12v19H0M0 78v49" stroke="#415464" fill="url(#steel46)" stroke-width="1.5"/>
        <circle cx="6" cy="85" r="2" fill="#35444b"/>
        ${txt(21,123,'cm',9)}
      </g>
    </g>
    <g transform="translate(370 67)">
      <path d="M0 8Q0 0 10 0H35V73H0Z" fill="#263949"/>
      <path d="M6 17Q6 7 15 7H36V65H6Z" fill="url(#amber46)"/>
      <path d="M13 25h10m-10 6h10m-10 6h10" stroke="#684612" stroke-width="3"/>
    </g>
    ${[left,right].map(v=>`<path d="M${v} 40V26M${v} 66V96" stroke="#ad3223" stroke-width="1.6" stroke-dasharray="3 2"/><path d="M${v-4} 37h8l-4 6Z" fill="#ad3223"/>`).join('')}
    <path d="M${left} 27H${right}" stroke="#ad3223" stroke-width="1.5"/>
    ${txt((left+right)/2,20,'? cm',13)}
    ${txt(193,162,'Cada división pequeña es 1 mm',13)}`,'Cinta métrica y lápiz',184);
  const scene=area.querySelector('svg'),tape=area.querySelector('.tape46');
  const arrows=el(ctrl,'div','','choices46 adjust46');
  const move=n=>{
    if(done)return;
    shift=Math.max(0,Math.min(max,Math.round(n)));
    tape.setAttribute('transform',`translate(${base+shift*pitch} 0)`);
    scene.setAttribute('aria-label',shift>d.start?'El cero está después del inicio del lápiz.':`Lápiz de la marca ${d.start-shift} a la ${d.start+d.len-shift} cm.`);
    back.disabled=shift===0;forward.disabled=shift===max;
  };
  const back=btn(arrows,'← 1 cm',()=>move(shift-1));
  el(arrows,'span','Arrastra la cinta');
  const forward=btn(arrows,'1 cm →',()=>move(shift+1));
  scene.onpointerdown=e=>{
    if(done||e.button!==0)return;
    drag={x:e.clientX,shift};scene.setPointerCapture(e.pointerId);
  };
  scene.onpointermove=e=>{
    if(drag)move(drag.shift+(e.clientX-drag.x)*400/scene.getBoundingClientRect().width/pitch);
  };
  scene.onpointercancel=scene.onlostpointercapture=scene.onpointerup=()=>{drag=null;};
  move(0);
  $('reto').textContent='Mide el lápiz en centímetros. Alinea el cero con su extremo izquierdo.';
  answer=String(d.len);help='Arrastra la cinta o usa las flechas. Lee la marca que coincide con la punta.';
  extra=`${d.start+d.len} − ${d.start} = ${d.len} cm.`;
  const f=el(ctrl,'input');f.type='number';f.min=0;f.max=21;f.inputMode='numeric';f.placeholder='cm';f.setAttribute('aria-label','Longitud en cm');
  const submit=btn(ctrl,'Comprobar',()=>{
    if(!f.value)return msg('Escribe la longitud en centímetros.');
    check(f.value,null,shift===d.start?'Observa la marca de la punta del lápiz.':'Ajusta el cero al inicio del lápiz y vuelve a leer la marca de la punta.');
  },'primary46');
  f.onkeydown=e=>{if(e.key==='Enter')submit.click();};
}
// Equal arms with a damped restoring torque. Keep the angular velocity across
// successive changes of load and constrain both trays to stay horizontal.
function balance(zone,target){
  const arm=111,cx=180,cy=96,limit=.315;
  zone.innerHTML=bench(`
    <defs>
      <linearGradient id="brass46"><stop stop-color="#ba742e"/><stop offset=".45" stop-color="#ffe1a0"/><stop offset="1" stop-color="#e49839"/></linearGradient>
      <linearGradient id="metal46"><stop stop-color="#165457"/><stop offset=".4" stop-color="#4caaa4"/><stop offset="1" stop-color="#146662"/></linearGradient>
    </defs>
    <g transform="translate(20 0)"><ellipse cx="180" cy="158" rx="120" ry="6" fill="#cfe2df" stroke="none"/>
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
    <text class="stable46" x="180" y="18" text-anchor="middle" fill="#075950" font-size="12" font-weight="800" stroke="none"></text></g>`,'Balanza',185);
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
  const update=mass?balance(zone,d.target):pour?transfer(zone,d.target):null;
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
    if(update)update(v,pieces);
    else containers(zone,pieces,d.containers.length);
    desk.dataset.count=pieces.length;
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
    capacity(display,d);
    extra=d.model;choices(item.options);
  }
  else if(d.icon){estimate(el(desk,'div'),d.icon);extra='Referencia aproximada · '+d.model+'. '+help;choices(item.options);}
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
