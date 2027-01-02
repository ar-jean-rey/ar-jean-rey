function partieClub(root,id,options={}){
 const net=options.net,me=net?.moi??0,view=Math.max(0,me),engine=ArcadeClub;
 const key='jeux.club.'+id;
 let stats={fin:0,wins:0,run:0,best:0},s,local=false,started=false,paused=false,done=false,raf,old=0,delta=0,stamp=0;
 if(!net){
  try{const data=JSON.parse(stockageJeux.getItem(key));if(data?.stats){stats=data.stats;if(!nouvellesManches.has(id)&&data.game?.id===id)s=data.game}}catch{}
  // Ces commandes ne sont enregistrées que dans le moteur local.
  const actions=[],outils={};
  function ajout(cle,label,fn,max,min=1){
   actions.push({id:cle,label,...(max?{min,max,default:min}:{})});
   outils[cle]=v=>{
    if(!started||done)throw Error('Lance une manche avant de modifier la partie.');
    if(s.rolling||s.tir)throw Error('Attends la fin du tir.');
    const resultat=fn(v);paint();return resultat
   }
  }
  if(id==='mini-golf'){
   ajout('piste','Piste',v=>{s.round=v;s.turn=0;engine.course(s);return engine.courses[v-1].name},engine.courses.length);
   ajout('approche','Placer la balle près du trou',()=>{Object.assign(s.players[0],{x:s.cup.x-36,y:s.cup.y,done:false,strokes:0,vx:0,vy:0});s.turn=0})
  }
  if(id==='mini-foot'){
   ajout('disposition','Formation · remise au centre',v=>{s.choix128=choix128=v-1;s.penalty=false;engine.formation(s);s.turn=0;return s.disposition},engine.tactiques.length);
   ajout('terrain','Terrain · pelouse, glace, terre, nuit',v=>{s.stade=v-1},4);
   ajout('penalty','Passer aux tirs au but',()=>engine.penalty(s))
  }
  if(id==='flotte')ajout('radar','Afficher ou masquer la flotte adverse',()=>{s.radar129=!s.radar129});
  if(id==='dames')ajout('dames','Promouvoir les pions du premier joueur',()=>{s.board=s.board.map(x=>x===1?2:x)});
  if(id==='billard')ajout('blanche','Replacer la blanche au départ',()=>{
   if(s.balls.some(b=>b.num&&!b.out&&Math.hypot(b.x-210,b.y-225)<26))throw Error('Emplacement occupé.');
   Object.assign(s.balls[0],{x:210,y:225,vx:0,vy:0,out:false});s.turn=0
  });
  if(id==='croquis')ajout('dessin','Effacer le dessin et relancer le chrono',()=>{s.strokes=[];s.until=s.t+1350});
  if(id==='evasion')ajout('salle','Salle',v=>{s.round=v;engine.extension.puzzle(s)},3);
  if(id==='restaurant'){
   ajout('service','Objectif de clients',v=>{s.but=v},50);
   ajout('cuisine','Cuisson et déplacements au maximum',()=>{s.four128=s.baskets128=3});
   ajout('delai','Redonner 30 secondes à chaque table',()=>s.tables.forEach(q=>{if(!q.ok)q.fin=s.t+900}))
  }
  if(['regate','parkour','obstacles'].includes(id)){
   ajout('avance','Avancement du premier joueur (%)',v=>{
    const p=s.players[0];
    if(id==='obstacles')p.x=39*v;
    else{p.z=99.2*v;p.next=s.items.filter(o=>o.d<=p.z).length;p.cd=0}
   },99,0)
  }
  if(['blindes','robots','cache-cache'].includes(id))ajout('vie','Points de vie du premier joueur',v=>{s.players[0].hp=v},30);
  if(['badminton','air-hockey'].includes(id))ajout('centre','Replacer au centre',()=>{Object.assign(s.ball,{x:400,y:225,vx:-4,vy:0});s.attente=s.t+30});
  if(engine.extension?.tour.includes(id))ajout('manche','Manche',v=>{
   if(v>s.manches)throw Error('Maximum · '+s.manches);
   s.round=v;s.turn=0;s.fin=s.t+360;s.lancers=[];s.absentes=null;
   if(id==='bowling')for(const p of s.players){p.tours=Array(2*(v-1)).fill(0);p.score=0}
  },id==='bowling'?10:id==='basket'?5:60);
  if(['basket','flechettes','mini-foot','badminton','air-hockey','croquis','mini-golf','robots','blindes'].includes(id)){
   const max=id==='mini-foot'?2:['badminton','air-hockey'].includes(id)?4:300;
   for(const i of [0,1])ajout('points-'+i,'Points · joueur '+(i+1),v=>{
    if(s.cible128&&v>=s.cible128)throw Error('Choisis moins de '+s.cible128+' points.');
    s.players[i].score=v
   },max,0)
  }
  if(!['croquis','restaurant','evasion'].includes(id))ajout('bot','Bot · facile, normal, expert',v=>{niveau=v-1;niveauBtn.textContent='Niveau · '+['Facile','Normal','Expert'][niveau]},3);
  if(!engine.turns.includes(id)&&id!=='croquis')ajout('chrono','Ajouter 30 secondes',()=>{
   if(s.limite)s.limite+=900;else s.bonus129=(s.bonus129||0)+900
  });
  ajout('victoire','Tester une victoire',()=>{s.win=engine.extension?.coop.includes(id)?-4:0});
  ajout('defaite','Tester une défaite',()=>{s.win=engine.extension?.coop.includes(id)?-2:1});
  MathV7.register({id,...objectifsJeux[id],actions,mesures:()=>[stats.fin,stats.wins,stats.best],defis:()=>[stats.fin>0,stats.best>=2,stats.fin>=10,stats.best>=5]},()=>stats.wins,outils)
 }
 const extra=engine.extension?.ids.includes(id);
 const multi=['regate','parkour','robots','obstacles','blindes','cache-cache'].includes(id);
 const fresh=()=>engine.start(id,extra&&engine.extension.coop.includes(id)?1:multi?4:2);
 if(s&&id==='mini-golf')s.walls=engine.courses[s.round-1].walls;
 if(s&&id==='mini-foot'&&!s.team)s=null;
 if(s&&id==='flotte'&&!s.ready){s.ready=[true,true];s.selected=[4,4]}
 s??=net?engine.start(id,net.noms.length):fresh();
 root.innerHTML='<header><h2></h2></header><div class="scores" aria-live="polite" aria-atomic="true"></div><canvas width="800" height="450" tabindex="0"></canvas><p class="consigne" id="aideTerrain"></p><footer></footer>';
 const get=q=>root.querySelector(q),canvas=get('canvas'),ctx=canvas.getContext('2d'),msg=get('p'),row=get('.scores');
 const title=options.name||document.title;
 get('h2').textContent=title;
 canvas.setAttribute('aria-label',title);
 canvas.setAttribute('aria-describedby','aideTerrain');
 const annonce=document.createElement('span');
 annonce.setAttribute('role','status');
 annonce.className='lectureJeu';
 root.append?.(annonce);
 const name=i=>net?.noms[i]||(local?'Joueur '+(i+1):i?'Robot '+i:'Toi');
 const button=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;get('footer').append(b);return b};
 let penalties=false;
 const debut=button(s.t?'Reprendre':'Jouer',()=>{regler128();if(id==='mini-foot'&&choix128!==undefined){s.choix128=choix128;engine.formation(s)}if(penalties)engine.penalty(s);started=true;controls();canvas.focus()});
 let niveau=1;
 const stade=button('Terrain',()=>{s.stade=((s.stade||0)+1)%4;controls()});
 let choix128,cible128=0;
 const cible=button('9 tirs',()=>{
  cible128=cible128===0?301:cible128===301?501:0;
  cible.textContent=cible128?'Objectif · '+cible128:'9 tirs'
 });
 function regler128(){
  if(id==='flechettes'&&cible128){s.cible128=cible128;s.manches=60;s.limite=100000}
  if(id==='restaurant'){s.baskets128=stats.baskets||0;s.four128=stats.four||0}
 }
 function investir(k){
  if(net||id!=='restaurant'||(stats.tips||0)<15||(stats[k]||0)>=3)return;
  stats.tips-=15;stats[k]=(stats[k]||0)+1;regler128();save();controls()
 }
 const four=button('',()=>investir('four')),baskets=button('',()=>investir('baskets'));

 const schema=button('Placement · Auto',()=>{
  choix128=choix128===undefined?0:choix128+1;
  if(choix128>=engine.tactiques.length)choix128=undefined;
  s.choix128=choix128;engine.formation(s);schema.textContent='Placement · '+(engine.tactiques[choix128]?.[0]||'Auto')
 });
 const modeFoot=button('Match',()=>{penalties=!penalties;modeFoot.textContent=penalties?'Tirs au but':'Match'});
 const effet=button('Effet · droit',()=>{
  const i=local?s.turn:me;
  if(s.rolling||s.turn!==i||i<0)return;
  command(i,0,0,['droit','droite','gauche'][(s.players[i].effet||0)+1])
 });
 const niveauBtn=button('Niveau · Normal',()=>{
  niveau=(niveau+1)%3;niveauBtn.textContent='Niveau · '+['Facile','Normal','Expert'][niveau];
 });
 const duo=button('Sur cet écran',()=>{local=started=true;const terrain=s.stade;s=engine.start(id,2);if(id==='mini-foot')s.stade=terrain;regler128();if(id==='mini-foot'&&choix128!==undefined){s.choix128=choix128;engine.formation(s)}if(penalties)engine.penalty(s);controls()});
 const online=button('En ligne',()=>{if(parent!==window)parent.ouvrirClub?.(id);else location.href='../../?club='+id});
 let guess=-1;
 const pass=button('Faire deviner',()=>{guess=s.turn;pass.hidden=true});
 const pause=button('Pause',()=>{paused=!paused;confortJeu.etatPartie(paused);held.clear();cancel();pause.textContent=paused?'Reprendre':'Pause';save()});
 const again=button(net?me?'Demander une revanche':'Revanche':'Rejouer',()=>{if(net&&me>0)return root.dispatchEvent(new Event('demande127'));if(net)return options.again();guess=-1;const stade=s.stade;s=local?engine.start(id,2):fresh();if(id==='mini-foot')s.stade=stade;regler128();if(id==='mini-foot'&&choix128!==undefined){s.choix128=choix128;engine.formation(s)}if(penalties)engine.penalty(s);done=paused=false;msg.classList.remove('victoire127');confortJeu.etatPartie(false);cancel();held.clear();started=true;pause.textContent='Pause';save();controls()});
 const leave=button('Retour',()=>options.leave?.());
 const motif=document.createElement('div');
 motif.className='motif135';motif.setAttribute('aria-hidden','true');
 const symbole=({'mini-foot':'⚽',basket:'🏀',billard:'🎱',badminton:'🏸','mini-golf':'⛳',bowling:'🎳',flechettes:'🎯',regate:'⛵',restaurant:'🍕',croquis:'🎨',robots:'🤖',dames:'🔴',flotte:'🚢'})[id]||'🎮';
 motif.textContent=(symbole+'   ✦   ').repeat(9);
 if(!net)root.prepend(motif);
 function controls(){
  root.classList.toggle('depart135',!started);
  cible.hidden=started||id!=='flechettes'||!!s.t;
  for(const [b,k,nom] of [[four,'four','Cuisson'],[baskets,'baskets','Vitesse']]){
   b.hidden=!!net||id!=='restaurant'||started&&!done;
   b.disabled=(stats.tips||0)<15||(stats[k]||0)>=3;
   b.textContent=nom+' '+(stats[k]||0)+'/3 · '+((stats[k]||0)>=3?'Max':(stats.tips||0)+'/15 pourboires')
  }
  schema.hidden=started||id!=='mini-foot';
  modeFoot.hidden=started||id!=='mini-foot';
  effet.hidden=!started||done||me<0||!['mini-foot','billard'].includes(id);
  stade.hidden=started||id!=='mini-foot';
  stade.textContent='Terrain · '+['Pelouse','Glace','Terre','Nuit'][s.stade||0];
  pass.hidden=!local||id!=='croquis'||done||guess===s.turn;
  niveauBtn.hidden=started||id==='croquis'||engine.extension?.coop.includes(id);
  debut.hidden=started||id==='croquis';duo.hidden=started||!['bowling','flechettes','basket','billard','mini-foot','mini-golf','dames','croquis'].includes(id);
  online.hidden=started;pause.hidden=!!net||!started||done;again.hidden=net?(!done||me<0):!started;leave.hidden=!net
 }
 if(net)started=true;
 function save(){
  if(net||MathV7.isTest())return;
  try{stockageJeux.setItem(key,JSON.stringify({stats,game:local||done||nouvellesManches.has(id)?null:s}))}catch(e){MathV7.storageError(e,'write')}
 }
 function finish(){
  done=true;if(!net)confortJeu.etatPartie(true);
  const victory=s.win===-4||s.win===-3&&me>0&&s.players[me]?.hp||s.win>=0&&s.win===(['mini-foot','clash-royal'].includes(id)?me%2:me);
  if(me>=0){
   msg.classList.toggle('victoire127',!!victory);
   if(victory&&!document.body.classList.contains('reduce')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&(!net?!confortJeu.reg.repos:true))
    msg.animate([{transform:'scale(.86)',opacity:.3},{transform:'scale(1.03)'},{transform:'scale(1)',opacity:1}],{duration:540});
   if(net||(!local&&!MathV7.isTest()))try{
    (net?window:parent).noterFin?.(id,s.win===-1?'Nul':victory?'Victoire':'Défaite',net,s.win)
   }catch{}
   const portal=net?window:parent;
   try{portal.effetArcade?.(victory?'victoire':s.win===-1?'clic':'defaite',net?100:confortJeu.reg.volume);

   }catch{}
  }
  if(!net&&(!local||id==='croquis')){
   if(id==='restaurant'&&!MathV7.isTest())stats.tips=(stats.tips||0)+(s.pourboires||0);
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
  command(seat,u,v,id==='badminton'&&e.type==='pointermove'?'marche':undefined);lastPoint=[u,v]
 }
 let aim=null;
 const glisse=extra&&engine.extension.tour.includes(id);
 const charged=glisse||['mini-foot','mini-golf','billard'].includes(id);
 const meter=document.createElement('progress');meter.max=1;meter.hidden=true;
 meter.setAttribute('aria-label','Puissance du tir');get('header').append(meter);
 const shipButtons=[['Tourner','rotate'],['Au hasard','random'],['Prêt','ready']].map(([label,cmd])=>button(label,()=>command(me,0,0,cmd)));
 function cancel(){aim=null;meter.hidden=true}
 function aiming(e){
  const r=canvas.getBoundingClientRect();
  const [x,y]=SceneClub.point(id,(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*450/r.height);
  if(glisse){
   const u=Math.min(800,Math.max(0,x)),v=Math.min(450,Math.max(0,y));
   if(!aim){
    if(!started||done||paused||s.tir||(!local&&me!==s.turn)||e.type!=='pointerdown')return;
    if(v<315||Math.abs(u-400)>(id==='bowling'?210:80))return;
    aim={pointer:e.pointerId,i:s.turn,sx:id==='bowling'?u:400,sy:id==='bowling'?403:386};
    meter.hidden=false
   }
   if(e.pointerId!==aim.pointer)return;
   if(id==='bowling'&&v>340)aim.sx=Math.max(190,Math.min(610,u));
   const longueur=aim.sy-v;
   aim.x=id==='bowling'?Math.max(0,Math.min(800,aim.sx+(u-aim.sx)*(aim.sy-162)/Math.max(65,longueur))):u;
   aim.y=id==='bowling'?162:v;aim.d=longueur;aim.valid=longueur>46;
   if(e.type==='pointerup'){
    if(aim.valid&&s.turn===aim.i&&!s.tir)command(aim.i,aim.x,aim.y,aim.sx,charge());
    cancel()
   }
   return
  }
  if(!aim){
   if(!started||done||paused||s.rolling||(!local&&me!==s.turn)||e.type!=='pointerdown')return;
   const k=id==='mini-foot'?s.team.findIndex((p,j)=>Math.floor(j/7)===s.turn%2&&Math.hypot(p.x-x,p.y-y)<27):null;
   if(k===-1||id==="mini-foot"&&s.receiver!=null&&k!==s.receiver)return;
   aim={k,i:s.turn,pointer:e.pointerId};
   meter.hidden=false
  }
  if(e.pointerId!==aim.pointer)return;
  const b=id==='mini-foot'?s.team[aim.k]:id==='billard'?s.balls[0]:s.players[s.turn];
  const d=Math.hypot(x-b.x,y-b.y);
  Object.assign(aim,{b,d,dx:(x-b.x)/(d||1),dy:(y-b.y)/(d||1),valid:d>(id==='mini-foot'?25:7)});
  if(e.type==='pointerup'){
   if(aim.valid&&s.turn===aim.i&&!s.rolling){
    const len=Math.min(8,b.x,800-b.x,b.y,450-b.y);
    command(aim.i,b.x+len*aim.dx,b.y+len*aim.dy,aim.k,charge());
   }
   cancel()
  }
 }
 function charge(){return Math.max(0,Math.min(1,aim.d/(glisse?241:200)))}
 canvas.onpointerdown=e=>{
  if(aim||e.button!==0||me<0||(!net&&confortJeu.pause))return;
  curseur=null;canvas.setPointerCapture(e.pointerId);lastPoint=null;
  if(charged)aiming(e);else pointer(e)
 };
 canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId))return;
  if(charged)aiming(e);
  else if(!engine.turns.includes(id)&&!['evasion','parkour','restaurant','obstacles','2048','gere-ton-village'].includes(id)&&(id!=='croquis'||local||me===s.turn))pointer(e)
 };
 canvas.onpointerup=e=>{if(aim)aiming(e)};
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{lastPoint=null;if(aim?.pointer===e.pointerId)cancel()};
 function golfBot(i,p){
  const map=engine.courses[s.round-1];
  const gates=[map.tunnel,map.portal].filter(Boolean);
  const gate=gates.find(g=>p.x<g[0]+45);
  const target=gate&&p.x<gate[0]+45?{x:gate[0],y:gate[1]}:s.cup;
  let best=-Infinity,shot;
  for(let j=0;j<40;j++){
   const angle=Math.atan2(target.y-p.y,target.x-p.x)+Math.ceil(j/2)*(j%2?1:-1)*.157;
   for(const strength of [.18,.43,.72,1,Math.min(1,Math.max(0,(engine.dist(p,target)*.029-2)/17))]){
    const q={...p,vx:Math.cos(angle)*(2+17*strength),vy:Math.sin(angle)*(2+17*strength)};
    const sim={round:s.round,walls:s.walls,t:s.t};
    let score;
    for(let n=0;n<200;n++){
     sim.t++;engine.obstacles(sim);engine.terrain(sim,q);
     if(!q.tunnel&&engine.dist(q,s.cup)<19&&Math.hypot(q.vx,q.vy)<10){score=999-n;break}
     if(!q.tunnel&&!q.vx&&!q.vy)break
    }
    score??=sim.fx?.type==='eau'?-2000:-engine.dist(q,s.cup)-(gate&&q.x<gate[0]+45?engine.dist(q,target)*.65:0);
    if(score<0&&gate&&q.x>gate[0]+45)score+=160;
    score+=Math.random()*12;
    if(score>best){best=score;shot=[p.x+8*Math.cos(angle),p.y+8*Math.sin(angle),null,strength]}
   }
  }
  // Un léger écart de visée pour éviter un robot infaillible.
  const error=(Math.random()-.5)*[.24,.09,.025][niveau];
  const angle=Math.atan2(shot[1]-p.y,shot[0]-p.x)+error;
  engine.input(s,i,p.x+8*Math.cos(angle),p.y+8*Math.sin(angle),null,shot[3]+Math.random()*.06-.03)
 }
 function poolBot(i){
  const cue=s.balls[0],targets=s.balls.filter(b=>!b.out&&b.num>8);
  if(!targets.length)targets.push(s.balls.find(b=>b.num===8));
  let best=-Infinity,shot;
  for(const ball of targets)for(const h of engine.holes){
   const d=engine.dist(h,ball),dx=(h.x-ball.x)/d,dy=(h.y-ball.y)/d;
   const ghost={x:ball.x-22*dx,y:ball.y-22*dy},l=engine.dist(cue,ghost);
   const dot=((ghost.x-cue.x)*dx+(ghost.y-cue.y)*dy)/l;
   const blocked=(u,v)=>s.balls.some(o=>{
    if(o.out||o===cue||o===ball)return false;
    const t=((o.x-u.x)*(v.x-u.x)+(o.y-u.y)*(v.y-u.y))/engine.dist(u,v)**2;
    return t>0&&t<1&&Math.hypot(o.x-u.x-t*(v.x-u.x),o.y-u.y-t*(v.y-u.y))<22
   });
   const score=dot*500-d*.4-l*.35-(blocked(cue,ghost)?850:0)-(blocked(ball,h)?270:0);
   if(score>best){best=score;shot=[ghost.x,ghost.y+(Math.random()-.5)*[16,3,1][niveau],null,Math.min(1,.32+(l+d)/830)]}
  }
  if(shot)engine.input(s,i,...shot)
 }
 function bot(i){
  if(extra)return engine.extension.bot(s,i,niveau);
  const p=s.players[i];
  if(id==='flotte'&&!s.ready.every(Boolean)){if(!s.ready[i])engine.input(s,i,0,0,'ready');return}
  if(engine.turns.includes(id)&&s.turn!==i||s.rolling)return;
  if(id==='flotte'){
   const k=Array.from({length:64},(_,i)=>i).filter(k=>!(k in s.shots[i]));const nearby=k.filter(v=>[1,-1,8,-8].some(d=>Math.abs(v%8-(v+d)%8)<=1&&s.shots[i][v+d]));
   const damier=k.filter(v=>(v%8+(v>>3))%2===0);
   const choices=niveau&&nearby.length?nearby:niveau===2&&damier.length?damier:k;
   const v=choices[Math.floor(Math.random()*choices.length)];engine.input(s,i,225+v%8*50,50+(v>>3)*50)
  }else if(id==='dames'){
   const legal=engine.moves(s);
   function note(move){
    const board=s.board.slice();
    board[move.to]=move.to>=56?-2:board[move.from];board[move.from]=0;
    if(move.take!=null)board[move.take]=0;
    const risque=engine.moves({board,turn:0}).some(r=>r.take===move.to);
    return (board[move.to]===-2&&s.board[move.from]!==-2?6:0)-(risque?5:0)-Math.abs(move.to%8-3.5)*.24
   }
   const m=niveau===2?legal.sort((a,b)=>note(b)-note(a))[0]:legal[Math.floor(Math.random()*legal.length)];if(m)for(const v of [m.from,m.to])engine.input(s,i,225+v%8*50,50+(v>>3)*50)
  }else if(id==='mini-golf')golfBot(i,p);
  else if(id==='billard')poolBot(i);
  else if(id==='mini-foot'){
   const k=s.receiver??s.team.map((p,j)=>({j,d:engine.dist(p,s.ball)+(p.x<s.ball.x?160:0)})).slice(7).sort((a,b)=>a.d-b.d)[0].j;
   const goalie=s.team[0],y=niveau===0?135+Math.random()*180:goalie.y>225?175:275;
   const ecart=(Math.random()-.5)*[98,28,5][niveau];
   const lane=s.ball.x< s.team[k].x;
   if(s.penalty)engine.input(s,i,0,225+(Math.random()<.5?1:-1)*(51+(Math.random()-.5)*[98,48,27][niveau]),k,.8);
   else if(s.receiver!=null)engine.input(s,i,0,y,k,.8);
   else if(lane)engine.input(s,i,s.ball.x,Math.min(450,Math.max(0,s.ball.y+(y-s.ball.y)*.055+ecart)),k,[.45,.65,.83][niveau]+Math.random()*.17);
   else engine.input(s,i,Math.min(777,s.ball.x+50),s.ball.y<230?s.ball.y+58:s.ball.y-58,k,.36)
  }
  else if(id==='blindes'){
   const q=s.players.filter((q,j)=>q.hp&&j!==i).sort((a,b)=>engine.dist(a,p)-engine.dist(b,p))[0];
   if(q)engine.input(s,i,Math.min(800,Math.max(0,q.x+(Math.random()-.5)*[90,35,6][niveau])),q.y)
  }
  else if(id==='cache-cache'||id==='obstacles')engine.input(s,i,Math.random()*800,Math.random()*450)
 }
 const badges=s.players.map((_,i)=>{const b=document.createElement('span');row.append(b);return b});
 let seen,particles=[],victoryAt=-1;
 function sound(type){
  try{(net?window:parent).effetArcade?.(type,net?100:confortJeu.reg.volume)}catch{}
 }
 function effects(){
  const now=performance.now(),fx=s.fx;
  let reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduce');
  try{reduced||=parent.document.body.classList.contains('reduce')}catch{}
  if(fx&&seen!==fx.seq){
   seen=fx.seq;
   if(s.t-fx.t<24){
    sound(fx.type==='frappe'?'impact':fx.type);
    const [x,y]=id==='mini-golf'?SceneClub.project(fx.x,fx.y):[fx.x,fx.y];
    const colors={explosion:['#ff6735','#ffbf44','#fff2c4'],impact:['#ffec93','#f48353'],portail:['#d3a4ff','#8d69fa'],eau:['#89edff','#c6f7ff'],but:['#4dcfff','#ffbd6f'],trou:['#ffee93','#ffffff'],passe:['#e2ff73','#7dffba']};
    const palette=colors[fx.type];
    if(!reduced&&palette)for(let k=0;k<32;k++){
     const a=k*2.4,r=25+Math.random()*83;
     particles.push({x,y,vx:r*Math.cos(a),vy:r*Math.sin(a)-24,c:palette[k%palette.length],start:now})
    }
   }
  }
  if(!done)victoryAt=-1;
  else if(victoryAt<0)victoryAt=now;
  if(reduced)return;
  ctx.save();
  particles=particles.filter(p=>{
   const t=(now-p.start)/650;if(t>=1)return false;
   ctx.fillStyle=p.c;ctx.globalAlpha=1-t;ctx.beginPath();
   ctx.arc(p.x+p.vx*t,p.y+p.vy*t+52*t*t,5*(1-t),0,Math.PI*2);ctx.fill();return true
  });
  const elapsed=now-victoryAt;
  if(done&&s.win!==-1&&s.win!==-2&&elapsed<2300){
   ctx.globalAlpha=Math.min(1,(2300-elapsed)/500);
   if(['mini-foot','mini-golf','billard','bowling','basket','badminton','flotte','flechettes'].includes(id)){
    const icone={'mini-foot':'⚽','mini-golf':'⛳',billard:'🎱',bowling:'🎳',basket:'🏀',badminton:'🏸',flotte:'⚓',flechettes:'🎯'}[id];
    ctx.font='27px sans-serif';ctx.textAlign='center';
    for(let i=0;i<15;i++){
     const a=i*2*Math.PI/15+elapsed/950,r=elapsed*.18;
     ctx.fillText(icone,400+Math.cos(a)*r,225+Math.sin(a)*r*.65)
    }
   }else for(let j=0;j<90;j++){
    const t=elapsed/1000;
    ctx.fillStyle=['#7bfff2','#ffd062','#e18ff7','#48bafc'][j%4];
    ctx.fillRect((j*193)%800+22*Math.sin(t*5+j),t*(250+j%9*13)-j%11*20,6,9*Math.cos(t*7+j))
   }
  }
  ctx.restore()
 }
 function paint(){
  if(local&&id==='croquis')pass.hidden=done||guess===s.turn;
  if(glisse)engine.extension.dessin(ctx,s,view,aim);else SceneClub.draw(ctx,s,local&&id==='croquis'?(guess===s.turn?1-s.turn:s.turn):view);
  effects();
  if(aim){
   if(done||paused||s.turn!==aim.i||s.rolling||s.tir)cancel();
   else{
    meter.value=charge();
    if(!glisse&&aim.valid)SceneClub.aim(ctx,id,aim.b,aim.dx,aim.dy,meter.value)
   }
  }
  if(!effet.hidden){
   effet.disabled=paused||!!s.rolling||(!local&&me!==s.turn);
   const label='Effet · '+['gauche','droit','droite'][(s.players[local?s.turn:me].effet||0)+1];
   if(effet.textContent!==label)effet.textContent=label
  }
  const preparing=id==='flotte'&&!s.ready.every(Boolean);
  for(const b of shipButtons)b.hidden=!started||!preparing||me<0||s.ready[me]||paused;
  badges.forEach((b,i)=>{
   const p=s.players[i];b.className=i===(engine.turns.includes(id)||id==='croquis'?s.turn:me)?'actif':'';
   const score=name(i)+(id==='billard'?i?' · Rayées':' · Pleines':id==='mini-foot'?i%2?' · Rouges':' · Bleus':'')+' · '+(id==='mini-golf'?'Coups '+p.strokes+' / 10 · ':'')+p.score+(id==='blindes'||id==='diepio'||id==='survit-au-zombit'?' · ♥ '+p.hp:'')
   if(b.textContent!==score)b.textContent=score;
  });
  const won=s.win;
  const result=won===-1?'Égalité':won===-2?'Défaite':won===-3?'Les joueurs cachés gagnent':won===-4?'Mission réussie':(['mini-foot','clash-royal'].includes(id)?won?'Rouges':'Bleus':name(won))+' · Victoire';
  const timer=id==='croquis'?s.until-s.t:(s.limite||1800)+(s.bonus129||0)-s.t;
  let info=engine.turns.includes(id)?(s.rolling?'En mouvement…':name(s.turn)+' joue')+(id==='mini-golf'?' · Piste '+s.round+'/'+engine.courses.length+' · '+engine.courses[s.round-1].name:''):(id==='croquis'?name(s.turn)+' dessine · ':'')+Math.max(0,Math.ceil(timer/30))+' s';
  if(id==='croquis'&&local&&guess===s.turn)info='À '+name(1-s.turn)+' de deviner';
  if(id==='cache-cache'&&me>0&&s.t<90)info='Cache-toi ! '+Math.ceil((90-s.t)/30);
  if(preparing)info=s.ready[me]||me<0?'En attente des flottes':'Touche un navire puis une case libre. Tourne-le si besoin et valide avec Prêt.';
  if(s.penalty&&!s.rolling)info=name(s.turn)+' · Tire avec le pion entouré';
  else if(s.receiver!=null)info='Passe réussie · '+name(s.turn)+' rejoue avec le numéro '+(s.receiver%7+1);
  if(extra&&engine.turns.includes(id))info+=' · '+s.round+'/'+s.manches+' · '+Math.max(0,Math.ceil((s.fin-s.t)/30))+' s';
  if(curseur&&(curseur.tour!==s.turn||done))curseur=null;
  if(aim)info='Puissance · '+Math.round(charge()*100)+' % · Relâche pour tirer';
  if(id==='bowling')info+=' · Lancer '+((s.lancers?.length||0)+1);
  if(s.cible128)info+=' · Reste '+(s.cible128-s.players[s.turn].score);
  const message=(s.disposition&&!aim&&!done&&!paused?s.disposition+' · ':'')+(!started?guidesJeux[id][0]:paused?'Pause':done?result+' · '+s.players.map(p=>p.score).join(' – ')+' · '+Math.floor(s.t/30)+' s '+(s.info||''):aim||preparing?info:info+' · '+(options.hint||(glisse?'Glisse depuis le bas et relâche.':charged?'Glisse pour viser. Plus loin = plus fort.':id==='flotte'?'Touche une case adverse.':guidesJeux[id][1].split('. ')[0])));
  const visible=curseur&&!done&&!paused?(
   charged?(aim?'Flèches pour régler la puissance · Entrée pour tirer · Retour arrière pour annuler':'Flèches pour viser · Entrée pour commencer le tir'):
    'Flèches pour déplacer la cible · Entrée pour choisir') : message;
  if(msg.textContent!==visible)msg.textContent=visible;
  const etatLu=done||paused||!started?message:preparing?info:engine.turns.includes(id)?name(s.turn)+' joue':'Partie en cours';
  if(annonce.textContent!==etatLu)annonce.textContent=etatLu;
  if(curseur&&started&&!done&&!paused){
   ctx.save();ctx.beginPath();ctx.arc(curseur.x,curseur.y,10,0,Math.PI*2);
   ctx.strokeStyle='#101522';ctx.lineWidth=6;ctx.stroke();
   ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();ctx.restore()
  }
 }
 const held=new Set(),bindings={z:'up',q:'left',s:'down',d:'right',arrowup:'up',arrowleft:'left',arrowdown:'down',arrowright:'right',' ':'action'};
 const mobile=['regate','snake','slitherio','agario','diepio','survit-au-zombit','2048','jeu-de-voiture','ping-pong','badminton','restaurant','parkour','air-hockey','robots','blindes','cache-cache','obstacles'].includes(id);
 const keys=new AbortController();
 // La visée au clavier passe par le même calcul de puissance que le geste tactile.
 let curseur=null;
 if(!mobile && me>=0){
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  function origine(){
   let x=400,y=225;
   if(glisse)y=id==='bowling'?403:386;
   if(id==='mini-foot'){
    const p=s.team[s.receiver??(s.turn%2*7+6)];x=p.x;y=p.y;
   }
   if(id==='mini-golf')[x,y]=SceneClub.project(s.players[s.turn].x,s.players[s.turn].y);
   if(id==='billard'){x=s.balls[0].x;y=s.balls[0].y}
   return {x,y,tour:s.turn}
  }
  canvas.addEventListener('keydown',e=>{
   if(!started||done||paused||s.tir||s.rolling||e.ctrlKey||e.altKey||e.metaKey||(!net&&confortJeu.pause))return;
   const dir=directions[e.key];
   if(!dir&&!['Enter',' ','Backspace'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   if(aim&&aim.pointer!==-1)return;
   if(!dir&&e.repeat)return;
   if(e.key==='Backspace'){cancel();curseur=null;lastPoint=null;return}
   if(!curseur||curseur.tour!==s.turn)curseur=origine();
   if(dir){
    const pas=e.shiftKey?3:20;
    curseur.x=Math.min(799,Math.max(1,curseur.x+pas*dir[0]));
    curseur.y=Math.min(449,Math.max(1,curseur.y+pas*dir[1]));
   }
   const r=canvas.getBoundingClientRect();
   const event={pointerId:-1,type:dir?'pointermove':aim?'pointerup':'pointerdown',
    clientX:r.left+r.width*curseur.x/800,clientY:r.top+r.height*curseur.y/450};
   if(charged){
    aiming(event);
    if(event.type==='pointerup')curseur=null
   }else if(!dir||id==='croquis'&&lastPoint)pointer(event);
  },{signal:keys.signal});
  canvas.addEventListener('blur',()=>{if(aim?.pointer===-1)cancel();curseur=null;lastPoint=null},{signal:keys.signal})
 }
 let lastMove=0;
 function clavier(e){
  const k=bindings[(net&&window.touche125?.(e.key)||e.key).toLowerCase()];
  if(!k)return;
  if(e.type==='keyup'){held.delete(k);return}
  if(!started||paused||done||me<0||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('input,select,textarea,[contenteditable=true]')||(!net&&confortJeu.pause))return;
  e.preventDefault();if(e.repeat)return;
  const p=s.players[me];
  if(id==='2048'){
   const sens=['left','up','right','down'].indexOf(k);
   if(sens>=0)command(me,100+sens*200,225);
   return
  }
  if(id==='regate'||id==='parkour'){
   const decalage=k==='left'?-1:k==='right'?1:0;
   if(decalage||id==='parkour'&&(k==='up'||k==='action')){
    const voie=Math.max(0,Math.min(2,p.lane+decalage));
    command(me,(voie+.5)*800/3,240,decalage?'voie':'saut')
   }
   return
  }
  if(id==='obstacles'||id==='jeu-de-voiture'){
   const lane=p.y;
   const n=5;
   const pos=Math.max(0,Math.min(n-1,lane+(k==='right'||k==='down'?1:k==='left'||k==='up'?-1:0)));
   command(me,400,(pos+.5)*90);
   return
  }
  if(k==='action'){if(id==='restaurant'||id==='badminton'){held.clear();command(me,p.x,p.y,'frappe')}return}
  held.add(k)
 }
 if(mobile){
  for(const event of ['keydown','keyup'])window.addEventListener(event,clavier,{signal:keys.signal});
  window.addEventListener('blur',()=>held.clear(),{signal:keys.signal})
 }
 function marche(t){
  if(!held.size||!started||done||paused||me<0||t-lastMove<45)return;
  lastMove=t;
  const p=s.players[me],dx=held.has('right')-held.has('left'),dy=held.has('down')-held.has('up');
  if(!dx&&!dy)return;
  const step=['snake','slitherio'].includes(id)?850:net?58:21;
  command(me,Math.min(800,Math.max(0,p.x+dx*step)),Math.min(450,Math.max(0,p.y+dy*step)),'marche')
 }
 function frame(t){
  if(!net&&document.hidden){old=0;raf=requestAnimationFrame(frame);return}
  if(!net&&confortJeu.pause){held.clear();cancel();old=t;raf=requestAnimationFrame(frame);return}
  marche(t);
  delta+=Math.min(150,t-(old||t));old=t;
  if(started&&!paused&&!done&&me===0){
   while(delta>=1000/30&&s.win===null){
    if(!net&&!local&&(s.t+1)%(extra?[11,5,3]:[32,20,12])[niveau]===0)for(let i=1;i<s.n;i++)bot(i);
    engine.step(s);delta-=1000/30;
    if(!net&&s.t%90===0)save()
   }
  }else delta=0;
  if(s.win!==null&&!done)finish();
  if(t-stamp>=(done&&victoryAt>=0&&t-victoryAt>2400?300:31)||!stamp){
   paint();stamp=t;if(net&&me===0)options.sync(s)
  }
  raf=requestAnimationFrame(frame)
 }
 if(!net){
  addEventListener('pagehide',save);window.sauverAventure=save;window.recommencerManche=()=>again.click();
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save();old=0}})
 }
 controls();paint();raf=requestAnimationFrame(frame);
 return {pauseModo(v){if(net&&paused!==!!v){paused=!!v;held.clear();cancel();controls();paint()}},stop(){keys.abort();cancelAnimationFrame(raf)},set(v){if(v?.id===id&&v.n===net.noms.length&&v.t>=s.t&&(id!=='mini-foot'||v.team?.length===14)&&(id!=='flotte'||v.ready))s=v},move:(i,x,y,cmd,power)=>!paused&&engine.input(s,i,x,y,cmd,power),get state(){return s}}
}
if(typeof confortJeu!=="undefined"&&document.getElementById('match'))partieClub(document.getElementById('match'),confortJeu.id);
