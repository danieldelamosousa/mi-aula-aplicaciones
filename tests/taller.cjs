'use strict';
const {challenge,adapt,shuffle}=require('../public/scripts/taller.js');
const apps=["mercadito","palabras","ortografia","taller-lengua-u3","calculadora","numero-protagonista","taller-multiplicacion","penaltis-tablas","taller-problemas","clases-palabras","expresion-oral","calculo-mental","operaciones-caja","dictados","reloj-medidas","fracciones-decimales","geometria-robot","taller-escritura","graficos-datos"];
function check(value,msg){if(!value)throw new Error(msg);}
for(const app of apps){
  for(const level of [0,1,2]){
    for(let i=0;i<100;i++){
      const {answer,extra,prompt,hint,art,voice}=challenge(app,level);
      check(prompt&&hint&&art&&voice&&answer.length&&answer.every(v=>typeof v==='string'&&v),app);
      const tiles=shuffle([...answer,...extra]);
      for(const token of answer){
        const index=tiles.indexOf(token);
        check(index>=0,app);
        tiles.splice(index,1);
      }
      const nums=(prompt.match(/\d+/g)||[]).map(Number);
      const result=Number(answer.join(''));
      if(app==='mercadito'){
        const total=nums[0];
        check(answer.reduce((acc,s)=>acc+parseInt(s),0)===total,app);
        check(answer.length===Math.floor(total/5)+Math.floor(total%5/2)+total%5%2,app);
      }
      if(app==='calculadora')check(+answer[0]+ +answer[2]===nums[0],app);
      if(app==='numero-protagonista')check(answer.reduce((acc,s)=>acc+Number(s),0)===nums[0],app);
      if(app==='taller-multiplicacion')check(answer.filter(t=>t!=='+').length===nums[0]&&+answer[0]===nums[1],app);
      if(app==='penaltis-tablas')check(result===nums[0]*nums[1],app);
      if(app==='taller-problemas')check(+answer[4]===nums[0]+nums[1],app);
      if(['calculo-mental','operaciones-caja'].includes(app))check(result===nums[0]+nums[1],app);
      if(app==='reloj-medidas')check(+answer[0]<=12&&+answer[0]>=1&&['00','15','30','45'].includes(answer[2]),app);
      if(app==='fracciones-decimales')check(+answer[0]===art.split('paint').length-1&&+answer[2]===art.split('</i>').length-1,app);
      if(app==='graficos-datos')check(result===art.split('</div>')[nums[0]-1].split('</i>').length-1,app);
      if(app==='geometria-robot')check(answer.filter(x=>x==='↑').length===art.split('</span>').length-2,app);
    }
  }
}
check(String(adapt(1,0,true))==='1,1'&&String(adapt(1,1,true))==='2,0','Subir');
check(String(adapt(1,1,false))==='0,0'&&String(adapt(0,0,false))==='0,0','Bajar');
check(String(adapt(2,1,true))==='2,0','Límite');
check(challenge('guia',0)===null&&challenge('ruta',0)===null,'Fuera de las rutas');
console.log('Piezas · 5.700 retos generados en 19 aplicaciones y tres ritmos');

const {languageModes,languageChallenge}=require('../public/scripts/taller.js');
let languageCount=0;
for(const [app,modes] of Object.entries(languageModes))for(const mode of modes){
  for(let level=0;level<4;level++)for(let i=0;i<100;i++){
    const valid=i%2===0;
    const c=languageChallenge(app,level,mode,valid);
    check(c.prompt&&c.hint&&c.voice&&c.art&&c.answer.length,mode);
    check(c.answer.every(t=>t&&typeof t==='string'),mode);
    check(!c.extra.some(t=>c.answer.includes(t)),mode);
    if(mode==='Detectives gramaticales'){
      const sentence=c.prompt.split('«')[1].split('»')[0];
      check(valid===(c.answer[0]==='Está bien'),mode);
      check(new Set([...c.answer,...c.extra]).size===c.extra.length+1,mode);
      const corrected=option=>{
        if(option==='Está bien')return sentence;
        const [,from,to]=option.match(/^Cambiar «(.+)» por «(.+)»$/);
        check(sentence.split(/[ .]/).includes(from),mode);
        return sentence.split(' ').map(word=>word===from?to:word===from+'.'?to+'.':word).join(' ');
      };
      check(corrected(c.answer[0])===c.why&&!c.extra.some(x=>corrected(x)===c.why),mode);
    }
    if(mode==='Letras'||mode==='Sílabas')check(c.print.includes('«'+c.answer.join('')+'»'),mode);
    if(mode==='Ordenar párrafos')check(c.answer.length>=3&&!c.extra.length,mode);
    languageCount++;
  }
}
console.log('Lengua · '+languageCount+' retos de piezas en cuatro ritmos');

const {gradedChallenge,compose,editorBanks,wordLab}=require('../public/scripts/taller.js');
let gradedCount=0;
for(const [app,modes] of Object.entries(languageModes))for(const mode of modes){
  for(let grade=0;grade<4;grade++)for(let pace=0;pace<4;pace++)for(let i=0;i<20;i++){
    const c=gradedChallenge(app,String(grade),pace,mode);
    check(c.prompt&&c.hint&&c.voice&&c.answer.length,mode);
    check(!c.extra.some(t=>c.answer.includes(t)),mode);
    if(c.answer.length>1)check(c.extra.length<=pace,mode+' · ritmo');
    if(mode.startsWith('Detectives de ')){
      const sample=c.prompt.split('«')[1].split('»')[0];
      check((sample===c.caseId)===(c.answer[0]==='Está bien'),mode);
      check(c.extra.length===1 && (sample===c.caseId||c.answer[0]===c.caseId),mode);
    }
    if(mode==='Construir oraciones')check(c.answer.at(-1).endsWith('.'),mode);
    gradedCount++;
  }
}
let phrases=0;
for(let grade=0;grade<4;grade++){
  const banks=editorBanks(grade);
  check(banks.length===grade+4,'Ampliación por curso');
  function visit(path){
    if(path.length<banks.length){
      banks[path.length][1].forEach((_,i)=>visit([...path,i]));
      return;
    }
    const [subject,predicate]=compose(grade,path);
    check(!/undefined|  /.test(subject+' '+predicate)&&predicate.endsWith('.'),'Oración completa');
    check(/^(Los|Las) /.test(subject)===/^(observan|dibujan|buscan) /.test(predicate),'Concordancia');
    phrases++;
  }
  visit([]);
}
for(const [base,...words] of wordLab){
  check(words.every(w=>w.split('|').includes(base)),'Base de '+base);
}
console.log('Lengua · '+gradedCount+' retos por curso y ritmo y '+phrases+' oraciones');
