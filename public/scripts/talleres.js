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
const seed=Math.floor(Math.random()*100000);
const solvedByTopic=new Map();
let mode=0,index=0,solved=0,done,topic,item,d,answer,help,extra,attempted;
const desk=$('mesa'),msg=(s,kind='')=>{$('msg').textContent=s;$('msg').dataset.kind=kind;};
const entry=e=>e[0]+' · '+e[1]+' · '+e[2]+(e[5]?' / '+e[5]:'');
const saved=new Set();
let shelf;
function notebook(){
  shelf.replaceChildren();
  if(!saved.size)el(shelf,'p','Al terminar un reto, guarda las palabras que quieras repasar en esta sesión.');
  for(const name of saved){
    const e=Retos.lexicon.find(x=>x[0]===name);
    const row=el(shelf,'div','','entry46');el(row,'b',name);el(row,'p',entry(e));el(row,'i',e[4]);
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
    const card=el(desk,'div','','pad46');el(card,'strong',entry(e));el(card,'p',e[4]);
    const b=btn(card,'Guardar «'+e[0]+'» en mi diccionario',()=>{saved.add(e[0]);notebook();b.disabled=true;b.textContent='Guardada ✓';});
    b.disabled=saved.has(e[0]);
  }
  $('hint').hidden=$('show').hidden=true;$('next').hidden=false;
  $('serie').textContent=topic+' · '+solved+' resueltos';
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
  }
}
function choices(items){
  const area=el(desk,'div','','choices46');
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
function dictionary(){
  const [sort,guide,search,lemma,,abbr]=Retos.wordModes;
  if(topic===sort){
    answer=d.list.join(' · ');extra='Este es el orden de las entradas.';
    $('reto').textContent='Ordena todas las palabras como aparecen en el diccionario.';
    const zone=el(desk,'div','','pad46'),tray=el(desk,'div','','choices46'),picked=[];
    const paint=()=>{
      zone.textContent=picked.length?picked.join(' → '):'Toca o arrastra aquí la primera palabra.';
      tray.replaceChildren();
      for(const word of d.tiles.filter(w=>!picked.includes(w))){
        const add=()=>{picked.push(word);paint();};
        draggable(btn(tray,word,add,'piece46'),zone,add);
      }
    };
    paint();
    btn(desk,'Deshacer',()=>{picked.pop();paint();});
    btn(desk,'Comprobar',()=>{
      if(picked.length<d.list.length)return msg('Coloca todas las palabras antes de comprobar.');
      const wrong=picked.findIndex((w,i)=>w!==d.list[i]);
      check(picked.join(' · '),null,'Revisa el puesto '+(wrong+1)+'. Compara la primera letra diferente.');
    },'primary46');
    help+=' «'+d.list[0]+'» va al principio.';
  }else if(topic===search){
    answer=d.e[0];$('reto').textContent='Localiza la entrada «'+answer+'» y pulsa su definición.';
    const line=el(desk,'div','','line46'),page=el(desk,'div','','pad46');
    let pos=(d.pages.indexOf(d.page)+2)%d.pages.length;
    const paint=()=>{
      line.replaceChildren();page.replaceChildren();
      const list=d.pages[pos];
      btn(line,'← Anterior',()=>{pos--;paint();}).disabled=pos===0;
      el(line,'strong','Página '+(pos+1)+' de '+d.pages.length);
      btn(line,'Siguiente →',()=>{pos++;paint();}).disabled=pos===d.pages.length-1;
      el(page,'strong',list[0][0]+' — '+list.at(-1)[0]);
      const rows=el(page,'div','','pages46');
      for(const e of list){
        const b=btn(rows,entry(e),()=>check(e[0],b,'Compara «'+e[0]+'» con «'+answer+'».'));
      }
    };
    paint();help='Busca en la página '+(d.pages.indexOf(d.page)+1)+'.';extra=help;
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
function instruments(){
  const mass=mode===0,pour=mode===1;
  const zone=el(desk,'div'),tray=el(desk,'div','','choices46'),sum=el(desk,'div','','pad46');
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
    const v=total(),delta=Math.sign(v-target)*18;
    const pan=(x,y,label,color)=>`<g transform="translate(${x} ${y})"><rect x="-41" y="-35" width="82" height="35" rx="6" fill="${color}"/>${txt(0,-13,label)}<path d="M-55 0h110l-10 9h-90Z" fill="#577887"/></g>`;
    const jar=(x,ml,label)=>`<g transform="translate(${x} 23)"><rect y="${120-ml*.12}" width="88" height="${ml*.12}" rx="4" fill="#75d9f3" stroke="none"/><path d="M-5 -3L0 0V120H88V0L93 -3" fill="none"/>${repeat(11,i=>`<path d="M0 ${i*12}h${i%5?10:21}"/>`+(i%5?'':txt(43,i*12+4,1000-i*100,10)))}${txt(44,139,label)}</g>`;
    zone.innerHTML=mass?svg(`<path d="M145 149L180 61L215 149Z" fill="#faaf59"/><path d="M74 ${90-delta} L286 ${90+delta}" stroke-width="6"/><circle cx="180" cy="90" r="8" fill="#fff"/>${pan(74,90-delta,target+' g','#ffda91')}${pan(286,90+delta,v+' g','#8adace')}${txt(74,151,'Paquete')}${txt(286,151,'Pesas')}`,'Paquete '+target+' g, pesas '+v+' g'):
      svg(jar(45,pour?1000-v:target,pour?'Reserva':'Objetivo')+jar(225,v,'Tu mezcla')+`<path d="M153 82h52l-12 -12m12 12 -12 12" fill="none"/>`,'Cantidad reunida '+v+' ml');
    desk.dataset.count=pieces.length;
    if(d.containers){
      zone.innerHTML=svg(repeat(d.containers.length,i=>{
        const x=180+(i-(d.containers.length-1)/2)*82;
        const v=pieces[i]||0;
        return `<rect x="${x-31}" y="22" width="62" height="112" rx="8" fill="#fff"/><rect x="${x-30}" y="${133-v*.22}" width="60" height="${v*.22}" rx="7" fill="#64c8ed" stroke="none"/>`+txt(x,152,v?v+' ml':'Vacío');
      }),'Recipientes utilizados '+pieces.length);
    }
    sum.textContent=(pieces.length?pieces.join(' + ')+' = ':'')+v+' '+unit;
  };
  draw();
  el(tray,'small',mass?'Añade pesas':'Elige cuántos ml verter');
  for(const x of d.pieces){
    const add=()=>{
      if(done)return;
      if(mass&&total()+x>2000)return msg('La báscula solo admite hasta 2 kg. Retira pesas.','bad');
      if(d.containers&&pieces.length>=d.containers.length)return msg('Ya has usado todos los recipientes. Deshaz un paso para cambiar uno.');
      if(!mass&&total()+x>1000)return msg('El recipiente solo admite un litro. Retira agua antes de añadir más.','bad');
      pieces.push(x);draw();msg('');
    };
    draggable(btn(tray,'+ '+x+' '+unit,add,'piece46'),zone,add);
  }
  const ctrl=el(desk,'div','','choices46');
  btn(ctrl,'Deshacer',()=>{pieces.pop();draw();});
  btn(ctrl,'Vaciar',()=>{pieces.length=0;draw();});
  btn(ctrl,'Comprobar',()=>check(total(),null,total()>target?'Te has pasado. Prueba con una cantidad menor.':'Aún falta. Prueba a añadir una cantidad pequeña.'),'primary46');
}
function start(){
  topic=topics[mode];solved=solvedByTopic.get(topic)||0;done=attempted=false;
  [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  item=Retos.make({app,topic,choices:+$('nivel').value+1,level:+$('nivel').value},index,seed);
  d=item.workshopData;answer=item.correct;help=item.hint;extra='';
  desk.replaceChildren();msg('');$('serie').textContent=topic+' · '+solved+' resueltos';
  $('hint').hidden=false;$('show').hidden=$('next').hidden=true;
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
  Aula.activate(topic);Aula.begin(topic,$('reto').textContent,$('nivel').selectedOptions[0].textContent);
}
topics.forEach((name,i)=>{btn(nav,name,()=>{if(i!==mode){mode=i;index++;start();}}).dataset.mode=keys[i];});
if(dict){
  const book=el($('extras'),'details');el(book,'summary','Mi diccionario · solo durante esta sesión');
  shelf=el(book,'div');notebook();
}
$('hint').onclick=()=>{Aula.hint(topic);msg(help);$('show').hidden=false;};
$('show').onclick=()=>{Aula.reveal(topic);finish(false);};
$('next').onclick=$('skip').onclick=()=>{index++;start();};
$('nivel').onchange=()=>{index++;start();};
window.workshopSupport=level=>{const next=String(Math.max(2,Math.min(4,level)));if(!attempted&&!done&&next!==$('nivel').value){$('nivel').value=next;start();}};
start();
})();
