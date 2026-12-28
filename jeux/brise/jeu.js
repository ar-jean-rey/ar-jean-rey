aventure("brise",{level:0,taken:[],checkpoint:0},{ArrowLeft:"←",ArrowRight:"→",Space:"Saut",KeyF:"Rafale"},({s,c,rect,dot,text,sky,keys,msg,save,end})=>{
 let gust=0,shield=0,clock=0,flash=0;
 s.coins??=0;s.loot??=[];s.boss??=4;s.secrets??=0;
 const lift=(i,t)=>({x:blocks[i].x+108+32*Math.sin(t*.023+i),y:blocks[i].y-116});
 let x,y,vy,air,blocks,cam;const eteintes=new Set();
 function reset(){const b=blocks[s.checkpoint];x=b.x+20;y=b.y;vy=0;air=0;cam=Math.max(0,x-220)}
 function island(){
  eteintes.clear();
  blocks=Array.from({length:12},(_,i)=>({x:i*(164+s.level*4),y:300+Math.round(56*Math.sin(i*1.3+s.level)),w:i===11?176:129-i%3*8}));
  reset()
 }
 island();
 const quetes=["La crique","Le verger","Les brumes","Le récif","Le couchant","La nuit polaire"];
 const quota=()=>[3,3,4,4,5,5][s.level];
 const enemy=(i,t)=>blocks[i].x+55+37*Math.sin(t*.042+i);
 return {defis:()=>[s.stats[0]>0,s.stats[2]>0,s.stats[2]>=3,s.won>0],
 press(k){
  if(k==="KeyF"&&!gust){
   gust=38;
   for(const i of [2,5,8])if(Math.hypot(enemy(i,clock)-x,blocks[i].y-y)<145)eteintes.add(i);
   if(s.level===5&&s.boss&&Math.hypot(blocks[11].x+100-x,blocks[11].y-54-y)<182){s.boss--;flash=12;save()}
  }
  if(k==="Space"&&air<2){vy=-11;air++;s.stats[1]++}},
 tick(t){
  clock=t;if(gust)gust--;if(shield)shield--;if(flash)flash--;
  const dir=+!!keys.ArrowRight-!!keys.ArrowLeft;
  x=Math.max(10,Math.min(blocks[11].x+155,x+dir*4.3));cam=Math.max(0,x-230);
  const old=y;vy=Math.min(13,vy+(keys.Space&&vy>0?.27:.49));y+=vy;
  for(const i of [2,6,9]){
   const u=lift(i,t);
   if(x>u.x-6&&x<u.x+91&&old<=u.y&&y>=u.y){
    y=u.y;air=0;vy=0;x+=u.x-lift(i,t-1).x;
    if(!s.loot.includes(-i)){s.loot.push(-i);shield=600;s.secrets++;save()}
   }
  }
  blocks.forEach((b,i)=>{
   if(i>0&&i<11&&!s.loot.includes(i)&&Math.hypot(b.x+34-x,b.y-14-y)<37){
    s.loot.push(i);s.coins++;if(s.coins%5===0)shield=480;save()
   }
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
   const done=s.level===6;if(done)s.level=0;island();save();if(done)end("Les six phares brillent à nouveau. Les navires peuvent rentrer au port.")
  }
  if(s.level===5&&s.boss&&x>blocks[10].x)return msg("Le roi des vents · Approche et lance des rafales (F) · "+s.boss+" / 4");
  msg(quetes[s.level]+" · Île "+(s.level+1)+"/6 · "+(s.taken.length>=quota()?"Rejoins le phare":"Éclats "+s.taken.length+"/"+quota())+" · Saute sur les braises")
 },
 draw(t){
  sky(["#34589f","#354677","#784e91","#256279","#533d87","#212450"][s.level],"#ffcea8");
  dot(623,102,64,"#fff3c8");dot(623,102,82,"#fff2bc22");
  for(let i=0;i<14;i++){const u=(i*127-cam*.25+1800)%950-75;dot(u,395,102+68*Math.sin(i*34),"#43367159");const v=134+40*Math.sin(i);rect(u,v,106,14,"#ffffff44");rect(u+20,v-12,65,12,"#ffffff44");rect(u+38,v-22,27,10,"#ffffff44")}
  for(let i=0;i<8;i++){
   const X=(i*163+t*.29-cam*.14+1200)%950-50,Y=75+38*Math.sin(i*18);
   rect(X,Y,7,3,"#1b173999");rect(X+7,Y+3,5,3,"#1b173999");rect(X+12,Y,7,3,"#1b173999")
  }
  c.save();c.translate(-cam,0);
  blocks.forEach((b,i)=>{
   const a=b.x,h=b.y;
   rect(a,h,b.w,36,"#443050");rect(a+18,h+36,b.w-37,21,"#312949");rect(a+32,h+57,34,17,"#523357");
   rect(a,h,b.w,10,["#6cd7b6","#c0ed63","#e499fd","#61e4f6","#ff9642","#d7eeff"][s.level]);rect(a,h,b.w,4,"#cbffcc");
   for(let j=0;j<7;j++)rect(a+9+j*14,h+10,5,4+j%3*4,"#32a991");
   if(i&&i<11&&!s.loot.includes(i)){dot(a+34,h-24,9,"#ec791d");dot(a+34,h-26,8,"#ffe760");rect(a+32,h-31,3,8,"white")}
   if([2,6,9].includes(i)){
    const u=lift(i,t);rect(u.x,u.y,85,11,"#30537f");rect(u.x,u.y,85,4,"#9dfff3");
    if(!s.loot.includes(-i)){dot(u.x+42,u.y-25,17,"#9ffffd55");text(u.x+32,u.y-18,"✦","#fff",23)}
   }
   if(i%2&&i<11&&!s.taken.includes(i)){c.save();c.translate(a+58,h-54+6*Math.sin(t/18));c.rotate(.785);rect(-10,-10,20,20,"#ffbd42");rect(-7,-7,11,11,"#fff7ab");c.restore()}
   if(i&&i%3===2&&i<11&&!eteintes.has(i)){let u=enemy(i,t);dot(u,h-13,14,"#fe3655");dot(u,h-11,7,"#ffb73e")}
   if(i===6||i===11){rect(a+87,h-108,9,108,"#152041");if(i===11){rect(a+68,h-90,47,90,"#f1dfd5");rect(a+62,h-112,58,27,"#233358");dot(a+91,h-100,11,s.taken.length>=quota()?"#fd6":"#888")}else rect(a+96,h-108,39,22,"#8effdc")}
  });
  if(s.level===5&&s.boss){
   const X=blocks[11].x+97,Y=blocks[11].y-64+12*Math.sin(t*.07);
   for(const d of [-1,1])for(let i=0;i<4;i++)dot(X+d*(25+i*10),Y-i*5+10*Math.sin(t*.12),14-i*2,"#995fc9");
   dot(X,Y,34,flash?"white":"#491963");for(const d of [-1,1])dot(X+d*12,Y,5,"#ffd740");
   text(X-15,Y-26,"♛","#ffca4c",34);rect(X-38,Y-65,19*s.boss,6,"#ff6e84");
  }
  if(shield)dot(x,y-25,37,"#76ffeca0");
  if(gust>18){c.beginPath();c.arc(x,y-18,(39-gust)*8,0,Math.PI*2);c.strokeStyle="#fff";c.lineWidth=4;c.stroke()}
  const step=air?10:keys.ArrowLeft||keys.ArrowRight?8*Math.cos(t*.32):7;for(let d of [-1,1])rect(x-5+d*step,y-7,10,8,"#ffb252");
  rect(x-12,y-27,24,24,"#193158");rect(x-9,y-42,24,19,"#142046");rect(x-14,y-45,31,9,MathV7.color("#7af6e0"));rect(x-11,y-50,9,9,"#7af6e0");rect(x+5,y-50,9,9,"#7af6e0");
  rect(x+2,y-35,4,6,"white");rect(x+10,y-35,4,6,"white");rect(x-16,y-26,32,7,"#ff8b38");rect(x-36,y-25+3*Math.sin(t*.2),24,6,"#ff8b38");c.restore();
  rect(15,14,330,42,"#141d40dc");text(30,42,"● "+s.coins+"    ✦ "+s.secrets+"    "+(shield?"Bouclier "+Math.ceil(shield/60)+" s":gust?"Recharge…":"Rafale prête"),"#fff1b1",20)
 }};
});
