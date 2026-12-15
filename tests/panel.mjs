import assert from 'node:assert/strict';
import {book,history,exercises} from '../functions/_lib/book.mjs';
globalThis.window=globalThis;
await import('../public/scripts/lecturas.js');
await import('../public/scripts/retos.js');
await import('../public/scripts/mapa.js');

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

console.log('Mapa de aprendizaje verificado');
