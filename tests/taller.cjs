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
