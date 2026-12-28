aventure("geode",{x:20,y:1,tool:0,stone:0,lights:[],bag:[0,0,0,0],cells:[]},{ArrowLeft:"←",ArrowUp:"↑",ArrowDown:"↓",ArrowRight:"→",Space:"Forge",KeyL:"Lampe",KeyC:"Construire",KeyF:"Onde",KeyA:"Armure"},({s,c,sky,dot,rect,text,msg,end,save,keys})=>{
 const colors=["#272138","#ff915c","#dceeff","#54ddff","#ffd058"],names=["Cuivre","Fer","Azur","Or"];
 const plans=["Pioche de fer","Foreuse","Lame solaire","Cœur de la montagne"];
 let build=false,pulse=0,hurt=0;
 function populate(){
  s.hp=5+s.armor*2;
  s.beasts=[];s.chests=[];
  for(let i=0;i<8;i++){
   const x=5+Math.floor(Math.random()*33),y=5+i*4;
   if(i%2===0)s.chests.push({x,y});
   s.beasts.push({x:x+2,y,hp:i===7?8:2,boss:i===7});
  }
 }
 function generate(){
  s.cells=Array.from({length:40},(_,y)=>Array.from({length:44},(_,x)=>{
   if(y<2)return -1;
   let tier=Math.min(4,1+Math.floor((y-2)/9));
   return (x*7+y*13+s.won*5)%11<3?tier:Math.random()<.1?-1:0;
  }));
  populate();
  for(const {x,y} of s.beasts)for(let a=-4;a<=3;a++)for(let b=-1;b<=1;b++)
   if(y+b!==11&&y+b!==20&&y+b!==29)s.cells[y+b][x+a]=-1;
 }
 s.armor??=0;s.clock??=0;
 if(!s.cells.length)generate();
 else if(!s.beasts)populate();

 let cooldown=0,alert="",timer=0;
 function tell(m){alert=m;timer=100}
 function move(k){
  if(k==="KeyC"){build=!build;tell(build?"Direction du mur ?":"Construction annulée");return}
  if(k==="KeyA"){
   if(s.armor>=3)return tell("Armure au maximum");
   if(s.bag[s.armor]<3)return tell("Armure · 3 "+names[s.armor]);
   s.bag[s.armor++] -=3;s.hp+=2;tell("Armure renforcée · +2 vies");save();return
  }
  if(k==="KeyF"){
   if(pulse)return;
   pulse=32;
   for(const b of s.beasts)if(Math.hypot(s.x-b.x,s.y-b.y)<=3&&b.y<11+9*s.tool+2*(s.tool===3)){
    b.hp-=1+Math.floor(s.tool/2);
    if(b.hp<=0){s.stone+=b.boss?30:4;if(b.boss)s.bag[3]+=6;tell(b.boss?"Colosse vaincu · +6 or":"+4 pierres")}
   }
   s.beasts=s.beasts.filter(b=>b.hp>0);save();return
  }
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
   if(s.tool===4){s.tool=0;s.x=20;s.y=1;s.stone=0;s.lights=[];s.bag.fill(0);s.cells=[];s.armor=0;build=false;generate();end("Le cœur est forgé. Une nouvelle montagne t’attend.")}
   save();return
  }
  const x=s.x+(k==="ArrowRight")-(k==="ArrowLeft"),y=s.y+(k==="ArrowDown")-(k==="ArrowUp");
  if(build){
   build=false;cooldown=22;
   if(!s.stone)return tell("Il faut une pierre");
   if(y<0||y>=40||x<0||x>=44||s.cells[y][x]!==-1||s.lights.some(([a,b])=>x===a&&y===b)||s.chests.some(b=>x===b.x&&y===b.y)||s.beasts.some(b=>x===b.x&&y===b.y))return tell("Emplacement indisponible");
   s.cells[y][x]=-2;s.stone--;tell("Mur posé");save();return
  }
  if(y<0||y>=40||x<0||x>=44)return;
  if(y>=11+9*s.tool&&s.tool<3)return tell("Roche dure · Forge la prochaine pioche");
  const ore=s.cells[y][x];
  if(ore===-2){s.cells[y][x]=-1;s.stone++;tell("Mur récupéré")}
  if(ore>=0){s.stats[0]++;if(!ore)s.stone++;if(ore){s.bag[ore-1]++;s.stats[1]++}s.cells[y][x]=-1}
  if(y<=1&&x===20){s.hp=5+2*s.armor;tell("Camp de Nila · Soins gratuits")}
  const treasure=s.chests.findIndex(b=>x===b.x&&y===b.y);
  if(treasure>=0){s.chests.splice(treasure,1);s.bag[Math.min(3,Math.max(0,Math.floor((y-2)/9)))]+=3;s.stone+=8;tell("Trésor · +3 minerais et 8 pierres")}
  s.x=x;s.y=y;s.stats[2]=Math.max(s.stats[2],y-1);cooldown=ore<0?5:12-s.tool*2
 }
 return {defis:()=>[s.stats[1]>0,s.tool>0||s.won>0,s.stats[2]>=19,s.won>0],
 press(k){move(k)},
 tick(){
  s.clock=(s.clock+1)%7200;if(pulse)pulse--;if(hurt)hurt--;
  if(s.clock%35===0)for(const b of s.beasts){
   const dx=s.x-b.x,dy=s.y-b.y;
   if(Math.hypot(dx,dy)>6)continue;
   if(Math.abs(dx)+Math.abs(dy)<=1){
    if(!hurt){hurt=85;s.hp-=b.boss?2:1;tell("Utilise l’onde pour repousser les gardes");
     if(s.hp<=0){s.x=20;s.y=1;s.hp=5+s.armor*2;tell("Nila t’a ramené au camp")}}
   }else if(dx&&s.cells[b.y][b.x+Math.sign(dx)]===-1)b.x+=Math.sign(dx);
   else if(dy&&s.cells[b.y+Math.sign(dy)][b.x]===-1)b.y+=Math.sign(dy);
  }
  if(--cooldown<=0){const k=Object.keys(keys).find(k=>keys[k]&&k.startsWith("Arrow"));if(k)move(k)}
  msg(timer-->0?alert:plans[s.tool]+" · "+names[s.tool]+" "+s.bag[s.tool]+"/6 · Profondeur "+Math.max(0,s.y-1)+" m")
 },
 draw(t){
  sky("#111225","#271933");
  const ox=400-32*s.x,oy=225-32*s.y;
  const night=s.clock>3600;
  if(oy>-80){
   rect(0,0,800,oy+48,night?"#252359":"#73cbd7");dot(644,oy-96,35,night?"#c9e6ff":"#fff7b2");
   for(let i=0;i<44;i++){
    const X=ox+i*32;
    if(i%3===0){rect(X-5,oy-43,10,90,"#523542");for(let j=0;j<4;j++)rect(X-40+j*8,oy-42-j*19,80-j*16,22,i<15?"#aadadc":i<30?"#278468":"#d5754a")}
    rect(X-16,oy+42,32,7,"#76de96");
   }
   if(s.clock%2400>1800)for(let j=0;j<76;j++)rect(j*83%800,oy+40-(500+j*97-(s.clock*4)%500)%500,2,8,"#ffffff99");
   rect(ox+605,oy+21,22,25,"#b84d78");rect(ox+606,oy+10,20,16,"#ffdaac");text(ox+590,oy-1,"Nila +","#fff",16);
  }
  for(let y=0;y<40;y++)for(let x=0;x<44;x++){
   const X=ox+x*32-16,Y=oy+y*32-16,v=s.cells[y][x];if(X< -32||X>800||Y< -32||Y>450||v===-1)continue;
   if(v===-2){rect(X,Y,31,31,"#ae9380");rect(X,Y+14,31,3,"#614757");rect(X+15,Y,3,14,"#614757");continue}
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
  for(const b of s.chests){let X=ox+b.x*32,Y=oy+b.y*32;rect(X-13,Y-9,26,19,"#a55323");rect(X-13,Y-5,26,4,"#ffdf67");rect(X-3,Y-3,6,8,"#fff")}
  for(const b of s.beasts){
   const X=ox+32*b.x,Y=oy+32*b.y+3*Math.sin(t*.1),r=b.boss?23:12;
   rect(X-r,Y-r,2*r,2*r,b.boss?"#d53959":"#804cdc");rect(X-r,Y-r,2*r,4,"#f5aeff");
   for(const k of [-1,1])rect(X+k*r*.5-2,Y-4,5,7,"#fff57c");
   rect(X-r,Y-r-8,2*r*b.hp/(b.boss?8:2),4,"#ff556d");
  }
  if(pulse){c.strokeStyle="#96fff2";c.lineWidth=4;c.beginPath();c.arc(400,225,3*(33-pulse),0,Math.PI*2);c.stroke()}
  if(hurt>65)rect(0,0,800,450,"#dd16332e");
  rect(389,215,22,23,MathV7.color("#8acaff"));rect(389,216,22,10,"#16162d");rect(386,210,28,6,"#f6bb54");dot(400,213,5,"#fffac9");
  rect(16,16,768,48,"#0a0c1edf");
  names.forEach((v,i)=>{rect(35+i*185,34,11,11,colors[i+1]);text(55+i*185,47,v+"  "+s.bag[i],colors[i+1],21)});
  rect(16,64,245,30,"#0a0c1edf");text(31,86,"♥ "+s.hp+"   ◆ Armure "+s.armor+"   "+(night?"Nuit":"Jour"),"#ffc5ba",17);
  if(build)text(280,176,"Choisis une direction","#fff3b1",20);
  text(564,430,"Pierres "+s.stone+" · Lampe 4","#fff1be",17);
  text(19,430,"Couche "+(Math.min(4,1+Math.max(0,Math.floor((s.y-2)/9))))+" · "+["Grès","Ardoise","Saphir","Magma"][Math.max(0,Math.min(3,Math.floor((s.y-2)/9)))])
 }};
});
