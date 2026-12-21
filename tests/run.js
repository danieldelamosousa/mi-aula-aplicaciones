'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const os = require('os');
const { spawn, execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
let passed = 0;

function test(name, fn) {
  return { name, fn };
}

async function runTests() {
  const core = await import('../functions/_lib/core.mjs');
  const suites = [];
  function classroom(files){
    const env=vm.createContext({});
    env.window=env;
    for(const f of files)vm.runInContext(fs.readFileSync(path.join(ROOT,'public',f+'.js'),'utf8'),env);
    return env;
  }
  suites.push(test('Pizarra · 600 retos, agrupamientos y rotaciones completas',()=>{
    const {Pizarra:p,Escenas}=classroom(['scripts/escenas','scripts/pizarra-retos']);
    const bank=p.bank(Escenas);
    assert.equal(bank.length,600);
    assert.equal(new Set(bank.map(x=>x.prompt)).size,600);
    for(const topic of p.topics){
      const rows=bank.filter(x=>x.topic===topic);
      assert.equal(rows.length,50);
      assert.equal(new Set(rows.map(x=>x.level)).size,3);
      for(const row of rows){
        assert.ok(row.hint&&row.solution);
        assert.equal(new Set(row.options).size,row.options.length);
        if(row.topic!=='Expresión oral')assert.ok(row.options.includes(row.answer));
      }
    }
    for(let n=0;n<=12;n++){
      const present=Array.from({length:n},(_,i)=>({name:String(i),course:i<3?'3.º':'4.º'}));
      for(const mode of ['mixed','course']){
        const groups=p.group(present,mode,'pairs',[],[]);
        assert.equal(new Set(groups.flat()).size,n);
        if(n>1)assert.ok(groups.every(g=>g.length>=2));
        if(mode==='course'&&n===7)assert.ok(groups.every(g=>new Set(g.map(v=>v.course)).size===1));
        for(let k=2;k<=6;k++){
          const cycle=Array.from({length:Math.max(groups.length,k)},(_,r)=>p.round(groups,k,r));
          for(const row of cycle)assert.equal(new Set(row.filter(Boolean)).size,groups.length);
          for(const team of groups)for(let j=0;j<k;j++)assert.equal(cycle.filter(row=>row[j]===team).length,1);
        }
      }
    }
    const people='ABCDEFG'.split('').map(name=>({name,course:'3.º'}));
    const groups=p.group(people,'mixed','pairs',[{names:['A','B'],together:true},{names:['A','C'],together:false}],[]);
    const team=groups.find(g=>g.includes(people[0]));
    assert.ok(team.includes(people[1])&&!team.includes(people[2]));
  }));
  suites.push(test('Expresión oral · barajas, seis dados temáticos y 240 escuchas',()=>{
    const {BANCOS_ORAL:b,OralTaller:t,OralBank:extra}=classroom(['apps/expresion-oral/data/bancos','apps/expresion-oral/data/bancos_fase2','scripts/escenas','scripts/cuaderno','scripts/oral-banco','scripts/oral-taller']);
    assert.equal(b.ESCENAS.length,100);
    assert.equal(b.OBJETOS.length,100);
    assert.equal(b.AVATARES.length,40);
    assert.equal(b.GUIAS_DESCRIBE.length,50);
    assert.equal(b.OBJETOS.length+b.CABEZA_ANIMALES.length+b.CABEZA_PROFESIONES.length+b.CABEZA_LUGARES.length,200);
    assert.equal(new Set(Object.values(b.TABU).flat().map(x=>x.palabra)).size,300);
    for(const [i,deck] of Object.entries(b.TABU)){
      assert.equal(deck.length,75);
      assert.ok(deck.every(x=>x.icono&&x.pista&&x.prohibidas.length===[0,1,3,5][i]));
    }
    assert.equal(extra.dice.length,6);
    assert.ok(extra.dice.every(x=>x.caras.length===6));
    const cases=Array.from({length:240},(_,i)=>t.listening(Math.floor(i/30),i%30));
    assert.equal(new Set(cases.map(x=>JSON.stringify(x))).size,240);
    for(const x of cases){
      assert.ok(x.q&&x.audio&&(x.choices||x.model));
      if(x.choices)assert.equal(x.choices.length,new Set(x.choices).size);
    }
  }));
  suites.push(test('Ortografía y ruta · distribución, piezas y sílabas',()=>{
    const source=fs.readFileSync(path.join(ROOT,'public/apps/ortografia/data.js'),'utf8');
    const {WORDS,LETTERS,DIPTONGOS_HIATOS,DIACRITICAS}=vm.runInNewContext(source+'\n({WORDS,LETTERS,DIPTONGOS_HIATOS,DIACRITICAS})');
    for(const type of ['aguda','llana','esdrújula'])assert.equal(WORDS.filter(x=>x.type===type).length,100);
    for(const type of ['hiato','diptongo'])assert.equal(DIPTONGOS_HIATOS.filter(x=>x.vocalKind===type).length,60);
    assert.equal(new Set(DIACRITICAS.map(x=>x.full)).size,80);
    for(const item of DIACRITICAS)assert.equal(item.before+item.ans+item.after,item.full);
    for(const bank of [WORDS,DIPTONGOS_HIATOS]){
      assert.equal(new Set(bank.map(x=>x.word)).size,bank.length);
      for(const row of bank)assert.equal(row.syllables.join(''),row.word);
    }
    assert.equal(LETTERS.length,460);
    assert.equal(new Set(LETTERS.map(x=>x.group+'|'+x.word)).size,460);
    for(const row of LETTERS){
      assert.ok(row.opts.includes(row.ans));
      assert.equal(row.pre+(row.ans==='∅'?'':row.ans)+row.suf,row.word);
    }
  }));

  suites.push(test('Dictados · extensión de cada curso y biblioteca de lectura',()=>{
    const source=fs.readFileSync(path.join(ROOT,'public/apps/dictados/index.html'),'utf8');
    const levels=vm.runInNewContext(source.slice(source.indexOf('const scenes='),source.indexOf('const extras='))+'\nlibrary');
    assert.equal(new Set(levels.flat().map(x=>x.text)).size,100);
    levels.forEach((list,i)=>{
      assert.equal(list.length,[20,20,30,30][i]);
      for(const item of list){
        const n=item.text.split(/\s+/).length;
        assert.ok(n>=[8,15,30,50][i]&&n<=[15,30,50,80][i],item.text);
      }
    });
    const ctx={window:{}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT,'public/scripts/lecturas.js'),'utf8'),ctx);
    assert.equal(ctx.window.Lecturas.length,80);
    for(const book of ctx.window.Lecturas){
      assert.ok(book.detail&&book.challenge&&book.organizer.length===3);
      if(book.word)assert.ok(book.short[book.questions[2].at].toLowerCase().includes(book.word));
      for(const q of book.questions)assert.equal(new Set([q.answer,...q.wrong]).size,3);
    }
  }));

  suites.push(test('Detectives de Lengua · 330 casos con una corrección y una explicación', () => {
    const sandbox={window:{}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT,'public/scripts/casos.js'),'utf8'),sandbox);
    const cases=sandbox.window.CasosLengua;
    assert.equal(cases.length,330);
    assert.equal(new Set(cases.map(c=>c.id)).size,330);
    assert.equal(new Set(cases.map(c=>c.line)).size,330);
    assert.ok(cases.filter(c=>c.topic==='Punto y coma').length>=6);
    for(const c of cases){
      const parts=c.line.match(/^[^\[\]]*\[([^|\]]+)\|([^\]]+)\][^\[\]]*$/);
      assert.ok(parts,c.line);
      assert.notEqual(parts[1],parts[2]);
      assert.ok(c.topic&&c.why&&!c.line.includes('undefined'));
      if(c.area===2)assert.ok(c.picture);
    }
    for(const grade of [1,2,3,4]){
      const group=cases.filter(c=>c.grade===grade);
      assert.equal(group.length,[50,65,99,116][grade-1]);
      assert.equal(new Set(group.map(c=>c.area)).size,4);
    }
  }));

  suites.push(test('Gramática · respuestas disponibles y únicas en los tres talleres nuevos', () => {
    const html=fs.readFileSync(path.join(ROOT,'public/apps/clases-palabras/index.html'),'utf8');
    const source=html.slice(html.indexOf('const CATS ='),html.indexOf('/* === GENERATOR_START'))+
      html.slice(html.indexOf('const grammarTabs='),html.indexOf('function renderGrammar()'));
    const DATA={};
    const ctx={DATA,shuffle:arr=>arr};
    vm.runInNewContext(source+';globalThis.__MORPH_SUBDECKS=MORPH_SUBDECKS;',ctx);
    for(const tab of ['analysis','morph','transform']){
      for(const level of ['inicial','3','4']){
        const deck=DATA[tab][level];
        assert.equal(deck.length,18);
        for(const item of deck){
          assert.ok(item.fields.length && !item.sentence.includes('undefined'));
          for(const field of item.fields){
            assert.equal(field.options.filter(x=>x===field.answer).length,1);
          }
        }
      }
    }
    for(const sub of ['nouns','dets']){
      for(const level of ['inicial','3','4']){
        const deck=ctx.__MORPH_SUBDECKS[sub][level];
        assert.equal(deck.length,18);
        for(const item of deck){
          assert.ok(item.fields.length && !item.sentence.includes('undefined'));
          for(const field of item.fields){
            assert.equal(field.options.filter(x=>x===field.answer).length,1);
          }
        }
      }
    }
    assert.ok(ctx.__MORPH_SUBDECKS.nouns['3'].some(x=>x.fields.some(f=>f.label==='Tipo'&&f.answer==='Propio')));
    assert.ok(ctx.__MORPH_SUBDECKS.dets['4'].some(x=>x.fields.some(f=>f.label==='Tipo'&&f.answer==='Artículo indeterminado')));
    assert.ok(ctx.__MORPH_SUBDECKS.dets['4'].some(x=>x.fields.some(f=>f.label==='Distancia'&&f.answer==='Lejanía')));
  }));


  // 1. JS syntax checks
  suites.push(test('JS syntax check (server, build-standalone, public scripts)', () => {
    const files = [
      'server.js',
      'build-standalone.js',
      'public/registro.js',
      'public/sw.js',
      'public/scripts/estaciones.js','public/scripts/ruta.js','public/scripts/demo.js',
      'public/scripts/book.js','public/scripts/planes.js','public/scripts/retos.js','public/scripts/guia.js',
      'public/scripts/catalogo.js',
      'public/scripts/lengua-core.js','public/scripts/casos.js','public/scripts/investigar.js',
      'public/scripts/construye.js','public/scripts/laboratorio.js',
      'public/scripts/romanos.js',
      'public/scripts/portal.js',
      'public/scripts/gate.js',
      'public/scripts/docente.js',
      'public/scripts/qrcode.js',
      'public/apps/ortografia/app.js',
      'public/apps/ortografia/data.js',
      'public/apps/ortografia/ruta-dua.js',
      'public/apps/expresion-oral/data/bancos.js',
      'public/apps/expresion-oral/data/bancos_fase2.js',
      'public/apps/expresion-oral/fase4_docente.js',
      'public/apps/expresion-oral/modulos_fase2.js',
      'public/apps/expresion-oral/app.js'
    ];
    for (const rel of files) {
      execFileSync(process.execPath, ['--check', path.join(ROOT, rel)], { stdio: 'pipe' });
    }
  }));

  // 2. ESM modules load cleanly
  suites.push(test('Cloudflare Functions ESM modules import cleanly', async () => {
    await import('../functions/_lib/core.mjs');
    await import('../functions/_lib/db.js');
    await import('../functions/api/[[route]].js');
    await import('../functions/codigo/[code].js');
  }));

  suites.push(test('Catálogo · cada app de Matemáticas y Lengua aparece exactamente una vez en su área', () => {
    const {blocks} = require('../public/scripts/catalogo.js');
    for (const [key, area, count] of [['mates','Matemáticas',6],['lengua','Lengua',7]]) {
      const expected = core.BUILT_IN_APPS.filter(app => app.area === area).map(app => app.id);
      assert.equal(blocks[key].length, count);
      assert.ok(blocks[key].every(block => block.name && block.ids.length));
      assert.deepEqual(blocks[key].flatMap(block => block.ids).sort(), expected.sort());
    }
    assert.ok(fs.readFileSync(path.join(ROOT,'public/sw.js'),'utf8').includes('/scripts/catalogo.js'));
  }));

  // 3. Inline <script> syntax + registro.js + DUA hooks across all built-in apps
  suites.push(test('Fluidez · 4200 entradas, filtros, preguntas y rotación de escenas', () => {
    const { readingBank, draw, patterns } = require('../public/apps/laboratorio-lectura/bank.js');
    const counts={silabas:150,palabras:300,inventadas:150,crece:100,grupos:100,eco:75,repite:75,voz:100};
    const texts=new Set();
    for(const [mode,count] of Object.entries(counts)){
      const all=new Set();
      for(let level=1;level<=4;level++){
        const bank=readingBank(mode,level);
        assert.equal(bank.length,count);
        assert.equal(new Set(bank.map(x=>x.id)).size,count);
        for(const entry of bank){
          const line=entry.parts.join(' ');
          assert.ok(!/[*/|;]|undefined| \./.test(line));
          all.add(line);
          if(count<150){
            assert.equal(entry.check.length,4);
            assert.equal(new Set(entry.check.slice(1)).size,3);
            if(mode!=='repite'||level!==4)assert.ok(line.includes(entry.check[1]));
            assert.ok(!texts.has(line));
            texts.add(line);
          }
        }
        if(['silabas','inventadas'].includes(mode))for(const filter of Object.keys(patterns)){
          const focused=readingBank(mode,level,filter);
          assert.equal(new Set(draw(focused,[],20).map(x=>x.id)).size,20,mode+level+filter);
        }
        for(const size of [5,10,15,20]){
          let history=[];
          for(let round=0;round<=Math.ceil(count/size);round++){
            const picked=draw(bank,history,size,()=>0.5);
            assert.equal(new Set(picked.map(x=>x.family)).size,size);
            const ids=picked.map(x=>x.id);
            history=history.filter(x=>!ids.includes(x)).concat(ids);
            assert.equal(history.length,Math.min(count,(round+1)*size));
          }
        }
      }
      assert.equal(all.size,4*count);
    }
    assert.equal(texts.size,1800);
  }));

  suites.push(test('Duelo de penaltis · mismas operaciones, cinco respuestas y tablas elegidas',()=>{
    const html=fs.readFileSync(path.join(ROOT,'public/apps/penaltis-tablas/index.html'),'utf8');
    const functions=(a,b)=>html.slice(html.indexOf('function '+a+'('),html.indexOf('function '+b+'('));
    const build=vm.runInNewContext([
      functions('shuffled','nextQuestion'),functions('shotQuestion','currentModeLabel'),
      functions('duelRounds','setupDuel'),'duelRounds'
    ].join('\n'));
    const key=q=>q.a+'x'+q.b;
    for(const n of [3,5,10,20,37,72,107])for(const tables of [[1],[7],[10],[3,5,9],[1,2,3,4,5,6,7,8,9,10]]){
      for(let i=0;i<30;i++){
        const rounds=build(tables,n,2+i%3);
        assert.equal(rounds.length,2+i%3);
        const [left,right]=rounds;
        assert.equal(new Set(rounds.map(r=>key(r[0]))).size,Math.min(rounds.length,n));
        assert.notEqual(key(left[0]),key(right[0]));
        assert.deepStrictEqual(left.map(key).sort(),right.map(key).sort());
        for(const round of rounds){
          assert.deepStrictEqual(left.map(key).sort(),round.map(key).sort());
          assert.equal(round.length,n);
          assert.equal(new Set(round.map(key)).size,Math.min(n,tables.length*10));
          for(const q of round){
            assert.ok(tables.includes(q.a) && q.b>=1 && q.b<=10);
            assert.equal(q.product,q.a*q.b);
            assert.equal(q.choices.length,5);
            assert.equal(new Set(q.choices).size,5);
            assert.ok(q.choices.includes(q.product));
          }
        }
      }
    }
  }));

  suites.push(test('Accesos internos · rutas únicas y actividades de lectura', () => {
    const { shortcuts } = require('../public/scripts/catalogo.js');
    for (const [id,items] of Object.entries(shortcuts)) {
      assert.ok(core.BUILT_IN_APP_MAP.has(id));
      assert.equal(new Set(items.map(item=>item.key)).size,items.length);
      assert.ok(items.every(item=>item.label && item.selector && /^[a-z0-9-]+$/.test(item.key)));
    }
    assert.equal(shortcuts['laboratorio-lectura'].length,14);
    assert.equal(shortcuts['penaltis-tablas'][0].selector,'#tab-sums');
  }));

  suites.push(test('All built-in apps exist, parse cleanly, wire registro.js & data-aula-read, and are precached in sw.js', () => {
    const swText = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
    const standaloneText = fs.readFileSync(path.join(ROOT, 'build-standalone.js'), 'utf8');

    const ids = core.BUILT_IN_APPS.map(app => app.id);
    assert.ok(ids.length && new Set(ids).size === ids.length, 'Catálogo vacío o con IDs repetidos');
    // Rutas auxiliares y enlaces antiguos que no tienen tarjeta propia.
    const extra = ['abaco','bloques-base','guia','regletas','ruta','taller-lengua-u3','taller-multiplicacion'];
    const folders = fs.readdirSync(path.join(ROOT,'public/apps'), {withFileTypes:true})
      .filter(entry => entry.isDirectory()).map(entry => entry.name);
    assert.deepEqual(folders.sort(), [...ids, ...extra].sort(), 'Revisar carpetas y catálogo de aplicaciones');
    const docs = fs.readFileSync(path.join(ROOT,'README.md'),'utf8');
    for (const id of ids) assert.ok(docs.includes('`'+id+'`'), 'Falta en README: '+id);
    assert.equal(core.BUILT_IN_APP_MAP.has('taller-multiplicacion'),false);
    assert.ok(fs.readFileSync(path.join(ROOT,'public/apps/penaltis-tablas/index.html'),'utf8').includes('id="tab-sums"'));
    assert.ok(!fs.readFileSync(path.join(ROOT,'public/index.html'),'utf8').includes('id="workshopView"'));
    assert.equal(core.BUILT_IN_APPS.filter(a=>['regletas','abaco','bloques-base','matematicas-manipulativas'].includes(a.id)).length,1);
    assert.equal(core.BUILT_IN_APP_MAP.get('matematicas-manipulativas').title,'Matemáticas manipulativas');

    const fullAulaApps = new Set([
      'calculo-mental',
      'operaciones-caja',
      'operaciones-combinadas',
      'taller-division',
      'dictados',
      'reloj-medidas',
      'fracciones-decimales',
      'geometria-robot',
      'taller-escritura',
      'graficos-datos',
      'comunicacion-lenguas',
      'taller-poesia'
    ]);

    for (const app of core.BUILT_IN_APPS) {
      const htmlPath = path.join(ROOT, 'public/apps', app.id, 'index.html');
      assert.ok(fs.existsSync(htmlPath), `Missing app HTML: ${htmlPath}`);
      const html = fs.readFileSync(htmlPath, 'utf8');

      assert.ok(
        html.includes('/registro.js'),
        `App ${app.id} missing /registro.js script`
      );
      assert.ok(
        html.includes('data-aula-read'),
        `App ${app.id} missing data-aula-read for DUA TTS`
      );
      const code = html + Array.from(html.matchAll(/<script src="(\/scripts\/[a-z-]+\.js)"/g),
        ([,src])=>fs.readFileSync(path.join(ROOT,'public',src),'utf8')).join('\n');
      if (app.id === 'taller-problemas' || app.id === 'clases-palabras' || fullAulaApps.has(app.id)) {
        assert.ok(code.includes('Aula.begin('), `App ${app.id} missing Aula.begin(...)`);
        assert.ok(code.includes('Aula.attempt('), `App ${app.id} missing Aula.attempt(...)`);
      }
      if (fullAulaApps.has(app.id)) {
        assert.ok(code.includes('Aula.activate('), `${app.id} missing Aula.activate(...)`);
        assert.ok(code.includes('Aula.hint('), `${app.id} missing Aula.hint(...)`);
        assert.ok(code.includes('Aula.reveal('), `${app.id} missing Aula.reveal(...)`);
      }
      assert.ok(
        swText.includes(`/apps/${app.id}/`),
        `App ${app.id} not precached in public/sw.js`
      );
      assert.ok(
        standaloneText.includes(`'${app.id}'`),
        `App ${app.id} missing from build-standalone.js APP_IDS`
      );
      assert.ok(
        standaloneText.includes(`id: '${app.id}'`),
        `App ${app.id} missing from build-standalone.js DEFAULT_APPS`
      );

      // Parse every inline <script> block with vm.Script
      const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
      let match;
      let scriptCount = 0;
      while ((match = re.exec(html)) !== null) {
        scriptCount++;
        new vm.Script(match[1], { filename: `${app.id}#script-${scriptCount}` });
      }
    }

    // Verify Phase 1 fixes in registro.js and portal.js
    const registroText = fs.readFileSync(path.join(ROOT, 'public/registro.js'), 'utf8');
    assert.ok(
      registroText.includes("const prefix = 'aula-pendiente:';"),
      'registro.js flushOtherStoredQueues must scan aula-pendiente: keys'
    );
    assert.ok(
      registroText.includes('function confirmEndSession()'),
      'registro.js must confirm before ending a recorded classroom session'
    );
    assert.ok(
      registroText.includes("const DARK_MODE_KEY = 'mi-aula-dark';") && registroText.includes('id="aula-dark"'),
      'registro.js must sync unified dark mode (mi-aula-dark) across apps'
    );
    const docenteHtml = fs.readFileSync(path.join(ROOT, 'public/docente.html'), 'utf8');
    const docenteJs = fs.readFileSync(path.join(ROOT, 'public/scripts/docente.js'), 'utf8');
    assert.ok(
      docenteHtml.includes('id="liveSoundBtn"') && docenteJs.includes('function playHelpChime()'),
      'docente panel must provide optional live help sound notification'
    );

    const portalText = fs.readFileSync(path.join(ROOT, 'public/scripts/portal.js'), 'utf8');
    assert.ok(
      portalText.includes('Array.isArray(app.courses)'),
      'portal.js matchesCourse must evaluate structured app.courses'
    );
    assert.ok(
      portalText.includes('syncUrlWithFilters') && portalText.includes('hydrateFiltersFromUrl'),
      'portal.js must synchronize filters with URL query parameters'
    );
  }));

  // 4. Stress-test procedural problem generator in taller-problemas (48 templates x 50 runs = 2,400 instances)
  suites.push(test('Taller de problemas procedural generator + false options + distinct colors (48 templates × 50 runs = 2,400 problems)', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/apps/taller-problemas/index.html'), 'utf8');
    // Distinct colors for Nivel inicial (blue) vs 3.º (green) vs 4.º (amber)
    assert.ok(html.includes('body[data-level="inicial"]'), 'Missing dedicated Nivel inicial color theme');
    const iniAccent = html.match(/body\[data-level="inicial"\][\s\S]*?--accent:\s*(#[0-9a-f]+)/i);
    const g3Accent = html.match(/body\[data-level="3"\][\s\S]*?--accent:\s*(#[0-9a-f]+)/i);
    const g4Accent = html.match(/body\[data-level="4"\][\s\S]*?--accent:\s*(#[0-9a-f]+)/i);
    assert.ok(iniAccent && g3Accent && g4Accent, 'All 3 levels must define --accent');
    assert.notStrictEqual(iniAccent[1], g3Accent[1], 'Nivel inicial and 3.º must have distinct accent colors');
    assert.notStrictEqual(g3Accent[1], g4Accent[1], '3.º and 4.º must have distinct accent colors');

    const startIdx = html.indexOf('const NAMES =');
    const endIdx = html.indexOf('const LEVEL_LABELS =');
    assert.ok(startIdx > 0 && endIdx > startIdx, 'Could not locate PROBLEM_GENERATORS block');
    const shuffleDef = 'function shuffle(arr){const c=[...arr];for(let i=c.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c[i],c[j]]=[c[j],c[i]];}return c;}\n';
    const snippet = shuffleDef + html.slice(startIdx, endIdx) + '\n({ PROBLEM_GENERATORS, enrichChips });';
    const { PROBLEM_GENERATORS: generators, enrichChips } = vm.runInNewContext(snippet);

    let totalGenerated = 0;
    let totalTemplates = 0;
    let hardTemplates = 0;
    for (const [lvl, fns] of Object.entries(generators)) {
      assert.ok(fns.length >= 12, `Level ${lvl} should have at least 12 templates`);
      totalTemplates += fns.length;

      for (const fn of fns) {
        const distinctAnswers = new Set();
        let isHard = false;
        for (let run = 0; run < 50; run++) {
          const p = enrichChips(fn(), lvl);
          if (p.hard) isHard = true;
          totalGenerated++;
          assert.ok(Number.isInteger(p.answer) && p.answer > 0, `${p.id} answer must be positive integer, got ${p.answer}`);
          assert.ok(p.chips.some(c => c.useful), `${p.id} must have useful chips`);
          assert.ok(p.chips.some(c => !c.useful && c.invented), `${p.id} must include at least 1 invented false chip`);
          if (lvl !== 'inicial') {
            assert.ok(p.chips.filter(c => !c.useful).length >= 2, `${p.id} in ${lvl} should have at least 2 false/useless chips`);
          }
          assert.ok(p.opOptions.some(o => o.val === p.op), `${p.id} op ${p.op} must exist in opOptions`);
          assert.ok(p.unitOptions.includes(p.unitCorrect), `${p.id} unitCorrect must exist in unitOptions`);
          assert.strictEqual(new Set(p.unitOptions).size, p.unitOptions.length, `${p.id} unitOptions must be unique`);
          assert.strictEqual(p.steps[p.steps.length - 1].ans, p.answer, `${p.id} last step ans must match answer`);

          for (const st of p.steps) {
            const jsExpr = st.expr
              .replace(/=/g, '')
              .replace(/×/g, '*')
              .replace(/÷/g, '/')
              .replace(/−/g, '-')
              .trim();
            const computed = vm.runInNewContext(jsExpr);
            assert.strictEqual(computed, st.ans, `${p.id} step "${st.expr}" computed ${computed} !== ${st.ans}`);
            assert.ok(Number.isInteger(computed) && computed > 0, `${p.id} step result must be positive integer`);
          }

          // Nivel inicial: verify no-carry / no-borrow on 2-digit + and −
          if (lvl === 'inicial' && (p.op === '+' || p.op === '−')) {
            const m = p.steps[0].expr.match(/(\d+)\s*([+−])\s*(\d+)/);
            if (m) {
              const a = Number(m[1]), b = Number(m[3]);
              if (m[2] === '+') {
                assert.ok((a % 10) + (b % 10) <= 9, `${p.id} inicial carry in ${a}+${b}`);
              } else {
                assert.ok((a % 10) >= (b % 10), `${p.id} inicial borrow in ${a}-${b}`);
              }
            }
          }
          distinctAnswers.add(p.answer);
        }
        if (isHard) hardTemplates++;
        assert.ok(distinctAnswers.size >= 3, `Template in ${lvl} should produce varied answers across runs`);
      }
    }
    assert.strictEqual(totalTemplates, 48, 'Expected 48 problem templates');
    assert.strictEqual(hardTemplates, 8, 'Expected 8 hard distractor templates');
    assert.strictEqual(totalGenerated, 2400, 'Expected 2,400 verified generated problems');
  }));

  // 4b. Stress-test procedural generator in calculo-mental (3 levels × 9 modes × 3 tiers × 30 runs = 2,430 challenges)
  suites.push(test('Cálculo mental exprés procedural generator (3 levels × 9 modes × 3 tiers × 30 runs = 2,430 challenges)', () => {
    const html = fs.readFileSync(path.join(ROOT, 'public/apps/calculo-mental/index.html'), 'utf8');
    const startMarker = '/* === GENERATOR_START === */';
    const endMarker = '/* === GENERATOR_END === */';
    const startIdx = html.indexOf(startMarker);
    const endIdx = html.indexOf(endMarker);
    assert.ok(startIdx > 0 && endIdx > startIdx, 'Could not locate calculo-mental generator markers');

    const snippet = html.slice(startIdx + startMarker.length, endIdx) +
      '\n({ LEVELS, PRACTICE_MODES, STRATEGY_KEYS, getModeLabel, generateChallenge });';
    const gen = vm.runInNewContext(snippet);

    // Exact level names without grade/support labels
    assert.deepStrictEqual(
      Object.values(gen.LEVELS).map(l => l.name),
      ['Fácil', 'Medio', 'Difícil'],
      'Levels must be named exactly Fácil, Medio, Difícil'
    );
    assert.strictEqual(gen.LEVELS.facil.defaultFormat, 'options');
    assert.strictEqual(gen.LEVELS.facil.optionsCount, 3);
    assert.strictEqual(gen.LEVELS.medio.defaultFormat, 'keypad');
    assert.strictEqual(gen.LEVELS.medio.optionsCount, 4);
    assert.strictEqual(gen.LEVELS.dificil.defaultFormat, 'keypad');
    assert.strictEqual(gen.LEVELS.dificil.optionsCount, 4);

    // 9 modes + Fácil label override for potencias10
    assert.strictEqual(gen.PRACTICE_MODES.length, 9, 'Expected 9 practice modes');
    assert.strictEqual(gen.getModeLabel('potencias10', 'facil'), 'Sumar y restar 10');
    assert.strictEqual(gen.getModeLabel('potencias10', 'medio'), '×10, ×100 y :10');

    let totalGenerated = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      const cfg = gen.LEVELS[lvl];
      for (const mode of gen.PRACTICE_MODES) {
        const distinctAnswers = new Set();
        for (const tier of [-1, 0, 1]) {
          for (let run = 0; run < 30; run++) {
            const length = 2 + run%3;
            const pf = mode.key === 'potencias10' ? ['all', 'mul', 'div'][run % 3] : 'all';
            const c = gen.generateChallenge(lvl, mode.key, tier, length, pf);
            if(mode.key==='cadenas'){
              const parts=c.expr.split(' → ');
              assert.strictEqual(parts.length,length+2);
              let value=Number(parts[0]);
              for(const token of parts.slice(1,-1)){
                const [op,n]=token.split(' ');
                value=({'+':value+Number(n),'−':value-n,'×':value*n,'÷':value/n})[op];
                assert.ok(Number.isInteger(value)&&value>=0&&value<=({facil:20,medio:100,dificil:1000})[lvl]);
              }
              assert.strictEqual(value,c.answer);
            }
            totalGenerated++;
            assert.strictEqual(c.levelName, cfg.name);
            assert.ok(Number.isInteger(c.answer) && c.answer >= 0 && c.answer <= cfg.maxVal,
              `Invalid answer ${c.answer} for ${lvl}/${mode.key} (expr: ${c.expr})`);
            assert.ok(!String(c.expr).includes('NaN'), `NaN in expr for ${lvl}/${mode.key}`);
            assert.ok(!String(c.solutionText).includes('NaN'), `NaN in solutionText for ${lvl}/${mode.key}`);
            assert.strictEqual(c.options.length, cfg.optionsCount,
              `Expected ${cfg.optionsCount} options in ${lvl}/${mode.key}, got ${c.options.length}`);
            assert.strictEqual(new Set(c.options).size, c.options.length,
              `Duplicate options in ${lvl}/${mode.key}: ${c.options.join(', ')}`);
            assert.ok(c.options.includes(c.answer),
              `Answer ${c.answer} missing from options [${c.options.join(', ')}] in ${lvl}/${mode.key}`);
            for (const opt of c.options) {
              assert.ok(Number.isInteger(opt) && opt >= 0 && opt <= cfg.maxVal,
                `Out-of-range option ${opt} in ${lvl}/${mode.key}`);
            }
            assert.ok(Array.isArray(c.hintSteps) && c.hintSteps.length >= 2,
              `Missing step-by-step hint in ${lvl}/${mode.key}`);
            const joinedHints = c.hintSteps.join(' | ');
            assert.ok(!/en\s+0\s*\+|\+0(?!\d)|−0(?!\d)|doble de 0/.test(joinedHints + ' | ' + c.solutionText),
              `Degenerate zero decomposition in ${lvl}/${mode.key} (${c.expr}): ${joinedHints}`);
            assert.ok(!new RegExp(`=\\s*${c.answer}(?!\\d|\\s*decenas)`).test(joinedHints),
              `Hint leaks answer ${c.answer} in ${lvl}/${mode.key} (${c.expr}): ${joinedHints}`);
            assert.ok(typeof c.solutionText === 'string' && c.solutionText.length > 0,
              `Missing solutionText in ${lvl}/${mode.key}`);
            if (lvl === 'facil') {
              assert.ok(c.visual && typeof c.visual.type === 'string',
                `Expected visual aid in Fácil for ${mode.key}/${c.strategyKey}`);
            }
            distinctAnswers.add(c.answer);
          }
        }
        assert.ok(distinctAnswers.size >= 4, `Mode ${mode.key} in ${lvl} should produce varied answers`);
      }
    }
    assert.strictEqual(totalGenerated, 2430, 'Expected 2,430 verified mental-math challenges');
  }));

  // 4c. Stress-test procedural generators of the 5 new apps
  function loadGenerator(appId, exportExpr) {
    const html = fs.readFileSync(path.join(ROOT, 'public/apps', appId, 'index.html'), 'utf8');
    const startMarker = '/* === GENERATOR_START === */';
    const endMarker = '/* === GENERATOR_END === */';
    const startIdx = html.indexOf(startMarker);
    const endIdx = html.indexOf(endMarker);
    assert.ok(startIdx > 0 && endIdx > startIdx, `Could not locate generator markers in ${appId}`);
    return vm.runInNewContext(html.slice(startIdx + startMarker.length, endIdx) + '\n' + exportExpr);
  }

  suites.push(test('Operaciones y división en caja generator (3 levels × 6 modes × 30 runs = 540 challenges)', () => {
    const gen = loadGenerator('operaciones-caja', '({ LEVELS, PRACTICE_MODES, generateChallenge, makeCustomChallenge });');
    const html = fs.readFileSync(path.join(ROOT, 'public/apps/operaciones-caja/index.html'), 'utf8');
    assert.ok(html.includes("cls: 'carry-d'") && html.includes("cls: 'carry-u'"), '2-digit multiplication must always render 2 carry rows (units and tens)');
    assert.ok(html.includes('helper-cell carry-s'), '2-digit multiplication must include optional sum carry row');
    assert.ok(html.includes('id="customOpDialog"'), 'Missing custom operation dialog in operaciones-caja');
    assert.deepStrictEqual(Object.values(gen.LEVELS).map(l => l.name), ['Fácil', 'Medio', 'Difícil']);
    assert.strictEqual(gen.PRACTICE_MODES.length, 6);
    let count = 0;
    let twoDigitCount = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      for (const m of gen.PRACTICE_MODES) {
        for (let i = 0; i < 30; i++) {
          const c = gen.generateChallenge(lvl, m.key);
          assert.ok(c && typeof c === 'object' && !JSON.stringify(c).includes('NaN'), `Invalid challenge in ${lvl}/${m.key}`);
          if (c.opType === 'multiplicar' && c.isTwoDigit) {
            twoDigitCount++;
            assert.ok(Array.isArray(c.carriesUnits) && c.carriesUnits.length === c.cols, 'Missing carriesUnits in 2-digit mul');
            assert.ok(Array.isArray(c.carriesTens) && c.carriesTens.length === c.cols, 'Missing carriesTens in 2-digit mul');
          }
          count++;
        }
      }
      // Verify cero al cociente and 2-digit division subfilters
      for (let i = 0; i < 15; i++) {
        const z = gen.generateChallenge(lvl, 'division', 'cero');
        assert.ok(z.quotientDigits.includes(0), `Expected 0 in quotient for cero subfilter: ${z.prompt} = ${z.quotient}`);
        assert.strictEqual(z.divisor * z.quotient + z.remainder, z.dividend);
        assert.ok(z.remainder < z.divisor);
        const d2 = gen.generateChallenge(lvl, 'division', 'div2');
        assert.ok(d2.divisor >= 10 && d2.divisor <= 99, `Expected 2-digit divisor: ${d2.prompt}`);
        assert.strictEqual(d2.divisor * d2.quotient + d2.remainder, d2.dividend);
        assert.ok(d2.remainder < d2.divisor);
      }
    }
    const customDiv2 = gen.makeCustomChallenge(':', 240, 15);
    assert.strictEqual(customDiv2.quotient, 16);
    assert.strictEqual(customDiv2.remainder, 0);
    assert.strictEqual(count, 540);
    assert.ok(twoDigitCount > 0, 'Expected 2-digit multiplication challenges in dificil');

    // Verify sub-filters and custom operation builder
    for (let i = 0; i < 10; i++) {
      const m2 = gen.generateChallenge('dificil', 'multiplicar', 'mul2');
      assert.strictEqual(m2.isTwoDigit, true, 'subFilter mul2 must force 2-digit multiplication');
      const m1 = gen.generateChallenge('dificil', 'multiplicar', 'mul1');
      assert.strictEqual(m1.isTwoDigit, false, 'subFilter mul1 must force 1-digit multiplication');
      const dEx = gen.generateChallenge('medio', 'division', 'exacta');
      assert.strictEqual(dEx.remainder, 0, 'subFilter exacta must force remainder 0');
      const dRe = gen.generateChallenge('medio', 'division', 'resto');
      assert.ok(dRe.remainder > 0, 'subFilter resto must force remainder > 0');
    }
    const custMul = gen.makeCustomChallenge('x', 348, 26);
    assert.strictEqual(custMul.product, 9048);
    assert.strictEqual(custMul.isTwoDigit, true);
    const custDiv = gen.makeCustomChallenge(':', 857, 6);
    assert.strictEqual(custDiv.quotient, 142);
    assert.strictEqual(custDiv.remainder, 5);
  }));

  suites.push(test('Operaciones combinadas generator (4 levels × 5 modes × 30 runs = 600 challenges)', () => {
    const gen = loadGenerator('operaciones-combinadas', '({ LEVELS, PRACTICE_MODES, generateChallenge, solveAllSteps, getValidNextSteps });');
    assert.deepStrictEqual(Object.keys(gen.LEVELS), ['inicial', 'facil', 'medio', 'dificil']);
    assert.strictEqual(gen.PRACTICE_MODES.length, 5);
    let count = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      for (const m of gen.PRACTICE_MODES) {
        const answers = new Set();
        for (let i = 0; i < 30; i++) {
          const c = gen.generateChallenge(lvl, m.key);
          assert.ok(Number.isInteger(c.answer) && c.answer >= 0, `Invalid answer ${c.answer} for ${c.expr}`);
          assert.ok(Array.isArray(c.history) && c.history.length >= 2, `Expected >=2 steps in ${c.expr}`);
          assert.ok(!c.expr.includes('NaN') && !c.solutionText.includes('NaN'));
          if (lvl === 'inicial') {
            assert.ok(!/[×:]/.test(c.expr), `3rd-grade level must only use +, − and parentheses: ${c.expr}`);
          }
          const valid = gen.getValidNextSteps(c.tree);
          assert.ok(valid.length >= 1, `No valid first step for ${c.expr}`);
          const reSolved = gen.solveAllSteps(c.tree);
          assert.strictEqual(reSolved.answer, c.answer);
          answers.add(c.answer);
          count++;
        }
        assert.ok(answers.size >= 4, `Expected varied answers for ${lvl}/${m.key}`);
      }
    }
    assert.strictEqual(count, 600);
  }));

  suites.push(test('Taller de la división generator (4 tabs × 30 runs = 120 challenges)', () => {
    const gen = loadGenerator('taller-division', '({ TABS, ITEMS, generateChallenge });');
    assert.strictEqual(gen.TABS.length, 4);
    let count = 0;
    for (const tab of gen.TABS) {
      for (let i = 0; i < 30; i++) {
        const c = gen.generateChallenge(tab.key, { shareMode: ['mixto', 'exacta', 'resto'][i % 3], itemKey: i === 0 ? 'monedas' : 'auto' });
        assert.ok(c && typeof c.prompt === 'string' && c.prompt.length > 0);
        if (tab.key === 'reparto' || tab.key === 'agrupar') {
          assert.strictEqual(c.divisor * c.quotient + c.remainder, c.dividend);
          assert.ok(c.remainder >= 0 && c.remainder < c.divisor);
          if (tab.key === 'reparto') assert.strictEqual(c.people.length, c.divisor);
        } else {
          assert.ok(Array.isArray(c.options) && c.options.includes(c.answer));
        }
        count++;
      }
    }
    assert.strictEqual(count, 120);
  }));

  suites.push(test('Taller de dictados con audio procedural generator & grading engine (25 rules, 150 static + 750 procedural)', () => {
    const gen = loadGenerator('dictados', '({ LEVELS, RULE_SETS, getRulesForLevel, generateRuleSentence, buildSpokenText, gradeDictation, generateSession });');
    assert.deepStrictEqual(Object.values(gen.LEVELS).map(l => l.name), ['Fácil', 'Medio', 'Difícil']);
    const allRules = [
      ...gen.getRulesForLevel('facil'),
      ...gen.getRulesForLevel('medio'),
      ...gen.getRulesForLevel('dificil')
    ];
    assert.strictEqual(allRules.length, 25, 'Expected 25 dictation rule sets');
    let totalSentences = 0;
    for (const rule of allRules) {
      assert.ok(rule.sentences.length >= 6, `Rule ${rule.id} should have at least 6 sentences`);
      for (const item of rule.sentences) {
        totalSentences++;
        assert.strictEqual(item.chunks.join(' '), item.text, `Chunks mismatch in ${rule.id}`);
        const spoken = gen.buildSpokenText(item.text, true);
        assert.ok(typeof spoken === 'string' && spoken.length > 0);
        const g = gen.gradeDictation(item.text, item.text, rule);
        assert.strictEqual(g.status, 'perfect', `Self-grade failed on "${item.text}"`);
      }
      const seen = new Set();
      for (let k = 0; k < 30; k++) {
        const dyn = gen.generateRuleSentence(rule);
        assert.strictEqual(dyn.chunks.join(' '), dyn.text, `Procedural chunks mismatch in ${rule.id}`);
        assert.strictEqual(gen.gradeDictation(dyn.text, dyn.text, rule).status, 'perfect', `Procedural self-grade failed in ${rule.id}`);
        seen.add(dyn.text);
      }
      assert.ok(seen.size >= 15, `Expected high procedural variety in dictados/${rule.id}, got ${seen.size}`);
    }
    assert.strictEqual(totalSentences, 150);
  }));

  suites.push(test('Taller de reloj y medidas generator (3 levels × 6 modes × 30 runs = 540 challenges)', () => {
    const gen = loadGenerator('reloj-medidas', '({ LEVELS, PRACTICE_MODES, generateChallenge });');
    assert.deepStrictEqual(Object.values(gen.LEVELS).map(l => l.name), ['Fácil', 'Medio', 'Difícil']);
    assert.strictEqual(gen.PRACTICE_MODES.length, 6);
    let count = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      for (const m of gen.PRACTICE_MODES) {
        for (let i = 0; i < 30; i++) {
          const c = gen.generateChallenge(lvl, m.key);
          assert.ok(c && typeof c === 'object' && !JSON.stringify(c).includes('NaN'), `Invalid challenge in ${lvl}/${m.key}`);
          count++;
        }
      }
    }
    assert.strictEqual(count, 540);
  }));

  suites.push(test('Fracciones, decimales y porcentajes generator (3 levels × 7 modes × 30 runs = 630 challenges)', () => {
    const gen = loadGenerator('fracciones-decimales', '({ LEVELS, PRACTICE_MODES, generateChallenge });');
    assert.deepStrictEqual(Object.values(gen.LEVELS).map(l => l.name), ['Fácil', 'Medio', 'Difícil']);
    assert.strictEqual(gen.PRACTICE_MODES.length, 7);
    let count = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      for (const m of gen.PRACTICE_MODES) {
        for (let i = 0; i < 30; i++) {
          const c = gen.generateChallenge(lvl, m.key);
          if (m.key !== "mixto") assert.strictEqual(c.modeKey,m.key);
          assert.ok(c && typeof c === 'object' && !JSON.stringify(c).includes('NaN'), `Invalid challenge in ${lvl}/${m.key}`);
          count++;
        }
      }
    }
    assert.strictEqual(count, 630);
  }));

  suites.push(test('Geometría y el robot de las flechas generator (3 levels × 5 modes × 40 runs = 600 challenges)', () => {
    const gen = loadGenerator('geometria-robot', '({ LEVELS, PRACTICE_MODES, generateChallenge, simulateRobotPath });');
    assert.deepStrictEqual(Object.values(gen.LEVELS).map(l => l.name), ['Fácil', 'Medio', 'Difícil']);
    assert.strictEqual(gen.PRACTICE_MODES.length, 5);
    let count = 0;
    for (const lvl of Object.keys(gen.LEVELS)) {
      for (const m of gen.PRACTICE_MODES) {
        for (let i = 0; i < 40; i++) {
          const c = gen.generateChallenge(lvl, m.key);
          assert.ok(c && typeof c === 'object' && !JSON.stringify(c).includes('NaN'), `Invalid challenge in ${lvl}/${m.key}`);
          if (c.kind === 'robot-trace') {
            const sim = gen.simulateRobotPath(c.size, c.start, c.arrows, c.obstacles || []);
            assert.ok(sim.valid, `Robot path invalid in ${lvl}`);
            assert.strictEqual(sim.end.r, c.target.r);
            assert.strictEqual(sim.end.c, c.target.c);
          }
          count++;
        }
      }
    }
    assert.strictEqual(count, 600);
  }));

  suites.push(test('Upgraded ortografia (with Ruta DUA) & clases-palabras procedural generators', () => {
    const orthoData = fs.readFileSync(path.join(ROOT, 'public/apps/ortografia/data.js'), 'utf8');
    const orthoCtx = vm.runInNewContext(orthoData + '\n({ LETTERS, SIGNS, RUTA_STAGES, DIPTONGOS_HIATOS, DIACRITICAS, generateCapsDynamic, generateSignsDynamic });');
    assert.ok(orthoCtx.LETTERS.length >= 70, 'Expected at least 70 LETTERS items in ortografia');
    assert.ok(orthoCtx.LETTERS.some(x => x.group === 'lly'), 'Missing ll/y items in ortografia');
    assert.ok(orthoCtx.LETTERS.some(x => x.group === 'dz'), 'Missing -d/-z items in ortografia');
    assert.ok(orthoCtx.SIGNS.length >= 24, 'Expected at least 24 SIGNS items in ortografia');
    assert.ok(orthoCtx.SIGNS.some(x => x.group === 'puntoycoma'), 'Missing puntoycoma items in ortografia');
    assert.strictEqual(orthoCtx.RUTA_STAGES.length, 6, 'Expected 6 progressive stages in Ruta DUA');
    assert.ok(orthoCtx.DIPTONGOS_HIATOS.length >= 24, 'Expected at least 24 diptongo/hiato items');
    assert.ok(orthoCtx.DIACRITICAS.length >= 20, 'Expected at least 20 tilde diacrítica items');
    assert.strictEqual(orthoCtx.generateCapsDynamic(12).length, 12);
    assert.strictEqual(orthoCtx.generateSignsDynamic('all', 18).length, 18);
    assert.ok(orthoCtx.generateSignsDynamic('puntoycoma', 12).length >= 10);

    const swText = fs.readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8');
    assert.ok(swText.includes('/apps/ortografia/ruta-dua.js'), 'ruta-dua.js must be precached in public/sw.js');

    const clasesGen = loadGenerator('clases-palabras', '({ generateTabDeck });');
    for (const tab of ['detect', 'classify', 'agree', 'sentence', 'tense', 'conjugate', 'modality']) {
      for (const lvl of ['inicial', '3', '4']) {
        const deck = clasesGen.generateTabDeck(tab, lvl, 18);
        assert.strictEqual(deck.length, 18, `Bad deck length for clases-palabras/${tab}/${lvl}`);
      }
    }

    const comGen = loadGenerator('comunicacion-lenguas', '({ LEVELS, MODES, BANK, BRAILLE_MAP, LSE_HANDS, generateDeck });');
    assert.strictEqual(comGen.MODES.length, 5, 'Expected 5 modes in comunicacion-lenguas');
    let totalComItems = 0;
    let brailleBuildCount = 0;
    let spotInformalCount = 0;
    for (const m of comGen.MODES) {
      for (const lvl of comGen.LEVELS) {
        const d = comGen.generateDeck(m.id, lvl);
        assert.ok(d.length >= 12, `Expected >=12 items for comunicacion-lenguas/${m.id}/${lvl}, got ${d.length}`);
        totalComItems += d.length;
        for (const it of d) {
          assert.ok(it.opts.includes(it.ans), `Missing answer in opts for ${m.id}/${lvl}`);
          assert.strictEqual(new Set(it.opts).size, it.opts.length, `Duplicate opts in ${m.id}/${lvl}`);
          assert.ok(it.hint && it.q && it.text);
          if (it.type === 'braille-build') brailleBuildCount++;
          if (it.type === 'spot-informal') spotInformalCount++;
        }
      }
    }
    assert.ok(totalComItems >= 188, `Expected at least 188 challenges in comunicacion-lenguas, got ${totalComItems}`);
    assert.ok(brailleBuildCount >= 6, `Expected at least 6 braille-build challenges, got ${brailleBuildCount}`);
    assert.ok(spotInformalCount >= 6, `Expected at least 6 spot-informal challenges, got ${spotInformalCount}`);
    assert.ok(Object.keys(comGen.BRAILLE_MAP).length >= 26, 'Expected complete A-Z Braille map');
    const vis = require('../public/apps/comunicacion-lenguas/visuales-lse-braille.js');
    assert.strictEqual(vis.LSE_ENTRIES.length, 27, 'Expected 27 LSE letters (A-Z + Ñ)');
    assert.strictEqual(vis.BRAILLE_ENTRIES.length, 32, 'Expected 32 Spanish Braille entries (A-Z + Ñ + 5 accented vowels)');
    assert.ok(vis.LSE_COMMON_SIGNS.length >= 20, `Expected at least 20 common LSE signs, got ${vis.LSE_COMMON_SIGNS.length}`);
    assert.ok(vis.LSE_SIGN_BY_ID.socorro && vis.LSE_SIGN_BY_ID.gracias && vis.LSE_SIGN_BY_ID.por_favor && vis.LSE_SIGN_BY_ID.bano);
    assert.ok(vis.renderLseHandSvg('Ñ').includes('<img') && vis.renderBrailleCellSvg('Á').includes('<svg') && vis.renderLseSignSvg('socorro').includes('<img'));
    assert.ok(fs.existsSync(path.join(ROOT, 'public/apps/comunicacion-lenguas/img/lse_ny.webp')));
    assert.ok(fs.existsSync(path.join(ROOT, 'public/apps/comunicacion-lenguas/img/lse_u.webp')));
    assert.ok(fs.existsSync(path.join(ROOT, 'public/apps/comunicacion-lenguas/img/sign_socorro.webp')));
    assert.ok(fs.existsSync(path.join(ROOT, 'public/apps/comunicacion-lenguas/img/sign_bano.webp')));
    assert.ok(swText.includes('/apps/comunicacion-lenguas/visuales-lse-braille.js'), 'visuales-lse-braille.js must be precached in public/sw.js');

    const poesiaGen = loadGenerator('taller-poesia', '({ LEVELS, MODES, BANK, generateDeck });');
    assert.strictEqual(poesiaGen.MODES.length, 5, 'Expected 5 practice modes in taller-poesia');
    let totalPoesiaItems = 0;
    let spotVerseCount = 0;
    let orderStanzaCount = 0;
    let pairRhymeCount = 0;
    let clapCountTotal = 0;
    for (const m of poesiaGen.MODES) {
      for (const lvl of poesiaGen.LEVELS) {
        const d = poesiaGen.generateDeck(m.id, lvl);
        assert.ok(d.length >= 12, `Expected >=12 items for taller-poesia/${m.id}/${lvl}, got ${d.length}`);
        totalPoesiaItems += d.length;
        for (const it of d) {
          assert.ok(it.opts.includes(it.ans), `Missing answer in opts for taller-poesia/${m.id}/${lvl}`);
          assert.strictEqual(new Set(it.opts).size, it.opts.length, `Duplicate opts in taller-poesia/${m.id}/${lvl}`);
          assert.ok(it.hint && it.q && it.text);
          if (it.type === 'spot-verse') spotVerseCount++;
          if (it.type === 'order-stanza') orderStanzaCount++;
          if (it.type === 'pair-rhyme') pairRhymeCount++;
          if (it.type === 'clap-count') clapCountTotal++;
        }
      }
    }
    assert.ok(totalPoesiaItems >= 195, `Expected at least 195 challenges in taller-poesia, got ${totalPoesiaItems}`);
    assert.ok(spotVerseCount >= 6 && orderStanzaCount >= 6 && pairRhymeCount >= 6 && clapCountTotal >= 6);
    const ant = require('../public/apps/taller-poesia/antologia.js');
    assert.strictEqual(ant.POETS.length, 14, 'Expected 14 poets/tradition entries in antologia.js');
    assert.ok(ant.POEMS.length >= 25, `Expected >=25 poems in antologia.js, got ${ant.POEMS.length}`);
    assert.ok(ant.POET_BY_ID.labordeta && ant.POET_BY_ID.becquer, 'Expected Aragonese/linked poets Labordeta & Bécquer');
    assert.ok(ant.POEM_BY_ID['canto-a-la-libertad'].stanzas.length >= 7, 'Expected full Canto a la libertad');
    assert.ok(ant.POEM_BY_ID['senor-don-gato'].stanzas.length >= 8, 'Expected full Señor Don Gato poem');
    assert.ok(ant.POEM_BY_ID['el-burro-flautista'].stanzas.length >= 7, 'Expected full El burro flautista poem');
    assert.ok(ant.POEM_BY_ID['la-cigarra-y-la-hormiga'].stanzas.length >= 8, 'Expected full La cigarra y la hormiga poem');
    assert.ok(ant.POEM_BY_ID['el-lagarto-esta-llorando'].stanzas.length >= 4, 'Expected full El lagarto está llorando poem');
    assert.ok(ant.RHYME_FAMILIES.length >= 10 && ant.STANZA_TEMPLATES.length >= 4);
    for (const p of ant.POETS) {
      assert.ok(fs.existsSync(path.join(ROOT, `public/apps/taller-poesia/img/${p.id}.webp`)), `Missing portrait ${p.id}.webp`);
    }
    assert.ok(swText.includes('/apps/taller-poesia/antologia.js'), 'antologia.js must be precached in public/sw.js');

    const logicGen = loadGenerator('logica-balanzas', '({ generateLogicChallenge, countSolutions });');
    for (const tab of ['scales', 'vitrinas', 'patterns']) {
      for (const lvl of ['inicial', '3', '4']) {
        for (let i = 0; i < 30; i++) {
          const ch = logicGen.generateLogicChallenge(tab, lvl);
          if (tab === 'vitrinas') {
            assert.strictEqual(
              logicGen.countSolutions(ch.solution, ch.clues),
              1,
              `Vitrinas challenge for ${lvl} must have exactly 1 unique solution`
            );
          } else {
            assert.ok(Number.isInteger(ch.answer) && ch.answer > 0, `Invalid answer for logica-balanzas/${tab}/${lvl}`);
            assert.ok(ch.options.includes(ch.answer), `Missing answer in options for logica-balanzas/${tab}/${lvl}`);
            assert.strictEqual(new Set(ch.options).size, ch.options.length, `Duplicate options in logica-balanzas/${tab}/${lvl}`);
          }
        }
      }
    }
  }));

  suites.push(test('Temperaturas sin empates, azar y banco de léxico por curso', () => {
    const source = id => fs.readFileSync(path.join(__dirname, '..', 'public','apps',id,'index.html'),'utf8');
    const chart = source('graficos-datos');
    const generate = vm.runInNewContext(chart.slice(chart.indexOf('const THEMES'),chart.indexOf('const $ = id'))+';generateDataChallenge');
    const maxima = new Set();
    for(let i=0;i<6000;i++){
      const level=i%3+1;
      const c=generate('lineas',level);
      const maximum=Math.max(...c.vals);
      assert.strictEqual(c.vals.filter(v=>v===maximum).length,1);
      const day=c.days[c.vals.indexOf(maximum)];
      maxima.add(day);
      const repeated=c.vals.filter(v=>c.vals.indexOf(v)!==c.vals.lastIndexOf(v));
      assert.strictEqual(repeated.length,2);
      assert.strictEqual(c.answer,c.prompt.includes('MODA')?repeated[0]+' °C':day);
      assert.ok(c.options.includes(c.answer));
      const bag=generate('probabilidad',level);
      assert.ok(bag.options.includes(bag.answer));
    }
    assert.strictEqual(maxima.size,5);
    const words=source('palabras');
    const entries=vm.runInNewContext(words.slice(words.indexOf('const LEX_DATA='),words.indexOf('const lexTopic='))+';LEX_DATA');
    assert.strictEqual(new Set(entries.map(x=>x.q)).size,224);
    assert.ok(entries.some(x=>x.cat==='Sinónimos de la salud'));
    for(const entry of entries){
      assert.ok(entry.opts.includes(entry.ans));
      assert.strictEqual(new Set(entry.opts).size,entry.opts.length);
      if(entry.left)assert.strictEqual(entry.left+entry.ans,entry.result);
    }
    for(const course of ['3','4']){
      assert.strictEqual(new Set(entries.filter(x=>!x.course||x.course===course).map(x=>x.cat)).size,11);
    }
  }));


  // 5. Unit tests for core.mjs analytics, pagination & student report
  suites.push(test('core.mjs aggregateDashboard pagination + metrics + weakSpots', () => {
    const now = Date.now();
    const summaries = [];
    for (let i = 0; i < 65; i++) {
      summaries.push({
        token: `tok-${i}`,
        code: `AAA-${100 + i}`,
        app: i % 2 === 0 ? 'ortografia' : 'taller-problemas',
        appTitle: i % 2 === 0 ? 'Taller de ortografía' : 'Taller de problemas paso a paso',
        students: [i % 2 === 0 ? 'Lucía G.' : 'Mateo R.'],
        status: i === 0 ? 'activa' : 'finalizada',
        createdAt: new Date(now - i * 3600 * 1000).toISOString(),
        lastActivityAt: new Date(now - i * 1000).toISOString(),
        attempts: 4,
        correct: i === 0 ? 1 : 3,
        accuracy: i === 0 ? 25 : 75,
        hints: i === 0 ? 3 : 0,
        reveals: 0,
        activeMs: 60000
      });
    }

    const res = core.aggregateDashboard({
      summaries,
      students: [{ name: 'Lucía G.', course: '3.º' }, { name: 'Mateo R.', course: '3.º' }],
      weakRows: [
        { app: 'ortografia', appTitle: 'Taller de ortografía', mode: 'Tildes', level: '3.º', attempts: 5, correct: 2 },
        { app: 'taller-problemas', appTitle: 'Taller de problemas paso a paso', mode: 'Paso a paso', level: '4.º', attempts: 4, correct: 4 },
        { app: 'clases-palabras', appTitle: 'Clases de palabras y oraciones', mode: 'Detecta', level: '3.º', attempts: 2, correct: 0 }
      ],
      page: 2,
      pageSize: 25,
      filters: {},
      nowMs: now
    });

    assert.strictEqual(res.metrics.totalSessions, 65);
    assert.strictEqual(res.metrics.activeSessions, 1);
    assert.strictEqual(res.sessions.length, 25);
    assert.strictEqual(res.pagination.page, 2);
    assert.strictEqual(res.pagination.totalPages, 3);
    assert.strictEqual(res.pagination.startIndex, 26);
    assert.strictEqual(res.pagination.endIndex, 50);
    assert.strictEqual(res.pagination.hasPrev, true);
    assert.strictEqual(res.pagination.hasNext, true);
    assert.strictEqual(res.liveSessions.length, 1);
    assert.strictEqual(res.liveSessions[0].needsAttention, true);
    assert.strictEqual(res.weakSpots.length, 1);
    assert.strictEqual(res.weakSpots[0].accuracy, 40);
  }));

  suites.push(test('core.mjs buildStudentReport computes weekly evolution, trend, strengths & toReinforce', () => {
    const w1 = new Date('2026-10-05T10:00:00Z').toISOString();
    const w2 = new Date('2026-10-19T10:00:00Z').toISOString();
    const summaries = [
      { token: 'a', app: 'taller-problemas', appTitle: 'Taller de problemas paso a paso', students: ['Lucía G.'], createdAt: w1, attempts: 4, correct: 2, accuracy: 50, hints: 2, reveals: 0, activeMs: 120000 },
      { token: 'b', app: 'clases-palabras', appTitle: 'Clases de palabras y oraciones', students: ['Lucía G.'], createdAt: w2, attempts: 4, correct: 4, accuracy: 100, hints: 0, reveals: 0, activeMs: 180000 }
    ];
    const attemptEvents = [
      { app: 'taller-problemas', appTitle: 'Taller de problemas paso a paso', mode: 'Paso a paso', level: '3.º', correct: false },
      { app: 'taller-problemas', appTitle: 'Taller de problemas paso a paso', mode: 'Paso a paso', level: '3.º', correct: false },
      { app: 'taller-problemas', appTitle: 'Taller de problemas paso a paso', mode: 'Paso a paso', level: '3.º', correct: true },
      { app: 'clases-palabras', appTitle: 'Clases de palabras y oraciones', mode: 'Detecta', level: '3.º', correct: true },
      { app: 'clases-palabras', appTitle: 'Clases de palabras y oraciones', mode: 'Detecta', level: '3.º', correct: true }
    ];

    const report = core.buildStudentReport({
      studentName: 'Lucía G.',
      studentCourse: '3.º',
      summaries,
      attemptEvents,
      apps: core.BUILT_IN_APPS,
      range: 'all'
    });

    assert.strictEqual(report.overview.sessions, 2);
    assert.strictEqual(report.overview.accuracy, 75);
    assert.strictEqual(report.timeline.length, 2);
    assert.strictEqual(report.trendDelta, 50);
    assert.strictEqual(report.strengths.length, 1);
    assert.strictEqual(report.toReinforce.length, 1);
    assert.strictEqual(report.byApp.length, 2);
  }));

  // 6. End-to-end HTTP integration test against server.js
  suites.push(test('End-to-end HTTP test (catalog, batch QR, events, security, rename, restore)', async () => {
    // Verify demo.js lists all built-in apps
    const demoText = fs.readFileSync(path.join(ROOT, 'public/scripts/demo.js'), 'utf8');
    for (const app of core.BUILT_IN_APPS) {
      assert.ok(demoText.includes(`"id": "${app.id}"`), `demo.js missing built-in app ${app.id}`);
    }

    const port = 34000 + Math.floor(Math.random() * 10000);
    const tmpDb = path.join(os.tmpdir(), `mi-aula-test-${Date.now()}-${Math.random().toString(16).slice(2)}.json`);
    const base = `http://127.0.0.1:${port}`;

    const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      env: { ...process.env, PORT: String(port), HOST: '127.0.0.1', AULA_DB_PATH: tmpDb },
      stdio: ['ignore', 'pipe', 'pipe']
    });

    try {
      // Wait for server ready
      let ready = false;
      for (let i = 0; i < 40; i++) {
        try {
          const r = await fetch(`${base}/api/apps`);
          if (r.ok) { ready = true; break; }
        } catch {}
        await new Promise(r => setTimeout(r, 120));
      }
      assert.ok(ready, 'Test server did not start in time');

      // Check core pages & all built-in apps return 200
      const pages = ['/', '/abrir', '/docente', '/sw.js', '/registro.js', ...core.BUILT_IN_APPS.map(a => `/apps/${a.id}/`)];
      for (const p of pages) {
        const r = await fetch(`${base}${p}`);
        assert.strictEqual(r.status, 200, `Expected HTTP 200 for ${p}, got ${r.status}`);
      }

      // Malformed URI must return 400 (not 500)
      assert.strictEqual((await fetch(`${base}/%E0%A4%A`)).status, 400);

      const appsResp = await (await fetch(`${base}/api/apps`)).json();
      assert.strictEqual(appsResp.apps.length, core.BUILT_IN_APPS.length);

      // Batch session creation
      const batchRes = await fetch(`${base}/api/sessions/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ app: 'taller-problemas', groups: [['Lucía G.'], ['Mateo R.']] })
      });
      assert.strictEqual(batchRes.status, 201);
      const batchData = await batchRes.json();
      assert.strictEqual(batchData.sessions.length, 2);

      const shortcut = await fetch(base + batchData.sessions[0].shortUrl + '?actividad=tema-1', {redirect:'manual'});
      assert.equal(shortcut.status,302);
      assert.ok(shortcut.headers.get('location').includes('?aula=1&actividad=tema-1#sesion='));

      // Record events for Lucía G. (including formula-like answer to test CSV neutralization)
      const evRes = await fetch(`${base}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: batchData.sessions[0].token,
          events: [
            { id: 'e1', kind: 'attempt', taskId: 't1', mode: 'Paso a paso', level: '3.º Primaria', prompt: 'P1', answer: '415', correct: true, activeMs: 30000 },
            { id: 'e2', kind: 'attempt', taskId: 't2', mode: 'Paso a paso', level: '3.º Primaria', prompt: 'P2', answer: '166', correct: true, activeMs: 60000 },
            { id: 'e3', kind: 'attempt', taskId: 't3', mode: 'Paso a paso', level: '3.º Primaria', prompt: 'P3', answer: '=2+2', correct: false, activeMs: 90000 }
          ]
        })
      });
      assert.strictEqual(evRes.status, 200);

      // Cross-origin CSRF protection
      const csrfRes = await fetch(`${base}/api/teacher/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
        body: JSON.stringify({ pin: '1234' })
      });
      assert.strictEqual(csrfRes.status, 403);

      // Teacher login
      const loginRes = await fetch(`${base}/api/teacher/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: '1234' })
      });
      assert.strictEqual(loginRes.status, 200);
      const cookie = loginRes.headers.get('set-cookie').split(';')[0];

      // CSV formula neutralization check
      const csvText = await (await fetch(`${base}/api/teacher/export.csv`, { headers: { Cookie: cookie } })).text();
      assert.ok(csvText.includes("'=2+2"), 'Local export.csv must neutralize formula cells');

      // Paginated dashboard
      const dashRes = await fetch(`${base}/api/teacher/dashboard?page=1&pageSize=10`, { headers: { Cookie: cookie } });
      assert.strictEqual(dashRes.status, 200);
      const dash = await dashRes.json();
      assert.strictEqual(dash.metrics.totalSessions, 2);
      assert.strictEqual(dash.pagination.page, 1);
      assert.strictEqual(dash.pagination.totalItems, 2);
      assert.strictEqual(dash.weakSpots.length, 1);

      // Individual student report
      const repRes = await fetch(`${base}/api/teacher/student-report?student=${encodeURIComponent('Lucía G.')}`, {
        headers: { Cookie: cookie }
      });
      assert.strictEqual(repRes.status, 200);
      const rep = await repRes.json();
      assert.strictEqual(rep.student.name, 'Lucía G.');
      assert.strictEqual(rep.overview.sessions, 1);
      assert.strictEqual(rep.overview.attempts, 3);
      assert.strictEqual(rep.overview.correct, 2);
      assert.strictEqual(rep.toReinforce.length, 1);
      assert.strictEqual(rep.timeline.length, 1);
      const putPlan=async body=>{
        const res=await fetch(base+'/api/teacher/planning',{method:'PUT',headers:{Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(body)});
        assert.equal(res.status,200);
        return res.json();
      };
      const name=dash.students[0].name;
      await putPlan({kind:'profile',key:name,value:{math:1,choices:2}});
      await putPlan({kind:'template',key:'t',value:{app:'mercadito',title:'Dinero',topic:'Compra',level:4}});
      const assigned=await putPlan({kind:'assign',key:'t',value:[name]});
      const resolved=await (await fetch(base+'/api/sessions/resolve?code='+assigned.sessions[0].code)).json();
      assert.ok(resolved.url.startsWith('/apps/guia/'));
      const info=await (await fetch(base+'/api/sessions/info?token='+resolved.url.split('#sesion=')[1])).json();
      assert.equal(info.plan.level,1);
      assert.equal(info.plan.choices,2);
      assert.equal((await fetch(base+'/api/teacher/book')).status,401);
      const book=await (await fetch(base+'/api/teacher/book',{headers:{Cookie:cookie}})).json();
      assert.deepStrictEqual(book.records,[]);
      const pass=await (await fetch(base+'/api/passport',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:resolved.url.split('#sesion=')[1]})})).json();
      assert.deepStrictEqual([pass.practice,pass.independent],[3,2]);
      assert.equal((await fetch(base+'/apps/guia/')).status,200);
      const {room}=await putPlan({kind:'room',key:'r',value:{minutes:5,groups:[[name]],steps:[{type:'Digital',ref:'t'},{type:'Escrita',title:'Texto'}]}});
      const id=room.people[0].id;
      await putPlan({kind:'seat',key:'r',value:id});
      await putPlan({kind:'clock',key:'r',value:'start'});
      const status=await (await fetch(base+'/api/route',{method:'POST',body:JSON.stringify({id})})).json();
      assert.ok(status.code);
      const st=await (await fetch(base+'/api/teacher/station-report?key=r',{headers:{Cookie:cookie}})).json();
      assert.equal(st.rows.length,1);
      // Clean /demostracion route & sanitized full JSON backup
      assert.equal((await fetch(base+'/demostracion')).status, 200);
      assert.equal((await fetch(base+'/api/teacher/backup')).status, 401);
      const bkpRes = await fetch(base+'/api/teacher/backup', { headers: { Cookie: cookie } });
      assert.equal(bkpRes.status, 200);
      const bkp = await bkpRes.json();
      assert.ok(Array.isArray(bkp.students) && Array.isArray(bkp.apps) && bkp.apps.length >= 19);
      assert.strictEqual(bkp.config.pinHash, undefined, 'Backup must not expose pinHash');
      assert.strictEqual(bkp.config.pinSalt, undefined, 'Backup must not expose pinSalt');

      // Cascade rename in local server
      const renRes = await fetch(`${base}/api/teacher/students/rename`, {
        method: 'POST',
        headers: { Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'Lucía G.', to: 'Lucía García' })
      });
      assert.strictEqual(renRes.status, 200);
      const renData = await renRes.json();
      assert.ok(renData.updated.sessions >= 1);
      const repRenamed = await (await fetch(`${base}/api/teacher/student-report?student=${encodeURIComponent('Lucía García')}`, {
        headers: { Cookie: cookie }
      })).json();
      assert.strictEqual(repRenamed.overview.attempts, 3);

      // Restore from backup (merge and replace)
      const restRes = await fetch(`${base}/api/teacher/restore`, {
        method: 'POST',
        headers: { Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'replace', backup: bkp })
      });
      assert.strictEqual(restRes.status, 200);
      const restData = await restRes.json();
      assert.strictEqual(restData.ok, true);
      assert.ok(restData.restored.sessions >= 2);
      const repRestored = await (await fetch(`${base}/api/teacher/student-report?student=${encodeURIComponent('Lucía G.')}`, {
        headers: { Cookie: cookie }
      })).json();
      assert.strictEqual(repRestored.overview.attempts, 3);

      // La cuota de lotes consumida antes no reduce la cuota individual.
      const create = () => fetch(base+'/api/sessions', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({app:'mercadito',students:['Lucía G.']})
      });
      for (let i=0; i<core.SESSION_LIMITS.individual; i++) {
        const res = await create();
        assert.equal(res.status,201,await res.text());
      }
      const limited = await create();
      assert.equal(limited.status,429);
      assert.ok(Number(limited.headers.get('Retry-After'))>0);
    } finally {
      child.kill('SIGTERM');
      try { fs.unlinkSync(tmpDb); } catch {}
      try { fs.unlinkSync(`${tmpDb}.tmp`); } catch {}
    }
  }));

  suites.push(test('Portal y práctica comparten controles y recursos sin conexión', () => {
    const read = file => fs.readFileSync(path.join(ROOT, 'public', file), 'utf8');
    const page = read('index.html');
    for (const id of ['catalogo', 'tasksBtn', 'passportBtn', 'advanced', 'extraFilters']) {
      assert(page.includes('id="' + id + '"'), id);
    }
    for (const [file, source] of [['assets/cuaderno.svg', page], ['styles/practica.css', read('registro.js')]]) {
      assert(read(file).trim() && source.includes('/' + file) && read('sw.js').includes('/' + file), file);
    }
  }));

  suites.push(test('Piezas · práctica visual y ritmo adaptativo', () => {
    require('./taller.cjs');
  }));

  suites.push(test('El club de lectura · scripts, integración y caché',()=>{
  const read=file=>fs.readFileSync(path.join(ROOT,'public',file),'utf8');
  for(const file of ['scripts/lecturas.js','apps/lectura/reader.js','apps/lectura/bank.js','apps/lectura/missions.js','apps/lectura/detectives.js']){
    new vm.Script(read(file));
    assert.ok(read('sw.js').includes('/'+file));
  }
  for(const file of ['apps/lectura/index.html','apps/guia/index.html','demostracion.html','docente.html']){
    assert.match(read(file),/lecturas\.js"><\/script>\s*<script[^>]+retos\.js"><\/script>/);
  }
}));

  for (const s of suites) {
    try {
      await s.fn();
      passed++;
      console.log(`✓ ${s.name}`);
    } catch (err) {
      console.error(`✗ ${s.name}`);
      console.error(err);
      process.exitCode = 1;
    }
  }

  console.log(`\n${passed}/${suites.length} pruebas superadas.`);
}

runTests().catch(err => {
  console.error(err);
  process.exit(1);
});
