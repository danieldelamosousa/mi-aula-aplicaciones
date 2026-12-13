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
  const catalog = {blocks, keywords};
  if (typeof module !== 'undefined' && module.exports) module.exports = catalog;
  else window.AulaCatalog = catalog;
})();
