// Clasificación compartida por el portal y el generador sin conexión.
(() => {
  const blocks = {
    mates: [
      {name:'Numeración y fracciones',ids:['numero-protagonista','numeros-romanos','matematicas-manipulativas','fracciones-decimales']},
      {name:'Cálculo mental y tablas',ids:['calculo-mental','penaltis-tablas','entrenamiento-tablas','calculadora']},
      {name:'Operaciones y problemas',ids:['operaciones-caja','operaciones-combinadas','taller-division','detectives-error','taller-problemas']},
      {name:'Medidas, dinero y vida cotidiana',ids:['laboratorio-medidas','reloj-medidas','mi-agenda','mercadito','banco-aula','misiones']},
      {name:'Geometría y espacio',ids:['mosaicos','exploradores','geometria-robot','arquitectos']},
      {name:'Lógica, datos y probabilidad',ids:['argumenta','logica-balanzas','graficos-datos']}
    ],
    lengua: [
      {name:'Palabras y gramática',ids:['diccionario','palabras','laboratorio-palabras','clases-palabras','constructor-oraciones','detectives-lengua']},
      {name:'Ortografía y dictados',ids:['ortografia','ruta-acentuacion','dictados']},
      {name:'Lectura',ids:['lectura','detectives-lectura','laboratorio-lectura']},
      {name:'Escritura',ids:['taller-escritura','de-palabras-a-texto']},
      {name:'Expresión oral',ids:['expresion-oral']},
      {name:'Comunicación y lenguas',ids:['prensa','comunicacion-lenguas']},
      {name:'Poesía y literatura',ids:['taller-poesia']}
    ]
  };
  const keywords = {
    diccionario:'orden alfabético palabras guía abreviaturas acepciones vocabulario infinitivo lema',
    'laboratorio-medidas':'litros mililitros báscula masa capacidad longitud cinta métrica regla pesas trasvases',
    'taller-problemas':'falta un dato datos que sobran inventa la pregunta problema inverso dos estrategias interpretar el resto',
    'banco-aula':'mi banco dinero euros ahorro huchas cajero descuentos ofertas gastos',
    'mi-agenda':'horario escolar fechas calendario año bisiesto',
    'detectives-lectura':'inferencias preguntas pistas emociones entre líneas',
    'laboratorio-lectura':'fluidez lectora sílabas directas inversas mixtas trabadas grupos consonánticos pseudopalabras pronunciación entonación',
    'laboratorio-palabras':'raíz morfología afijos',
    'detectives-lengua':'detectives gramaticales concordancia significado puntuación revisión punto y coma interrogación exclamación',
    'de-palabras-a-texto':'historias ilustradas fábrica de historias construir textos párrafos',
    'constructor-oraciones':'amplía la oración sujeto predicado',
    'ruta-acentuacion':'sílaba tónica diptongo hiato',
    'numero-protagonista':'unidades decenas centenas millares aproximación',
    'matematicas-manipulativas':'ábacos base diez decenas centenas material manipulativo',
    'entrenamiento-tablas':'producto factor oculto división inversa multiplicar tablas sin opciones truco manos tabla del 9',
    'penaltis-tablas':'multiplicar multiplicaciones',
    'operaciones-caja':'llevadas divisiones multiplicaciones algoritmo vertical',
    'operaciones-combinadas':'paréntesis jerarquía prioridad operaciones combinadas orden calcular primero',
    'taller-division':'reparto repartir agrupamientos términos dividendo divisor cociente resto exacta inexacta propiedad resto monedas lápices pinturas',
    'detectives-error':'errores corregir suma resta multiplicación división',
    'reloj-medidas':'longitud masa capacidad litros metros gramos tiempo',
    mercadito:'euros céntimos dinero cajero tienda',
    misiones:'compras ofertas comparar precios',
    'geometria-robot':'polígonos simetría programación',
    arquitectos:'volumen construcción cuerpos geométricos',
    'logica-balanzas':'razonamiento series patrones',
    'graficos-datos':'azar estadística',
    palabras:'letras sílabas familias léxicas sinónimos salud antónimos contrarios vocabulario polisemia diminutivos',
    'clases-palabras':'gramática concordancia colores sujeto predicado tren oraciones sustantivo nombre común propio género número determinantes artículos determinados indeterminados demostrativos cercanía distancia media lejanía',
    ortografia:'tildes mayúsculas signos puntuación punto y coma interrogación exclamación coma dos puntos raya',
    dictados:'escuchar escucha audio revisión',
    lectura:'biblioteca comprensión lectora cuentos leer textos predicción resumen evidencia subrayar intrusa reconstruir comparar párrafos vocabulario',
    'taller-escritura':'párrafos cohesión orden secuencias conectores redacción',
    'pizarra-aula':'temporizador equipos rotaciones rutinas ruleta pizarra estaciones multinivel',
    'expresion-oral':'hablar conversación teatro exposición oral escucha activa',
    'comunicacion-lenguas':'elementos comunicación emisor receptor mensaje canal código lenguaje coloquial formal registro gestos no verbal postura señales lengua de signos lse abecedario dactilológico socorro gracias braille vocales pictogramas arasaac nogales dialectos lenguas españa aragonés catalán gallego euskera español américa',
    'taller-poesia':'poesía poema poemas verso versos estrofa estrofas prosa rima rimas consonante asonante ritmo sílabas medida sinalefa recursos literarios comparación símil metáfora personificación onomatopeya repetición anáfora hipérbole antología labordeta josé antonio labordeta aragón canto a la libertad bécquer golondrinas gloria fuertes lorca machado alberti gabriela mistral juan ramón jiménez rosalía de castro rubén darío miguel hernández samaniego iriarte fábulas romances canciones infantiles señor don gato laboratorio creador estrofas'
  };
  // Only these local controls can be opened from a search result.
  const shortcuts = {};
  function add(app, key, label, aliases, selector) {
    (shortcuts[app] ||= []).push({key, label, aliases, selector});
  }
  function modes(app, items, attribute='mode') {
    for (const [key,label,aliases=''] of items)
      add(app,key,label,aliases,'button[data-'+attribute+'="'+key+'"]');
  }
  add('penaltis-tablas','sumas','Sumas repetidas','grupos iguales aros balones','#tab-sums');
  add('matematicas-manipulativas','grupos','Regletas · Grupos iguales','sumas repetidas','#modes button:nth-child(3)');
  add('penaltis-tablas','duelo','Duelo PDI · 2 a 4 jugadores','competición competitivo dos jugadores fútbol goles penaltis','#duel-open');
  modes('matematicas-manipulativas',[['abaco','Ábaco'],['bloques-base','Bloques multibase','base diez'],['regletas','Regletas · Trenes']],'tool');
  modes('laboratorio-medidas',[['peso','La báscula'],['agua','Trasvases'],['regla','Cinta métrica'],['estima','Estima y comprueba'],['crea','Construye la medida'],['razona','¿Es razonable?']]);
  modes('diccionario',[['orden','Orden alfabético'],['guia','Palabras guía'],['busca','Busca la entrada'],['lema','Forma de diccionario'],['contexto','Significado en contexto'],['abrevia','Abreviaturas']]);
  modes('graficos-datos',[['crear','Construye gráficos'],['encuesta','Encuesta de aula'],['bolsa','Experimenta con la bolsa'],['barras','Gráfico de barras'],['pictograma','Pictograma'],['tabla','Tabla de datos','doble entrada'],['lineas','Líneas y moda'],['probabilidad','Probabilidad','azar sucesos']]);
  modes('logica-balanzas',[['scales','Balanzas','equilibrio'],['patterns','Patrones y máquinas','reglas series'],['vitrinas','Vitrinas y pistas']],'tab');
  modes('clases-palabras',[['agree','Concordancia'],['sentence','Oraciones','sujeto predicado'],['tense','Tiempos verbales'],['conjugate','Conjugación','conjugar verbos'],['modality','Modalidad oracional'],['classify','Clasifica palabras','sustantivos adjetivos pronombres'],['morph','Morfología','sustantivo común propio género número determinantes artículos determinados indeterminados demostrativos cercanía distancia media lejanía']],'tab');
  modes('expresion-oral',[['recita','Recita','poesía poemas recitación'],['roleplay','Role-play','teatro dramatización'],['tabu','Palabras prohibidas'],['dados','Dados de historias'],['describe','Describe y adivina','descripción'],['cabeza','¿Qué tengo en la cabeza?'],['listen','Escucha activa','dictado gráfico instrucciones'],['talk','Exposición oral','guion exposición']],'view');
  modes('comunicacion-lenguas',[['elementos','Elementos de la comunicación','emisor receptor mensaje canal código verbal no verbal'],['registros','Lenguaje coloquial y formal','registro cortesía situación comunicativa'],['gestos','Gestos y no verbal','expresión facial postura señales'],['signos','Lengua de signos y accesibilidad','lse dactilológico braille pictogramas arasaac'],['lenguas','Lenguas y dialectos','españa aragonés catalán gallego euskera variedades español américa']]);
  modes('taller-poesia',[['prosa-verso','Prosa, verso y estrofa','prosa verso estrofa ordena poema'],['rimas','Rimas y musicalidad','rima consonante asonante verso libre empareja'],['ritmo','Ritmo y sílabas','palmadas medida sinalefa estribillo'],['recursos','Recursos literarios','comparación símil metáfora personificación onomatopeya repetición anáfora hipérbole'],['antologia','Retos de antología','labordeta bécquer gloria fuertes lorca machado alberti mistral fábulas romances poesía infantil'],['lab','Laboratorio de rimas y creador','buscador rimas crear estrofas poema propio'],['lecturas','Antología en acuarela · Poemas completos','libro abierto poemas completos leer poesía labordeta canto a la libertad bécquer señor don gato lagarto mariposa cigarra burro flautista']]);
  modes('geometria-robot',[['robot','Robot de las flechas','rutas'],['simetria','Simetría en cuadrícula'],['perimetros','Perímetros'],['figuras','Rectas, ángulos y figuras']]);
  modes('calculo-mental',[['cadenas','Cadenas de operaciones'],['amigos','Amigos del 10, 100 y 1000'],['trucos','Sumas y restas con truco'],['dobles','Dobles, triples y partes','mitades triple tercio cuarto'],['potencias10','×10, ×100 y :10','ceros unidad seguida de ceros dividir entre 10 100 1000 decenas centenas'],['descomposicion','Descomposición × y :','descomponer multiplicar dividir'],['series','Series y saltos'],['estimacion','Estimación y redondeo']]);
  modes('fracciones-decimales',[['colorear','Colorea y lee fracciones'],['comparar','Comparar fracciones'],['operar','Sumar y restar fracciones'],['cantidad','Fracción de una cantidad'],['decimales','Decimales y porcentajes']]);
  modes('operaciones-caja',[['suma','Sumas en columna','sumar llevadas'],['resta','Restas en columna','préstamo llevadas'],['multiplicar','Multiplicar en columna','multiplicación multiplicar por dos cifras 2 cifras'],['division','División en caja','dividir dos cifras 2 cifras cero al cociente'],['prueba','Prueba de la resta y división']]);
  modes('operaciones-combinadas',[['jerarquia','Sin paréntesis (× y :)','jerarquía prioridad'],['parentesis','Con paréntesis','paréntesis'],['completo','Paréntesis y jerarquía','combinadas'],['detecta','¿Qué se hace primero?','prioridad orden']]);
  modes('taller-division',[['reparto','Reparto manipulativo','repartir personas monedas lápices pinturas'],['agrupar','Agrupamientos','grupos bolsas estuches'],['terminos','Términos y tipo','dividendo divisor cociente resto exacta inexacta'],['resto','Resto (r < d) y prueba','propiedad resto prueba']],'tab');
  modes('reloj-medidas',[['leer-reloj','Leer el reloj','qué hora es horas reloj analógico digital'],['poner-hora','Poner la hora'],['duracion','Duración y horarios'],['escalera','Escalera de medidas','unidades metros litros gramos'],['compleja','Comparar y estimar medidas']]);
  function topics(app, list) {
    list.forEach((label,i)=>add(app,'tema-'+i,label,'','#vNav button:nth-child('+(i+1)+')'));
  }
  topics('arquitectos',['Copiar una maqueta','Vistas de cubos','Cubos ocultos','Área y perímetro','Diseñar un plano']);
  topics('mi-agenda',['Fechas y calendario','Antes y después','Horario escolar','Plan semanal','Conflictos horarios','Tiempo transcurrido','Cambio de año','Año bisiesto']);
  topics('banco-aula',['Movimientos bancarios','Objetivo de ahorro','Presupuesto semanal','Comparar ofertas','Descuentos','Compra responsable','Promociones','Precio por unidad']);
  topics('misiones',['Excursión','Cumpleaños','Restaurante','Torneo','Mi habitación','Viaje en tren','Receta','Parque de atracciones','Campamento','Compra semanal','Protectora de animales','Fiesta del colegio','Viaje por Aragón','Huerto escolar','Cine']);
  modes('laboratorio-lectura',[['silabas','Sílabas','directas inversas mixtas trabadas grupos consonánticos'],['palabras','Palabras frecuentes'],['inventadas','Pseudopalabras','palabras inventadas'],['crece','Frases progresivas'],['grupos','Grupos de palabras','pausas'],['eco','Lectura eco','escuchar imitar'],['repite','Lectura repetida','repetición'],['voz','Entonación','exclamación interrogación'],['crono','Lectura cronometrada','precisión palabras por minuto'],['piramide','Pirámides de lectura'],['pausas','Lectura con pausas','puntuación'],['complejas','Sílabas complejas','trabadas inversas mixtas']]);
  modes('pizarra-aula',[['stations','Estaciones y tiempo'],['teams','Equipos y turnos'],['board','Pizarra por turnos'],['routine','Rutinas'],['tools','Herramientas rápidas'],['split','Multinivel','pantalla dividida']],'view');
  add('mercadito','comprar','Voy de compras','comprar con euros pagar monedas billetes precio pago exacto','#buyMode');
  add('mercadito','cambio','Soy cajero','devolver el cambio dar vueltas ticket calcular cambio','#cashMode');
  add('ruta-acentuacion','diptongos','Diptongos e hiatos','diptongo hiato separar vocales','#ruta-stages [data-stage="diptongos"]');
  add('ortografia','signos','Signos (¿? ¡! , ; : —)','interrogación exclamación coma punto y coma dos puntos raya','#tab-signs');
  add('ortografia','puntos','Los puntos','punto y seguido punto y aparte punto final párrafos','#tab-points');
  add('ortografia','mayusculas','Mayúsculas','nombres propios inicio de oración','#tab-capitals');
  add('ortografia','letras','Letras dudosas','b v g j h r rr ll y d z','#tab-letters');
  add('palabras','lexico','Léxico 3.º–4.º','sinónimos salud antónimos polisémicas familias aumentativos diminutivos compuestas gentilicios','#tab-lex');
  for(let n=1;n<=10;n++){
    add('penaltis-tablas','tabla-'+n,'Tabla del '+n,'tablas multiplicar multiplicación '+n,'#mode-practice');
    shortcuts['penaltis-tablas'].at(-1).initialTable=n;
  }
  add('matematicas-manipulativas','geoplano','Geoplano','gomas polígonos superficie','#is-geoplano');
  add('matematicas-manipulativas','vistazo','De un vistazo','subitización cantidades dados palillos','#is-vistazo');
  add('mercadito','recuerda','Recuerda la compra','memoria lista auditiva presupuesto','#is-recuerda');
  add('graficos-datos','azar','Laboratorio de azar','probabilidad dados ruletas carrera monedas','#is-azar');
  add('fracciones-decimales','equivalencias','Construye equivalencias','fracciones superponer completar unidad','#is-equivalencias');
  add('geometria-robot','transforma','Transformaciones','traslaciones giros ampliaciones reducciones','#is-transforma');
  add('laboratorio-lectura','sonidos','Juega con sonidos','conciencia fonológica fonemas omisión','#is-sonidos');
  add('laboratorio-lectura','bingo','Bingo','sílabas sonidos rimas ortografía','#is-bingo');
  add('taller-escritura','historieta','Estudio de cómic','viñetas bocadillos diálogo personajes','#is-historieta');
  add('expresion-oral','consignas','Escucha y coloca','instrucciones comprensión oral consignas','#is-consignas');
  [
      "Coordenadas",
      "Tesoro",
      "Brújula",
      "Leyenda",
      "Sigue la ruta",
      "Balizas",
      "Diseña",
      "Plano del patio",
      "Escala del plano",
    ].forEach((name,i)=>add('exploradores','modo-'+i,name,'','#is-exploradores-'+i));
  [
      "Memoria visual",
      "Memoria auditiva",
      "Atención",
      "Frena a tiempo",
      "Cambia la regla",
      "Memoria de trabajo",
      "Planifica",
      "Doble tarea",
      "Memoria espacial",
      "Tinta y palabra",
      "¿Qué ha cambiado?",
    ].forEach((name,i)=>add('gimnasio','modo-'+i,name,'','#is-gimnasio-'+i));
  [
      "Tangram",
      "Pentominós",
      "Mosaicos",
      "Descomposición",
      "Patrones",
      "Estudio libre",
      "Pieza oculta",
    ].forEach((name,i)=>add('mosaicos','modo-'+i,name,'','#is-mosaicos-'+i));
  ["Números", "Geometría", "Debate", "Fracciones", "Medida", "Azar"].forEach((name,i)=>add('argumenta','modo-'+i,name,'','#is-argumenta-'+i));
  [
      "¿Verdad o bulo?",
      "Hecho u opinión",
      "Publicidad",
      "Mensajes",
      "Privacidad",
      "Contrasta",
      "Imagen y titular",
      "Redacción",
    ].forEach((name,i)=>add('prensa','modo-'+i,name,'','#is-prensa-'+i));
  const ignored=new Set('el la los las un una unos unas de del para por con y e en que es'.split(' '));
  function words(value){
    return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[];
  }
  // One insertion, omission, substitution or transposition in a long word.
  function close(a,b){
    if(a.length<5||Math.abs(a.length-b.length)>1)return false;
    let i=0;
    while(i<a.length&&a[i]===b[i])i++;
    if(a.length!==b.length)return a.slice(i+Number(a.length>b.length))===b.slice(i+Number(b.length>a.length));
    return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
  }
  function matches(term,w){
    if(/^\d+$/.test(term))return w===term;
    return w.startsWith(term)||(term.length>3&&(term===w+'s'||term===w+'es'))||close(term,w);
  }
  // Una sola entrada por actividad. Los términos que escribe el usuario no se guardan.
  const indexedActivities = new WeakMap();
  function activityWords(item,title){
    let entry = indexedActivities.get(item);
    if (!entry || entry.title !== title) {
      const label = words(item.label+' '+item.aliases);
      entry = {title, label, all:label.concat(words(title))};
      indexedActivities.set(item,entry);
    }
    return entry;
  }
  function query(value){
    const tokens=words(value).filter(t=>!ignored.has(t)).slice(0,12);
    const number=tokens.find(t=>/^\d+$/.test(t));
    const table=number&&tokens.some(t=>/^tablas?$/.test(t));
    function fitsWords(pool){
      return tokens.every(t=>pool.some(w=>matches(t,w)));
    }
    function activities(id,title){
      return (shortcuts[id]||[]).filter(item=>{
        if(table&&id==='penaltis-tablas'&&!item.initialTable)return false;
        if(item.initialTable && (!table || String(item.initialTable)!==number))return false;
        const {all,label}=activityWords(item,title);
        return fitsWords(all) && (!!item.initialTable || tokens.some(t=>label.some(w=>matches(t,w))));
      });
    }
    return {fits:text=>fitsWords(words(text)),fitsWords,activities,active:tokens.length>0};
  }
  const catalog = {blocks,keywords,shortcuts,query,words};
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else window.AulaCatalog = catalog;
})();
