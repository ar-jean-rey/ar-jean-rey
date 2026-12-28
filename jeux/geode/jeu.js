aventure("geode",{x:20,y:1,tool:0,stone:0,lights:[],bag:[0,0,0,0],cells:[]},{ArrowLeft:"←",ArrowUp:"↑",ArrowDown:"↓",ArrowRight:"→",Space:"Forge",KeyL:"Lampe"},({s,c,sky,dot,rect,text,msg,end,save,keys})=>{
 const colors=["#272138","#ff915c","#dceeff","#54ddff","#ffd058"],names=["Cuivre","Fer","Azur","Or"];
 const plans=["Pioche de fer","Foreuse","Lame solaire","Cœur de la montagne"];
 function generate(){
  s.cells=Array.from({length:40},(_,y)=>Array.from({length:44},(_,x)=>{
   if(y<2)return -1;
   let tier=Math.min(4,1+Math.floor((y-2)/9));
   return (x*7+y*13+s.won*5)%11<3?tier:Math.random()<.1?-1:0;
  }));
 }
 if(!s.cells.length)generate();
 let cooldown=0,alert="",timer=0;
 function tell(m){alert=m;timer=100}
 function move(k){
  if(k==="KeyL"){
   const here=s.lights.findIndex(([x,y])=>s.x===x&&s.y===y);
   if(here>=0){s.lights.splice(here,1);s.stone+=4;tell("Lampe récupérée")}
   else if(s.stone>=4){s.lights.push([s.x,s.y]);s.stone-=4;tell("Lampe installée")}
   else tell("Il faut 4 pierres pour une lampe");
   save();return
  }
  if(k==="Space"){
   if(s.bag[s.tool]<6)return tell("Forge · Il faut 6 "+names[s.tool].toLowerCase());
   s.bag[s.tool]-=6;tell("Fabrication terminée · "+plans[s.tool]);s.tool++;
   if(s.tool===4){s.tool=0;s.x=20;s.y=1;s.stone=0;s.lights=[];s.bag.fill(0);s.cells=[];end("Le cœur est forgé. Une nouvelle montagne t’attend.");generate()}
   save();return
  }
  const x=s.x+(k==="ArrowRight")-(k==="ArrowLeft"),y=s.y+(k==="ArrowDown")-(k==="ArrowUp");
  if(y<1||y>=40||x<0||x>=44)return;
  if(y>=11+9*s.tool&&s.tool<3)return tell("Roche dure · Forge la prochaine pioche");
  const ore=s.cells[y][x];
  if(ore>=0){s.stats[0]++;if(!ore)s.stone++;if(ore){s.bag[ore-1]++;s.stats[1]++}s.cells[y][x]=-1}
  s.x=x;s.y=y;s.stats[2]=Math.max(s.stats[2],y-1);cooldown=ore<0?5:12-s.tool*2
 }
 return {defis:()=>[s.stats[1]>0,s.tool>0||s.won>0,s.stats[2]>=19,s.won>0],
 press(k){move(k)},
 tick(){if(--cooldown<=0){const k=Object.keys(keys).find(k=>keys[k]&&k.startsWith("Arrow"));if(k)move(k)}
  msg(timer-->0?alert:plans[s.tool]+" · "+names[s.tool]+" "+s.bag[s.tool]+"/6 · Profondeur "+(s.y-1)+" m")
 },
 draw(t){
  sky("#111225","#271933");
  const ox=400-32*s.x,oy=225-32*s.y;
  for(let y=0;y<40;y++)for(let x=0;x<44;x++){
   const X=ox+x*32-16,Y=oy+y*32-16,v=s.cells[y][x];if(X< -32||X>800||Y< -32||Y>450||v<0)continue;
   rect(X,Y,31,31,["#805543","#62516a","#33496e","#773e58"][Math.min(3,Math.floor((y-2)/9))]);
   rect(X,Y,31,4,"#ffffff24");rect(X+4+(x*y)%12,Y+11,8,6,"#10081949");
   if(v)for(let i=0;i<3;i++){rect(X+5+i*7,Y+8+(i%2)*9,6,9,colors[v]);rect(X+5+i*7,Y+8+(i%2)*9,5,3,"white")}
  }
  const shade=c.createRadialGradient(400,225,42,400,225,395);shade.addColorStop(0,"#ffbe551c");shade.addColorStop(1,"#070518f2");rect(0,0,800,450,shade);
  for(const [x,y] of s.lights){
   const X=ox+x*32,Y=oy+y*32;
   if(X< -130||X>930||Y< -130||Y>580)continue;
   const glow=c.createRadialGradient(X,Y,0,X,Y,125);
   glow.addColorStop(0,"#ffdd8777");glow.addColorStop(1,"#ffb94500");
   rect(X-125,Y-125,250,250,glow);rect(X-3,Y,6,14,"#945239");dot(X,Y,6,"#fff4b1");
  }
  rect(389,215,22,23,MathV7.color("#8acaff"));rect(389,216,22,10,"#16162d");rect(386,210,28,6,"#f6bb54");dot(400,213,5,"#fffac9");
  rect(16,16,768,48,"#0a0c1edf");
  names.forEach((v,i)=>{rect(35+i*185,34,11,11,colors[i+1]);text(55+i*185,47,v+"  "+s.bag[i],colors[i+1],21)});
  text(564,430,"Pierres "+s.stone+" · Lampe 4","#fff1be",17);
  text(19,430,"Couche "+(1+Math.max(0,Math.floor((s.y-2)/9)))+" · "+["Grès","Ardoise","Saphir","Magma"][Math.max(0,Math.min(3,Math.floor((s.y-2)/9)))])
 }};
});
