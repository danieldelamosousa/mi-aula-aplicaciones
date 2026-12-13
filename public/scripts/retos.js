(() => {
  const materials={
    'regletas':['Trenes de regletas', 'Longitudes equivalentes', 'Regletas repetidas'],
    'abaco':['Representar en el ábaco', 'Sumar en el ábaco', 'Restar en el ábaco'],
    'bloques-base':['Construir con bloques', 'Agrupar bloques', 'Desagrupar bloques'],
    'detectives-error':['Error en la suma', 'Error en la resta', 'Error en el producto', 'Error en la división'],
  };
  const labTopics={
    'matematicas-manipulativas':[...materials.regletas,...materials.abaco,...materials['bloques-base']],
    'detectives-error':materials['detectives-error']
  };
  const topics={...labTopics,
    lectura:(window.Lecturas||[]).map(b=>b.title),
    mercadito:['Compra','Cambio'],palabras:['Familias de palabras','Prefijos','Sinónimos','Diminutivos'],
    ortografia:['Tildes','Mayúsculas'],'taller-lengua-u3':['Sinónimos','Diminutivos'],
    calculadora:['Sumando oculto','Factor oculto'],'numero-protagonista':['Decenas','Unidades'],
    'taller-multiplicacion':['Grupos iguales','Tablas'],'penaltis-tablas':['Tablas','Sumas repetidas','Grupos iguales'],
    'taller-problemas':['Añadir','Quitar'],'clases-palabras':['Sustantivos','Adjetivos','Verbos y conjugación'],
    'expresion-oral':['Describir en voz alta','Narrar en voz alta'],
    'calculo-mental':['Suma','Resta'],'operaciones-caja':['Multiplicar','Dividir'],
    dictados:['Palabras con b y v','Palabras con h'],'reloj-medidas':['Horas a minutos','Metros a centímetros'],
    'fracciones-decimales':['Mitad','Cuarta parte'],'geometria-robot':['Perímetro','Pasos del robot'],
    'taller-escritura':['Conectores de orden','Conectores de causa'],
    'graficos-datos':['Leer pictogramas','Sucesos de azar'],
    'pizarra-aula':['Reto PDI · Mates','Reto PDI · Lengua'],
    'logica-balanzas':['Balanzas visuales','Patrones y reglas']
  };
  const words={
    'Familias de palabras':['pan|panadero','flor|florista','mar|marino','libro|librería','jardín|jardinero','papel|papelería','zapato|zapatero','fruta|frutero','pescado|pescadería','reloj|relojero'],
    'Prefijos':['hacer|deshacer','ordenar|desordenar','atar|desatar','montar|desmontar','pegar|despegar','cubrir|descubrir','conectar|desconectar','enrollar|desenrollar','coser|descoser','cargar|descargar'],
    'Sinónimos':['feliz|alegre','pequeño|diminuto','bonito|hermoso','veloz|rápido','lento|pausado','grande|enorme','sencillo|fácil','oscuro|sombrío','tranquilo|calmado','fuerte|robusto'],
    'Diminutivos':['vaso|vasito','casa|casita','gato|gatito','mesa|mesita','pato|patito','perro|perrito','libro|librito','cuchara|cucharita','mochila|mochilita','camisa|camisita']
  };
  // Una misma situación para la mesa manipulativa, la tarea guiada y el banco.
  function lab(app,topic,l,rnd,valid,avoid) {
    if(app==='matematicas-manipulativas')app=Object.keys(materials).find(k=>materials[k].includes(topic));
    const m=materials[app].indexOf(topic), pick=n=>1+rnd(n);
    const cols=[0,2,2,3,4][l], max=[0,19,99,999,9999][l];
    const value=()=>10**(cols-1)+rnd(max-10**(cols-1)+1);
    const units=['unidades','decenas','centenas','unidades de millar'];
    const digits=n=>Array.from({length:cols},(_,i)=>Math.floor(n/10**i)%10);
    const flat=arr=>arr.map((x,i)=>x+' '+['U','D','C','UM'][i]).reverse().join(' + ');
    if(app==='regletas'){
      const length=pick([0,4,6,8,10][l]),other=pick([0,5,7,9,10][l]);
      const count=2+rnd(l===1?1:l===2?2:3);
      if(m===0)return {answer:length+other,q:'¿Cuánto mide el tren formado por una regleta de '+length+' y otra de '+other+'?',parts:[length,other],hint:'Junta los dos tramos sin dejar huecos y cuenta las unidades.'};
      if(m===1)return {answer:other,q:'Una fila mide '+(length+other)+'. Ya tienes '+length+'. ¿Qué regleta falta para igualarla?',parts:[length],hint:'Cuenta desde el extremo de la primera regleta hasta la meta.'};
      return {answer:length*count,q:'¿Cuánto miden juntas '+count+' regletas de '+length+'?',parts:Array(count).fill(length),hint:'Suma '+length+' un total de '+count+' veces.'};
    }
    if(app==='abaco'){
      if(!m){
        const answer=value();
        return {answer,cols,q:'¿Qué número forman '+flat(digits(answer))+'?',from:0,hint:'Empieza por la columna de mayor valor. Si no hay cuentas, deja un cero.'};
      }
      const place=l===1?0:rnd(cols-1), step=10**place, add=(1+rnd(l===1?5:9))*step;
      const low=(10-pick(add/step))*step+rnd(step);
      const high=rnd(Math.floor((max-add-low)/(10*step))+1)*10*step;
      const base=high+low;
      const from=m===1?base:base+add,answer=m===1?base+add:base;
      return {answer,from,cols,step,q:'En el ábaco hay '+from+'. '+(m===1?'Añade ':'Quita ')+add+'. ¿Qué número queda?',hint:(m===1?'Diez cuentas se cambian por una a la izquierda.':'Si faltan cuentas, cambia una de la izquierda por diez.')+' Usa la columna de '+units[place]+'.'};
    }
    if(app==='bloques-base'){
      const place=rnd(cols-1),size=10**(place+1);
      let answer=m?size+rnd(max-size+1):value();
      if(m&&digits(answer)[place+1]===0)answer+=size;
      const larger=['una decena','una centena','una unidad de millar'][place];
      const start=m?digits(answer):Array(cols).fill(0);
      if(m===1){start[place]+=10;start[place+1]--;}
      return {answer,cols,start,place,q:m===0?'¿Qué número forman estos bloques? '+flat(digits(answer)):m===1?'Agrupa diez '+units[place]+' en '+flat(start)+'. ¿Cuánto vale el conjunto?':'En '+flat(start)+', cambia '+larger+' por diez '+units[place]+'. ¿Cuánto vale ahora el conjunto?',hint:m?'El valor se conserva. Diez piezas pequeñas equivalen a una del orden siguiente.':'Empieza por la pieza más grande y deja para el final las unidades.'};
    }
    return detective(m,l,rnd,valid,avoid);
  }

  // Cada decena de casos tiene cuatro resultados válidos en posiciones variables.
  function validCase(index,seed){
    let x=(seed+Math.imul(Math.floor(index/10)+1,0x9e3779b9))>>>0;
    const random=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296)};
    const masks=['0100101100','1001010010','0101001001','0010100110','1001001010','0100110010','1001100100','0011010010','0100101001','1010010010','0110010100','0010101001'];
    return masks[random(masks.length)][index%10]==='1';
  }
  function detective(m,l,rnd,valid,avoid){
    const sign=['+','−','×','÷'][m];
    const between=(lo,hi)=>lo+rnd(hi-lo+1);
    let left,right,answer;
    if(m<2){
      const limit=[0,19,99,999,9999][l];
      const sum=between([0,8,22,122,1100][l],limit);
      right=between(2,Math.min(sum-2,[0,9,47,399,3999][l]));
      left=m===0?sum-right:sum;
      answer=m===0?sum:sum-right;
    }else{
      right=between(2,[0,4,9,9,12][l]);
      const n=between(2,[0,5,10,35,79][l]);
      left=m===2?n:n*right;
      answer=m===2?left*right:n;
    }
    const candidates=new Map();
    function add(value,kind,reason){
      if(Number.isInteger(value)&&value>=0&&value<=9999&&value!==answer&&!candidates.has(value))
        candidates.set(value,{value,kind,reason});
    }
    if(m===0||m===1){
      for(const size of [10,100,1000]){
        const exchange=m===0?left%size+right%size>=size:left%size<right%size;
        if(!exchange)continue;
        const unit=({10:'una decena',100:'una centena',1000:'un millar'})[size];
        if(!m){
          add(answer-size,'falta-llevada','Falta añadir '+unit+' de la llevada.');
          add(answer+size,'doble-llevada','Se ha contado dos veces la llevada de '+size+'.');
        }else{
          add(answer+size,'prestamo','Se ha pedido prestado y no se ha descontado '+unit+'.');
          add(answer-size,'doble-prestamo','Se ha descontado dos veces el préstamo de '+size+'.');
        }
      }
      add(m?left+right:left-right,'signo',m?'Se ha sumado en vez de restar.':'Se ha restado en vez de sumar.');
      if(right>=10){
        const tens=right-right%10;
        add(m?left-right%10:left+right%10,'solo-unidades','Solo se han usado las unidades de '+right+'.');
        add(m?left-tens:left+tens,'sin-unidades','Se han ignorado las unidades de '+right+'.');
      }
      if(m&&left%10<right%10){
        const diff=Array.from(String(left)).reverse().reduce((s,c,i)=>s+Math.abs(+c-Math.floor(right/10**i)%10)*10**i,0);
        add(diff,'diferencia','En cada columna se ha restado la cifra menor de la mayor.');
      }
    }else if(m===2){
      add(left+right,'signo','Se han sumado los factores.');
      add(answer-left,'grupo-menos','Falta un grupo de '+left+'.');
      add(answer+left,'grupo-mas','Hay un grupo de '+left+' de más.');
      add(answer-right,'tabla-anterior','Se ha multiplicado '+(left-1)+' por '+right+'.');
      if(left>=10){
        add((left%10)*right,'solo-unidades','Solo se han multiplicado las unidades de '+left+'.');
        const carry=Math.floor((left%10)*right/10);
        if(carry)add(answer-carry*10,'falta-llevada','Se ha olvidado la llevada de '+carry+' decenas.');
      }
    }else{
      add(left-right,'una-resta','Solo se ha restado el divisor una vez.');
      add(answer+1,'grupo-mas','Se ha contado un grupo de '+right+' de más.');
      add(answer-1,'grupo-menos','Falta un grupo de '+right+'.');
      if(answer>=10)add(answer%10,'sin-decenas','Se han omitido las decenas del cociente.');
      if(left%2===0&&right!==2)add(left/2,'mitad','Se ha calculado la mitad del dividendo.');
      if(left%(right+1)===0)add(left/(right+1),'otro-divisor','Se ha dividido entre '+(right+1)+' en vez de '+right+'.');
    }
    if(answer>=10&&answer%10&&answer%10!==Math.floor(answer/10)%10){
      add(answer-answer%100+answer%10*10+Math.floor(answer/10)%10,'invertidas','Se han intercambiado las unidades y las decenas.');
    }
    add(answer+1,'unidad-mas','Hay una unidad de más.');
    add(answer-1,'unidad-menos','Falta una unidad.');
    add(answer+2,'dos-mas','El resultado supera al correcto en dos unidades.');
    const choices=[...candidates.values()];
    const eligible=choices.filter(x=>x.kind!=='dos-mas'&&x.kind!==avoid);
    const chosen=eligible[rnd(eligible.length)];
    const bad=valid?answer:chosen.value;
    const reasons=[chosen.reason,...choices.filter(c=>c!==chosen).map(c=>c.reason).slice(0,2)];
    for(let i=2;i>0;i--){const j=rnd(i+1);[reasons[i],reasons[j]]=[reasons[j],reasons[i]];}
    const hint=['Suma por columnas desde la derecha. Comprueba las llevadas.','Suma la diferencia propuesta y el sustraendo. ¿Recuperas el primer número?','Divide el producto propuesto entre '+right+'. ¿Recuperas '+left+'?','Multiplica el cociente por '+right+'. ¿Obtienes '+left+'?'][m];
    const proof=[answer+' − '+right+' = '+left,answer+' + '+right+' = '+left,answer+' ÷ '+right+' = '+left,answer+' × '+right+' = '+left][m];
    const q='Revisa '+left+' '+sign+' '+right+' = '+bad+'. Escribe el resultado correcto, aunque ya esté bien.';
    return {answer,left,right,bad,valid,sign,kind:valid?'correcta':chosen.kind,reason:valid?'La operación está bien.':chosen.reason,reasons,hint,proof,q,alternatives:choices.map(x=>x.value)};
  }
  function make(p,index,seed=1) {
    let n=(seed+index*7919)>>>0;
    const rnd=k=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return Math.floor(n*k/4294967296);};
    const shuffle=arr=>{for(let i=arr.length-1;i>0;i--){const j=rnd(i+1);[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
    const l=Number(p.level)||3, t=p.topic, a=2+rnd([0,5,15,48,198][l]), b=1+rnd(a-1), c=2+rnd(2*l+1);
    const table=p.tables?.length?p.tables:Array.from({length:Math.min(10,l*3)},(_,i)=>i+1);
    const [x,y]=p.product||[table[(index+seed)%table.length],1+((Math.floor(index/table.length)+seed)%10)];
    let q,answer,hint,visual='',audio='',pool=[];
    const row=arr=>arr[(index+seed)%arr.length];
    const nouns=['gato','barco','caballo','perro','pájaro','tren','dragón','coche','conejo','pez'];
    const adjectives=['negro','rojo','alto','alegre','pequeño','rápido','enorme','nuevo','blanco','azul'];
    if(p.app==='lectura'){
      const book=window.Lecturas.find(b=>b.title===t)||window.Lecturas[0];
      const entry=book.questions[index%book.questions.length];
      return {q:entry.q,correct:entry.answer,hint:entry.hint,options:shuffle([entry.answer,...shuffle([...entry.wrong]).slice(0,p.choices-1)])};
    }
    let material;
    if(Object.hasOwn(labTopics,p.app)){
      material=lab(p.app,t,l,rnd,validCase(index,seed),p.avoid);
      ({q,answer,hint}=material);
      if(material.bad!=null){
        pool=material.alternatives;
        q=q.replace('Escribe el resultado','Elige el resultado');
      }
    }else if(words[t]){
      const pairs=words[t].slice(0,4+Math.min(6,l*2)).map(v=>v.split('|'));
      const [word,result]=row(pairs);
      q=({Prefijos:'Añade des- a ',Sinónimos:'Mismo significado que ',Diminutivos:'Haz pequeña la palabra ', 'Familias de palabras':'De la familia de '})[t]+word;
      answer=result;pool=pairs.map(v=>v[1]);hint='Fíjate en el inicio y en el final de cada palabra.';visual=word.toUpperCase();
    } else switch(t){
      case 'Tablas':case 'Grupos iguales':case 'Sumas repetidas':
        q=t==='Tablas'?x+' × '+y:t==='Grupos iguales'?y+' bolsas con '+x+' canicas cada una. ¿Cuántas hay?':Array(y).fill(x).join(' + ');
        answer=x*y;hint='Suma '+x+' un total de '+y+' veces.';visual=Array(y).fill('●'.repeat(x)).join('  ·  ');break;
      case 'Compra':case 'Cambio':
        q=t==='Compra'?'Compras por '+a+' € y por '+b+' €. ¿Cuánto pagas en euros?':'Pagas con '+a+' € algo que cuesta '+b+' €. ¿Cuántos euros te devuelven?';
        answer=t==='Compra'?a+b:a-b;hint=t==='Compra'?'Suma los dos precios.':'Resta el precio al dinero entregado.';break;
      case 'Añadir':case 'Quitar':
        q='Tienes '+a+' cromos. '+(t==='Añadir'?'Ganas ':'Pierdes ')+b+'. ¿Cuántos tienes ahora?';
        answer=t==='Añadir'?a+b:a-b;hint=t==='Añadir'?'Ahora tienes más.':'Ahora tienes menos.';break;
      case 'Decenas':case 'Unidades':{
        const v=10+rnd([0,90,990,9990,999990][l]);
        q='Cifra de las '+t.toLowerCase()+' de '+v;answer=t==='Decenas'?Math.floor(v/10)%10:v%10;
        pool=[0,1,2,3,4,5,6,7,8,9];hint='Desde la derecha, primero unidades y después decenas.';visual=String(v).split('').join('  ');break;
      }
      case 'Sumando oculto':q=a+' + □ = '+(a+b);answer=b;hint='Resta el primer número al total.';break;
      case 'Factor oculto':q=c+' × □ = '+c*b;answer=b;hint='Divide el producto entre '+c+'.';break;
      case 'Multiplicar':q=a+' × '+c;answer=a*c;hint='Descompón '+a+' y multiplica cada parte.';break;
      case 'Dividir':q=a*c+' ÷ '+c;answer=a;hint='Busca un número que multiplicado por '+c+' dé '+a*c+'.';break;
      case 'Suma':q=a+' + '+b;answer=a+b;hint='Añade primero las decenas y luego las unidades.';break;
      case 'Resta':q=a+' − '+b;answer=a-b;hint='Cuenta desde '+b+' hasta '+a+'.';break;
      case 'Horas a minutos':q=c+' horas en minutos';answer=c*60;hint='Una hora son 60 minutos.';break;
      case 'Metros a centímetros':q=a+' metros en centímetros';answer=a*100;hint='En cada metro hay 100 centímetros.';break;
      case 'Mitad':q='La mitad de '+a*2;answer=a;hint='Reparte en dos partes iguales.';break;
      case 'Cuarta parte':q='Un cuarto de '+a*4;answer=a;hint='Reparte en cuatro partes iguales.';break;
      case 'Perímetro':q='Perímetro en cm de un cuadrado de lado '+a+' cm';answer=a*4;hint='Suma sus cuatro lados.';visual='□  '+a+' cm por lado';break;
      case 'Pasos del robot':q='Avanza '+a+' pasos y retrocede '+b+'. ¿A cuántos pasos está del inicio?';answer=a-b;hint='Retroceder deshace pasos.';visual='→ '+a+'     ← '+b;break;
      case 'Adjetivos':case 'Sustantivos':{
        const noun=row(nouns), adj=row(adjectives);
        q='El '+noun+' '+adj+' se mueve. Busca el '+(t==='Adjetivos'?'adjetivo':'sustantivo')+'.';
        answer=t==='Adjetivos'?adj:noun;pool=['El',noun,adj,'se','mueve'];hint=t==='Adjetivos'?'¿Cómo es?':'¿Quién corre?';break;
      }
      case 'Verbos y conjugación':{
        const vPairs=[
          ['cantar','1.ª (-ar)'],['dibujar','1.ª (-ar)'],['saltar','1.ª (-ar)'],
          ['comer','2.ª (-er)'],['beber','2.ª (-er)'],['correr','2.ª (-er)'],
          ['vivir','3.ª (-ir)'],['escribir','3.ª (-ir)'],['subir','3.ª (-ir)']
        ];
        const [inf,grp]=row(vPairs);
        q='¿A qué conjugación pertenece el verbo «'+inf+'»?';
        answer=grp;pool=['1.ª (-ar)','2.ª (-er)','3.ª (-ir)'];
        hint='Fíjate en las dos últimas letras del infinitivo «'+inf+'».';break;
      }
      case 'Reto PDI · Mates':
        q='Reto PDI en gran grupo: '+a+' + '+b;
        answer=a+b;hint='Sumad primero las decenas y luego las unidades.';break;
      case 'Reto PDI · Lengua':{
        const noun=row(nouns), adj=row(adjectives);
        q='Reto PDI: En «El '+noun+' '+adj+'», ¿qué palabra es el adjetivo?';
        answer=adj;pool=['El',noun,adj,'salta'];hint='El adjetivo dice cómo es el sustantivo.';break;
      }
      case 'Balanzas visuales':
        q='En una balanza equilibrada: ★ + '+b+' = '+(a+b)+'. ¿Cuánto vale ★?';
        answer=a;hint='Quita '+b+' de los dos platillos.';break;
      case 'Patrones y reglas':{
        const step=2+(index%5);
        q='Sigue la serie: '+a+', '+(a+step)+', '+(a+step*2)+', ¿?';
        answer=a+step*3;hint='Suma +'+step+' cada vez.';break;
      }
      case 'Mayúsculas':{
        answer=row(['Ana','Luis','Marta','Carlos','Julia','Pedro','Sara','Lucas','Inés','Hugo']);
        q='Nombre de persona bien escrito';pool=[answer.toLowerCase(),...Array.from({length:Math.min(answer.length-1,4)},(_,i)=>answer.toLowerCase().split('').map((ch,j)=>j===i+1?ch.toUpperCase():ch).join(''))];hint='Empieza con mayúscula.';break;
      }
      case 'Tildes':{
        answer=row(['árbol','lápiz','camión','ratón','sofá','pájaro','música','teléfono','sábado','plátano']);
        const plain=answer.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
        q='Elige la palabra bien escrita.';audio=answer;pool=[plain,...[...plain].map((ch,i)=>/[aeiou]/.test(ch)?(plain.slice(0,i+1)+'\u0301'+plain.slice(i+1)).normalize():plain)];
        hint='Escucha dónde suena más fuerte.';break;
      }
      case 'Palabras con b y v':case 'Palabras con h':{
        const h=t.endsWith(' h');
        audio=answer=row(h?['hielo','humo','hormiga','harina','hilo','huerto','hospital','helicóptero','hueso','herradura']:['barco','vaca','beso','vela','bota','vaso','bosque','ventana','bicicleta','verano']);
        q='Escucha y elige la palabra correcta.';
        pool=[h?answer.slice(1):(answer[0]==='b'?'v':'b')+answer.slice(1),answer.slice(0,-1),answer+'s',answer.slice(1,3)+answer[0]+answer.slice(3)];
        hint='Escucha otra vez y revisa la primera letra.';break;
      }
      case 'Describir en voz alta':case 'Narrar en voz alta':{
        const tell=t.startsWith('Narrar');
        q=(tell?'Inventa una historia sobre un ':'Describe en voz alta un ')+row(nouns)+'. ¿Cómo empezarías?';
        answer=tell?'Una mañana…':'Tiene…';pool=tell?['Al final…','Y así terminó.','Fin.','Por último…']:['Hasta mañana.','¿Qué hora es?','Muchas gracias.','Adiós.'];
        hint=tell?'Piensa en el comienzo, el problema y el final.':'Habla de la forma y el color.';break;
      }
      case 'Conectores de orden':{
        const items=[
          ['_____, lava bien las fresas antes de cortarlas.','Primero',['Por último','Sin embargo','Aunque','Porque'],'Es el primer paso de una secuencia.'],
          ['Precalienta el horno; _____, mezcla la harina y los huevos.','después',['porque','pero','aunque','sin embargo'],'Indica el paso que viene a continuación.'],
          ['Primero dibuja el boceto, luego coloréalo y, _____, firma tu lámina.','por último',['al principio','porque','aunque','sin embargo'],'Marca el cierre o paso final.'],
          ['_____, reúne todos los materiales sobre la mesa.','En primer lugar',['Finalmente','Porque','Pero','Aunque'],'Introduce el comienzo de unas instrucciones.'],
          ['Echa la pasta al agua hirviendo y, _____, remueve con cuidado.','a continuación',['porque','aunque','sin embargo','al principio'],'Señala la acción que sigue de inmediato.'],
          ['Primero lee el problema; _____, subraya los datos importantes.','luego',['por último','porque','pero','aunque'],'Indica el segundo paso tras leer.'],
          ['Recoge las fichas, guarda los lápices y, _____, coloca la silla.','finalmente',['primero','porque','aunque','pero'],'Sirve para terminar una serie de pasos.'],
          ['_____, elige el tema de tu cuento y decide los personajes.','Al principio',['Por último','Porque','Sin embargo','Aunque'],'Abre el orden de la redacción.'],
          ['Dobla el papel por la mitad; _____, recorta por la línea de puntos.','en segundo lugar',['finalmente','porque','pero','aunque'],'Ordena el segundo paso de la manualidad.'],
          ['Bate las claras y, _____, incorpora el azúcar poco a poco.','seguidamente',['por último','porque','aunque','sin embargo'],'Indica la acción inmediatamente posterior.']
        ];
        const [text,ans,wr,tip]=row(items.slice(0,4+Math.min(6,l*2)));
        q=text;answer=ans;pool=wr;hint=tip;break;
      }
      case 'Conectores de causa':{
        const items=[
          ['Nos pusimos el chubasquero _____ empezó a llover.','porque',['pero','primero','después','aunque'],'Responde a la pregunta ¿por qué?.'],
          ['No pudimos salir al patio _____ hacía mucho viento.','ya que',['primero','por último','sin embargo','luego'],'Introduce el motivo o causa.'],
          ['Llegó puntual _____ salió de casa con tiempo.','puesto que',['aunque','pero','primero','después'],'Explica la razón de haber llegado puntual.'],
          ['_____ olvidó el paraguas, volvió empapado a casa.','Como',['Pero','Después','Por último','Sin embargo'],'Al inicio de la frase, introduce la causa.'],
          ['El partido se aplazó _____ la tormenta inundó el campo.','debido a que',['aunque','primero','pero','luego'],'Señala el motivo del aplazamiento.'],
          ['Aprobaron el reto _____ repasaron juntos toda la semana.','porque',['sin embargo','finalmente','primero','pero'],'Une el resultado con su causa directa.'],
          ['Llevamos gorra y agua _____ hoy hará mucho calor.','ya que',['pero','luego','por último','aunque'],'Explica por qué llevamos gorra y agua.'],
          ['La planta creció sana _____ la regamos cada martes.','gracias a que',['pero','sin embargo','primero','aunque'],'Introduce una causa positiva.'],
          ['No encendimos la luz _____ entraba mucho sol por la ventana.','pues',['primero','por último','pero','aunque'],'Explica el motivo de no encenderla.'],
          ['Se retrasó el autobús _____ había obras en la avenida.','porque',['aunque','después','primero','sin embargo'],'Responde a ¿por qué se retrasó?.']
        ];
        const [text,ans,wr,tip]=row(items.slice(0,4+Math.min(6,l*2)));
        q=text;answer=ans;pool=wr;hint=tip;break;
      }
      case 'Leer pictogramas':{
        const k=l<=2?2:5, nIcons=1+rnd(5);
        q='Si cada 🍎 vale '+k+' votos y hay '+nIcons+' iconos, ¿cuántos votos son?';
        answer=k*nIcons;hint='Multiplica el número de iconos por '+k+'.';visual='🍎 '.repeat(nIcons).trim();break;
      }
      case 'Sucesos de azar':{
        const items=[
          ['En una bolsa solo hay bolas rojas. Sacar una roja es…','Seguro',['Imposible','Poco probable','Nunca']],
          ['En una bolsa hay 5 azules y 0 verdes. Sacar una verde es…','Imposible',['Seguro','Muy probable','Siempre']],
          ['En una bolsa hay 5 azules y 1 roja. Sacar una azul es…','Muy probable',['Imposible','Poco probable','Nunca']],
          ['En una bolsa hay 9 verdes y 1 amarilla. Sacar una amarilla es…','Poco probable',['Seguro','Muy probable','Imposible']],
          ['Al lanzar un dado normal del 1 al 6, sacar un 8 es…','Imposible',['Seguro','Muy probable','Poco probable']],
          ['Al lanzar un dado normal del 1 al 6, sacar un número menor que 7 es…','Seguro',['Imposible','Poco probable','Nunca']],
          ['En una ruleta con 4 partes rojas y 4 azules, salir rojo o azul es…','Igual de probable',['Seguro','Imposible','Nunca']],
          ['En una caja hay 7 lápices azules y 1 rojo. Sacar un lápiz azul es…','Muy probable',['Imposible','Poco probable','Nunca']],
          ['En una caja hay 8 fichas amarillas y ninguna negra. Sacar una amarilla es…','Seguro',['Imposible','Poco probable','Nunca']],
          ['En un bote hay 10 canicas verdes y 1 blanca. Sacar la blanca es…','Poco probable',['Seguro','Imposible','Muy probable']]
        ];
        const [text,ans,wr]=row(items.slice(0,4+Math.min(6,l*2)));
        q=text;answer=ans;pool=wr;hint='Fíjate en cuántas opciones favorables hay respecto al total.';break;
      }
      default:throw Error('Contenido no disponible');
    }
    if(typeof answer==='number'&&!pool.length){
      const step=Math.max(1,Math.floor(answer/10));
      pool=[-step,step,-2*step,2*step,1,-1,3*step,4*step,5*step].map(d=>answer+d).filter(v=>v>=0);
    }
    const correct=String(answer);
    const wrong=shuffle([...new Set(pool.map(String))].filter(v=>v!==correct)).slice(0,p.choices-1);
    if(material?.valid===false&&!wrong.includes(String(material.bad)))wrong[0]=String(material.bad);
    return {q,correct,hint,audio,...(material?{material}:{}),visual:visual||q.match(/\d+/g)?.join('   ·   ')||'',options:shuffle([correct,...wrong])};
  }
  window.Retos={topics,make,labTopics,materials};
})();
