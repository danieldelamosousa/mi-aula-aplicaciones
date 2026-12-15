import assert from 'node:assert/strict';
import {book,history,exercises} from '../functions/_lib/book.mjs';
globalThis.window=globalThis;
await import('../public/scripts/lecturas.js');
await import('../public/scripts/retos.js');
await import('../public/scripts/mapa.js');
await import('../public/scripts/fichas.js');

const events=['a+','b-','b+','ch','c+','dr','es','fw','g-','h+'].map(([taskId,k])=>({
  taskId,kind:({h:'hint',r:'reveal',s:'skip',w:'written'})[k]||'attempt',correct:k==='+'
}));
const row={students:['Ejemplo'],events,token:'uno',code:'1'};
const db={sessions:[row,{...row,token:'dos',students:['Ejemplo','Otro']},{...row,token:'tres'}],
  planning:[{kind:'exclude',key:'tres',value:true}]};
const save=()=>{};
const rows=await history(db,save,'Ejemplo',true);
assert.equal(rows.length,1);
assert.deepEqual(rows[0].tasks,exercises(events,true));
assert.equal(exercises(events).length,6);
for(const value of [true,false]){
  await book(db,save,{kind:'support27',key:'ayuda',value});
  assert.equal(db.planning.find(x=>x.kind==='support27').value,value);
}
const tasks=rows[0].tasks;
tasks.at(-1).teacher=true;
const rules={min:5,cuts:[40,60,80,90]};
const metrics=PanelAula.stats(tasks,rules);
assert.equal(metrics.n,7);
for(const key of ['first','retry','hint','solution','teacher','skip','pending','written','band'])assert.equal(metrics[key],1,key);
for(const [n,first,band] of [[4,4,0],[5,3,2],[5,4,3]])assert.equal(PanelAula.stats(Array.from({length:n},(_,i)=>({first:i<first})),rules).band,band);

let count=0;
for(const [app,topics] of Object.entries(Retos.topics)){
  if(app==='pizarra-aula')continue;
  for(const topic of topics)for(const level of [1,2,3,4]){
    const make=()=>PanelAula.generate(app,[topic],level,6,682);
    const rows=make();
    assert.ok(rows.length&&rows.length<=6,app+' '+topic);
    assert.deepEqual(rows,make(),app+' '+topic);
    for(const t of rows){
      assert.ok(t.q&&String(t.correct??'').trim(),app+' '+topic);
      if(t.options?.length)assert.ok(t.options.map(String).includes(String(t.correct)),app+' '+topic+' '+JSON.stringify(t));
      count++;
    }
  }
}
console.log('Mapa de aprendizaje y fichas verificadas · '+count+' ejercicios');
for(const level of [1,2,3,4]){
  const rows=PanelAula.generate('penaltis-tablas',['Tablas'],level,7,974590);
  assert.ok(new Set(rows.map(t=>t.q.split(' × ')[1])).size>=3);
  for(const t of rows){
    const [x,y]=t.q.split(' × ').map(Number);
    assert.equal(x*y,Number(t.correct));
  }
}
