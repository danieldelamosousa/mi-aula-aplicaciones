// Clasificación compartida por el portal y el generador sin conexión.
(() => {
  const blocks = {
    mates: [
      {name:'Numeración y fracciones',ids:['numero-protagonista','numeros-romanos','matematicas-manipulativas','fracciones-decimales']},
      {name:'Cálculo mental y tablas',ids:['calculo-mental','penaltis-tablas','entrenamiento-tablas','calculadora']},
      {name:'Operaciones y problemas',ids:['operaciones-caja','detectives-error','taller-problemas']},
      {name:'Medidas, dinero y vida cotidiana',ids:['reloj-medidas','mi-agenda','mercadito','banco-aula','misiones']},
      {name:'Geometría y espacio',ids:['geometria-robot','arquitectos']},
      {name:'Lógica, datos y probabilidad',ids:['logica-balanzas','graficos-datos']}
    ],
    lengua: [
      {name:'Palabras y gramática',ids:['palabras','laboratorio-palabras','clases-palabras','constructor-oraciones','detectives-lengua']},
      {name:'Ortografía y dictados',ids:['ortografia','ruta-acentuacion','dictados']},
      {name:'Lectura',ids:['lectura','detectives-lectura','laboratorio-lectura']},
      {name:'Escritura',ids:['taller-escritura','de-palabras-a-texto']},
      {name:'Expresión oral',ids:['expresion-oral']}
    ]
  };
  const keywords = {
    'banco-aula':'mi banco dinero euros ahorro huchas cajero descuentos ofertas gastos',
    'mi-agenda':'horario escolar fechas calendario año bisiesto',
    'detectives-lectura':'inferencias preguntas pistas emociones entre líneas',
    'laboratorio-lectura':'fluidez lectora sílabas directas inversas mixtas trabadas grupos consonánticos pseudopalabras pronunciación entonación',
    'laboratorio-palabras':'raíz morfología afijos',
    'detectives-lengua':'detectives gramaticales concordancia significado puntuación revisión',
    'de-palabras-a-texto':'historias ilustradas fábrica de historias construir textos párrafos',
    'constructor-oraciones':'amplía la oración sujeto predicado',
    'ruta-acentuacion':'sílaba tónica diptongo hiato',
    'numero-protagonista':'unidades decenas centenas millares aproximación',
    'matematicas-manipulativas':'ábacos base diez decenas centenas material manipulativo',
    'entrenamiento-tablas':'producto factor oculto división inversa multiplicar tablas sin opciones',
    'penaltis-tablas':'multiplicar multiplicaciones',
    'operaciones-caja':'llevadas divisiones multiplicaciones algoritmo vertical',
    'detectives-error':'errores corregir suma resta multiplicación división',
    'reloj-medidas':'longitud masa capacidad litros metros gramos tiempo',
    mercadito:'euros céntimos dinero cajero tienda',
    misiones:'compras ofertas comparar precios',
    'geometria-robot':'polígonos simetría programación',
    arquitectos:'volumen construcción cuerpos geométricos',
    'logica-balanzas':'razonamiento series patrones',
    'graficos-datos':'azar estadística',
    palabras:'letras sílabas familias léxicas antónimos contrarios vocabulario polisemia diminutivos',
    'clases-palabras':'gramática concordancia colores sujeto predicado tren oraciones',
    ortografia:'tildes mayúsculas signos puntuación',
    dictados:'escuchar escucha audio revisión',
    lectura:'biblioteca comprensión cuentos',
    'taller-escritura':'párrafos cohesión orden secuencias conectores redacción',
    'pizarra-aula':'temporizador equipos rotaciones rutinas ruleta pizarra estaciones multinivel',
    'expresion-oral':'hablar conversación teatro exposición oral escucha activa'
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
  modes('graficos-datos',[['crear','Construye gráficos'],['encuesta','Encuesta de aula'],['bolsa','Experimenta con la bolsa'],['barras','Gráfico de barras'],['pictograma','Pictograma'],['tabla','Tabla de datos','doble entrada'],['lineas','Líneas y moda'],['probabilidad','Probabilidad','azar sucesos']]);
  modes('logica-balanzas',[['scales','Balanzas','equilibrio'],['patterns','Patrones y máquinas','reglas series'],['vitrinas','Vitrinas y pistas']],'tab');
  modes('clases-palabras',[['agree','Concordancia'],['sentence','Oraciones','sujeto predicado'],['tense','Tiempos verbales'],['conjugate','Conjugación','conjugar verbos'],['modality','Modalidad oracional'],['classify','Clasifica palabras','sustantivos adjetivos pronombres']],'tab');
  modes('expresion-oral',[['recita','Recita','poesía poemas recitación'],['roleplay','Role-play','teatro dramatización'],['tabu','Palabras prohibidas'],['dados','Dados de historias'],['describe','Describe y adivina','descripción'],['cabeza','¿Qué tengo en la cabeza?'],['listen','Escucha activa','dictado gráfico instrucciones'],['talk','Exposición oral','guion exposición']],'view');
  modes('geometria-robot',[['robot','Robot de las flechas','rutas'],['simetria','Simetría en cuadrícula'],['perimetros','Perímetros'],['figuras','Rectas, ángulos y figuras']]);
  modes('calculo-mental',[['cadenas','Cadenas de operaciones'],['amigos','Amigos del 10, 100 y 1000'],['trucos','Sumas y restas con truco'],['dobles','Dobles y mitades'],['series','Series y saltos'],['estimacion','Estimación y redondeo']]);
  modes('fracciones-decimales',[['colorear','Colorea y lee fracciones'],['comparar','Comparar fracciones'],['operar','Sumar y restar fracciones'],['cantidad','Fracción de una cantidad'],['decimales','Decimales y porcentajes']]);
  modes('operaciones-caja',[['suma','Sumas en columna'],['resta','Restas en columna','préstamo llevadas'],['multiplicar','Multiplicar en columna','multiplicación'],['division','División en caja','dividir'],['prueba','Prueba de la resta y división']]);
  modes('reloj-medidas',[['leer-reloj','Leer el reloj'],['poner-hora','Poner la hora'],['duracion','Duración y horarios'],['escalera','Escalera de medidas','unidades metros litros gramos'],['compleja','Comparar y estimar medidas']]);
  function topics(app, list) {
    list.forEach((label,i)=>add(app,'tema-'+i,label,'','#vNav button:nth-child('+(i+1)+')'));
  }
  topics('arquitectos',['Copiar una maqueta','Vistas de cubos','Cubos ocultos','Área y perímetro','Diseñar un plano']);
  topics('mi-agenda',['Fechas y calendario','Antes y después','Horario escolar','Plan semanal','Conflictos horarios','Tiempo transcurrido','Cambio de año','Año bisiesto']);
  topics('banco-aula',['Movimientos bancarios','Objetivo de ahorro','Presupuesto semanal','Comparar ofertas','Descuentos','Compra responsable','Promociones','Precio por unidad']);
  topics('misiones',['Excursión','Cumpleaños','Restaurante','Torneo','Mi habitación','Viaje en tren','Receta','Parque de atracciones','Campamento','Compra semanal','Protectora de animales','Fiesta del colegio','Viaje por Aragón','Huerto escolar','Cine']);
  modes('laboratorio-lectura',[['silabas','Sílabas','directas inversas mixtas trabadas grupos consonánticos'],['palabras','Palabras frecuentes'],['inventadas','Pseudopalabras','palabras inventadas'],['crece','Frases progresivas'],['grupos','Grupos de palabras','pausas'],['eco','Lectura eco','escuchar imitar'],['repite','Lectura repetida','repetición'],['voz','Entonación','exclamación interrogación'],['crono','Lectura cronometrada','precisión palabras por minuto'],['piramide','Pirámides de lectura'],['pausas','Lectura con pausas','puntuación'],['complejas','Sílabas complejas','trabadas inversas mixtas']]);
  modes('pizarra-aula',[['stations','Estaciones y tiempo'],['teams','Equipos y turnos'],['board','Pizarra por turnos'],['routine','Rutinas'],['tools','Herramientas rápidas'],['split','Multinivel','pantalla dividida']],'view');
  const catalog = {blocks, keywords, shortcuts};
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else window.AulaCatalog = catalog;
})();
