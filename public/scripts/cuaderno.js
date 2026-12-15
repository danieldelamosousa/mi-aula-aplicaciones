window.Cuaderno=(()=>{
 const el=(parent,tag,text='',cls='')=>{
  const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 function btn(parent,label,fn,active=false){
  const b=el(parent,'button',label,active?'chosen':'');b.type='button';b.onclick=fn;return b;
 }
 function select(parent,label,values,index,fn){
  const box=el(parent,'label',label+' '),s=el(box,'select');
  values.forEach(v=>el(s,'option',v));s.selectedIndex=index;s.onchange=()=>fn(s.selectedIndex);return s;
 }
 function input(parent,label,value,fn,short=false){
  const box=el(parent,'label',label),f=el(box,short?'input':'textarea');
  f.value=value||'';f.oninput=()=>fn(f.value);return f;
 }
 const mix=a=>{
  a=[...a];
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  return a;
 };
 function listen(text){
  if(!window.speechSynthesis)return alert('La lectura en voz alta requiere una voz instalada.');
  speechSynthesis.cancel();const v=new SpeechSynthesisUtterance(text);v.lang='es-ES';v.rate=.88;speechSynthesis.speak(v);
 }
 function printText(text){
  const page=el(document.body,'article',text,'folio');
  document.body.classList.add('paperOnly');
  try{window.print();}finally{page.remove();document.body.classList.remove('paperOnly');}
 }
 function frame(parent,s,i){
  const e=el(parent,'span','','vignette');
  e.setAttribute('role','img');e.setAttribute('aria-label',s.name+' · '+s.place+' · '+s.lines[i]);
  el(e,'span',s.site);el(e,'b',s.icon);el(e,'span',s.art[i]);return e;
 }
 function move(list,i,j){if(j>=0&&j<list.length)list.splice(j,0,list.splice(i,1)[0]);}
 function flow(box,list,label,change){
  let from;
  list.forEach((v,i)=>{
   const row=el(box,'div','','strip');
   row.draggable=true;row.ondragstart=e=>{from=i;e.dataTransfer.setData('text/plain',String(i));};
   row.ondragover=e=>e.preventDefault();
   row.ondrop=e=>{e.preventDefault();if(from!=null)change(from,i);from=null;};
   el(row,'strong',label(v,i));
   for(const d of [-1,1]){
    const b=btn(row,d<0?'↑':'↓',()=>change(i,i+d));b.disabled=!listHas(i+d);
    b.setAttribute('aria-label',(d<0?'Subir ':'Bajar ')+(i+1));
   }
   function listHas(k){return k>=0&&k<list.length;}
  });
 }
 // En una sesión identificada no se lee ni se escribe en la carpeta libre.
 const tracked=!!window.Aula&&location.pathname.startsWith('/apps/')&&new URLSearchParams(location.search).get('libre')!=='1';
 let id=tracked?'':'libre',ready;
 const key=k=>'cuaderno:'+location.pathname+':'+id+':'+k;
 const read=(k,def)=>{try{return id&&JSON.parse(sessionStorage.getItem(key(k)))||def;}catch{return def;}};
 function save(k,obj){
  try{if(id){sessionStorage.setItem(key(k),JSON.stringify(obj));return true;}}catch{}
  return false;
 }
 window.cuadernoAlumno=async students=>{
  if(!tracked||!students?.length||!window.crypto?.subtle)return;
  const bytes=new TextEncoder().encode(JSON.stringify([...students].sort()));
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  id=Array.from(new Uint8Array(hash).slice(0,16)).join('-');ready?.();
 };
 function init(fn){ready=fn;if(id)fn();}
 return {el,btn,select,input,mix,listen,printText,frame,move,flow,read,save,init,tracked};
})();
