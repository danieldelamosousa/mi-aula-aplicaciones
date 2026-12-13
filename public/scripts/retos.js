(() => {
  const topics={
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
    if(words[t]){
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
    return {q,correct,hint,audio,visual:visual||q.match(/\d+/g)?.join('   ·   ')||'',options:shuffle([correct,...wrong])};
  }
  window.Retos={topics,make};
})();
