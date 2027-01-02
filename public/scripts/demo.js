(() => {
  const apps=[
  {"id": "argumenta","title":"¿Siempre, a veces o nunca?","area":"Matemáticas","builtIn":true},
  {"id": "mosaicos","title":"Puzles geométricos","area":"Matemáticas","builtIn":true},
  {"id": "prensa","title":"Detectives digitales","area":"Lengua","builtIn":true},
  {"id": "exploradores","title":"Exploradores y orientación","area":"Matemáticas","builtIn":true},
  {"id": "gimnasio","title":"Gimnasio de funciones ejecutivas","area":"Transversal","builtIn":true},
  {"id": "laboratorio-medidas","title":"Laboratorio de medidas","area":"Matemáticas","builtIn":true},
  {"id": "diccionario","title":"Detectives del diccionario","area":"Lengua","builtIn":true},
  {"id": "laboratorio-lectura","title":"Laboratorio de lectura","area":"Lengua","builtIn":true},
  {"id": "banco-aula","title": "El banco del aula","area": "Matemáticas","builtIn": true},
  {"id": "mi-agenda","title": "Mi agenda","area": "Matemáticas","builtIn": true},
  {"id": "numeros-romanos","title": "Números romanos","area": "Matemáticas","builtIn": true},
  {"id": "laboratorio-palabras","title": "Laboratorio de palabras","area": "Lengua","builtIn": true},
  {"id": "constructor-oraciones","title": "Constructor de oraciones","area": "Lengua","builtIn": true},
  {"id": "detectives-lengua","title": "Detectives de Lengua","area": "Lengua","builtIn": true},
  {"id": "de-palabras-a-texto","title": "De palabras a texto","area": "Lengua","builtIn": true},
  {"id": "detectives-lectura","title": "Detectives de lectura","area": "Lengua","builtIn": true},
  {"id": "ruta-acentuacion","title": "Ruta de acentuación","area": "Lengua","builtIn": true},
  {"id": "misiones", "title": "Misiones de la vida cotidiana", "area": "Matemáticas", "builtIn": true},
  {"id": "arquitectos", "title": "Arquitectos", "area": "Matemáticas", "builtIn": true},
  { "id": "matematicas-manipulativas", title: 'Matemáticas manipulativas', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Elige regletas, ábaco o bloques multibase para construir números y calcular.', coverType: 'matematicas-manipulativas', position: 21, builtIn:true },
  { "id": "detectives-error", title: 'Detectives del error', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Decide si el cálculo está bien. Si hay un error, corrígelo y explica por qué.', coverType: 'detectives-error', position: 22, builtIn:true },
  {"id": "lectura","title":"El club de lectura","area":"Lengua","builtIn":true},
  {"id": "pizarra-aula","title":"Pizarra de aula y estaciones","area":"Aula y PDI","builtIn":true},
  {"id": "logica-balanzas","title":"Club de lógica y balanzas","area":"Matemáticas","builtIn":true},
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
    "id": "entrenamiento-tablas",
    "title": "Entrenamiento de tablas",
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
    "id": "comunicacion-lenguas",
    "title": "Comunicación y lenguas",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "taller-poesia",
    "title": "Taller de poesía",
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
    "id": "operaciones-combinadas",
    "title": "Operaciones combinadas",
    "area": "Matemáticas",
    "builtIn": true
  },
  {
    "id": "taller-division",
    "title": "Taller de la división",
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
  },
  {
    "id": "taller-escritura",
    "title": "Taller de escritura guiada",
    "area": "Lengua",
    "builtIn": true
  },
  {
    "id": "graficos-datos",
    "title": "Gráficos, tablas y probabilidad",
    "area": "Matemáticas",
    "builtIn": true
  }
];
  let records=[{kind:'template',key:'ejemplo',value:{title:'Un partido de tablas',app:'penaltis-tablas',topic:'Tablas',level:3,count:3,tables:[2,3,5],minutes:0,hints:true,reveal:true}}];
  async function simulate(action){
    if(!action) return {records:[...records]};
    const {kind,key,value}=action;
    const saved=records.find(r=>r.kind==='room'&&r.key===key)?.value;
    if(kind==='room'){
      const room={...value,created:Date.now(),people:value.groups.flatMap((group,i)=>group.map((name,j)=>({name,group:i,id:'ejemplo-'+i+'-'+j}))),
        steps:value.steps.map(s=>{
          const task=s.type==='Digital'?records.find(r=>r.key===s.ref)?.value:null;
          return {...s,task,title:task?.title||s.title};
        })};
      records.push({kind,key,value:room});return {room};
    }
    if(kind==='board')return {room:saved,seats:{}};
    if(kind==='seat')return {ok:true};
    if(kind==='clock'){
      const now=Date.now();
      if(value==='start')saved.started=now;
      if(value==='pause')saved.pause=now;
      if(value==='resume'){saved.started+=now-saved.pause;saved.pause=0;}
      if(value==='next')saved.started-=saved.minutes*60000-((saved.pause||now)-saved.started)%(saved.minutes*60000);
      if(value==='finish')saved.closed=true;
      return {room:saved};
    }
    if(action.kind==='assign')return {sessions:action.value.map((name,i)=>({name,code:'DEMO-'+(i+1)}))};
    records=records.filter(r=>r.key!==action.key||r.kind!==action.kind);
    records.push(action);
    return {ok:true};
  }
  window.openPlanner({demo:true,students:[{name:'Ejemplo A',course:'3.º'},{name:'Ejemplo B',course:'4.º'}],apps,config:{sessionTtlHours:8}},null,()=>{},simulate).then(()=>{
    const select=document.getElementById('presets');
    select.value='ejemplo';select.onchange();
  });
  const model={demo:true,apps,students:Array.from({length:7},(_,i)=>({name:'Ejemplo '+(i+1),course:i<3?'3.º':'4.º'}))};
  document.querySelector('nav').addEventListener('click',e=>{
    if(!e.target.closest('button'))return;
    const map=e.target.id==='demoMap';
    document.getElementById('tab-mapa').hidden=!map;
    if(map){
      book.hidden=turns.hidden=tasks.hidden=true;
      window.openMap(model);
    }
  },true);
  const book=document.getElementById('tab-book');
  document.getElementById('demoBook').onclick=()=>{
    tasks.hidden=turns.hidden=true;book.hidden=false;
    if(!book.children.length)window.openBook({apps,demo:true,students:[{name:'Ejemplo A',course:'3.º'},{name:'Ejemplo B',course:'4.º'}]},simulate);
  };
  const turns=document.getElementById('tab-turnos'),tasks=document.getElementById('tab-planes');
  document.getElementById('demoTasks').onclick=()=>{book.hidden=true;turns.hidden=true;tasks.hidden=false;};
  document.getElementById('demoStations').onclick=()=>{
    book.hidden=true;tasks.hidden=true;turns.hidden=false;
    if(!turns.children.length)window.openStations({demo:true,students:Array.from({length:7},(_,i)=>'Ejemplo '+(i+1))},simulate);
  };
})();
