(() => {
  const apps=[
  {
    "id": "mercadito",
    "title": "El mercadito",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "palabras",
    "title": "Taller de palabras",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "ortografia",
    "title": "Taller de ortografía",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "taller-lengua-u3",
    "title": "Taller de Lengua U3",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "calculadora",
    "title": "Calculadora bloqueada",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "numero-protagonista",
    "title": "El número protagonista",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "taller-multiplicacion",
    "title": "Taller de multiplicación U3",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "penaltis-tablas",
    "title": "Penaltis de las tablas",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "taller-problemas",
    "title": "Taller de problemas paso a paso",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "clases-palabras",
    "title": "Clases de palabras y oraciones",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "expresion-oral",
    "title": "Taller de Expresión Oral",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "calculo-mental",
    "title": "Cálculo mental exprés",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "operaciones-caja",
    "title": "Operaciones y división en caja",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "dictados",
    "title": "Taller de dictados con audio",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "reloj-medidas",
    "title": "Taller de reloj y medidas",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "fracciones-decimales",
    "title": "Fracciones, decimales y porcentajes",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "geometria-robot",
    "title": "Geometría y el robot de las flechas",
    "area": "Matemáticas",
    "builtIn": true
  }
];
  let records=[{kind:'template',key:'ejemplo',value:{title:'Un partido de tablas',app:'penaltis-tablas',topic:'Tablas',level:3,count:3,tables:[2,3,5],minutes:0,hints:true,reveal:true}}];
  async function simulate(action){
    if(!action) return {records:[...records]};
    if(action.kind==='assign')return {sessions:action.value.map((name,i)=>({name,code:'DEMO-'+(i+1)}))};
    records=records.filter(r=>r.key!==action.key||r.kind!==action.kind);
    records.push(action);
    return {ok:true};
  }
  window.openPlanner({demo:true,students:[{name:'Ejemplo A',course:'3.º'},{name:'Ejemplo B',course:'4.º'}],apps,config:{sessionTtlHours:8}},null,()=>{},simulate).then(()=>{
    const select=document.getElementById('presets');
    select.value='ejemplo';select.onchange();
  });
})();