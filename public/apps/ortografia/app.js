'use strict';
const $=id=>document.getElementById(id);
const MODES=document.getElementById('tab-accents')?['accents','capitals','points','letters','signs']:['ruta'];
let mode=MODES.length>1?'accents':'ruta',pointTool='seguido';
const prefs={ruta:'silabas',accents:'all',capitals:'progressive',points:'text',letters:'all',signs:'all'};
const sessions={},queues={},scores=new Map();
const standalone=MODES.length===1;
function bucket(m){return m+'|'+prefs[m]+(m==='ruta'?'|'+routeMode.value+'|'+course.value:'')}
const course=document.createElement('select'),routeMode=document.createElement('select');
if(standalone){
 const bar=document.createElement('div');bar.className='practice-tools';
 $('practice').closest('.topline').before(bar);
 for(const [select,label,names] of [[course,'Curso',['1.º','2.º','3.º','4.º']],[routeMode,'Práctica',['Paso a paso','Rápida','Máquina de tildes']]]){
   const l=document.createElement('label');l.textContent=label;
   names.forEach((v,i)=>select.add(new Option(v,i)));l.append(select);bar.append(l);
 }
 course.selectedIndex=2;
 course.onchange=()=>{routeMode.selectedIndex=0;pickRutaStage(['silabas','tonica','clasificar','reglas'][course.selectedIndex])};
 routeMode.onchange=()=>pickRutaStage(routeMode.selectedIndex===2?'reglas':prefs.ruta);
 window.routeSettings=()=>({grade:course.selectedIndex+1,kind:routeMode.selectedIndex});
 const map=document.createElement('details');map.innerHTML='<summary>Mapa de etapas · esta sesión</summary>';
 $('ruta-stages').before(map);map.append($('ruta-stages'));

}
const shuffle=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
function pool(m){if(m==='ruta')return window.RutaDUA.poolForStage(prefs.ruta);if(m==='accents')return WORDS.filter(d=>prefs[m]==='all'||d.type===prefs[m]);if(m==='capitals'){const base=[...CAPS,...(typeof generateCapsDynamic==='function'?generateCapsDynamic(12):[])];return base.filter(d=>prefs[m]==='progressive'||d.level===prefs[m]);}if(m==='letters')return LETTERS.filter(d=>prefs[m]==='all'||d.group===prefs[m]);if(m==='signs'){const dyn=typeof generateSignsDynamic==='function'?generateSignsDynamic(prefs[m],18):[];return dyn.length?dyn:SIGNS.filter(d=>prefs[m]==='all'||d.group===prefs[m]);}return POINTS.filter(d=>prefs[m]==='all'||(prefs[m]==='short'?d.paras.length===1:d.paras.length>1));}
function deckFor(m){
 if(m==='ruta'||m==='accents'&&prefs[m]==='all'){
   const src=pool(m),groups=[...new Set(src.map(d=>d.vocalKind||d.type))].map(k=>shuffle(src.filter(d=>(d.vocalKind||d.type)===k)));
   const deck=[];
   while(groups.some(g=>g.length))for(const g of shuffle(groups))if(g.length)deck.push(g.pop());
   return deck;
 }if(m==='capitals'&&prefs[m]==='progressive'){const p=pool(m);return [...shuffle(p.filter(d=>d.level==='sentence')),...shuffle(p.filter(d=>d.level==='text'))];}return shuffle(pool(m));}
function resetSession(m,keepScore=false){const previous=sessions[m];sessions[m]={deck:deckFor(m),index:0,score:keepScore&&previous?previous.score:0,round:previous?previous.round+1:1,missed:queues[bucket(m)]??=[]};initTask(m);}
const CAPS_TRAPS=new Set(['lunes','martes','miércoles','jueves','viernes','sábado','domingo','enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre','colegio','parque','biblioteca','libro','libros','casa','gato','perro','mapa','huerto','museo','calle','plaza','ciudad','maestra','abuelo','abuela','bicicleta','cuento','carta']);
function initTask(m){let s=sessions[m];s.d=s.deck[s.index];s.solved=false;s.revealed=false;s.attempts=0;s.hints=0;s.feedback='';s.feedbackKind='';s.recordedMiss=false;window.Aula?.begin(m==='ruta'?'ruta-'+prefs.ruta:m,m==='ruta'?(s.d.word||s.d.full):m==='accents'||m==='letters'?s.d.word:m==='signs'?s.d.full:s.d.title,prefs[m]);if(m==='ruta'){window.RutaDUA.initState(s,prefs.ruta);}else if(m==='accents'){s.letters=Array.from(bare(s.d.word));s.noAccent=false;s.classification='';}else if(m==='capitals'){s.tokens=s.d.text.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g);let trapCount=0;s.original=s.tokens.map(t=>{if(!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/.test(t))return t;let lower=t.toLocaleLowerCase('es');const shouldBeLower=t===lower;if(shouldBeLower&&CAPS_TRAPS.has(lower)&&trapCount<3){trapCount++;return initialUpper(lower);}return lower;});s.edited=[...s.original];}else if(m==='letters'||m==='signs'){s.picked='';}else{const model=makePointModel(s.d);s.tokens=model.tokens;s.slots=model.slots;s.paragraphs=model.paragraphs;s.placed=s.slots.map(()=> 'none');s.original=[...s.placed];}}
function initialUpper(t){return t.charAt(0).toLocaleUpperCase('es')+t.slice(1);}
function speakText(text,rate=0.88){if(!('speechSynthesis' in window)||!text)return;try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text));u.lang='es-ES';u.rate=rate;const voices=window.speechSynthesis.getVoices()||[];const v=voices.find(x=>/^es[-_]ES$/i.test(x.lang))||voices.find(x=>/^es/i.test(x.lang));if(v)u.voice=v;window.speechSynthesis.speak(u);}catch{}}
window.ortografiaSpeak=speakText;
function markMissed(m){const s=sessions[m];if(s.recordedMiss)return;s.recordedMiss=true;if(!s.missed.includes(s.d))s.missed.push(s.d);}
function setFeedback(text,kind=''){let s=sessions[mode];s.feedback=text;s.feedbackKind=kind;renderFeedback();}
function clearFeedback(){sessions[mode].feedback='';sessions[mode].feedbackKind='';renderFeedback();}
function renderFeedback(){const s=sessions[mode];$('feedback').replaceChildren();if(s.feedback){$('feedback').className='feedback filled'+(s.feedbackKind?' '+s.feedbackKind:'');let p=document.createElement('p');p.textContent=s.feedback;$('feedback').append(p);}else $('feedback').className='feedback';}
function renderSettings(){let options,lab;if(mode==='ruta'){lab='Etapa de la Ruta DUA';options=RUTA_STAGES.map(st=>[st.id,st.title]);}else if(mode==='accents'){lab='Palabras para practicar';options=[['all','Todas mezcladas'],['aguda','Solo agudas'],['llana','Solo llanas'],['esdrújula','Solo esdrújulas']];}else if(mode==='capitals'){lab='Oraciones o textos';options=[['progressive','Progresivo: oraciones → textos'],['sentence','Solo oraciones'],['text','Solo textos']];}else if(mode==='letters'){lab='Reglas para practicar';options=[['all','Las diez reglas'],['bv','Solo B y V'],['gj','Solo G y J'],['h','Solo H (hue-, hie-, hum-, intercalada, haber/hacer)'],['rr','Solo R y RR'],['lly','Solo LL y Y'],['dz','D y Z final'],['mp','M antes de P y B'],['cq','C, QU y K'],['cz','C y Z'],['gu','G, GU y GÜ']];}else if(mode==='signs'){lab='Signos para practicar';options=[['all','Todos mezclados (¿? ¡! , ; : —)'],['interrog','Interrogación (¿ ?) y exclamación (¡ !)'],['coma','Coma en listas (,) y dos puntos (:)'],['puntoycoma','Punto y coma (;) y coma (,)'],['raya','Raya en diálogos (—) y citas (:)']];}else{lab='Longitud del texto';options=[['text','Textos de 2–3 párrafos'],['short','Breves: 1 párrafo'],['all','Todos mezclados']];}$('practice-label').textContent=lab;$('practice').replaceChildren();options.forEach(([value,label])=>{let o=new Option(label,value,value===prefs[mode],value===prefs[mode]);$('practice').add(o);});}
function renderHelp(){if(mode==='ruta'||mode==='accents'){$('help-title').textContent='Escucha la sílaba tónica';$('help-body').innerHTML='<div class="rule"><strong>Esdrújulas</strong><p>Antepenúltima sílaba fuerte.<br><b>Siempre</b> llevan tilde.</p><p class="example"><u>mú</u>-si-ca</p></div><div class="rule"><strong>Llanas</strong><p>Penúltima sílaba fuerte.<br>Tilde si <b>no</b> acaban en n, s o vocal.</p><p class="example"><u>lá</u>-piz · <u>me</u>-sa</p></div><div class="rule"><strong>Agudas</strong><p>Última sílaba fuerte.<br>Tilde si acaban en <b>n, s o vocal</b>.</p><p class="example">ca-<u>fé</u> · re-<u>loj</u></p></div><div class="note-end">Usa los botones de arriba para cambiar entre minúsculas y mayúsculas o elegir el tipo de letra.</div>';}else if(mode==='capitals'){$('help-title').textContent='¿Cuándo usamos mayúscula?';$('help-body').innerHTML='<div class="rule"><strong>Al empezar</strong><p>La primera palabra de un texto empieza con mayúscula.</p><p class="example"><u>H</u>oy vamos al parque.</p></div><div class="rule"><strong>Después de punto</strong><p>La siguiente oración comienza con mayúscula.</p><p class="example">Llegamos. <u>A</u>brimos la puerta.</p></div><div class="rule"><strong>En nombres propios</strong><p>Personas, apellidos, lugares, nombres de animales o de calles.</p><p class="example"><u>M</u>arta · <u>Z</u>aragoza · <u>T</u>oby</p></div><div class="note-end">Los nombres comunes, los días de la semana y los meses suelen escribirse con minúscula: colegio, lunes, noviembre.</div>';}else if(mode==='letters'){$('help-title').textContent='Reglas clave de letras';$('help-body').innerHTML='<div class="rule"><strong>B / V · G / J</strong><p><b>b</b>: -bilidad, -aba, bibl-, bus-. <b>v</b>: tras n y -ave/-evo. <b>g</b>: geo-, -ger/-gir. <b>j</b>: -aje, -jería.</p></div><div class="rule"><strong>H · R / RR</strong><p><b>h</b>: hue-, hie-, hum-, haber/hacer e intercalada. <b>rr</b> entre vocales; una <b>r</b> tras l, n, s.</p></div><div class="rule"><strong>LL / Y · -D / -Z</strong><p><b>ll</b>: -illo/-illa. <b>y</b>: -yec- y diptongo final (rey). Haz el <b>plural</b> para saber -d (paredes) o -z (lápices).</p></div><div class="note-end">Lee la oración completa en voz alta antes de elegir la letra.</div>';}else if(mode==='signs'){$('help-title').textContent='Signos que dan sentido';$('help-body').innerHTML='<div class="rule"><strong>¿ ? y ¡ !</strong><p>En español siempre se escriben al <b>principio y al final</b> de preguntas y exclamaciones.</p></div><div class="rule"><strong>Coma (,) y dos puntos (:)</strong><p>La <b>coma</b> separa elementos sencillos de una lista. Los <b>dos puntos</b> anuncian una lista, un saludo o una cita.</p></div><div class="rule"><strong>Punto y coma (;)</strong><p>Pausa mayor que la coma y menor que el punto: separa elementos largos que <b>ya llevan comas</b>, oraciones muy relacionadas o va antes de <em>sin embargo / por tanto</em>.</p></div><div class="rule"><strong>Raya (—) en diálogos</strong><p>Abre cada intervención de un personaje y separa las palabras del narrador.</p></div><div class="note-end">Escucha la entonación de la oración para comprobar qué signo encaja mejor.</div>';}else{$('help-title').textContent='Tres puntos, tres funciones';$('help-body').innerHTML='<div class="rule" style="border-color:var(--blue)"><strong style="color:var(--blue)">Punto y seguido</strong><p>Termina una oración. Seguimos en el mismo párrafo y con el mismo tema.</p></div><div class="rule" style="border-color:var(--violet)"><strong style="color:var(--violet)">Punto y aparte</strong><p>Termina un párrafo. Empezamos otro en una línea nueva.</p></div><div class="rule" style="border-color:var(--orange)"><strong style="color:var(--orange)">Punto final</strong><p>Se coloca al terminar todo el texto.</p></div><div class="note-end">Un párrafo agrupa oraciones sobre una misma idea. Los párrafos ya están separados. Coloca punto y aparte al terminar un párrafo si después empieza otro. Dentro de una oración no añadimos un punto solo por hacer una pausa al leer.</div>';}}
const rutaHelpers={render:()=>render(),setFeedback:(t,k)=>setFeedback(t,k),clearFeedback:()=>clearFeedback(),markMissed:()=>markMissed('ruta'),solved:t=>solved(t)};
function pickRutaStage(stageId){if(stageId!=='reglas'&&routeMode.selectedIndex===2)routeMode.selectedIndex=0;prefs.ruta=stageId;$('practice').value=stageId;resetSession('ruta',true);render();}
function render(){window.Aula?.activate(mode==='ruta'?'ruta-'+prefs.ruta:mode);const s=sessions[mode];MODES.forEach(m=>{const active=m===mode;$('tab-'+m).classList.toggle('active',active);$('tab-'+m).setAttribute('aria-selected',String(active));$('tab-'+m).tabIndex=active?0:-1;$('panel-'+m).hidden=!active;});$('position').textContent=`Reto ${s.index+1} de ${s.deck.length}`;$('total').textContent=MODES.reduce((sum,m)=>sum+(sessions[m]?.score||0),0);$('progress-detail').textContent=`Este taller: ${s.score} resueltos`;$('pill').textContent=mode==='ruta'?'RUTA DE ACENTUACIÓN DUA · PASO A PASO':mode==='accents'?'TILDES DIRECTAS · PRÁCTICA RÁPIDA':mode==='capitals'?'MAYÚSCULAS · U2 DE 3.º':mode==='letters'?'LETRAS DUDOSAS':mode==='signs'?'SIGNOS DE PUNTUACIÓN · ¿? · ¡! · , · ; · : · —':'LOS PÁRRAFOS · U2 DE 3.º';$('next').textContent=s.index===s.deck.length-1?'Nueva ronda ↻':'Siguiente reto →';$('check').hidden=mode==='ruta';$('clear').hidden=mode==='ruta';for(const id of ['check','clear','hint','solution'])$(id).disabled=s.solved;const rev=$('review-missed');if(rev){rev.hidden=!s.missed.length;rev.textContent=`Repasar fallos (${s.missed.length})`;}const hasTts='speechSynthesis' in window;if($('speak-caps'))$('speak-caps').hidden=!hasTts;if($('speak-points'))$('speak-points').hidden=!hasTts;if($('speak-letter'))$('speak-letter').hidden=!hasTts;if($('speak-sign'))$('speak-sign').hidden=!hasTts;renderFeedback();if(mode==='ruta'){window.RutaDUA.renderStageBar(prefs.ruta,pickRutaStage);window.RutaDUA.renderBoard(s,rutaHelpers);}else if(mode==='accents')renderAccents();else if(mode==='capitals')renderCapitals();else if(mode==='letters')renderLetters();else if(mode==='signs')renderSigns();else renderPoints();}
function renderAccents(){const s=sessions.accents;$('word-context').textContent=CONTEXT[s.d.word];$('accent-word').replaceChildren();s.letters.forEach((ch,i)=>{if(/[aeiouáéíóú]/i.test(ch)){let b=document.createElement('button');b.className='accent-letter vowel'+(/[áéíóú]/.test(ch)?' accented':'');b.textContent=ch;b.setAttribute('aria-label',`Vocal ${ch}, letra ${i+1}${/[áéíóú]/.test(ch)?', con tilde':', sin tilde'}`);b.setAttribute('aria-pressed',String(/[áéíóú]/.test(ch)));b.disabled=s.solved;b.onclick=()=>{if(s.solved)return;const plain=bare(ch);s.letters[i]=ch===plain?({a:'á',e:'é',i:'í',o:'ó',u:'ú'})[plain]:plain;s.noAccent=false;clearFeedback();renderAccents();};$('accent-word').append(b);}else{let span=document.createElement('span');span.className='accent-letter consonant';span.textContent=ch;$('accent-word').append(span);}});$('no-accent').setAttribute('aria-pressed',String(s.noAccent));$('no-accent').disabled=s.solved;if($('speak-word'))$('speak-word').hidden=!('speechSynthesis' in window);document.querySelectorAll('[data-type]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.type===s.classification));b.disabled=s.solved;});const sylEl=$('syllables');sylEl.replaceChildren();if(s.solved||s.hints){const offsets={aguda:1,llana:2,'esdrújula':3};const tonicIdx=s.d.syllables.length-offsets[s.d.type];sylEl.append(document.createTextNode('Sílabas: '));s.d.syllables.forEach((syl,idx)=>{if(idx>0)sylEl.append(document.createTextNode(' · '));const text=s.solved?syl:bare(syl);if(s.solved&&idx===tonicIdx){const st=document.createElement('strong');st.className='tonic-syl';st.textContent=text;sylEl.append(st);}else sylEl.append(document.createTextNode(text));});}else sylEl.textContent='Pronuncia la palabra en voz alta.';}
function speakWord(){const s=sessions.accents;if(s?.d?.word)speakText(s.d.word);}
function renderLetters(){const s=sessions.letters,d=s.d;$('letters-context').textContent=d.sentence;const w=$('letters-word');w.replaceChildren();if(d.pre)w.append(document.createTextNode(d.pre));const blank=document.createElement('span');const shown=s.picked==='∅'?'(sin h)':s.picked||'_';blank.className='letter-blank'+(s.picked?' filled':'');blank.textContent=s.picked==='∅'&&s.solved?'':shown;if(s.picked==='∅'&&s.solved)blank.style.display='none';w.append(blank);if(d.suf)w.append(document.createTextNode(d.suf));const ch=$('letters-choices');ch.replaceChildren();d.opts.forEach(opt=>{const b=document.createElement('button');b.type='button';b.className='letter-choice';b.textContent=opt==='∅'?'Sin h':opt.toUpperCase();b.setAttribute('aria-pressed',String(s.picked===opt));b.disabled=s.solved;b.onclick=()=>{if(s.solved)return;s.picked=opt;clearFeedback();renderLetters();};ch.append(b);});}
function renderSigns(){const s=sessions.signs,d=s.d;$('signs-prompt').textContent=d.prompt;const box=$('signs-sentence');box.replaceChildren();if(d.group==='interrog'){const open=document.createElement('span');const close=document.createElement('span');const p=s.picked;open.className='sign-slot'+(p?' filled':'');close.className='sign-slot'+(p?' filled':'');if(p==='¿ ... ?'){open.textContent='¿';close.textContent='?';}else if(p==='¡ ... !'){open.textContent='¡';close.textContent='!';}else if(p==='.'){open.textContent='';open.style.display='none';close.textContent='.';}else{open.textContent='…';close.textContent='…';}if(open.style.display!=='none')box.append(open);box.append(document.createTextNode(' '+d.middle+' '));box.append(close);}else{if(d.before)box.append(document.createTextNode(d.before));const slot=document.createElement('span');slot.className='sign-slot'+(s.picked?' filled':'');slot.textContent=s.picked||'___';box.append(slot);if(d.after)box.append(document.createTextNode(d.after));}const ch=$('signs-choices');ch.replaceChildren();d.opts.forEach(opt=>{const b=document.createElement('button');b.type='button';b.className='letter-choice';b.textContent=opt;b.setAttribute('aria-pressed',String(s.picked===opt));b.disabled=s.solved;b.onclick=()=>{if(s.solved)return;s.picked=opt;clearFeedback();renderSigns();};ch.append(b);});}
function renderCapitals(){const s=sessions.capitals;$('caps-title').textContent=s.d.title;$('caps-text').replaceChildren();s.edited.forEach((token,i)=>{if(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/.test(token)){let b=document.createElement('button');b.className='word-toggle'+(token!==s.original[i]?' changed':'')+(token.charAt(0)!==token.charAt(0).toLocaleLowerCase('es')?' initial-cap':'');b.textContent=token;b.setAttribute('aria-label',`${token}, cambiar inicial`);b.disabled=s.solved;b.onclick=()=>{if(s.solved)return;s.edited[i]=token.charAt(0)===token.charAt(0).toLocaleLowerCase('es')?initialUpper(token):token.charAt(0).toLocaleLowerCase('es')+token.slice(1);clearFeedback();renderCapitals();};$('caps-text').append(b);}else{let pieces=token.split(/(\n\n)/);pieces.forEach(piece=>{if(piece==='\n\n'){let br=document.createElement('span');br.className='paragraph-break';$('caps-text').append(br);}else $('caps-text').append(document.createTextNode(piece));});}});}
const POINT_LABELS={none:'sin punto',seguido:'punto y seguido',aparte:'punto y aparte',final:'punto final'};
const POINT_MARKS={none:'＋',seguido:'.',aparte:'.↵',final:'.■'};
function renderPoints(){const s=sessions.points;$('points-title').textContent=s.d.title;$('paragraph-plan').replaceChildren();const head=document.createElement('b');head.textContent=`${s.d.paras.length} ${s.d.paras.length===1?'PÁRRAFO YA SEPARADO':'PÁRRAFOS YA SEPARADOS'}`;$('paragraph-plan').append(head);s.d.topics.forEach((topic,i)=>{const line=document.createElement('div');line.textContent=`${i+1}. ${topic}`;$('paragraph-plan').append(line);});$('points-text').replaceChildren();const byIndex=new Map(s.slots.map((slot,i)=>[slot.after,i]));s.paragraphs.forEach((range,p)=>{const paragraph=document.createElement('p');paragraph.className='point-paragraph';paragraph.setAttribute('aria-label',`Párrafo ${p+1}`);for(let idx=range.start;idx<=range.end;idx++){const token=s.tokens[idx];paragraph.append(document.createTextNode(token));if(byIndex.has(idx)){const i=byIndex.get(idx),v=s.placed[i];const b=document.createElement('button');b.className='gap '+v;b.textContent=POINT_MARKS[v];b.title=`${POINT_LABELS[v]} · después de «${token}»`;b.setAttribute('aria-label',`Hueco ${i+1} después de ${token}: ${POINT_LABELS[v]}`);b.disabled=s.solved;b.onclick=()=>{if(s.solved)return;s.placed[i]=pointTool;clearFeedback();renderPoints();};paragraph.append(b);if(v==='aparte')paragraph.append(document.createElement('br'));}if(idx<range.end)paragraph.append(document.createTextNode(' '));}$('points-text').append(paragraph);});setPointTool(pointTool);}
function setPointTool(value){pointTool=value;document.querySelectorAll('[data-point]').forEach(b=>{b.classList.toggle('active',b.dataset.point===value);b.setAttribute('aria-pressed',String(b.dataset.point===value));});}
function accentExplanation(d){const offsets={aguda:1,llana:2,'esdrújula':3};const tonic=d.syllables[d.syllables.length-offsets[d.type]];const pos={aguda:'última',llana:'penúltima','esdrújula':'antepenúltima'};const tilde=/[áéíóú]/.test(d.word),end=bare(d.word).at(-1);const ending=/[aeiou]/.test(end)?'vocal':/[ns]/.test(end)?'«'+end+'»':'una consonante distinta de n o s';const rule=d.type==='esdrújula'?'Las esdrújulas siempre llevan tilde.':`${tilde?'Lleva':'No lleva'} tilde porque es ${d.type} y termina en ${ending} («${end}»).`;return `«${d.word}» es ${d.type}. Su sílaba tónica es «${tonic}», la ${pos[d.type]}. ${rule}`;}
function check(){const s=sessions[mode];if(s.solved||mode==='ruta')return;s.attempts++;if(mode==='accents'){const correctWord=s.letters.join('')===s.d.word;const hasTilde=/[áéíóú]/.test(s.letters.join(''));if(!hasTilde&&!s.noAccent){setFeedback('Si crees que no necesita tilde, pulsa «Esta palabra no lleva tilde». Después elige su tipo.');return;}if(!s.classification){setFeedback('Falta elegir si la palabra es aguda, llana o esdrújula.');return;}const correctClass=s.classification===s.d.type;window.Aula?.attempt(mode,correctWord&&correctClass,s.letters.join('')+' · '+s.classification);if(correctWord&&correctClass){solved(accentExplanation(s.d));}else{markMissed(mode);setFeedback(!correctWord&&!correctClass?'Revisa la tilde y el tipo de palabra. Pronuncia la palabra en su frase y busca la sílaba que suena más fuerte.':!correctWord?'La clasificación está bien. Revisa si necesita tilde y en qué vocal debe ir.':'La tilde está bien. Revisa cuál es la última, la penúltima y la antepenúltima sílaba.');render();}}else if(mode==='letters'){if(!s.picked){setFeedback('Elige una de las opciones antes de comprobar.');return;}const ok=s.picked===s.d.ans;window.Aula?.attempt(mode,ok,s.picked==='∅'?'sin h':s.picked);if(ok)solved(`Se escribe «${s.d.word}». ${s.d.rule}`);else{markMissed(mode);setFeedback(`Esa opción no es correcta para «${s.d.pre}_${s.d.suf}». Revisa la regla en el panel lateral o pide una pista.`);render();}}else if(mode==='signs'){if(!s.picked){setFeedback('Elige uno de los signos antes de comprobar.');return;}const ok=s.picked===s.d.ans;window.Aula?.attempt(mode,ok,s.picked);if(ok)solved(`«${s.d.full}» ${s.d.rule}`);else{markMissed(mode);setFeedback('Revisa la intención de la oración (pregunta, sorpresa, lista, pausa media o diálogo) y vuelve a intentarlo.');render();}}else if(mode==='capitals'){const errors=s.edited.filter((t,i)=>t!==s.tokens[i]).length;window.Aula?.attempt(mode,errors===0,s.edited.join(''));if(errors===0)solved('¡Texto revisado! Has corregido todas las iniciales. Recuerda: mayúscula al inicio del texto, después de punto y en los nombres propios. Los días y los meses se escriben con minúscula.');else{markMissed(mode);const firstErr=s.edited.findIndex((t,i)=>t!==s.tokens[i]);const extra=s.attempts>=2&&firstErr>=0?` Empieza revisando «${s.edited[firstErr]}».`:'';setFeedback(`Quedan ${errors} ${errors===1?'palabra por revisar':'palabras por revisar'}. Comprueba el inicio del texto, lo que viene después de punto, los nombres propios y las mayúsculas que sobran.${extra}`);render();}}else{let errors=s.slots.filter((slot,i)=>s.placed[i]!==slot.expected).length;window.Aula?.attempt(mode,errors===0,s.placed.map((v,i)=>(i+1)+':'+v).join(' | '));if(!errors){solved(`¡Bien organizado! El texto tiene ${s.d.paras.length} ${s.d.paras.length===1?'párrafo':'párrafos'}. Los puntos y seguido separan oraciones del mismo párrafo; ${s.d.paras.length>1?'los puntos y aparte separan las ideas del plan; ':''}el punto final cierra todo el texto.`);}else{markMissed(mode);const firstGap=s.slots.findIndex((slot,i)=>s.placed[i]!==slot.expected);const extra=s.attempts>=2&&firstGap>=0?` Fíjate en el hueco ${firstGap+1}, después de «${s.tokens[s.slots[firstGap].after]}».`:'';setFeedback(`Revisa ${errors} ${errors===1?'hueco':'huecos'}. Puede faltar un punto o estar elegido el tipo equivocado.${extra}`);render();}}}
function solved(text){let s=sessions[mode];s.solved=true;
 const id=mode==='letters'?s.d.group:mode;
 if(!scores.has(id))scores.set(id,new Set());
 const done=scores.get(id),key=s.d.word||s.d.full||s.d.text||s.d.title;
 if(!done.has(mode==='ruta'?bucket(mode)+key:key)){s.score++;done.add(mode==='ruta'?bucket(mode)+key:key)}s.feedback='¡Correcto! '+text;s.feedbackKind='good';render();}
function hint(){const s=sessions[mode];if(s.solved)return;window.Aula?.hint(mode==='ruta'?'ruta-'+prefs.ruta:mode);s.hints++;if(mode==='ruta'){window.RutaDUA.giveHint(s,rutaHelpers);}else if(mode==='accents'){renderAccents();setFeedback(s.hints===1?'Ya puedes ver la separación en sílabas. Pronuncia la palabra dentro de la frase y busca la sílaba tónica.':'Si suena más fuerte la última sílaba, es aguda; si es la penúltima, llana; si es la antepenúltima, esdrújula. Después aplica la regla de la tilde.');}else if(mode==='letters'){setFeedback('Pista: '+s.d.rule);}else if(mode==='signs'){setFeedback('Pista: '+(s.d.group==='interrog'?'Escucha si la frase pregunta algo, expresa emoción o solo informa.':s.d.group==='coma'?'Fíjate si estás separando elementos de una lista o anunciando lo que viene después.':s.d.group==='puntoycoma'?'Comprueba si la lista ya tiene comas dentro, si separa dos oraciones muy relacionadas o si es una lista sencilla.':'Observa si empieza a hablar un personaje o si se anuncian sus palabras.'));}else if(mode==='capitals'){const i=s.edited.findIndex((t,i)=>t!==s.tokens[i]);if(i<0){setFeedback('Parece que ya está todo revisado. Pulsa «Comprobar».');return;}let expected=s.tokens[i],upper=expected.charAt(0)!==expected.charAt(0).toLocaleLowerCase('es');setFeedback(`Fíjate en «${s.edited[i]}»: su inicial debe ir en ${upper?'mayúscula':'minúscula'}. Mira qué lugar ocupa en la oración y si es un nombre propio.`);}else{const i=s.slots.findIndex((slot,i)=>s.placed[i]!==slot.expected);if(i<0){setFeedback('Parece que ya está todo organizado. Pulsa «Comprobar».');return;}let slot=s.slots[i],kind=slot.expected;setFeedback(`Revisa el hueco ${i+1}, después de «${s.tokens[slot.after]}». ${kind==='none'?'La oración continúa: aquí no debe haber punto.':kind==='seguido'?'Termina una oración, pero seguimos con el mismo párrafo.':kind==='aparte'?'Termina una idea del plan y empieza un párrafo nuevo.':'Es el final de todo el texto.'}`);}}
function clear(){let s=sessions[mode];if(s.solved)return;if(mode==='ruta'){window.RutaDUA.initState(s,prefs.ruta);}else if(mode==='accents'){s.letters=Array.from(bare(s.d.word));s.classification='';s.noAccent=false;}else if(mode==='capitals')s.edited=[...s.original];else if(mode==='letters'||mode==='signs')s.picked='';else s.placed=s.slots.map(()=> 'none');s.feedback='';s.feedbackKind='';render();}
function solution(){const s=sessions[mode];if(s.solved)return;window.Aula?.reveal(mode==='ruta'?'ruta-'+prefs.ruta:mode);markMissed(mode);s.solved=true;s.revealed=true;if(mode==='ruta'){s.feedback=window.RutaDUA.reveal(s)+' Este reto se ha mostrado con solución y no suma una estrella.';}else if(mode==='accents'){s.letters=Array.from(s.d.word);s.noAccent=!/[áéíóú]/.test(s.d.word);s.classification=s.d.type;s.feedback=accentExplanation(s.d)+' Este reto se ha mostrado con solución y no suma una estrella.';}else if(mode==='letters'){s.picked=s.d.ans;s.feedback=`Solución: «${s.d.word}». ${s.d.rule} Este reto se ha mostrado con solución y no suma una estrella.`;}else if(mode==='signs'){s.picked=s.d.ans;s.feedback=`Solución: «${s.d.full}». ${s.d.rule} Este reto se ha mostrado con solución y no suma una estrella.`;}else if(mode==='capitals'){s.edited=[...s.tokens];s.feedback='Así queda el texto corregido. Observa las iniciales del comienzo, después de punto y de los nombres propios. Este reto se ha mostrado con solución y no suma una estrella.';}else{s.placed=s.slots.map(slot=>slot.expected);s.feedback='Así queda el texto según el plan. El punto y seguido mantiene el párrafo; el punto y aparte abre uno nuevo y el punto final cierra el texto. Este reto se ha mostrado con solución y no suma una estrella.';}s.feedbackKind='solution';render();}
function next(){let s=sessions[mode];if(s.index===s.deck.length-1)resetSession(mode,true);else{s.index++;initTask(mode);}render();}
function reviewMissed(){
 const s=sessions[mode];if(!s.missed.length)return;
 const item=s.missed.shift();
 if(s.d!==item)s.deck.splice(s.index+(s.solved?1:0),0,item);
 if(s.d!==item&&s.solved)s.index++;
 initTask(mode);render();
}
function changeTab(m){

 window.closeExtra?.();
 if(mode===m)return;mode=m;if(!sessions[m])resetSession(m);renderSettings();renderHelp();render();}
MODES.forEach(m=>$('tab-'+m).onclick=()=>changeTab(m));document.querySelector('[role="tablist"]').addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const idx=MODES.indexOf(mode);const next=e.key==='Home'?0:e.key==='End'?MODES.length-1:(idx+(e.key==='ArrowRight'?1:MODES.length-1))%MODES.length;changeTab(MODES[next]);$('tab-'+mode).focus();}});
$('practice').onchange=()=>{if(mode==='ruta')return pickRutaStage($('practice').value);prefs[mode]=$('practice').value;resetSession(mode,true);render();};document.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{if(sessions.accents.solved)return;sessions.accents.classification=b.dataset.type;clearFeedback();renderAccents();});document.querySelectorAll('[data-point]').forEach(b=>b.onclick=()=>setPointTool(b.dataset.point));if($('no-accent'))$('no-accent').onclick=()=>{let s=sessions.accents;if(s.solved)return;s.noAccent=!s.noAccent;s.letters=Array.from(bare(s.d.word));clearFeedback();renderAccents();};if($('speak-word'))if($('speak-word'))$('speak-word').onclick=speakWord;if($('speak-caps'))if($('speak-caps'))$('speak-caps').onclick=()=>speakText(sessions.capitals?.d?.text);if($('speak-points'))if($('speak-points'))$('speak-points').onclick=()=>speakText(sessions.points?.d?.paras?.map(p=>p.join('. ')+'.').join(' '));if($('speak-letter'))if($('speak-letter'))$('speak-letter').onclick=()=>{const d=sessions.letters?.d;if(d)speakText(d.sentence.replace('____',d.word));};if($('speak-sign'))if($('speak-sign'))$('speak-sign').onclick=()=>{const d=sessions.signs?.d;if(d)speakText(d.full);};if($('review-missed'))$('review-missed').onclick=reviewMissed;$('check').onclick=check;$('hint').onclick=hint;$('clear').onclick=clear;$('solution').onclick=solution;$('next').onclick=next;$('restart').onclick=()=>{resetSession(mode);render();};
window.RutaDUA.initDuaBar();
resetSession(mode);renderSettings();renderHelp();render();



// Prácticas de contexto. Comparten el cuaderno con los ejercicios originales.
if(!standalone){
 const pairs=`🐄|La # da leche.|vaca|baca|Guardamos el equipaje en la # del coche.|🚗
🌊|Una # enorme llegó a la playa.|ola|hola|Saludó diciendo #.|👋
🥚|Yo # sal a la sopa.|echo|hecho|He # la tarea.|📓
🌿|La oveja come #.|hierba|hierva|Deja que el agua #.|🍲
🚰|El agua pasa por un #.|tubo|tuvo|Leo # una idea.|💡
🍇|No quiero que ella se #.|vaya|valla|El caballo saltó la #.|🐴
🗳️|Mañana iremos a # al delegado.|votar|botar|Aprendo a # el balón.|🏀
🛶|Cruzamos el lago en un #.|bote|vote|Quiero que # toda la clase.|🗳️
🏫|Vamos # clase.|a|ha|Ana # llegado.|🙋
🌳|El # es un árbol de hojas verdes.|haya|aya|El # cuidaba a los niños.|👩
🧵|La abuela va a # el botón.|coser|cocer|Vamos a # las patatas.|🥔
🔴|La pelota # al caer.|bota|vota|La clase # en secreto.|🗳️
🌳|Quiero un # de manzana.|zumo|sumo|Yo # dos números.|➕
🦌|Un # cruzó el camino.|ciervo|siervo|El # trabajaba para el señor.|🏰
🍵|Bebo una # de leche.|taza|tasa|Pagamos una # municipal.|💶
🍒|Esa fruta es una #.|baya|valla|Pintamos la # del colegio.|🪵
🏠|Vivo en una #.|casa|caza|El león # en la sabana.|🦁
👁️|Voy # si llueve.|a ver|haber|Puede # tormenta.|🌧️
🐔|El # tiene plumas.|pollo|poyo|Me senté en un # de piedra.|🪨
🎨|El paisaje es muy #.|bello|vello|Tengo # en los brazos.|💪
🛠️|Voy a # el jardín.|ojear|hojear|Quiero # el libro.|📔
🔑|Voy a # la puerta.|cerrar|serrar|Voy a # una tabla de madera.|🪚
🥇|Es un gran # de la natación.|as|has|¿# terminado el libro?|📘
🚪|Ana # la puerta.|abría|habría|Sin lluvia no # agua.|🌧️
🌬️|La bandera está en el #.|asta|hasta|Camina # la plaza.|🚶
📚|Tengo que # la tarea.|hacer|a ser|De mayor voy # médica.|🩺
👩‍🍳|La cocinera # las verduras.|ralla|raya|El niño dibuja una #.|✏️
🎂|Voy a # las velas.|apagar|a pagar|Voy # la cuenta.|💳
📻|La radio recibe una # sonora.|onda|honda|La piscina es muy #.|🏊
😶|El público se # al empezar el concierto.|calló|cayó|La manzana se # del árbol.|🍎
🤫|Me # para escuchar.|callo|cayo|Un # es una isla pequeña.|🏝️
🏡|El mercader vendió sus #.|bienes|vienes|¿Cuándo # a casa?|👋
🏃|El corredor ganó por #.|azar|asar|Vamos a # patatas.|🥔
⛵|El marinero ató el #.|cabo|cavo|Yo # un hoyo.|🕳️
🍲|Guisa las lentejas en la #.|olla|hoya|El pueblo está en una # entre montañas.|⛰️
🐴|Van a # al caballo.|herrar|errar|Es humano #.|📝
🧊|El hielo se ha #.|deshecho|desecho|El plástico usado es un #.|🗑️
🥛|Bebo agua en un #.|vaso|baso|Me # en los datos.|📊
🔎|El detective # una pista.|halla|haya|Ojalá # sol.|☀️
🎤|Vamos a # un vídeo.|grabar|gravar|Se puede # con un impuesto.|💶`.split('\n').map(l=>l.split('|'));
 const texts=`🏕️ Excursión|El sá[b]ado fuimos al ca[m]po. En la mochila guardé una [b]otella de a[g]ua.
🌲 El bosque|Un zo[rr]o miraba una a[r]dilla. Un pe[rr]o co[rr]ía cerca del [r]ío.
🎒 En clase|En mi [c]arpeta guardo una eti[qu]eta y un dibujo de un [k]oala. El di[b]ujo es para mi [v]ecina.
🐧 En el zoo|Un pin[gü]ino salta al agua. El [g]ato juega con una man[gu]era y una ci[gü]eña pasa volando.
🏖️ En la playa|La toa[ll]a de Ma[y]a cayó en la pla[y]a. La recogí junto a una estre[ll]a de mar.
✉️ Una carta|En la ciuda[d] recibí una carta de Beatri[z]. Me desea mucha salu[d] y pa[z].
🍒 Merienda|En la [c]esta hay dos man[z]anas y varias [c]erezas. Voy a preparar un [z]umo.
🦒 El viaje|En el via[j]e vimos una [j]irafa y un [g]orila. Nos llevamos un recuerdo en el equipa[j]e.
🪁 El viento|La cometa volaba junto al ca[m]pamento. Su cinta chocó con el ta[m]bor de un co[m]pañero.
🌱 En el huerto|Esta mañana plantamos semillas en el [h]uerto. Una [h]ormiga subió por una [h]oja.`.split('\n');
 const kinds={bv:'B/V',gj:'G/J',h:'H',rr:'R/RR',lly:'LL/Y',dz:'D/Z',mp:'M/N',cq:'C/QU/K',cz:'C/Z',gu:'G/GU/GÜ'};
 const root=document.createElement('section');root.className='card extra37';root.hidden=true;
 const layout=document.querySelector('.layout'),top=document.querySelector('.topline'),tabs=document.querySelector('.tabs');
 layout.before(root);
 function add(p,t,v){const el=document.createElement(t);el.textContent=v;p.append(el);return el}
 function button(p,v,fn){const b=add(p,'button',v);b.className='outline';b.onclick=fn;return b}
 const more=['Completa el texto','Homófonos','Mi cuaderno de errores'];
 const extra=more.map((v,i)=>button(tabs,v,()=>open(i)));
 const errors=new Map();
 let order=shuffle(pairs.flatMap(([l,a,x,y,b,r])=>[[l,a,x,y],[r,b,y,x]])),idx=0,ti=0,filter='Todas';
 window.closeExtra=()=>{root.hidden=true;layout.hidden=top.hidden=false;extra.forEach(b=>b.setAttribute('aria-pressed','false'));window.Aula?.activate(mode)};
 function open(i,retry){
   top.hidden=layout.hidden=true;root.hidden=false;root.replaceChildren();
   extra.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   add(root,'h2',more[i]);
   if(i===2){
     const rows=new Map();
     function row(k){if(!rows.has(k))rows.set(k,[]);return rows.get(k)}
     for(const [key,q] of Object.entries(queues))for(const d of q)row(d.group&&kinds[d.group]?d.group:key.split('|')[0]).push({key,d});
     for(const [key,v] of errors)row(more[v.i]).push({key,...v});
     for(const k of scores.keys())row(k);
     if(!rows.size)add(root,'p','Aquí aparecerán tus aciertos y las palabras que conviene repasar.');
     for(const [key,items] of rows){
       const box=add(root,'div','');box.className='notebook';
       add(box,'strong',(kinds[key]||$('tab-'+key)?.innerText||key)+' · '+(scores.get(key)?.size||0)+' aciertos · '+items.length+' pendientes');
       for(const entry of items){
         const {key:q,d}=entry;
         button(box,d?.word||d?.title||d?.full||entry.key,()=>{
           if(!d)return open(entry.i,entry.task);
           const [m,setting]=q.split('|');prefs[m]=setting;closeExtra();mode=m;
           resetSession(m,true);renderSettings();renderHelp();
           const list=queues[q];list.unshift(...list.splice(list.indexOf(d),1));reviewMissed();
         });
       }
       if(kinds[key])button(box,'Otro ejemplo',()=>{closeExtra();mode='letters';prefs.letters=key;resetSession(mode,true);renderSettings();renderHelp();render()});
     }
     return;
   }
   const task=retry||(i?order[idx]:texts[ti]),answers=[];
   if(retry)filter='Todas';
   const key=i?task[2]+' · '+task[1].replace('#','…'):task.split('|')[0],name=more[i];
   const box=add(root,'div','');box.className='gaps37';
   function gap(opts,answer){
     const sel=add(box,'select','');sel.add(new Option('…',''));sel.setAttribute('aria-label','Hueco '+(answers.length+1));
     shuffle(opts).forEach(v=>sel.add(new Option(v,v)));answers.push([sel,answer]);
   }
   if(i){
     add(root,'small','Algunas parejas suenan igual en zonas con seseo o yeísmo.');const [icon,sentence,x,y]=task,[a,b]=sentence.split('#');
     add(box,'div',icon).style.fontSize='3rem';box.append(a);gap([x,y],x);box.append(b);
   }else{
     const [title,line]=task.split('|');add(box,'h3',title);
     const parts=line.split(/\[([^\]]+)\]/);
     const groups=parts.filter((_,j)=>j%2).map(x=>({g:title.includes('viaje')?'G/J':'G/GU/GÜ',gu:'G/GU/GÜ',gü:'G/GU/GÜ',c:title.includes('clase')?'C/QU/K':'C/Z',h:'H/∅'})[x]||Object.values(kinds).find(v=>v.split('/').includes(x.toUpperCase())));
     const menu=document.createElement('select');menu.setAttribute('aria-label','Regla del texto');
     for(const v of ['Todas',...new Set(groups)])menu.add(new Option(v,v));root.insertBefore(menu,box);
     if(!groups.includes(filter))filter='Todas';menu.value=filter;menu.onchange=()=>{filter=menu.value;open(0)};if(retry)menu.disabled=true;
     parts.forEach((x,j)=>{if(j%2===0)box.append(x);else{
       const g=groups[(j-1)/2];if(filter==='Todas'||filter===g)gap(g.toLowerCase().split('/'),x);else box.append(x);
     }});
   }
   window.Aula?.activate(name);window.Aula?.begin(name,i?task[1].replace('#','…'):key);
   const msg=add(root,'p','');msg.setAttribute('role','status');
   const check=button(root,'Comprobar',()=>{
     if(answers.some(([el])=>!el.value)){msg.textContent='Completa los huecos.';return}
     const ok=answers.every(([el,v])=>el.value===v);
     window.Aula?.attempt(name,ok,answers.map(([el])=>el.value).join(' '));
     answers.forEach(([el,v])=>el.setAttribute('aria-invalid',String(el.value!==v)));
     if(ok){
       if(i||filter==='Todas')errors.delete(key);if(!scores.has(name))scores.set(name,new Set());scores.get(name).add(key);
       check.disabled=true;answers.forEach(([el])=>el.disabled=true);msg.textContent='¡Muy bien! '+(i?task[1].replace('#',task[2]):task.split('|')[1].replace(/[\[\]]/g,''));
     }else{errors.set(key,{i,task});msg.textContent='Revisa las opciones marcadas.'}
   });
   button(root,'Siguiente →',()=>{if(i)idx=(idx+1)%order.length;else ti=(ti+1)%texts.length;filter='Todas';open(i)});
 }
}
