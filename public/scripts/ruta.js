(()=>{
 const $=id=>document.getElementById(id);
 const id=location.hash.slice(1),task=$('routeTask');
 let step=-1,deadline=0,ended=false,busy=false,paused=false;
 function remember(add){
   try{
     const list=JSON.parse(sessionStorage.getItem('mis-tareas')||'[]').filter(t=>t.route!==id);
     if(add)list.unshift({route:id,title:'Mis estaciones',end:new Date(Date.now()+86400000).toISOString()});
     sessionStorage.setItem('mis-tareas',JSON.stringify(list));
   }catch{}
 }
 let frame=task;
 function endFrame(){
   if(!frame.hasAttribute('src'))return;
   const prev=frame;
   prev.contentWindow?.postMessage('cambio-estacion',location.origin);
   prev.hidden=true;prev.removeAttribute('id');
   frame=document.createElement('iframe');frame.id='routeTask';frame.title=prev.title;frame.hidden=true;
   prev.after(frame);setTimeout(()=>prev.remove(),4000);
 }
 async function poll(check){
   if(ended)return;
   if(busy){if(Number.isInteger(check))setTimeout(()=>poll(check),400);return;}
   busy=true;
   try{
    const res=await fetch('/api/route',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,check})});
    if(!res.ok)throw Error();
    const r=await res.json();
    $('routeStatus').textContent='';
    if(r.error||r.done){
      endFrame();ended=true;remember(false);
      $('routeTitle').textContent=r.error||'¡Has completado el recorrido!';
      $('routeCard').hidden=false;$('checkStep').hidden=true;$('kind').textContent='';$('routeTime').textContent='';return;
    }
    if(step===-1)remember(true); 
    if(step!==r.index){endFrame();step=r.index;}
    paused=r.paused||r.waiting;
    deadline=Date.now()+r.remaining;
    $('groupName').textContent='Grupo '+r.group+' · Estación '+r.number;
    $('turn').textContent='Ronda '+(r.index+1)+' de '+r.total;
    $('kind').textContent=r.type;
    $('routeTitle').textContent=r.waiting?'Espera al inicio de la clase':r.paused?'Pausa':r.title;
    $('checkStep').hidden=paused||!!r.code;
    $('checkStep').textContent=r.checked?'Hecha ✓':'He terminado';
    $('checkStep').disabled=r.checked;
    $('checkStep').onclick=()=>poll(r.number-1);
    if(r.code&&!frame.hasAttribute('src')){
      const res=await fetch('/api/sessions/resolve?code='+encodeURIComponent(r.code),{cache:'no-store'});
      if(res.status===410){
        $('routeTitle').textContent='Actividad terminada. Espera al cambio de estación.';
        frame.hidden=true;$('routeCard').hidden=false;tick();return;
      }
      if(!res.ok)throw Error();
      const session=await res.json();frame.src=session.url;
    }
    if(frame.hasAttribute('src'))frame.contentWindow?.postMessage(paused?'pausa-ronda':'reanudar-ronda',location.origin);
    frame.hidden=paused||!r.code;
    $('routeCard').hidden=!frame.hidden;
    tick();
   }catch{$('routeStatus').textContent='Sin conexión. Intentando recuperar la ronda…';}
   finally{busy=false;}
 }
 function tick(){
    if(ended||!deadline)return;
    const s=Math.max(0,Math.ceil((deadline-Date.now())/1000));
    $('routeTime').textContent=paused?'En espera':Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 }
 setInterval(tick,500);setInterval(()=>poll(),4000);poll();
})();