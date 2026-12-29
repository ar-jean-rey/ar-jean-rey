const SceneClub=(()=>{
 const palette=['#69d6fc','#ff846e','#fbd46f','#8ae899','#b998ff','#ec8ee8'];
 const color=i=>palette[i%6],navy='#111932',white='#f6f7ff';
 const perspective=id=>['mini-golf','cache-cache'].includes(id);
 function project(x,y,z=0){const k=660/(1020-y*.8);return [400+(x-400)*k,50+(y*.84-z)*k]}
 function point(id,x,y){
  if(!perspective(id))return [x,y];
  const v=(y-50)*1020/(554.4+.8*(y-50));
  return [400+(x-400)*(1020-v*.8)/660,v]
 }
 function draw(c,s,me){
  const {id,players:a}=s;
  const rect=(x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const text=(x,y,label,size=20,f=white)=>{c.fillStyle=f;c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(String(label),x,y)};
  function poly(points,col){c.beginPath();for(const p of points)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill()}
  function line(x,y,u,v,col,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  const glow=(x,y,r,f)=>{circle(x+2,y+4,r,'#0004');circle(x,y,r,f);circle(x-r*.32,y-r*.36,r*.23,'#fff9')};
  let bg=c.createLinearGradient(0,0,800,450);bg.addColorStop(0,'#1c3550');bg.addColorStop(1,'#0e152a');rect(0,0,800,450,bg);
  if(s.grid){
   const w=id==='morpion'?3:7,size=400*w/s.grid.length;
   s.grid.forEach((v,i)=>{const x=400+((i%w)-w/2+.5)*size,y=25+(Math.floor(i/w)+.5)*size;circle(x,y,size*.45,v?color(v-1):'#ffffff22');if(v&&w===3)text(x,y,v===1?'×':'○',65,navy)});return
  }
  if(['echecs','dames','flotte'].includes(id)){
   const sea=id==='flotte',board=s.chess?.board||s.board;
   for(let i=0;i<64;i++){
    const x=225+i%8*50,y=50+(i>>3)*50,v=board?.[i];
    rect(x-24,y-24,48,48,i===s.sel?'#ffcd57':sea?'#236590':(i+(i>>3))%2?'#497194':'#bdd4dc',4);
    if(sea){
     if(i in s.shots[me])text(x,y,s.shots[me][i]?'✹':'•',32,s.shots[me][i]?color(1):white);
     const u=38+i%8*18,w=178+(i>>3)*18;
     rect(u,w,16,16,i in s.shots[1-me]?color(1):s.fleets[me][i]?color(3):'#355069',3)
    }else if(v&&s.chess)text(x,y,'♚♛♜♝♞♟'['kqrbnp'.indexOf(v[1])],40,v[0]==='w'?'white':navy);
    else if(v){glow(x,y,18,v>0?color(0):color(1));if(Math.abs(v)===2)text(x,y,'♛',24,navy)}
   }
   if(sea)text(109,149,'Ma flotte');else if(s.clock)s.clock.forEach((v,i)=>text(100+i*600,225,Math.floor(v/60)+':'+String(v%60).padStart(2,'0'),35));
   else for(let i=0;i<2;i++){glow(100+i*600,190,25,color(i));text(100+i*600,242,a[i].score+' prises')}
   return
  }
  if(id==='croquis'){
   rect(5,5,790,355,'#f9f1df',14);
   for(const [x,y] of s.strokes)circle(x,y,5,navy);
   if(me===s.turn&&s.secret!=null){rect(690,6,104,42,navy,8);text(742,27,'Effacer');text(400,405,'Dessine '+s.choices[s.secret],28)}
   else s.choices.forEach((w,i)=>{rect(i*134+2,374,125,67,s.guessed.includes(me)?'#888':color(i),10);text(i*134+64,407,w,19,navy)});
   return
  }
  if(id==='memory'){s.cards.forEach((v,i)=>{
   let x=i%6*134,y=(i/6|0)*112.5,open=s.flips.includes(i)||i in s.done;
   rect(x+5,y+5,120,101,open?color(s.done[i]??s.turn):'#445d89',14);text(x+65,y+55,open?'☀☂♞✈⚑♠♥✚✿☾♣♦'[v]:'?',43,open?navy:white)
  });return}
  if(id==='2048'){
   a[me].board.forEach((v,i)=>{const x=222+i%4*90,y=7+(i>>2)*90;rect(x,y,84,84,v?color(Math.log2(v)):'#ffffff20',10);if(v)text(x+42,y+42,v,26,navy)});
   ['←','↑','→','↓'].forEach((l,i)=>{rect(i*200+5,378,190,65,'#304d72',10);text(i*200+100,410,l,34)});return
  }
  if(id==='billard'){
   rect(0,0,800,450,'#8e5539',18);rect(14,14,772,422,'#116a56',12);
   ArcadeClub.holes.forEach(p=>circle(p.x,p.y,21,'#051719'));
   for(const b of s.balls)if(!b.out){
    glow(b.x,b.y,11,!b.num?white:b.num===8?'#0c101c':color(+(b.num>8)));if(b.num)text(b.x,b.y,b.num,12,b.num===8?white:navy)
   }return
  }
  if(perspective(id)){
   const golf=id==='mini-golf';
   function box(x,y,w,d,h,top){
    const corners=z=>[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([u,v])=>project(u,v,z));
    const b=corners(0),t=corners(h);
    for(const i of [0,1,3,2]){const j=(i+1)%4;poly([b[i],b[j],t[j],t[i]],i===2?'#305b69':'#233854')}
    poly(t,top)
   }
   box(0,0,800,450,0,golf?'#299060':'#516581');
   for(let i=0;i<8;i+=2)box(i*100,0,100,450,0,'#ffffff0d');
   if(golf){const [x,y]=project(s.cup.x,s.cup.y);circle(x,y,10,navy);line(x,y,x,y-54,white);poly([[x,y-54],[x+30,y-44],[x,y-34]],color(1))}
   const objects=s.walls.map(w=>({y:w[1]+w[3],paint:()=>box(...w,golf?23:104,golf?'#f9dda4':'#8fa6c3')}));
   a.forEach((p,i)=>{
    if(!p.hp||golf&&s.turn!==i)return;
    if(!golf&&!me&&i&&s.walls.some(([x,y,w,h])=>Array.from({length:48},(_,k)=>k/48).some(t=>{
     const u=p.x*t+a[0].x*(1-t),v=p.y*t+a[0].y*(1-t);return u>x&&u<x+w&&v>y&&v<y+h
    })))return;
    objects.push({y:p.y,paint:()=>{let [x,y]=project(p.x,p.y);if(!golf)box(p.x-13,p.y-13,26,26,42,color(i));glow(x,y-(golf?6:42),golf?9:13,golf?white:color(i));if(!golf)text(x,y-68,i===me?'TOI':i+1,16)}})
   });objects.sort((a,b)=>a.y-b.y).forEach(o=>o.paint());return
  }
  if(id==='obstacles'||id==='jeu-de-voiture'){
   const cam=a[me].x-130;
   for(let i=0;i<5;i++){rect(0,i*90+1,800,88,i%2?'#2d4669':'#243654');for(let x=0;x<900;x+=80)rect(x-cam%80,i*90,37,3,'#fff6')}
   for(const o of s.items){const x=o.x-cam,y=o.y*90+45;rect(x-15,y-34,30,68,o.boost?color(3):color(1),5);text(x,y,o.boost?'»':'×',27,navy)}
   rect(3900-cam,0,9,450,white);
   a.forEach((p,i)=>{glow(p.x-cam,p.y*90+45,20,color(i));text(p.x-cam,p.y*90+45,i===me?'★':i+1,19,navy)});return
  }
  if(id==='gere-ton-village'){
   a[me].farm.forEach((v,i)=>{const x=i%4*200,y=(i>>2)*125;rect(x+5,y+5,190,115,v?'#4b825a':'#82533e',12);text(x+100,y+62,!v?'Planter':s.t>=v?'Récolter':Math.ceil((v-s.t)/30)+' s')});
   text(400,410,'Graines '+a[me].stock+'   ·   Toucher pour en offrir une au joueur suivant');return
  }
  if(id==='clash-royal'){
   for(let y of [125,325]){rect(50,y-35,700,70,'#ddd2');rect(383,y-35,34,70,'#f7d889')}
   s.hp.forEach((v,i)=>{rect(12+i*725,70,50,310,color(i),8);text(37+i*725,225,v,21,navy)});
   for(const b of s.army)glow(b.x,b.y,16,color(b.side));return
  }
  if(id==='tower-defence'){
   for(let i=0;i<800;i+=6)circle(i,225+110*Math.sin(i/104),23,'#907357');
   for(const p of s.towers){circle(p.x,p.y,108,'#fff1');glow(p.x,p.y,18,color(p.i))}
   for(const b of s.army)glow(b.x,b.y,12,color(1));text(400,27,'Base · '+s.hp);return
  }
  if(id==='fish'){for(const q of s.items){poly([[q.x,q.y],[q.x-38,q.y+15],[q.x-38,q.y-15]],color(q.v));glow(q.x,q.y,22,color(q.v));text(q.x,q.y,q.v,18,navy)}return}
  if(s.ball){
   if(id==='mini-foot'){rect(0,0,800,450,'#167658');circle(400,225,78,'#fff7');circle(400,225,75,'#167658');for(let i=0;i<2;i++)rect(i*786,139,14,172,color(1-i))}
   rect(398,0,4,450,'#ffffff63');glow(s.ball.x,s.ball.y,12,white)
  }
  for(const w of s.walls)rect(...w,'#596e8c',6);
  for(const p of s.items)glow(p.x,p.y,id==='survit-au-zombit'?13:5,id==='survit-au-zombit'?'#9ae364':'#ffc95c');
  for(const p of s.balls)circle(p.x,p.y,5,white);
  a.forEach((p,i)=>{
   if(!p.hp)return;
   if(id==='ping-pong')return rect(p.x-8,p.y-55,16,110,color(i),8);
   for(const q of p.trail||[])circle(q.x,q.y,10,color(i));
   if(['blindes','diepio'].includes(id)){rect(p.x-20,p.y-17,40,34,'#0d1328',6);line(p.x,p.y,p.x+29*Math.cos(p.dir),p.y+29*Math.sin(p.dir),color(i),9)}
   glow(p.x,p.y,id==='agario'?16+Math.min(25,p.score*.7):16,color(id==='mini-foot'?i%2:i));text(p.x,p.y,i+1,16,navy);
   if(i===me)text(p.x,p.y-32,'TOI',14)
  })
 }
 return {draw,point}
})();
