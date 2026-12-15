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

// Impresión local. No se incluyen nombres ni respuestas del registro.
window.Missions.print=(root,node,button,dailyOnly=false)=>{
  const groups=window.Detectives, day=window.Missions.daily();
  const dialog=node(root,'dialog','','casePrint');
  dialog.setAttribute('aria-label','Personalizar ficha');
  dialog.onclose=()=>dialog.remove();
  node(dialog,'h2','Preparar ficha');
  const select=(title,labels)=>{
    const label=node(dialog,'label',title);
    const el=node(label,'select');
    labels.forEach((v,i)=>el.add(new Option(v,i)));
    return el;
  };
  const group=select('Contenido',['Reto del día',...groups.map(g=>g.name),'Mezclar talleres']);
  if(dailyOnly)group.parentElement.hidden=true;
  const mixed=node(dialog,'fieldset');
  node(mixed,'legend','Elige los talleres');
  function tick(parent,title,on=false){
    const l=node(parent,'label');
    const box=node(l,'input');box.type='checkbox';box.checked=on;l.append(' '+title);return box;
  }
  const checks=groups.map(g=>tick(mixed,g.name,true));
  const round=select('Ronda de partida',Array.from({length:6},(_,i)=>'Ronda '+(i+1)));
  if(dailyOnly)round.parentElement.hidden=true;
  const count=select('Número de retos',['3','5','10']);count.value=1;
  const type=select('Cómo responder',['Con opciones','Con dos opciones cuando sea posible','Respuesta escrita']);
  const big=tick(dialog,'Letra grande y más espacio');
  const key=tick(dialog,'Añadir solucionario en página aparte');
  const status=node(dialog,'p');status.setAttribute('role','status');
  group.onchange=()=>{
    mixed.hidden=group.value!=='8';round.disabled=group.value==='0';
    count.options[2].disabled=round.disabled;
    if(!mixed.hidden)count.value='2';
    if(round.disabled&&count.value==='2')count.value='1';
  };
  group.onchange();
  const bar=node(dialog,'div','','line');
  button(bar,'Cancelar',()=>dialog.close());
  button(bar,'Imprimir o guardar PDF',()=>{
    const chosen=group.value==='8'?groups.filter((_,i)=>checks[i].checked):[groups[Number(group.value)-1]];
    if(!chosen.length){status.textContent='Marca al menos un taller.';return;}
    const size=[3,5,10][Number(count.value)];
    if(chosen.length>size){
      status.textContent='Has elegido '+chosen.length+' talleres. Aumenta el número de retos o selecciona menos talleres.';return;
    }
    const items=Array.from({length:size},(_,i)=>group.value==='0'?day.items[i]:
      chosen[i%chosen.length].items[(5*Number(round.value)+Math.floor(i/chosen.length))%30]);
    const pages=node(root,'div','','sheets caseSheets'+(big.checked?' largePrint':''));
    const title=group.value==='0'?'Reto del día · '+day.key.split('-').reverse().join('/'):group.value==='8'?'Detectives de lectura':group.selectedOptions[0].text+' · Ronda '+(Number(round.value)+1);
    const sheet=node(pages,'section');
    node(sheet,'h2',title);
    node(sheet,'p','Nombre ___________________________________   Fecha ______________');
    const solutions=[];
    items.forEach((item,i)=>{
      const box=node(sheet,'div','','item');
      node(box,'h3',(i+1)+'. '+item.text);
      node(box,'p',item.q);
      const opts=item.answers.slice(0,!item.slots&&type.value==='1'?2:undefined);
      if(type.value!=='2'){
        for(let j=opts.length-1;j>0;j--){
          const k=Math.floor(Math.random()*(j+1));[opts[j],opts[k]]=[opts[k],opts[j]];
        }
        node(box,'p',opts.map((a,j)=>item.slots?String.fromCharCode(65+j)+') '+a:'□ '+a).join('     '));
      }
      if(item.slots)for(const slot of item.slots)node(box,'div',slot+' __________________________','ruled');
      else if(type.value==='2'){node(box,'div','','ruled');node(box,'div','','ruled');}
      if(item.parts)node(box,'p','Subraya dos pistas que apoyen tu respuesta.');
      solutions.push((i+1)+'. '+(item.slots?item.slots.map((s,j)=>s+' → '+item.answers[j]).join(' · '):item.answers[0])+
        (item.parts?' · '+item.parts[1]+' / '+item.parts[3]:''));
    });
    if(key.checked){
      const solution=node(pages,'section');node(solution,'h2','Solucionario · '+title);
      solutions.forEach(s=>node(solution,'p',s));
    }
    dialog.close();
    try{window.print();}finally{pages.remove();}
  },'major');
  dialog.showModal();
};
