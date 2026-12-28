aventure("brise",{level:0,taken:[],checkpoint:0},{ArrowLeft:"←",ArrowRight:"→",Space:"Saut"},({s,c,rect,dot,text,sky,keys,msg,save,end})=>{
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
 press(k){if(k==="Space"&&air<2){vy=-11;air++;s.stats[1]++}},
 tick(t){
  const dir=+!!keys.ArrowRight-!!keys.ArrowLeft;
  x=Math.max(10,Math.min(blocks[11].x+155,x+dir*4.3));cam=Math.max(0,x-230);
  const old=y;vy=Math.min(13,vy+(keys.Space&&vy>0?.27:.49));y+=vy;
  blocks.forEach((b,i)=>{
   if(x<b.x-8||x>b.x+b.w+8)return;
   if(old<=b.y&&y>=b.y){y=b.y;vy=0;air=0;if(i===6&&!s.checkpoint){s.checkpoint=i;save()}}
   if(i%2&&i<11&&!s.taken.includes(i)&&Math.abs(b.x+58-x)<28&&Math.abs(y-b.y+38)<50){s.taken.push(i);s.stats[0]++;save()}
   if(i&&i%3===2&&i<11&&!eteintes.has(i)&&Math.abs(x-enemy(i,t))<22&&y>b.y-24&&y<=b.y){
    if(old<=b.y-24&&vy>0)eteintes.add(i);else if(vy>=0)reset()
   }
  });
  if(y>490)reset();
  if(x>blocks[11].x+65&&s.taken.length>=quota()&&y===blocks[11].y){
   s.stats[2]++;s.level++;s.taken=[];s.checkpoint=0;
   const done=s.level===6;if(done)s.level=0;island();save();if(done)end("Les six phares brillent à nouveau. Les navires peuvent rentrer au port.")
  }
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
   rect(a,h,b.w,10,"#6cd7b6");rect(a,h,b.w,4,"#cbffcc");
   for(let j=0;j<7;j++)rect(a+9+j*14,h+10,5,4+j%3*4,"#32a991");
   if(i%2&&i<11&&!s.taken.includes(i)){c.save();c.translate(a+58,h-54+6*Math.sin(t/18));c.rotate(.785);rect(-10,-10,20,20,"#ffbd42");rect(-7,-7,11,11,"#fff7ab");c.restore()}
   if(i&&i%3===2&&i<11&&!eteintes.has(i)){let u=enemy(i,t);dot(u,h-13,14,"#fe3655");dot(u,h-11,7,"#ffb73e")}
   if(i===6||i===11){rect(a+87,h-108,9,108,"#152041");if(i===11){rect(a+68,h-90,47,90,"#f1dfd5");rect(a+62,h-112,58,27,"#233358");dot(a+91,h-100,11,s.taken.length>=quota()?"#fd6":"#888")}else rect(a+96,h-108,39,22,"#8effdc")}
  });
  rect(x-12,y-27,24,24,"#193158");rect(x-9,y-42,24,19,"#142046");rect(x-14,y-45,31,9,MathV7.color("#7af6e0"));rect(x-11,y-50,9,9,"#7af6e0");rect(x+5,y-50,9,9,"#7af6e0");
  rect(x+2,y-35,4,6,"white");rect(x+10,y-35,4,6,"white");rect(x-16,y-26,32,7,"#ff8b38");rect(x-36,y-25+3*Math.sin(t*.2),24,6,"#ff8b38");c.restore()
 }};
});
