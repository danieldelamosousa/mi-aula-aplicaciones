// Shared by the Node server and Cloudflare Pages.
import {study} from './study.mjs';
import { BUILT_IN_APP_MAP } from './core.mjs';
const num = (x, min, max, d = min) => Number.isInteger(+x) && +x >= min && +x <= max ? +x : d;
const date = x => x && Number.isFinite(Date.parse(x)) ? new Date(x).toISOString() : '';
export function profile(p = {}) {
  return {
    math: num(p.math,0,4), language: num(p.language,0,4),
    count: num(p.count,0,50), extra: num(p.extra,0,60),
    size: num(p.size,100,160,100), choices: num(p.choices,2,5,4),
    spacing: !!p.spacing, speak: !!p.speak, simple: !!p.simple,
    visual: !!p.visual, gradual: !!p.gradual, calm: !!p.calm
  };
}
export function reading(p,app) {
  if(!p) return undefined;
  const {size,spacing,speak,calm}=p;
  const meta = BUILT_IN_APP_MAP.get(app);
  const isLang = meta ? /lengua/i.test(meta.area) : ['palabras','ortografia','taller-lengua-u3','expresion-oral','clases-palabras','dictados','taller-escritura'].includes(app);
  const level = isLang ? p.language : p.math;
  return {size,spacing,speak,calm,level,count:p.count,simple:p.simple,gradual:p.gradual,visual:p.visual,...(app==='lectura'?{choices:p.choices}:{})};
}
// Resolve old templates at use time. Never rewrite a session or its events.
export function currentTask(p) {
  if(!p)return p;
  let app=p.app;
  if(app==='lectura'&&Number(p.workshop)>0)app='detectives-lectura';
  if(app==='mercadito'&&['Movimientos bancarios','Objetivo de ahorro','Presupuesto semanal','Comparar ofertas','Descuentos','Compra responsable','Promociones','Precio por unidad'].includes(p.topic))app='banco-aula';
  if(app==='reloj-medidas'&&['Fechas y calendario','Antes y después','Horario escolar','Plan semanal','Conflictos horarios','Tiempo transcurrido','Cambio de año','Año bisiesto'].includes(p.topic))app='mi-agenda';
  if(app==='taller-lengua-u3')app='palabras';
  if(app==='taller-multiplicacion')app='penaltis-tablas';
  return {...p,app};
}
const readingTask=(app,p)=>app.id==='lectura'||(app.id==='detectives-lectura'&&Number(p.workshop)>0);
export function template(p, apps) {
  p=currentTask(p);
  const app = apps.find(a => a.id === p.app && a.builtIn);
  if (!app || !p.title?.trim()) throw Error('Indica el título y una actividad del catálogo.');
  const start = date(p.start), end = date(p.end);
  if (end && start && end <= start) throw Error('Elige un final posterior al inicio.');
  return {
    ...(readingTask(app,p)?{workshop:num(p.workshop,0,7),round:num(p.round,1,6),pause:!!p.pause,deepen:!!p.deepen,proof:!!p.proof,prediction:!!p.prediction,intruder:!!p.intruder,rebuild:!!p.rebuild,compare:!!p.compare}:{}),
    app: app.id, title: p.title.trim().slice(0,80), topic: String(p.topic || '').slice(0,80),
    level: num(p.level,1,4,3), count: readingTask(app,p)?Math.min(5,num(p.count,1,50,5)):num(p.count,1,50,10), minutes: num(p.minutes,0,120),
    purpose:['Inicial','Formativa','Prueba','Refuerzo'].includes(p.purpose)?p.purpose:'Entrenamiento',unit:num(p.unit,0,12),
    adaptive: !!p.adaptive && p.purpose!=='Prueba' && !readingTask(app,p), directed:!!p.directed, hints: !!p.hints, reveal: !!p.reveal, start, end,
    tables: [...new Set((p.tables || []).map(Number).filter(n => Number.isInteger(n) && n>=1 && n<=10))]
  };
}
export function assignment(t, app, pref, hours, now = Date.now()) {
  const p = profile(pref);
  const start = Math.max(now, Date.parse(t.start) || now);
  const end = Date.parse(t.end) || (start + hours * 3600000);
  if (end <= start) throw Error('La fecha de entrega ya ha pasado.');
  const level = (/lengua/i.test(app.area) ? p.language : p.math) || t.level;
  const {math,language,extra,...comfort} = p;
  return {...t, ...comfort, level, count: readingTask(app,t)?Math.min(t.count,p.count||5):p.count || t.count,
    minutes: t.minutes ? t.minutes + extra : 0,
    start:new Date(start).toISOString(), end:new Date(end).toISOString()};
}

export function evidence(tasks) {
  const groups = new Map();
  for (const t of tasks) {
    if(t.written!=null||(!t.attempts.length&&!t.revealed))continue;
    const key = JSON.stringify([t.mode,t.level]);
    if (!groups.has(key)) groups.set(key,{mode:t.mode,level:t.level,exercises:0,attempts:0,first:0,recovered:0,helped:0,revealed:0,ms:0});
    const g = groups.get(key);
    g.exercises++;
    g.ms += t.taskMs || 0;
    g.attempts += t.attempts.length;
    const i = t.attempts.findIndex(a=>a.correct);
    if (t.revealed) g.revealed++;
    else if (i>=0 && (t.teacher||t.attempts[i].assisted||t.assisted)) g.helped++;
    else if (i===0) g.first++;
    else if (i>0) g.recovered++;
  }
  return [...groups.values()].map(g=>({...g,meanSeconds:Math.round(g.ms/g.exercises/1000)}));
}

// One record per template, profile or session. Existing sessions remain unchanged.
export async function planner({method,body,store,apps,students,issue,hours,control,history}) {
  if (method === 'GET') return {records:(await store.list()).map(r=>r.kind==='template'?{...r,value:currentTask(r.value)}:r)};
  const {kind,key,value} = body;
  if (!key || typeof key!=='string' || key.length>100) throw Error('Falta la referencia.');
  if(['library','editBank','daily','worksheet'].includes(kind))return study({kind,key,value,store,students,issue,hours,profile,history});
  if (kind==='control') {
    const current=await store.get('control',key)||{};
    const next=command(current,value);
    if(value.action==='finish'||value.action==='extend') await control(key,value.action);
    await store.set('control',key,next);
    return {ok:true};
  }
  if(kind==='room'){
    if(await store.get('room',key)) throw Error('Esa rotación ya existe.');
    const room=await createRoom(value,students,store);
    await store.set('room',key,room);
    return {room};
  }
  if(kind==='seat'){
    const room=await store.get('room',key);
    const person=room?.people.find(p=>p.id===value);
    if(!person || room.started) throw Error('Revisa el grupo.');
    if(await store.get('seat',person.id)) return {ok:true};
    const pref=await store.get('profile',person.name)||{};
    const codes=[];
    for(const step of room.steps){
      if(!step.task){codes.push(null);continue;}
      const task=currentTask(step.task);
      const app=apps.find(a=>a.id===task.app);
      if(!app) throw Error('La actividad ya no existe.');
      const plan=assignment({...task,start:'',end:'',minutes:0},app,pref,24);
      plan.rotation=person.id;
      const session=await issue(person.name,app,plan);
      codes.push(session.code);
    }
    await store.set('seat',person.id,{room:key,codes,group:person.group,checks:[]});
    return {ok:true};
  }
  if(kind==='clock'){
    const room=await store.get('room',key);
    if(!room) throw Error('No existe esta rotación.');
    const now=Date.now();
    if(value==='start' && !room.started) room.started=now;
    else if(value==='pause' && room.started && !room.pause) room.pause=now;
    else if(value==='resume' && room.pause){room.started+=now-room.pause;room.pause=0;}
    else if(value==='next' && room.started) room.started-=roundAt(room,now).remaining;
    else if(value==='finish')room.closed=true;
    await store.set('room',key,room);
    return {room};
  }
  if(kind==='board'){
    const room=await store.get('room',key);
    if(!room)throw Error('Rotación no disponible.');
    return {room,seats:await store.many('seat',room.people.map(p=>p.id))};
  }
  if (kind==='restore') {
    if(!Array.isArray(value) || value.length>500) throw Error('Copia no válida.');
    const current=await store.list();
    const rows=[];
    for(const row of value){
      if(!['profile','template'].includes(row?.kind) || typeof row.key!=='string' || !row.key || row.key.length>100) continue;
      if([...current,...rows].some(r=>r.kind===row.kind && r.key===row.key)) continue;
      if(row.kind==='profile' && !students.some(s=>(s.name||s)===row.key)) continue;
      rows.push({kind:row.kind,key:row.key,value:row.kind==='profile'?profile(row.value):template(row.value,apps)});
    }
    for(const r of rows) await store.set(r.kind,r.key,r.value);
    return {added:rows.length};
  }
  if (kind==='profile') {
    if (!students.some(s=>(s.name || s)===key)) throw Error('Selecciona un alumno de la lista.');
    await store.set(kind,key,profile(value));
  } else if (kind==='template') {
    await store.set(kind,key,template(value,apps));
  } else if (kind==='exclude') {
    await store.set(kind,key,!!value);
  } else if (kind==='assign'||kind==='reinforce') {
    const direct=kind==='reinforce';
    const t = direct?template({...value.task,purpose:'Refuerzo',start:'',end:''},apps):currentTask(await store.get('template',key));
    const app = apps.find(a=>a.id===t?.app && a.builtIn);
    const names = [...new Set((direct?value.names:value) || [])];
    if (!app || !names.length || !names.every(n=>students.some(s=>(s.name||s)===n))) throw Error('Revisa la tarea y los participantes.');
    const sessions = [];
    for (const name of names) {
      const plan = assignment(t,app,await store.get('profile',name) || {},hours);
      sessions.push(await issue(name,app,plan));
    }
    return {sessions};
  } else throw Error('Acción desconocida.');
  return {ok:true};
}
const memoryPulses = new Map();
export function localStore(db,save) {
  const rows = db.planning ||= [];
  const find = (kind,key)=>rows.find(r=>r.kind===kind && r.key===key);
  return {
    list:()=>rows.filter(r=>['template','profile','room'].includes(r.kind)),
    many:(k,ids)=>Object.fromEntries(ids.map(id=>[id, k==='pulse' ? memoryPulses.get(id) : find(k,id)?.value])),
    get:(k,id)=>k==='pulse' ? memoryPulses.get(id) : find(k,id)?.value,
    set(kind,key,value) {
      if (kind === 'pulse') {
        memoryPulses.set(key, value);
        if (memoryPulses.size > 500) {
          const oldest = memoryPulses.keys().next().value;
          memoryPulses.delete(oldest);
        }
        return;
      }
      const row=find(kind,key);
      if(row) row.value=value;
      else rows.push({kind,key,value});
      save(db);
    }
  };
}
export function cloudStore(db) {
  return {
    async many(kind,ids){
      if(!ids.length)return {};
      const {results}=await db.prepare("SELECT ref,payload FROM planning WHERE kind=? AND ref IN ("+ids.map(()=>'?').join(',')+")").bind(kind,...ids).all();
      return Object.fromEntries(results.map(r=>[r.ref,JSON.parse(r.payload)]));
    },
    async list() {
      const {results}=await db.prepare("SELECT kind, ref, payload FROM planning WHERE kind IN ('template','profile','room')").all();
      return results.map(r=>({kind:r.kind,key:r.ref,value:JSON.parse(r.payload)}));
    },
    async get(k,id) {
      const row=await db.prepare("SELECT payload FROM planning WHERE kind=? AND ref=?").bind(k,id).first();
      return row ? JSON.parse(row.payload) : undefined;
    },
    set:(k,id,v)=>writePlan(db,k,id,v).run()
  };
}
export const writePlan=(db,k,id,v)=>db.prepare("INSERT OR REPLACE INTO planning(kind,ref,payload) VALUES(?,?,?)").bind(k,id,JSON.stringify(v));

export function command(prev,v,now=Date.now()){
  const c={...prev};
  if(v.action==='pause' && !c.pause)c.pause=now;
  if(v.action==='resume' && c.pause){c.credit=(c.credit||0)+now-c.pause;c.pause=0;}
  if(v.action==='extend')c.credit=(c.credit||0)+300000;
  if(v.action==='ack')c.ack=now;
  if(v.action==='finish')c.closed=true;
  if(v.action==='note')c.note=String(v.text||'').trim().slice(0,1000);
  return c;
}
export async function roomCodes(store,key){
  const room=await store.get('room',key);
  if(!room)return [];
  const seats=await store.many('seat',room.people.map(p=>p.id));
  return Object.values(seats).flatMap(s=>s?.codes||[]).filter(Boolean);
}
async function createRoom(v,students,store){
  const names=v.groups.flat();
  if(v.steps.length<2||v.steps.length>6||!names.length||names.length>32||
    names.length!==new Set(names).size||!names.every(n=>students.some(s=>(s.name||s)===n))) throw Error('Revisa las estaciones y participantes.');
  const steps=[];
  for(const s of v.steps){
    const task=s.type==='Digital'?await store.get('template',s.ref):null;
    if(s.type==='Digital'&&!task)throw Error('Selecciona una plantilla por estación digital.');
    const title=String(task?.title||s.title||'').trim().slice(0,180);
    if(!title)throw Error('Escribe las instrucciones de cada estación.');
    steps.push({title,type:s.type,task});
  }
  const people=v.groups.flatMap((group,i)=>group.map(name=>({group:i,name,id:crypto.randomUUID().replace(/-/g,'').slice(0,20)})));
  return {title:String(v.title||'Rotación').slice(0,70),steps,people,minutes:num(v.minutes,1,60,12),created:Date.now()};
}
export function roundAt(room,now=Date.now()){
  const duration=room.minutes*60000;
  const elapsed=room.started?Math.max(0,(room.pause||now)-room.started):0;
  const index=Math.floor(elapsed/duration);
  return {index,remaining:duration-elapsed%duration,done:!!room.closed||index>=room.steps.length};
}
export async function route(store,{id,check}){
  const seat=await store.get('seat',id);
  if(!seat)return {error:'El código aún no está preparado.'};
  const room=await store.get('room',seat.room);
  if(!room||Date.now()-room.created>86400000)return {error:'La rotación ha caducado.'};
  const time=roundAt(room);
  const position=(seat.group+time.index)%room.steps.length;
  const step=room.steps[position];
  if(check===position && room.started && !room.pause && !time.done && !step.task && !seat.checks.includes(position)){
    seat.checks.push(position);await store.set('seat',id,seat);
  }
  return {...time,waiting:!room.started,paused:!!room.pause,number:position+1,total:room.steps.length,
    title:step.title,type:step.type,group:seat.group+1,checked:seat.checks.includes(position),
    code:room.started&&!room.pause&&!time.done?seat.codes[position]:null};
}
export async function pulse(store,session,b){
  if(!session)return {closed:true};
  const c=await store.get('control',b.token)||{};
  const closed=!!session.endedAt||Date.parse(session.expiresAt)<=Date.now()||!!c.closed;
  if(!closed && b.update) {
    const at=Date.now();
    const previous=await store.get('pulse',b.token)||{};
    await store.set('pulse',b.token,{at,action:at-num(b.idle,0,86400000),prompt:String(b.prompt||'').slice(0,350),
      errors:num(b.errors,0,999),total:num(b.total,0,999),done:num(b.done,0,9999),
      help:b.help?at:previous.help||0});
  }
  return {closed,pause:c.pause||0,credit:c.credit||0,ack:c.ack||0,expiresAt:session.expiresAt};
}
export async function enrich(store,live){
  const ids=live.map(s=>s.token);
  const [updates,commands]=await Promise.all(['pulse','control'].map(k=>store.many(k,ids)));
  for(const s of live){
    const p=updates[s.token]||{},c=commands[s.token]||{};
    s.activity=p;s.command=c;
    s.help=(p.help||0)>(c.ack||0);
    s.idle=!!p.action && Date.now()-p.action>120000 && !c.pause;
    s.needsAttention=!!(s.help||s.idle||p.errors>=3||s.needsAttention);
  }
  live.sort((a,b)=>Number(b.help)-Number(a.help)||Number(b.needsAttention)-Number(a.needsAttention));
}
