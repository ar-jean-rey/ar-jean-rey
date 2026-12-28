aventure("brise",{level:0,taken:[],checkpoint:0},{ArrowLeft:"←",ArrowRight:"→",Space:"Saut",KeyF:"Rafale",KeyP:"Pouvoir",KeyH:"Héros"},({s,c,rect,dot,text,sky,keys,msg,save,end})=>{
 s.world??=0;s.hero??=0;
 const worlds=["Archipel du levant","Forêt des horloges","Citadelles du givre"];
 const bosses=["Roi des vents","Grand hibou","Reine des neiges"];
 const heroes=["Pico","Lune","Kori"],powers=["Envol","Aimant","Bouclier"];
 let facing=1,power=0,recharge=0;
 let gust=0,shield=0,clock=0,flash=0;
 s.coins??=0;s.loot??=[];s.boss??=4;s.secrets??=0;
 const lift=(i,t)=>({x:blocks[i].x+108+32*Math.sin(t*.023+i),y:blocks[i].y-116});
 let x,y,vy,air,blocks,cam;const eteintes=new Set();
 // La marée reste active après une chute et jusqu’au prochain phare.
 const jets=[1,3,4,5,7,8,10];
 let wave=0,spray=[],notice="",timer=0;
 const tide=()=>s.loot.includes("maree");
 const bloom=()=>({u:blocks[1].x+96,v:blocks[1].y-44+6*Math.sin(clock/15)});
 function jet(i,t){
  const a=blocks[i],b=blocks[i+1],w=b.x-a.x-a.w-8;
  return {u:a.x+a.w+4+w/2,w,v:Math.min(a.y,b.y)-52-32*Math.sin(i+t*.039)};
 }
 function burst(u,v,color,label){
  notice=label;timer=115;
  for(let n=0;n<22;n++){
   const a=n*2.4,r=1+n%5;
   spray.push({u,v,dx:r*Math.cos(a),dy:r*Math.sin(a)-2,color,life:38})
  }
 }
 function updateTide(t,old){
  if(timer)timer--;
  if(wave)wave--;
  spray=spray.filter(p=>--p.life>0);
  for(const p of spray){p.u+=p.dx;p.v+=p.dy;p.dy+=.14}
  if(!tide()){
   const {u,v}=bloom();
   if(Math.hypot(u-x,v-y+27)>34)return;
   s.loot.push("maree");wave=55;
   burst(u,v,"#aaffff","Marée de nuit ! Saute sur les jets.");save()
  }
  for(const i of jets){
   const {u,v,w}=jet(i,t);
   if(Math.abs(x-u)>w/2)continue;
   const prev=jet(i,t-1).v;
   if(vy>=0&&old<=prev+.01&&(y>=v||old===prev)){y=v;air=vy=0}
   const key="perle"+i;
   if(!s.loot.includes(key)&&Math.hypot(x-u,y-26-v+56)<33){
    s.loot.push(key);s.coins+=3;
    const count=jets.filter(j=>s.loot.includes("perle"+j)).length;
    if(count===jets.length){shield=900;s.secrets++}
    burst(u,v-56,"#ff98f6",count===jets.length?"7 perles ! Secret et bouclier":"+3 pièces   ·   Perles "+count+"/7");save()
   }
  }
 }
 function horizon(t){
  if(tide()){
   c.save();c.globalAlpha=1-wave/55;
   sky("#13133e","#835bc9");
   for(let j=0;j<90;j++){
    const u=(j*107+1600-cam*.12)%840,v=26+(j*j*43)%289;
    dot(u,v,1.4+Math.sin(j+t*.07),"#fff5cd")
   }
   dot(623,102,45,"#fff9d6");dot(639,90,40,"#303267");
   c.restore()
  }else{
   dot(623,102,64,"#fff3c8");dot(623,102,82,"#fff2bc22")
  }
  for(let i=0;i<10;i++){
   const u=(i*167-cam*.19+t*.12+1950)%1170-170,v=95+57*Math.sin(i*17);
   c.save();c.globalAlpha=tide()?.13:.42;
   for(let j=0;j<5;j++)dot(u+j*22,v-8*Math.sin(j*.8),18+12*Math.sin(j*.8),"white");
   c.restore()
  }
  for(let k=0;k<2;k++)for(let i=0;i<10;i++){
   const u=(i*151-cam*(.21+k*.1)+3020)%1510-160,v=320+75*k+54*Math.cos(i*13+k);
   const color=tide()?["#4e4b98","#343574"][k]:[["#86cce1","#56acb9"],["#51958a","#27686b"],["#88afe4","#646eb5"]][s.world][k];
   dot(u,v,112,color);rect(u-112,v,224,200,color);
   for(let j=0;j<4;j++)dot(u-55+j*16,v-64-j*8,6,"#ffffff33")
  }
 }
 function drawTide(t){
  if(!tide()){
   const {u,v}=bloom();
   dot(u,v,34,"#c0faff52");dot(u,v,24,"#142455");
   for(let j=0;j<7;j++){
    const a=j*2*Math.PI/7+t*.03;
    dot(u+13*Math.cos(a),v+13*Math.sin(a),7,"#76ffef")
   }
   dot(u,v,10,"#6635b7");dot(u,v,5,"white");
   text(u-38,v-36,"Touche-moi","#fff",14);
   return
  }
  for(const i of jets){
   const {u,v,w}=jet(i,t);
   if(u<cam-70||u>cam+870)continue;
   rect(u-w/2,v,w,450-v,"#2abfeeab");
   for(let j=0;j<9;j++){
    const a=u-w/2+w*j/8;
    rect(a,v+((t*3+j*73)%170),2,48,"#caffff99");
    dot(a,v+3*Math.sin(j+t*.14),6,"#afffff");
    dot(a+6*Math.cos(t*.06+j),v-((t+j*7)%29),2,"white")
   }
   if(!s.loot.includes("perle"+i)){
    dot(u,v-56,18,"#ff78ea42");dot(u,v-56,10,"#fe77ef");dot(u-3,v-60,4,"white")
   }
  }
 }
 function reset(){const b=blocks[s.checkpoint];x=b.x+20;y=b.y;vy=0;air=0;cam=Math.max(0,x-220)}
 function island(){
  spray=[];wave=timer=0;eteintes.clear();power=recharge=gust=0;
  blocks=Array.from({length:12},(_,i)=>({x:i*(164+s.level*4+s.world*3)+Math.round(s.world*10*Math.sin(i)),y:300+Math.round((56+6*s.world)*Math.sin(i*(1.3+s.world*.29)+s.level)),w:i===11?176:129-i%3*8}));
  reset()
 }
 island();
 const quetes=["La crique","Le verger","Les brumes","Le récif","Le couchant","La nuit polaire"];
 const quota=()=>[3,3,4,4,5,5][s.level];
 const enemy=(i,t)=>blocks[i].x+55+37*Math.sin(t*.042+i);
 return {defis:()=>[s.stats[0]>0,s.stats[2]>0,s.stats[2]>=3,s.stats[2]>=6||s.won>0],
 press(k){
  if(k==="KeyH"){s.hero=(s.hero+1)%3;save();return}
  if(k==="KeyP"&&!recharge){
   power=s.hero===1?360:0;recharge=600;
   if(s.hero===0){vy=-13;air=1}
   if(s.hero===2)shield=300
  }
  if(k==="KeyF"&&!gust){
   gust=38;
   for(const i of [2,5,8])if(Math.hypot(enemy(i,clock)-x,blocks[i].y-y)<145)eteintes.add(i);
   if(s.level===5&&s.boss&&Math.hypot(blocks[11].x+100-x,blocks[11].y-54-y)<182){s.boss--;flash=12;save()}
  }
  if(k==="Space"&&air<2){vy=-11;air++;s.stats[1]++}},
 tick(t){
  if(power)power--;if(recharge)recharge--;clock=t;if(gust)gust--;if(shield)shield--;if(flash)flash--;
  const dir=+!!keys.ArrowRight-!!keys.ArrowLeft;
  if(dir)facing=dir;
  x=Math.max(10,Math.min(blocks[11].x+155,x+dir*4.3));cam=Math.max(0,x-230);
  const old=y;vy=Math.min(13,vy+(keys.Space&&vy>0?.27:.49));y+=vy;
  updateTide(t,old);
  for(const i of [2,6,9]){
   const u=lift(i,t);
   if(x>u.x-6&&x<u.x+91&&old<=u.y&&y>=u.y){
    y=u.y;air=0;vy=0;x+=u.x-lift(i,t-1).x;
    if(!s.loot.includes(-i)){s.loot.push(-i);shield=600;s.secrets++;save()}
   }
  }
  blocks.forEach((b,i)=>{
   if(i>0&&i<11&&!s.loot.includes(i)&&Math.hypot(b.x+34-x,b.y-14-y)<(power?160:37)){
    s.loot.push(i);s.coins++;if(s.coins%5===0)shield=480;save()
   }
   if(power&&i%2&&i<11&&!s.taken.includes(i)&&Math.hypot(x-b.x-58,y-b.y+38)<145){s.taken.push(i);s.stats[0]++;save()}
   if(x<b.x-8||x>b.x+b.w+8)return;
   if(old<=b.y&&y>=b.y){y=b.y;vy=0;air=0;if(i===6&&!s.checkpoint){s.checkpoint=i;save()}}
   if(i%2&&i<11&&!s.taken.includes(i)&&Math.abs(b.x+58-x)<28&&Math.abs(y-b.y+38)<50){s.taken.push(i);s.stats[0]++;save()}
   if(i&&i%3===2&&i<11&&!eteintes.has(i)&&Math.abs(x-enemy(i,t))<22&&y>b.y-24&&y<=b.y){
    if(shield||old<=b.y-24&&vy>0)eteintes.add(i);else if(vy>=0)reset()
   }
  });
  if(s.level===5&&s.boss&&x>blocks[11].x-130&&t%110===0&&!shield){x=blocks[10].x+60;y=blocks[10].y;air=vy=0}
  if(y>490)reset();
  if((s.level!==5||!s.boss)&&x>blocks[11].x+65&&s.taken.length>=quota()&&y===blocks[11].y){
   s.stats[2]++;s.level++;s.taken=[];s.loot=[];shield=0;s.boss=4;s.checkpoint=0;
   if(s.level===6){s.level=0;s.world++}
   const done=s.world===3;if(done)s.world=0;island();save();if(done)end("Dix-huit phares illuminent les trois mondes. Tes compagnons sont de retour au port !")
  }
  if(s.level===5&&s.boss&&x>blocks[10].x)return msg(bosses[s.world]+" · Approche et lance des rafales (F) · "+s.boss+" / 4");
  msg(worlds[s.world]+" · Île "+(s.level+1)+"/6 · "+(s.taken.length>=quota()?"Rejoins le phare":"Éclats "+s.taken.length+"/"+quota())+" · "+heroes[s.hero])
 },
 draw(t){
  sky(s.world===1?"#142d42":s.world===2?"#272360":["#34589f","#354677","#784e91","#256279","#533d87","#212450"][s.level],["#ffcea8","#8ad5a7","#97dbff"][s.world]);
  horizon(t);
  for(let i=0;i<8;i++){
   const X=(i*163+t*.29-cam*.14+1200)%950-50,Y=75+38*Math.sin(i*18);
   rect(X,Y,7,3,"#1b173999");rect(X+7,Y+3,5,3,"#1b173999");rect(X+12,Y,7,3,"#1b173999")
  }
  // Plans défilants, du large jusqu’aux remparts.
  for(let i=0;i<13;i++){
   const X=(i*93-cam*.38+2400)%1180-130,Y=180+62*Math.sin(i*53);
   if(s.world===0){
    rect(X,375,96,80,"#356ba0");
    for(let j=0;j<5;j++)rect(X+13*Math.sin(t*.04+j),390+j*13,54,3,"#a4e7ef88");
    if(i%3===0){rect(X,310,5,64,"#433350");for(let j=0;j<12;j++)rect(X+6,310+j*5,4+j*4,5,"#fff1c8")}
   }else if(s.world===1){
    rect(X,Y,27,370,"#164055");for(let d of [-1,1]){dot(X+d*30,Y,61,"#245564");dot(X+d*27,Y-25,49,"#367764")}
    for(let j=0;j<3;j++){const h=Y+75+j*52;rect(X+13,h,2,43,"#1b303a");dot(X+13,h+43,7,"#ffdd72");dot(X+13,h+43,17,"#ffcf4426")}
   }else{
    rect(X,Y,75,350,"#494e94");rect(X,Y,12,350,"#6972ae");
    for(let j=0;j<10;j++)rect(X-8+j*4,Y-j*7,91-j*8,7,"#b5e7ff");
    for(let j=0;j<4;j++)rect(X+32,Y+23+j*50,12,25,"#ffe7a0");
   }
  }
  if(s.world)for(let i=0;i<65;i++)dot((i*71+t*.28)%800,(i*147+t*(s.world===2?1.1:.22))%450,1+i%3,s.world===2?"#ffffffba":"#fff796");
  if(tide())rect(0,0,800,450,"#14094438");
  c.save();c.translate(-cam,0);
  drawTide(t);
  blocks.forEach((b,i)=>{
   const a=b.x,h=b.y;
   rect(a,h,b.w,36,["#443050","#58364a","#394991"][s.world]);rect(a+18,h+36,b.w-37,21,"#312949");rect(a+32,h+57,34,17,"#523357");
   rect(a,h,b.w,10,s.world===2?"#98deff":s.world===1?"#90cd56":["#6cd7b6","#c0ed63","#e499fd","#61e4f6","#ff9642","#d7eeff"][s.level]);rect(a,h,b.w,4,"#cbffcc");
   for(let j=0;j<7;j++)rect(a+9+j*14,h+10,5,4+j%3*4,"#32a991");
   for(let j=0;j<9;j++){
    const u=a+7+j*(b.w-14)/8;
    dot(u,h+6,7,s.world===2?"#dcfaff":tide()?"#7af1ed":"#a8f677");
    dot(u,h+20+j%2*8,3,"#ffffff38");
    if(j%4===0){
     rect(u,h-10,2,12,"#59bd79");dot(u+1,h-10,4,j?"#ffe68b":"#ff8cb4");dot(u+1,h-10,2,"white")
    }
   }
   if(s.world===1&&i%2===0){for(let j=0;j<4;j++)rect(a+25+j*22,h+32,3,14+j*11,"#74bd71")}
   if(s.world===2)for(let j=0;j<6;j++)for(let q=0;q<5;q++)rect(a+5+j*18+q,h+25+q*6,10-2*q,6,"#85c4ff");
   if(i&&i<11&&!s.loot.includes(i)){dot(a+34,h-24,9,"#ec791d");dot(a+34,h-26,8,"#ffe760");rect(a+32,h-31,3,8,"white")}
   if([2,6,9].includes(i)){
    const u=lift(i,t);rect(u.x,u.y,85,11,"#30537f");rect(u.x,u.y,85,4,"#9dfff3");
    if(!s.loot.includes(-i)){dot(u.x+42,u.y-25,17,"#9ffffd55");text(u.x+32,u.y-18,"✦","#fff",23)}
   }
   if(i%2&&i<11&&!s.taken.includes(i)){c.save();c.translate(a+58,h-54+6*Math.sin(t/18));c.rotate(.785);rect(-10,-10,20,20,"#ffbd42");rect(-7,-7,11,11,"#fff7ab");c.restore()}
   if(i&&i%3===2&&i<11&&!eteintes.has(i)){let u=enemy(i,t);dot(u,h-13,14,"#fe3655");dot(u,h-11,7,"#ffb73e");
    for(const d of [-1,1]){dot(u+d*5,h-16,4,"white");dot(u+d*5,h-16,2,"#211838");dot(u+d*14,h-16+6*Math.sin(t*.3),5,"#ff9b73")}}
   if(i===6||i===11){rect(a+87,h-108,9,108,"#152041");if(i===11){rect(a+68,h-90,47,90,"#f1dfd5");rect(a+62,h-112,58,27,"#233358");dot(a+91,h-100,11,s.taken.length>=quota()?"#fd6":"#888")}else rect(a+96,h-108,39,22,"#8effdc")}
  });
  if(s.level===5&&s.boss){
   const X=blocks[11].x+97,Y=blocks[11].y-64+12*Math.sin(t*.07);
   for(const d of [-1,1])for(let i=0;i<4;i++)dot(X+d*(25+i*10),Y-i*5+10*Math.sin(t*.12),14-i*2,"#995fc9");
   dot(X,Y,34,flash?"white":["#491963","#9d4e34","#4a7fff"][s.world]);for(const d of [-1,1])dot(X+d*12,Y,5,"#ffd740");
   text(X-15,Y-26,"♛","#ffca4c",34);rect(X-38,Y-65,19*s.boss,6,"#ff6e84");
  }
  if(wave){const {u,v}=bloom();c.beginPath();c.arc(u,v,(56-wave)*17,0,Math.PI*2);c.strokeStyle="#afffff88";c.lineWidth=wave*.5;c.stroke()}
  for(const p of spray)dot(p.u,p.v,p.life/8,p.color);
  if(shield)dot(x,y-25,37,"#76ffeca0");
  if(gust>18){c.beginPath();c.arc(x,y-18,(39-gust)*8,0,Math.PI*2);c.strokeStyle="#fff";c.lineWidth=4;c.stroke()}
  const move=keys.ArrowLeft||keys.ArrowRight;
  const step=air?10:move?9*Math.cos(t*.32):7;
  const fur=[MathV7.color("#7af6e0"),"#ffcf80","#d5b9ff"][s.hero];
  const scarf=["#ff8b38","#e34673","#6bdfff"][s.hero];
  c.save();c.translate(x,y);c.scale(facing,1);
  for(let d of [-1,1]){rect(-5+d*step,-9,10,9,"#142046");rect(-5+d*step,-5,13,5,scarf)}
  c.translate(0,air?-2:Math.sin(t*(move?.36:.075))*2);
  dot(0,-18,14,"#192849");dot(1,-16,9,fur);
  for(let d of [-1,1]){
   const h=[12,22,8][s.hero];
   rect(d*10-4,-41-h,8,h+5,fur);rect(d*10-2,-38-h,4,h,"#fd9d96");
   dot(d*14,-18+d*step*.58,5,fur)
  }
  dot(0,-35,18,fur);dot(5,-34,13,"#152044");
  for(let d of [-1,1])rect(4+d*6,-38,4,t%188<5?2:8,"#fff");
  rect(-15,-25,30,6,scarf);
  for(let j=0;j<5;j++)rect(-17-j*6,-25+4*Math.sin(t*.21+j*.65),7,6,scarf);
  c.restore();c.restore();
  if(timer){rect(219,395,362,40,"#171438ed");text(240,422,notice,"#c1fffb",17)}
  rect(476,14,310,42,"#141d40dc");text(492,42,heroes[s.hero]+"   /   "+powers[s.hero]+(recharge?"   "+Math.ceil(recharge/60)+" s":"   ✓"),"#b2ffef",19);
  rect(18,65,215,5,"#29416b");rect(18,65,215*x/(blocks[11].x+155),5,"#ffda80");
  rect(15,14,330,42,"#141d40dc");text(30,42,"● "+s.coins+"    ✦ "+s.secrets+"    "+(shield?"Bouclier "+Math.ceil(shield/60)+" s":gust?"Recharge…":"Rafale prête"),"#fff1b1",20)
 }};
});
