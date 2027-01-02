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
  // Situaciones comunes a la práctica, el banco de ejercicios y el repaso.
  const lifeTopics={
    misiones:['Excursión','Cumpleaños','Restaurante','Torneo','Mi habitación','Viaje en tren','Receta','Parque de atracciones','Campamento','Compra semanal','Protectora de animales','Fiesta del colegio','Viaje por Aragón','Huerto escolar','Cine'],
    arquitectos:['Copiar una maqueta','Vistas de cubos','Cubos ocultos','Área y perímetro','Diseñar un plano'],
    'banco-aula':['Movimientos bancarios','Objetivo de ahorro','Presupuesto semanal','Comparar ofertas','Descuentos','Compra responsable','Promociones','Precio por unidad'],
    'mi-agenda':['Fechas y calendario','Antes y después','Horario escolar','Plan semanal','Conflictos horarios','Tiempo transcurrido','Cambio de año','Año bisiesto']
  };
  const time=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  function monthPlan(level,seed,round){
    let x=(seed+Math.imul(round+1,87911))>>>0;
    const r=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296)};
    const events=['Reparación de bici','Material de repuesto','Cambio de mochila','Billete extra','Arreglo de gafas','Nueva cerradura'];
    const weeks=['Transporte','Comida','Material escolar','Calzado'].map((need,i)=>({
      need,fixed:10+r(5+level),event:events.splice(r(events.length),1)[0],unexpected:1+r(level+3),
      want:['un cómic','una merienda especial','un juego','una entrada de cine'][i],price:5+r(7)
    }));
    const goal=10+level*3;
    const budget=weeks.reduce((a,w)=>a+w.fixed+w.unexpected,0)+goal+20-level*3;
    return {weeks,goal,budget};
  }
  function schoolDays(from,to,holidays=[]){
    const excluded=new Set(holidays),start=Date.parse(from),end=Date.parse(to);
    if(!Number.isFinite(start)||!Number.isFinite(end)||end<start||end-start>365*86400000)return [];
    const result=[];
    for(let t=start;t<=end;t+=86400000){
      const date=new Date(t),iso=date.toISOString().slice(0,10),weekday=(date.getUTCDay()+6)%7;
      result.push({iso,weekday,lesson:weekday<5&&!excluded.has(iso)});
    }
    return result;
  }
  const months='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
  const weekdays='lunes martes miércoles jueves viernes sábado domingo'.split(' ');
  const dateText=d=>d.getUTCDate()+' de '+months[d.getUTCMonth()]+' de '+d.getUTCFullYear();
  function life(app,topic,l,index,seed,alternative=false){
    // Mix adjacent round numbers before generating related quantities.
    let x=(seed+Math.imul(index+1,7919)+Math.imul(l,31337))>>>0;
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    x^=x>>>16;
    const r=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x*n/4294967296)};
    const m=lifeTopics[app].indexOf(topic),n=2+r(l+1),k=2+r(l*2),p=1+r(l+2);
    const out={app,topic,title:topic,rows:[],steps:[],note:'',icon:m};
    const doc=(title,rows,note='')=>Object.assign(out,{title,rows,note});
    const ask=(q,a,h,unit='',options=null,method='')=>out.steps.push({q,a:String(a),h,unit,options,method});
    const choice=(q,a,h,options)=>ask(q,a,h,'',options);
    const yes=(q,ok,h)=>choice(q,ok?'Sí':'No',h,['Sí','No']);
    const money=v=>v+' €';
    if(app==='misiones'){
      const city=['Zaragoza','Huesca','Teruel','Daroca','Calatayud'][r(5)];
      const total=n*k,extra=p+2;
      if(m===0){
        const ride=l===1?10:20+5*r(5),budget=ride+n*p+(r(2)?extra:-1);
        const km=5*(l+r(5)),minutes=15*l;
        doc('Visita a '+city,[['Viajeros',n],['Autobús · grupo',money(ride)],['Museo · por persona',money(p)],['Presupuesto',money(budget)],['Trayecto de ida',km+' km'],['Salida','9:00'],['Llegada',time(540+minutes)],['Línea',p]],'Todos pagan entrada. El precio del autobús incluye ida y vuelta.');
        ask('¿Cuánto cuestan todas las entradas?',n*p,'Suma una entrada por viajero.','€',null,`${n} × ${p}`);
        ask('¿Cuánto cuesta la excursión completa?',ride+n*p,'Añade el autobús una sola vez.','€',null,`${ride} + ${n} × ${p}`);
        yes('¿Alcanza el presupuesto?',budget>=ride+n*p,'Compara el coste total y el dinero disponible.');
        if(l>=2)ask('¿Cuántos kilómetros recorréis entre ida y vuelta?',km*2,'Cuenta dos trayectos iguales.','km',null,`${km} × 2`);
        if(l>=3)ask('¿Cuánto dura la ida?',minutes,'Desde las nueve hasta la llegada.','min');
      }else if(m===1){
        const boxes=n+r(l+1);
        doc('Invitación al cumpleaños',[['Personas en la fiesta',total],['Raciones por tarta',k],['Tartas disponibles',boxes],['Precio por tarta',money(extra)],['Hora','17:00']],'Cada persona recibirá una ración.');
        ask('¿Cuántas tartas completas necesitas?',n,'Reparte las personas en grupos del tamaño de una tarta.','tartas',null,`${total} ÷ ${k}`);
        ask('¿Cuánto cuestan solo las tartas necesarias?',n*extra,'Usa el número de tartas que necesitas.','€',null,`${n} × ${extra}`);
        ask('Si cortas todas las tartas, ¿cuántas raciones hay?',boxes*k,'Multiplica las tartas por sus raciones.','raciones',null,`${boxes} × ${k}`);
        ask('Si cortas todas las disponibles y repartes una ración por persona, ¿cuántas sobran?',(boxes-n)*k,'Quita una por persona.','raciones',null,`(${boxes} − ${n}) × ${k}`);
      }else if(m===2){
        const fruit=l>1&&r(2),each=k+(fruit?p:1),bill=n*each,paid=Math.ceil(bill/10)*10;
        doc('Carta · La Plaza',[['Bocadillo',money(k)],['Agua','1 €'],['Fruta',money(p)],['Comensales',n],['Pago',money(paid)]],fruit?'Cada persona pide un bocadillo y una fruta.':'Cada persona pide un bocadillo y un agua.');
        ask('¿Cuánto paga cada persona?',each,'Suma solo los dos productos del pedido.','€',null,`${k} + ${fruit?p:1}`);
        ask('¿Cuánto cuesta todo el pedido?',bill,'Repite el precio individual por cada comensal.','€',null,`${n} × ${each}`);
        ask('¿Cuánto cambio recibís?',paid-bill,'Resta el precio total al dinero entregado.','€',null,`${paid} − ${bill}`);
      }else if(m===3){
        const games=n-1,mins=5*(1+r(l)),wins=1+r(games);
        const points=2*wins+games,other=r(2)&&wins<games?games*3:games;
        doc('Liga del recreo',[['Participantes',total],['Jugadores por equipo',k],['Partidos por equipo',games],['Duración',mins+' min'],['Victorias del Azul',wins],['Puntos del Verde en otra sede',other],['Inicio','10:00']],'Cada equipo juega una vez contra cada rival de su sede. El Azul empata los partidos que no gana. Victoria 3 puntos, empate 1 punto.');
        ask('¿Cuántos equipos podéis formar?',n,'Divide los participantes entre los jugadores de un equipo.','equipos',null,`${total} ÷ ${k}`);
        ask('¿Cuántos minutos juega cada equipo?',games*mins,'Suma el tiempo de todos sus partidos.','min',null,`${games} × ${mins}`);
        ask('¿Cuántos puntos suma el Azul?',points,'Suma tres por victoria y uno por empate.','puntos',null,`${wins} × 3 + (${games} − ${wins})`);
        choice('¿Qué equipo va por delante en la clasificación?',points>other?'Azul':'Verde','Compara los puntos de los dos equipos.',['Azul','Verde']);
        if(l>=3)choice('¿A qué hora termina el primer partido?',time(600+mins),'Añade la duración de un partido al inicio.',[time(600+mins),time(600+mins+5),time(600+mins+10)]);
      }else if(m===4){
        const price=l<3?1:2+r(4);
        doc('Plano · Dormitorio',[['Largo',k+' m'],['Ancho',n+' m'],['Suelo por m²',money(price)],['Altura','3 m']],'El suelo es rectangular. Una alfombra no cambia la cantidad de suelo necesaria.');
        ask('¿Cuántos metros mide el contorno del suelo?',2*(n+k),'Cuenta dos lados largos y dos cortos.','m',null,`2 × (${n} + ${k})`);
        ask('¿Cuántos metros cuadrados de suelo necesitas?',total,'Multiplica el largo por el ancho.','m²',null,`${n} × ${k}`);
        ask('¿Cuánto cuesta cubrir todo el suelo?',total*price,'Multiplica la superficie por el precio de cada metro cuadrado.','€',null,`${total} × ${price}`);
      }else if(m===5){
        const start=480+15*r(8),dur=15*(1+r(2*l)),wait=5*(1+r(4));
        doc('Billete · Destino '+city,[['En la estación',time(start-wait)],['Salida',time(start)],['Llegada',time(start+dur)],['Billetes',n],['Precio individual',money(p)]],'Vía '+k+' · Servicio escolar');
        ask('¿Cuántos minutos esperáis en la estación?',wait,'Cuenta desde que llegas a la estación hasta la salida.','min',null,`${time(start-wait)} → ${time(start)}`);
        ask('¿Cuántos minutos dura el viaje?',dur,'Cuenta desde la salida hasta la llegada.','min',null,`${time(start)} → ${time(start+dur)}`);
        ask('¿Cuánto cuestan los billetes del grupo?',n*p,'Multiplica el número de billetes por el precio.','€',null,`${n} × ${p}`);
      }else if(m===6){
        const factor=l===1?2:n,juice=50*(1+r(l));
        doc('Receta · Batido',[['Raciones por jarra',k],['Plátanos por jarra',p],['Leche por jarra',juice+' ml'],['Raciones necesarias',factor*k]],'Tiempo de preparación · 8 minutos');
        ask('¿Cuántas jarras completas debes hacer?',factor,'Divide las raciones necesarias entre las de una jarra.','jarras',null,`${factor*k} ÷ ${k}`);
        ask('¿Cuántos plátanos necesitas?',p*factor,'Usa la cantidad de una jarra tantas veces como jarras prepares.','plátanos',null,`${p} × ${factor}`);
        ask('¿Cuánta leche necesitas en total?',juice*factor,'Suma los mililitros de todas las jarras.','ml',null,`${juice} × ${factor}`);
        if(l>=2)ask('Para media jarra, ¿cuánta leche necesitas?',juice/2,'Divide la leche de una sola jarra en dos partes iguales.','ml',null,`${juice} ÷ 2`);
      }else{
        const pick=alternative?1:0;
        const choose=(a,b)=>{out.routes=[a,b];return out.routes[pick]};
        const needed=(what,options)=>choice('¿Qué dato falta para '+what+'?',options[0],'Piensa en la magnitud que necesitas calcular.',options);
        if(m===7){
          const route=choose('Pase de mañana · 6 €','Pase de día · 10 €'),cost=pick?10:6;
          const cash=n*8+p, height=100+5*r(9),min=pick?130:115;
          doc('Parque del río · Taquilla',[['Pase elegido',route],['Visitantes',n],['Presupuesto',money(cash)],['Horario',pick?'10:00 – 18:00':'10:00 – 13:00'],['Altura mínima',min+' cm'],['Altura de Dani',height+' cm'],['Puerta',k]],'La altura mínima permite subir a la atracción.');
          ask('¿Cuánto cuestan todos los pases?',n*cost,'Multiplica visitantes por precio del pase.','€',null,`${n} × ${cost}`);
          yes('¿Hay presupuesto suficiente?',n*cost<=cash,'Compara el coste con el dinero disponible.');
          ask('¿Cuántas horas dura el pase?',pick?8:3,'Cuenta las horas desde la apertura.','horas');
          yes('¿Puede subir Dani?',height>=min,'También se permite subir si mide justo el mínimo.');
        }else if(m===8){
          const beds=pick?4:2,route=choose('Tiendas de 2','Cabañas de 4'),kids=2*n+p,nights=1+r(l+1);
          doc('Campamento · Reserva',[['Alojamiento',route],['Participantes',kids],['Noches',nights],['Comidas al día',3],['Hora de llegada','18:00']],'Todos duermen en el recinto. Puedes dejar camas vacías.');
          ask('¿Cuántos alojamientos hacen falta como mínimo?',Math.ceil(kids/beds),'Si alguien queda fuera, necesitas otro alojamiento.','alojamientos');
          ask('¿Cuántas plazas quedarán libres?',Math.ceil(kids/beds)*beds-kids,'Resta participantes a las plazas contratadas.','plazas');
          ask('¿Cuántas cenas se sirven en total si se cena cada noche?',kids*nights,'Una cena por persona y noche.','cenas',null,`${kids} × ${nights}`);
          needed('calcular el coste del alojamiento',['Precio por alojamiento y noche','Edad del grupo','Número de monitores de guardia']);
        }else if(m===9){
          const route=choose('Tienda del barrio','Cooperativa'),units=2*n,price=pick?2*k-1:2*k,delivery=pick?3:0,cost=n*price+delivery,cash=2*n*k+2;
          doc('Lista · Compra semanal',[['Comercio',route],['Leche necesaria',units+' L'],['Pack de 2 L',money(price)],['Envío único',money(delivery)],['Presupuesto',money(cash)],['Pan',money(p)]],'Solo compras leche. Cada pack contiene dos botellas de un litro.');
          ask('¿Cuántos packs necesitas?',n,'Agrupa los litros de dos en dos.','packs');
          ask('¿Cuánto pagas con el envío?',cost,'Multiplica los packs por su precio y suma el envío una sola vez.','€',null,`${n} × ${price} + ${delivery}`);
          yes('¿Puedes hacer la compra?',cost<=cash,'Compara la compra con tu dinero.');
          ask('¿Qué dato no usas para calcular el total?', 'Precio del pan','Revisa qué productos necesitas.','',['Precio del pan','Envío','Precio del pack']);
        }else if(m===10){
          const route=choose('Turno de gatos','Turno de perros'),animals=n*2,portion=pick?300:150,days=1+r(l+1);
          doc('Protectora · Cuidados',[['Grupo',route],['Animales',animals],['Ración diaria',portion+' g por animal'],['Días',days],['Agua diaria','1 L por pareja'],['Zona',p]],'Todos los animales del grupo reciben la misma cantidad.');
          ask('¿Cuánto alimento hace falta para un día?',animals*portion,'Una ración para cada animal.','g',null,`${animals} × ${portion}`);
          ask('¿Cuánto alimento hace falta para todo el turno?',animals*portion*days,'Repite la cantidad diaria.','g',null,`${animals} × ${portion} × ${days}`);
          ask('¿Cuántos litros de agua necesitas en todo el turno?',n*days,'Cuenta las parejas y multiplica por los días.','L',null,`${n} × ${days}`);
        }else if(m===11){
          const route=choose('Puesto de fruta','Taller de pulseras'),price=pick?3:2,cost=(pick?3:1)*n,units=n+k;
          doc('Fiesta escolar · Caja',[['Actividad',route],['Ventas',units],['Precio por venta',money(price)],['Gasto total',money(cost)],['Hora de cierre','17:00']],'Destinamos toda la ganancia a la biblioteca.');
          ask('¿Cuánto dinero entra en caja?',units*price,'Multiplica ventas por precio.','€',null,`${units} × ${price}`);
          ask('¿Cuánto queda para la biblioteca?',units*price-cost,'Descuenta los gastos.','€',null,`${units} × ${price} − ${cost}`);
          ask('¿Cuántos libros de 3 € se pueden comprar como máximo?',Math.floor((units*price-cost)/3),'Solo puedes comprar libros completos.','libros');
        }else if(m===12){
          const route=choose('Por Huesca','Por Daroca'),via=pick?'Daroca':'Huesca',end=pick?'Teruel':'Jaca';
          const a=(pick?80:70)+r(3)*5,b=(pick?95:70)+r(4)*5,duration=15*(6+r(4));
          doc('Ruta escolar · Aragón',[['Itinerario',route],['Zaragoza → '+via,a+' km'],[via+' → '+end,b+' km'],['Salida','8:30'],['Llegada',time(510+duration)],['Autobús',n]],'Distancias y horarios simulados. Regresamos por el mismo camino.');
          out.map=['Zaragoza',via,end];
          ask('¿Cuántos kilómetros hay hasta '+end+'?',a+b,'Suma los dos tramos.','km');
          ask('¿Cuántos kilómetros se recorren en total con la vuelta?',2*(a+b),'Duplica la distancia de ida.','km',null,`2 × (${a} + ${b})`);
          ask('¿Cuántos minutos dura la ida?',duration,'Cuenta desde las 8:30, pasando por las 9:00.','min',null,`${time(510)} → ${time(510+duration)}`);
        }else if(m===13){
          const route=choose('Tomates · 2 por m²','Lechugas · 4 por m²'),density=pick?4:2;
          doc('Huerto · Parcela rectangular',[['Cultivo',route],['Largo',k+' m'],['Ancho',n+' m'],['Puerta','1 m'],['Riego','8:00']],'La valla rodea toda la parcela menos la puerta. Se cultiva toda la superficie.');
          ask('¿Cuál es la superficie?',n*k,'Multiplica el ancho por el largo.','m²',null,`${n} × ${k}`);
          ask('¿Cuántas plantas caben?',n*k*density,'Cuenta las plantas de cada metro cuadrado.','plantas',null,`${n} × ${k} × ${density}`);
          ask('¿Cuántos metros de valla necesitas?',2*(k+n)-1,'Calcula el perímetro y descuenta la puerta.','m',null,`2 × (${k} + ${n}) − 1`);
        }else{
          const route=choose('Sesión de tarde','Sesión de noche'),rows=n+2,seats=k+3,occupied=rows*seats-p,price=pick?5:3;
          doc('Cine · ' + route,[['Filas',rows],['Butacas por fila',seats],['Vendidas',occupied],['Precio',money(price)],['Inicio',pick?'19:00':'16:00'],['Sala',p]],'Todas las entradas cuestan lo mismo.');
          ask('¿Cuál es el aforo?',rows*seats,'Multiplica filas por butacas.','personas',null,`${rows} × ${seats}`);
          ask('¿Cuántas butacas quedan libres?',p,'Resta las entradas vendidas al aforo.','butacas');
          ask('¿Cuánto se ha recaudado?',occupied*price,'Solo cuentan las entradas vendidas.','€',null,`${occupied} × ${price}`);
          needed('calcular la hora de salida',['Duración de la sesión','Número de fila','Precio de las palomitas']);
        }
      }
    }else if(app==='banco-aula'){
      const base=5*n,inc=k+2,spend=p+1,net=base+inc-spend;
      if(m===0){
        doc('Extracto de la semana',[['Saldo inicial',money(base)],['Lunes · ingreso','+ '+money(inc)],['Martes · material','− '+money(spend)],['Jueves · ingreso','+ '+money(n)]],'Cuenta de práctica · Importes ficticios');
        ask('¿Qué saldo hay al terminar el lunes?',base+inc,'Añade el ingreso al saldo inicial.','€',null,`${base} + ${inc}`);
        ask('¿Qué saldo queda el martes?',net,'Descuenta el gasto del martes.','€',null,`(${base} + ${inc}) − ${spend}`);
        ask('¿Cuál es el saldo final?',net+n,'Añade el último ingreso.','€',null,`${net} + ${n}`);
      }else if(m===1){
        const goal=base+k*n;
        doc('Mi hucha · Bicicleta',[['Tengo',money(base)],['Mi objetivo',money(goal)],['Ahorro semanal',money(k)]],'Cada semana guardo la misma cantidad.');
        ask('¿Cuánto falta para llegar a la meta?',goal-base,'Resta lo que tienes al objetivo.','€',null,`${goal} − ${base}`);
        ask('¿Cuántas semanas necesitas?',n,'Cuenta los ingresos iguales hasta llegar al objetivo.','semanas',null,`(${goal} − ${base}) ÷ ${k}`);
      }else if(m===2||m===5){
        const cost=net+r(5)-2;
        doc(m===2?'Plan de gastos':'Necesito o quiero',[['Dinero disponible',money(base+inc)],['Transporte necesario',money(spend)],['Reserva obligatoria',money(n)],['Juego opcional',money(cost-n)]],'Primero paga el transporte y aparta la reserva.');
        ask('¿Cuánto puedes gastar después de cubrir lo necesario y reservar?',net-n,'Descuenta el transporte y el ahorro.','€',null,`(${base} + ${inc}) − ${spend} − ${n}`);
        yes('¿Puedes comprar el juego manteniendo la reserva?',cost<=net,'Compara el precio con el dinero que puedes gastar.');
        if(m===5){
          ask(cost>net?'¿Cuánto te falta para comprar el juego?':'Si compras el juego, ¿cuánto queda fuera de la reserva?',Math.abs(cost-net),'Calcula la diferencia entre el precio y el dinero libre.','€');
          choice('¿Qué gasto podrías aplazar sin renunciar a lo necesario?','Juego','Distingue lo obligatorio de lo opcional.',['Transporte','Juego','Reserva']);
        }
      }else if(m===3){
        const a=n*k,b=a+r(2*l+1)-l;
        doc('Ofertas · Cuadernos',[['Cantidad necesaria',n],['Tienda A · unidad',money(k)],['Tienda B · lote de '+n,money(b)]],'Los cuadernos son iguales y no hay gastos de envío.');
        ask('¿Cuánto cuestan todos en la tienda A?',a,'Calcula el coste de todas las unidades.','€',null,`${n} × ${k}`);
        choice('¿Qué oferta es más barata?',a===b?'Cuestan igual':a<b?'Tienda A':'Tienda B','Compara el precio total para la misma cantidad.',['Tienda A','Tienda B','Cuestan igual']);
        if(l>=3)ask('¿Cuánto ahorras al elegir la oferta más barata?',Math.abs(a-b),'Resta los dos precios. Si coinciden, escribe cero.','€');
      }else if(m===6){
        const offer=(index+seed)%3,qty=n+1,price=2*p,group=offer===1?3:2;
        const saving=Math.floor(qty/group)*(offer===2?price/2:price);
        doc('Promoción · Cuadernos',[['Oferta',['2 × 1','3 × 2','Segunda unidad al 50 %'][offer]],['Unidades',qty],['Precio por unidad',money(price)]],'Aplica la oferta a cada grupo completo. Las unidades sueltas se pagan enteras.');
        ask('¿Cuánto costaría la compra sin promoción?',qty*price,'Multiplica cantidad y precio.','€',null,`${qty} × ${price}`);
        ask('¿Qué cantidad ahorras en total?',saving,'Por cada grupo de '+group+' ahorras '+money(offer===2?price/2:price)+'.','€');
        ask('¿Cuánto pagas finalmente?',qty*price-saving,'Descuenta el ahorro del precio inicial.','€',null,`${qty} × ${price} − ${saving}`);
      }else if(m===7){
        const a=p+1,b=a+r(3)-1;
        doc('Compara dos paquetes',[['Paquete A',n+' unidades por '+money(n*a)],['Paquete B',(n+1)+' unidades por '+money((n+1)*b)]],'Los productos son idénticos.');
        ask('¿Cuánto vale una unidad del paquete A?',a,'Divide el precio entre las unidades de A.','€',null,`${n*a} ÷ ${n}`);
        ask('¿Y una unidad del paquete B?',b,'Usa el precio y la cantidad del paquete B.','€',null,`${(n+1)*b} ÷ ${n+1}`);
        choice('¿Qué paquete tiene mejor precio por unidad?',a===b?'Iguales':a<b?'A':'B','Compara los precios individuales.',['A','B','Iguales']);
      }else{
        const price=10*(2+r(2*l)),rate=l===4?[10,20,30,50][r(4)]:l===3?50:0,discount=rate?price*rate/100:p;
        const available=price-discount+r(2*n+1)-n;
        doc('Rebajas · Mochila',[['Precio anterior',money(price)],['Descuento',rate?rate+' %':money(p)],['Presupuesto',money(available)]],'El descuento se aplica una sola vez.');
        if(rate)ask('¿Cuánto ahorras?',discount,'El 10 % es la décima parte y el 50 % es la mitad.','€');
        ask('¿Qué precio pagas al final?',price-discount,'Resta el descuento al precio anterior.','€',null,`${price} − ${discount}`);
        yes('¿Te alcanza el presupuesto?',available>=price-discount,'Compara el precio final con el presupuesto.');
      }
    }else if(app==='mi-agenda'){
      const year=2026+r(5),month=r(12),day=1+r(26);
      const ref=new Date(Date.UTC(year,month,day)),delta=(r(2)?-1:1)*(l===1?1:l===2?7:2+r(8*l));
      const target=new Date(+ref+delta*86400000);
      const start=540+30*r(5),duration=15*(1+r(l*2)),end=start+duration;
      out.calendar={year,month,day};
      if(m===0){
        doc('El calendario',[['Fecha',dateText(ref)]]);
        choice('¿Qué día de la semana es?',weekdays[(ref.getUTCDay()+6)%7],'Busca la fecha y mira el encabezado de su columna.',weekdays);
        if(l>=2)ask('¿Cuántos días suman '+n+' semanas completas?',7*n,'Cada semana tiene siete días.','días');
        if(l>=3)ask('¿Cuántos meses hay en '+k+' años completos?',12*k,'Cada año tiene doce meses.','meses');
        ask('¿Cuántos días tiene este mes?',new Date(Date.UTC(year,month+1,0)).getUTCDate(),'Mira la última fecha de este mes.','días');
      }else if(m===1){
        doc('La próxima cita',[['Fecha de referencia',dateText(ref)],['Desplazamiento',Math.abs(delta)+' '+(Math.abs(delta)===1?'día':'días')+(delta>0?' después':' antes')]]);
        choice('¿Qué fecha buscas?',dateText(target),'El día inicial no se cuenta. Puedes cambiar de mes.',[delta,-delta,delta+1,delta-1].map(d=>dateText(new Date(+ref+d*86400000))));
      }else if(m===2||m===5){
        const pause=5*p,secondClass=15*(1+r(l+1));
        doc(m===2?'Horario de clase':'Tiempo de estudio',[['Matemáticas',time(start)+' – '+time(end)],['Descanso',pause+' min'],['Lengua',time(end+pause)+' – '+time(end+pause+secondClass)]]);
        ask('¿Cuántos minutos dura Matemáticas?',duration,'Cuenta de cuarto en cuarto de hora.','min',null,`${time(start)} → ${time(end)}`);
        ask('¿Cuántos minutos ocupan las dos clases sin el descanso?',duration+secondClass,'Calcula cada duración y suma solo las clases.','min',null,`${duration} + ${secondClass}`);
        if(m===5)ask('¿Cuánto tiempo pasa desde el inicio hasta el final, con el descanso?',duration+pause+secondClass,'Añade la pausa a las dos clases.','min',null,`${duration} + ${pause} + ${secondClass}`);
      }else if(m===3){
        const slots=['Lectura','Robótica','Natación','Teatro','Música'],free=r(5);
        for(let j=slots.length-1;j>0;j--){
          const other=r(j+1);
          [slots[j],slots[other]]=[slots[other],slots[j]];
        }
        const busy=(free+1+r(4))%5;
        doc('Semana de actividades',slots.map((s,i)=>[weekdays[i],i===free?'Libre':s]),'Cada actividad ocupa la tarde completa.');
        choice('¿Qué tarde puedes reservar para la biblioteca?',weekdays[free],'Busca un día sin actividad.',weekdays.slice(0,5));
        choice('¿Qué actividad hay el '+weekdays[busy]+'?',slots[busy],'Busca la fila de ese día.',slots);
        if(l>=3)choice('Si pasas '+slots[busy]+' a la tarde libre, ¿qué día queda libre ahora?',weekdays[busy],'Busca qué día deja de tener esa actividad.',weekdays.slice(0,5));
      }else if(m>=6){
        const y=m===7?(r(2)?2028:2027):year,mo=m===7?1:11;
        const day=m===7?27:29,offset=3+r(2*l);
        const initial=new Date(Date.UTC(y,mo,day));
        out.calendar={year:y,month:mo,day};
        doc(m===7?'Febrero y marzo':'De diciembre a enero',[['Inicio',dateText(initial)],['Plazo',offset+' días después']]);
        if(m===7)yes('¿Es bisiesto este año?',new Date(Date.UTC(y,2,0)).getUTCDate()===29,'Comprueba el último día de febrero.');
        choice('¿Qué fecha será al terminar el plazo?',dateText(new Date(+initial+offset*86400000)),'Empieza por el día siguiente y continúa en el mes nuevo.',[0,-1,1,2].map(d=>dateText(new Date(+initial+(offset+d)*86400000))));
      }else{
        const gap=5*r(l*2+1);
        const second=end+(r(2)?-Math.min(duration,5*(1+r(l*2))):gap);
        const overlap=Math.max(0,Math.min(end,second+45)-Math.max(start,second));
        doc('Dos planes para hoy',[['Entrenamiento',time(start)+' – '+time(end)],['Taller',time(second)+' – '+time(second+45)]],'Ambos planes son el mismo día.');
        yes('¿Coinciden en algún momento?',overlap>0,'Si uno termina justo cuando empieza el otro, no coinciden.');
        ask('¿Cuántos minutos se solapan?',overlap,'Cuenta desde el último inicio hasta el primer final. Si no coinciden, escribe cero.','min');
        if(l>=2)ask('¿Cuántos minutos libres hay entre los planes?',Math.max(0,second-end),'Si se solapan o se tocan, no hay tiempo libre.','min');
      }
    }else{
      const size=l<=2?3:4, grid=Array(size*size).fill(0);
      for(let j=0;j<l+2;j++)grid[r(grid.length)]=1+r(l);
      grid[r(grid.length)]=l+1;
      const used=grid.filter(Boolean).length,total=grid.reduce((a,b)=>a+b,0);
      const w=2+r(l+1),h=2+r(l+1);
      out.grid=grid;out.size=size;out.w=w;out.h=h;
      const front=Array.from({length:size},(_,i)=>Math.max(...grid.filter((_,j)=>j%size===i)));
      out.front=front;
      if(m<3){
        doc('Plano de alturas',Array.from({length:size},(_,i)=>['Fila '+(i+1),grid.slice(i*size,i*size+size).join(' · ')]),'Cada número indica los cubos de una torre. La fila 1 es la del fondo.');
        if(!m)ask('¿Cuántos cubos tiene la maqueta?',total,'Suma las alturas de todas las torres.','cubos',null,grid.filter(Boolean).join(' + '));
        if(m===1){
          ask('¿Cuántos cuadrados ves en la silueta frontal?',front.reduce((a,b)=>a+b,0),'Mira de frente y suma la mayor altura de cada columna.','cuadrados');
          ask('¿Cuántos cuadrados ves desde arriba?',used,'Cada torre ocupa una casilla.','cuadrados');
          ask('¿Cuántos cuadrados ves de lado?',Array.from({length:size},(_,i)=>Math.max(...grid.slice(i*size,i*size+size))).reduce((a,b)=>a+b,0),'Suma la torre más alta de cada fila.','cuadrados');
        }
        if(m===2)ask('Desde arriba, ¿cuántos cubos quedan ocultos bajo otros?',total-used,'Resta al total las caras superiores visibles.','cubos',null,`${total} − ${used}`);
      }else{
        doc('Parcela rectangular',[['Largo',w+' m'],['Ancho',h+' m']],'Cada casilla mide un metro de lado.');
        ask('¿Qué perímetro tiene la parcela?',2*(w+h),'Suma los cuatro lados.','m',null,`2 × (${w} + ${h})`);
        ask('¿Cuál es su superficie?',w*h,'Multiplica el largo por el ancho.','m²',null,`${w} × ${h}`);
      }
    }
    return out;
  }
  const reasoning=['Falta un dato','Inventa la pregunta','Problema inverso','Dos estrategias','Interpreta el resto'];
  const measures=['La báscula','Trasvases','Cinta métrica','Estima y comprueba','Construye la medida','¿Es razonable?'];
  const wordModes=['Orden alfabético','Palabras guía','Busca la entrada','Forma de diccionario','Significado en contexto','Abreviaturas'];
  // Lema, categoría, definición, forma en el texto, contexto y segunda acepción opcional.
  const lexicon=`
abrir|v.|separar una puerta de su marco para entrar|abrieron|Ana y Teo abrieron la puerta.
abeja|s. f.|insecto que produce miel|abejas|Las abejas visitan las flores.
alto|adj.|de gran altura|altas|Las torres altas se ven desde lejos.
arco|s. m.|estructura curva que sostiene una construcción|arcos|Los arcos del puente son de piedra.|instrumento para lanzar flechas
arena|s. f.|conjunto de granos pequeños de roca|arenas|Las arenas de la playa son finas.
banco|s. m.|asiento para varias personas|bancos|Descansamos en los bancos del parque.|entidad que guarda dinero
banda|s. f.|grupo de músicos|bandas|Dos bandas tocaron en la plaza.|tira de tela
barco|s. m.|vehículo que navega por el agua|barcos|Los barcos vuelven al puerto.
beber|v.|tomar un líquido|bebimos|Bebimos agua después de correr.
bonito|adj.|que resulta agradable a la vista|bonitas|Compré dos postales bonitas.
botar|v.|dar saltos al chocar contra el suelo|botaba|La pelota botaba muy alto.|echar un barco al agua
brillante|adj.|que emite o refleja mucha luz|brillantes|Las estrellas brillantes iluminan el cielo.
cabo|s. m.|parte de tierra que entra en el mar|cabos|Localicé dos cabos en el mapa de la costa.|extremo de una cuerda
cantar|v.|producir sonidos musicales con la voz|cantaron|Cantaron una canción en el recreo.
carta|s. f.|mensaje escrito para otra persona|cartas|Eché las cartas al buzón.|lista de platos de un restaurante
cerca|adv.|a poca distancia|cerca|Mi casa está cerca.
claro|adj.|que tiene mucha luz|claras|Estas habitaciones son claras y soleadas.|fácil de comprender
cola|s. f.|fila de personas que esperan|colas|Había largas colas para entrar al museo.|parte trasera del cuerpo de un animal
copa|s. f.|parte superior de un árbol con ramas y hojas|copas|Los pájaros anidan en las copas de los árboles.|recipiente con pie para beber
correr|v.|avanzar muy deprisa con los pies|corriendo|Llegaron corriendo al patio.
cuarto|s. m.|habitación de una casa|cuartos|Los cuartos tienen ventanas.|cada parte de algo dividido en cuatro partes iguales
dormir|v.|descansar en estado de sueño|durmieron|Durmieron ocho horas.
dulce|adj.|con sabor parecido al azúcar|dulces|Las peras están dulces.
escribir|v.|representar palabras con letras|escribió|Mara escribió su nombre.
estrella|s. f.|astro que brilla con luz propia|estrellas|Vimos las estrellas desde el monte.|persona famosa que destaca en un espectáculo
falda|s. f.|prenda que cubre desde la cintura hacia abajo|faldas|Las faldas del uniforme son verdes.|parte baja de una montaña
fila|s. f.|serie de elementos colocados en línea|filas|Las sillas forman tres filas.
frío|adj.|que tiene una temperatura baja|frías|Las bebidas están frías.
gato|s. m.|felino doméstico|gatos|Los gatos maúllan en el tejado.|aparato para levantar un coche
grande|adj.|de tamaño considerable|grandes|Vimos dos grandes elefantes.
hoja|s. f.|parte plana y normalmente verde de una planta|hojas|Las hojas del roble cayeron en otoño.|lámina de papel
jugar|v.|realizar una actividad para divertirse|jugué|Ayer jugué al escondite.
largo|adj.|de gran longitud|largas|Las cuerdas largas llegan al suelo.
leer|v.|comprender un texto escrito|leyeron|Leyeron tres poemas.
lima|s. f.|fruta ácida de color verde|limas|Exprimí las limas para el zumo.|herramienta para alisar superficies
llave|s. f.|objeto que permite abrir una cerradura|llaves|Usé las llaves para entrar en casa.|herramienta para apretar tuercas
mañana|adv.|el día siguiente a hoy|mañana|Mañana iremos al cine.|parte del día anterior al mediodía
mono|s. m.|animal primate que suele trepar a los árboles|monos|Los monos saltaban de rama en rama.|traje de una sola pieza
nadar|v.|desplazarse en el agua moviendo el cuerpo|nadamos|Nadamos en la piscina.
nube|s. f.|conjunto de gotas o cristales de hielo en el aire|nubes|Las nubes tapan el sol.
ñandú|s. m.|ave sudamericana que corre y no vuela|ñandúes|Los ñandúes tienen patas largas.
ojo|s. m.|órgano de la vista|ojos|Cerré los ojos al dormir.|agujero por donde se enhebra la aguja
pico|s. m.|parte dura de la boca de un ave|picos|Los tucanes tienen picos de colores.|cima puntiaguda de una montaña
planta|s. f.|ser vivo vegetal|plantas|Regué las plantas del jardín.|piso de un edificio
pluma|s. f.|pieza que cubre el cuerpo de las aves|plumas|El loro tiene plumas verdes.|instrumento para escribir con tinta
rápido|adj.|que se mueve a gran velocidad|rápidas|Las liebres son rápidas.
saltar|v.|elevarse del suelo con impulso|saltaron|Saltaron la cuerda.
sierra|s. f.|conjunto de montañas|sierras|En el mapa aparecen dos sierras nevadas.|herramienta para cortar madera
tarde|adv.|después de la hora prevista|tarde|Llegué tarde al colegio.|parte del día entre el mediodía y la noche
vela|s. f.|pieza de cera con una mecha|velas|Soplé las velas de la tarta.|tela que aprovecha el viento para mover un barco
volar|v.|desplazarse por el aire|volando|El gorrión se fue volando.
zapato|s. m.|calzado que cubre el pie|zapatos|Me até los zapatos.
`.trim().split('\n').map(line=>line.split('|')).sort((a,b)=>a[0].localeCompare(b[0],'es'));
  const alternate={
    banco:'Ingresé dinero en el banco.',banda:'Llevaba una banda de tela sobre el hombro.',cabo:'Sujetó el cabo de la cuerda.',
    carta:'El camarero me trajo la carta.',claro:'El mensaje era claro y todos lo entendimos.',cola:'El perro mueve la cola.',
    copa:'Bebió en una copa de cristal.',cuarto:'Me comí un cuarto de la pizza.',estrella:'Es una estrella del cine.',
    falda:'El pueblo está en la falda de la montaña.',gato:'Levantamos el coche con un gato.',hoja:'Escribí en una hoja del cuaderno.',
    llave:'Apretamos la tuerca con la llave.',mono:'El mecánico se puso el mono de trabajo.',ojo:'Pasé el hilo por el ojo de la aguja.',
    pico:'Llegamos al pico más alto de la cordillera.',planta:'Vivo en la segunda planta del edificio.',pluma:'Escribió con una pluma de tinta azul.',
    sierra:'El carpintero cortó la tabla con la sierra.',vela:'El viento hinchó la vela del barco.'
  };
  const abbreviations={'s. m.':'sustantivo masculino','s. f.':'sustantivo femenino','adj.':'adjetivo','v.':'verbo','adv.':'adverbio'};
  const objects=[
    ['🍎','una manzana',180,'g','Se puede sostener con una mano.'],
    ['🚲','una bicicleta',12,'kg','Tiene un cuadro metálico y dos ruedas.'],
    ['✏️','un lápiz nuevo',18,'cm','Cabe en un estuche.'],
    ['🚪','una puerta',2,'m','Una persona pasa de pie.'],
    ['🥛','un vaso de agua',250,'ml','Con un litro llenas unos cuatro vasos.'],
    ['🛁','una bañera llena',150,'l','Se necesitan muchos cubos de agua.'],
    ['📎','un clip',3,'cm','Es más corto que un dedo.'],
    ['📚','una mochila llena',4,'kg','Contiene libros y cuadernos.'],
    ['🥄','una cucharadita',5,'ml','Es mucho menos que un vaso.'],
    ['⚽','un balón de fútbol',430,'g','Pesa algo menos de medio kilo.']
  ];
  function workshop(t,l,index,rnd,shuffle){
    const small=l<=2, high=l===4;
    const pick=list=>list[rnd(list.length)];
    const build=(q,answer,pool,hint,extra={})=>({q,answer:String(answer),pool:pool.map(String),hint,...extra});
    if(wordModes.includes(t)){
      const range=high?lexicon:lexicon.filter(e=>!small||e[0].length<=6);
      const entries=t===wordModes[4]?range.filter(e=>e[5]):t===wordModes[3]?range.filter(e=>e[0]!==e[3]):range;
      const e=entries[index%entries.length], [lemma,abbr,meaning,form,line,other]=e;
      const siblings=shuffle(range.filter(x=>x!==e)),size=small?3:high?5:4;
      const options=[lemma,...siblings.slice(0,size-1).map(x=>x[0])];
      const list=high?lexicon.slice(Math.min(lexicon.length-size,lexicon.indexOf(e)),Math.min(lexicon.length-size,lexicon.indexOf(e))+size).map(x=>x[0]):options.sort((a,b)=>a.localeCompare(b,'es'));
      const pages=Array.from({length:Math.ceil(lexicon.length/6)},(_,i)=>lexicon.slice(i*6,i*6+6));
      const label=page=>page[0][0]+' – '+page.at(-1)[0];
      const page=pages.find(pg=>pg.includes(e));
      const data={e,pages,page};
      if(t===wordModes[0]){
        const tiles=shuffle([...list]);if(tiles[0]===list[0])tiles.reverse();
        return build('¿Qué palabra va primero en el diccionario? '+tiles.join(' · '),list[0],list.slice(1),'Compara letra a letra. La ñ va después de la n.',{...data,list,tiles});
      }
      if(t===wordModes[1])return build('¿Entre qué palabras guía encontrarás «'+lemma+'»?',label(page),pages.filter(pg=>pg!==page).map(label),'Las guías indican la primera y la última entrada de la página.',data);
      if(t===wordModes[2])return build('Busca «'+lemma+'». ¿Qué significa en esta frase? '+line,meaning,siblings.slice(0,4).map(x=>x[2]),'Busca la inicial en el índice y lee la definición completa.',data);
      if(t===wordModes[3])return build(line+' ¿Qué entrada buscas para «'+form+'»?',lemma,[form,...siblings.slice(0,3).map(x=>x[0])],'Busca el infinitivo del verbo, el singular del nombre o el masculino singular del adjetivo.',data);
      if(t===wordModes[4]){
        const second=alternate[lemma]&&rnd(2);
        const contrast=second?meaning:other;
        return build((second?alternate[lemma]:line)+' ¿Qué significa «'+lemma+'» aquí?',second?other:meaning,[contrast,...siblings.slice(0,3).map(x=>x[2])],'Sustituye la palabra por cada significado y vuelve a leer.',{...data,contrast});
      }
      return build('En la entrada «'+lemma+'», ¿qué indica «'+abbr+'»?',abbreviations[abbr],Object.values(abbreviations),'Fíjate en la clase de palabra y en su género.',data);
    }
    const nums=v=>[v+1,v+2,Math.max(0,v-1),v+5,v+10];
    if(measures.includes(t)){
      const step=small?100:high?25:50;
      const target=(1+rnd(1000/step))*step;
      const pieces=[500,250,200,100,50,25].filter(x=>x%step===0);
      if(t===measures[2]){
        const start=small?0:1+rnd(5),len=2+rnd(14);
        return build(`La cinta empieza en ${start} cm y termina en ${start+len} cm. ¿Cuánto mide en cm?`,len,nums(len),'Resta la marca inicial de la marca final.',{start,len});
      }
      if(t===measures[5]){
        const size=small?100:high?125:250,capacity=1000;
        const used=size*(1+rnd(capacity/size-1)),pours=1+rnd(capacity/size);
        const possible=used+size*pours<=capacity;
        return build(`La jarra admite 1 litro y contiene ${used} ml. ¿Caben ${pours} vasos de ${size} ml sin derramar agua?`,possible?'Sí':'No',[possible?'No':'Sí'],'Compara el espacio libre con el agua de todos los vasos.',{used,size,pours,model:`${used} + ${pours} × ${size} = ${used+pours*size} ml. La capacidad es de 1000 ml.`});
      }
      if(t===measures[3]){
        const [icon,name,v,u,hint]=objects[index%objects.length];
        const show=x=>x.toLocaleString('es-ES',{maximumFractionDigits:3})+' '+u;
        const scale=small?10:high?3:5;
        return build('¿Qué medida se aproxima más a la de '+name+'?',show(v),[show(v*scale),show(Math.round(v/scale*10)/10)],hint,{icon,model:show(v),v,u});
      }
      const mass=t===measures[0],unit=mass?'g':'ml';
      const piece=pick(pieces.filter(x=>x<=target)),left=target-piece;
      if(t===measures[4]){
        const count=small?2:high?4:3;
        const containers=Array.from({length:count},()=>pick(pieces.filter(x=>x<=1000/count)));
        const goal=containers.reduce((a,b)=>a+b,0);
        const required=containers.at(-1),start=goal-required;
        return build(`Debes reunir ${goal} ml en ${count} recipientes. Los primeros ${count-1} suman ${start} ml. ¿Cuántos ml necesitas en el último?`,required,nums(required),'Resta del objetivo la suma de los recipientes que ya tienes.',{target:goal,containers,pieces,unit});
      }
      return build(`Quieres reunir ${target} ${unit}. Ya tienes ${left} ${unit}. ¿Cuántos ${unit} faltan?`,piece,nums(piece),'Calcula la diferencia entre el objetivo y lo que ya hay.',{target,pieces,unit});
    }
    const a=small?5+rnd(5):high?30+rnd(70):10+rnd(20),b=2+rnd(small?3:high?8:5);
    const [thing,where]=pick([['libros','la biblioteca'],['balones','el gimnasio'],['cuentos','el aula'],['pinceles','el taller'],['juegos','el colegio'],['mapas','la clase']]);
    const story=`En ${where} hay ${a} ${thing} y llegan ${b} más.`;
    if(t===reasoning[0]){
      const group=index%2===0;
      const lines=group?`En ${where} hay ${b} cajas con la misma cantidad de ${thing} en cada una.`:`En ${where} había ${a} ${thing}. Han prestado algunos.`;
      const ask=group?'¿Cuántos hay en total?':'¿Cuántos quedan?';
      return build(lines+' '+ask+' ¿Qué dato falta?',group?'Cuántos hay en cada caja':'Cuántos han prestado',['El color de cada objeto','La hora de apertura',group?'El número de cajas':'Cuántos había al principio'],'Piensa qué número necesitas para completar la operación.',{lines,ask:ask+' ¿Qué dato falta?',follow:group?`Hay ${a} en cada caja. ¿Cuántos hay?`:`Prestaron ${b}. ¿Cuántos quedan?`,value:group?a*b:a-b,calc:group?`${b} × ${a}`:`${a} − ${b}`});
    }
    if(t===reasoning[1]){
      const cases=[
        [story,'sumando',`¿Cuántos ${thing} hay ahora?`,'¿Cuántos había al principio?',a+b,`${a} + ${b}`,'Los dos grupos se juntan.'],
        [`En ${where} había ${a} ${thing}. Han prestado ${b}.`,'restando',`¿Cuántos ${thing} quedan?`,'¿Cuántos han prestado?',a-b,`${a} − ${b}`,'Una parte del grupo sale.'],
        [`En ${where} hay ${b} cajas de ${a} ${thing} cada una.`,'multiplicando',`¿Cuántos ${thing} hay en total?`,'¿Cuántas cajas hay?',a*b,`${b} × ${a}`,'Se repite la misma cantidad.'],
        [`En ${where} se reparten ${a*b} ${thing} por igual entre ${b} clases.`,'dividiendo',`¿Cuántos ${thing} recibe cada clase?`,'¿Cuántas clases participan?',a,`${a*b} ÷ ${b}`,'El total se reparte en partes iguales.']
      ];
      const [lines,operation,question,wrong,value,calc,hint]=cases[index%(small?2:4)];
      return build(lines+' Elige la pregunta que se resuelve '+operation+'.',question,[wrong,'¿Cuánto cuesta cada uno?','¿De qué color son?'],hint,{lines,ask:'Escribe una pregunta que se resuelva '+operation+' y después elige un modelo.',follow:question,value,calc});
    }
    if(t===reasoning[2]){
      if(index%2){
        const lines=`En ${where} han prestado ${b} ${thing}. Ahora quedan ${a}.`;
        const ask='¿Cuántos tenían antes del préstamo?';
        return build(lines+' '+ask,a+b,nums(a+b),'Recupera lo prestado para volver al inicio.',{lines,ask,calc:`□ − ${b} = ${a}`,follow:'Comprueba el resultado. ¿Cuántos quedan al retirar los prestados?',value:a});
      }
      const lines=`En ${where} han recibido ${b} ${thing}. Ahora tienen ${a+b}.`;
      const ask='¿Cuántos tenían antes?';
      return build(lines+' '+ask,a,nums(a),'Deshaz la llegada para volver al inicio.',{lines,ask,calc:`□ + ${b} = ${a+b}`,follow:'Comprueba el resultado. ¿Qué total obtienes al sumar los que llegaron?',value:a+b});
    }
    if(t===reasoning[3]){
      const lines=`En ${where} hay ${b} cajas con ${a} ${thing} en cada una.`;
      if(high&&index%2){
        const tens=Math.floor(a/10)*10,units=a-tens;
        const ask='¿Qué expresión reparte la multiplicación entre decenas y unidades?';
        const calc=`${b} × ${a}`;
        return build(lines+' '+ask,`${b} × ${tens} + ${b} × ${units}`,[`${b} × ${tens} + ${units+1}`,`${b} × ${tens-10} + ${b} × ${units}`].filter(x=>x!==`${b} × ${tens} + ${b*units}`),'Multiplica las decenas y también las unidades.',{lines,ask,calc,follow:'Calcula el total sumando ambos productos.',value:a*b});
      }
      const ask='¿Qué suma equivale al producto de cajas por objetos?';
      const sum=Array(b).fill(a).join(' + ');
      return build(lines+' '+ask,sum,[Array(b+1).fill(a).join(' + '),Array(b-1).fill(a).join(' + ')],'Repite el número de objetos una vez por cada caja.',{lines,ask,calc:`${b} × ${a}`,follow:'Calcula el total multiplicando. Comprueba con la suma.',value:a*b});
    }
    const rest=1+rnd(b-1),n=a*b+rest,kind=index%3;
    const lines=[`Viajan ${n} personas. Cada vehículo tiene ${b} plazas para pasajeros.`,`Hay ${n} ${thing}. Cada lote completo contiene ${b}.`,`Se reparten ${n} ${thing} por igual entre ${b} equipos, sin partirlos.`][kind];
    const ask=['¿Cuántos vehículos hacen falta como mínimo?','¿Cuántos lotes completos se pueden hacer?','¿Cuántos objetos sobran?'][kind];
    return build(lines+' '+ask,[a+1,a,rest][kind],[a,a+1,rest,a+2,n],['Nadie puede quedarse sin plaza.','El último lote incompleto no cuenta.','Busca lo que queda fuera de los equipos.'][kind],{lines,ask,calc:`${n} ÷ ${b} = ${a} y sobran ${rest}`,follow:kind===2?'¿Cuántos recibe cada equipo?':'¿Cuánto vale el resto de esta división?',value:kind===2?a:rest});
  }
  const topics={'argumenta':['Reglas numéricas'],'mosaicos':['Piezas y superficies'],'prensa':['Fuentes fiables'],'exploradores':['Desplazamientos'],'gimnasio':['Memoria y orden'],...labTopics,'laboratorio-medidas':measures,diccionario:wordModes,
    'banco-aula':lifeTopics['banco-aula'],'mi-agenda':lifeTopics['mi-agenda'],
    'numeros-romanos':['Números romanos'],
    'laboratorio-palabras':['Prefijos','Familias de palabras','Diminutivos'],
    'constructor-oraciones':['Sustantivos','Adjetivos','Verbos y conjugación'],
    'detectives-lengua':['Tildes','Mayúsculas','Palabras con b y v','Palabras con h'],
    'de-palabras-a-texto':['Conectores de orden','Conectores de causa'],
    'laboratorio-lectura':['Lectura por sílabas','Entonación al leer'],
    'detectives-lectura':['Inferencias breves'],'ruta-acentuacion':['Separar sílabas','Sílaba tónica','Clasificar palabras','Tildes','Diptongos e hiatos','Tildes diacríticas'],
    misiones:lifeTopics.misiones,arquitectos:lifeTopics.arquitectos,
    lectura:(window.Lecturas||[]).map(b=>b.title),
    mercadito:['Compra','Cambio'],palabras:['Familias de palabras','Prefijos','Sinónimos','Diminutivos','Antónimos'],
    ortografia:['Tildes','Mayúsculas'],
    calculadora:['Sumando oculto','Factor oculto'],'numero-protagonista':['Decenas','Unidades'],
    'entrenamiento-tablas':['Producto','Busca el factor','División inversa'],
    'penaltis-tablas':['Tablas','Sumas repetidas','Grupos iguales'],
    'taller-problemas':['Añadir','Quitar',...reasoning],'clases-palabras':['Sustantivos','Adjetivos','Verbos y conjugación'],
    'expresion-oral':['Describir en voz alta','Narrar en voz alta'],
    'comunicacion-lenguas':['Elementos de la comunicación','Coloquial y formal','Lenguas y dialectos'],
    'taller-poesia':['Prosa y verso','Rimas','Recursos literarios'],
    'calculo-mental':['Suma','Resta','Cadenas de operaciones'],'operaciones-caja':['Multiplicar','Dividir'],
    'operaciones-combinadas':['Paréntesis (+ y −)','Paréntesis','Jerarquía'],
    'taller-division':['Reparto en partes iguales','Resto máximo'],
    dictados:['Palabras con b y v','Palabras con h'],'reloj-medidas':['Horas a minutos','Metros a centímetros'],
    'fracciones-decimales':['Mitad','Cuarta parte'],'geometria-robot':['Perímetro','Pasos del robot'],
    'taller-escritura':['Conectores de orden','Conectores de causa'],
    'graficos-datos':['Leer pictogramas','Sucesos de azar'],
    'pizarra-aula':['Reto PDI · Mates','Reto PDI · Lengua'],
    'logica-balanzas':['Balanzas visuales','Patrones y reglas']
  };
  // Las tareas breves se asignan desde Planes. La práctica táctil se abre desde cada taller.
  const extensions = {
    'matematicas-manipulativas':['Geoplano','De un vistazo'],
    'mercadito':['Recuerda la compra'],
    'graficos-datos':['Laboratorio de azar'],
    'fracciones-decimales':['Construye equivalencias'],
    'geometria-robot':['Transformaciones'],
    'laboratorio-lectura':['Juega con sonidos','Bingo de rimas'],
    'taller-escritura':['Estudio de cómic'],
    'expresion-oral':['Escucha y coloca']
  };
  for (const [id,names] of Object.entries(extensions)) topics[id]=[...topics[id],...names];
  function guidedExtension(topic,level,rnd,shuffle,index) {
    const n=2+rnd(level+2),k=1+rnd(level+1),items=shuffle(['pera','manzana','pan','leche','queso','naranja','kiwi','tomate']);
    const offset=1+rnd(2),rhyme=[['cuna','luna'],['mesa','fresa'],['gato','pato'],['camión','ratón'],['pino','vino'],['flor','tambor'],['espejo','conejo'],['silla','semilla']];
    switch(topic){
      case 'Geoplano': return ['Una goma rodea un rectángulo de '+n+' por '+k+' espacios. ¿Cuál es su perímetro?',2*(n+k),'Cuenta todos los bordes.'];
      case 'De un vistazo': return [Array(n).fill('●'.repeat(k)).join('  ·  ')+'  ¿Cuántos círculos grandes ves?',n*k,'Cuenta los grupos y los círculos de cada grupo.'];
      case 'Recuerda la compra': return ['Escucha la lista. ¿Qué producto aparece en la posición '+(offset+1)+'?',items[offset],'Cuenta desde el primer producto.',items.slice(0,5),items.slice(0,3+level).join('. ')];
      case 'Laboratorio de azar':return ['Una ruleta tiene '+n+' sectores verdes y '+(n+k)+' azules iguales entre sí. ¿Qué color es más probable?','Azul','Compara cuántos sectores hay de cada color.',['Verde','Igual de probable','Azul']];
      case 'Construye equivalencias':return ['¿Cuántas piezas de 1/'+(n*2)+' equivalen a '+k+'/'+n+'?',k*2,'Cada pieza original se divide en dos.'];
      case 'Transformaciones':return ['Estás en la fila '+(n+k)+'. Bajas '+k+' filas y avanzas dos columnas. Si las filas se numeran desde arriba, ¿en qué fila estás?',n+2*k,'Bajar aumenta la fila. El desplazamiento lateral no la cambia.'];
      case 'Juega con sonidos':return ['¿Qué palabra empieza por '+items[0][0].toUpperCase()+'?',items[0],'Compara el primer sonido.',items.filter(x=>x[0]!==items[0][0])];
      case 'Bingo de rimas':{let [a,b]=rhyme[index%rhyme.length];return ['Busca una rima consonante para «'+a+'».',b,'Escucha el final desde la vocal tónica.',rhyme.map(x=>x[1])]}
      case 'Estudio de cómic':return [
        ['Quieres mostrar lo que piensa el personaje. ¿Qué eliges?','Bocadillo de pensamiento','Es una idea que no dice en voz alta.'],
        ['¿Qué usarías para representar el sonido de una puerta?','Onomatopeya','Imita el sonido.'],
        ['El narrador indica que han pasado dos años. ¿Dónde lo escribe?','Cartela narrativa','La voz del narrador está fuera del diálogo.'],
        ['Una niña pregunta la hora en voz alta. ¿Dónde va su frase?','Bocadillo de diálogo','Habla con otro personaje.']
      ][index%4].concat([['Bocadillo de pensamiento','Onomatopeya','Cartela narrativa','Bocadillo de diálogo']]);
      case 'Escucha y coloca':{const places=shuffle(['en la cesta','sobre la mesa','junto a la puerta','bajo la cama']);return ['Escucha. ¿Dónde queda el libro?',places[1],'Recuerda la segunda instrucción.',places,'Pon el oso '+places[0]+'. Deja el libro '+places[1]+'. Coloca la pelota '+places[2]+'.']}
    }
  }

  const words={
    'Familias de palabras':['pan|panadero','flor|florista','mar|marino','libro|librería','jardín|jardinero','papel|papelería','zapato|zapatero','fruta|frutero','pescado|pescadería','reloj|relojero'],
    'Prefijos':['hacer|deshacer','ordenar|desordenar','atar|desatar','montar|desmontar','pegar|despegar','cubrir|descubrir','conectar|desconectar','enrollar|desenrollar','coser|descoser','cargar|descargar'],
    'Antónimos':['largo|corto','lleno|vacío','caliente|frío','abierto|cerrado','rápido|lento','limpio|sucio','fácil|difícil','ancho|estrecho','tranquilo|agitado','subir|bajar'],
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
    // A plan already issued under an older identifier must still be playable.
    const lifeApp=p.app==='mercadito'?'banco-aula':p.app==='reloj-medidas'?'mi-agenda':p.app;
    let workshopData;
    if(extensions[p.app]?.includes(t)){
      [q,answer,hint,pool,audio='']=guidedExtension(t,l,rnd,shuffle,index+seed);
      if(!pool)pool=[answer+1,answer-1,answer+2,answer+3];
    }else if(['gimnasio','argumenta','exploradores','prensa','mosaicos'].includes(p.app)){
      const seq=shuffle(['sol','uva','flor','pez','mar','pino','tren','pan']).slice(0,2+l),pos=rnd(seq.length);
      const sources=[
        ['¿Qué fuente confirma si mañana hay clase?','Aviso firmado del centro','Busca a quien organiza la actividad.'],
        ['¿Dónde confirmarías el horario de la biblioteca?','Web oficial de la biblioteca','Consulta a quien presta el servicio.'],
        ['¿Qué confirma el resultado del torneo?','Acta de los árbitros','Busca el documento del partido.'],
        ['¿Dónde comprobarías un aviso sobre el agua del pueblo?','Comunicado del ayuntamiento','Consulta a la administración local.'],
        ['¿Qué confirma la fecha de la excursión?','Circular actual del colegio','Comprueba la fecha y la firma.'],
        ['¿Dónde contrastas la predicción del tiempo?','Servicio meteorológico oficial','Busca el organismo especializado.']
      ];
      if(p.app==='gimnasio'){
        q=seq.join(' · ')+'. ¿Qué palabra ocupa el lugar '+(pos+1)+' contando desde el final?';answer=seq[seq.length-1-pos];pool=seq;hint='Empieza a contar por la derecha.';
      }else if(p.app==='exploradores'){
        q='Desde la columna '+a+' avanzas '+b+' casillas al este y '+c+' al norte. ¿En qué columna acabas?';answer=a+b;hint='El este aumenta la columna. El norte solo cambia la fila.';pool=[a,b,a+c,a+b+c,a+b+1];
      }else if(p.app==='prensa'){
        [q,answer,hint]=row(sources);pool=['Mensaje sin firma','Cadena de hace años','Un anuncio','Comentario anónimo'];
      }else if(p.app==='argumenta'){
        q='Si sumas '+a+' a un número par, ¿el resultado es par siempre, a veces o nunca?';answer=a%2?'Nunca':'Siempre';hint='Prueba primero con 2 y con 4. Agrupa las unidades en parejas.';pool=['Siempre','A veces','Nunca'];
      }else{
        const mb=Math.max(2,b);
        q='Un mosaico tiene '+c+' filas de '+mb+' cuadrados. Si quitas '+(mb-1)+', ¿cuántos quedan?';answer=c*mb-mb+1;pool=[c*mb,c*mb+1,c*mb-mb,c*mb+2,c*mb+3];hint='Multiplica filas por columnas y resta los cuadrados retirados.';
      }
    }else if([...reasoning,...wordModes,...measures].includes(t)){
      workshopData=workshop(t,l,index+seed,rnd,shuffle);
      ({q,answer,hint,pool}=workshopData);
      visual=workshopData.icon||'';
    }else if(lifeTopics[lifeApp]?.includes(t)){
      const scene=life(lifeApp,t,l,index,seed,index%2===1);
      const step=scene.steps[index%scene.steps.length];
      q=[scene.title,...scene.rows.map(pair=>pair.join(' · ')),scene.note,step.q+(step.unit?' ('+step.unit+')':'')].filter(Boolean).join(' / ');
      hint=step.h;
      answer=step.options?step.a:Number(step.a);
      if(step.options)pool=step.options;
      visual=scene.rows.map(pair=>pair.join(' · ')).join('  /  ');
    }else if(Object.hasOwn(labTopics,p.app)){
      material=lab(p.app,t,l,rnd,validCase(index,seed),p.avoid);
      ({q,answer,hint}=material);
      if(material.bad!=null){
        pool=material.alternatives;
        q=q.replace('Escribe el resultado','Elige el resultado');
      }
    }else if(words[t]){
      const pairs=words[t].slice(0,4+Math.min(6,l*2)).map(v=>v.split('|'));
      const [word,result]=row(pairs);
      q=({Prefijos:'Añade des- a ',Antónimos:'Significado contrario a ',Sinónimos:'Mismo significado que ',Diminutivos:'Haz pequeña la palabra ', 'Familias de palabras':'De la familia de '})[t]+word;
      answer=result;pool=pairs.map(v=>v[1]);hint=t==='Antónimos'?'Busca el significado opuesto.':t==='Sinónimos'?'Busca una palabra que tenga el mismo significado.':'Fíjate en el inicio y en el final de cada palabra.';visual=word.toUpperCase();
    } else switch(t){
      case 'Números romanos':{
        answer=1+rnd([0,20,99,500,2000][l]);
        let rest=answer;
        visual='';
        for(const [value,symbol] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){
          while(rest>=value){visual+=symbol;rest-=value;}
        }
        q='¿Qué número representa '+visual+'?';
        hint='I vale 1, V vale 5, X vale 10, L vale 50, C vale 100, D vale 500 y M vale 1000.';
        break;
      }
      case 'Lectura por sílabas':{
        const sets=[
          ['ca-sa','lu-na','pa-to','ma-no','me-sa','so-pa','pe-lo','mo-to'],
          ['ca-mi-no','pe-lo-ta','ma-le-ta','to-ma-te','mo-ne-da','ne-ve-ra','pa-lo-ma','co-mi-da'],
          ['bra-zo','pla-to','cre-ma','flo-res','gran-ja','tri-go','fla-co','gru-po'],
          ['bi-ci-cle-ta','co-co-dri-lo','pri-ma-ve-ra','bi-blio-te-ca','a-ven-tu-ra','he-li-cóp-te-ro','mar-ga-ri-ta','es-ca-le-ra']
        ][l-1];
        const target=row(sets);
        q='Lee en voz alta «'+target.split('-').join(' · ')+'». ¿Qué palabra has leído?';
        answer=target.replaceAll('-','');
        pool=sets.filter(w=>w!==target).map(w=>w.replaceAll('-',''));
        hint='Junta las sílabas de izquierda a derecha.';break;
      }
      case 'Entonación al leer':{
        const phrase=row(['Viene el tren','Sale el sol','Llegamos a tiempo','Hay un nido','Vuelve mi amiga','Estamos en casa','Es tu turno','Ha nevado']);
        const kind=rnd(3);
        q='Lee en voz alta «'+[phrase+'.','¿'+phrase+'?','¡'+phrase+'!'][kind]+'». ¿Cómo suena?';
        pool=['Afirmación sin exclamación','Pregunta','Exclamación'];
        answer=pool.splice(kind,1)[0];
        hint='Fíjate en los signos que acompañan a la frase.';break;
      }
      case 'Inferencias breves':{
        const clues=[
          ['devuelve un cuento y busca otro en las estanterías','la biblioteca'],
          ['elige una barra de pan recién hecho','la panadería'],
          ['espera el tren junto al andén','la estación'],
          ['se pone el gorro de baño y entra en el agua por la escalera','la piscina'],
          ['compra palomitas y espera a que empiece la película','el cine'],
          ['observa los cuadros de una exposición con una guía','el museo'],
          ['pide un sello para enviar una carta','la oficina de correos'],
          ['se sienta ante un espejo y pide que le corten el flequillo','la peluquería']
        ];
        const [clue,place]=row(clues);
        q=row(['Leo','Marta','Carlos','Sol','Eva','Daniel','Luna'])+' '+clue+'. ¿Dónde está probablemente?';
        answer=place;pool=clues.map(pair=>pair[1]);hint='Piensa en qué lugar se realiza esa acción.';break;
      }
      case 'Producto':
        q=x+' × '+y+' = □';answer=x*y;hint='Suma '+x+' un total de '+y+' veces.';break;
      case 'Busca el factor':case 'División inversa':
        q=t==='Busca el factor'?x+' × □ = '+x*y:x*y+' ÷ '+x+' = □';
        answer=y;hint='Cuenta de '+x+' en '+x+' hasta '+x*y+'.';pool=[1,2,3,4,5,6,7,8,9,10];break;
      case 'Cadenas de operaciones':
        q=a+' → + '+c+' → − '+b+' → □';answer=a+c-b;
        hint='Empieza en '+a+', suma '+c+' y después resta '+b+'.';break;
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
      case 'Paréntesis (+ y −)':q=(a+b+c)+' − ('+b+' + '+c+')';answer=a;hint='Suma primero '+b+' + '+c+' dentro del paréntesis y luego réstalo a '+(a+b+c)+'.';break;
      case 'Paréntesis':q='('+a+' + '+b+') × '+c;answer=(a+b)*c;hint='Resuelve primero el paréntesis ('+a+' + '+b+') y después multiplica por '+c+'.';break;
      case 'Jerarquía':q=a+' + '+b+' × '+c;answer=a+b*c;hint='Primero calcula la multiplicación '+b+' × '+c+' y después suma '+a+'.';break;
      case 'Reparto en partes iguales':q='Reparte '+a*c+' monedas de 1 € entre '+c+' personas. ¿Cuántas recibe cada una?';answer=a;hint='Divide '+a*c+' entre '+c+' en partes iguales.';break;
      case 'Resto máximo':q='En una división con divisor '+c+', ¿cuál es el resto más grande posible?';answer=c-1;hint='El resto siempre es menor que el divisor (r < d).';break;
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
      case 'Elementos de la comunicación':{
        const items=[
          ['Quien envía el mensaje es el…','Emisor',['Emisor','Receptor','Canal','Código']],
          ['Quien recibe el mensaje es el…','Receptor',['Receptor','Emisor','Canal','Mensaje']],
          ['El medio por el que viaja el mensaje (aire, papel, radio) es el…','Canal',['Canal','Código','Emisor','Receptor']],
          ['El idioma o sistema de signos compartido es el…','Código',['Código','Canal','Mensaje','Receptor']],
          ['La información que se transmite es el…','Mensaje',['Mensaje','Canal','Emisor','Código']],
          ['Un semáforo en verde es comunicación…','No verbal',['No verbal','Verbal oral','Verbal escrita','Formal']],
          ['Una conversación en el patio es comunicación…','Verbal oral',['Verbal oral','Verbal escrita','No verbal','Braille']],
          ['Un cartel con texto en la biblioteca es comunicación…','Verbal escrita',['Verbal escrita','Verbal oral','No verbal','Gestual']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Recuerda los cinco elementos: emisor, receptor, mensaje, canal y código.';break;
      }
      case 'Coloquial y formal':{
        const items=[
          ['«¡Este libro mola un montón!» usa lenguaje…','Coloquial',['Coloquial','Formal','No verbal']],
          ['«Estimada directora: le escribimos para…» usa lenguaje…','Formal',['Formal','Coloquial','Gestual']],
          ['Hablar con tu mejor amigo en el recreo requiere registro…','Coloquial',['Coloquial','Formal','Oficial']],
          ['Escribir una carta al Ayuntamiento requiere registro…','Formal',['Formal','Coloquial','De broma']],
          ['«Échale un ojo a este cómic» es una expresión…','Coloquial',['Coloquial','Formal','Científica']],
          ['«Le recomiendo este ejemplar» es una expresión…','Formal',['Formal','Coloquial','No verbal']],
          ['«¡Hola, compi! ¿Qué tal?» usa registro…','Coloquial',['Coloquial','Formal','Oficial']],
          ['«Buenos días, ¿podría prestarme este libro?» usa registro…','Formal',['Formal','Coloquial','Gestual']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Piensa si hay mucha confianza (coloquial) o trato respetuoso y cuidado (formal).';break;
      }
      case 'Lenguas y dialectos':{
        const items=[
          ['En Aragón, «laminero» significa…','Goloso',['Goloso','Rápido','Cansado','Triste']],
          ['En Aragón, «esbarizaculos» significa…','Tobogán',['Tobogán','Columpio','Puente','Libro']],
          ['En Aragón, «chipiar» significa…','Mojarse mucho',['Mojarse mucho','Dormir','Cantar','Correr']],
          ['En Aragón, «boira» significa…','Niebla',['Niebla','Viento','Sol','Nieve']],
          ['En Canarias, «guagua» significa…','Autobús',['Autobús','Barco','Tren','Avión']],
          ['En México, «computadora» significa…','Ordenador',['Ordenador','Cuaderno','Reloj','Radio']],
          ['En euskera, «Kaixo» significa…','Hola',['Hola','Adiós','Gracias','Libro']],
          ['En catalán, «Bon dia» significa…','Buenos días',['Buenos días','Buenas noches','Hasta pronto','Por favor']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Todas las lenguas y variedades del español enriquecen nuestra comunicación.';break;
      }
      case 'Prosa y verso':{
        const items=[
          ['Cada línea corta de un poema se llama…','Verso',['Verso','Párrafo','Capítulo','Renglón']],
          ['Un grupo de versos separados por un espacio en blanco es una…','Estrofa',['Estrofa','Noticia','Oración','Receta']],
          ['Un texto que ocupa todo el renglón de principio a fin está escrito en…','Prosa',['Prosa','Verso','Estribillo','Pareado']],
          ['Una estrofa formada por solo dos versos que riman es un…','Pareado',['Pareado','Romance','Párrafo','Cuento']],
          ['Un verso o grupo de versos que se repite al final de varias estrofas es un…','Estribillo',['Estribillo','Título','Diálogo','Moraleja']],
          ['Un poema tradicional que cuenta una historia en versos cortos suele llamarse…','Romance',['Romance','Carta','Lista','Anuncio']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Recuerda: verso (cada línea), estrofa (bloque de versos) y prosa (renglón completo).';break;
      }
      case 'Rimas':{
        const items=[
          ['«Sombrero» y «plumero» repiten vocales y consonantes (-ero). Tienen rima…','Consonante',['Consonante','Asonante','Libre','Sin rima']],
          ['«Gato» y «tejado» solo repiten las vocales (a-o). Tienen rima…','Asonante',['Asonante','Consonante','Libre','Interna']],
          ['«Botón» y «ratón» terminan igual desde la vocal tónica (-ón). Tienen rima…','Consonante',['Consonante','Asonante','Libre','Suelta']],
          ['«Viento» y «cielo» coinciden solo en las vocales (e-o). Tienen rima…','Asonante',['Asonante','Consonante','Libre','Sin rima']],
          ['Cuando los versos de un poema no riman entre sí, son versos…','Libres',['Libres','Consonantes','Asonantes','Pareados']],
          ['¿Qué palabra rima en consonante con «flequillo»?','Barquillo',['Barquillo','Camino','Sombrero','Ventana']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Consonante = vocales y consonantes iguales; asonante = solo vocales iguales.';break;
      }
      case 'Recursos literarios':{
        const items=[
          ['«Como una sola flor seremos» (Gabriela Mistral) es una…','Comparación',['Comparación','Onomatopeya','Hipérbole','Anáfora']],
          ['«El lagarto está llorando» (Lorca) atribuye acciones humanas a un animal. Es una…','Personificación',['Personificación','Onomatopeya','Comparación','Hipérbole']],
          ['«El gri gri del grillo» (Machado) imita un sonido real. Es una…','Onomatopeya',['Onomatopeya','Metáfora','Comparación','Personificación']],
          ['«Tu risa me pone alas» (Miguel Hernández) identifica dos ideas sin «como». Es una…','Metáfora',['Metáfora','Comparación','Onomatopeya','Hipérbole']],
          ['«Me comería una montaña entera» es una exageración o…','Hipérbole',['Hipérbole','Onomatopeya','Personificación','Anáfora']],
          ['Repetir «Adiós» al inicio de varios versos seguidos es una…','Repetición (anáfora)',['Repetición (anáfora)','Onomatopeya','Comparación','Hipérbole']]
        ];
        const [prompt,ans,opts]=row(items);
        q=prompt;answer=ans;pool=opts;hint='Comparación lleva «como», personificación da rasgos humanos, metáfora identifica sin «como».';break;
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
      case 'Separar sílabas':case 'Sílaba tónica':case 'Clasificar palabras':{
        const [parts,strong]=row([['ca-mi-sa',1],['pá-ja-ro',0],['ca-ma-rón',2],['te-lé-fo-no',1],
          ['ven-ta-na',1],['co-ra-zón',2],['plá-ta-no',0],['ca-ra-col',2],['bo-te-lla',1],['má-qui-na',0]]);
        const syllables=parts.split('-');audio=syllables.join('');
        if(t==='Separar sílabas'){
          q='¿Cómo se separa '+audio+' en sílabas?';answer=parts;
          pool=[parts.replace('-',''),audio[0]+'-'+audio.slice(1),audio.slice(0,-1)+'-'+audio.slice(-1),audio.split('').join('-')];
          hint='Pronuncia la palabra despacio y da una palmada por cada golpe de voz.';
        }else if(t==='Sílaba tónica'){
          q='¿Qué sílaba suena con más fuerza en '+audio+'?';answer=syllables[strong];pool=syllables;
          hint='Di la palabra en voz alta sin cambiar su acento.';
        }else{
          q='Según su sílaba tónica, ¿cómo es la palabra '+audio+'?';
          pool=['Aguda','Llana','Esdrújula'];answer=pool[syllables.length-1-strong];
          hint='Cuenta desde el final hasta la sílaba que suena más fuerte.';
        }
        break;
      }
      case 'Diptongos e hiatos':{
        const [word,type]=row([['aire',0],['país',1],['cielo',0],['poeta',1],['río',1],['puerta',0],['teatro',1],['ciudad',0],['baúl',1],['peine',0]]);
        q='¿Qué forman las dos vocales juntas en '+word+'?';audio=word;pool=['Diptongo','Hiato'];answer=pool[type];
        hint='Si van en la misma sílaba forman un diptongo. Si se separan, forman un hiato.';break;
      }
      case 'Tildes diacríticas':{
        const [sentence,word]=row([['El regalo es para ___.','mí'],['Esta es ___ mochila.','mi'],['¿Vienes ___ también?','tú'],['Dame ___ mano.','tu'],['___ sabe nadar.','Él'],['___ tren llega pronto.','El'],['Me gusta el ___ verde.','té'],['Yo ___ espero aquí.','te'],['Dijo que ___.','sí'],['Iré ___ puedo.','si']]);
        q='Completa la oración. '+sentence;answer=word;
        pool=[{mi:'mí',mí:'mi',tu:'tú',tú:'tu',El:'Él',Él:'El',té:'te',te:'té',sí:'si',si:'sí'}[word]];
        hint='Fíjate en la función de la palabra dentro de la oración.';break;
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
    if(workshopData?.contrast&&!wrong.includes(workshopData.contrast))wrong[0]=workshopData.contrast;
    if(material?.valid===false&&!wrong.includes(String(material.bad)))wrong[0]=String(material.bad);
    return {q,correct,hint,audio,...(workshopData?{workshopData}:{}),...(material?{material}:{}),visual:visual||q.match(/\d+/g)?.join('   ·   ')||'',options:shuffle([correct,...wrong])};
  }
  window.Retos={lexicon,reasoning,measures,wordModes,abbreviations,monthPlan,schoolDays,clockText:time,topics,make,labTopics,materials,life,lifeTopics,months,weekdays,dateText};
})();
