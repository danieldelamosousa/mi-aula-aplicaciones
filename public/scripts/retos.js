(() => {
  const topics={
    mercadito:['Compra','Cambio'],palabras:['Familias de palabras','Prefijos'],
    ortografia:['Tildes','Mayúsculas'],'taller-lengua-u3':['Sinónimos','Diminutivos'],
    calculadora:['Sumando oculto','Factor oculto'],'numero-protagonista':['Decenas','Unidades'],
    'taller-multiplicacion':['Grupos iguales','Tablas'],'penaltis-tablas':['Tablas','Sumas repetidas'],
    'taller-problemas':['Añadir','Quitar'],'clases-palabras':['Sustantivos','Adjetivos'],
    'expresion-oral':['Describir en voz alta','Narrar en voz alta'],
    'calculo-mental':['Suma','Resta'],'operaciones-caja':['Multiplicar','Dividir'],
    dictados:['Palabras con b y v','Palabras con h'],'reloj-medidas':['Horas a minutos','Metros a centímetros'],
    'fracciones-decimales':['Mitad','Cuarta parte'],'geometria-robot':['Perímetro','Pasos del robot'],
    'comprension-lectora':['Idea literal','Vocabulario en contexto'],
    'taller-escritura':['Conectores de orden','Conectores de causa'],
    'graficos-datos':['Leer pictogramas','Sucesos de azar']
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
    const x=table[(index+seed)%table.length], y=1+((Math.floor(index/table.length)+seed)%10);
    let q,answer,hint,visual='',audio='',pool=[];
    const row=arr=>arr[(index+seed)%arr.length];
    const nouns=['gato','barco','caballo','perro','pájaro','tren','dragón','coche','conejo','pez'];
    const adjectives=['negro','rojo','alto','alegre','pequeño','rápido','enorme','nuevo','blanco','azul'];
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
      case 'Idea literal':{
        const items=[
          ['El martes regamos las lechugas del huerto. ¿Qué día regamos?','El martes',['El lunes','El jueves','El sábado']],
          ['En la biblioteca podemos llevar dos libros. ¿Cuántos libros?','Dos',['Uno','Cinco','Diez']],
          ['La ardilla guardó avellanas en tres huecos. ¿Cuántos huecos?','Tres',['Uno','Seis','Nueve']]
        ];
        const [text,ans,wr]=row(items);
        q=text;answer=ans;pool=wr;hint='Vuelve a leer el dato exacto en la frase.';break;
      }
      case 'Vocabulario en contexto':{
        const items=[
          ['Si las familias donaron libros, ¿qué hicieron?','Los regalaron',['Los escondieron','Los rompieron','Los pintaron']],
          ['Una persona previsora es quien…','Se prepara con tiempo',['Llega siempre tarde','Olvida todo','No comparte']],
          ['Las acequias sirven para…','Llevar agua a las huertas',['Guardar lápices','Medir la hora','Contar cuentos']]
        ];
        const [text,ans,wr]=row(items);
        q=text;answer=ans;pool=wr;hint='Piensa en el sentido de la palabra dentro de la frase.';break;
      }
      case 'Conectores de orden':{
        q='_____, lava bien las fresas antes de cortarlas.';
        answer='Primero';pool=['Por último','Sin embargo','Aunque','Porque'];
        hint='Es el primer paso de una secuencia.';break;
      }
      case 'Conectores de causa':{
        q='Nos pusimos el chubasquero _____ empezó a llover.';
        answer='porque';pool=['pero','primero','después','aunque'];
        hint='Responde a la pregunta ¿por qué?.';break;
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
          ['En una bolsa hay 5 azules y 1 roja. Sacar una azul es…','Muy probable',['Imposible','Poco probable','Nunca']]
        ];
        const [text,ans,wr]=row(items);
        q=text;answer=ans;pool=wr;hint='Fíjate en cuántas bolas hay de cada color.';break;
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