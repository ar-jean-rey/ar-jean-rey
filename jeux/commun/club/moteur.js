// Simulation à 30 pas par seconde. L’hôte applique les commandes des joueurs.
const ArcadeClub=(()=>{
 const extension=typeof Disciplines==='undefined'?null:Disciplines;
 const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)),rnd=n=>Math.floor(Math.random()*n);
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const holes=[30,400,770].flatMap(x=>[30,420].map(y=>({x,y})));
 const words=['Maison','Étoile','Bateau','Arbre','Fleur','Soleil','Montagne','Poisson','Lune','Nuage','Voiture','Pomme','Fusée','Chat','Couronne','Crayon'];
 const maps=[[320,60,34,205],[485,225,38,190],[155,180,95,32],[625,95,30,160]];
 function fleet(){
  const cells=Array(64).fill(0);
  for(const n of [4,3,2])for(;;){
   const a=rnd(64),d=rnd(2)?1:8,t=seq(n,i=>a+d*i);
   if(t.some(x=>x>=64||cells[x]||(d===1&&(x>>3)!==(a>>3))))continue;
   t.forEach(x=>cells[x]=n);break
  }
  return cells
 }
 function start(id,n){
  const s={id,n,t:0,turn:0,win:null,info:'',players:seq(n,i=>({x:i%2?700:100,y:100+250*((i>>1)%2),hp:4,score:0,cd:0})),balls:[],walls:[],items:[],round:1};
  if(extension?.ids.includes(id)){extension.init(s);return s}
  if(id==='dames')s.board=seq(64,i=>(i+(i>>3))%2?(i<24?-1:i>=40?1:0):0);
  if(id==='echecs'){s.chess=MathChess.initial();s.clock=[300,300];s.history=[]}
  if(id==='flotte'){s.ready=[false,false];s.selected=[4,4];s.fleets=[fleet(),fleet()];s.shots=[{},{}]}
  if(id==='memory'){s.cards=shuffle(seq(24,i=>i>>1));s.flips=[];s.done={}}
  if(id==='morpion'||id==='puissance-4')s.grid=Array(id==='morpion'?9:42).fill(0);
  if(id==='croquis')newWord(s);
  if(id==='billard'){
   s.balls=[{x:210,y:225,vx:0,vy:0,num:0}];
   let j=0;
   for(let r=0;r<5;r++)for(let k=0;k<=r;k++)s.balls.push({x:526+r*21,y:225+(k-r/2)*24,num:[1,9,2,10,8,3,4,11,5,12,13,6,14,7,15][j++],vx:0,vy:0})
  }
  if(id==='mini-golf')course(s);
  if(id==='obstacles'||id==='jeu-de-voiture'){s.players.forEach(p=>{p.x=0;p.y=2});s.items=seq(24,i=>({x:240+i*150,y:rnd(5),boost:i%4===2}))}
  if(['blindes','cache-cache','diepio','survit-au-zombit'].includes(id))s.walls=maps;
  if(id==='mini-foot'){formation(s);s.rounds=[0,0];nextSeat(s,rnd(2))}
  if(id==='ping-pong')s.ball={x:400,y:225,vx:5,vy:1};
  if(id==='ping-pong')s.players.forEach((p,i)=>{p.x=i?760:40;p.y=225});
  if(['snake','agario','slitherio','diepio','blindes','cache-cache','survit-au-zombit'].includes(id)){
   s.players.forEach((p,i)=>{p.x=90+i%5*148;p.y=50+Math.floor(i/5)*103;p.trail=[];p.dir=i%2?Math.PI:0});
   if(id==='cache-cache'){s.players[0].x=405;s.players[0].y=220}
   s.items=seq(40,()=>({x:30+rnd(740),y:30+rnd(390)}))
  }
  if(id==='fish'){s.items=seq(8,(_,i)=>({x:80+rnd(630),y:75+rnd(310),v:rnd(4)+1}))}
  if(id==='2048')s.players.forEach(p=>{p.board=Array(16).fill(0);spawn(p);spawn(p)});
  if(id==='clash-royal'){s.hp=[30,30];s.army=[]}
  if(id==='tower-defence'){s.hp=10;s.army=[];s.towers=[]}
  if(id==='gere-ton-village')s.players.forEach(p=>{p.farm=Array(12).fill(0);p.stock=4});
  return s
 }
 function newWord(s){s.choices=shuffle([...words]).slice(0,6);s.secret=rnd(6);s.strokes=[];s.guessed=[];s.until=s.t+1350}
 // Les coordonnées sont celles du terrain avant la projection en perspective.
 const courses=[
  {name:'Prairie',cup:[716,139],walls:[[380,5,40,265]]},
  {name:'Le passage',cup:[716,315],walls:[[320,10,110,430]],tunnel:[275,225,475,225]},
  {name:'Les sapins',cup:[716,225],walls:[[325,115,130,220]],trees:[[200,207],[245,254],[498,124],[564,161]]},
  {name:'Les deux portes',cup:[716,370],walls:[[360,0,52,450]],portal:[255,128,510,295]},
  {name:'L’étang',cup:[716,76],walls:[[240,140,300,45],[310,275,300,40]],water:[[335,189,90,82]]},
  {name:'La rivière',cup:[707,340],walls:[[428,170,35,270]],water:[[335,160,63,290]],trees:[[245,84],[533,129]]},
  {name:'Sous la forêt',cup:[690,110],walls:[[310,0,145,450]],trees:[[190,200],[202,265],[570,250]],tunnel:[260,344,505,344]},
  {name:'Les îles',cup:[714,227],walls:[[540,160,35,145]],portal:[247,319,475,77],water:[[326,0,95,450],[580,295,110,95]],trees:[[653,154],[177,176]]},
  {name:'Le col',cup:[717,103],walls:[[205,0,45,282],[476,168,45,282]],trees:[[333,316],[614,121]]},
  {name:'La crique',cup:[702,356],walls:[[362,0,68,450]],tunnel:[268,109,490,112],water:[[516,209,127,66]],trees:[[681,170]]},
  {name:'La cascade',cup:[680,84],walls:[[182,159,118,36],[521,196,170,35]],portal:[244,338,470,312],water:[[335,0,73,450]]},
  {name:'La grande traversée',cup:[728,223],walls:[[230,0,46,450],[523,0,40,450]],tunnel:[166,126,332,125],portal:[442,328,621,333],trees:[[397,189],[676,300]],water:[[295,246,82,56]]},
  {name:'Le delta',cup:[720,65],walls:[[390,0,45,230],[555,226,40,224]],water:[[265,65,56,238]],trees:[[200,182],[452,305],[674,174]]},
  {name:'La passerelle',cup:[704,372],walls:[[328,0,68,450],[539,138,52,312]],tunnel:[223,330,475,88],trees:[[188,136],[650,270]]},
  {name:'La digue',cup:[711,333],walls:[[330,125,52,325]],water:[[481,0,85,214]],trees:[[212,192],[625,288]]},
  {name:'Le raccourci',cup:[687,96],walls:[[420,0,45,450]],portal:[262,325,554,116],trees:[[250,90],[534,293]]},
  {name:'Le canyon',cup:[707,224],walls:[[248,0,54,292],[480,163,58,287]],water:[[319,175,89,80]]},
  {name:'Le moulin',cup:[722,364],walls:[[253,0,44,450],[560,0,45,244]],tunnel:[184,124,380,125],trees:[[441,222],[642,345]]},
  {name:'La baie',cup:[699,97],walls:[[545,164,50,286]],water:[[300,0,95,450]],portal:[212,137,469,336],trees:[[460,221],[633,128]]},
  {name:'Retour au phare',cup:[716,235],walls:[[210,0,38,450],[551,0,48,450]],portal:[159,321,312,202],tunnel:[473,116,655,334],water:[[290,312,220,85]],trees:[[475,248],[636,117]]},
  {name:'Les écluses',cup:[720,230],walls:[],mobiles:[[298,95,34,170],[513,95,34,170]]},
  {name:'La marée',cup:[720,339],walls:[[480,0,45,180]],mobiles:[[342,120,31,122]],water:[[558,230,110,45]]},
  {name:'Balancier',cup:[722,88],walls:[[222,0,50,232]],mobiles:[[455,95,36,173]],trees:[[597,210]]},
  {name:'Double passage',cup:[728,230],walls:[[360,0,52,450]],tunnel:[308,300,465,225],mobiles:[[205,86,26,135],[628,100,30,165]]}
 ];
 // Deux boucles de treize trous. Le retour inverse les ouvertures.
 const noms128=['La digue','Les cristaux','Le saut','Le barrage','La forêt','Le miroir','La source','Les rapides','La galerie','Le coude','Le pont','Les rails','La corniche'];
 for(let i=0;i<26;i++){
  const retour=i>=13,k=i%13,a=retour?0:450,b=retour?450:0;
  const mur=(x,y,h)=>[x,y===0?0:450-h,32,h];
  const m={name:noms128[k]+(retour?' · retour':''),cup:[720,80+(i*79)%285],walls:[]};
  const h=180+k*8;
  if(k%3===0)m.walls=[mur(263,a,h),mur(510,b,h-20)];
  if(k%3===1)m.mobiles=[[380,93,30,150]];
  if(k%3===2){m.walls=[[365,0,42,450]];m[k%2?'portal':'tunnel']=[292,retour?335:115,489,retour?135:315]}
  if(k%4===0)m.trees=[[188,145],[612,270],[605,135]];
  if(k%4===3)m.water=[[535,retour?40:319,119,78]];
  const y=retour?305:56;
  if(k%3!==2)m[k%2?'ice':'sand']=[[150,y,96,93],[563,357-y,97,88]];
  else m.jump=[[165,185,51,80]];
  courses.push(m)
 }
 function signal(s,type,x,y){s.fx={type,x,y,t:s.t,seq:(s.fx?.seq||0)+1}}
 function course(s){
  const map=courses[s.round-1];
  s.walls=map.walls;s.cup={x:map.cup[0],y:map.cup[1]};
  s.players.forEach(p=>Object.assign(p,{x:86,y:225,vx:0,vy:0,strokes:0,done:false,tunnel:0,lock:false}))
 }
 function obstacles(s){
  const m=courses[s.round-1];
  if(m.mobiles)s.walls=m.walls.concat(m.mobiles.map(([x,y,w,h],j)=>[x,y+45+110*Math.sin(s.t/34+j*Math.PI),w,h]))
 }
 function terrain(s,p){
  const map=courses[s.round-1];
  if(p.tunnel){
   if(--p.tunnel===0){
    p.x=map.tunnel[2];p.y=map.tunnel[3];p.vx=Math.max(4,Math.hypot(p.vx,p.vy)*.8);p.vy=0
   }
   return
  }
  slide(p,s.walls,9);
  if(map.water&&hit(p,map.water,4)){
   signal(s,'eau',p.x,p.y);Object.assign(p,{x:86,y:225,vx:0,vy:0,lock:false});return
  }
  if(map.sand&&hit(p,map.sand,0)){p.vx*=.93;p.vy*=.93}
  if(map.ice&&hit(p,map.ice,0)){p.vx*=1.009;p.vy*=1.009}
  if(map.jump&&hit(p,map.jump,0)&&p.vx>0&&p.x<205){p.x=221;p.vx=Math.min(17,p.vx+4);signal(s,'dash',p.x,p.y)}
  if(map.trees?.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<38)){p.vx*=.87;p.vy*=.87}
  if(map.tunnel&&Math.hypot(p.x-map.tunnel[0],p.y-map.tunnel[1])<26){
   p.tunnel=17;signal(s,'tunnel',p.x,p.y)
  }
  if(map.portal){
   const g=map.portal;
   const k=[0,2].find(i=>Math.hypot(g[i]-p.x,g[i+1]-p.y)<25);
   if(k==null)p.lock=false;
   else if(!p.lock){p.x=g[2-k];p.y=g[3-k];p.lock=true;signal(s,'portail',p.x,p.y)}
  }
 }
 function moves(s){
  const list=[],b=s.board;
  for(let i=0;i<64;i++){
   let v=b[i];if(!v||Math.sign(v)!==(s.turn?-1:1)||s.chain!=null&&i!==s.chain)continue;
   for(const dy of Math.abs(v)===2?[-1,1]:[-Math.sign(v)])for(const dx of [-1,1]){
    const j=i+8*dy+dx,k=j+8*dy+dx;
    if(Math.abs(j%8-i%8)!==1)continue;
    if(b[j]===0&&s.chain==null)list.push({from:i,to:j});
    if(v*b[j]<0&&b[k]===0&&Math.abs(k%8-i%8)===2)list.push({from:i,to:k,take:j})
   }
  }
  return list.some(m=>m.take!=null)?list.filter(m=>m.take!=null):list
 }
 function spawn(p){let a=p.board.flatMap((v,i)=>v?[]:[i]);if(a.length)p.board[a[rnd(a.length)]]=2}
 function swipe(p,d){
  const old=p.board.join();
  for(let j=0;j<4;j++){
   let a=seq(4,i=>d%2?i*4+j:j*4+i);if(d>=2)a.reverse();
   const v=a.map(i=>p.board[i]).filter(Boolean);
   for(let i=0;i<v.length-1;i++)if(v[i]===v[i+1]){p.score+=v[i]*=2;v.splice(i+1,1)}
   a.forEach((k,i)=>p.board[k]=v[i]||0)
  }
  if(p.board.join()!==old)spawn(p)
 }
 const turns=[...(extension?.tour||[]),'mini-foot','morpion','puissance-4','echecs','dames','flotte','billard','mini-golf','memory'];
 // Positions miroir, gardien et joueur d'engagement compris.
 const tactiques=[
  ['2-2-2',[[49,225],[140,120],[140,330],[230,150],[230,300],[315,88],[342,225]]],
  ['3-2-1',[[49,225],[140,99],[140,351],[125,225],[256,154],[256,296],[342,225]]],
  ['2-3-1',[[49,225],[132,170],[132,280],[221,225],[252,72],[252,378],[342,225]]],
  ['4-1-1',[[49,225],[152,66],[152,384],[242,225],[125,177],[125,273],[342,225]]],
  ['1-4-1',[[49,225],[211,60],[211,390],[123,225],[238,165],[238,285],[342,225]]]
 ];
 function formation(s){
  s.stade??=rnd(4);
  const previous=tactiques.findIndex(([nom])=>nom===s.disposition);
  const [nom,positions]=tactiques[s.choix128??(previous<0?rnd(tactiques.length):(previous+1+rnd(tactiques.length-1))%tactiques.length)];
  s.disposition=nom;
  s.receiver=null;s.kicked=false;
  s.ball={x:400,y:225,vx:0,vy:0,r:11};
  s.team=seq(14,i=>{
   const [x,y]=positions[i%7];
   return {x:i<7?x:800-x,y,vx:0,vy:0,r:21}
  });
 }
 function nextSeat(s,side){
  const seats=s.players.map((_,i)=>i).filter(i=>i%2===side);
  s.turn=seats[s.rounds[side]++%seats.length];
 }
 function impulseAllowed(a,b,x,y){return (a.vx-b.vx)*x+(a.vy-b.vy)*y>.08}
 function penalty(s){
  s.penalty=true;s.rolling=false;s.disposition='Tirs au but';s.kicked=false;
  const rouge=s.turn%2,dir=rouge?-1:1;
  s.receiver=rouge?13:6;
  s.team.forEach((p,i)=>Object.assign(p,{vx:0,vy:0,x:i===0?48:i===7?752:110+i*43,y:i%7?390:225}));
  Object.assign(s.team[s.receiver],{x:400+dir*148,y:225});
  s.ball={x:400+dir*181,y:225,r:11,vx:0,vy:0}
 }
 function courber(b){
  if(!b.spin)return;
  const a=b.spin*.015,x=b.vx,y=b.vy;
  b.vx=x*Math.cos(a)-y*Math.sin(a);b.vy=y*Math.cos(a)+x*Math.sin(a);
  b.spin*=.94
 }
 function football(s){
  if(s.kicked)courber(s.ball);
  if(s.penalty&&s.t-s.tirDebut>60){nextSeat(s,1-s.turn%2);penalty(s);return}
  const all=[...s.team,s.ball];
  // Un gardien encore dans sa surface suit la trajectoire à vitesse limitée.
  for(const i of [0,7]){
   const g=s.team[i],b=s.ball,dir=i===0?1:-1;
   if(s.shooter===i||Math.abs(g.x-(i?800:0))>90||Math.abs(g.y-225)>74||
      b.vx*dir>=-.4||Math.abs(b.x-g.x)>295||g.vx||g.vy)continue;
   const target=clamp(b.y+clamp((g.x-b.x)/b.vx,0,8)*b.vy,179,271);
   const vitesse=s.penalty ? .68 : 1.45;
   g.y+=clamp(target-g.y,-vitesse,vitesse);
  }
  for(let tick=0;tick<4;tick++){
   for(const p of all){p.x+=p.vx/4;p.y+=p.vy/4}
   for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const a=all[i],b=all[j],d=dist(a,b),over=a.r+b.r-d;
    if(over<=0)continue;
    const nx=d?(b.x-a.x)/d:1,ny=d?(b.y-a.y)/d:0;
    if(b===s.ball&&impulseAllowed(a,b,nx,ny)){
     if(!s.penalty&&s.kicked&&i!==s.shooter&&Math.floor(i/7)===s.turn%2){
      for(const q of all)q.vx=q.vy=0;
      const dir=i<7?1:-1;
      b.x=clamp(a.x+dir*33,22,778);b.y=a.y;
      if(Math.abs(b.x-a.x)<32||s.team.some(p=>p!==a&&dist(p,b)<32)){
       b.x=a.x+nx*32;b.y=a.y+ny*32
      }
      s.rolling=false;s.receiver=i;s.kicked=false;
      signal(s,'passe',a.x,a.y);return
     }
     if(i===s.shooter)s.kicked=true;
     else if(Math.floor(i/7)!==s.turn%2)s.kicked=false
    }
    const ratio=b===s.ball ? .27 : .5;
    const impulse=Math.max(0,1.88*((a.vx-b.vx)*nx+(a.vy-b.vy)*ny));
    a.x-=nx*over*ratio;a.y-=ny*over*ratio;b.x+=nx*over*(1-ratio);b.y+=ny*over*(1-ratio);
    a.vx-=impulse*nx*ratio;a.vy-=impulse*ny*ratio;b.vx+=impulse*nx*(1-ratio);b.vy+=impulse*ny*(1-ratio)
   }
   for(const p of all){
    const goal=p===s.ball&&Math.abs(p.y-225)<58;
    if(goal&&(p.x<=8||p.x>=792)){
     const side=Number(p.x<400);
     s.players.forEach((v,i)=>{if(i%2===side)v.score++});
     signal(s,'but',p.x,p.y);s.rolling=false;formation(s);
     if(s.players[side].score>=3)s.win=side;else {nextSeat(s,1-side);if(s.penalty)penalty(s)}
     return
    }
    for(const [k,max] of [['x',800],['y',450]]){
     if(k==='x'&&goal)continue;
     const v='v'+k,low=10+p.r,high=max-low;
     if(p[k]<low||p[k]>high){
      if((p[k]<low)===(p[v]<0))p[v]*=-.77;
      p[k]=clamp(p[k],low,high)
     }
    }
   }
  }
  for(const p of all){
   const f=(p===s.ball?.969:.945)+(s.stade===1?.008:s.stade===2?-.009:0);
   p.vx*=f;p.vy*=f;if(Math.hypot(p.vx,p.vy)<.18)p.vx=p.vy=0
  }
  if(all.every(p=>!p.vx&&!p.vy)){s.rolling=false;nextSeat(s,1-s.turn%2);if(s.penalty)penalty(s)}
 }
 function deploy(s,i,x,y,cmd){
  if(s.ready[i])return;
  if(cmd==='ready'){s.ready[i]=true;return}
  if(cmd==='random'){s.fleets[i]=fleet();return}
  const a=s.fleets[i],n=s.selected[i],first=a.indexOf(n),k=Math.floor((y-25)/50)*8+Math.floor((x-200)/50);
  const rotate=cmd==='rotate';
  if(!rotate&&(x<200||x>=600||y<25||y>=425))return;
  if(!rotate&&a[k]){s.selected[i]=a[k];return}
  const vertical=(a[first+1]!==n)!==rotate;
  const start=rotate?first:k;
  const col=Math.min(start%8,vertical?7:8-n),row=Math.min(start>>3,vertical?8-n:7);
  const target=seq(n,j=>row*8+col+j*(vertical?8:1));
  if(target.some(k=>a[k]&&a[k]!==n))return;
  s.fleets[i]=a.map((v,k)=>target.includes(k)?n:v===n?0:v)
 }
 function input(s,i,x,y,cmd,power=0.76){
  const {id,players:a}=s,p=a[i];
  if(!p||s.win!==null||!Number.isFinite(x+y)||x<0||x>800||y<0||y>450||!Number.isFinite(power))return;
  if(id==='flotte'&&!s.ready.every(Boolean))return deploy(s,i,x,y,cmd);
  if(turns.includes(id)&&s.turn!==i)return;
  if((id==='mini-foot'||id==='billard')&&['gauche','droit','droite'].includes(cmd)&&!s.rolling){
   p.effet=['gauche','droit','droite'].indexOf(cmd)-1;return
  }
  if(extension?.ids.includes(id))return extension.entree(s,i,x,y,cmd,power);
  if(id==='flotte'&&cmd)return;
  if(['mini-foot','mini-golf','billard'].includes(id)){
   if(s.rolling)return;
   if(id==='mini-foot'&&(!Number.isInteger(cmd)||cmd<0||cmd>=14||Math.floor(cmd/7)!==i%2))return;
   if(id==='mini-foot'&&s.receiver!=null&&s.receiver!==cmd)return;
   const b=id==='mini-foot'?s.team[cmd]:id==='billard'?s.balls[0]:p;
   const len=dist(b,{x,y});if(len<.01)return;
   const f=(2+clamp(power,0,1)*(id==='mini-foot'?24:id==='mini-golf'?17:18))/len;
   if(id==='mini-foot'){
    s.shooter=cmd;s.kicked=false;s.tirDebut=s.t;s.ball.spin=p.effet||0;
    if(s.receiver!=null){
     s.receiver=null;s.kicked=true;
     s.ball.x=b.x+33*(x-b.x)/len;s.ball.y=b.y+33*(y-b.y)/len;
     s.ball.vx=(x-b.x)*f*1.25;s.ball.vy=(y-b.y)*f*1.25;s.rolling=true;
     signal(s,'frappe',b.x,b.y);return
    }
   }
   signal(s,id==='mini-foot'?'frappe':'tir',b.x,b.y);
   b.vx=(x-b.x)*f;b.vy=(y-b.y)*f;s.rolling=true;s.extra=false;s.foul=false;
   if(id==='mini-golf')p.strokes++;if(id==='billard')b.spin=p.effet||0;
   return
  }
  if(s.grid){
   const w=id==='morpion'?3:7,h=s.grid.length/w,size=400/h;
   const col=Math.floor((x-400)/size+w/2);
   if(col<0||col>=w)return;
   let r=w===3?Math.floor((y-25)/size):h-1;
   if(w>3)while(r>=0&&s.grid[r*w+col])r--;
   if(r<0||r>=h||s.grid[r*w+col])return;
   s.grid[r*w+col]=1+i;
   for(const [u,v] of [[0,1],[1,1],[1,0],[1,-1]]){
    let n=1;
    for(const d of [-1,1])for(let a=r+u*d,b=col+v*d;b>=0&&b<w&&s.grid[a*w+b]===i+1;a+=d*u,b+=d*v)n++;
    if(n>=(w===3?3:4))s.win=i
   }
   if(s.win==null&&!s.grid.includes(0))s.win=-1;
   s.turn=1-i;return
  }
  const col=Math.floor((x-200)/50),row=Math.floor((y-25)/50),k=row*8+col;
  if(['echecs','dames','flotte'].includes(id)){
   if(col<0||col>7||row<0||row>7)return;
   if(id==='flotte'){
    if(k in s.shots[i])return;
    s.shots[i][k]=s.fleets[1-i][k];
    s.impact={k,t:s.t,i};
    signal(s,s.shots[i][k]?"explosion":"eau",225+k%8*50,50+(k>>3)*50);
    if(s.shots[i][k]){if(++p.score===9)s.win=i}else s.turn=1-i;
    return
   }
   const legal=id==='echecs'?MathChess.legal(s.chess):moves(s);
   const mv=legal.find(m=>m.from===s.sel&&m.to===k);
   if(!mv){if(legal.some(m=>m.from===k))s.sel=k;return}
   s.sel=null;
   if(id==='echecs'){
    s.chess=MathChess.make(s.chess,mv);s.history.push(MathChess.key(s.chess));s.turn=1-i;
    const end=MathChess.outcome(s.chess,s.history);
    if(end){s.info=end.reason;s.win=end.winner?(end.winner==='w'?0:1):-1}
   }else{
    const b=s.board;b[k]=b[mv.from];b[mv.from]=0;
    const crown=Math.abs(b[k])===1&&(row===0||row===7);
    if(crown)b[k]*=2;
    if(mv.take!=null){b[mv.take]=0;p.score++;s.chain=k;if(!crown&&moves(s).length){s.sel=k;return}}
    s.chain=null;s.turn=1-i;if(!moves(s).length)s.win=i
   }return
  }
  if(id==='memory'){
   const k=Math.floor(y/112.5)*6+Math.floor(x/134);
   if(k>=24||s.flips.length>=2||s.flips.includes(k)||k in s.done)return;
   s.flips.push(k);if(s.flips.length===2)s.until=s.t+24;return
  }
  if(id==='croquis'){
   if(i===s.turn){
    if(x>690&&y<50){s.strokes=[];return}
    if(y<365&&s.strokes.length<950)s.strokes.push([Math.round(x),Math.round(y)])
   }else if(y>=370&&!s.guessed.includes(i)){
    s.guessed.push(i);if(Math.floor(x/134)===s.secret){p.score+=2;a[s.turn].score++}
    if(s.guessed.length===s.n-1)s.until=s.t+20
   }return
  }
  if(id==='2048'){if(!p.cd){swipe(p,Math.min(3,Math.floor(x/200)));p.cd=3}return}
  if(id==='obstacles'||id==='jeu-de-voiture'){p.y=Math.min(4,Math.floor(y/90));return}
  if(id==='fish'){
   const j=s.items.find(q=>dist(q,{x,y})<32);if(j&&!p.cd){p.score+=j.v;j.x=30;j.y=60+rnd(330);p.cd=9}return
  }
  if(id==='gere-ton-village'){
   if(x>=800)return;
   if(y>375){if(p.stock>0){p.stock--;a[(i+1)%s.n].stock++}return}
   const j=Math.floor(y/125)*4+Math.floor(x/200);
   if(j>=12)return;
   if(!p.farm[j]&&p.stock){p.stock--;p.farm[j]=s.t+130}
   else if(p.farm[j]&&s.t>=p.farm[j]){p.stock+=2;p.farm[j]=0;p.score++}
   return
  }
  if(id==='clash-royal'&&!p.cd){p.cd=40;s.army.push({x:i%2?720:80,y:y<225?125:325,side:i%2,hp:3,i});return}
  if(id==='tower-defence'&&!p.cd&&s.towers.length<16){p.cd=125;s.towers.push({x,y,i});return}
  if(!p.hp)return;
  p.tx=x;p.ty=y;
  if(['blindes','diepio','survit-au-zombit'].includes(id)&&!p.cd){
   const r=Math.atan2(y-p.y,x-p.x);s.balls.push({x:p.x,y:p.y,vx:11*Math.cos(r),vy:11*Math.sin(r),i});p.cd=10
  }
 }
 function hit(b,w,r){return w.some(([x,y,a,h])=>b.x>x-r&&b.x<x+a+r&&b.y>y-r&&b.y<y+h+r)}
 function slide(b,w,r){
  for(const key of ['x','y']){
   const v='v'+key;b[key]+=b[v];
   if(hit(b,w,r)||b[key]<r+12||b[key]>(key==='x'?788:438)-r){b[key]-=b[v];b[v]*=-.87}
   b[v]*=.972;if(Math.abs(b[v])<.09)b[v]=0
  }
 }
 function table(s){
  const p=s.players[s.turn];
  if(s.id==='mini-golf'){
   terrain(s,p);if(p.tunnel)return;
   if(dist(p,s.cup)<19&&Math.hypot(p.vx,p.vy)<10){signal(s,"trou",p.x,p.y);p.done=true;p.score+=Math.max(1,11-p.strokes);p.vx=p.vy=0}
   if(p.vx||p.vy)return;
   if(p.strokes>=10)p.done=true;
   s.rolling=false;
   if(s.players.every(q=>q.done)){if(s.round===courses.length)return rank(s);s.round++;course(s)}
   do{s.turn=(s.turn+1)%s.n}while(s.players[s.turn].done);return
  }
  for(const b of s.balls){
   if(b.out)continue;
   if(!b.num)courber(b);
   slide(b,[],11);
   if(holes.some(h=>dist(h,b)<21)){
    signal(s,"trou",b.x,b.y);b.out=true;b.vx=b.vy=0;
    if(!b.num)s.foul=true;
    else if(b.num===8)s.black=p.score===7;
    else{const owner=+(b.num>8);s.players[owner].score++;if(owner===s.turn)s.extra=true}
    continue
   }
   for(const q of s.balls){
    if(q.out||q===b)continue;
    const d=dist(q,b);if(!d||d>22)continue;
    const x=(q.x-b.x)/d,y=(q.y-b.y)/d,f=(b.vx-q.vx)*x+(b.vy-q.vy)*y;
    const overlap=(22-d)/2;
    b.x-=x*overlap;b.y-=y*overlap;q.x+=x*overlap;q.y+=y*overlap;
    if(f>0){if(f>2)signal(s,"bille",q.x,q.y);b.vx-=x*f;b.vy-=y*f;q.vx+=x*f;q.vy+=y*f}
   }
  }
  if(s.balls.some(b=>b.vx||b.vy))return;
  if(s.black!=null){s.win=s.black&&!s.foul?s.turn:1-s.turn;return}
  if(s.foul)Object.assign(s.balls[0],{x:210,y:225,out:false});
  if(!s.extra||s.foul)s.turn=1-s.turn;s.rolling=false
 }
 function rank(s){
  const v=s.players.map(p=>p.score),m=Math.max(...v);s.win=v.indexOf(m)===v.lastIndexOf(m)?v.indexOf(m):-1
 }
 function step(s){
  if(s.win!==null)return;
  const {id,players:a}=s;s.t++;
  if(id==='mini-golf')obstacles(s);
  if(extension?.ids.includes(id))return extension.step(s,rank);
  if(s.rolling)return id==='mini-foot'?football(s):table(s);
  if(id==='echecs'&&s.t%30===0&&!--s.clock[s.turn])s.win=1-s.turn;
  if(id==='memory'&&s.flips.length===2&&s.t>=s.until){
   const [x,y]=s.flips;s.flips=[];
   if(s.cards[x]===s.cards[y]){s.done[x]=s.done[y]=s.turn;a[s.turn].score++;if(Object.keys(s.done).length===24)rank(s)}
   else s.turn=1-s.turn
  }
  if(turns.includes(id))return;
  if(id==='croquis'){
   if(s.t>=s.until){if(++s.turn===s.n){s.turn--;rank(s)}else newWord(s)}return
  }
  for(let i=0;i<a.length;i++){
   const p=a[i];if(p.cd)p.cd--;if(!p.hp)continue;
   if(id==='obstacles'||id==='jeu-de-voiture'){
    const old=p.x;p.x+=p.cd?1.5:4;
    for(const o of s.items)if(o.y===p.y&&old<o.x&&o.x<=p.x){if(o.boost)p.x+=64;else p.cd=44}
    p.score=Math.floor(p.x);if(p.x>=3900){s.win=i;return}continue
   }
   if(id==='fish'||id==='2048'||id==='gere-ton-village'||id==='clash-royal'||id==='tower-defence')continue;
   const snake=['snake','slitherio'].includes(id);
   if((p.tx!=null||snake)&&!(id==='cache-cache'&&!i&&s.t<90)){
    if(p.tx!=null)p.dir=Math.atan2(p.ty-p.y,p.tx-p.x);
    const v=snake?4:Math.min(Math.hypot(p.tx-p.x,p.ty-p.y),id==='ping-pong'?11:id==='cache-cache'&&!i?5.3:4.7);
    const x=p.x,y=p.y;
    if(snake){p.trail.unshift({x,y});p.trail.length=Math.min(78,p.trail.length,9+p.score*3)}
    if(id!=='ping-pong')p.x=clamp(x+v*Math.cos(p.dir),16,784);
    p.y=clamp(y+v*Math.sin(p.dir),16,434);
    if(hit(p,s.walls,13)){p.x=x;p.y=y}
    if(!snake&&v<.5||snake&&Math.hypot(p.tx-p.x,p.ty-p.y)<5)p.tx=null;
    if(snake){if(p.x===16||p.x===784)p.dir=Math.PI-p.dir;if(p.y===16||p.y===434)p.dir=-p.dir}
   }
   if(snake||id==='agario'){
    for(const f of s.items)if(dist(p,f)<17+p.score*.2){p.score++;f.x=30+rnd(740);f.y=30+rnd(390)}
    a.forEach((q,j)=>{if(q.hp&&j!==i&&(snake?q.trail.some(r=>dist(r,p)<10):q.score>p.score+2&&dist(q,p)<24)){p.hp=0;q.score+=3}})
   }
   if(id==='cache-cache'&&i&&s.t>90&&dist(a[0],p)<32){p.hp=0;a[0].score++}
  }
  if(id==='fish')for(const q of s.items)q.x=(q.x+q.v)%800;
  if(s.ball){
   const b=s.ball;b.x+=b.vx;b.y+=b.vy;
   if(b.y<14||b.y>436){b.vy*=-1;b.y=clamp(b.y,14,436)}
   for(const p of a)if(Math.abs(p.x-b.x)<17&&Math.abs(p.y-b.y)<60&&b.vx*(p.x-400)>0){b.vx*=-1.05;b.vy=(b.y-p.y)*.14}
   if(b.x<10||b.x>790){
    {
     const side=+(b.x<10);a.forEach((p,i)=>{if(i%2===side)p.score++});
     Object.assign(b,{x:400,y:225,vx:side?6:-6,vy:1});if(a[side].score>=3)s.win=side
    }
   }
  }
  if(id==='clash-royal'){
   for(const b of s.army){
    const q=s.army.find(q=>q.side!==b.side&&q.y===b.y&&Math.abs(b.x-q.x)<22&&q.hp>0);
    if(q){if(s.t%12===0)q.hp--}else b.x+=b.side?-2:2;
    if(b.x<60||b.x>740){s.hp[1-b.side]-=b.hp;a[b.i].score+=b.hp;b.hp=0;if(s.hp[1-b.side]<=0)s.win=b.side}
   }s.army=s.army.filter(b=>b.hp>0)
  }
  if(id==='tower-defence'){
   if(s.t%33===0)s.army.push({x:0,y:225,hp:3+Math.floor(s.t/180)});
   for(const b of s.army){b.x+=2;b.y=225+110*Math.sin(b.x/104);if(b.x>=795){s.hp--;b.hp=0}}
   if(s.t%10===0)for(const p of s.towers){const b=s.army.find(b=>b.hp>0&&dist(b,p)<108);if(b&&!--b.hp)a[p.i].score++}
   s.army=s.army.filter(b=>b.hp>0);if(s.hp<=0)s.win=-2
  }
  if(id==='survit-au-zombit'){
   if(s.t===1)s.items=[];
   if(s.t%27===0)s.items.push({x:rnd(2)?780:20,y:25+rnd(400),hp:1});
   for(const z of s.items){
    const p=a.filter(q=>q.hp).sort((a,b)=>dist(z,a)-dist(z,b))[0];if(!p)break;
    const r=Math.atan2(p.y-z.y,p.x-z.x);z.x+=Math.cos(r)*1.6;z.y+=Math.sin(r)*1.6;
    if(dist(z,p)<22){p.hp--;z.hp=0}
   }
  }
  if(['blindes','diepio','survit-au-zombit'].includes(id)){
   s.balls=s.balls.filter(b=>{
    b.x+=b.vx;b.y+=b.vy;
    if(hit(b,s.walls,3)||b.x<0||b.x>800||b.y<0||b.y>450)return false;
    const z=id==='survit-au-zombit',q=(z?s.items:a).find((q,i)=>(z||i!==b.i)&&q.hp&&dist(b,q)<18);
    if(q){q.hp--;signal(s,q.hp?"impact":"explosion",q.x,q.y);a[b.i].score++;return false}return true
   });
   if(id==='survit-au-zombit'){s.items=s.items.filter(p=>p.hp);if(!a.some(p=>p.hp))s.win=-2}
  }
  if(['blindes','diepio','snake','agario','slitherio','cache-cache'].includes(id)&&a.filter(p=>p.hp).length===1)s.win=a.findIndex(p=>p.hp);
  if(s.t>=1800+(s.bonus129||0)&&s.win===null){
   if(id==='cache-cache')s.win=-3;
   else if(['tower-defence','survit-au-zombit','gere-ton-village'].includes(id))s.win=-4;
   else if(['mini-foot','clash-royal'].includes(id)){const d=a.filter((_,i)=>!(i%2)).reduce((n,p)=>n+p.score,0)-a.filter((_,i)=>i%2).reduce((n,p)=>n+p.score,0);s.win=d===0?-1:+(d<0)}
   else rank(s)
  }
 }
 return {tactiques,formation,extension,penalty,obstacles,start,step,input,moves,turns,holes,rank,dist,courses,course,terrain}
})();
