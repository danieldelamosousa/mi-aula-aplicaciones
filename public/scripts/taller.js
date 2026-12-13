// Piezas. La práctica libre permanece local. Los talleres de Lengua admiten sesiones registradas.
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

  // Ampliaciones dentro de los talleres existentes.
  const languageModes={
    palabras:['Letras','Sílabas','Prefijos y sufijos','Familias de palabras','Palabras compuestas'],
    'clases-palabras':['Detectives gramaticales','Construir oraciones'],
    ortografia:['Sílabas con tilde','Diptongo o hiato'],
    'taller-escritura':['Ordenar párrafos','Textos breves']
  };
  const builds=[
    ['☀️ sol','🌊 mar','🐟 pez','🐻 o|so','🍞 pan','🌙 lu|na','🏠 ca|sa','🦆 pa|to'],
    ['🐱 ga|to','🦋 ma|ri|po|sa','🥾 bo|ta','🌷 flo|re|ro','🐇 co|ne|jo','🌳 ár|bol','🦁 le|ón','🍅 to|ma|te'],
    ['🚲 bi|ci|cle|ta','🚁 he|li|cóp|te|ro','📚 bi|blio|te|ca','🦉 bú|ho','🚒 bom|be|ros','🌻 gi|ra|sol','🌧️ llu|via','🦅 á|gui|la'],
    ['🌈 ar|co|í|ris','🦖 di|no|sau|rio','🥕 za|na|ho|ria','🚑 am|bu|lan|cia','🛩️ a|vión','🐧 pin|güi|no','🦇 mur|cié|la|go','🌽 ma|íz']
  ];
  const stories=[
    ['🐣|El huevo está entero.|Se rompe la cáscara.|Sale un pollito.','⛄|Cae nieve.|Hago un muñeco de nieve.|El sol lo derrite.','🎁|Recibo un regalo.|Quito el papel.|Veo un libro.','🪁|Suelto hilo.|La cometa sube.|La hago bajar.'],
    ['🌱|Llené la maceta de tierra.|Planté una semilla en esa tierra.|La regué y al cabo de unos días brotó.','🥪|Corté el pan por la mitad.|Puse queso entre las dos mitades.|Cerré el bocadillo y me lo comí.','🚲|Vi que la rueda estaba pinchada.|Mi tío me ayudó a repararla.|Con la rueda ya arreglada, salí de paseo.','🐕|El perro se perdió.|Pegamos carteles con su foto.|Una vecina vio el cartel y nos lo trajo.'],
    ['✉️|Querida Julia:|Te escribo desde Zaragoza para contarte una noticia.|¡Han elegido mi dibujo para el cartel del colegio!|Un abrazo de tu prima Ana.','🧁|Mezcla la harina, el huevo y el azúcar.|Vierte esa mezcla en un molde.|Hornea el bizcocho durante media hora.|Cuando se haya enfriado, córtalo en porciones.','📖|Ayer saqué un libro de la biblioteca.|Al abrirlo encontré una nota entre las páginas.|La nota tenía el nombre de una compañera.|Hoy se la devolví en el recreo.','🎭|Nuestra clase decidió montar una obra.|Una vez elegido el guion, repartimos los papeles.|Con el reparto listo, ensayamos durante un mes.|El día del estreno nos aplaudió todo el colegio.'],
    ['🗞️|El colegio inaugura su huerto escolar|El alumnado abrió este lunes el nuevo huerto en el patio del centro.|Durante el acto, cada clase plantó una hortaliza distinta.|Tras la plantación, la directora anunció que se donará la cosecha.|La primera entrega está prevista para junio.','🔬|¿Dónde se evapora antes el agua?|Para investigarlo, llenamos dos vasos iguales con la misma cantidad.|Dejamos uno al sol y otro a la sombra durante tres horas.|Al terminar ese tiempo, el vaso al sol tenía menos agua.|Según nuestros resultados, en esta prueba el agua se evaporó más deprisa al sol.','🌉|La tormenta dañó el puente del pueblo.|Por ese motivo, el ayuntamiento cerró el paso.|Mientras estuvo cerrado, los vecinos usaron un desvío.|Tras dos semanas de obras, el puente volvió a abrirse.|Desde su reapertura, los vecinos han dejado de usar el desvío.','🎙️|Hoy entrevistamos a una ilustradora de cuentos.|—¿Cuál fue tu primer dibujo para un libro?|—Una ballena que vivía en un río.|—¿Y por qué elegiste ese animal?|—Porque de pequeña soñaba con ver una ballena.']
  ];
  const families=[
    ['pan','panadero','panadería','panecillo'],['flor','florista','florero','florecer'],
    ['libro','librería','librero','librito'],['mar','marino','marinero','marítimo'],
    ['papel','papelera','papelería','papelito'],['zapato','zapatero','zapatería','zapatito'],
    ['jardín','jardinero','jardinería','jardincito'],['fruta','frutero','frutería','frutal']
  ];
  function languageChallenge(app,level,mode,valid=Math.random()<.4){
    const make=(art,prompt,answer,extra,hint,why='',join=' ')=>({art,prompt,answer,extra,hint,why,join,voice:prompt});
    if(mode==='Letras'||mode==='Sílabas'){
      const [art,parts]=pick(builds[level].filter(row=>mode==='Letras'||row.includes('|'))).split(' ');
      const word=parts.replaceAll('|',''),answer=mode==='Letras'?[...word]:parts.split('|');
      const extra=shuffle((mode==='Letras'?[...'mslnptrcoae']:['pa','te','ro','la','ma','co']).filter(t=>!answer.includes(t))).slice(0,level);
      const item=make(art,'Forma la palabra '+(level===0?'«'+word+'»': 'que representa el dibujo')+' con '+mode.toLowerCase()+'. Puedes escucharla.',answer,extra,'Empieza por «'+answer[0]+'».','Por sílabas · '+parts.split('|').join(' · '),'');
      item.voice='Forma la palabra '+word+'. '+word+'.';item.print='Forma «'+word+'» con '+mode.toLowerCase()+'.';return item;
    }
    if(mode==='Familias de palabras'){
      const [base,...other]=pick(families),correct=pick(other.slice(0,level+1));
      const wrong=shuffle(families.filter(row=>row[0]!==base)).slice(0,level+1).map(row=>pick(row.slice(1)));
      return make('🌳','Elige la palabra de la familia de «'+base+'».',[correct],wrong,'Busca una raíz compartida y un significado relacionado.',[base,...other].join(' · '));
    }
    if(mode==='Palabras compuestas'){
      const [art,a,b]=pick([['🌻','gira','sol'],['🥫','abre','latas'],['✏️','saca','puntas'],['🧩','rompe','cabezas'],['🚗','lava','coches'],['🥜','casca','nueces'],['📄','pisa','papeles'],['🛟','salva','vidas']]);
      return make(art,'Une dos partes para formar «'+a+b+'».',[a,b],shuffle(['abre','platos','botellas','salta'].filter(part=>part!==a&&part!==b)).slice(0,level+1),'Busca primero la acción.','Se escribe en una sola palabra.','');
    }
    if(mode==='Diptongo o hiato'){
      const pairs=['ai|re','puer|ta','cie|lo','cui|da|do','au|to','via|je','pei|ne','rui|do'];
      const split=['rí|o','le|ón','ma|íz','bú|ho','pa|ís','po|e|ta','ca|er','ba|úl'];
      const dip=Math.random()<.5,parts=pick((dip?pairs:split).slice(0,2+level*2)),word=parts.replaceAll('|','');
      return make('🔊','¿Hay diptongo o hiato en «'+word+'»?',[dip?'Diptongo':'Hiato'],[dip?'Hiato':'Diptongo'],'Pronuncia la palabra despacio. ¿Van las vocales en la misma sílaba?',parts.replaceAll('|',' · ')+(dip?' · Juntas.':' · Separadas.'));
    }
    if(mode==='Detectives gramaticales'){
      const [noun,plural,adj,verb,verbP,tail]=pick([
        ['gato','gatos','negro','duerme','duermen','en el sofá'],['niña','niñas','alta','juega','juegan','en el patio'],
        ['perro','perros','pequeño','corre','corren','por el parque'],['rana','ranas','verde','salta','saltan','junto al río'],
        ['alumno','alumnos','nuevo','lee','leen','en la biblioteca'],['tortuga','tortugas','lenta','camina','caminan','sobre la arena'],
        ['conejo','conejos','blanco','come','comen','en el huerto'],['abeja','abejas','amarilla','vuela','vuelan','entre las flores']
      ]);
      const many=Math.random()<.5,female=noun.endsWith('a');
      const det=(f,p)=>f?(p?'Las':'La'):(p?'Los':'El');
      const good=[det(female,many),many?plural:noun,adj+(many?'s':''),many?verbP:verb];
      const bad=[det(!female,many),good[1],adj+(many?'':'s'),many?verb:verbP];
      const pos=pick(level===0?[0]:level===1?[0,3]:[0,2,3]),actual=good.slice();
      if(!valid)actual[pos]=bad[pos];
      if(level<2)actual.splice(2,1);
      const sentence=actual.join(' ')+(level>2?' '+tail:'')+'.';
      const options=['Está bien',...[0,3,2].slice(0,level<2?2:3).map(i=>'Cambiar «'+(valid||i!==pos?good[i]:bad[i])+'» por «'+(valid||i!==pos?bad[i]:good[i])+'»')];
      const solution=valid?options[0]:options[1+[0,3,2].indexOf(pos)];
      return make('🔎','«'+sentence+'» ¿Está bien o qué cambiarías?',[solution],options.filter(x=>x!==solution),'Fíjate en «'+good[1]+'». Comprueba género y número.',good.filter((_,i)=>level>=2||i!==2).join(' ')+(level>2?' '+tail:'')+'.');
    }
    if(mode==='Ordenar párrafos'){
      const [art,...answer]=pick(stories[level]).split('|');
      return make(art,'Ordena los fragmentos para que el texto tenga sentido.',answer,[],'Busca qué ocurre primero y a qué se refiere cada fragmento.','Lee ahora el texto completo en voz alta.');
    }
    return challenge(app,level);
  }

  function adapt(level,streak,success,max=2){
    if(!success)return [Math.max(0,level-1),0];
    return streak>=1?[Math.min(max,level+1),0]:[level,streak+1];
  }
  if(typeof module!=='undefined' && module.exports){module.exports={challenge,adapt,shuffle,languageModes,languageChallenge};return;}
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
  const modes=languageModes[app],tracked=launch.dataset.record==='yes';
  let previous='',section=null,entry=launch;
  const taskName=()=>section?'Piezas · '+section.value:'Piezas';
  if(modes){
    dialog.classList.add('language-pieces');
    el('#piece-title').textContent=tracked?'Piezas · sesión registrada':'Piezas · práctica libre';
    const choices=document.createElement('div');choices.className='tools';
    section=document.createElement('select');section.setAttribute('aria-label','Taller de Lengua');
    modes.forEach(name=>section.add(new Option(name,name)));
    section.onchange=()=>{streak=0;next()};
    pace.add(new Option('Desafío','3'));
    const print=document.createElement('button');print.textContent='Imprimir ficha';print.type='button';
    print.onclick=()=>{
      const page=window.open('','_blank');if(!page){show('Permite ventanas emergentes para imprimir.');return}
      const add=(tag,text)=>{const part=page.document.createElement(tag);part.textContent=text;page.document.body.append(part)};
      add('style','body{font:17px/1.5 system-ui;margin:2em}p{border:1px dashed #555;padding:12px;white-space:pre-line}');add('h1',section.value);
      add('div','Nombre _______________________________   Fecha ______________');
      add('h3',round.print||round.prompt);
      for(const token of tiles)add('p',token);
      add('div','Recorta y coloca las piezas. Explica tu elección.');
      page.print();
    };
    choices.append(section,print);el('.scene').before(choices);
    const host=document.querySelector(({palabras:'main .hero','clases-palabras':'#welcomeView .welcome-lead',ortografia:'main .hero','taller-escritura':'.mode-pills'})[app]);
    if(host){
      const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='open-language-pieces';
      shortcut.textContent=({palabras:'Letras, sílabas y familias','clases-palabras':'Detectives gramaticales',ortografia:'Practicar con piezas','taller-escritura':'3. Ordenar párrafos'})[app]+' ↗';
      shortcut.onclick=()=>openWorkshop(shortcut);
      if(app==='taller-escritura')host.append(shortcut);else host.after(shortcut);
    }
  }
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
    if(app==='dictados'||round.print)voice.onerror=e=>{
      if(dialog.open && !['canceled','interrupted'].includes(e.error) && round.voice===voice.text)
        el('h2').textContent=round.print||'Lee y reconstruye la frase. '+round.voice;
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
      candidate=modes?languageChallenge(app,level,section.value):challenge(app,level);
      if(!round||(modes?(candidate.print||candidate.prompt)+candidate.answer.join('|')!==(round.print||round.prompt)+round.answer.join('|'):candidate.answer.join('|')!==round.answer.join('|')))break;
    }
    round=candidate;
    chosen=[];done=false;misses=0;helped=false;
    tiles=shuffle([...round.answer,...round.extra]);
    if(modes){
      if(round.answer.length>1&&tiles.every((t,i)=>t===round.answer[i]))tiles.reverse();
      dialog.classList.toggle('story',section.value==='Ordenar párrafos');
      el('.guide').textContent=round.answer.length===1?'Elige una opción y comprueba tu respuesta.':'Toca o arrastra por orden. Toca una pieza colocada para quitarla.';
      if(tracked){
        Aula.activate(taskName());
        const prompt=round.print||round.prompt;
        Aula.begin(taskName(),section.value==='Ordenar párrafos'?prompt+' '+tiles.join(' / '):prompt,'Nivel '+(level+1));
        if(!level)Aula.hint(taskName());
      }
    }
    const scene=el('.scene');
    scene.innerHTML=round.art;
    scene.setAttribute('role','img');
    scene.setAttribute('aria-hidden',round.description?'false':'true');
    scene.setAttribute('aria-label',round.description||'');
    el('h2').textContent=!speech&&round.print?round.print:app==='dictados'&&!speech?'Lee y reconstruye la frase. '+round.voice:round.prompt;
    show(level===0?round.hint:'');
    draw();
    el('h2').focus({preventScroll:true});
    dialog.scrollTop=0;
    if(app==='dictados')speak();
  }
  function hint(){
    helped=true;
    if(tracked)Aula.hint(taskName());
    const i=firstMismatch();
    show(round.hint+(misses>=2&&i>=0?' En el hueco '+(i+1)+' va «'+round.answer[i]+'».':''));
  }
  function firstMismatch(){return round.answer.findIndex((value,i)=>value!==tiles[chosen[i]]);}
  action('check').onclick=()=>{
    if(done){next();return;}
    const i=firstMismatch();
    if(tracked)Aula.attempt(taskName(),i===-1,chosen.map(id=>tiles[id]).join(round.join??(['palabras','ortografia'].includes(app)?'':' ')));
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
      else [level,streak]=adapt(level,streak,true,modes?3:2);
    }
    done=true;
    const separator=['palabras','ortografia','taller-lengua-u3','operaciones-caja','calculo-mental','penaltis-tablas','graficos-datos','reloj-medidas','fracciones-decimales'].includes(app)?'':app==='numero-protagonista'?' + ':' ';
    show('✓ Muy bien. '+round.answer.join(round.join??separator)+(round.why?' · '+round.why:''),'ok');
    draw();
  };
  action('undo').onclick=()=>{chosen.pop();draw();};
  action('new').onclick=next;
  action('read').onclick=speak;
  action('hint').onclick=hint;
  action('close').onclick=()=>dialog.close();
  pace.onchange=()=>{level=pace.value==='auto'?1:Number(pace.value);streak=0;next();};
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.onclose=()=>{if(speech)speechSynthesis.cancel();if(tracked)Aula.activate(previous);entry.focus();};
  launch.hidden=false;
  function openWorkshop(trigger){
    entry=trigger;
    if(tracked)previous=Aula.activeMode;
    if(trigger!==launch&&section&&section.selectedIndex){section.selectedIndex=0;round=null;streak=0}
    dialog.showModal();if(!round)next();else if(tracked)Aula.activate(taskName());
  }
  launch.onclick=()=>openWorkshop(launch);
})();
