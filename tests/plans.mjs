import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/[[route]].js';
import {onRequestGet} from '../functions/codigo/[code].js';
import {BUILT_IN_APPS, aggregateDashboard} from '../functions/_lib/core.mjs';
import {SESSION_LIMITS} from "../functions/_lib/core.mjs";
import {ensureDb,syncCatalog,checkWindowRateLimit} from '../functions/_lib/db.js';
import {assignment, evidence, reading, currentTask} from '../functions/_lib/plans.mjs';
globalThis.window={};
await import('../public/scripts/book.js');
const fakePcc={groups:{1:15,2:85},items:{'1.1':{weight:7.5},'1.2':{weight:7.5},'2.1':{weight:85}}};
const first={include:true,weight:1,codes:['1.1','1.2'],score:5,points:{'1.1':0,'1.2':10}};
const second={include:true,weight:3,codes:['1.1'],score:8};
const pending=window.pccResult(fakePcc,[first,second,{...first,include:false},{...second,score:1,purpose:'Refuerzo'}]);
assert.deepEqual([pending.coverage,pending.values['1.1'],pending.groups[1].mean,pending.partial,pending.official],[15,6,8,8,null]);
assert.equal(window.pccResult(fakePcc,[first,second,{...second,codes:['2.1'],score:4}]).official,4.6);
assert.equal(window.pccResult(fakePcc,[]).partial,null);
console.log('✓ PCC · pesos por criterio, rúbrica, ceros, cobertura y exclusión de práctica');
await import('../public/scripts/lecturas.js');
await import('../public/scripts/retos.js');
const {topics,make}=window.Retos;
for(const [app,target] of [['mercadito','banco-aula'],['reloj-medidas','mi-agenda']]){
  for(const topic of topics[target]){
    assert.ok(!topics[app].includes(topic));
    const legacy={app,topic,choices:4,level:3};
    const updated=currentTask(legacy);
    assert.equal(updated.app,target);
    assert.equal(legacy.app,app);
    assert.deepEqual(make(legacy,2,109),make(updated,2,109));
  }
  for(const topic of topics[app])assert.equal(currentTask({app,topic}).app,app);
}
assert.equal(topics['ruta-acentuacion'].length,6);
assert.equal(currentTask({app:'lectura',workshop:0}).app,'lectura');
let total=0;
for(const app of BUILT_IN_APPS) for(const topic of topics[app.id]){
  for(let level=1;level<=4;level++) for(let choices=2;choices<=5;choices++) for(let i=0;i<50;i++){
    const p={app:app.id,topic,choices,level,tables:[2,3,5]};
    const r=make(p,i,999);
    assert.ok(r.q && r.hint && r.correct);
    assert.ok(r.options.includes(r.correct));
    assert.equal(r.options.length,new Set(r.options).size);
    assert.ok(r.options.length>=2 && r.options.length<=choices);
    assert.deepEqual(make(p,i,999),r);
    total++;
  }
}
for(const topic of topics['entrenamiento-tablas']){
  for(let i=0;i<10;i++){
    const challenge=make({app:'entrenamiento-tablas',topic,choices:4,level:3,tables:[7]},i,10);
    assert.ok(challenge.q.includes('7'));
    assert.equal(challenge.correct,String((i+1)*(topic==='Producto'?7:1)));
  }
}
// Verify variety on connectors and probability (no single repeated item)
for(const [appId,topic] of [['taller-escritura','Conectores de orden'],['taller-escritura','Conectores de causa'],['graficos-datos','Sucesos de azar']]){
  const qs=new Set(Array.from({length:10},(_,i)=>make({app:appId,topic,choices:4,level:4},i,1).q));
  assert.ok(qs.size>=8, `Expected >=8 distinct questions for ${topic}, got ${qs.size}`);
}
// Verify taller-escritura uses language level, not math level
assert.equal(reading({math:4,language:1,size:100,spacing:false,speak:false,calm:false},'taller-escritura').level,1);
assert.equal(reading({math:4,language:1,size:100,spacing:false,speak:false,calm:false},'graficos-datos').level,4);
console.log('✓',total,'retos reproducibles de las',BUILT_IN_APPS.length,'áreas de práctica');
const sample={mode:'tablas',level:'2',taskMs:2000};
const [g]=evidence([ {...sample,attempts:[{correct:true}]},
  {...sample,attempts:[{correct:false},{correct:true}]},
  {...sample,attempts:[{correct:true,assisted:true}]},
  {...sample,attempts:[],revealed:true} ]);
assert.deepEqual([g.first,g.recovered,g.helped,g.revealed,g.exercises,g.attempts,g.meanSeconds],[1,1,1,1,4,4,2]);
const grouped=aggregateDashboard({summaries:[{app:'a',students:['X','Y'],attempts:2,correct:1,activeMs:1},{app:'b',students:['X'],attempts:3,correct:1,excluded:true}],students:[{name:'X'}]});
assert.equal(grouped.byStudent[0].attempts,0);
assert.equal(grouped.metrics.totalAttempts,2);
assert.throws(()=>assignment({end:'2020-01-01'}, {}, {}, 8));
console.log('✓ Indicadores, grupos, exclusiones y caducidad');

// Exercise the actual Pages handlers against temporary SQLite, with a small D1 adapter.
const mem=new DatabaseSync(':memory:');
const DB={
  prepare(sql){
    const stmt=mem.prepare(sql);
    let params=[];
    return {
      bind(...v){params=v;return this;},
      first(){return stmt.get(...params)||null;},
      all(){return {results:stmt.all(...params)};},
      run(){return {meta:stmt.run(...params)};}
    };
  },
  batch(stmts){return stmts.map(stmt=>stmt.run());}
};
await ensureDb(DB);
const writes = () => mem.prepare('SELECT total_changes() AS n').get().n;
const baseline = writes();
await syncCatalog(DB);
assert.equal(writes(),baseline,'El catálogo idéntico no requiere escrituras');
mem.exec(`UPDATE apps SET visible=0,title='Anterior' WHERE id='mercadito';
  INSERT INTO apps(id,title,area,built_in) VALUES ('externo','Recurso','Otros',0),('obsoleta','Antigua','Otros',1);
  DELETE FROM apps WHERE id='lectura'`);
const previous = writes();
await syncCatalog(DB);
assert.equal(writes()-previous,3);
assert.equal(mem.prepare("SELECT visible FROM apps WHERE id='mercadito'").get().visible,0);
assert.equal(mem.prepare("SELECT title FROM apps WHERE id='mercadito'").get().title,BUILT_IN_APPS.find(a=>a.id==='mercadito').title);
assert.ok(mem.prepare("SELECT id FROM apps WHERE id='lectura'").get());
assert.ok(mem.prepare("SELECT id FROM apps WHERE id='externo'").get());
assert.ok(!mem.prepare("SELECT id FROM apps WHERE id='obsoleta'").get());
const publicApps = await (await onRequest({request:new Request('https://aula.test/api/apps'),env:{DB}})).json();
assert.ok(!publicApps.apps.some(a=>a.id==='mercadito'));
mem.exec("DELETE FROM apps WHERE id='externo'; UPDATE apps SET visible=1 WHERE id='mercadito'");
console.log('✓ Sincronización incremental, visibilidad y recursos externos');
for (const kind of ['individual','batch']) {
  const max = SESSION_LIMITS[kind];
  const hit = () => checkWindowRateLimit(DB,kind,max,SESSION_LIMITS.windowMs);
  const responses = await Promise.all(Array.from({length:max+3},hit));
  assert.equal(responses.filter(r=>r.allowed).length,max);
  assert.ok(responses.filter(r=>!r.allowed).every(r=>r.retryAfterSec>0));
  mem.prepare('UPDATE auth_attempts SET updated_at=0 WHERE key=?').run(kind);
  assert.ok((await hit()).allowed);
}
console.log('✓ Cuotas de aula en SQLite y reinicio de la ventana');
mem.exec("UPDATE config SET value='false' WHERE key='pinEnabled'; DELETE FROM students; INSERT INTO students(name) VALUES ('Test A'),('Test B')");
const url='https://aula.test';
async function call(path,body,method=body?'PUT':'GET',expected=200){
  const res=await onRequest({request:new Request(url+'/api/'+path,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)}),env:{DB}});
  const raw=await res.text();
  assert.equal(res.status,expected,path+' '+raw.slice(0,200));
  return path.includes('.csv')?raw:JSON.parse(raw);
}
const plan=body=>call('teacher/planning',body);
const t={purpose:'Prueba',app:'penaltis-tablas',topic:'Tablas',title:'Tablas',count:10,minutes:5,level:4,tables:[2,3,5],hints:true};
await plan({kind:'profile',key:'Test A',value:{math:2,count:5,extra:3,choices:3,visual:true}});
await plan({kind:'template',key:'test',value:t});
const {sessions}=await plan({kind:'assign',key:'test',value:['Test A','Test B']});
assert.equal(sessions.length,2);
const {code}=sessions[0];
const redirect=await onRequestGet({env:{DB},params:{code},request:new Request(url+'/codigo/'+code)});
const dest=redirect.headers.get('location');
assert.ok(dest.includes('/apps/guia/'));
assert.equal(dest,url+(await call('sessions/resolve?code='+code)).url);
const token=dest.split('#sesion=')[1];
const info=await call('sessions/info?token='+token);
assert.deepEqual([info.plan.level,info.plan.count,info.plan.minutes,info.plan.choices],[2,5,8,3]);
assert.equal((await plan()).records.length,2);
assert.equal(info.comfort.math,undefined);
assert.equal((await plan({kind:'restore',key:'copy',value:[{kind:'template',key:'test',value:t},{kind:'template',key:'extra',value:t}]})).added,1);
const events=[false,true].map((correct,i)=>({kind:'attempt',taskId:'q',mode:'tablas',id:'a'+i,activeMs:100,correct}));
for(let i=0;i<2;i++)await call('events',{token,events},'POST');
const detail=await call('teacher/sessions/'+token);
assert.equal(detail.evidence[0].recovered,1);
assert.equal(detail.evidence[0].attempts,2);
const history=()=>call('teacher/history?student=Test%20A');

assert.equal((await history())[0].tasks[0].tries,2);
assert.equal((await call('passport',{token,avatar:1},'POST')).recovered,1);
assert.equal((await call('passport',{token,avatar:5},'POST')).avatar,1);
const journal=await call('passport',{token,frame:3},'POST');
assert.equal(journal.frame,0);
assert.equal(journal.avatar,1);
assert.equal(journal.timeline.length,7);
assert.equal(journal.missions.length,3);
assert.equal(journal.stamps.find(x=>x.label==='Cálculo').count,1);
const todayRows=(await call('teacher/dashboard')).today.rows;
assert.equal(todayRows.find(s=>s.name==='Test A').attempts,2);
assert.equal(todayRows.find(s=>s.name==='Test A').correct,1);
const mark={source:code,name:'Test A',title:'Ficha',area:'M',term:1,unit:2,block:0,weight:1,codes:['1.1'],purpose:'Refuerzo',score:8,include:true};
const write=value=>call('teacher/book',{kind:'mark',key:'one',value});
assert.equal((await write(mark)).value.include,false);
assert.equal((await write({...mark,purpose:'Prueba'})).value.include,true);
assert.equal((await call('teacher/book')).records.length,1);
assert.equal((await plan()).records.some(r=>r.kind==='mark'),false);
await call('teacher/book',{kind:'rules',key:'all',value:{min:1,cuts:[80,30,40,90]}},'PUT',400);
await plan({kind:'exclude',key:token,value:true});
assert.equal((await history()).length,0);
assert.equal((await call('teacher/book')).records[0].value.include,false);
assert.equal((await call('teacher/dashboard')).metrics.totalAttempts,0);
assert.equal((await call('teacher/student-report?student=Test%20A')).overview.attempts,0);
await call('teacher/export-additio.csv');
await plan({kind:'exclude',key:token,value:false});
assert.equal((await call('teacher/book')).records[0].value.include,true);
assert.equal((await call('teacher/dashboard?range=week')).metrics.totalAttempts,2);
for(const value of [true,false]){
  const task=(await history())[0].tasks[0];
  await call('teacher/book',{kind:'support27',key:JSON.stringify([code,task.id]),value});
  assert.equal(!!(await history())[0].tasks[0].teacher,value);
}
for(let i=0;i<2;i++) await call('events',{token,events:[{kind:'end',id:'closed'}]},'POST');
await import('../public/scripts/qrcode.js');
const {roundAt}=await import('../functions/_lib/plans.mjs');
const rotation={title:'Clase',minutes:10,groups:[['Test A'],['Test B']],steps:[
  {type:'Digital',ref:'test'}, {type:'Escrita',title:'Cuaderno'}, {type:'Manipulativa',title:'Fichas'}]};
const {room}=await plan({kind:'room',key:'r1',value:rotation});
for(const p of room.people)await plan({kind:'seat',key:'r1',value:p.id});
const [a,b]=room.people;
const sampleClock={...room,started:1000};
assert.equal(roundAt(sampleClock,600999).index,0);
assert.equal(roundAt(sampleClock,601000).index,1);
assert.equal(roundAt({...sampleClock,pause:301000},901000).remaining,300000);
assert.equal(roundAt(sampleClock,1801000).done,true);
assert.match(window.renderQrSvg('https://mi-aula-aplicaciones.pages.dev/apps/ruta/#'+a.id,150),/<svg/);
assert.notEqual(a.id,b.id);
const route=(person,check)=>call('route',{id:person.id,check},'POST');
assert.equal((await route(a)).waiting,true);
const clock=value=>plan({kind:'clock',key:'r1',value});
await clock('start');
assert.equal((await route(b,1)).checked,true);
assert.equal((await route(a,0)).checked,false);
assert.equal((await route(a)).people,undefined);
const digital=await route(a);
assert.equal(digital.number,1);
assert.ok(digital.code);
const sid=(await call('sessions/resolve?code='+digital.code)).url.split('#sesion=')[1];
const pulse=(update=false)=>call('pulse',{token:sid,update,errors:3,help:update,prompt:'2 x 5',idle:125000},'POST');
await pulse(true);
const session=async()=> (await call('teacher/dashboard')).liveSessions.find(s=>s.token===sid);
assert.equal((await session()).help,true);
assert.equal((await session()).idle,true);
const ctrl=action=>plan({kind:'control',key:sid,value:{action,text:'Ejemplo privado'}});
await ctrl('note');
await ctrl('pause');
assert.ok((await pulse()).pause);
assert.equal((await pulse()).note,undefined);
assert.equal((await call('teacher/sessions/'+sid)).note,'Ejemplo privado');
await ctrl('resume');await ctrl('ack');
assert.equal((await session()).help,false);
await ctrl('extend');assert.ok((await pulse()).credit>=300000);
await clock('pause');assert.ok((await route(a)).paused);
await clock('resume');await clock('next');
assert.equal((await route(a)).number,2);
assert.equal((await route(b)).number,3);
await ctrl('finish');assert.equal((await pulse()).closed,true);
await clock('finish');assert.ok((await route(a)).done);
assert.equal((await call('teacher/station-report?key=r1')).rows.length,2);
assert.ok((await call('teacher/student-report?student=Test%20A')).progress.length);
console.log('✓ Rotaciones, controles, avisos, notas privadas e informes de estaciones');

// Security: CSRF cross-origin & Sec-Fetch-Site rejection
const csrfRes1 = await onRequest({
  request: new Request(url + '/api/teacher/students', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', origin: 'https://evil.example' },
    body: JSON.stringify({ students: [] })
  }),
  env: { DB }
});
assert.equal(csrfRes1.status, 403);
const csrfRes2 = await onRequest({
  request: new Request(url + '/api/teacher/students', {
    method: 'PUT',
    headers: { 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' },
    body: JSON.stringify({ students: [] })
  }),
  env: { DB }
});
assert.equal(csrfRes2.status, 403);

// Las nueve tarjetas tienen sesión y código propios, aunque compartan ejercicios.
for(const id of ['banco-aula','mi-agenda','numeros-romanos','laboratorio-palabras','constructor-oraciones','detectives-lengua','de-palabras-a-texto','detectives-lectura','ruta-acentuacion']){
  const batch=await call('sessions/batch',{app:id,groups:[['Test B']]},'POST',201);
  const {token,code}=batch.sessions[0];
  const info=await call('sessions/info?token='+token);
  assert.equal(info.app,id);
  assert.equal(info.appTitle,BUILT_IN_APPS.find(a=>a.id===id).title);
  const redirect=await onRequestGet({env:{DB},params:{code},request:new Request(url+'/codigo/'+code)});
  assert.equal(redirect.headers.get('location'),url+'/apps/'+id+'/?aula=1#sesion='+token);
}
console.log('✓ Las nueve tarjetas conservan su identidad en sesiones y enlaces QR');

// Security: CSV formula injection protection in export.csv
const fSess = await call('sessions', { app: 'ortografia', students: ['Test A'] }, 'POST', 201);
await call('events', {
  token: fSess.token,
  events: [{ id: 'csv-f1', kind: 'attempt', taskId: 'f1', mode: 'Tildes', level: '3.º', prompt: 'P', answer: '=SUM(A1:A2)', correct: false, activeMs: 1000 }]
}, 'POST');
const exportedCsv = await call('teacher/export.csv');
assert.ok(exportedCsv.includes("'=SUM(A1:A2)"), 'CSV export must neutralize leading formula characters');

// Cascade student rename: students + sessions + planning (profile, mark) + student-report
const renameRes = await call('teacher/students/rename', { from: 'Test A', to: 'Test A Renovado' }, 'POST');
assert.equal(renameRes.ok, true);
assert.ok(renameRes.updated.sessions >= 1);
assert.ok(renameRes.updated.planning >= 2);
const renamedReport = await call('teacher/student-report?student=' + encodeURIComponent('Test A Renovado'));
assert.ok(renamedReport.overview.sessions >= 1, 'Renamed student must keep session history');
const renamedBook = await call('teacher/book');
assert.equal(renamedBook.records[0].value.name, 'Test A Renovado', 'Renamed student must keep book marks');
assert.ok((await plan()).records.some(r => r.kind === 'profile' && r.key === 'Test A Renovado'), 'Renamed student must keep DUA profile');

// Full JSON backup & restore (replace and merge)
const backupJson = await call('teacher/backup');
assert.ok(Array.isArray(backupJson.students) && Array.isArray(backupJson.sessions) && Array.isArray(backupJson.events));
const restoreReplace = await call('teacher/restore', { mode: 'replace', backup: backupJson }, 'POST');
assert.equal(restoreReplace.ok, true);
assert.ok(restoreReplace.restored.students >= 2);
assert.ok(restoreReplace.restored.sessions >= 1);
const afterRestoreReport = await call('teacher/student-report?student=' + encodeURIComponent('Test A Renovado'));
assert.ok(afterRestoreReport.overview.sessions >= 1);

// Visual curriculum bank JSON import (valid and invalid)
await call('teacher/book', { kind: 'curriculum', key: 'import', value: { bad: true } }, 'PUT', 400);
const sampleCurr = {
  M: { criteria: { '1.1': { cycles: ['C1', 'C2'], detail: {} } }, units: [{ grade: 3, num: 1, title: 'U1', ids: ['1.1'], concrete: {} }], blocks: ['1.1', '1.1', '1.1'] },
  L: { criteria: { '3.1': { cycles: ['C1', 'C2'], detail: {} } }, units: [{ grade: 3, num: 1, title: 'U1', ids: ['3.1'], concrete: {} }], blocks: ['3.1', '3.1', '3.1'] },
  rubrics: [{ area: 'M', stage: 2, title: 'Rúbrica test', scale: [10, 5, 0], items: [{ label: 'Ítem 1', description: 'Desc', codes: ['1.1'] }] }]
};
const currRes = await call('teacher/book', { kind: 'curriculum', key: 'import', value: sampleCurr }, 'PUT');
assert.equal(currRes.ok, true);
assert.equal(currRes.imported.criteriaM, 1);
assert.equal(currRes.imported.rubrics, 1);
mem.prepare("INSERT INTO planning(kind,ref,payload) VALUES('curriculum','pcc-2627-v1',?)").run(JSON.stringify({M:fakePcc}));
const bookWithCurr = await call('teacher/book');
assert.deepEqual(bookWithCurr.catalog.pcc.M,fakePcc);
assert.ok(!(await plan()).records.some(r=>r.key==='pcc-2627-v1'));
assert.ok(bookWithCurr.catalog && bookWithCurr.catalog.M.criteria['1.1'] && bookWithCurr.catalog.rubrics.length === 1);

const sampleWorkshop={app:'lectura',topic:'Busco pistas',workshop:3,round:4,count:4,title:'Investiga',hints:true};
await plan({kind:'template',key:'readcase',value:sampleWorkshop});
const assigned=(await plan({kind:'assign',key:'readcase',value:['Test B']})).sessions[0];
const readToken=(await call('sessions/resolve?code='+assigned.code)).url.split('#sesion=')[1];
const rp=(await call('sessions/info?token='+readToken)).plan;
assert.equal(rp.app,'detectives-lectura');
assert.deepEqual([rp.workshop,rp.round,rp.count],[3,4,4]);
const readEvents=[['a','attempt',true],['b','attempt',false],['b','attempt',true],['c','hint'],['c','attempt',true],['d','reveal'],['e','written'],['f','attempt',false]].map(([taskId,kind,correct],i)=>({taskId,kind,id:'reading'+i,mode:'Detectives · Busco pistas',correct,clientAt:new Date(1770123456789+i*1000).toISOString()}));
await call('events',{token:readToken,events:readEvents},'POST');
const readReport=()=>call('teacher/student-report?student=Test%20B');
const [rs]=(await readReport()).reading;
assert.deepEqual([rs.total,rs.first,rs.retry,rs.helped,rs.revealed,rs.pending],[5,1,1,1,1,1]);
await plan({kind:'exclude',key:readToken,value:true});
assert.deepEqual((await readReport()).reading,[]);
console.log('✓ Perfil lector · asignación, aciertos, reintentos, ayudas, soluciones y exclusiones');

// Adaptive practice, editable bank and round trip through D1.
{
const {schedule,question}=await import('../functions/_lib/study.mjs');
const when=Date.parse('2026-12-01T10:00:00Z');
const answer=(offset,ok,task='1')=>({at:new Date(when+offset*86400000).toISOString(),kind:'attempt',task,session:'a',mode:'Suma',ok});
assert.equal(schedule([answer(0,false),answer(0,true)],when).length,1);
assert.equal(schedule([answer(0,true)],when).length,0);
assert.equal(schedule([answer(0,false),answer(0,true,'2')],when).length,1);
assert.deepEqual(schedule([{...answer(0,false),mode:'tiros',prompt:'7 × 6 = ?'}],when)[0].product,[7,6]);
const facts = [
  {...answer(0,false,'a'),mode:'tiros',prompt:'7 × 6 = ?'},
  {...answer(0,false,'b'),mode:'tiros',prompt:'2 × 3 = ?'},
  {...answer(0,false,'c'),mode:'Tablas',prompt:'7 × 6'},
];
assert.deepEqual(schedule(facts,when).map(x=>[x.product,x.misses]),[[[7,6],2],[[2,3],1]]);
const recoveredFact={...answer(1,true),session:'b',mode:'Tablas',prompt:'7 × 6'};
assert.deepEqual(schedule([...facts,recoveredFact],when+86400000).map(x=>x.product),[[2,3]]);
assert.equal(schedule([{...answer(0,false),mode:'Patrones y series'}],when)[0].topic,'Patrones y reglas');
assert.equal(schedule([answer(0,true),{...answer(1,true,'2'),session:'b'}],when+3*86400000).length,0);
assert.equal(schedule([answer(0,true),{...answer(1,true,'2'),session:'b'}],when+4*86400000).length,1);
assert.equal(schedule([{...answer(0,true),help:true}],when).length,1);
const ex={type:'Test',q:'5 + 2',correct:'7',wrong:['3','4'],level:3,area:'Matemáticas',topic:'Suma'};
assert.throws(()=>question({...ex,wrong:['7']}));
const editBank=rows=>plan({kind:'editBank',key:'v1',value:{rows}});
const [stored]=(await editBank([ex])).entries;
const qr=async(kind,value)=>{
 const s=(await plan({kind,key:'new',value:{names:['Test B'],...value}})).sessions[0];
 const id=(await call('sessions/resolve?code='+s.code)).url.split('#sesion=')[1];
 return {id,s,plan:(await call('sessions/info?token='+id)).plan};
};
assert.equal(make({app:'penaltis-tablas',topic:'Tablas',product:[7,6],choices:4},4,42).correct,'42');
const batchSupport=await plan({kind:'reinforce',key:'ref',value:{task:t,names:['Test A Renovado','Test B','Test A Renovado']}});
assert.equal(batchSupport.sessions.length,2);
assert.notEqual(batchSupport.sessions[0].code,batchSupport.sessions[1].code);
for(const [i,s] of batchSupport.sessions.entries()){
  const id=(await call('sessions/resolve?code='+s.code)).url.split('#sesion=')[1];
  const info=(await call('sessions/info?token='+id)).plan;
  assert.equal(info.purpose,'Refuerzo');
  assert.equal(info.level,i?4:2);
}
const sheet=await qr('worksheet',{ids:[stored.id],directed:true});
await editBank([{...stored,q:'4 + 3'}]);
assert.equal((await call('sessions/info?token='+sheet.id)).plan.items[0].q,ex.q);
assert.ok(sheet.plan.directed);
await call('events',{token:sheet.id,events:[{kind:'attempt',taskId:'b1',mode:'Suma',id:'bank-a',correct:false}]},'POST');
const round=await qr('daily',{count:6,topics:[{topic:'Suma',app:'calculo-mental'}],adaptive:true});
assert.ok(round.s.due.includes('Suma')&&round.plan.adaptive);
assert.equal(round.plan.items.length,6);
await call('events',{token:sheet.id,events:[{kind:'attempt',taskId:'bank-'+stored.id+'-10-1',mode:'Suma',id:'bank-b',correct:false}]},'POST');
const retry=await qr('daily',{count:6,topics:[{topic:'Suma',app:'calculo-mental'}],adaptive:true});
assert.ok(retry.plan.items.some(i=>i.id===stored.id&&i.q==='4 + 3'));
await call('events',{token:sheet.id,events:facts.map((fact,i)=>({
  kind:'attempt',taskId:'fact-'+i,id:'fact-'+i,mode:fact.mode,prompt:fact.prompt,correct:false,
}))},'POST');
const drill={count:3,topics:[{topic:'Tablas',app:'penaltis-tablas'}]};
const coached=await qr('daily',{...drill,adaptive:true});
assert.equal(coached.plan.items.length,3);
assert.deepEqual(coached.plan.items.find(i=>i.reinforce).product,[7,6]);
assert.ok(coached.plan.items.some(i=>i.product?.join('x')==='2x3'&&!i.reinforce));
assert.ok(!(await qr('daily',drill)).plan.items.some(i=>i.reinforce));
await plan({kind:'exclude',key:sheet.id,value:true});
const without=await qr('daily',{count:6,topics:[{topic:'Suma',app:'calculo-mental'}],adaptive:true});
assert.ok(!without.plan.items.some(i=>i.id===stored.id));
assert.ok((await call('teacher/backup')).planning.some(x=>x.kind==='bank'));
console.log('✓ Repaso espaciado, primer intento, QR, banco editable y ficha independiente en Pages/D1');
}

// Strict allowedTeacherEmail enforcement (missing header must be denied when configured)
mem.exec("UPDATE config SET value='profe@cole.es' WHERE key='allowedTeacherEmail'; UPDATE config SET value='true' WHERE key='pinEnabled'");
const noEmailRes = await onRequest({
  request: new Request(url + '/api/teacher/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pin: '1234' })
  }),
  env: { DB }
});
assert.equal(noEmailRes.status, 403, 'Configured allowedTeacherEmail must reject requests without Access email header');
const okEmailRes = await onRequest({
  request: new Request(url + '/api/teacher/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'cf-access-authenticated-user-email': 'profe@cole.es' },
    body: JSON.stringify({ pin: '1234' })
  }),
  env: { DB }
});
assert.equal(okEmailRes.status, 200);
console.log('✓ Seguridad (CSRF, CSV, Access estricto), renombrado en cascada y restauración JSON en Pages/D1');
console.log('✓ Pages + SQLite local · perfiles, tareas, enlaces, resultados, deduplicación, exclusión y exportación');

mem.close();
// Fechas y recompensas con datos inventados, sin acceso al aula real.
const {rewards,outfit}=await import('../functions/_lib/book.mjs');
const {dailyBoard,madridStart}=await import('../functions/_lib/core.mjs');
const when=Date.parse('2026-03-30T00:15:00+02:00');
assert.equal(madridStart(when),'2026-03-29T22:00:00.000Z');
assert.equal(madridStart(Date.parse('2026-03-29T16:30Z')),'2026-03-28T23:00:00.000Z');
assert.equal(madridStart(Date.parse('2026-10-25T18:00Z')),'2026-10-24T22:00:00.000Z');
const stamp={app:'calculadora',date:new Date(when).toISOString(),tasks:[{tries:2,correct:true},{tries:1,correct:true,first:true},{tries:0,reveal:true}]};
for(const {id} of BUILT_IN_APPS){
  const tested=rewards([{...stamp,app:id,tasks:[{tries:1,correct:true}]}],when);
  assert.equal(tested.stamps.reduce((sum,s)=>sum+s.count,0),id==='pizarra-aula'?0:1,id);
}
const rewards16=rewards([stamp,{...stamp,excluded:true},{...stamp,date:'2026-03-29T21:59Z',tasks:Array(12).fill({tries:1})}],when);
assert.deepEqual([rewards16.missions[0].goal,rewards16.daily,rewards16.week,rewards16.days,rewards16.coins],[15,2,14,2,23]);
assert.deepEqual(rewards16.missions.map(m=>m.count),[2,1,1]);
assert.equal(rewards16.stamps[0].count,2);
assert.deepEqual(outfit(1,{avatar:7,frame:1},rewards16),{avatar:1,frame:0});
assert.deepEqual(outfit(1,{avatar:2,frame:1},{...rewards16,days:3}),{avatar:2,frame:1});
assert.deepEqual(outfit({avatar:1,frame:2},{avatar:0},{...rewards16,days:7}),{avatar:0,frame:2});
const session16={...stamp,students:['A'],createdAt:stamp.date,attempts:2,correct:1,status:'activa'};
const board=dailyBoard(['A','B','C'],[session16,{...session16,excluded:true},{...session16,students:['A','B']},{...session16,createdAt:'2026-03-29T21:59Z'}],when);
assert.deepEqual(board.rows.map(r=>[r.individual,r.team,r.attempts]),[[1,1,2],[0,1,0],[0,0,0]]);
const {appTrend,band16,delimited}=window.bookViews;
assert.deepEqual(appTrend([stamp,{...stamp,app:'otro'},{...stamp,excluded:true}],'calculadora',0),[{day:'2026-03-30',total:3,correct:2,first:1,help:1}]);
assert.equal(appTrend([stamp],'calculadora',2).length,0);
assert.deepEqual([null,0,5].map(x=>band16(x,5)),['Sin evidencia','Revisar','Alcanza']);
assert.equal(delimited([['=x','—',0,'3,5','a"b']]),'"\'=x";"";"0";"3,5";"a""b"');
console.log('✓ Pasaporte, misiones, días de Madrid, mapa visual, evolución y exportación');

const books=window.Lecturas;
assert.ok(books.length>=8);
assert.equal(new Set(books.map(b=>b.title)).size,books.length);
assert.equal(new Set(books.flatMap(b=>b.questions.map(q=>q.q))).size,5*books.length);
for(const b of books){
  assert.deepEqual([b.full.length,b.short.length,b.questions.length,b.write.length],[3,3,5,3]);
  b.short.forEach((s,i)=>assert.ok(s && s.length<b.full[i].length,b.title+' '+i));
  for(const q of b.questions)assert.ok(b.full[q.at] && q.answer && !q.wrong.includes(q.answer) && q.hint);
  for(const [q,start,guide] of b.write)assert.ok(q && start && guide);
}
const {buildTasksFromDbEvents}=await import('../functions/_lib/db.js');
const writtenTest=buildTasksFromDbEvents([{kind:'written',task_id:'open',answer:'Mi resumen'}]);
assert.equal(writtenTest[0].written,'Mi resumen');
assert.equal(writtenTest[0].attempts.length,0);
assert.deepEqual(evidence(writtenTest),[]);
console.log('✓ Lecturas equivalentes y respuestas escritas independientes de la puntuación');

await import('../public/apps/lectura/bank.js');
const workshops=window.Detectives;
assert.equal(workshops.length,7);
assert.equal(new Set(workshops.flatMap(g=>g.items.map(i=>i.text))).size,210);
for(const g of workshops){
  assert.equal(g.items.length,30);
  for(const item of g.items){
    assert.ok(item.text && item.q && item.answers.every(a=>a.trim()));
    assert.equal(new Set(item.answers).size,item.answers.length);
    assert.equal(item.answers.length,item.slots?.length??3);
    if(item.parts){
      assert.equal(item.parts.length,5);
      assert.equal(item.parts.join(''),item.text);
      assert.ok(item.parts[1].trim() && item.parts[3].trim());
    }
  }
}
console.log('✓ Detectives · 7 talleres, 42 rondas y 210 situaciones distintas');
await import('../public/scripts/escenas.js');
await import('../public/scripts/casos-lectura.js');
assert.equal(window.Escenas.length,30);
assert.equal(window.Casos.length,10);
for(const g of window.Casos){
  assert.equal(g.items.length,60);
  assert.equal(new Set(g.items.map(x=>x.text+x.q)).size,60);
  for(const item of g.items){
    const choices=item.answers.concat(item.advanced||[]);
    assert.equal(new Set(choices).size,choices.length);
    assert.ok(choices.every(x=>x.trim()));
    if(item.parts)assert.equal(item.parts.join(''),item.text);
    if(item.repair)assert.equal(new Set(item.repair).size,3);
  }
}
assert.equal(workshops.flatMap(x=>x.items).length,210);
console.log('✓ Detectives independiente · 600 retos sin alterar el Club');
await import('../public/apps/lectura/missions.js');
const {links,daily}=window.Missions;
for(const b of books){
  assert.equal(links[b.id].length,2);
  for(const item of links[b.id]){
    assert.ok(workshops[item.skill]&&item.text&&item.q);
    assert.equal(item.answers.length,item.slots?.length||3);
  }
}
const days=Array.from({length:42},(_,i)=>daily(new Date(Date.UTC(2026,2,20+i,12))));
assert.equal(new Set(days.flatMap(d=>d.items.map(x=>x.text))).size,210);
assert.ok(days.every(d=>new Set(d.items.map(x=>x.skill)).size===5));
assert.equal(daily(new Date('2026-03-29T22:01Z')).key,'2026-03-30');
const {readingProfile}=await import('../functions/_lib/core.mjs');
const weekly=readingProfile([1,8,15,22,29].map((d,i)=>({session:d,id:'same',kind:'attempt',mode:'Lectura · Título · Deduce',at:new Date(Date.UTC(2026,5,d)).toISOString(),correct:i>1})));
assert.deepEqual(weekly[0].weeks.map(w=>w.first),[0,1,1,1]);
console.log('✓ Retos vinculados, 42 días sin repetir, horario de Madrid y evolución semanal');
{
  const sum=arr=>arr.reduce((s,n,i)=>s+n*10**i,0);
  let count=0;
  assert.equal(window.Retos.labTopics['matematicas-manipulativas'].length,9);
  for(const [app,list] of Object.entries(window.Retos.materials)){
    const catalog=app==='detectives-error'?app:'matematicas-manipulativas';
    assert.ok(BUILT_IN_APPS.some(a=>a.id===catalog));
    for(const [m,topic] of list.entries())for(let level=1;level<=4;level++)for(let i=0;i<200;i++){
      const {material:t,correct}=make({app:catalog,topic,choices:4,level},i,713);
      assert.equal(Number(correct),t.answer);
      if(app==='abaco'){
        assert.ok(t.answer>=0&&t.answer<10**t.cols);
        assert.ok(t.from>=0&&t.from<10**t.cols);
        if(m){
          assert.ok(Math.floor(t.answer/(t.step*10))!==Math.floor(t.from/(t.step*10)));
          assert.ok(m===1?t.answer>t.from:t.answer<t.from);
        }
      } else if(app==='regletas'){
        assert.ok(t.parts.every(x=>x>=1&&x<=10));
        if(m===1)assert.ok(t.answer>=1&&t.answer<=10);
        else assert.equal(t.parts.reduce((n,x)=>n+x,0),t.answer);
      } else if(app==='bloques-base'){
        if(m){
          assert.equal(sum(t.start),t.answer);
          const copy=t.start.slice(),direction=m===1?1:-1;
          copy[t.place]-=direction*10;copy[t.place+1]+=direction;
          assert.equal(sum(copy),t.answer);
          assert.ok(copy.every(x=>x>=0&&x<=19));
        }
      } else {
        const {left:a,right:b,answer,bad}=t;
        assert.equal(answer,[a+b,a-b,a*b,a/b][m]);
        assert.equal(new Set(t.reasons).size,3);
        assert.ok(Number.isInteger(answer)&&bad>=0);
        assert.equal(t.valid,bad===answer);
        assert.ok(t.alternatives.every(x=>x!==answer&&x>=0));
        if(!t.valid)assert.ok(t.alternatives.includes(bad)&&t.reasons.includes(t.reason));
      }
      count++;
    }
  }
  console.log('✓ Matemáticas manipulativas · '+count+' comprobaciones de intercambios, equivalencias y cálculos');
}

for (const topic of window.Retos.labTopics['detectives-error']) {
  for (let level=1;level<=4;level++) {
    const kinds=new Set();
    let avoid;
    for(let block=0;block<20;block++){
      let valid=0;
      for(let j=0;j<10;j++){
        const item=make({app:'detectives-error',topic,level,choices:4,avoid},10*block+j,50974);
        const t=item.material;
        assert.ok(item.options.includes(String(t.bad)));
        if(t.valid)valid++;
        else {
          assert.notEqual(t.kind,avoid);
          kinds.add(t.kind);
        }
        avoid=t.kind;
      }
      assert.equal(valid,4);
    }
    assert.ok(kinds.size>=4,topic+' necesita más variedad');
  }
}
console.log('✓ Detectives · 3200 casos, equilibrio y variedad en las cuatro operaciones');

{
  const {lifeTopics,life,weekdays}=window.Retos;
  let count=0;
  for(const [app,list] of Object.entries(lifeTopics))for(const [m,topic] of list.entries()){
    assert.ok(topics[app].includes(topic));
    for(let level=1;level<=4;level++)for(let i=0;i<50;i++){
      const s=life(app,topic,level,i,827);
      assert.ok(s.rows.length&&s.steps.length);
      for(const step of s.steps){
        assert.ok(step.q&&step.h);
        if(step.options){
          assert.ok(step.options.includes(step.a));
          assert.equal(step.options.length,new Set(step.options).size);
        }else assert.match(step.a,/^\d+$/);
      }
      const answers=s.steps.map(x=>x.a);
      if(app==='misiones'){
        assert.ok(answers.length>=3);
        if(m===0){
          const [n,bus,ticket,cap]=s.rows.map(r=>parseInt(r[1]));
          const cost=bus+ticket*n;
          assert.deepEqual(answers.slice(0,3),[String(n*ticket),String(cost),cost<=cap?'Sí':'No']);
        }
      }
      if(app==='arquitectos'){
        assert.equal(s.grid.length,s.size**2);
        assert.ok(s.grid.every(v=>v>=0&&v<=5));
        if(m===2)assert.equal(+answers[0],s.grid.reduce((a,b)=>a+Math.max(0,b-1),0));
      }
      if(app==='mi-agenda'&&m===0){
        const {year,month,day}=s.calendar;
        assert.equal(answers[0],weekdays[(new Date(Date.UTC(year,month,day)).getUTCDay()+6)%7]);
        assert.equal(+answers.at(-1),new Date(Date.UTC(year,month+1,0)).getUTCDate());
      }
      if(app==='banco-aula'&&m===0){
        const [start,income,cost,last]=s.rows.map(r=>parseInt(r[1].replace(/^[+−] /,'')));
        assert.equal(+answers.at(-1),start+income-cost+last);
      }
      count++;
    }
  }
  console.log('✓ Matemáticas competenciales ·',count,'situaciones en cuatro niveles');
}

{
  const {lifeTopics, life, weekdays} = window.Retos;
  const sample = (app, topic, i, level) => life(app, lifeTopics[app][topic], level, i, 100);
  const minutes = value => {
    const [h,m] = value.split(':').map(Number);
    return 60*h+m;
  };
  const schedules = new Set(), conflicts = new Set(), offers = new Set();
  for(let level=1;level<=4;level++) for(let i=0;i<100;i++){
    const plan = sample('mi-agenda',3,i,level);
    if(level===3) schedules.add(JSON.stringify(plan.rows));
    assert.equal(plan.rows[weekdays.indexOf(plan.steps[0].a)][1],'Libre');
    if(level>=3) assert.equal(plan.rows[weekdays.indexOf(plan.steps[2].a)][1],plan.steps[1].a);
    const clash = sample('mi-agenda',4,i,level);
    const [[a,b],[c,d]] = clash.rows.map(([,slot])=>slot.split(' – ').map(minutes));
    const overlap = Math.max(0, Math.min(b,d)-Math.max(a,c));
    conflicts.add(Math.sign(c-b));
    assert.equal(clash.steps[0].a,overlap?'Sí':'No');
    assert.equal(+clash.steps[1].a,overlap);
    if(level>=2) assert.equal(+clash.steps[2].a,Math.max(0,c-b));
    const shops = sample('banco-aula',3,i,level);
    const [items,price,bundle] = shops.rows.map(([,v])=>parseInt(v));
    const difference = items*price-bundle;
    offers.add(Math.sign(difference));
    assert.equal(shops.steps[1].a,difference===0?'Cuestan igual':difference<0?'Tienda A':'Tienda B');
    const party = sample('misiones',1,i,level);
    const [guests,slices,cakes] = party.rows.map(([,v])=>parseInt(v));
    assert.equal(+party.steps.at(-1).a,cakes*slices-guests);
    const meal = sample('misiones',2,i,level);
    const [sandwich,water,fruit,people,paid] = meal.rows.map(([,v])=>parseInt(v));
    assert.equal(+meal.steps[2].a,paid-people*(sandwich+(meal.note.includes('fruta')?fruit:water)));
  }
  assert.ok(schedules.size>=70);
  assert.equal(conflicts.size,3);
  assert.equal(offers.size,3);
  console.log('✓ Agenda, ofertas y misiones · horarios distintos, límites, empates, reparto y cambio');
}
{
  const {lifeTopics,life}=window.Retos;
  assert.equal(lifeTopics.misiones.length,15);
  for(const name of lifeTopics.misiones.slice(7)) for(let level=1;level<=4;level++)for(let i=0;i<30;i++){
    const [a,b]=[false,true].map(route=>life('misiones',name,level,i,731,route));
    assert.notDeepEqual(a.rows,b.rows);
    for(const s of [a,b]) for(const step of s.steps){
      assert.ok(step.options?step.options.includes(step.a):/^\d+$/.test(step.a));
    }
  }
  console.log('✓ Quince misiones · 1920 recorridos de las ocho misiones con decisiones');
}
{
  const {schoolDays,life,lifeTopics} = window.Retos;
  const days=schoolDays('2028-02-26','2028-03-03',['2028-02-28','2028-02-26']);
  assert.equal(days.length,7);
  assert.equal(days.filter(d=>d.lesson).length,4);
  assert.equal(days[3].iso,'2028-02-29');
  assert.equal(schoolDays('2027-12-31','2028-01-02').length,3);
  assert.equal(schoolDays('2028-03-02','2028-03-01').length,0);
  for(let i=0;i<60;i++){
    const s=life('mi-agenda',lifeTopics['mi-agenda'][7],3,i,42);
    assert.equal(s.steps[0].a,s.calendar.year===2028?'Sí':'No');
  }
  console.log('✓ Calendario escolar · intervalos inclusivos, fines de semana, festivos y año bisiesto');
}
{
  const {lifeTopics,life,monthPlan}=window.Retos;
  for(let level=1;level<=4;level++)for(let i=0;i<100;i++){
    const plan=monthPlan(level,133,i);
    assert.deepEqual(monthPlan(level,133,i),plan);
    assert.equal(new Set(plan.weeks.map(w=>w.event)).size,4);
    const reserve=plan.budget-plan.weeks.reduce((sum,w)=>sum+w.fixed+w.unexpected,0);
    assert.ok(reserve>=plan.goal);
    assert.ok(reserve-plan.weeks.reduce((sum,w)=>sum+w.price,0)<plan.goal);
    const offer=life('banco-aula',lifeTopics['banco-aula'][6],level,i,133);
    const [[,promo],[,qty],[,cost]]=offer.rows;
    const price=parseInt(cost);
    let total=0;
    for(let j=1;j<=qty;j++){
      if(promo==='2 × 1' && j%2===0 ||promo==='3 × 2' && j%3===0)continue;
      total+=promo==='Segunda unidad al 50 %'&&j%2===0?price/2:price;
    }
    assert.equal(+offer.steps[2].a,total);
    const units=life('banco-aula',lifeTopics['banco-aula'][7],level,i,133);
    units.rows.forEach(([,text],j)=>{
      const [quantity,cost]=text.match(/\d+/g).map(Number);
      assert.equal(+units.steps[j].a,cost/quantity);
    });
  }
  console.log('✓ Banco · 400 meses viables, promociones por grupos y precio unitario');
}
