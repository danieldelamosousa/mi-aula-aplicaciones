(()=>{
 const shuffle=arr=>{
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
 };
 // El ciclo completo incluye descansos si sobran equipos y plazas libres si faltan.
 function round(teams,n,r){
  const k=Math.max(n,teams.length);
  return Array.from({length:k},(_,i)=>teams[(i+r)%k]||null);
 }
 const pairs=team=>team.flatMap((x,i)=>team.slice(i+1).map(y=>JSON.stringify([x.name,y.name].sort())));
 function group(present,mode,count,rules,previous){
  const n=present.length;
  if(!n)return [];
  const size=count==='pairs'?2:count==='trios'?3:0;
  let k=Math.min(n,Number(count)||Math.max(1,size===3?Math.round(n/3):Math.floor(n/2)));
  const courseSize=present.filter(x=>x.course==='3.º').length;
  if(mode==='course'&&size&&Math.min(courseSize,n-courseSize)>=2){
   const parts=c=>size===3?Math.round(c/3):Math.floor(c/2);
   k=parts(courseSize)+parts(n-courseSize);
  }
  const active=rules.filter(r=>r.names.every(x=>present.some(y=>y.name===x)));
  let best=null,score=Infinity;
  for(let t=0;t<240;t++){
   const order=shuffle(present);
   let rows=Array.from({length:k},()=>[]);
   if(mode==='course'&&(!size||Math.min(courseSize,n-courseSize)!==1)&&(!active.length||t<120)){
    order.sort((x,y)=>x.course.localeCompare(y.course));
    const a=order.filter(x=>x.course==='3.º').length;
    if(a&&a<n&&k>1){
     const split=Math.min(a,k-1,Math.max(1,k-(n-a),Math.round(k*a/n)));
     order.forEach((v,i)=>rows[i<a?i%split:split+(i-a)%(k-split)].push(v));
    }else order.forEach((v,i)=>rows[i%k].push(v));
   }else order.forEach((v,i)=>rows[i%k].push(v));
   const find=x=>rows.findIndex(g=>g.some(v=>v.name===x));
   for(const {names:[x,y],together} of active){
    const a=find(x),b=find(y);
    if(together&&a!==b&&rows[b].length>1){
     const i=rows[b].findIndex(v=>v.name===y);
     const [v]=rows[b].splice(i,1);
     if(rows[a].length>1)rows[b].push(rows[a].splice(rows[a].findIndex(v=>v.name!==x),1)[0]);
     rows[a].push(v);
    }
   }
   if(active.some(r=>(find(r.names[0])===find(r.names[1]))!==r.together))continue;
   const cost=rows.reduce((s,g)=>s+Math.abs(g.length-n/k)*20+
    (mode==='mixed'&&new Set(g.map(v=>v.course)).size===1?10:0)+
    (mode==='course'&&new Set(g.map(v=>v.course)).size>1?100:0)+pairs(g).filter(p=>previous.includes(p)).length,0);
   if(cost<score){score=cost;best=rows;}
  }
  return best;
 }
 const words=`árbol|🌳|alto
camión|🚚|pesado
lápiz|✏️|amarillo
balón|⚽|redondo
ratón|🐭|pequeño
teléfono|☎️|rojo
avión|✈️|veloz
pájaro|🐦|azul
plátano|🍌|maduro
león|🦁|fuerte
bicicleta|🚲|nueva
mochila|🎒|ligera
ventana|🪟|abierta
mesa|🪵|limpia
pelota|🏀|naranja
cuchara|🥄|grande
botella|🍾|vacía
maleta|🧳|pesada
estrella|⭐|brillante
nube|☁️|gris
corazón|❤️|rojo
sofá|🛋️|cómodo
limón|🍋|ácido
café|☕|caliente
melón|🍈|dulce
reloj|⌚|dorado
caracol|🐌|lento
papel|📄|blanco
delfín|🐬|ágil
coche|🚗|rápido
lámpara|💡|encendida
cámara|📷|antigua
brújula|🧭|precisa
pirámide|🔺|alta
sandía|🍉|fresca
jirafa|🦒|alta
abeja|🐝|trabajadora
guitarra|🎸|roja
mariposa|🦋|azul
escuela|🏫|grande
queso|🧀|curado
conejo|🐰|blanco
caballo|🐴|negro
perro|🐶|alegre
gato|🐱|dormido
tren|🚆|largo
barco|🚢|pequeño
libro|📖|abierto
sol|☀️|brillante
zapato|👞|marrón`.split('\n').map(s=>s.split('|'));
 const topics=['Numeración','Cálculo mental','Operaciones','Problemas','Geometría','Medidas','Ortografía','Vocabulario','Gramática','Comprensión','Expresión oral','Oraciones'];
 function bank(scenes){
  const items=[];
  for(let i=0;i<50;i++){
   const level=i<16?1:i<33?2:3;
   const [word,pic,adj]=words[i],s=scenes[i%30];
   const add=(j,prompt,answer,wrong,hint,why)=>{
    const options=answer==null?[]:shuffle([answer,...wrong].map(String));
    items.push({area:j<6?'mates':'lengua',topic:topics[j],tag:topics[j]+' · '+['','Apoyo','3.º','4.º'][level],level,prompt,answer:answer==null?'':String(answer),options,hint,solution:why||String(answer)});
   };
   const n=(level===1?20:level===2?1300:125000)+i*13;
   const unit=[0,10,100,1000][level],digit=Math.floor(n/unit)%10;
   const column=['','decenas','centenas','unidades de millar'][level];
   if(i%3===0)add(0,'¿Qué cifra ocupa el lugar de las '+column+' en '+n+'?',digit,[(digit+1)%10,(digit+9)%10],'UM | C | D | U · Cuenta desde la derecha.',digit+' × '+unit+' = '+digit*unit);
   else if(i%3===1)add(0,'¿Qué número va justo antes de '+n+'?',n-1,[n+1,n-10],'← Retrocede una unidad.');
   else add(0,'Ordena mentalmente y señala el mayor de estos números. Serie '+n+', '+(n+unit)+', '+(n+1),n+unit,[n,n+1],'🔍 Compara desde la izquierda.');
   const a=10+i*level*3,b=level*10-1;
   if(i%2)add(1,(a+b)+' − '+b+' = ?',a,[a+1,a-1],'← Resta '+(b+1)+' y avanza una unidad.',(a+b)+' − '+(b+1)+' + 1 = '+a);
   else add(1,a+' + '+b+' = ?',a+b,[a+b+1,a+b-2],'➡ Suma '+(b+1)+' y retrocede una unidad.',a+' + '+(b+1)+' − 1 = '+(a+b));
   const x=i+2,y=level+1+i%4;
   add(2,level===3?x*y+' ÷ '+y+' = ?':x+' × '+y+' = ?',level===3?x:x*y,level===3?[x+1,x-1]:[x*y+x,x*y-x],('●'.repeat(y)+'  ').repeat(2)+'… Usa grupos iguales.',x+' × '+y+' = '+x*y);
   const total=x*level+3;
   if(i%2)add(3,s.name+' reparte '+(x*y)+' fichas en '+y+' cajas iguales. ¿Cuántas fichas van en cada caja?',x,[x+1,x+2],'📦 '.repeat(y)+' Cada caja recibe lo mismo.',x*y+' ÷ '+y+' = '+x);
   else add(3,s.name+' reúne '+level+' bolsas de '+x+' fichas y 3 fichas sueltas. ¿Cuántas tiene?',total,[total-3,total+3],'🛍️ '.repeat(level)+' + ● ● ●',x+' × '+level+' + 3 = '+total);
   const side=2+i,other=level+1;
   if(i%3===0)add(4,'△ ¿Cuántos vértices hay en '+x+' triángulos separados?',3*x,[2*x,4*x],'🔺 Cuenta las esquinas de cada figura.',x+' × 3 = '+x*3);
   else if(i%3===1)add(4,'□ Un cuadrado tiene '+side+' cm de lado. ¿Cuál es su perímetro en cm?',4*side,[side,2*side],'□ Los cuatro lados son iguales.',side+' × 4 = '+4*side+' cm');
   else add(4,'▭ Un rectángulo mide '+side+' cm por '+other+' cm. ¿Cuánto mide su perímetro en cm?',2*(side+other),[side+other,2*side+other],'↔ Dos lados de cada medida.', '2 × ('+side+' + '+other+') = '+2*(side+other)+' cm');
   const factor=[0,100,1000,60][level],units=['',['m','cm'],['kg','g'],['h','min']][level];
   add(5,'Convierte '+x+' '+units[0]+' a '+units[1]+'.',x*factor,[x*10,x*factor+factor],'1 '+units[0]+' → '+factor+' '+units[1],x+' × '+factor+' = '+x*factor+' '+units[1]);
   const plain=word.normalize('NFD').replace(/\p{M}/gu,'');
   const alt=word===plain?word.replace(/[aeiou]/,v=>'áéíóú'['aeiou'.indexOf(v)]):plain;
   add(6,pic+' ¿Qué forma está bien escrita?',word,[alt,word+word.at(-1)],'🔎 Revisa la tilde y las letras finales.');
   add(7,'¿Qué palabra corresponde al dibujo? '+pic+' · Empieza por '+word[0]+' y tiene '+word.length+' letras.',word,[words[(i+7)%50][0],words[(i+12)%50][0]],'Empieza por '+word[0]+'…');
   add(8,'En «'+word+' '+adj+'», ¿qué clase de palabra es «'+(i%2?word:adj)+'»?',i%2?'Sustantivo':'Adjetivo',[i%2?'Adjetivo':'Sustantivo','Verbo'],'🔍 ¿Nombra algo o explica cómo es?');
   const key=i<30?'place':'goal';
   add(9,s.lines.slice(0,2).join(' ')+(i<30?' ¿Dónde ocurre?':' ¿Qué quiere hacer?'),s[key],[scenes[(i+1)%30][key],scenes[(i+2)%30][key]],'👁️ Relee el comienzo.');
   add(10,pic+' Describe «'+word+'» '+['','con dos rasgos.','sin nombrarlo y di para qué sirve o qué hace.','y compáralo con '+words[(i+2)%50][0]+'.'][level],null,[],'👁️ Forma → color → detalles','Respuesta libre. Escuchad si se entiende y se distinguen al menos dos rasgos.');
   const noun=(i>=10&&i<20||i>=30&&i<40?'La ':'El ')+word;
   add(11,'Ordena para empezar por el artículo y terminar con el adjetivo. '+adj+' / '+noun+' / es',noun+' es '+adj+'.',[noun+' '+adj+' es.','Es '+noun.toLowerCase()+' '+adj+'.'],'🧩 ¿Qué es? → es → ¿cómo es?');
  }
  return items;
 }
 window.Pizarra={bank,topics,group,pairs,round,shuffle};
})();
