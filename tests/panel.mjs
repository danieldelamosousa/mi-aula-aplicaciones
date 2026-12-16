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
  await book(db,save,{kind:'support27',key:JSON.stringify(['1','a']),value});
  assert.equal(db.planning.find(x=>x.kind==='support27').value,value);
  assert.equal((await history(db,save,'Ejemplo'))[0].tasks[0].first,!value);
}
const tasks=rows[0].tasks;
tasks.at(-1).teacher=true;
const rules={min:5,cuts:[40,60,80,90]};
const metrics=PanelAula.stats(tasks,rules);
assert.equal(metrics.n,6);
for(const key of ['first','retry','hint','solution','teacher','skip','pending','written','band'])assert.equal(metrics[key],1,key);
for(const [n,first,band] of [[4,4,0],[5,3,2],[5,4,3]])assert.equal(PanelAula.stats(Array.from({length:n},(_,i)=>({first:i<first})),rules).band,band);

console.log('Mapa de aprendizaje verificado');

const {default:{query,shortcuts}}=await import('../public/scripts/catalogo.js');
for(let n=1;n<=10;n++){
  assert.deepEqual(query('tabla del '+n).activities('penaltis-tablas','Penaltis de las tablas').map(a=>a.initialTable),[n]);
}
assert.equal(query('tabla del 12').activities('penaltis-tablas','Penaltis de las tablas').length,0);
assert.ok(query('comprension letora').fits('Comprensión lectora'));
assert.ok(query('diptongos').fits('Diptongo'));
assert.ok(query('multiplicar por dos cifras').activities('operaciones-caja','Operaciones').some(t=>t.key==='multiplicar'));
assert.ok(query('devolver el cambio').activities('mercadito','Mercadito').some(t=>t.key==='cambio'));
assert.ok(query('¿qué hora es?').activities('reloj-medidas','Medidas').some(t=>t.key==='leer-reloj'));
assert.ok(!query('banco').fits('banquillo'));
const {normalizeBackupPayload}=await import('../functions/_lib/core.mjs');
assert.throws(()=>normalizeBackupPayload({students:[]},'replace'),/completa/);
assert.throws(()=>normalizeBackupPayload({planning:Array(5001).fill(null)}),/límite/);
for(const value of [false,true]){
  const raw={students:[],apps:[{id:'mercadito'}],sessions:[],planning:[{kind:'support27',ref:'x',payload:value}]};
  assert.equal(normalizeBackupPayload(raw,'replace').planning[0].value,value);
}
console.log('Búsquedas, copias y '+Object.values(shortcuts).flat().length+' accesos del catálogo verificados');

// Validate literal internal links, imports and legacy destinations in the public catalogue.
const {existsSync,readFileSync}=await import('node:fs');
const {BUILT_IN_APPS}=await import('../functions/_lib/core.mjs');
const active=new Set(BUILT_IN_APPS.map(app=>app.id));
const pages=['index.html','abrir.html','docente.html','demostracion.html',...Array.from(active,id=>'apps/'+id+'/index.html')];
for(const file of pages){
  const html=readFileSync('public/'+file,'utf8');
  for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
    if(url.includes('$')||url.startsWith('//'))continue;
    const path=url.split(/[?#]/)[0];
    if(path.startsWith('/api/'))continue;
    assert.ok(existsSync('public'+path)||existsSync('public'+path+'.html'),file+' → '+path);
    const id=path.match(/^\/apps\/([^/]+)\/$/)?.[1];
    if(id)assert.ok(active.has(id)||['guia','ruta'].includes(id),file+' → '+id);
  }
}
console.log('Enlaces internos revisados en '+pages.length+' páginas');

const review={...row,app:'repaso',plan:{items:[{app:'calculo-mental',topic:'Suma'},{app:'palabras',topic:'Prefijos'}]},
  events:[{kind:'attempt',taskId:'guia-123-1',correct:true}]};
const [mixed]=await history({sessions:[review]},save,'Ejemplo',true);
assert.equal(mixed.tasks[0].sourceApp,'palabras');
assert.equal(mixed.tasks[0].sourceTopic,'Prefijos');
