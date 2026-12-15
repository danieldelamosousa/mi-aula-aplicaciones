(() => {
  'use strict';
  const stories=window.Lecturas;
  const labels=['Localiza','Deduce','Palabras en contexto','Relaciona','Interpreta','Resume','Busca pruebas','Opina y crea'];
  const colors=['#ffe9b7','#d6f2e5','#f8dfeb','#dce9ff','#fff1bb','#f6dfd3','#d8f1fa','#e9e1ff'];
  const drawings={
    book:'<path fill="#9277cc" d="M14 26l66 10 66-10v72l-66 10-66-10Z"/><path fill="#fffdf5" d="M23 15Q52 10 80 28Q107 10 137 15v74Q107 84 80 101Q52 84 23 89Z"/><path d="M80 28v73M36 35l29 6M36 48l29 6M36 61l18 4"/><path fill="#fa8869" d="M98 19v41l10-9 10 5V14Z"/>',
    bell:'<circle cx="80" cy="21" r="9" fill="#e7914d"/><circle cx="80" cy="87" r="13" fill="#e7914d"/><path fill="#ffc549" d="M35 88Q50 73 50 54a30 30 0 0 1 60 0q0 20 15 34ZM43 79h74"/><path d="M61 49q2-9 11-12M28 34l9 8M19 54l12 2M132 34l-9 8M141 54l-12 2"/>',
    sun:'<circle fill="#ffc949" cx="70" cy="52" r="28"/><path d="M70 11v-6M70 93v6M29 52h-8M111 52h9M40 22l-5-5M40 82l-5 5M100 22l5-5M100 82l5 5"/><path fill="white" d="M108 45a9 9 0 0 1 18 0v34a16 16 0 1 1-18 0Z"/><path stroke="#e35748" stroke-width="8" d="M117 66v26"/>',
    radio:'<path d="M49 41l74-32"/><rect x="22" y="34" width="116" height="65" rx="13" fill="#f5896c"/><circle cx="57" cy="67" r="23" fill="white"/><circle cx="57" cy="67" r="13" fill="#945bb2"/><path d="M93 51h31M93 61h31"/><circle cx="100" cy="82" r="7" fill="#ffe185"/><circle cx="121" cy="82" r="7" fill="#ffe185"/>',
    train:'<path d="M16 99h128"/><path fill="#4884d5" d="M35 81V27h51v25h42v29Z"/><path fill="#f78660" d="M28 28v-9h65v9ZM100 52V33h18v19Z"/><path fill="white" d="M45 37h27v20H45Z"/><circle cx="60" cy="84" r="15" fill="#ffc443"/><circle cx="110" cy="87" r="12" fill="#ffc443"/>',
    bee:'<path fill="white" d="M78 53C15 32 64-12 78 53C101-15 145 38 78 53Z"/><ellipse fill="#ffbf3a" cx="78" cy="67" rx="42" ry="26"/><path stroke-width="10" d="M60 46v42M80 47v40"/><path d="M36 66l-10 4 11 4M102 43l9-15M112 49l16-9"/><circle cx="103" cy="63" r="3" fill="#213954"/>',
    theatre:'<path fill="#ffe18b" d="M28 31h104v66H28z"/><path fill="#ea7663" d="M20 17h120v85h-23l-9-33Q86 59 80 27Q74 59 52 69l-9 33H20Z"/><path d="M20 65l32 4M140 65l-32 4M30 30q4 22 17 26M130 30q-4 22-17 26"/><path fill="white" d="M80 48l6 12 13 3-10 9 3 14-12-7-12 7 3-14-10-9 13-3Z"/>',
    drop:'<ellipse fill="#fff" cx="80" cy="96" rx="53" ry="10"/><path fill="#53b9eb" d="M80 9C64 36 49 47 49 64a31 31 0 0 0 62 0C111 47 96 36 80 9Z"/><path stroke="white" stroke-width="6" d="M62 65q0 10 9 14"/>',
    bike:'<circle cx="39" cy="76" r="24" fill="white"/><circle cx="123" cy="76" r="24" fill="white"/><path stroke="#236a60" stroke-width="6" d="M39 76l22-33 17 33H39M78 76l30-33H61M123 76l-21-51h15M61 43l-6-13M46 30h18"/><path fill="#ffca55" d="M117 25l19-14v20Z"/>'
  };
  const art=id=>'<svg aria-hidden="true" viewBox="0 0 160 116" fill="none" stroke="#24304c" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">'+drawings[id]+'</svg>';
  function node(parent,tag,text='',cls=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
  }
  function button(parent,text,fn,cls=''){
    const b=node(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
  }
  const catalog={genre:'Todas',theme:'Todos',status:'Todas',level:1,search:''};
  const recorded=()=>new URLSearchParams(location.search).has('aula');
  const storage=key=>{try{return JSON.parse(sessionStorage.getItem('club37-'+key)||'{}')}catch{return {}}};
  const persist=(key,data)=>{try{sessionStorage.setItem('club37-'+key,JSON.stringify(data));return true}catch{return false}};
  const stars=storage('stars');
  function select(parent,title,values,i,change){
    const l=node(parent,'label',title),s=node(l,'select');
    values.forEach((v,j)=>s.add(new Option(v,j)));s.selectedIndex=i;s.onchange=()=>change(s.selectedIndex);return s;
  }
  function shelf(root){
    root.replaceChildren();
    button(root,'← Club de lectura',()=>window.Club.home(root),'back');
    node(root,'h1','Biblioteca · '+stories.length+' lecturas');
    const filters=node(root,'div','','filters37');
    for(const [key,title,values] of [
      ['genre','Tipo',['Todas',...new Set(stories.map(b=>b.genre))]],
      ['theme','Tema',['Todos',...new Set(stories.map(b=>b.theme))]],
      ['status','Mi estantería',recorded()?['Todas','Favoritas']:['Todas','Favoritas','Pendientes','Empezadas','Terminadas']]
    ])select(filters,title,values,values.indexOf(catalog[key]),i=>{catalog[key]=values[i];paint()});
    select(filters,'Versión',['Apoyo lector','3.º','4.º'],catalog.level,i=>catalog.level=i);
    const search=node(filters,'input');search.placeholder='Buscar título o lugar';search.setAttribute('aria-label',search.placeholder);
    search.value=catalog.search;search.oninput=()=>{catalog.search=search.value;paint()};
    if(!recorded())node(root,'small','Favoritos, progreso y borradores se conservan en esta pestaña hasta que la cierres.');
    const total=node(root,'p'),grid=node(root,'div','','library');
    function paint(){
      grid.replaceChildren();
      const norm=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      stories.forEach((s,i)=>{
        const state=recorded()?{}:storage(s.id);
        const status=state.finished?'Terminadas':state.started?'Empezadas':'Pendientes';
        if(catalog.genre!=='Todas'&&catalog.genre!==s.genre||catalog.theme!=='Todos'&&s.theme!==catalog.theme)return;
        if(catalog.status==='Favoritas'?!stars[s.id]:catalog.status!=='Todas'&&catalog.status!==status)return;
        if(!norm(s.title+' '+s.short.join(' ')).includes(norm(catalog.search)))return;
        const card=node(grid,'div','','volume37');
        function enter(resume){
          const ref=resume?state:{version:catalog.level,started:true};
          if(!recorded())persist(s.id,ref);
          read(root,{book:s,recorded:recorded(),state:ref,save:()=>{if(!recorded())persist(s.id,ref)}});
        }
        const b=button(card,'',()=>enter(status==='Empezadas'));
        const cover=node(b,'span','','cover');cover.style.background=colors[i%colors.length];
        if(s.icon)cover.textContent=s.icon;else cover.innerHTML=art(s.id);
        const box=node(b,'span','','blurb');
        node(box,'span',s.genre,'kicker');node(box,'b',s.title);
        node(box,'strong',status==='Empezadas'?'Continuar →':state.finished?'✓ Volver a leer':'Leer →');
        const row=node(card,'div','','line');
        button(row,stars[s.id]?'★ Favorita':'☆ Favorita',()=>{stars[s.id]=!stars[s.id];persist('stars',stars);paint()},'mini').setAttribute('aria-pressed',String(!!stars[s.id]));
        if(status==='Empezadas')button(row,'Reiniciar',()=>{if(confirm('¿Empezar de nuevo y borrar el borrador de esta lectura?'))enter(false)},'mini');
      });
      total.textContent=grid.children.length+' lecturas disponibles';
    }
    paint();window.scrollTo(0,0);
  }
  function documentView(place,b){
    const labels={Correo:['Correspondencia','Mensaje','Despedida'],Noticia:['Titular','Desarrollo','Cierre'],Formulario:['Datos','Opciones','Entrega'],Instrucciones:['Materiales','Preparación','Resultado'],Aviso:['Convocatoria','Condiciones','Información final']};
    if(b.genre==='Relato'&&b.icon){
      const route={
        club1:['Zaragoza','Ribera del Ebro','Muelle'],club2:['Madrid','Estación','Mostrador'],
        club3:['Marruecos','Dunas','Lugar de descanso'],club4:['París','Puente','Músico'],
        club5:['Costa Rica','Playa','Orilla'],club6:['Ámsterdam','Carril bici','Acera'],
        club7:['Kioto','Festival','Campo de vuelo'],club8:['Zaragoza','Tren','Huesca'],
        club9:['Fuente','Librería','Arco'],club10:['Hotel','Fuente','Hotel'],club11:['Aldea','Sendero','Mirador']
      }[b.id];
      if(route){
        const trail=node(place,'details','','document37');node(trail,'summary','Cuaderno de viaje · ruta ilustrada');
        const row=node(trail,'div','','route37');
        route.forEach((v,i)=>{if(i)node(row,'span','→');node(row,'b',['📍',b.icon,'🏁'][i]+' '+v)});
      }
      return;
    }
    if(!labels[b.genre])return;
    const doc=node(place,'div','','document37');
    if(b.genre==='Aviso'){
      const posters={
        'Noche de estrellas':['Viernes · 21 h','Patio escolar','30 plazas · Gratis'],
        'Concurso de marcapáginas':['Hasta el miércoles','Biblioteca','Un diseño por persona'],
        'Intercambio de juguetes':['Sábado · 10–12 h','Plaza del mercado','Sin dinero'],
        'Carrera solidaria':['Domingo · 11 h','Salida del parque','Aporta un alimento']
      };
      if(posters[b.title]){doc.classList.add('poster37');for(const line of posters[b.title])node(doc,'strong',line);return}
    }
    if(b.genre==='Instrucciones'){
      const kits=['🍎 🍐 🍊 🥣','🪴 🫘 💧','📄 ✏️ 🐟','🍋 🍋 🫗','🗺️ ✏️ ❌','🧶 🍂 📦'];
      node(doc,'div',kits[Number(b.id.slice(4))-43]||'','kit37');
    }
    if(b.id==='theatre'){
        node(doc,'b','Ficha de elección · Equipo y horario');
        for(const text of ['Luces','Decorados']){
          const label=node(doc,'label'),field=node(label,'input');field.type='radio';field.name='team37';label.append(text+' ');
        }
      }
    if(b.genre==='Noticia')doc.classList.add('news37');
    if(b.genre==='Correo'){
      const people={'Un paquete que zumba':['Leo','Elsa'],'Desde Lisboa':['Vera','Dani'],'Una petición al museo':['3.º','Museo'],'Postal desde Tenerife':['Sara','Abuela'],'Un guante perdido':['Elena','Equipo'],'Invitación al ensayo':['Equipo de música','Familias']};
      const pair=people[b.title];
      if(pair)node(doc,'p','De · '+pair[0]+'   →   Para · '+pair[1]);
      node(doc,'strong','Asunto · '+(b.id==='bee'?'La caja del huerto':b.title));
    }else if(b.genre==='Formulario'){
      const tables={'Horario de la piscina':[['Lunes','16–17 h'],['Miércoles','17–18 h'],['Viernes','18–19 h']],'Talleres de verano':[['Teatro','Martes · 10 h'],['Pintura','Martes · 10 h'],['Música','Jueves · 11 h']],'Reserva para la excursión':[['Mañana','10 h'],['Tarde','16 h']],'Carné de lector':[['Correo electrónico',''],['En papel','']]};
      if(tables[b.title]){
        node(doc,'strong','Ensaya tu elección con datos inventados');
        const table=node(doc,'table');
        for(const [a,t] of tables[b.title]){
          const tr=node(table,'tr'),l=node(node(tr,'td'),'label'),input=node(l,'input');input.type=b.title==='Talleres de verano'?'checkbox':'radio';input.name='trial';
          l.append(' '+a);node(tr,'td',t);
        }
      }
    }else node(doc,'b',b.genre==='Noticia'?'El periódico de clase · Noticias de ficción':b.genre==='Aviso'?'Tablón escolar':'Pasos del taller');
  }

  function sheets(root,book,paragraphs,order){
    const pages=node(root,'div','','sheets');
    const page=node(pages,'section');
    node(page,'h2',book.title);
    node(page,'p','Nombre ____________________________________    Fecha ______________');
    node(page,'p','Antes de leer · '+book.before);
    paragraphs.forEach((p,i)=>node(page,'p',(i+1)+'. '+p));
    const space=(parent,title,n)=>{
      const box=node(parent,'div','','item');node(box,'h3',title);
      for(let i=0;i<n;i++)node(box,'div','','ruled');
    };
    space(page,book.write[0][0],5);
    const second=node(pages,'section');node(second,'h2',book.title+' · Busca pistas');
    book.questions.forEach((q,i)=>{
      const box=node(second,'div','','item');node(box,'h3',(i+1)+'. '+q.q);
      order[i].forEach(a=>node(box,'div','□  '+a));
    });
    space(second,book.write[1][0],3);space(second,book.write[2][0],4);
    window.print();pages.remove();
  }
  function read(root,{book,plan,state={},save=()=>{},finish,recorded=false}){
    const pref=plan||window.Aula?.readingSupport||{};
    const run=(target,options)=>window.openDetectives(target,{node,button,art,colors,shelf},options);
    if(plan?.workshop)return run(root,{plan,state,save,finish});
    book=book||stories.find(s=>s.title===plan.topic)||stories[0];
    const total=Math.min(5,plan?.count||5);
    const n=total+3, mode='Lectura · '+book.title;
    state.index??=0;state.errors??=0;
    state.version??=pref.simple||pref.level>0&&pref.level<=2?0:+pref.level===4?2:1;
    state.easy??=book.full.map(()=>state.version===0);
    state.focus??=!!pref.simple;
    state.pause??=!!plan?.pause;
    state.deepen??=!!plan?.deepen;
    const anchors={
      bell:/relojero|cajón|toldo|varilla|rama/gi,sun:/termómetro|tiempo|bancos?|árbol|asiento[s]?/gi,
      radio:/cartas?|programa|entrevista|volumen|altavoz/gi,train:/taller|tarjeta|plazas|sala|exposición/gi,
      bee:/Elsa|caja|malla|abejas|entrenando/gi,theatre:/viernes|pinceles|delantal|firma|tarjeta|bastidores/gi,
      drop:/agua|plato[s]?|vapor|tapa|grietas/gi,bike:/almendro|cadena|cinta|grasa|manillar/gi
    };
    state.seed??=Math.floor(Math.random()*99999);
    state.first??=0;state.solved??=0;
    const texts=()=>book.full.map((p,i)=>{
      if(state.easy[i])return state.version===0?book.support[i]:book.short[i];
      if(state.version===2&&i===2)return p+(book.detail?'\n\nOtra mirada · '+book.detail:'')+'\n\n'+book.challenge+(book.word?' Relaciona tu respuesta con el significado de «'+book.word+'» en esta lectura.':'');
      return p;
    });
    const order=book.questions.map((_,i)=>window.Retos.make({app:'lectura',topic:book.title,choices:pref.choices||3},i,state.seed).options);
    const replies=state.replies??=[];
    state.drafts??={};state.notes??={};

    const level=()=>state.easy.every(Boolean)?'Frases cortas':state.easy.some(Boolean)?'Lectura combinada':state.version===2?'4.º':'3.º';
    function exit(){
      if(finish)return finish();
      shelf(root);
    }
    root.replaceChildren();
    const tools=node(root,'div','','line');
    if(!plan){
      button(tools,'← Lecturas',()=>{
        if(recorded&&state.index<n&&(state.index||root.querySelector('textarea')?.value)&&!confirm('¿Volver a la biblioteca? Perderás el avance en pantalla.'))return;
        exit();
      });
      button(tools,'Imprimir ficha',()=>sheets(root,book,texts(),order));
    }else{
      node(tools,'b',plan.title);node(tools,'strong').id='remaining';
    }
    const split=node(root,'div','','split'),paper=node(split,'article','','paper');
    node(paper,'span',book.genre,'kicker');node(paper,'h1',(book.icon?book.icon+' ':'')+book.title);
    documentView(paper,book);
    if(!plan)select(paper,'Versión',['Apoyo lector','3.º','4.º'],state.version,i=>{
      state.version=i;state.easy=book.full.map(()=>i===0);display();save()
    });
    const options=node(paper,'div','','line');options.style.marginBlock='12px';
    const focus=button(options,'Por párrafos',()=>{state.focus=!state.focus;display();save();},'mini');
    button(options,'Ir a la actividad ↓',()=>move(panel),'mini jump');
    const text=node(paper,'div'),nav=node(paper,'div','','line');
    const panel=node(split,'section','','paper question');
    panel.setAttribute('aria-label','Actividades');
    let paragraph=0,highlight=-1;
    function move(el){el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start'});}
    function display(){
      focus.setAttribute('aria-pressed',String(!!state.focus));
      focus.textContent=state.focus?'Ver todo':'Por párrafos';
      text.replaceChildren();nav.replaceChildren();
      texts().forEach((p,i)=>{
        if(state.focus&&i!==paragraph)return;
        if(state.pause&&!state.paused&&i===2)return;
        const section=node(text,'div','','section'+(highlight===i?' focus':''));
        const row=node(section,'div','','line');
        node(row,'span','Párrafo '+(i+1)+' de 3','minor');
        const b=button(row,state.easy[i]?'Ver original':'Frases cortas',()=>{
          state.easy[i]=!state.easy[i];save();display();
          text.querySelector('[data-part="'+i+'"]').focus({preventScroll:true});
        },'mini');
        b.dataset.part=i;b.setAttribute('aria-pressed',String(state.easy[i]));
        b.setAttribute('aria-label',b.textContent+' · párrafo '+(i+1));
        if(book.genre==='Instrucciones')node(section,'b',['1 · Prepara','2 · Sigue los pasos','3 · Termina'][i]);
        const body=node(section,'p',p,'prose37');body.dataset.aulaRead=String(i+1);
        if(highlight===i&&state.step>=2){
          body.replaceChildren();let last=0;
          for(const m of p.matchAll(anchors[book.id]||new RegExp(book.word,'gi'))){
            body.append(p.slice(last,m.index));node(body,'mark',m[0]);last=m.index+m[0].length;
          }
          body.append(p.slice(last));
        }
      });
      if(state.focus){
        const go=d=>{paragraph+=d;display();move(text);};
        button(nav,'← Anterior',()=>go(-1),'mini').disabled=paragraph===0;
        button(nav,'Siguiente →',()=>go(1),'mini').disabled=paragraph===2||(state.pause&&!state.paused&&paragraph===1);
      }
    }
    function start(){
      node(panel,'span','Antes de leer','kicker');
      node(panel,'h2',book.before).dataset.aulaRead='4';
      node(panel,'p','Piensa en una respuesta. Después lee el texto y comprueba tu idea.');
      node(panel,'p','Puedes cambiar solo el párrafo que quieras con «Frases cortas».','minor');
      node(panel,'p',total+' preguntas para comprobar y 3 para escribir. '+(recorded?'Tu docente podrá revisar lo que escribas.':'En práctica libre tus respuestas se quedan en esta pantalla.'),'minor');
      if(!plan){
        for(const [key,title] of [['proof','Demuestra tu respuesta · localizar pruebas en el texto'],['pause','Pausa de detective tras el segundo párrafo'],['deepen','Reto final de interpretación']]){
          const label=node(panel,'label','','caseToggle');
          const input=node(label,'input');input.type='checkbox';input.checked=state[key];
          input.onchange=()=>{
            state[key]=input.checked;save();
            if(state.pause)paragraph=Math.min(paragraph,1);
            display();
          };
          label.append(' '+title);
        }
      }else{
        if(state.pause)node(panel,'p','Lee hasta el segundo párrafo. Resuelve la pausa para descubrir el final.');
        if(state.deepen)node(panel,'p','Al terminar podrás resolver un reto de interpretación.');
      }
      button(panel,'Empezar las preguntas →',()=>{state.reading=true;save();exercise();},'major');
    }
    function exercise(){
      const i=state.index;
      panel.replaceChildren();
      highlight=-1;
      const midway=state.pause&&!state.paused&&i===0;
      const ending=state.deepen&&!state.deepened&&i>=n;
      if(midway||ending){
        paragraph=midway?1:2;display();
        state.extra??={};
        const title=midway?'Tras el párrafo 2':'Para profundizar';
        run(panel,{plan,inline:window.Missions.links[book.id][midway?0:1],state,progress:state.extra,save,title,finish:()=>{
          if(midway)state.paused=true;else state.deepened=true;
          paragraph=2;state.extra={};save();exercise();
        }});
        move(panel);return;
      }
      display();
      if(i>=n){
        state.finished=true;save();
        node(panel,'span','Lectura terminada','kicker');
        node(panel,'h2',state.solved+' de '+total+' preguntas resueltas');
        node(panel,'p',state.first+' al primer intento sin pista. Las tres respuestas escritas se revisan aparte.');
        if(recorded)node(panel,'p','Antes de salir, comprueba el estado del guardado en la barra superior.');
        const recap=node(panel,'details');
        node(recap,'summary','Repasar mis respuestas');
        book.questions.slice(0,total).forEach(q=>{node(recap,'b',q.q);node(recap,'p',q.answer,'reply');});
        replies.forEach((v,j)=>{node(recap,'b',book.write[j][0]);node(recap,'p',v,'reply');});
        button(panel,finish?'Terminar tarea':'Elegir otra lectura',exit,'major');
        move(panel);return;
      }
      const open=i>=total,j=i-total;
      const title=open?book.write[j][0]:book.questions[i].q;
      const stage=labels[open?5+j:i];
      if(pref.visual&&!open){
        const map=node(panel,'div','','caseMap');
        map.setAttribute('aria-label','Dónde buscar');
        for(let part=0;part<3;part++){
          const tag=node(map,'span','¶ '+(part+1));
          if(part===book.questions[i].at&&(!plan||plan.hints)){
            tag.classList.add('mapActive');tag.textContent+=' · Busca aquí';
          }
        }
      }
      const progress=node(panel,'progress');progress.max=n;progress.value=i+1;
      progress.setAttribute('aria-label','Actividad '+(i+1)+' de '+n);
      node(panel,'span',(i+1)+' de '+n+' · '+stage,'kicker');
      node(panel,'h2',title).dataset.aulaRead='4';
      const task=mode+' · '+stage;
      const resume=plan?{id:'lectura-'+state.seed+'-'+i,assisted:!!state.step}:null;
      Aula.begin(task,book.title+' · '+title,level(),resume);Aula.activate(task);
      if(pref.visual&&!open&&(!plan||plan.hints)&&!state.step){Aula.hint(task);state.step=1;save();}
      plan?.readAloud?.(title);
      function advance(solved){
        if(!open&&solved){
          state.solved++;
          if(!state.errors&&!state.step)state.first++;
        }
        state.index++;state.errors=0;state.step=0;save();
        if(plan)Aula.completed=Math.min(total,state.index);
      }
      if(open){
        if(j===0){
          const guide=node(panel,'details','','outline37');node(guide,'summary','Organiza tu resumen');
          ['Palabras clave',...book.organizer,'Idea principal'].forEach((prompt,k)=>{
            const label=node(guide,'label',prompt),line=node(label,'input');
            line.value=state.notes[k]||'';line.oninput=()=>{state.notes[k]=line.value;save()};
          });
        }
        const field=node(panel,'textarea');field.value=state.drafts[j]||'';
        field.maxLength=1000;field.setAttribute('aria-label',title);
        field.placeholder='Escribe aquí tus ideas…';
        const help=node(panel,'div','','line');
        if(!plan||plan.hints)button(help,'Una idea para empezar',()=>{
          Aula.hint(task);state.step=1;save();
          msg.textContent=book.write[j][1];field.focus();
        },'mini');
        const count=node(help,'span','0 / 1000','minor');
        count.textContent=field.value.length+' / 1000';
        field.oninput=()=>{count.textContent=field.value.length+' / 1000';state.drafts[j]=field.value;save()};
        const msg=node(panel,'div','','message');msg.setAttribute('role','status');
        node(panel,'p','Relee tu respuesta antes de continuar. '+(recorded?'La revisará tu docente.':'Podrás repasarla al final.'),'minor');
        button(panel,recorded?'Enviar y continuar →':'Continuar →',()=>{
          const answer=field.value.trim();
          if(!answer){msg.textContent='Escribe tu respuesta para continuar.';field.focus();return;}
          if(!Aula.written&&recorded){msg.textContent='Actualiza la página para poder enviar la respuesta.';return;}
          replies[j]=answer;Aula.written?.(task,answer);advance(false);exercise();
        },'major');
      }else{
        const q=book.questions[i],answers=node(panel,'div','','answers');
        const msg=node(panel,'div','','message');msg.setAttribute('role','status');
        const tools=node(panel,'div','','line');
        const clue=button(tools,'Pista',()=>{
          state.step=Math.min(3,(state.step||0)+1);save();Aula.hint(task);
          highlight=paragraph=q.at;display();
          msg.textContent='Párrafo '+(paragraph+1)+' · '+q.hint;
          clue.textContent='Otra pista';
          if(state.step>=2&&text.querySelector('mark'))msg.textContent+=' Fíjate en las palabras marcadas.';
          if(state.step>=3){
            const left=[...answers.children].filter(b=>!b.disabled&&!b.hidden);
            if(left.length>2)left.find(b=>b.textContent!==q.answer).hidden=true;
            msg.textContent+=' Compara las opciones restantes.';clue.hidden=true;
          }
        },'mini');
        clue.hidden=!!plan&&!plan.hints;
        const solution=button(tools,'Ver solución',()=>{Aula.reveal(task);complete(false);},'mini');
        solution.hidden=true;
        const next=button(panel,'Continuar →',exercise,'major');next.hidden=true;
        function complete(ok){
          for(const b of answers.children)b.disabled=true;
          clue.hidden=solution.hidden=true;next.hidden=false;
          msg.textContent=ok?'✓ ¡Bien! '+q.answer:'Solución · '+q.answer+'. Revisa el párrafo '+(q.at+1)+'. '+q.hint;
          msg.classList.toggle('ok',ok);
          advance(ok);next.focus();
        }
        for(const a of order[i]){
          const choice=button(answers,a,()=>{
            const right=a===q.answer;
            Aula.attempt(task,right,a);
            if(right){
              choice.classList.add('correct');
              if(state.proof&&[0,2,3].includes(i)){
                for(const b of answers.children)b.disabled=true;
                clue.hidden=solution.hidden=true;
                const proofTask=mode+' · Evidencia '+(i+1);
                const ask='Busca el fragmento que ayuda a responder.';
                msg.textContent='✓ Ahora demuestra tu respuesta.';
                Aula.activate(proofTask);Aula.begin(proofTask,ask+' '+q.q,level());
                const pane=node(panel,'div','','proof37');node(pane,'strong',ask);
                const parts=book.word?book.short:texts().map(p=>p.split('\n\n')[0]);
                const excerpts=parts.map((p,n)=>{
                  const split=p.match(/[^.!?]+[.!?]?/g)||[p];
                  const match=book.word&&i===2?split.find(x=>x.toLowerCase().includes(book.word.toLowerCase())):null;
                  const snippet=book.word?(match||p.split(/\s+/).slice(-12).join(' ')):p;
                  return {snippet,n};
                });
                for(const {snippet,n} of excerpts){
                  const b=button(pane,snippet,()=>{
                    const ok=n===q.at;Aula.attempt(proofTask,ok,snippet);b.disabled=true;
                    if(ok){pane.remove();complete(true);msg.textContent='✓ Prueba encontrada en el párrafo '+(n+1)+'.'}
                    else{state.errors++;msg.textContent='Vuelve a leer la pregunta. Busca otra prueba.'}
                  },'mini');
                }
                move(pane);
              }else complete(true);
              return;
            }
            state.errors++;save();choice.disabled=true;choice.classList.add('tried');
            msg.textContent='Vuelve al texto y prueba otra opción.';
            if(pref.gradual&&!clue.hidden)clue.click();
            solution.hidden=!!plan&&!plan.reveal;
          });
          choice.dataset.aulaRead='5';
        }
      }
      button(panel,'↑ Volver al texto',()=>move(text),'mini jump');
      move(panel);
    }
    display();
    if(state.reading||state.index)exercise();else start();
    window.scrollTo(0,0);
  }
  window.Club={shelf,read,detectives:root=>window.openDetectives(root,{node,button,art,colors,shelf},{directory:true}),home:root=>window.openDetectives(root,{node,button,art,colors,shelf})};
})();
