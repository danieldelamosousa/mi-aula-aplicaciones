// Shared by the Node server and Cloudflare Pages.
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
export function reading(p) {
  if(!p) return undefined;
  const {size,spacing,speak,calm}=p;
  return {size,spacing,speak,calm};
}
export function template(p, apps) {
  const app = apps.find(a => a.id === p.app && a.builtIn);
  if (!app || !p.title?.trim()) throw Error('Indica el título y una actividad del catálogo.');
  const start = date(p.start), end = date(p.end);
  if (end && start && end <= start) throw Error('Elige un final posterior al inicio.');
  return {
    app: app.id, title: p.title.trim().slice(0,80), topic: String(p.topic || '').slice(0,80),
    level: num(p.level,1,4,3), count: num(p.count,1,50,10), minutes: num(p.minutes,0,120),
    hints: !!p.hints, reveal: !!p.reveal, start, end,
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
  return {...t, ...comfort, level, count: p.count || t.count,
    minutes: t.minutes ? t.minutes + extra : 0,
    start:new Date(start).toISOString(), end:new Date(end).toISOString()};
}

export function evidence(tasks) {
  const groups = new Map();
  for (const t of tasks) {
    const key = JSON.stringify([t.mode,t.level]);
    if (!groups.has(key)) groups.set(key,{mode:t.mode,level:t.level,exercises:0,attempts:0,first:0,recovered:0,helped:0,revealed:0,ms:0});
    const g = groups.get(key);
    g.exercises++;
    g.ms += t.taskMs || 0;
    g.attempts += t.attempts.length;
    const i = t.attempts.findIndex(a=>a.correct);
    if (t.revealed) g.revealed++;
    else if (i>=0 && (t.attempts[i].assisted ?? t.assisted)) g.helped++;
    else if (i===0) g.first++;
    else if (i>0) g.recovered++;
  }
  return [...groups.values()].map(g=>({...g,meanSeconds:Math.round(g.ms/g.exercises/1000)}));
}

// One record per template, profile or session. Existing sessions remain unchanged.
export async function planner({method,body,store,apps,students,issue,hours}) {
  if (method === 'GET') return {records:await store.list()};
  const {kind,key,value} = body;
  if (!key || typeof key!=='string' || key.length>100) throw Error('Falta la referencia.');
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
  } else if (kind==='assign') {
    const t = await store.get('template',key);
    const app = apps.find(a=>a.id===t?.app && a.builtIn);
    const names = [...new Set(value || [])];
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
export function localStore(db,save) {
  const rows = db.planning ||= [];
  const find = (kind,key)=>rows.find(r=>r.kind===kind && r.key===key);
  return {
    list:()=>rows.filter(r=>r.kind!=='session'),
    get:(k,id)=>find(k,id)?.value,
    set(kind,key,value) {
      const row=find(kind,key);
      if(row) row.value=value;
      else rows.push({kind,key,value});
      save(db);
    }
  };
}
export function cloudStore(db) {
  return {
    async list() {
      const {results}=await db.prepare("SELECT kind, ref, payload FROM planning WHERE kind != 'session'").all();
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
