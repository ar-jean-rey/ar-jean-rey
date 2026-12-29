// Simulation à 30 pas par seconde. L’hôte applique les commandes des joueurs.
const ArcadeClub=(()=>{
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
  if(id==='dames')s.board=seq(64,i=>(i+(i>>3))%2?(i<24?-1:i>=40?1:0):0);
  if(id==='echecs'){s.chess=MathChess.initial();s.clock=[300,300];s.history=[]}
  if(id==='flotte'){s.fleets=[fleet(),fleet()];s.shots=[{},{}]}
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
  if(['mini-foot','ping-pong'].includes(id))s.ball={x:400,y:225,vx:5,vy:1};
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
 function course(s){
  s.walls=[[[380,5,40,265]],[[250,200,40,250],[510,0,40,270]],[[325,115,130,220]],[[190,0,42,320],[415,150,42,300],[600,0,40,310]],[[240,140,300,45],[310,275,300,40]]][s.round-1];
  s.cup={x:716,y:[139,315,225,370,76][s.round-1]};
  s.players.forEach(p=>Object.assign(p,{x:86,y:225,vx:0,vy:0,strokes:0,done:false}))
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
 const turns=['morpion','puissance-4','echecs','dames','flotte','billard','mini-golf','memory'];
 function input(s,i,x,y){
  const {id,players:a}=s,p=a[i];
  if(!p||s.win!==null||!Number.isFinite(x+y)||x<0||x>800||y<0||y>450||turns.includes(id)&&s.turn!==i)return;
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
  if(id==='mini-golf'||id==='billard'){
   if(s.rolling)return;
   const b=id==='billard'?s.balls[0]:p;
   if(dist(b,{x,y})<4)return;
   const f=Math.min(.07,18/dist(b,{x,y}));b.vx=(x-b.x)*f;b.vy=(y-b.y)*f;s.rolling=true;s.extra=false;s.foul=false;if(id==='mini-golf')p.strokes++;return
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
   slide(p,s.walls,9);
   if(dist(p,s.cup)<19&&Math.hypot(p.vx,p.vy)<10){p.done=true;p.score+=Math.max(1,11-p.strokes);p.vx=p.vy=0}
   if(p.vx||p.vy)return;
   if(p.strokes>=10)p.done=true;
   s.rolling=false;
   if(s.players.every(q=>q.done)){if(s.round===5)return rank(s);s.round++;course(s)}
   do{s.turn=(s.turn+1)%s.n}while(s.players[s.turn].done);return
  }
  for(const b of s.balls){
   if(b.out)continue;
   slide(b,[],11);
   if(holes.some(h=>dist(h,b)<21)){
    b.out=true;b.vx=b.vy=0;
    if(!b.num)s.foul=true;
    else if(b.num===8){s.win=p.score===7&&!s.foul?s.turn:1-s.turn;return}
    else{const owner=+(b.num>8);s.players[owner].score++;if(owner===s.turn)s.extra=true}
    continue
   }
   for(const q of s.balls){
    if(q.out||q===b)continue;
    const d=dist(q,b);if(!d||d>22)continue;
    const x=(q.x-b.x)/d,y=(q.y-b.y)/d,f=(b.vx-q.vx)*x+(b.vy-q.vy)*y;
    if(f>0){b.vx-=x*f;b.vy-=y*f;q.vx+=x*f;q.vy+=y*f}
   }
  }
  if(s.balls.some(b=>b.vx||b.vy))return;
  if(s.foul)Object.assign(s.balls[0],{x:210,y:225,out:false});
  if(!s.extra||s.foul)s.turn=1-s.turn;s.rolling=false
 }
 function rank(s){
  const v=s.players.map(p=>p.score),m=Math.max(...v);s.win=v.indexOf(m)===v.lastIndexOf(m)?v.indexOf(m):-1
 }
 function step(s){
  if(s.win!==null)return;
  const {id,players:a}=s;s.t++;
  if(s.rolling)return table(s);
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
   if(id==='mini-foot'&&dist(p,s.ball)<32){
    let r=Math.atan2(s.ball.y-p.y,s.ball.x-p.x);s.ball.vx=10*Math.cos(r);s.ball.vy=10*Math.sin(r)
   }
  }
  if(id==='fish')for(const q of s.items)q.x=(q.x+q.v)%800;
  if(s.ball){
   const b=s.ball,foot=id==='mini-foot';b.x+=b.vx;b.y+=b.vy;
   if(b.y<14||b.y>436){b.vy*=-1;b.y=clamp(b.y,14,436)}
   if(foot){b.vx*=.985;b.vy*=.985}
   else for(const p of a)if(Math.abs(p.x-b.x)<17&&Math.abs(p.y-b.y)<60&&b.vx*(p.x-400)>0){b.vx*=-1.05;b.vy=(b.y-p.y)*.14}
   if(b.x<10||b.x>790){
    if(foot&&Math.abs(b.y-225)>86){b.vx*=-1;b.x=clamp(b.x,10,790)}
    else{
     const side=+(b.x<10);a.forEach((p,i)=>{if(i%2===side)p.score++});
     Object.assign(b,{x:400,y:225,vx:foot?0:side?6:-6,vy:1});if(a[side].score>=3)s.win=side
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
    if(q){q.hp--;a[b.i].score++;return false}return true
   });
   if(id==='survit-au-zombit'){s.items=s.items.filter(p=>p.hp);if(!a.some(p=>p.hp))s.win=-2}
  }
  if(['blindes','diepio','snake','agario','slitherio','cache-cache'].includes(id)&&a.filter(p=>p.hp).length===1)s.win=a.findIndex(p=>p.hp);
  if(s.t>=1800&&s.win===null){
   if(id==='cache-cache')s.win=-3;
   else if(['tower-defence','survit-au-zombit','gere-ton-village'].includes(id))s.win=-4;
   else if(['mini-foot','clash-royal'].includes(id)){const d=a.filter((_,i)=>!(i%2)).reduce((n,p)=>n+p.score,0)-a.filter((_,i)=>i%2).reduce((n,p)=>n+p.score,0);s.win=d===0?-1:+(d<0)}
   else rank(s)
  }
 }
 return {start,step,input,moves,turns,holes,rank,dist}
})();
