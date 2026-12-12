// Private teacher records and learning history. No pupil data is embedded in the site.
import {localStore,cloudStore} from './plans.mjs';
const types=['profile8','mark','rubric','rules','links'];
const asText=(s,n=120)=>String(s??'').trim().slice(0,n);
const codes=v=>[...new Set((Array.isArray(v)?v:[]).filter(s=>/^\d{1,2}\.\d$/.test(s)))];
const integer=(n,min,max)=>Number.isInteger(+n)&&+n>=min&&+n<=max;
export function clean(kind,v){
  if(kind==='mark'){
    const ids=codes(v.codes);
    if(!v.name||!ids.length||!['M','L'].includes(v.area)||!integer(v.term,1,3)||!integer(v.block,0,2)||!integer(v.unit,0,12)||!v.title?.trim())throw Error('Revisa el alumno, el título, el periodo y los criterios.');
    if(!['Inicial','Formativa','Prueba','Entrenamiento','Refuerzo'].includes(v.purpose))throw Error('Selecciona una finalidad.');
    const assessed=!['Entrenamiento','Refuerzo'].includes(v.purpose)&&!!v.include;
    if(v.score!=null&&(typeof v.score!=='number'||!(v.score>=0&&v.score<=10)))throw Error('Introduce una puntuación entre 0 y 10.');
    if(assessed&&v.score==null)throw Error('Falta la puntuación docente.');
    if(!integer(v.weight,1,100))throw Error('Peso no válido.');
    return {...v,include:assessed,codes:ids,title:asText(v.title),note:asText(v.note,1500),date:asText(v.date,10)};
  }
  if(kind==='profile8'){
    if(!Array.isArray(v.weights)||v.weights.length!==3||!v.weights.every(x=>integer(x,0,100))||v.weights.reduce((a,b)=>a+Number(b),0)!==100)throw Error('Los tres porcentajes deben sumar 100.');
    if(!integer(v.ref,0,3))throw Error('Revisa el referente.');
  }
  if(kind==='rules'){
    if(!integer(v.min,2,50)||v.cuts?.length!==4||!v.cuts.every((n,i)=>integer(n,1,100)&&(!i||n>v.cuts[i-1])))throw Error('Usa cuatro umbrales crecientes y un mínimo de 2 a 50 ejercicios.');
  }
  if(kind==='rubric'){
    if(!v.title?.trim()||!v.items?.length||!v.scale?.length||v.scale.some(n=>typeof n!=='number'||n<0||n>10))throw Error('Revisa la rúbrica y la escala.');
  }
  if(kind==='links')return {codes:codes(v.codes)};
  return v;
}

export function records(db,save){
  const store=save?localStore(db,save):cloudStore(db);
  async function list(){
    if(save)return (db.planning||[]).filter(r=>types.includes(r.kind)).map(r=>({...r}));
    const q=await db.prepare("SELECT kind,ref,payload FROM planning WHERE kind IN ('profile8','mark','rubric','rules','links')").all();
    return q.results.map(r=>({kind:r.kind,key:r.ref,value:JSON.parse(r.payload)}));
  }
  return {store,list};
}
function parseCurriculumImport(raw){
  if(!raw||typeof raw!=='object')throw Error('Archivo curricular no válido.');
  let M=null,L=null;
  const rubricChunks=[[],[],[],[],[]];

  if(Array.isArray(raw)){
    for(const row of raw){
      if(!row||typeof row!=='object')continue;
      if(row.kind&&row.kind!=='curriculum')continue;
      const k=String(row.key??row.ref??'').trim();
      let v=row.value!==undefined?row.value:row.payload;
      if(typeof v==='string'){try{v=JSON.parse(v);}catch{continue;}}
      if(k==='2627-0')M=v;
      else if(k==='2627-1')L=v;
      else if(/^2627-[2-6]$/.test(k)&&Array.isArray(v))rubricChunks[Number(k.slice(5))-2]=v;
    }
  }else if(raw['2627-0']||raw['2627-1']){
    M=raw['2627-0'];L=raw['2627-1'];
    for(let i=2;i<=6;i++){
      if(Array.isArray(raw['2627-'+i]))rubricChunks[i-2]=raw['2627-'+i];
    }
  }else if(raw.M&&raw.L){
    M=raw.M;L=raw.L;
    const allRubrics=Array.isArray(raw.rubrics)?raw.rubrics:[];
    const perChunk=Math.max(1,Math.ceil(allRubrics.length/5));
    for(let i=0;i<5;i++)rubricChunks[i]=allRubrics.slice(i*perChunk,(i+1)*perChunk);
  }else{
    throw Error('Formato curricular no reconocido. Usa { M, L, rubrics } o claves 2627-0..2627-6.');
  }

  const validArea=a=>a&&typeof a==='object'&&!Array.isArray(a)&&a.criteria&&typeof a.criteria==='object'&&Object.keys(a.criteria).length>0&&Array.isArray(a.units);
  if(!validArea(M)||!validArea(L))throw Error('El banco curricular debe incluir criterios y unidades válidos para Matemáticas (M) y Lengua (L).');
  const allRubrics=rubricChunks.flat();
  if(allRubrics.some(r=>!r||typeof r!=='object'||!r.title||!Array.isArray(r.items)||!Array.isArray(r.scale))){
    throw Error('Revisa el formato de las rúbricas del banco curricular.');
  }
  return {M,L,rubricChunks,stats:{criteriaM:Object.keys(M.criteria).length,criteriaL:Object.keys(L.criteria).length,rubrics:allRubrics.length}};
}

export async function book(db,save,body){
  const {store,list}=records(db,save);
  if(body){
    if(body.kind==='curriculum'){
      const rawSize=JSON.stringify(body.value??null).length;
      if(rawSize>512000)throw Error('El banco curricular supera el límite de 500 KB.');
      const {M,L,rubricChunks,stats}=parseCurriculumImport(body.value);
      await store.set('curriculum','2627-0',M);
      await store.set('curriculum','2627-1',L);
      for(let i=0;i<5;i++)await store.set('curriculum','2627-'+(i+2),rubricChunks[i]);
      return {ok:true,imported:stats};
    }
    if(!types.includes(body.kind)||!body.key||body.key.length>250||JSON.stringify(body.value).length>60000)throw Error('Registro no válido.');
    const value=clean(body.kind,body.value);
    await store.set(body.kind,body.key,value);
    return {value};
  }
  const bank=await store.many('curriculum',['pcc-2627-v1',...Array.from({length:7},(_,i)=>'2627-'+i)]);
  const catalog=bank['2627-0']&&bank['2627-1']?{pcc:bank['pcc-2627-v1'],M:bank['2627-0'],L:bank['2627-1'],rubrics:[2,3,4,5,6].flatMap(i=>bank['2627-'+i]||[])}:null;
  const entries=await list();
  const linked=entries.filter(r=>r.kind==='mark'&&r.value.source&&!r.value.archived);
  const codes=[...new Set(linked.map(r=>r.value.source))];
  const available=new Map();
  if(save){
    for(const s of db.sessions){
      if(s.students.length===1&&!store.get('exclude',s.token))available.set(s.code,{name:s.students[0],purpose:s.plan?.purpose});
    }
  }else for(let i=0;i<codes.length;i+=75){
    const chunk=codes.slice(i,i+75);
    const rows=await db.prepare("SELECT s.code,json_extract(s.students_json,'$[0]') AS name,json_extract(p.payload,'$.purpose') AS purpose FROM sessions s LEFT JOIN planning p ON p.ref=s.token AND p.kind='session' WHERE json_array_length(s.students_json)=1 AND s.code IN ("+chunk.map(()=>'?').join(',')+") AND NOT EXISTS (SELECT 1 FROM planning x WHERE x.kind='exclude' AND x.ref=s.token AND x.payload='true')").bind(...chunk).all();
    for(const s of rows.results)available.set(s.code,s);
  }
  for(const entry of linked){
    const s=available.get(entry.value.source);
    if(!s||s.name!==entry.value.name||['Entrenamiento','Refuerzo'].includes(s.purpose)){
      entry.value={...entry.value,include:false,unavailable:!s||s.name!==entry.value.name};
    }
  }
  return {catalog,records:entries};
}
export function exercises(events){
  const map=new Map();
  for(const e of events){
    if(!['attempt','reveal','hint'].includes(e.kind))continue;
    const id=e.taskId||e.task_id||e.id;
    if(!map.has(id))map.set(id,{id,mode:e.mode||'General',level:e.level||'',prompt:e.prompt||'',tries:0,hints:0,correct:false,first:false,help:false,reveal:false});
    const t=map.get(id);
    if(e.kind==='hint')t.hints++;
    if(e.kind==='reveal')t.reveal=true;
    if(e.kind!=='attempt')continue;
    t.tries++;
    if(!e.correct&&!t.error)t.error=asText(e.answer,150);
    if(e.correct&&!t.correct){
      t.correct=true;t.help=!!(e.assisted||t.hints||t.reveal);t.first=t.tries===1&&!t.help;
    }
  }
  return [...map.values()].filter(t=>t.tries||t.reveal);
}
export async function history(db,save,name){
  if(!name)return [];
  let rows=[];
  if(save){
    const store=localStore(db,save);
    rows=db.sessions.filter(s=>s.students.length===1&&s.students[0]===name&&!store.get('exclude',s.token)).slice(0,300)
      .map(s=>({code:s.code,app:s.app,title:s.appTitle,date:s.createdAt,plan:s.plan,tasks:exercises(s.events)}));
  }else{
    const sessions=(await db.prepare(`SELECT s.token,s.code,s.app_id AS app,s.app_title AS title,s.created_at AS date,p.payload
      FROM sessions s LEFT JOIN planning p ON p.kind='session' AND p.ref=s.token
      WHERE json_array_length(s.students_json)=1 AND json_extract(s.students_json,'$[0]')=?
      AND NOT EXISTS(SELECT 1 FROM planning x WHERE x.kind='exclude' AND x.ref=s.token AND x.payload='true')
      ORDER BY s.created_at DESC LIMIT 300`).bind(name).all()).results;
    for(let i=0;i<sessions.length;i+=40){
      const subset=sessions.slice(i,i+40),group=new Map();
      const events=(await db.prepare("SELECT session_token,task_id,mode,level,prompt,answer,correct,kind,assisted FROM events WHERE session_token IN ("+subset.map(()=>'?').join(',')+") AND kind IN ('attempt','reveal','hint') ORDER BY rowid").bind(...subset.map(s=>s.token)).all()).results;
      for(const e of events){
        if(!group.has(e.session_token))group.set(e.session_token,[]);
        group.get(e.session_token).push(e);
      }
      for(const s of subset)rows.push({code:s.code,app:s.app,title:s.title,date:s.date,plan:JSON.parse(s.payload||'null'),tasks:exercises(group.get(s.token)||[])});
    }
  }
  return rows.filter(s=>s.tasks.length).map(s=>({...s,plan:s.plan?{topic:s.plan.topic,tables:s.plan.tables,title:s.plan.title,level:s.plan.level,purpose:s.plan.purpose||'Entrenamiento',unit:s.plan.unit||0}:null}));
}

export function rewards(rows,now=Date.now()){
  const today=new Date(now).toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
  const dates=new Set();
  let practice=0,independent=0,recovered=0,week=0,daily=0;
  for(const s of rows){
    const date=new Date(s.date).toLocaleDateString('sv-SE',{timeZone:'Europe/Madrid'});
    const n=s.tasks.filter(t=>t.tries).length;
    if(!n)continue;
    dates.add(date);practice+=n;
    if(date===today)daily+=n;
    if(Date.parse(date)>Date.parse(today)-7*86400000)week+=n;
    independent+=s.tasks.filter(t=>t.first).length;
    recovered+=s.tasks.filter(t=>t.correct&&t.tries>1&&!t.reveal).length;
  }
  const coins=practice+2*recovered+independent+3*dates.size;
  const badges=[['Primer paso',practice>=1],['Constancia',dates.size>=3],['Autonomía',independent>=10],['Perseverancia',recovered>=3],['Misión semanal',week>=20]].filter(x=>x[1]).map(x=>x[0]);
  return {coins,badges,week,daily,days:dates.size,practice,independent,recovered};
}
export async function passport(db,save,b){
  const {store}=records(db,save);
  const token=asText(b.token,100);
  const s=save?db.sessions.find(r=>r.token===token):
    await db.prepare('SELECT students_json,ended_at AS endedAt,expires_at AS expiresAt FROM sessions WHERE token=?').bind(token).first();
  const names=s&&(save?s.students:JSON.parse(s.students_json));
  if(!s||s.endedAt||Date.parse(s.expiresAt)<=Date.now()||names.length!==1)return {unavailable:true};
  const issued=save?s.plan:await store.get('session',token);
  if(!issued)return {unavailable:true};
  const name=names[0],stats=rewards(await history(db,save,name));
  const cut=new Date(Date.now()-7*86400000).toISOString();
  const team=save?db.sessions.filter(r=>r.createdAt>=cut&&r.events.some(e=>e.kind==='attempt')&&!store.get('exclude',r.token)).length:
    (await db.prepare("SELECT count(*) AS n FROM sessions s WHERE created_at>=? AND EXISTS (SELECT 1 FROM events e WHERE e.session_token=s.token AND kind='attempt') AND NOT EXISTS(SELECT 1 FROM planning p WHERE p.kind='exclude' AND p.ref=s.token AND p.payload='true')").bind(cut).first()).n;
  if(integer(b.avatar,0,5)&&[0,0,10,25,50,100][b.avatar]<=stats.coins)await store.set('avatar',name,+b.avatar);
  return {...stats,team,avatar:await store.get('avatar',name)||0};
}
