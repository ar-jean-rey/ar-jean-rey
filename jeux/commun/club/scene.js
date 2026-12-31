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
  palette[0]=(typeof document!=='undefined'&&typeof MathV7!=='undefined'&&MathV7.color?.('#69d6fc'))||'#69d6fc';
  if(typeof Disciplines!=='undefined'&&Disciplines.ids.includes(s.id))return Disciplines.dessin(c,s,me);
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
  if(id==='mini-foot'){
   rect(0,0,800,450,'#082e34');
   const sol=[['#158265','#17785f'],['#33739b','#387da4'],['#ad6245','#b86c4d'],['#46466e','#50507d']][s.stade||0];
   for(let i=0;i<12;i++)rect(10+i*65,10,65,430,sol[i%2]);
   if(s.stade===2)for(let i=0;i<100;i++)rect((i*311)%780+10,(i*71)%430+10,3,2,'#ffffff25');
   if(s.stade===3)for(let i=0;i<8;i++)rect(50+100*i,3,35,3,'#fde1a5');
   const chalk='#c7f7dcaa';
   c.strokeStyle=chalk;c.lineWidth=2;
   c.strokeRect(10,10,780,430);
   line(400,10,400,440,chalk,2);
   c.beginPath();c.arc(400,225,65,0,2*Math.PI);c.stroke();
   circle(400,225,4,white);
   for(const side of [0,1]){
    c.strokeStyle=chalk;c.strokeRect(side?660:10,82,130,286);c.strokeRect(side?734:10,147,56,156);
    circle(side?694:106,225,3,white);
    rect(side?790:0,156,10,138,side?'#70dcff':'#ff8777');
    for(let i=0;i<=12;i++)rect(side?790:0,156+i*11.5,10,2,white);
    for(const y of [156,294])circle(side?790:10,y,6,white)
   }
   rect(337,13,126,37,'#082637',9);
   text(370,32,a[0].score,24,color(0));text(400,32,'–',20);text(430,32,a[1].score,24,color(1));
   s.team.forEach((p,i)=>{
    const side=+(i>=7),blue=!side;
    if(i===s.receiver)circle(p.x,p.y,29+Math.sin(s.t/5)*2,'#ffcf52');
    circle(p.x+2,p.y+5,22,'#08243280');
    circle(p.x,p.y,22,side===s.turn%2&&!s.rolling?white:'#12323c');
    circle(p.x,p.y,19,blue?'#1567ce':'#c13342');
    circle(p.x,p.y,16,blue?palette[0]:'#ff6360');
    text(p.x,p.y,i%7+1,19)
   });
   const {x,y}=s.ball;
   circle(x+1,y+3,12,'#001c2888');circle(x,y,12,white);
   const patch=(u,v,r)=>poly(Array.from({length:5},(_,k)=>[u+r*Math.cos(k*1.257),v+r*Math.sin(k*1.257)]),navy);
   patch(x,y,4.7);
   for(let i=0;i<5;i++)patch(x+9*Math.cos(i*1.257),y+9*Math.sin(i*1.257),2.7);
   return
  }
  if(id==='flotte'){
   const setup=!s.ready.every(Boolean),own=s.fleets[me],hits=s.shots[1-me];
   function grid(x,y,size,ships,shots){
    for(let k=0;k<64;k++){
     const u=x+k%8*size,v=y+(k>>3)*size;
     rect(u+1,v+1,size-2,size-2,(k+(k>>3))%2?'#166185':'#135778',4);
     line(u+size*.2,v+size*.68,u+size*.38,v+size*.65,'#72d8ff44',1.4)
    }
    for(const n of [4,3,2]){
     const k=ships.indexOf(n);if(k<0)continue;
     c.save();c.translate(x+(k%8+.5)*size,y+((k>>3)+.5)*size);
     if(ships[k+1]!==n)c.rotate(Math.PI/2);
     c.scale(size,size);
     const hull=setup&&s.selected[me]===n?'#ffcd58':'#c2d7e5';
     poly([[-.39,-.27],[n-.99,-.33],[n-.54,0],[n-.99,.33],[-.39,.27]],'#102c44');
     poly([[-.37,-.29],[n-1,-.34],[n-.55,-.05],[n-1,.24],[-.37,.19]],hull);
     rect(-.24,-.2,n-1.04,.32,'#597589',.06);
     rect(.28,-.24,.44,.4,'#c7dee5',.045);rect(.38,-.16,.22,.24,'#1b384a',.03);
     for(const pos of [0,n-1]){circle(pos,-.05,.14,'#adc7d0');line(pos,-.05,pos+(pos?.28:-.26),-.05,navy,.065)}
     if(n>=3)rect(1,-.16,.35,.22,'#e4794b',.05);
     c.restore()
    }
    for(const k of Object.keys(shots)){
     const u=x+(k%8+.5)*size,v=y+((k>>3)+.5)*size;
     circle(u,v,size*(shots[k]?.26:.1),shots[k]?'#ff664b':white);
     if(shots[k]){
      const n=shots[k],coule=Object.values(shots).filter(v=>v===n).length===n;
      text(u,v,coule?'✹':'×',size*.49,coule?'#2a1923':white)
     }
    }
   }
   if(setup){
    grid(200,25,50,own,{});
    text(100,190,'Ta flotte',25);text(100,228,'3 navires',19,color(0));
    text(700,190,s.ready[me]?'Prêt':'Sélection',20);
    text(700,227,s.ready[me]?'En attente':s.selected[me]+' cases',21,color(2))
   }else{
    grid(200,25,50,s.radar129?s.fleets[1-me]:[],s.shots[me]);grid(28,163,19,own,hits);
    const tir=s.impact;
    if(tir&&s.t-tir.t<15){
     const q=tir.i===me?50:19,x=(tir.i===me?200:28)+(tir.k%8+.5)*q,y=(tir.i===me?25:163)+((tir.k>>3)+.5)*q;
     const a=Math.min(1,(s.t-tir.t)/11);
     const u=x+(1-a)*(695-x),v=y+(1-a)*(36-y)-80*Math.sin(a*Math.PI);
     line(u+15,v-13,u,v,'#ffb34e',5);circle(u,v,6,white)
    }
    text(103,135,'Ta flotte',21);text(700,194,'Impacts');text(700,232,a[me].score+' / 9',28,color(2));
    for(let k=0;k<8;k++){text(225+k*50,13,'ABCDEFGH'[k],14);text(188,50+k*50,k+1,14)}
   }
   return
  }
  if(['echecs','dames'].includes(id)){
   const board=s.chess?.board||s.board;
   for(let i=0;i<64;i++){
    const x=225+i%8*50,y=50+(i>>3)*50,v=board?.[i];
    rect(x-24,y-24,48,48,i===s.sel?'#ffcd57':(i+(i>>3))%2?'#497194':'#bdd4dc',4);
    if(v&&s.chess)text(x,y,'♚♛♜♝♞♟'['kqrbnp'.indexOf(v[1])],40,v[0]==='w'?'white':navy);
    else if(v){glow(x,y,18,v>0?color(0):color(1));if(Math.abs(v)===2)text(x,y,'♛',24,navy)}
   }
   if(s.clock)s.clock.forEach((v,i)=>text(100+i*600,225,Math.floor(v/60)+':'+String(v%60).padStart(2,'0'),35));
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
    const {x,y,num}=b,ink=['#ecc120','#1767d3','#e03234','#6930aa','#fb7f20','#168951','#9c2c48','#101421'][(num-1)%8];
    circle(x+1,y+3,11,'#02181888');
    circle(x,y,11,num?ink:white);
    if(num>8){
     c.save();c.beginPath();c.arc(x,y,11,0,Math.PI*2);c.clip();
     rect(x-12,y-11,24,5,white);rect(x-12,y+6,24,5,white);c.restore()
    }
    if(num){circle(x,y,5.9,white);text(x,y,num,num>9?8:10,navy)}
    circle(x-5,y-6,2.4,'#ffffffaa')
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
   if(golf){
    const map=ArcadeClub.courses[s.round-1];
    for(const [type,couleur] of [['sand','#f4c56a'],['ice','#abedff'],['jump','#ffe747']]){
     for(const [x,y,w,h] of map[type]||[]){
      box(x,y,w,h,0,couleur);
      for(let j=12;j<h-9;j+=17){
       if(type==='jump'){
        line(...project(x+14,y+j-7),...project(x+35,y+j),'#87501f',3);
        line(...project(x+14,y+j+7),...project(x+35,y+j),'#87501f',3)
       }else for(let i=8;i<w-14;i+=19)line(...project(x+i,y+j),...project(x+i+(type==='ice'?14:4),y+j-3),type==='ice'?'#ffffff':'#ab823e',2)
      }
     }
    }
    for(const [x,y,w,h] of map.water||[]){
     box(x,y,w,h,0,'#1ea7db');
     for(let v=y+12;v<y+h;v+=26){
      const offset=9+Math.sin(v+s.t*.09)*6;
      line(...project(x+offset,v),...project(x+offset+24,v), '#b1f5ff',2)
     }
    }
    for(const [x,y] of map.trees||[]){
     const [u,v]=project(x,y);circle(u,v,31,'#09432675');
     rect(u-4,v-19,8,19,'#794830');
     for(let i=0;i<3;i++){
      const d=23-i*4,l=v-9-i*13;
      poly([[u-d,l],[u,l-26],[u+d,l]],['#084538','#106147','#48b875'][i])
     }
    }
    for(const k of [0,2]){
     if(map.portal){
      const [x,y]=project(map.portal[k],map.portal[k+1]);
      circle(x,y,23,k?'#ffbb51':'#ba85ff');circle(x,y,18,'#321e54');
      for(let j=0;j<4;j++){const r=s.t/12+j*Math.PI/2;circle(x+14*Math.cos(r),y+14*Math.sin(r),3,white)}
     }
     if(map.tunnel){
      const [x,y]=project(map.tunnel[k],map.tunnel[k+1]);
      circle(x,y,24,'#c69c65');circle(x,y,19,'#0e1c27');
      text(x,y,'›',28,k?'#88edaf':white)
     }
    }
   }
   if(golf){const [x,y]=project(s.cup.x,s.cup.y);circle(x,y,10,navy);line(x,y,x,y-54,white);poly([[x,y-54],[x+30,y-44],[x,y-34]],color(1))}
   const objects=s.walls.map(w=>({y:w[1]+w[3],paint:()=>box(...w,golf?23:104,golf?'#f9dda4':'#8fa6c3')}));
   a.forEach((p,i)=>{
    if(!p.hp||golf&&(s.turn!==i||p.tunnel))return;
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
 function aim(c,id,b,dx,dy,power){
  const pos=(x,y)=>id==='mini-golf'?project(x,y):[x,y];
  const [x,y]=pos(b.x,b.y),[u,v]=pos(b.x+dx*205,b.y+dy*205);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
  // Repère compact sans trait de trajectoire.
  c.translate(36+28*power,0);
  c.beginPath();c.moveTo(12,0);c.lineTo(-8,-11);c.lineTo(-4,0);c.lineTo(-8,11);c.closePath();
  c.strokeStyle='#142637';c.lineWidth=4;c.lineJoin='round';c.stroke();
  c.fillStyle=power>.8?'#ffc157':'#f3ffff';c.fill();
  c.translate(-36-28*power,0);
  if(id==='billard'){const tip=-16-30*power;c.fillStyle='#e7ba77';c.fillRect(tip-160,-3,160,6);c.fillStyle='#64e3ff';c.fillRect(tip-4,-3,5,6)}
  c.restore()
 }
 return {draw,point,aim,project}
})();
