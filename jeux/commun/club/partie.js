function partieClub(root,id,options={}){
 const net=options.net,me=net?.moi??0,view=Math.max(0,me),engine=ArcadeClub;
 const key='jeux.club.'+id;
 let stats={fin:0,wins:0,run:0,best:0},s,local=false,started=false,paused=false,done=false,raf,old=0,delta=0,stamp=0;
 if(!net){
  try{const data=JSON.parse(stockageJeux.getItem(key));if(data?.stats){stats=data.stats;if(data.game?.id===id)s=data.game}}catch{}
  MathV7.register({id,...objectifsJeux[id],actions:[],mesures:()=>[stats.fin,stats.wins,stats.best],defis:()=>[stats.fin>0,stats.best>=2,stats.fin>=10,stats.best>=5]},()=>stats.wins,{})
 }
 const multi=['obstacles','blindes','cache-cache'].includes(id);
 const fresh=()=>engine.start(id,multi?4:2);
 if(s&&id==='mini-foot'&&!s.team)s=null;
 if(s&&id==='flotte'&&!s.ready){s.ready=[true,true];s.selected=[4,4]}
 s??=net?engine.start(id,net.noms.length):fresh();
 root.innerHTML='<header><h2></h2></header><div class="scores"></div><canvas width="800" height="450" tabindex="0"></canvas><p class="consigne" role="status"></p><footer></footer>';
 const get=q=>root.querySelector(q),canvas=get('canvas'),ctx=canvas.getContext('2d'),msg=get('p'),row=get('.scores');
 const title=options.name||document.title;
 get('h2').textContent=title;
 canvas.setAttribute('aria-label',title);
 const name=i=>net?.noms[i]||(local?'Joueur '+(i+1):i?'Robot '+i:'Toi');
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;get('footer').append(b);return b};
 const debut=button(s.t?'Reprendre':'Jouer',()=>{started=true;canvas.focus();controls()});
 const duo=button('Sur cet écran',()=>{local=started=true;s=engine.start(id,2);controls()});
 const online=button('En ligne',()=>{if(parent!==window)parent.ouvrirClub?.(id);else location.href='../../?club='+id});
 let guess=-1;
 const pass=button('Faire deviner',()=>{guess=s.turn;pass.hidden=true});
 const pause=button('Pause',()=>{paused=!paused;pause.textContent=paused?'Reprendre':'Pause';save()});
 const again=button('Rejouer',()=>{if(net)return options.again();guess=-1;s=local?engine.start(id,2):fresh();done=paused=false;started=true;pause.textContent='Pause';save();controls()});
 const leave=button('Retour',()=>options.leave?.());
 function controls(){
  pass.hidden=!local||id!=='croquis'||done||guess===s.turn;
  debut.hidden=started||id==='croquis';duo.hidden=started||!['billard','mini-foot','mini-golf','dames','croquis'].includes(id);
  online.hidden=started;pause.hidden=!!net||!started||done;again.hidden=net?(!done||me!==0):!started;leave.hidden=!net
 }
 if(net)started=true;
 function save(){
  if(net||MathV7.isTest())return;
  try{stockageJeux.setItem(key,JSON.stringify({stats,game:local||done?null:s}))}catch(e){MathV7.storageError(e,'write')}
 }
 function finish(){
  done=true;
  const victory=s.win===-4||s.win===-3&&me>0&&s.players[me]?.hp||s.win>=0&&s.win===(['mini-foot','clash-royal'].includes(id)?me%2:me);
  if(me>=0){
   const portal=net?window:parent;
   try{portal.effetArcade?.(victory?'victoire':s.win===-1?'clic':'defaite',net?100:confortJeu.reg.volume);
    if(portal.prefsVibration?.())navigator.vibrate?.(60)
   }catch{}
  }
  if(!net&&(!local||id==='croquis')){
   stats.fin++;if(victory){stats.wins++;stats.run++}else stats.run=0;
   stats.best=Math.max(stats.best,stats.run);save();MathV7.terminer()
  }
  controls()
 }
 function command(i,x,y,cmd,power){
  if(!started||done||paused||i<0)return;
  if(net&&me!==0)options.send(x,y,cmd,power);else engine.input(s,i,x,y,cmd,power)
 }
 let lastPoint;
 function pointer(e){
  if(!started||paused||done)return;
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*800/r.width,y=(e.clientY-r.top)*450/r.height;
  const [u,v]=SceneClub.point(id,x,y);
  const seat=local?(id==='croquis'&&guess===s.turn?1-s.turn:s.turn):me;
  if(id==='croquis'&&lastPoint&&seat===s.turn&&y<365){
   const count=Math.min(24,Math.ceil(Math.hypot(u-lastPoint[0],v-lastPoint[1])/6));
   for(let j=1;j<count;j++)command(seat,lastPoint[0]+(u-lastPoint[0])*j/count,lastPoint[1]+(v-lastPoint[1])*j/count)
  }
  command(seat,u,v);lastPoint=[u,v]
 }
 let aim=null;
 const charged=['mini-foot','mini-golf','billard'].includes(id);
 const meter=document.createElement('progress');meter.max=1;meter.hidden=true;
 meter.setAttribute('aria-label','Puissance du tir');get('header').append(meter);
 const shipButtons=[['Tourner','rotate'],['Au hasard','random'],['Prêt','ready']].map(([label,cmd])=>button(label,()=>command(me,0,0,cmd)));
 function cancel(){aim=null;meter.hidden=true}
 function aiming(e){
  const r=canvas.getBoundingClientRect();
  const [x,y]=SceneClub.point(id,(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*450/r.height);
  if(!aim){
   if(!started||done||paused||s.rolling||(!local&&me!==s.turn)||e.type!=='pointerdown')return;
   const k=id==='mini-foot'?s.team.findIndex((p,j)=>Math.floor(j/7)===s.turn%2&&Math.hypot(p.x-x,p.y-y)<27):null;
   if(k===-1)return;
   aim={k,i:s.turn,start:performance.now(),pointer:e.pointerId};
   meter.hidden=false
  }
  if(e.pointerId!==aim.pointer)return;
  const b=id==='mini-foot'?s.team[aim.k]:id==='billard'?s.balls[0]:s.players[s.turn];
  const d=Math.hypot(x-b.x,y-b.y);
  Object.assign(aim,{b,dx:(x-b.x)/d,dy:(y-b.y)/d,valid:d>(id==='mini-foot'?25:7)});
  if(e.type==='pointerup'){
   if(aim.valid&&s.turn===aim.i&&!s.rolling){
    const len=Math.min(8,b.x,800-b.x,b.y,450-b.y);
    command(aim.i,b.x+len*aim.dx,b.y+len*aim.dy,aim.k,charge());
   }
   cancel()
  }
 }
 function charge(){return Math.min(1,(performance.now()-aim.start)/1350)}
 canvas.onpointerdown=e=>{
  if(aim||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);lastPoint=null;
  if(charged)aiming(e);else pointer(e)
 };
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  if(charged)aiming(e);
  else if(!engine.turns.includes(id)&&!['obstacles','2048','gere-ton-village'].includes(id)&&(id!=='croquis'||local||me===s.turn))pointer(e)
 };
 canvas.onpointerup=e=>{if(aim)aiming(e)};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{lastPoint=null;if(aim?.pointer===e.pointerId)cancel()};
 function bot(i){
  const p=s.players[i];
  if(id==='flotte'&&!s.ready.every(Boolean)){if(!s.ready[i])engine.input(s,i,0,0,'ready');return}
  if(engine.turns.includes(id)&&s.turn!==i||s.rolling)return;
  if(id==='flotte'){
   const k=Array.from({length:64},(_,i)=>i).filter(k=>!(k in s.shots[i]));const v=k[Math.floor(Math.random()*k.length)];engine.input(s,i,225+v%8*50,50+(v>>3)*50)
  }else if(id==='dames'){
   const legal=engine.moves(s),m=legal[Math.floor(Math.random()*legal.length)];if(m)for(const v of [m.from,m.to])engine.input(s,i,225+v%8*50,50+(v>>3)*50)
  }else if(id==='mini-golf')engine.input(s,i,Math.min(800,s.cup.x+Math.random()*65),Math.random()*450);
  else if(id==='billard'){const b=s.balls.find(b=>!b.out&&b.num>8)||s.balls[5];engine.input(s,i,b.x+Math.random()*6,b.y)}
  else if(id==='mini-foot'){
   const k=s.team.map((p,j)=>({j,d:engine.dist(p,s.ball)+(p.x<s.ball.x?100:0)})).slice(7).sort((a,b)=>a.d-b.d)[0].j;
   engine.input(s,i,s.ball.x,Math.max(0,Math.min(450,s.ball.y+Math.random()*12-6)),k,.65+Math.random()*.35)
  }
  else if(id==='blindes'){const q=s.players.find((q,j)=>q.hp&&j!==i);if(q)engine.input(s,i,q.x+Math.random()*30,q.y)}
  else if(id==='cache-cache'||id==='obstacles')engine.input(s,i,Math.random()*800,Math.random()*450)
 }
 const badges=s.players.map((_,i)=>{const b=document.createElement('span');row.append(b);return b});
 function paint(){
  if(local&&id==='croquis')pass.hidden=done||guess===s.turn;
  SceneClub.draw(ctx,s,local&&id==='croquis'?(guess===s.turn?1-s.turn:s.turn):view);
  if(aim){
   if(done||paused||s.turn!==aim.i||s.rolling)cancel();
   else{meter.value=charge();if(aim.valid)SceneClub.aim(ctx,id,aim.b,aim.dx,aim.dy,meter.value)}
  }
  const preparing=id==='flotte'&&!s.ready.every(Boolean);
  for(const b of shipButtons)b.hidden=!started||!preparing||me<0||s.ready[me]||paused;
  badges.forEach((b,i)=>{
   const p=s.players[i];b.className=i===(engine.turns.includes(id)||id==='croquis'?s.turn:me)?'actif':'';
   b.textContent=name(i)+(id==='billard'?i?' · Rayées':' · Pleines':id==='mini-foot'?i%2?' · Rouges':' · Bleus':'')+' · '+(id==='mini-golf'?'⛳ '+p.strokes+' / 10 · ':'')+p.score+(id==='blindes'||id==='diepio'||id==='survit-au-zombit'?' · ♥ '+p.hp:'')
  });
  const won=s.win;
  const result=won===-1?'Égalité':won===-2?'Défaite':won===-3?'Les joueurs cachés gagnent':won===-4?'Mission réussie':(['mini-foot','clash-royal'].includes(id)?won?'Rouges':'Bleus':name(won))+' · Victoire';
  const timer=id==='croquis'?s.until-s.t:1800-s.t;
  let info=engine.turns.includes(id)?(s.rolling?'En mouvement…':name(s.turn)+' joue')+(id==='mini-golf'?' · Piste '+s.round+'/5':''):(id==='croquis'?name(s.turn)+' dessine · ':'')+Math.max(0,Math.ceil(timer/30))+' s';
  if(id==='croquis'&&local&&guess===s.turn)info='À '+name(1-s.turn)+' de deviner';
  if(id==='cache-cache'&&me>0&&s.t<90)info='Cache-toi ! '+Math.ceil((90-s.t)/30);
  if(preparing)info=s.ready[me]||me<0?'En attente des flottes':'Touche un navire puis une case libre. Tourne-le si besoin et valide avec Prêt.';
  if(aim)info='Puissance · '+Math.round(charge()*100)+' % · Relâche pour tirer';
  msg.textContent=!started?guidesJeux[id].join(' '):paused?'Pause':done?result+' '+s.info:aim||preparing?info:info+' · '+(options.hint||guidesJeux[id][1]);
 }
 function frame(t){
  if(!net&&confortJeu.pause){old=t;raf=requestAnimationFrame(frame);return}
  delta+=Math.min(150,t-(old||t));old=t;
  if(started&&!paused&&!done&&me===0){
   while(delta>=1000/30&&s.win===null){
    if(!net&&!local&&s.t%20===19)for(let i=1;i<s.n;i++)bot(i);
    engine.step(s);delta-=1000/30;
    if(!net&&s.t%90===0)save()
   }
  }else delta=0;
  if(s.win!==null&&!done)finish();
  if(t-stamp>=(done?300:31)||!stamp){
   paint();stamp=t;if(net&&me===0)options.sync(s)
  }
  raf=requestAnimationFrame(frame)
 }
 if(!net){
  addEventListener('pagehide',save);window.sauverAventure=save;window.recommencerManche=()=>again.click();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save();old=0}})
 }
 controls();paint();raf=requestAnimationFrame(frame);
 return {stop(){cancelAnimationFrame(raf)},set(v){if(v?.id===id&&v.n===net.noms.length&&v.t>=s.t&&(id!=='mini-foot'||v.team?.length===14)&&(id!=='flotte'||v.ready))s=v},move:(i,x,y,cmd,power)=>engine.input(s,i,x,y,cmd,power),get state(){return s}}
}
if(document.getElementById('match'))partieClub(document.getElementById('match'),confortJeu.id);
