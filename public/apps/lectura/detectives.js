(() => {
  'use strict';
  const shuffle=items=>{
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  };
  const icons=[
    '<circle cx="80" cy="56" r="44" fill="#fff"/><path d="M66 42a14 14 0 1 1 22 12q-8 4-8 13M80 79v2" stroke-width="8"/>',
    '<rect x="22" y="24" width="56" height="34" rx="8" fill="#ffca64"/><rect x="82" y="24" width="56" height="34" rx="8" fill="#fff"/><rect x="52" y="61" width="56" height="34" rx="8" fill="#98d4c2"/><path d="M38 40h22m39 0h22M69 78h22"/>',
    '<path d="m93 70 35 32q12 4 11-10l-36-32" fill="#f69767"/><circle cx="72" cy="48" r="38" fill="#fff"/><circle cx="72" cy="48" r="29" fill="#b9e8ff"/><path d="M54 46q1-12 15-15" stroke="#fff" stroke-width="7"/><path d="M20 74v20m-10-10h20M126 14v20m-10-10h20"/>',
    '<circle cx="80" cy="57" r="44" fill="#9cdaf6"/><path fill="#94d5a5" d="M44 32l17-12 19 10-10 15-14 3-5 16-14-12zM103 24l-14 13 9 10 20-7ZM71 65l15-9 24 11-17 19-16 5z"/>',
    '<circle cx="59" cy="57" r="35" fill="#ffd46a"/><circle cx="107" cy="61" r="34" fill="#fff"/><path d="M43 48v4m19-4v4M41 65q12 14 24 0M97 54v4m19-4v4M96 78q10-12 22 0"/>',
    '<path fill="#fff" d="M21 36h70V16l44 41-44 42V79H21z"/><path d="M41 58h4m12 0h4m12 0h4" stroke-width="8"/>',
    '<path fill="#ffcf77" d="M22 18h83v53H65L41 87V71H22z"/><path fill="#fff" d="M61 43h77v47h-18v15l-24-15H61z"/><path d="M78 60h40M78 73h22"/>'
  ];
  const picture=i=>'<svg aria-hidden="true" viewBox="0 0 160 116" fill="none" stroke="#263251" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+icons[i%7]+'</svg>';

  window.openDetectives=(root,{node,button,art,colors,shelf},config={})=>{
    const extended=config.directory&&window.Casos;
    const groups=extended||window.Detectives;
    let level=window.Aula?.readingSupport?.simple?0:1;
    const {plan,inline,save=()=>{},state={},finish:leave}=config;
    const pref=plan||window.Aula?.readingSupport||{};
    const day=window.Missions.daily();
    const daily={name:'Reto del día',items:day.items};
    function page(title,subtitle,back){
      root.replaceChildren();
      if(back)button(root,back[0],back[1],'back');
      const header=node(root,'header','','caseHeader');
      node(header,'span','Lengua  /  Segundo ciclo','kicker');
      node(header,'h1',title);
      node(header,'p',subtitle).dataset.aulaRead='1';
      window.scrollTo(0,0);
      return node(root,'div','','library');
    }
    function card(grid,i,title,detail,tag,cta,fn){
      const b=button(grid,'',fn);
      const cover=node(b,'span','','cover');
      cover.style.background=i===-1?'#e7e0ff':colors[i%7];
      cover.innerHTML=i===-1?art('book'):picture(i);
      const box=node(b,'span','','blurb');
      node(box,'span',tag,'kicker');node(box,'b',title);
      node(box,'small',detail);node(box,'strong',cta+' →');
    }
    function home(){
      const grid=page('El club de lectura','¿Te apetece leer una historia o resolver cinco retos?');
      grid.classList.add('doors');
      card(grid,-1,'Biblioteca','Lee a tu ritmo, cambia las frases de cada párrafo y escribe tus ideas.',window.Lecturas.length+' lecturas','Elegir lectura',()=>shelf(root));
      card(grid,2,'Detectives de palabras','Busca pruebas en el texto, une pistas y ordena lo que va a pasar.','7 talleres','Elegir taller',menu);
      card(grid,0,daily.name,'Resuelve cinco situaciones de talleres distintos. Cada día hay una nueva combinación.',day.key.split('-').reverse().join(' · '),'Empezar',()=>play(daily,0));
      button(root,'Preparar ficha imprimible',()=>window.Missions.print(root,node,button),'printCases');
    }
    function menu(){
      const grid=page(config.directory?'Detectives de lectura':'Detectives de palabras','Elige qué quieres investigar. Cada ronda tiene cinco retos.',config.directory?null:['← Club de lectura',home]);
      if(extended){
        const bar=node(root,'div','','line');grid.before(bar);
        ['Apoyo','3.º','4.º'].forEach((label,i)=>button(bar,label,()=>{level=i;menu();},level===i?'major':'').setAttribute('aria-pressed',String(level===i)));
        card(grid,-1,'Ronda mixta','Cinco habilidades diferentes en cada partida.','Mezcla','Empezar',()=>play({name:'Mixta',items:shuffle(groups).slice(0,5).map(g=>({...shuffle(g.items)[0],skill:groups.indexOf(g)})),custom:true},0));
      }
      groups.forEach((g,i)=>card(grid,i,g.name,g.description,'Taller '+(i+1),'Ver rondas',()=>rounds(g)));
    }
    function rounds(g){
      const grid=page(g.name,g.description,['← Talleres',menu]);
      grid.classList.add('rounds');
      for(let r=0;r<g.items.length/5;r++){
        const b=button(grid,'',()=>play(g,r));
        node(b,'span','Ronda '+(r+1));node(b,'small','Retos '+(5*r+1)+' – '+(5*r+5)+' →');
      }
    }
    function play(g,r){
      const errors=[], aids=[];
      const count=inline?1:Math.min(g.items.length,5,plan?.count||5);
      const progress=plan&&!inline?state:config.progress||{};
      let index=progress.caseIndex||0,first=progress.caseFirst||0,assisted=progress.caseHelp||0;
      const back=g.custom?menu:g===daily?home:()=>rounds(g);
      const tag=inline?config.title:g===daily?day.key.split('-').reverse().join('/'):'Ronda '+(r+1);
      const remember=()=>{Object.assign(progress,{caseIndex:index,caseFirst:first,caseHelp:assisted});save();};
      function layout(){
        root.replaceChildren();
        const bar=node(root,'div','','line');
        if(!leave)button(bar,g===daily?'← Club de lectura':'← Rondas',back);
        if(plan&&!inline)node(bar,'strong').id='remaining';
        node(bar,'b',g.name);
        node(bar,'span',tag,'kicker');
        const panel=node(root,'section','','casePanel');
        if(inline)root.scrollTop=0;else window.scrollTo(0,0);
        return panel;
      }
      function finish(){
        if(inline)return leave();
        const panel=layout();
        node(panel,'span',count+' de '+count+' retos completados','kicker');
        node(panel,'h1','¡Caso cerrado!');
        node(panel,'p','Al primer intento sin ayuda: '+first+' de '+count+'. Con pista o solución: '+assisted+'.');
        if(leave){button(panel,'Terminar tarea',leave,'major');return;}
        if(g===daily){button(panel,'Volver al club',home,'major');return;}
        if(extended){
          const replay=(name,items)=>play({name,items,custom:true},0);
          if(errors.length)button(panel,'Repasar fallos',()=>replay('Fallos',errors));
          if(aids.length)button(panel,'Repasar con ayuda',()=>replay('Con ayuda',aids));
          button(panel,'Otros casos similares',()=>replay('Más práctica',g.items.slice(5*r,5*r+count).map(x=>{
            const skill=x.skill??groups.indexOf(g);
            return {...shuffle(groups[skill].items.filter(y=>!g.items.slice(5*r,5*r+count).some(z=>z.text===y.text)))[0],skill};
          })));
        }
        if(r+1<g.items.length/5)button(panel,'Siguiente ronda →',()=>play(g,r+1),'major');
        button(panel,'Repetir ronda',()=>play(g,r));
        button(panel,'Elegir otro taller',menu);
      }
      function challenge(){
        let item=g.items[5*r+index];const source=item;
        const skill=item.skill??groups.indexOf(g);
        let retried=!!progress.retry,helped=!!progress.help;
        const checkpoint=()=>{progress.retry=retried;progress.help=helped;remember();};
        function stage(proof=false){
          const panel=layout();
          node(panel,'span','Reto '+(index+1)+' de '+count+(proof?' · Busca las pruebas':''),'kicker');
          const line=node(panel,'progress');line.max=count;line.value=index+1;line.setAttribute('aria-label','Reto '+(index+1)+' de '+count);
          if(extended&&level===0){
            const aid=node(panel,'div',item.visual||['❓','🧩','🔎','🌍','🙂 😟','⏳','💬'][skill],'caseVisual');aid.style.fontSize='2rem';
          }else if(pref.visual){
            const aid=node(panel,'div','','caseVisual');
            aid.insertAdjacentHTML('beforeend',picture(skill));
            node(aid,'b',proof?'Busca dos pistas distintas':groups[skill].name);
          }
          const passage=extended&&!item.parts?(level===0?item.short||item.text:level===2?(item.context||'')+item.text:item.text):item.text;
          const story=node(panel,'p',passage,'scene');story.dataset.aulaRead='1';
          const q=proof?'Toca una palabra clave de cada una de las dos pistas que justifican «'+item.answers[0]+'».':item.q;
          const h=node(panel,'h2',q);h.dataset.aulaRead='2';h.tabIndex=-1;h.focus({preventScroll:true});
          plan?.readAloud?.(item.text+' '+q);
          const area=node(panel,'div','','caseWork');
          const msg=node(panel,'p','','caseMsg');msg.setAttribute('role','status');
          const tools=node(panel,'div','','line');
          const mode='Detectives · '+groups[skill].name+(proof?' · Pruebas':'');
          const resume=plan?{id:['reto',state.seed,config.title||r,index,Number(proof)].join('-'),assisted:!!progress.hinted}:null;
          Aula.begin(mode,item.text+' '+q,tag,resume);Aula.activate(mode);
          let locked=false;
          function done(solution){
            locked=true;
            story.querySelectorAll('button').forEach(b=>b.disabled=true);
            area.querySelectorAll('button').forEach(b=>b.disabled=true);
            tools.replaceChildren();
            msg.textContent=solution?'Solución · '+solution:'✓ ¡Bien hecho!';
            const next=button(tools,item.repair?'Corregir la frase →':item.parts&&!proof?'Buscar las dos pistas →':inline?'Seguir leyendo →':index===count-1?'Ver resultado →':'Siguiente reto →',()=>{
              if(item.parts&&!proof){progress.proof=true;progress.hinted=false;checkpoint();return stage(true);}
              if(item.repair){
                item={...item,q:'Si quieres, escribe tu versión. Después elige una corrección.',answers:item.repair,repair:null,writing:true};progress.hinted=false;return stage();
              }
              if(retried)errors.push({...source,skill});
              if(helped)aids.push({...source,skill});
              if(!retried&&!helped)first++;
              if(helped)assisted++;
              index++;progress.proof=progress.help=progress.retry=progress.hinted=false;remember();
              if(plan&&!inline)Aula.completed=index;
              if(index===count)finish();else challenge();
            },'major');
            next.focus();
          }
          let step=0;
          const hint=button(tools,'Pista',()=>{
            helped=progress.hinted=true;checkpoint();Aula.hint(mode);
            step++;hint.textContent='Otra pista';
            if(step===1){
              story.classList.add('reread');
              msg.textContent='Vuelve a leer la situación. Piensa qué te pide la pregunta.';
              return;
            }
            if(step>=3){
              hint.hidden=true;
              if(proof){
                msg.textContent='Busca una palabra de «'+item.parts[1]+'» y otra prueba diferente.';
                story.querySelectorAll('button[data-clue="1"]').forEach(b=>b.classList.add('reread'));
              }else if(item.slots){
                msg.textContent='Coloca «'+item.answers[0]+'» en «'+item.slots[0]+'».';
              }else{
                const options=[...area.querySelectorAll('.alternative')].filter(b=>!b.disabled);
                if(options.length>2)options.find(b=>b.textContent!==item.answers[0]).hidden=true;
                msg.textContent='Lee las opciones que quedan y comprueba cuál encaja.';
              }
              return;
            }
            msg.textContent=proof?'Elige detalles que apoyen la respuesta. Descarta los que solo sitúan la escena.':
              item.slots?'Empieza por «'+item.slots[0]+'». Busca esa parte en el texto.':
              ['Fíjate en la palabra que pregunta. ¿Pide un lugar, una persona, un momento u otro dato?','',
               'Busca dos detalles que puedan tener la misma explicación.','Relaciona los detalles con una situación que conozcas.',
               'Piensa en lo que sabe o quiere el personaje en ese momento.','','Sustituye la expresión por cada opción. ¿Cuál encaja con la escena?','Prueba a sustituir el pronombre por cada nombre.','Compara el lugar y el plan con los de la primera frase.','Piensa en el problema y la solución.'][skill];
          });
          hint.id='hintDetectives';hint.hidden=!!plan&&!plan.hints;
          const answer=proof?[item.parts[1],item.parts[3]].join(' + '):item.slots?item.slots.map((s,i)=>s+' → '+item.answers[i]).join(' · '):item.answers[0];
          const reveal=button(tools,'Ver solución',()=>{helped=true;Aula.reveal(mode);done(answer);});
          reveal.hidden=true;
          function check(ok,value){
            if(locked)return;
            Aula.attempt(mode,ok,value);
            if(ok){
              const written=area.querySelector('textarea');
              if(written?.value.trim()){
                const version=mode+' · Mi propuesta';
                Aula.begin(version,item.text,tag);Aula.written(version,written.value);Aula.activate(mode);
                written.disabled=true;
              }
              return done();
            }
            retried=true;checkpoint();reveal.hidden=!!plan&&!plan.reveal;
            msg.textContent=proof?'Revisa si las dos pistas explican la respuesta.':item.slots?'Revisa la posición de las fichas. Puedes cambiarlas de sitio.':'Vuelve a leer la situación y prueba otra opción.';
            if(pref.gradual&&!hint.hidden)hint.click();
          }
          if(proof){
            story.replaceChildren();
            const selected=new Set();

            item.parts.forEach((s,i)=>{
              for(const token of s.split(/(\p{L}+|\d+)/u)){
                if(!/^[\p{L}\d]/u.test(token)||/^(el|la|los|las|un|una|de|del|con|se|su|sus|a|por|en|al|para|y|que|le|el|lo|sobre|desde|junto|sin|ha|hay|una|es|está|estaba|había|habían|muy|un|como|nos|me|mi|durante|o|han|seguía|sigue|también|cada|cuando|quién|dentro|tenía|vez|hacia)$/i.test(token)){
                  story.append(token);continue;
                }
                const word={token,part:i};
                const b=button(story,token,()=>{
                  if(locked)return;
                  if(selected.has(word))selected.delete(word);
                  else if(selected.size<2)selected.add(word);
                  else {msg.textContent='Toca una palabra marcada para cambiarla.';return;}
                  b.setAttribute('aria-pressed',selected.has(word));
                  msg.textContent=selected.size+' de 2 palabras marcadas.';
                },'fragment');
                b.dataset.clue=i;b.setAttribute('aria-pressed','false');

              }
            });
            button(area,'Comprobar pistas',()=>{
              if(selected.size!==2){msg.textContent='Elige una palabra de cada pista en el texto.';return;}
              const picked=[...selected];
              const ok=[1,3].every(i=>picked.some(w=>w.part===i));
              check(ok,picked.map(w=>w.token).join(' + '));
              if(ok){
                story.replaceChildren();
                item.parts.forEach((s,i)=>i%2?node(story,'mark',s):story.append(s));
              }else if(picked[0].part===picked[1].part&&picked[0].part%2){
                msg.textContent='Las dos palabras son de la misma pista. Busca otra prueba.';
              }
            },'major');
          }else if(item.slots){
            board(area,item,msg,check,()=>locked);
          }else{
            if(item.writing||extended&&level===2){
              const field=node(area,'textarea');field.placeholder=item.writing?'Mi propuesta (opcional)':'¿Qué detalle justifica tu respuesta? (opcional)';field.style.maxWidth='100%';
              field.setAttribute('aria-label',field.placeholder);
            }
            const extra=extended&&level===2&&!item.writing&&item.advanced&&!item.answers.includes(item.advanced);
            const options=(extended?level===0:Number(pref.choices)===2)?[item.answers[0],shuffle(item.answers.slice(1))[0]]:extra?[...item.answers,item.advanced]:item.answers;
            for(const a of shuffle(options)){
              const b=button(area,a,()=>{
                const ok=a===item.answers[0];
                b.classList.add(ok?'right':'miss');b.disabled=true;
                check(ok,a);
              },'alternative');
              b.dataset.aulaRead='3';
            }
          }
        }
        stage(!!progress.proof);
      }
      if(index>=count)finish();else challenge();
    }
    function board(area,item,msg,check,locked){
      node(area,'p',pref.simple?'Toca una ficha. Toca su lugar.':'Arrastra cada ficha o tócala y luego elige una casilla. Toca una ficha colocada para devolverla.');
      const tray=node(area,'div','','tray'),targets=node(area,'div','','targets');
      const values=item.answers.map(()=>null);
      let active=null,drag=null;
      function paint(){
        tiles.forEach((b,i)=>{
          b.disabled=values.includes(i);
          b.setAttribute('aria-pressed',active===i);
        });
        slots.forEach((b,i)=>{
          b.lastChild.textContent=values[i]===null?'Coloca aquí':item.answers[values[i]];
          b.classList.toggle('filled',values[i]!==null);
        });
      }
      function put(i,v){
        if(locked())return;
        if(v===null&&values[i]===null){msg.textContent='Elige antes una ficha.';return;}
        values[i]=v;active=null;msg.textContent='';paint();
      }
      const tiles=item.answers.map((a,i)=>{
        const b=button(tray,a,()=>{
          active=active===i?null:i;paint();
          msg.textContent=active===null?'':'Elige dónde colocar «'+a+'».';
        },'tile');
        b.draggable=true;
        b.ondragstart=e=>{
          if(b.disabled||locked()){e.preventDefault();return;}
          drag=i;e.dataTransfer.setData('text/plain',a);e.dataTransfer.effectAllowed='move';
        };
        b.ondragend=()=>{drag=null;slots.forEach(el=>el.classList.remove('over'));};
        return b;
      });
      const mix=shuffle(tiles);
      if(mix.length>2&&mix.every((t,i)=>t===tiles[i]))mix.push(mix.shift());
      tray.replaceChildren(...mix);
      const slots=item.slots.map((label,i)=>{
        const b=button(targets,'',()=>put(i,active),'slot');
        node(b,'strong',label);node(b,'span');
        b.ondragover=e=>{if(drag!==null){e.preventDefault();b.classList.add('over');}};
        b.ondragleave=()=>b.classList.remove('over');
        b.ondrop=e=>{e.preventDefault();if(drag!==null)put(i,drag);drag=null;b.classList.remove('over');};
        return b;
      });
      paint();
      button(area,'Comprobar',()=>{
        if(values.includes(null)){msg.textContent='Completa todas las casillas antes de comprobar.';return;}
        check(values.every((v,i)=>v===i),values.map(v=>item.answers[v]).join(' · '));
      },'major');
    }
    if(inline)return play({name:groups[inline.skill].name,items:[inline]},0);
    if(plan?.workshop)return play(groups[Number(plan.workshop)-1],Number(plan.round||1)-1);
    if(config.directory)menu();else home();
  };
})();
