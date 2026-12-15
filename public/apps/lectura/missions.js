(() => {
  'use strict';
  // Actividades ligadas al segundo párrafo y a la interpretación final de cada texto.
  const choice=(skill,text,q,...answers)=>({skill,text,q,answers});
  const match=(skill,text,slots,answers)=>({skill,text,slots,answers,q:skill===5?'Ordena lo ocurrido.':'Relaciona cada pista con su respuesta.'});
  const proof=(skill,story,q,...answers)=>({skill,text:story.replaceAll('*',''),parts:story.split('*'),q,answers});
  const links={
    bell:[
      match(1,'El último lector salió. Después, el bibliotecario bajó el toldo.',['¿Quién salió?','¿Quién movió el toldo?'],['El lector','El bibliotecario']),
      choice(6,'Tras mover la maceta, Mara dijo que habían dado en el clavo.','¿Qué quiso decir?','Que habían encontrado la explicación','Que habían roto la campana','Que faltaba un martillo')
    ],
    sun:[
      proof(2,'El asiento al sol marcaba *36 grados*. El del árbol marcaba *24 grados*.','¿Qué banco elegirías para sentarte en el asiento más fresco?','El del árbol','El del sol','Ambos están igual'),
      choice(4,'Sol quería publicar un gran descubrimiento, pero sus compañeros prefirieron un titular más prudente.','¿Qué les preocupa?','Que se saque una conclusión con muy pocos datos','Que nadie sepa leer','Que haya demasiados bancos')
    ],
    radio:[
      match(1,'Desde el patio pequeño y la sala de lectura llegaron peticiones diferentes.',['¿Dónde se oía poco?','¿Dónde molestaba el ruido?'],['Patio pequeño','Sala de lectura']),
      choice(5,'Un compañero llega el jueves y quiere resolver el acertijo sin oír el programa.','¿Qué puede hacer antes del viernes?','Leer el acertijo en el tablón','Buscar la respuesta publicada el jueves','Preguntar por la canción en la cocina')
    ],
    train:[
      choice(0,'La exposición y el taller de maquetas tienen horarios distintos.','Si preguntas «¿a qué hora empieza el taller?», ¿qué dato necesitas?','Las 10:45','La sala azul','Doce plazas'),
      match(5,'Una visitante quiere hacer el taller y ver el tren.',['Primero','Después','Al final'],['Pide la tarjeta a las diez','Asiste al taller en la sala verde','Ve salir el tren a las once y media'])
    ],
    bee:[
      proof(3,'La visitante se cubre la cara con *una malla*. Al abrir la caja salen *abejas*.','¿Con qué oficio relacionas a la visitante?','Apicultora','Carpintera','Panadera'),
      choice(4,'Al empezar el correo, Elsa aún no ha leído qué salió de la caja.','¿Por qué puede sorprenderle el final de la historia del huerto?','Porque el primer ruido parecía el de un juguete','Porque estuvo allí y lo vio todo','Porque Leo ya le había mostrado las abejas en persona')
    ],
    theatre:[
      match(1,'Aroa prepara su material para pintar las casas del escenario.',['Ya lo tiene','Le hace falta'],['Dos pinceles anchos','Un delantal']),
      choice(6,'Después de la función, Aroa dijo «Hemos trabajado codo con codo».','¿Qué explica sobre su equipo?','Que colaboraron mucho','Que se hicieron daño','Que cada persona trabajó sola')
    ],
    drop:[
      choice(0,'El agua líquida puede convertirse en un gas invisible.','¿Qué pregunta se responde con «vapor de agua»?','¿Cómo se llama ese gas?','¿Cuándo llovió?','¿Cuántos platos usaron?'),
      proof(2,'Un plato quedó *con menos agua* y en la tapa del otro había *gotas de agua*.','¿Qué idea apoya la prueba?','El agua puede pasar al aire y volver a ser líquida','Toda el agua se convierte en hielo','Los platos absorbieron toda el agua')
    ],
    bike:[
      choice(4,'Vera frena, vuelve atrás y se mancha los dedos al colocar la cadena.','¿Qué es lo más importante para ella en ese momento?','Ayudar a Dani','Conservar el primer puesto','Mantenerse limpia'),
      match(5,'Reconstruye la historia de la cinta verde.',['Primero','Después','Al final'],['La cadena se sale','Vera ayuda a Dani','Dani ata la cinta al manillar'])
    ]
  };
  function daily(date=new Date()){
    const key=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(date);
    const day=Math.floor(Date.parse(key)/86400000);
    // Cada día cambia el taller de salida. Cada habilidad recorre el banco completo.
    return {key,items:Array.from({length:5},(_,i)=>{
      const skill=(day+i)%7;
      const index=(Math.floor(day/7)*5+i)%30;
      return {...window.Detectives[skill].items[index],skill};
    })};
  }
  for(const story of window.Lecturas||[]){
    if(links[story.id])continue;
    links[story.id]=[0,1].map((n)=>{
      const item=story.questions[n];
      return choice(n?6:0,story.short.slice(0,n+2).join(' '),item.q,item.answer,...item.wrong);
    });
  }
  window.Missions={links,daily};
})();
