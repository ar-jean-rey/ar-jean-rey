function aventure(id,init,labels,build){
 const get=k=>document.getElementById(k),canvas=get("scene"),c=canvas.getContext("2d"),key="jeux.aventure."+id;
 let s={...init,stats:[0,0,0],won:0},running=false,keys={},t=0,dirty=false;
 try{const old=JSON.parse(stockageJeux.getItem(key));if(old){Object.assign(s,old);get("partir").textContent="Reprendre"}}catch{}
 const save=()=>{if(!MathV7.isTest()&&!stockageJeux.libre)try{stockageJeux.setItem(key,JSON.stringify(s));dirty=false}catch(e){MathV7.storageError(e,"write")}};
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const dot=(x,y,r,col)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const text=(x,y,str,col="#fff",size=19)=>{c.font="700 "+size+"px system-ui";c.fillStyle=col;c.fillText(str,x,y)};
 function sky(a,b){let g=c.createLinearGradient(0,0,0,450);g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,800,450,g)}
 function end(msg){
  running=false;s.won++;save();const panel=get("depart");panel.querySelector("h1").textContent="Mission accomplie";
  panel.querySelector("p").textContent=msg;get("partir").textContent="Rejouer";panel.hidden=false;
 }
 const saveBonus=minuit(id,s,save);
 window.recommencerManche=()=>{saveBonus();if(dirty)save();location.reload()};
 const g=build({s,c,rect,dot,text,sky,end,save,keys,msg:m=>get("mission").textContent=m});
 MathV7.register({id,...objectifsJeux[id],actions:[],defis:g.defis,mesures:()=>s.stats},()=>s.stats[0],{});
 function press(k,v){if(!running||confortJeu.pause)v=false;if(v&&!keys[k])g.press?.(k);keys[k]=v}
 const clear=()=>Object.keys(keys).forEach(k=>keys[k]=false);
 for(const [k,label] of Object.entries(labels)){
  const b=document.createElement("button");b.textContent=label;
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);press(k,true)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>press(k,false);
  b.onclick=e=>{if(e.detail===0){press(k,true);press(k,false)}};
  get("touches").append(b);
 }
 for(const evt of ["keydown","keyup"]) addEventListener(evt,e=>{
  if(!running||!Object.hasOwn(labels,e.code)||e.target.matches?.("input,select"))return;
  e.preventDefault();press(e.code,evt==="keydown")
 });
 addEventListener("pagehide",clear);window.sauverAventure=()=>{saveBonus();if(dirty)save()};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)clear()});
 addEventListener("blur",()=>{clear();if(dirty)save()});addEventListener("pagehide",()=>{if(dirty)save()});
 get("partir").onclick=()=>{get("depart").hidden=true;clear();running=true;canvas.focus();g.start?.();save()};
 let last=0,acc=0;
 function loop(now){
  if(now-last>200)clear();
  acc+=Math.min(80,now-last);last=now;
  while(acc>=1000/60){acc-=1000/60;if(running){dirty=true;g.tick(++t);if(t%90===0)save()}}
  if(confortJeu.pause)clear();
  if(running||!canvas.dataset.peint){g.draw(t);canvas.dataset.peint="oui"}confortJeu.animer(loop)
 }
 confortJeu.animer(loop);
}
