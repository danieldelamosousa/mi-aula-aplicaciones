import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {onRequest} from '../functions/api/[[route]].js';
import {onRequestGet} from '../functions/codigo/[code].js';
import {BUILT_IN_APPS, aggregateDashboard} from '../functions/_lib/core.mjs';
import {ensureDb} from '../functions/_lib/db.js';
import {assignment, evidence} from '../functions/_lib/plans.mjs';
globalThis.window={};
await import('../public/scripts/retos.js');
const {topics,make}=window.Retos;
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
console.log('✓',total,'retos reproducibles de las 17 áreas de práctica');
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
mem.exec("UPDATE config SET value='false' WHERE key='pinEnabled'; DELETE FROM students; INSERT INTO students(name) VALUES ('Test A'),('Test B')");
const url='https://aula.test';
async function call(path,body,method=body?'PUT':'GET',expected=200){
  const res=await onRequest({request:new Request(url+'/api/'+path,{method,headers:{'content-type':'application/json'},body:JSON.stringify(body)}),env:{DB}});
  const raw=await res.text();
  assert.equal(res.status,expected,path+' '+raw.slice(0,200));
  return path.includes('.csv')?raw:JSON.parse(raw);
}
const plan=body=>call('teacher/planning',body);
const t={app:'penaltis-tablas',topic:'Tablas',title:'Tablas',count:10,minutes:5,level:4,tables:[2,3,5],hints:true};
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
await plan({kind:'exclude',key:token,value:true});
assert.equal((await call('teacher/dashboard')).metrics.totalAttempts,0);
assert.equal((await call('teacher/student-report?student=Test%20A')).overview.attempts,0);
await call('teacher/export-additio.csv');
await plan({kind:'exclude',key:token,value:false});
assert.equal((await call('teacher/dashboard?range=week')).metrics.totalAttempts,2);
for(let i=0;i<2;i++) await call('events',{token,events:[{kind:'end',id:'closed'}]},'POST');
mem.close();
console.log('✓ Pages + SQLite local · perfiles, tareas, enlaces, resultados, deduplicación, exclusión y exportación');
