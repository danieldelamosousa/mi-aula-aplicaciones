(()=>{
 const groups=window.Detectives.map(g=>({...g,items:g.items.slice()}));
 for(const [name,description] of [
  ['¿A quién se refiere?','Sustituye el pronombre por el nombre que corresponde.'],
  ['Detecta lo que no encaja','Encuentra la contradicción y corrige la historia.'],
  ['Idea principal','Elige un título y distingue los detalles.']
 ])groups.push({name,description,items:[]});
 const cap=s=>s[0].toUpperCase()+s.slice(1);
 for(const s of window.Escenas){
  const {i,name:n,place:p,goal,problem,fix,end,lines:l,a,b,idiom,meaning}=s;
  const other=k=>window.Escenas[(i+k)%30],t=other(1),u=other(2);
  const scene=l.slice(0,2).join(' '),whole=l.join(' ');
  function add(j,text,q,answers,extra={}){
   groups[j].items.push({text,q,answers,visual:s.icon+' '+s.art[0],context:'Antes de regresar a casa, '+n+' tiene una tarea pendiente. ',...extra});
  }
  const clues=(j,parts,q,answers)=>add(j,parts.join(''),q,answers,{parts,visual:'🔎'});
  const where=[p,t.place,u.place],who=[n,t.name,u.name];
  const actions=[goal,t.goal,u.goal];
  add(0,scene,['¿Quién tiene un plan?','¿Dónde está '+n+'?','¿Qué quiere hacer '+n+'?'][i%3],[who,where,actions][i%3]);
  add(1,l[0],'Relaciona cada parte con su pregunta.',[n,goal,p],{slots:['¿Quién?','¿Qué quiere hacer?','¿Dónde?']});
  clues(2,[n+' quiere ',goal,'. De pronto, ',problem,'.'],'¿Qué acción puede ayudar?',[fix,t.fix,u.fix]);
  clues(3,[n+' ve ',a,'. También hay ',b,'.'],'¿En qué lugar está?',[...where]);
  const moods=[['sonríe con orgullo','satisfacción','enfado','miedo'],['frunce el ceño y protesta','enfado','alivio','alegría'],['suspira y deja de temblar','alivio','ira','vergüenza'],['se tapa la cara y se sonroja','vergüenza','orgullo','enfado'],['abre mucho los ojos y exclama «¡No me lo esperaba!»','sorpresa','aburrimiento','tristeza']];
  const [gesture,...feelings]=moods[i%5];
  add(4,(i%5===1?scene:l[0]+' '+l[4])+' '+n+' '+gesture+'.','¿Qué siente '+n+'?',feelings);
  add(5,scene,'Ordena la solución.',l.slice(2,5),{slots:['Primero','Después','Al final']});
  add(6,l[0]+' Un amigo dice que '+n+' «'+idiom+'».','¿Qué significa «'+idiom+'»?',[meaning,t.meaning,u.meaning]);
  const pron=i%2?'él':'ella';
  add(7,t.name+' saluda a '+n+'. '+cap(pron)+' quiere '+goal+'.','¿Quién es «'+pron+'»?',who);
  add(7,n+' y '+t.name+' invitan a '+u.name+'. '+u.name+' les da las gracias.','¿A quién se refiere «les»?',[n+' y '+t.name,u.name,t.name+' y '+u.name]);
  for(const [fact,falsehood,correct] of [[l[0],n+' está en '+t.place+'.',n+' está en '+p+'.'],[scene,'Su plan es '+t.goal+'.','Su plan es '+goal+'.']]){
   const wrong=falsehood;
   const fragments=i%2?[fact,'Todavía es temprano.',wrong]:[fact,wrong,'Todavía es temprano.'];
   add(8,'El lugar y el plan siguen siendo los mismos. '+fragments.join(' '),'¿Qué frase contradice el comienzo?',[wrong,fact,'Todavía es temprano.'],{repair:[correct,'Su plan es '+u.goal+'.','Está en '+u.place+'.'],short:fragments.join(' ')});
  }
  add(9,whole,'¿Qué título resume mejor el relato?',[cap(goal)+' a pesar del problema','Un paseo por '+t.place,'La historia de '+u.name],{short:scene+' '+l[4]});
  const detail=['Es martes.','Es por la mañana.','Son las cinco.','Es primavera.','Es lunes.'][i%5];
  add(9,scene+' '+detail+' '+l[4],'¿Qué detalle podrías quitar sin perder el problema ni la solución?',[detail,cap(problem)+'.',l[4]],{visual:s.site});
 }
 // Un cuarto distractor relacionado con la pregunta, sin mezclar respuestas de otros casos.
 groups.forEach((g,j)=>g.items.forEach((item,k)=>{
  if(item.slots||j<7&&k<30)return;
  const i=j>=7?Math.floor(k/2):k-30;
  const s=window.Escenas[i],other=window.Escenas[(i+3)%30];
  item.advanced=[
   [other.name,other.place,other.goal][i%3],null,'Dejarlo todo como estaba',other.place,
   'Indiferencia',null,other.meaning,
   k%2?s.name:other.name,null,k%2?s.lines[0]:'Un día en '+s.place
  ][j];
 }));
 window.Casos=groups;
})();
