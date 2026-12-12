// Piezas. Los retos se construyen en memoria y nunca se envían al registro.
(() => {
  'use strict';
  const pick = arr => arr[Math.floor(Math.random()*arr.length)];
  const range = n => Array.from({length:n},(_,i)=>i);
  const number = n => 1+Math.floor(Math.random()*n);
  const shuffle = values => {
    const copy=values.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=number(i+1)-1;
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  };
  const sets = {
    palabras: [
      ['🌷','Forma el nombre de quien vende flores.','flor|ista','ero|ería','Empieza por la palabra flor.'],
      ['🔓','Forma lo contrario de hacer.','des|hacer','re|in','Añade un prefijo delante del verbo.'],
      ['🥖','Forma el nombre del lugar donde se vende pan.','pan|adería','era|ecillo','Termina como heladería.'],
      ['🧂','Forma el nombre del recipiente para la sal.','sal|ero','ito|ista','Busca la misma terminación que en azucarero.']
    ],
    ortografia:[
      ['🦁','Construye la palabra león por sílabas.','le|ón','on|ún','La última sílaba es tónica y acaba en n.'],
      ['🦉','Construye la palabra búho por sílabas.','bú|ho','bu|o','La u tónica lleva tilde. No olvides la h.'],
      ['🐦','Forma el nombre del animal que tiene alas y pico.','pá|ja|ro','pa|ga','Es una palabra esdrújula.'],
      ['🌳','Forma la palabra árbol.','ár|bol','ar|vol','La primera sílaba suena con más fuerza.']
    ],
    'taller-lengua-u3':[
      ['🏠','Forma el diminutivo de casa.','cas|ita','ona|azo','Imagina una casa pequeña.'],
      ['🌻','Une dos palabras para nombrar esta flor.','gira|sol','luna|mira','Se orienta hacia el sol.'],
      ['🥛','Forma el aumentativo de vaso terminado en -azo.','vas|azo','ito|illo','Quita la o final antes de añadir la terminación.'],
      ['🕸️','Ordena las sílabas de telaraña.','te|la|ra|ña','sol|nata','Empieza por tela.']
    ],
    'clases-palabras':[
      ['🐈','Ordena el artículo, el nombre y el adjetivo.','El|gato|negro','juega|cantan','Comienza por el artículo.'],
      ['🐶','Ordena el sujeto y el verbo.','Los|perros|corren.','corre.|La','El verbo debe ir en plural.'],
      ['🐝','Construye la oración en pasado.','La|abeja|voló.','volará.|vuela.','Busca lo que ocurrió ayer.'],
      ['🐘','Ordena el artículo, el nombre y el adjetivo.','Un|elefante|grande','camina|saltan','Termina diciendo cómo es.']
    ],
    'expresion-oral':[
      ['🐢','Prepara la descripción y dila en voz alta.','La tortuga|tiene|caparazón.','alas.|vuelan','Piensa en qué protege su espalda.'],
      ['🚲','Ordena la frase y explica por qué.','Me gusta|ir en|bicicleta.','bicicletas|Las','Comienza diciendo lo que te gusta.'],
      ['🍎','Ordena la pregunta y hazla a un compañero.','¿Qué|fruta|prefieres?','prefiere.|frutas.','Empieza con el signo de apertura.']
    ],
    dictados:[
      ['🎧','Escucha y reconstruye la frase.','El|tren|llega.','yega.|llega','Empieza con mayúscula y termina con punto.'],
      ['🎧','Escucha y reconstruye la frase.','Hoy|hace|viento.','ace|biento.','Hoy y hace empiezan por h.'],
      ['🎧','Escucha y reconstruye la frase.','Hay|una|hormiga.','Ay|ormiga.','Busca el verbo haber.'],
      ['🎧','Escucha y reconstruye la frase.','La|jirafa|come|hojas.','girafa|ojas.','Jirafa lleva j y hojas empieza por h.']
    ],
    'taller-escritura':[
      ['🌱','Ordena la historia de la semilla.','Primero, sembré.|Después, regué.|Al final, brotó.','volé|son','Busca el conector de inicio.'],
      ['🥪','Ordena las instrucciones.','Abre el pan.|Añade el queso.|Cierra el bocadillo.','Cerramos|fin','¿Qué necesitas abrir antes de rellenarlo?'],
      ['✉️','Ordena las partes de una carta.','Hola, Sara:|Te escribo desde Huesca.|Un abrazo, Luis.','punto|la','Empieza por el saludo.']
    ]
  };
  function challenge(app,level){
    if(Object.hasOwn(sets,app)){
      const rows=sets[app];
      const [art,prompt,key,extra,hint]=pick(rows);
      const answer=key.split('|');
      return {art,prompt,answer,extra:shuffle(extra.split('|')).slice(0,level),hint,voice:app==='dictados'?answer.join(' '):prompt};
    }
    const a=number(2+level*2)+1,b=number(2+level)+1;
    const dots=(n,color='sky')=>'<span class="bundle '+color+'">'+range(n).map(()=>'<i></i>').join('')+'</span>';
    const tag=t=>'<strong>'+t+'</strong>';
    const many=(n,s)=>range(n).map(()=>s).join('');
    const make=(prompt,art,answer,hint,extra=[],description='')=>({prompt,art,answer:answer.map(String),hint,extra:extra.map(String),description,voice:prompt+' '+description});
    const digits=(prompt,art,value,hint,description)=>make(prompt,art,[...String(value)],hint,
      shuffle(range(10).filter(d=>!String(value).includes(d))).slice(0,level+1),description);
    switch(app){
      case 'mercadito': {
        const total=5*number(level+1)+number(4),f=Math.floor(total/5),t=Math.floor(total%5/2),u=total%5%2;
        return make('Paga '+total+' € con el menor número de piezas. Coloca primero los valores mayores.',
          tag(total+' €'),[...Array(f).fill('5 €'),...Array(t).fill('2 €'),...Array(u).fill('1 €')],
          'Empieza por los billetes de 5 €. Después usa las monedas de 2 € y 1 €.',level?['1 €','1 €','2 €']:[]);
      }
      case 'calculadora': {
        const x=level?10*level+a:a;
        return make('Llega a '+(x+b)+' usando una suma. Empieza por '+x+'.',tag('= '+(x+b)),[x,'+',b],
          'Cuenta desde '+x+' hasta '+(x+b)+'.',['−',b+1,...(level===2?['×']:[])]);
      }
      case 'numero-protagonista': {
        const places=[a,b,number(9),number(9)].slice(0,level+2);
        const parts=places.map((d,i)=>d*10**(places.length-i-1));
        return make('Descompón '+places.join('')+' de mayor a menor.',tag(places.join('')),parts,
          'Mira cuánto vale la primera cifra según su posición.',[0,...(level?[parts[0]+10]:[])]);
      }
      case 'taller-multiplicacion':
        return make('Construye la suma de '+b+' grupos de '+a+'.',many(b,dots(a)),
          range(2*b-1).map(i=>i%2?'+':a),'Cuenta las fichas de un grupo y repite esa cantidad.',[a+1,...(level?[a-1]:[])]);
      case 'penaltis-tablas':
        return digits('Marca gol. ¿Cuánto es '+a+' × '+b+'?',tag(a+' × '+b)+many(b,dots(a,'grass')),a*b,'Suma '+a+' un total de '+b+' veces.');
      case 'taller-problemas':
        return make('Tenía '+a+' canicas y gané '+b+'. Empieza con las que tenía y completa la operación.',
          dots(a)+dots(b,'sun'),[a,'+',b,'=',a+b],'Al ganar canicas aumenta la cantidad.',['−',a+b+1,...(level?[a+b+2]:[])]);
      case 'calculo-mental': {
        const x=10*level+a;
        return digits('Calcula '+x+' + '+b+'.',many(level,dots(10))+dots(a)+dots(b,'sun'),x+b,
          'Cada grupo completo vale diez. Cuenta después las fichas sueltas.');
      }
      case 'operaciones-caja': {
        const x=10*(level+1)+a,y=level*10+b;
        return digits('Suma en columna '+x+' y '+y+'. Coloca el resultado de izquierda a derecha.',
          '<span class="column">'+x+'<br>+ '+y+'</span>',x+y,'Calcula primero las unidades. Si suman diez o más, lleva una decena.');
      }
      case 'reloj-medidas': {
        const h=number(12),min=pick([0,30,15,45].slice(0,level+2)),mm=String(min).padStart(2,'0');
        const hand=(angle,len,color)=>'<path d="M75 75v-'+len+'" transform="rotate('+angle+' 75 75)" stroke="'+color+'" stroke-width="5" stroke-linecap="round"/>';
        const clock='<svg viewBox="0 0 150 150" width="146" height="146"><circle cx="75" cy="75" r="73" fill="white" stroke="#264563" stroke-width="3"/>'+
          range(12).map(i=>'<text text-anchor="middle" fill="#213954" font-size="14" x="'+(75+57*Math.sin(i*Math.PI/6))+'" y="'+(80-57*Math.cos(i*Math.PI/6))+'">'+(i||12)+'</text>').join('')+
          hand(h*30+min/2,32,'#233c59')+hand(min*6,49,'#cc482e')+'</svg>';
        return make('Forma la hora en formato de 12 horas.',clock,[h,':',mm],'La aguja larga marca los minutos. Cada número son cinco minutos.',[h%12+1,String((min+30)%60).padStart(2,'0')],'La aguja corta '+(min?'ha pasado por':'marca')+' el '+h+' y la larga apunta al '+(min/5||12)+'.');
      }
      case 'fracciones-decimales': {
        const d=pick([3,4,5,6,8].slice(0,level+2)),n=number(d-1);
        return make('Construye la fracción coloreada, sin simplificar.','<span class="strip">'+range(d).map(i=>'<i class="'+(i<n?'paint':'')+'"></i>').join('')+'</span>',
          [n,'/',d],'Primero cuenta las partes azules. Después cuenta todas.',[d+1,...(level?[d+2]:[])],n+' partes azules y '+(d-n)+' blancas.');
      }
      case 'geometria-robot': {
        const x=number(level+1),y=number(level+1);
        const grid=range(y+1).map(i=>'<span>'+range(x+1).map(j=>i===y&&j===0?'🤖':!i&&j===x?'🚩':'·').join(' ')+'</span>').join('');
        return make('Lleva el robot a la bandera. Primero ve a la derecha y luego sube.','<div class="grid">'+grid+'</div>',
          [...Array(x).fill('→'),...Array(y).fill('↑')],'Cada flecha mueve una casilla.',['↓','←'],'Hay '+(x+1)+' columnas y '+(y+1)+' filas. Sales de abajo a la izquierda y terminas arriba a la derecha.');
      }
      case 'graficos-datos': {
        const counts=[a,b,a+b],index=number(3)-1;
        return digits('¿Cuántas fichas tiene la fila '+(index+1)+'?',counts.map((n,i)=>'<div class="row">'+(i+1)+' '+dots(n,i===1?'sun':'sky')+'</div>').join(''),
          counts[index],'Cada círculo representa una ficha. Cuenta solo la fila indicada.',counts.map((n,i)=>'Fila '+(i+1)+'. '+'Ficha. '.repeat(n)).join(' '));
      }
      default: return null;
    }
  }

  function adapt(level,streak,success){
    if(!success)return [Math.max(0,level-1),0];
    return streak>=1?[Math.min(2,level+1),0]:[level,streak+1];
  }
  if(typeof module!=='undefined' && module.exports){module.exports={challenge,adapt,shuffle};return;}
  const app=document.documentElement.dataset.activity;
  const launch=document.getElementById('aula-pieces');
  if(!launch || !challenge(app,0))return;
  const dialog=document.createElement('dialog');
  dialog.id='aula-workshop';
  dialog.setAttribute('aria-labelledby','piece-title');
  dialog.innerHTML=`
    <div class="tools"><strong id="piece-title">Piezas · práctica libre</strong><button data-do="close">Volver</button></div>
    <div class="scene" aria-hidden="true"></div>
    <h2 tabindex="-1"></h2>
    <p class="guide">Toca o arrastra las piezas en orden. Toca una colocada para quitarla.</p>
    <div class="slots" role="group" aria-label="Tu respuesta"></div>
    <div class="bank" role="group" aria-label="Piezas disponibles"></div>
    <p class="notice" role="status"></p>
    <div class="tools">
      <button data-do="read">Escuchar</button><button data-do="hint">Pista</button>
      <button data-do="undo">Deshacer</button><button data-do="check">Comprobar</button>
    </div>
    <div class="tools"><label>Ritmo <select aria-label="Ritmo"><option value="auto">Automático</option><option value="0">Con ayuda</option><option value="1">Normal</option><option value="2">Más reto</option></select></label>
    <button data-do="new">Otro reto</button></div>`;
  document.body.append(dialog);
  const el=s=>dialog.querySelector(s), action=name=>el('[data-do="'+name+'"]');
  const bank=el('.bank'),slots=el('.slots'),notice=el('.notice'),pace=el('select');
  const speech='speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  action('read').hidden=!speech;
  let round,tiles,chosen=[],level=1,streak=0,misses=0,helped=false,done=false;
  function show(message,kind=''){
    notice.dataset.kind=kind;
    notice.textContent=message;
  }
  function speak(){
    if(!speech)return;
    speechSynthesis.cancel();
    const voice=new SpeechSynthesisUtterance(round.voice);
    voice.lang='es-ES';
    voice.rate=document.getElementById('aula-tts-rate')?.getAttribute('aria-pressed')==='true' ? 0.74 : 0.93;
    if(app==='dictados')voice.onerror=e=>{
      if(dialog.open && !['canceled','interrupted'].includes(e.error) && round.voice===voice.text)
        el('h2').textContent='Lee y reconstruye la frase. '+round.voice;
    };
    speechSynthesis.speak(voice);
  }
  function tile(id,placed){
    const button=document.createElement('button');
    button.type='button';
    button.textContent=tiles[id];
    button.setAttribute('aria-label',(placed?'Quitar ':'Colocar ')+tiles[id]);
    button.onclick=()=>{
      if(done)return;
      if(placed)chosen.splice(chosen.indexOf(id),1);
      else if(chosen.length<round.answer.length)chosen.push(id);
      draw();
      if(placed||chosen.length<round.answer.length)bank.querySelector('button')?.focus({preventScroll:true});
      else action('check').focus({preventScroll:true});
    };
    if(!placed){
      button.draggable=!matchMedia('(pointer:coarse)').matches;
      button.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));
      button.onpointerdown=e=>{
        if(e.pointerType==='mouse')return;
        const x=e.clientX,y=e.clientY;
        button.setPointerCapture(e.pointerId);
        button.onpointermove=move=>{
          button.style.transform='translate('+(move.clientX-x)+'px,'+(move.clientY-y)+'px)';
          button.style.zIndex='2';
        };
        button.onlostpointercapture=()=>{button.onpointermove=null;button.style.transform='';button.style.zIndex='';};
        button.onpointerup=up=>{
          const box=slots.getBoundingClientRect();
          if(Math.hypot(up.clientX-x,up.clientY-y)<8)return;
          button.onclick=null;
          if(up.clientX>=box.left&&up.clientX<=box.right&&up.clientY>=box.top&&up.clientY<=box.bottom){
            chosen.push(id);
          }
          draw();
        };
      };
    }
    button.disabled=done||(!placed&&chosen.length>=round.answer.length);
    return button;
  }
  slots.ondragover=e=>e.preventDefault();
  slots.ondrop=e=>{
    e.preventDefault();
    const val=e.dataTransfer.getData('text/plain');
    if(!/^\d+$/.test(val))return;
    const id=Number(val);
    if(!done && id<tiles.length && !chosen.includes(id) && chosen.length<round.answer.length){chosen.push(id);draw();}
  };
  function draw(){
    slots.replaceChildren(...chosen.map(id=>tile(id,true)));
    while(slots.children.length<round.answer.length){
      const empty=document.createElement('span');
      empty.textContent=slots.children.length+1;
      slots.append(empty);
    }
    bank.replaceChildren(...range(tiles.length).filter(i=>!chosen.includes(i)).map(id=>tile(id,false)));
    action('undo').disabled=done||!chosen.length;
    action('check').disabled=!done&&chosen.length!==round.answer.length;
    action('check').textContent=done?'Siguiente':'Comprobar';
    action('hint').disabled=done;
  }
  function next(){
    if(speech)speechSynthesis.cancel();
    let candidate;
    for(let i=0;i<8;i++){
      candidate=challenge(app,level);
      if(!round||candidate.answer.join('|')!==round.answer.join('|'))break;
    }
    round=candidate;
    chosen=[];done=false;misses=0;helped=false;
    tiles=shuffle([...round.answer,...round.extra]);
    const scene=el('.scene');
    scene.innerHTML=round.art;
    scene.setAttribute('role','img');
    scene.setAttribute('aria-hidden',round.description?'false':'true');
    scene.setAttribute('aria-label',round.description||'');
    el('h2').textContent=app==='dictados'&&!speech?'Lee y reconstruye la frase. '+round.voice:round.prompt;
    show(level===0?round.hint:'');
    draw();
    el('h2').focus({preventScroll:true});
    dialog.scrollTop=0;
    if(app==='dictados')speak();
  }
  function hint(){
    helped=true;
    const i=firstMismatch();
    show(round.hint+(misses>=2&&i>=0?' En el hueco '+(i+1)+' va «'+round.answer[i]+'».':''));
  }
  function firstMismatch(){return round.answer.findIndex((value,i)=>value!==tiles[chosen[i]]);}
  action('check').onclick=()=>{
    if(done){next();return;}
    const i=firstMismatch();
    if(i!==-1){
      misses++;
      if(misses===1&&pace.value==='auto')[level,streak]=adapt(level,streak,false);
      chosen=chosen.slice(0,i);
      draw();
      if(misses>1)hint();
      else show('Revisa la pieza '+(i+1)+'. '+round.hint,'retry');
      bank.querySelector('button')?.focus({preventScroll:true});
      return;
    }
    if(pace.value==='auto'&&!misses){
      if(helped)streak=0;
      else [level,streak]=adapt(level,streak,true);
    }
    done=true;
    const separator=['palabras','ortografia','taller-lengua-u3','operaciones-caja','calculo-mental','penaltis-tablas','graficos-datos','reloj-medidas','fracciones-decimales'].includes(app)?'':app==='numero-protagonista'?' + ':' ';
    show('✓ Muy bien. '+round.answer.join(separator),'ok');
    draw();
  };
  action('undo').onclick=()=>{chosen.pop();draw();};
  action('new').onclick=next;
  action('read').onclick=speak;
  action('hint').onclick=hint;
  action('close').onclick=()=>dialog.close();
  pace.onchange=()=>{level=pace.value==='auto'?1:Number(pace.value);streak=0;next();};
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.onclose=()=>{if(speech)speechSynthesis.cancel();launch.focus();};
  launch.hidden=false;
  launch.onclick=()=>{dialog.showModal();if(!round)next();};
})();
