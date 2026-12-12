const assert=require('node:assert/strict');
global.window={};
global.Option=class {constructor(text,value){this.text=text;this.value=value}};
for(const name of ['bank','missions'])require(__dirname+'/../public/apps/lectura/'+name+'.js');
const node=(p,tag,text='',cls='')=>{
 const el={tag,text,cls,children:[],options:[],value:'0',append(s){this.children.push(s)},setAttribute(){},add(o){this.options.push(o)},get selectedOptions(){return [this.options[this.value]]},showModal(){},close(){},remove(){}};
 p.children.push(el);all.push(el);return el
};
const button=(p,t,f)=>Object.assign(node(p,'button',t),{click:f});
let all=[],printed=0;
for(let group=0;group<9;group++)for(let type=0;type<3;type++)for(let opt=0;opt<(group?3:2);opt++){
 all=[];window.Missions.print({children:[]},node,button);
 const [g,r,n,t]=all.filter(x=>x.tag==='select');
 g.value=String(group);g.onchange();n.value=String(opt);r.value='5';t.value=String(type);
 all.filter(x=>x.tag==='input').forEach((el,i)=>el.checked=i<Math.min(7,[3,5,10][opt])||i>=7);
 window.print=()=>{
  const sheets=all.filter(el=>el.tag==='section');
  assert.equal(sheets.length,2);
  assert.equal(sheets[0].children.length,[3,5,10][opt]+2);
  assert.equal(sheets[1].children.length,[3,5,10][opt]+1);
  assert.ok(!all.some(x=>x.text.includes('undefined')));
  printed++;
 };
 all.at(-1).click()
}
assert.equal(printed,78);console.log(printed,'configuraciones de ficha y solucionario');
