(() => {
  const apps=[
  { "id": "regletas", title: 'Laboratorio de regletas', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Combina regletas, iguala longitudes y forma grupos iguales.', coverType: 'regletas', position: 21, builtIn:true },
  { "id": "abaco", title: 'Ábaco interactivo', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Representa números, suma con llevadas y resta con cambios.', coverType: 'abaco', position: 22, builtIn:true },
  { "id": "bloques-base", title: 'Bloques multibase', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Construye números, agrupa de diez en diez y desagrupa.', coverType: 'bloques-base', position: 23, builtIn:true },
  { "id": "detectives-error", title: 'Detectives del error', area: 'Matemáticas', cycle: '2.º ciclo', courses: ['3.º', '4.º'], unit: 'Matemáticas manipulativas', description: 'Encuentra la cifra equivocada, explica el fallo y corrígelo.', coverType: 'detectives-error', position: 24, builtIn:true },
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
