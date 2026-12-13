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
  // Una pareja por caso. La consigna fija el significado o el signo que se evalúa.
  const cases = {
    'Detectives de ortografía': [
      [['La sopa está fría.','La zopa está fría.','sopa se escribe con s'],['Mi gato bebe agua.','Mi gato bebe aua.','agua lleva g'],
        ["La luna brilla.", "La luna briya.", "Brilla se escribe con ll."], ["El pato nada.", "El pato nadaa.", "La palabra nada termina en una sola a."]],
      [['El perro corre.','El pero corre.','Entre vocales, el sonido fuerte de perro lleva rr'],['El campo es verde.','El canpo es verde.','Antes de p se escribe m'],
        ["Suena la campana.", "Suena la canpana.", "Antes de p se escribe m."], ["El burro come.", "El buro come.", "Burro lleva rr."]],
      [['El árbol da sombra.','El arbol da sombra.','Árbol es llana y termina en l'],['El pájaro canta.','El pajaro canta.','Las esdrújulas llevan tilde'],
        ["El lápiz es azul.", "El lapiz es azul.", "Lápiz es llana y termina en z."], ["El camión llegó.", "El camion llegó.", "Camión es aguda y termina en n."]],
      [['Ayer hubo tormenta.','Ayer ubo tormenta.','Hubo es una forma de haber'],['El río baja lleno.','El rio baja lleno.','La í tónica de río forma hiato'],
        ["He hecho un dibujo.", "He echo un dibujo.", "Hecho viene de hacer."], ["María ha venido.", "María a venido.", "Ha venido se forma con haber."]]
    ],
    'Detectives de significado': [
      [['Oigo con los oídos.','Oigo con los ojos.','¿Qué parte del cuerpo sirve para oír?'],['Veo con los ojos.','Veo con los pies.','Piensa en el sentido de la vista.'],
        ["Camino con los pies.", "Camino con la nariz.", "¿Qué usas para andar?"], ["El sol da luz.", "El sol da oscuridad.", "Piensa en el día."]],
      [['El hielo se derrite con el calor.','El hielo se derrite con el frío.','Piensa en un cubito al sol.'],['El lunes va antes del martes.','El lunes va después del martes.','Recita la semana desde el lunes.'],
        ["Una hora tiene sesenta minutos.", "Una hora tiene seis minutos.", "Piensa en el reloj."], ["Un cuadrado tiene cuatro lados.", "Un cuadrado tiene tres lados.", "Dibuja el cuadrado."]],
      [['Un kilo pesa más que medio kilo.','Un kilo pesa menos que medio kilo.','Compara una unidad con su mitad.'],['El doble de tres es seis.','El doble de tres es cinco.','Suma tres y tres.'],
        ["Un litro son mil mililitros.", "Un litro son cien mililitros.", "Recuerda la equivalencia del litro."], ["Medio día son doce horas.", "Medio día son ocho horas.", "Divide 24 entre dos."]],
      [['Si un vaso está vacío, no contiene agua.','Si un vaso está vacío, está lleno de agua.','Vacío y lleno son antónimos.'],['Si todos han llegado, no falta nadie.','Si todos han llegado, falta alguien.','¿Qué significa todos?'],
        ["Si el tren se detiene, deja de avanzar.", "Si el tren se detiene, avanza más deprisa.", "Detenerse significa pararse."], ["Una noticia falsa no es cierta.", "Una noticia falsa siempre es cierta.", "Falso y cierto son antónimos."]]
    ],
    'Detectives de puntuación': [
      [['Hoy sale el sol.','Hoy sale el sol','Una oración enunciativa termina en punto.'],['Ana lee.','Ana lee,','Es el final del texto.'],
        ["Luis salta.", "Luis salta", "Cierra la oración con un punto."], ["El pez nada.", "El pez nada,", "Es el final del texto."]],
      [['¿Cómo te llamas?','Cómo te llamas?','La pregunta necesita dos signos.'],['¡Qué frío hace!','¡Qué frío hace','Busca el cierre de la exclamación.'],
        ["¿Dónde estás?", "¿Dónde estás", "Cierra la pregunta."], ["¡Qué sorpresa!", "Qué sorpresa!", "Abre la exclamación."]],
      [['Traigo pan, leche y peras.','Traigo pan leche y peras.','Separa los elementos de la lista.'],['Ven aquí, Leo.','Ven aquí Leo.','Separa el nombre de la persona a la que llamas.'],
        ["Ana, ven aquí.", "Ana ven aquí.", "Separa el nombre de la persona a la que llamas."], ["Veo nubes, lluvia y viento.", "Veo nubes lluvia y viento.", "Separa los elementos de la lista."]],
      [['El perro de mi tía duerme.','El perro de mi tía, duerme.','No separes el sujeto del verbo con una coma.'],['¿Quién viene hoy?','¿Quién viene hoy?.','Tras el signo de cierre no se añade punto.'],
        ["Mis dos mejores amigos llegaron.", "Mis dos mejores amigos, llegaron.", "Evita la coma entre sujeto y verbo."], ["¡Qué alegría verte!", "¡Qué alegría verte!.", "No se añade punto después del cierre."]]
    ]
  };
  const freeModes={palabras:'Laboratorio de palabras','clases-palabras':'Amplía la oración','taller-escritura':'De palabras a texto'};
  // Dos modelos mínimos por curso para las series que antes usaban un único banco.
  const courseRows={
    palabras:[
      [['🐻','Forma osito.','os|ito','ita|ote','Termina en -ito.'],['🏠','Forma casita.','cas|ita','ito|ona','Termina en -ita.']],
      [sets.palabras[0],sets.palabras[3]],
      [sets.palabras[1],sets.palabras[2],['🔁','Forma una palabra que signifique volver a leer.','re|leer','in|des','Empieza por re-.']],
      [['⚖️','Forma lo contrario de igualdad.','des|igual|dad','re|mente','Primero escribe el prefijo des-.'],['📚','Forma el verbo que significa ordenar de nuevo.','re|orden|ar','des|ante','Añade re- delante de la raíz.']]
    ],
    ortografia:[
      [['🧑','Forma papá con dos sílabas.','pa|pá','ma|ba','La segunda sílaba lleva tilde.'],['☕','Forma café.','ca|fé','fe|te','La sílaba fuerte es la última.']],
      [sets.ortografia[0],sets.ortografia[3]],
      [sets.ortografia[2],['📞','Forma teléfono.','te|lé|fo|no','le|fó','Es esdrújula.']],
      [sets.ortografia[1],['🌽','Forma maíz.','ma|íz','iz|ís','Las vocales van separadas.']]
    ],
    'clases-palabras':[
      [['🐱','Empieza por el animal.','El|gato|salta.','saltan.|La','¿Quién salta?'],['🐸','Empieza por el animal.','La|rana|nada.','nadan.|El','¿Quién nada?']],
      [sets['clases-palabras'][1],sets['clases-palabras'][2]],
      [['🦊','Coloca el adjetivo detrás del nombre y termina con el verbo.','El|zorro|rojo|corre.','rojos|corren.','Solo hay un zorro.'],['🐦','Forma el sujeto y añade lo que hace.','Las|aves|migratorias|vuelan.','vuela.|migratoria','El nombre va antes del adjetivo.']],
      [['🎨','Ordena sujeto, verbo en pasado, objeto y lugar.','Las alumnas|pintaron|un mural|en el patio.','pintan|pintó','El verbo concuerda con las alumnas.'],['🌳','Ordena sujeto, verbo en futuro, objeto y lugar.','El jardinero|plantará|un árbol|junto al río.','plantó|plantarán','Piensa en mañana.']]
    ],
    'taller-escritura':[
      [['🌞','Empieza por la mañana.','Me levanto.|Desayuno.|Voy al cole.','Ceno.|Anochece.','¿Qué haces al despertar?'],['🐣','Ordena el nacimiento.','Hay un huevo.|Se abre.|Sale el pollito.','Vuelo.|Nado.','Empieza por el huevo.']],
      [sets['taller-escritura'][0],sets['taller-escritura'][1]],
      [sets['taller-escritura'][2],['📋','Ordena las instrucciones para enviar una carta.','Escribe la carta.|Métela en el sobre.|Cierra el sobre.|Échalo al buzón.','Me fui.|Llovió.','¿Qué metes en el sobre?']],
      [['🌧️','Presenta el hecho, su causa y la consecuencia.','No pudimos salir al patio.|Había llovido toda la noche.|Por eso jugamos dentro.','Mañana leeré.|Ayer pinté.','Empieza por lo que no pudimos hacer.'],['📰','Ordena titular, noticia y cita.','Un premio para el colegio|El centro ganó ayer el concurso de cuentos.|«Estamos felices», dijo la directora.','Érase una vez.|Un abrazo.','El titular no termina en punto.']]
    ]
  };
  const wordLab=[
    ['pan','pan|ecillo','pan|adero','pan|adería'],['flor','flor|ero','flor|ista','flor|ecilla'],
    ['hacer','des|hacer','re|hacer'],['orden','orden|ar','des|orden','des|orden|ar','re|orden|ar'],
    ['feliz','in|feliz','feliz|mente','in|feliz|mente'],['igual','des|igual','igual|dad','des|igual|dad'],
    ['útil','in|útil','útil|mente','in|útil|mente'],['legal','i|legal','legal|mente','i|legal|mente']
  ];
  const grades = [
    {goal:'Escribe quién participa y qué hace. Termina con un punto.',parts:['Inicio','Final']},
    {goal:'Cuenta qué ocurrió al principio, después y al final.',parts:['Inicio','Después','Final']},
    {goal:'Presenta a los personajes, plantea un problema y explica la solución. Usa conectores.',parts:['Inicio','Problema','Solución']},
    {goal:'Describe el lugar, plantea un conflicto y explica sus consecuencias. Revisa los conectores y evita repeticiones.',parts:['Presentación','Conflicto','Desarrollo','Desenlace']}
  ];
  const subjects=[
    ['La niña','curiosa','observa','dibuja','busca'],
    ['Los niños','alegres','observan','dibujan','buscan'],
    ['La maestra','atenta','observa','dibuja','busca'],
    ['Las amigas','inquietas','observan','dibujan','buscan']
  ];
  function editorBanks(grade){
    return [
      ['Sujeto',subjects.slice(0,grade+2).map(row=>row[0])],
      ['Adjetivo',['','sí']],
      ['Verbo',['observar','dibujar','buscar']],
      ['¿Qué?',['una flor','un pájaro','una mariposa','un árbol']],
      ['¿Dónde?',['','en el parque','junto al río','en el jardín']],
      ['¿Cuándo?',['','cada mañana','por la tarde','los domingos']],
      ['¿Para qué?',['','para un proyecto','para la exposición de clase']]
    ].slice(0,grade+4);
  }
  function compose(grade,indices){
    const row=subjects[indices[0]];
    const parts=editorBanks(grade).map(([,options],i)=>options[indices[i]]);
    const subject=[row[0],parts[1]&&row[1]].filter(Boolean).join(' ');
    const predicate=[row[2+indices[2]],...parts.slice(3)].filter(Boolean).join(' ')+'.';
    return [subject,predicate];
  }
  const languageModes={
    palabras:['Letras','Sílabas','Prefijos y sufijos','Familias de palabras','Palabras compuestas'],
    'clases-palabras':['Detectives gramaticales','Construir oraciones',...Object.keys(cases)],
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
    if(Object.hasOwn(cases,mode)){
      const [good,bad,why]=pick(cases[mode][level]);
      const other=valid?bad:good;
      const hint=({'Detectives de ortografía':'Revisa las letras y las tildes.','Detectives de significado':'Piensa si lo que dice es cierto.','Detectives de puntuación':'Comprueba los signos de la frase.'})[mode];
      return {...make('🔍','«'+(valid?good:bad)+'» ¿Está bien o la cambiarías?',
        [valid?'Está bien':other],[valid?other:'Está bien'],hint,why),caseId:good};
    }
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
      const [art,a,b]=pick([['🌻','gira','sol'],['🥫','abre','latas'],['✏️','saca','puntas'],['🧩','rompe','cabezas'],['🚗','lava','coches'],['🥜','casca','nueces'],['📄','pisa','papeles'],['🛟','salva','vidas']].slice(0,2+level*2));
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

  function gradedChallenge(app,grade,pace,mode){
    const level=grade===''?pace:Number(grade);
    let item=languageChallenge(app,level,mode);
    if(grade!=='' && ['Prefijos y sufijos','Sílabas con tilde','Construir oraciones','Textos breves'].includes(mode)){
      const row=courseRows[app][level];
      const [art,prompt,key,distractors,hint]=pick(row);
      item={art,prompt,voice:prompt,answer:key.split('|'),extra:distractors.split('|'),hint};
    }
    if(item.answer.length>1)item.extra=shuffle(item.extra).slice(0,pace);
    return item;
  }
  function adapt(level,streak,success,max=2){
    if(!success)return [Math.max(0,level-1),0];
    return streak>=1?[Math.min(max,level+1),0]:[level,streak+1];
  }
  if(typeof module!=='undefined' && module.exports){module.exports={gradedChallenge,compose,editorBanks,wordLab,challenge,adapt,shuffle,languageModes,languageChallenge};return;}
  const card=document.documentElement.dataset.activity;
  const direct={
    'laboratorio-palabras':'palabras',
    'constructor-oraciones':'clases-palabras',
    'detectives-lengua':'clases-palabras',
    'de-palabras-a-texto':'taller-escritura'
  }[card];
  const app=direct||card;
  const detective=card==='detectives-lengua';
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
  const modes=detective?languageModes[app].filter(m=>m.startsWith('Detectives')):languageModes[app];
  const tracked=direct ? new URLSearchParams(location.search).has('aula')||launch.dataset.record==='yes' : launch.dataset.record==='yes';
  let previous='',section=null,entry=launch;
  // La composición admite varias soluciones. Solo los retos cerrados reciben nota.
  let course,studio,creation='',printCreation,readCreation,challengeNodes;
  const drafts=new Map();
  function openStudio(){
    const grade=Number(course.value||'2');
    let resetCreation;
    const writing=app==='taller-escritura';
    const lab=app==='palabras';
    const state=drafts.get(grade)||{base:0,prefix:'',suffix:'',indices:Array(7).fill(0),text:grades[grade].parts.map(()=>''),target:0};
    drafts.set(grade,state);
    studio.replaceChildren();
    function part(parent,tag,text,cls=''){
      const node=document.createElement(tag);node.textContent=text;node.className=cls;parent.append(node);return node;
    }
    function button(parent,text,handler){
      const b=part(parent,'button',text);b.type='button';b.onclick=handler;return b;
    }
    function select(parent,name,options,index,handler){
      const label=part(parent,'label',name);
      const input=part(label,'select','');
      input.setAttribute('aria-label',name);
      options.forEach((v,i)=>input.add(new Option(v||'Sin añadir',i)));
      input.selectedIndex=index;input.onchange=()=>handler(input.selectedIndex);
      return input;
    }
    part(studio,'h2',creation);
    part(studio,'p','Creación libre · Sin nota. Se conserva mientras la página esté abierta.','studio-note');
    const guide=part(studio,'p',lab?'Elige una base y prueba qué cambia al añadir piezas.':writing?grades[grade].goal:'Elige quién realiza la acción. Amplía el sujeto y el predicado.');
    const form=part(studio,'div','','studio-form');
    const result=part(studio,'div','','studio-result');
    result.setAttribute('aria-live','polite');
    const notes=part(studio,'p','','studio-note');
    if(lab){
      const available=wordLab.slice(0,2+grade*2);
      const bases=available.map(row=>row[0]);
      const prefix=['','des','re','in','i'].slice(0,[1,3,4,5][grade]);
      const suffix=['',...new Set(available.flatMap(row=>row.slice(1).map(w=>w.split('|').at(-1)).filter(w=>w!==row[0])))];
      const pre=select(form,'Prefijo',prefix,0,i=>{state.prefix=prefix[i];update()});
      if(!grade)pre.parentElement.hidden=true;
      select(form,'Base',bases,state.base,i=>{state.base=i;state.prefix=state.suffix='';update()});
      const post=select(form,'Sufijo',suffix,0,i=>{state.suffix=suffix[i];update()});
      function update(){
        const [base,...words]=available[state.base];
        const pieces=[state.prefix,base,state.suffix].filter(Boolean);
        const known=pieces.length===1||words.includes(pieces.join('|'));
        result.textContent=pieces.join(' + ')+(known&&pieces.length>1?' → '+pieces.join(''):'');
        notes.textContent=known?(pieces.length===1?'Prueba a formar una palabra de la misma familia.':'Explica qué significa «'+pieces.join('')+'».'):'Esta combinación no está en el banco. Prueba otra o consúltala con tu docente.';
        pre.selectedIndex=prefix.indexOf(state.prefix);post.selectedIndex=suffix.indexOf(state.suffix);
        const examples=words.map(w=>w.replaceAll('|',' + '));
        help.textContent=examples.join('  ·  ');
        printCreation=()=>[guide.textContent,result.textContent,notes.textContent,...examples];
        readCreation=()=>known?pieces.join('')+'. '+notes.textContent:notes.textContent;
      }
      const details=part(studio,'details','');
      part(details,'summary','Ver combinaciones de ejemplo');
      const help=part(details,'p','');
      resetCreation=()=>{state.prefix=state.suffix='';update()};
      update();
    }else{
      const fields=editorBanks(grade).map(([name,options],i)=>select(form,name,
        i===1?['','Añadir adjetivo']:options,state.indices[i],index=>{state.indices[i]=index;update()}));
      const sentence=()=>compose(grade,state.indices).join(' ');
      function update(){
        const [subject,predicate]=compose(grade,state.indices);
        result.replaceChildren();
        part(result,'span',subject,'studio-subject');result.append(' ');part(result,'span',predicate,'studio-predicate');
        notes.textContent='Sujeto · '+subject+'  /  Predicado · '+predicate;
      }
      update();
      resetCreation=()=>{fields.forEach((field,i)=>field.selectedIndex=state.indices[i]=0);update()};
      printCreation=()=>[guide.textContent,sentence(),notes.textContent];
      readCreation=sentence;
      if(writing){
        const actions=part(studio,'div','','tools');
        const parts=grades[grade].parts;
        const target=select(actions,'Párrafo',parts,state.target,i=>state.target=i);
        button(actions,'Añadir oración',()=>{
          const field=areas[state.target];
          field.value=(field.value.trim()+' '+sentence()).trim();
          state.text[state.target]=field.value;
          field.focus();
        });
        const areas=parts.map((name,i)=>{
          const label=part(studio,'label',name);
          const field=part(label,'textarea','');
          field.rows=3;field.value=state.text[i];field.placeholder='Escribe o añade una oración…';
          field.onfocus=()=>target.selectedIndex=state.target=i;
          field.oninput=()=>state.text[i]=field.value;
          return field;
        });
        part(studio,'p','Revisa las mayúsculas, los puntos y el orden de las ideas. Imprime tu texto antes de salir.');
        readCreation=()=>state.text.filter(t=>t.trim()).join('\n\n')||sentence();
        printCreation=()=>[guide.textContent,...parts.map((name,i)=>name+'\n'+(state.text[i].trim()||'___________________________________'))];
      }
    }
    const actions=part(studio,'div','','tools');
    if(speech)button(actions,writing?'Escuchar texto':'Escuchar',speak);
    button(actions,lab?'Quitar afijos':'Reiniciar oración',resetCreation);
    if(!direct)button(actions,'Volver a los retos',()=>{section.selectedIndex=0;next()});
    dialog.scrollTop=0;
  }
  const taskName=()=>section?'Piezas · '+section.value:'Piezas';
  if(modes){
    dialog.classList.add('language-pieces');
    el('#piece-title').textContent=tracked?'Piezas · sesión registrada':'Piezas · práctica libre';
    const choices=document.createElement('div');choices.className='tools';
    section=document.createElement('select');section.setAttribute('aria-label','Taller de Lengua');
    if(!direct||detective)modes.forEach(name=>section.add(new Option(name,name)));
    if(!detective&&freeModes[app])section.add(new Option(freeModes[app],freeModes[app]));
    course=document.createElement('select');course.setAttribute('aria-label','Curso de práctica');
    course.add(new Option('Curso automático',''));
    for(let i=0;i<4;i++)course.add(new Option((i+1)+'.º de Primaria',String(i)));
    // A late profile must never discard a draft or an explicit choice.
    let touched=false;
    for(const event of ['pointerdown','keydown','input','change','click'])
      dialog.addEventListener(event,()=>{touched=true},{capture:true,once:true});
    window.workshopSupport=grade=>{
      if(touched||![1,2,3,4].includes(grade))return;
      const value=String(grade-1);
      if(course.value===value)return;
      course.value=value;
      if(dialog.open)next();
    };
    course.onchange=()=>{streak=0;next()};
    challengeNodes=[...dialog.children].slice(1);
    studio=document.createElement('div');studio.className='studio';studio.hidden=true;
    dialog.append(studio);
    section.onchange=()=>{streak=0;next()};
    pace.add(new Option('Desafío','3'));
    const print=document.createElement('button');print.textContent='Imprimir ficha';print.type='button';
    print.onclick=()=>{
      const page=window.open('','_blank');if(!page){show('Permite ventanas emergentes para imprimir.');return}
      const add=(tag,text)=>{const part=page.document.createElement(tag);part.textContent=text;page.document.body.append(part)};
      add('style','body{font:17px/1.5 system-ui;margin:2em}p{border:1px dashed #555;padding:12px;white-space:pre-line}');add('h1',section.value);
      add('div','Nombre _______________________________   Fecha ______________');
      if(creation){
        for(const line of printCreation())add('p',line);
        page.print();return;
      }
      add('h3',round.print||round.prompt);
      for(const token of tiles)add('p',token);
      add('div','Recorta y coloca las piezas. Explica tu elección.');
      page.print();
    };
    choices.append(section,course,print);el('.scene').before(choices);
    if(!direct&&freeModes[app]){
      const create=document.createElement('button');
      create.type='button';create.className='create-now';create.textContent=freeModes[app];
      create.onclick=()=>{section.value=freeModes[app];next()};
      choices.append(create);
    }
    const host=!direct&&document.querySelector(({palabras:'main .hero','clases-palabras':'#welcomeView .welcome-lead',ortografia:'main .hero','taller-escritura':'.mode-pills'})[app]);
    if(host){
      const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='open-language-pieces';
      shortcut.textContent=({palabras:'Letras, familias y laboratorio','clases-palabras':'Detectives y oraciones',ortografia:'Practicar con piezas','taller-escritura':'3. Construir textos'})[app]+' ↗';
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
    const voice=new SpeechSynthesisUtterance(creation?readCreation():round.voice);
    voice.lang='es-ES';
    voice.rate=document.getElementById('aula-tts-rate')?.getAttribute('aria-pressed')==='true' ? 0.74 : 0.93;
    if(!creation&&(app==='dictados'||round.print))voice.onerror=e=>{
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
    if(modes){
      creation=section.value===freeModes[app]?section.value:'';
      for(const node of challengeNodes)node.hidden=!!creation;
      studio.hidden=!creation;
      if(!direct&&freeModes[app])el('.create-now').hidden=!!creation;
      if(creation){
        if(tracked)Aula.activate(previous);
        course.options[0].textContent='Por defecto · 3.º';
        openStudio();return;
      }
      course.options[0].textContent='Curso automático';
      studio.replaceChildren();
    }
    let candidate;
    for(let i=0;i<8;i++){
      candidate=modes?gradedChallenge(app,course.value,level,section.value):challenge(app,level);
      if(candidate.caseId&&candidate.caseId===round?.caseId)continue;
      if(!round||(modes?(candidate.print||candidate.prompt)+candidate.answer.join('|')!==(round.print||round.prompt)+round.answer.join('|'):candidate.answer.join('|')!==round.answer.join('|')))break;
    }
    round=candidate;
    chosen=[];done=false;misses=0;helped=false;
    tiles=shuffle([...round.answer,...round.extra]);
    if(modes){
      if(round.answer.length>1&&tiles.every((t,i)=>t===round.answer[i]))tiles.reverse();
      dialog.classList.toggle('story',['Ordenar párrafos','Textos breves'].includes(section.value));
      el('.guide').textContent=round.answer.length===1?'Elige una opción y comprueba tu respuesta.':'Toca o arrastra por orden. Toca una pieza colocada para quitarla.';
      if(tracked){
        Aula.activate(taskName());
        const prompt=round.print||round.prompt;
        Aula.begin(taskName(),['Ordenar párrafos','Textos breves'].includes(section.value)?prompt+' '+tiles.join(' / '):prompt,(course.value===''?'Automático':(Number(course.value)+1)+'.º')+' · Ritmo '+(level+1));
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
  if(direct){
    document.querySelector('.direct-studio').append(dialog);
    dialog.classList.add('direct-panel');
    action('close').hidden=true;
    section.hidden=!detective;
    el('#piece-title').textContent=detective?'Elige qué quieres revisar':'Crea a tu ritmo';
    if(!detective)course.value='2';
    dialog.show();
    next();
    return;
  }
  launch.hidden=false;
  function openWorkshop(trigger){
    entry=trigger;
    if(tracked)previous=Aula.activeMode;
    if(trigger!==launch&&section&&section.selectedIndex&&!creation){section.selectedIndex=0;round=null;streak=0}
    dialog.showModal();if(!round||creation)next();else if(tracked)Aula.activate(taskName());
  }
  launch.onclick=()=>openWorkshop(launch);
})();
