// Clasificación compartida por el portal y el generador sin conexión.
(() => {
  const blocks = {
    mates: [
      {name:'Numeración y fracciones',ids:['numero-protagonista','matematicas-manipulativas','fracciones-decimales']},
      {name:'Cálculo mental y tablas',ids:['calculo-mental','penaltis-tablas','calculadora']},
      {name:'Operaciones y problemas',ids:['operaciones-caja','detectives-error','taller-problemas']},
      {name:'Medidas, dinero y vida cotidiana',ids:['reloj-medidas','mercadito','misiones']},
      {name:'Geometría y espacio',ids:['geometria-robot','arquitectos']},
      {name:'Lógica, datos y probabilidad',ids:['logica-balanzas','graficos-datos']}
    ],
    lengua: [
      {name:'Palabras y gramática',ids:['palabras','clases-palabras']},
      {name:'Ortografía y dictados',ids:['ortografia','dictados']},
      {name:'Lectura',ids:['lectura']},
      {name:'Escritura',ids:['taller-escritura']},
      {name:'Expresión oral',ids:['expresion-oral']}
    ]
  };
  const keywords = {
    'numero-protagonista':'unidades decenas centenas millares aproximación',
    'matematicas-manipulativas':'ábacos base diez decenas centenas material manipulativo',
    'penaltis-tablas':'multiplicar multiplicaciones',
    'operaciones-caja':'llevadas divisiones multiplicaciones algoritmo vertical',
    'detectives-error':'errores corregir suma resta multiplicación división',
    'reloj-medidas':'longitud masa capacidad litros metros gramos tiempo',
    mercadito:'euros céntimos dinero cajero huchas',
    misiones:'compras ofertas comparar precios',
    'geometria-robot':'polígonos simetría programación',
    arquitectos:'volumen construcción cuerpos geométricos',
    'logica-balanzas':'razonamiento series patrones',
    'graficos-datos':'azar estadística',
    palabras:'letras sílabas familias léxicas antónimos contrarios raíces morfología laboratorio de palabras polisemia diminutivos',
    'clases-palabras':'detectives gramaticales significado puntuación amplía la oración concordancia colores sujeto predicado tren oraciones',
    ortografia:'diptongo hiato sílaba tónica acentuación separa clasifica',
    dictados:'escucha audio revisión',
    lectura:'biblioteca comprensión detectives',
    'taller-escritura':'de palabras a texto párrafos cohesión orden secuencias conectores redacción',
    'expresion-oral':'hablar conversación teatro'
  };
  // El identificador de un taller es estable y siempre se resuelve dentro de su app.
  const workshops={};
  function add(app,id,name,kind,target){
    (workshops[app]??=[]).push({id,name,kind,target});
  }
  function slug(text){
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  }
  function list(app,kind,names){
    for(const name of names)add(app,slug(name),name,kind,name);
  }
  function tabs(app,entries){
    for(const [selector,name] of Object.entries(entries))add(app,slug(name),name,'tab',selector);
  }
  list('palabras','pieces',['Laboratorio de palabras','Letras','Sílabas','Prefijos y sufijos','Familias de palabras','Palabras compuestas']);
  tabs('palabras',{'#tab-lex':'Léxico y vocabulario'});
  list('clases-palabras','pieces',['Amplía la oración','Construir oraciones','Detectives gramaticales','Detectives de ortografía','Detectives de significado','Detectives de puntuación']);
  list('ortografia','pieces',['Sílabas con tilde','Diptongo o hiato']);
  tabs('ortografia',{'#tab-ruta':'Ruta de acentuación','#tab-accents':'Tildes','#tab-capitals':'Mayúsculas','#tab-points':'Puntos','#tab-letters':'Letras difíciles','#tab-signs':'Signos de puntuación'});
  for(const [mode,name] of Object.entries({huecos:'Completar huecos',guiado:'Dictado guiado',completo:'Dictado completo'}))
    add('dictados',mode,name,'tab','#setupModeGroup [data-mode="'+mode+'"]');
  add('lectura','biblioteca','Biblioteca','reading','shelf');
  list('lectura','reading',['Entiendo la pregunta','Desmonto oraciones','Busco pistas','Conozco mi entorno','Me pongo en su lugar','¿Qué pasará después?','Entre líneas']);
  list('taller-escritura','pieces',['De palabras a texto','Ordenar párrafos','Textos breves']);
  tabs('taller-escritura',{'#modeRedactorBtn':'Redactor guiado'});
  for(const [view,name] of Object.entries({describe:'Describir escenas',tabu:'Palabras prohibidas',dados:'Dados de historias',cabeza:'¿Qué tengo en la cabeza?',roleplay:'Juego de roles',recita:'Recital'}))
    add('expresion-oral',view,name,'tab','.nav-pill[data-view="'+view+'"]');

  for(const [material,name] of Object.entries({regletas:'Regletas',abaco:'Ábaco','bloques-base':'Bloques multibase'}))
    add('matematicas-manipulativas',material,name,'tab','[data-tool="'+material+'"]');
  tabs('numero-protagonista',{'#open-roman':'Números romanos'});
  tabs('penaltis-tablas',{'#tab-sums':'Sumas repetidas'});
  tabs('mercadito',{'#cashMode':'Soy cajero','#shopMode':'Me voy de compras','#vOpen':'El banco del aula'});
  tabs('reloj-medidas',{'#vOpen':'Mi agenda'});
  list('mercadito','life',['Movimientos bancarios','Mi cuenta','Cajero y huchas','Sobrevive al mes','Objetivo de ahorro','Presupuesto semanal','Comparar ofertas','Descuentos','Compra responsable','Promociones','Precio por unidad']);
  list('reloj-medidas','life',['Organiza tu día','Calendario escolar','Fechas y calendario','Antes y después','Horario escolar','Plan semanal','Conflictos horarios','Tiempo transcurrido','Cambio de año','Año bisiesto']);
  list('misiones','life',['Excursión','Cumpleaños','Restaurante','Torneo','Mi habitación','Viaje en tren','Receta','Parque de atracciones','Campamento','Compra semanal','Protectora de animales','Fiesta del colegio','Viaje por Aragón','Huerto escolar','Cine']);
  list('arquitectos','life',['Construcción libre','Tres vistas','Espejo','Cubos limitados','Diseña tu ciudad','Copiar una maqueta','Vistas de cubos','Cubos ocultos','Área y perímetro','Diseñar un plano']);
  tabs('logica-balanzas',{'[data-tab="scales"]':'Balanzas','[data-tab="vitrinas"]':'Vitrinas','[data-tab="patterns"]':'Patrones'});
  for(const [mode,name] of Object.entries({barras:'Gráficos de barras',pictograma:'Pictogramas',tabla:'Tablas de doble entrada',lineas:'Gráficos de líneas',probabilidad:'Probabilidad'}))
    add('graficos-datos',mode,name,'tab','.mode-btn[data-mode="'+mode+'"]');
  for(const [app,name] of Object.entries({
    mercadito:'Pago exacto con piezas',calculadora:'Construye la suma','numero-protagonista':'Descomposición con piezas',
    'penaltis-tablas':'Multiplica con grupos','taller-problemas':'Problemas con canicas','calculo-mental':'Sumas con fichas',
    'operaciones-caja':'Suma en columna','reloj-medidas':'Forma la hora','fracciones-decimales':'Construye la fracción',
    'geometria-robot':'Ruta con flechas','graficos-datos':'Cuenta las fichas'
  }))add(app,'piezas',name,'pieces','');

  // Los selectores y las acciones proceden únicamente de este catálogo.
  function openWorkshop(item){
    if(item.kind==='pieces'){
      const launch=document.getElementById('aula-pieces');
      if(!launch?.openWorkshop)return false;
      launch.openWorkshop(item.target);
    }else if(item.kind==='reading'){
      const root=document.getElementById('club');
      if(item.target==='shelf')window.Club.shelf(root);
      else window.Club.home(root,item.target);
    }else if(item.kind==='life'){
      document.getElementById('vOpen')?.click();
      const picker=document.getElementById('vPicker');
      const option=Array.from(picker.options).find(o=>o.textContent.trim()===item.target);
      if(!option)return false;
      picker.value=option.value;
      picker.dispatchEvent(new Event('change'));
    }else if(item.kind==='tab'){
      const tab=document.querySelector(item.target);
      if(!tab)return false;
      tab.click();
    }
    return true;
  }
  const catalog = {blocks, keywords, workshops, openWorkshop};
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else window.AulaCatalog = catalog;
})();
