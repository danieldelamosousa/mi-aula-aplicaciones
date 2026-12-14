window.TallerUI=(()=>{
  const root=document.querySelector('#lengua');
  function add(parent,tag,text='',cls=''){
    const el=document.createElement(tag);el.className=cls;el.textContent=text;parent.append(el);return el;
  }
  function btn(parent,text,fn,cls=''){
    const b=add(parent,'button',text,cls);b.type='button';b.onclick=fn;return b;
  }
  function select(parent,label,options,value,fn){
    const l=add(parent,'label',label),s=add(l,'select');
    options.forEach((v,i)=>s.add(new Option(v,i)));
    s.selectedIndex=value;s.onchange=()=>fn(s.selectedIndex);return s;
  }
  function shuffle(arr){
    const out=arr.slice();
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
    return out;
  }
  function speak(text){
    if(!('speechSynthesis' in window))return;
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='es-ES';u.rate=.85;speechSynthesis.speak(u);
  }
  function piece(parent,text,fn,kind=''){
    const b=btn(parent,text,fn,kind);b.draggable=true;
    b.ondragstart=e=>e.dataTransfer.setData('text/plain',text);return b;
  }
  function drop(el,fn){
    el.ondragover=e=>e.preventDefault();
    el.ondrop=e=>{e.preventDefault();fn(e.dataTransfer.getData('text/plain'))};
  }
  function start(tabs,render){
    const header=add(root,'div','','row head'),nav=add(root,'nav','','row tabs');
    nav.setAttribute('aria-label','Actividades');
    const page=add(root,'div','','page');
    let grade=3,tab=0,touched=false;
    const course=select(header,'Curso',['1.º','2.º','3.º','4.º'],2,i=>{grade=i+1;refresh()});
    const buttons=tabs.map((name,i)=>btn(nav,name,()=>{if(tab!==i){tab=i;refresh()}}));
    function refresh(){
      if('speechSynthesis' in window)speechSynthesis.cancel();
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(tab===i)));
      page.replaceChildren();
      render({grade,tab,page,refresh});
    }
    for(const ev of ['pointerdown','keydown','input'])root.addEventListener(ev,()=>touched=true,{once:true});
    window.workshopSupport=n=>{if(!touched&&[1,2,3,4].includes(+n)&&grade!==+n){grade=+n;course.selectedIndex=grade-1;refresh()}};
    btn(header,'Imprimir ficha',()=>window.print(),'print');
    refresh();
  }
  return {add,btn,select,shuffle,speak,piece,drop,start};
})();
