aventure("veille",{floor:0,x:1.5,y:1.5,a:0,found:[],steps:0},{ArrowLeft:"↶",ArrowUp:"↑",ArrowDown:"↓",ArrowRight:"↷",Space:"Discrétion",KeyD:"Leurre",KeyQ:"◀",KeyE:"▶"},({s,c,sky,dot,text,rect,msg,keys,end,save})=>{
 const map=["###############","#.............#","#..B#...#..A..#","#...#...#.....#","##.##...###.###","#..A#.........#","#...##.##..T..#","#.......#.....#","#.###...###.###","#...#...#.....#","#.B.#.A.#..B..#","#.............#","###############"];
 const partitions=[[[6,2],[6,3],[10,7]],[[2,1],[9,5],[6,9]],[[5,2],[10,1],[7,10]]];
 const closed=(x,y)=>partitions[s.floor].some(([i,j])=>i===x&&j===y);
 const rooms=["Grenier","Étage des portraits","Rez-de-chaussée"];
 const furniture=[];
 map.forEach((row,y)=>[...row].forEach((v,x)=>{if("BAT".includes(v))furniture.push([x+.5,y+.5,v==="B"?5:v==="A"?6:7])}));
 const sets=[[[5,1],[1,7],[13,3]],[[3,3],[7,9],[9,1]],[[11,5],[1,9],[5,11]]];
 const wall=(x,y)=>closed(Math.floor(x),Math.floor(y))||map[Math.floor(y)]?.[Math.floor(x)]!=="." ;
 const dist=(x,y)=>Math.hypot(s.x-x,s.y-y);
 const hideout=()=>furniture.find(([x,y,id])=>id!==7&&dist(x,y)<1.22&&
    (Math.abs(s.x-x)<.53||Math.abs(s.y-y)<.53));
 if(wall(s.x,s.y)){s.x=s.y=1.5;s.a=0}
 let gx=13.5,gy=1.5,target=1,stealth=false,warn=0;
 const route=[[13.5,1.5],[1.5,1.5],[13.5,1.5],[13.5,11.5],[1.5,11.5],[13.5,11.5]];
 const codes=["◀▶◀","▶▶◀","▶◀▶"];
 let quiet=false,alarm=0,noise=0,way=[],decoy=0,entry="",audio,age=0;
 const panel=()=>dist(13.5,11.5)<.85&&s.found.length===3;
 function sound(freq,vol=.05){
  if(!audio)return;
  const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
  osc.frequency.value=freq;osc.frequency.exponentialRampToValueAtTime(freq*.45,now+.16);
  gain.gain.value=vol;gain.gain.exponentialRampToValueAtTime(.0001,now+.23);
  osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+.24)
 }
 // Cherche un chemin entre les centres des cases libres.
 function path(x,y){
  const q=[[Math.floor(gx),Math.floor(gy),[]]],seen=new Set();
  for(const [a,b,trail] of q){
   if(wall(a,b)||seen.has(a+","+b))continue;
   seen.add(a+","+b);
   const next=trail.concat([[a+.5,b+.5]]);
   if(a===Math.floor(x)&&b===Math.floor(y))return next;
   for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])q.push([a+u,b+v,next])
  }
  return []
 }
 function reset(){entry="";alarm=noise=decoy=0;way=[];s.x=s.y=1.5;s.a=0;gx=13.5;gy=1.5;target=1}
 const items=()=>sets[s.floor].map(([x,y],i)=>[x+.5,y+.5,i]).filter(o=>!s.found.includes(o[2]));
 const sewer=typeof egouts==="function"?egouts(window.THREE,c,s,save,msg,keys,sound):null;
 let render3D;
 try{if(window.THREE)render3D=manoir3D(window.THREE,map,c,furniture,partitions)}catch{render3D=null}
 return {defis:()=>[s.stats[0]>0,s.stats[0]>=3,s.stats[2]>0,s.won>0],
 start(){try{audio??=new window.AudioContext();audio.resume()}catch{}},
 press(k){
  if(sewer?.active)return;
  if(k==="KeyD"&&!decoy){
   let r=.1;
   while(r<6&&!wall(s.x+r*Math.cos(s.a),s.y+r*Math.sin(s.a)))r+=.1;
   way=path(s.x+(r-.1)*Math.cos(s.a),s.y+(r-.1)*Math.sin(s.a));
   alarm=260;decoy=480;sound(720);return
  }
  if(entry.length<3&&panel()&&(k==="KeyQ"||k==="KeyE")){
   entry+=k==="KeyQ"?"◀":"▶";
   if(!codes[s.floor].startsWith(entry)){entry="";alarm=240;way=path(s.x,s.y);sound(97)}
   else sound(380+entry.length*110)
  }
 },
 tick(t){
  if(sewer?.active)return sewer.tick();
  age++;if(decoy)decoy--;if(alarm)alarm--;if(noise)noise--;
  stealth=!!keys.Space&&!!hideout();quiet=!!keys.Space&&!stealth;
  s.a+=(!!keys.ArrowRight-!!keys.ArrowLeft)*.044;
  const speed=stealth?0:(!!keys.ArrowUp-!!keys.ArrowDown)*(quiet?.024:.055);
  const x=speed*Math.cos(s.a),y=speed*Math.sin(s.a);
  if(!wall(s.x+x*4,s.y)){s.x+=x;s.steps+=Math.abs(x)}
  if(!wall(s.x,s.y+y*4)){s.y+=y;s.steps+=Math.abs(y)}
  s.stats[1]=Math.floor(s.steps);
  if(!quiet&&speed&&age%24===0){
   noise=22;sound(110);
   if(dist(gx,gy)<4.8&&decoy<300&&alarm<100){way=path(s.x,s.y);alarm=190}
  }
  if(age%32===0&&dist(gx,gy)<6)sound(64,.16/(1+dist(gx,gy)));
  if(!way.length){
   if(!alarm){way=path(...route[target]);target=(target+1)%route.length}
  }else{
   const [tx,ty]=way[0],d=Math.hypot(tx-gx,ty-gy),pace=.021+s.floor*.006+(alarm?.015:0);
   if(d<pace){gx=tx;gy=ty;way.shift()}else{gx+=(tx-gx)/d*pace;gy+=(ty-gy)/d*pace}
  }
  if(!stealth&&dist(gx,gy)<.57){reset();warn=110}
  for(const [x,y,i] of items())if(dist(x,y)<.52){s.found.push(i);sound(600);s.stats[0]++;save()}
  if(panel()&&entry===codes[s.floor]){
   s.floor++;s.stats[2]++;s.found=[];reset();
   if(s.floor===3){s.floor=0;end("L’aube se lève. Les neuf clés ont libéré la porte du manoir.")}
   save()
  }
  if(panel())return msg("Serrure · Reproduis le code avec ◀ et ▶ (Q et E)");
  msg(rooms[s.floor]+" · "+(warn-->0?"Repéré ! Clés conservées":stealth?"Caché · Relâche pour sortir":hideout()?"Maintiens Espace pour te cacher":s.found.length<3?"Clés "+s.found.length+"/3 · Cachettes en bleu":"Rejoins la porte verte"))
 },
 draw(t){
  if(sewer?.active)return sewer.draw();
  const things=[...items(),[13.5,11.5,3],[gx,gy,4]].sort((a,b)=>dist(...b)-dist(...a));
  if(render3D)render3D(s,things,t);
  else {
  sky("#100f14","#524238");rect(0,225,800,225,"#372521");
  for(let i=1;i<25;i++)rect(0,225+237/i,800,2,"#120e1466");
  for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(400,225);c.lineTo(400+i*95,450);c.strokeStyle="#100a1040";c.lineWidth=2;c.stroke()}
  const z=[];
  const surface=map.map((row,j)=>[...row].map((v,i)=>closed(i,j)?"#":v));
  for(let x=0;x<800;x+=3){
   const f=Math.atan((x-400)/540),a=s.a+f,dx=Math.cos(a),dy=Math.sin(a);
   let d=.02;while(d<21&&surface[Math.floor(s.y+dy*d)]?.[Math.floor(s.x+dx*d)]!=="#")d+=.024;
   let u=s.x+dx*d,v=s.y+dy*d,face=Math.abs(u-Math.round(u))<.025;
   const side=face?v:u;d*=Math.cos(f);z.push(d);
   const h=485/d,l=(face?35:45)/(1+.32*d);
   rect(x,225-h/2,3,h,"hsl("+[22,353,42][s.floor]+" 24% "+(side*9%1<.12?l*.7:l)+"%)");
   rect(x,225-h*.5,3,h*.08,"#20141a");rect(x,225+h*.17,3,h*.33,"#291b1c");
   rect(x,225+h*.16,3,h*.02,"#956036");
   if(side%1>.23&&side%1<.77&&Math.floor(u+v)%3===1){
    rect(x,225-h*.28,3,h*.38,"#805438");
    if(side%1>.27&&side%1<.73)rect(x,225-h*.25,3,h*.32,"#251720")
   }
   rect(x,225-h*.29,3,h*.09,"#0002");
  }
  for(const [x,y,i] of [...things,...furniture].sort((a,b)=>dist(...b)-dist(...a))){
   const rel=Math.atan2(y-s.y,x-s.x)-s.a,d=dist(x,y)*Math.cos(rel),u=400+540*Math.tan(rel);
   if(d<.05||u<0||u>=800||z[Math.floor(u/3)]<d-.1)continue;
   const k=Math.min(i>=5?197:130,100/d);
   if(i>=5){
    const base=225+2.42*k;
    if(i===6){
     rect(u-1.6*k,base-4.6*k,k*3.2,k*4.6,"#381f1d");
     for(const d of [-1,1]){
      rect(u+d*.75*k-.67*k,base-4.3*k,k*1.34,k*4,"#62392b");
      rect(u+d*.75*k-.53*k,base-4*k,k*1.06,k*3.4,"#49291f");
      dot(u+d*.25*k,base-2*k,.09*k,"#eab963")
     }
    }else{
     for(let d of [-1,1])rect(u+d*1.4*k,base-1.5*k,k*.21,k*1.5,"#482719");
     rect(u-1.65*k,base-1.55*k,3.3*k,.4*k,"#693624");
     if(i===5){rect(u-1.6*k,base-2*k,3.2*k,.56*k,"#ad9c84");rect(u-1.6*k,base-2*k,2.1*k,.74*k,"#4a4659")}
     else{rect(u,base-2.2*k,.23*k,.69*k,"#faf0ce");dot(u+.1*k,base-2.25*k,.14*k,"#ffbe61")}
    }
   }else if(i===4){rect(u-.58*k,225-k,k*1.16,k*3,"#100f1a");dot(u,225-k,k*.6,"#18111f");rect(u-.4*k,225-k,k*.8,.14*k,"#ff405f")}
   else if(i===3){rect(u-k,225-k*2,k*2,k*4,"#124442");text(u-k*.8,225,"SORTIE","#67ffbf",k*.41)}
   else {dot(u,225,k*.61,"#ffd74933");dot(u,225-k*.23,.24*k,"#ffdb75");dot(u,225-k*.23,.1*k,"#6b422d");rect(u-.06*k,225,.12*k,.5*k,"#ffdb75");rect(u,225+.35*k,.26*k,.13*k,"#ffdb75")}
  }
  }
  const gloom=c.createRadialGradient(400,225,65,400,225,478+9*Math.sin(t*.09));
  gloom.addColorStop(0,"#ffbf5612");gloom.addColorStop(1,"#04030bdf");rect(0,0,800,450,gloom);
  if(stealth){
   if(hideout()?.[2]===5){rect(0,0,800,170,"#100c0c");rect(0,307,800,150,"#100c0c")}
   else for(let i=0;i<8;i++)rect(i*104,0,77,450,"#160d0df5")
  }
  rect(570,14,214,65,"#050d1dee");
  text(583,39,stealth?"Caché":quiet?"Pas feutrés":alarm?"Enquête en cours":noise?"Pas audibles":"Silence",alarm?"#ff8596":"#7cffdf",18);
  text(583,65,decoy?"Leurre · "+Math.ceil(decoy/60)+" s":"Leurre prêt · D","#c7d4ee",16);
  if(panel()){
   rect(218,130,364,182,"#090f23f5");
   text(256,165,"PORTE   /   CODE  0"+(s.floor+1),"#8cf8ec",21);
   for(let i=0;i<3;i++){
    rect(270+i*93,186,75,60,i<entry.length?"#1b705c":"#293650");
    text(293+i*93,228,codes[s.floor][i],"white",30);
   }
   text(267,283,"◀  Q        ou        E  ▶","#e6ebff",23)
  }
  rect(10,10,160,140,"#050d1dee");
  map.forEach((row,j)=>row.split("").forEach((v,i)=>{if(v==="#"||closed(i,j))rect(15+i*10,15+j*10,10,10,"#51647c")}));
  for(const [x,y,i] of furniture)if(i!==7)rect(11+x*10,11+y*10,8,8,"#62bdff");
  for(const [x,y,i] of things)dot(15+x*10,15+y*10,4,i===4?"#f35":i===3?"#6fc":"#fd5");
  dot(15+s.x*10,15+s.y*10,4,MathV7.color("white"));dot(15+s.x*10+7*Math.cos(s.a),15+s.y*10+7*Math.sin(s.a),2,"white")
 }};
});

// Décor en volumes. Sur les appareils sans WebGL, le tracé de rayons prend le relais.
function manoir3D(T,map,ctx,furniture,partitions){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setSize(800,450,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,800/450,.02,22);
 scene.fog=new T.FogExp2(0x070b1a,.155);
 scene.background=new T.Color(0x070b1a);
 const cube=new T.BoxGeometry(),materials=new Map();
 function box(group,color,x,y,z,w,h,d,lit=false){
  const key=color+"-"+lit;
  if(!materials.has(key))materials.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}));
  const m=new T.Mesh(cube,materials.get(key));m.scale.set(w,h,d);m.position.set(x,y,z);group.add(m);return m
 }
 const light=new T.PointLight(0xffe6c1,1.35,5);
 scene.add(light,new T.HemisphereLight(0x9dbcff,0x554966,.63));
 box(scene,0x452a24,7.5,-.05,6.5,15,.1,13);
 box(scene,0x1e161a,7.5,1.11,6.5,15,.1,13);
 const shutters=partitions.map(list=>list.map(([x,z])=>box(scene,0x563925,x+.5,.53,z+.5,1,1.06,1)));
 const walls=[],neon=[];
 map.forEach((row,z)=>[...row].forEach((tile,x)=>{
  const X=x+.5,Z=z+.5;
  if(tile==="#"){
   walls.push(box(scene,0x755946,X,.53,Z,.995,1.06,.995));
   box(scene,0x39211b,X,.13,Z,1.006,.25,1.006);
   neon.push(box(scene,0xa67639,X,.25,Z,1.01,.018,1.01,true));
   box(scene,0x321f18,X,.98,Z,1.016,.14,1.016);
  }else if((x+z)%3===0)box(scene,0xb38a5a,X,1.046,Z,.34,.02,.08,true);
 }));
 for(let i=0;i<45;i++)box(scene,0x26171b,i/3,.002,6.5,.008,.004,13);
 for(const [x,z,id] of furniture){
  const wood=0x613621;
  if(id===6){
   box(scene,wood,x,.46,z,.84,.92,.6);
   for(const a of [-1,1])for(const d of [-1,1]){
    box(scene,0x8c5636,x+a*.2,.45,z+d*.31,.37,.79,.035);
    box(scene,0xd4a357,x+a*.07,.45,z+d*.35,.035,.06,.035,true)
   }
   box(scene,0x331d17,x,.92,z,.9,.07,.7)
  }else{
   for(const a of [-1,1])for(const d of [-1,1])box(scene,wood,x+a*.36,.16,z+d*.26,.05,.32,.05);
   box(scene,wood,x,.31,z,.88,.08,.68);
   if(id===5){
    box(scene,0xbbad97,x,.39,z,.84,.1,.64);
    box(scene,0x4c4a60,x-.1,.44,z,.6,.07,.68);
    box(scene,0xd8c6a9,x+.3,.47,z,.17,.08,.44)
   }else{
    box(scene,0xdac6a1,x,.43,z,.06,.17,.06);
    box(scene,0xffbb4a,x,.55,z,.03,.07,.03,true);
    const candle=new T.PointLight(0xff9641,.7,2.6);candle.position.set(x,.61,z);scene.add(candle)
   }
  }
 }
 const entities=Array.from({length:5},()=>{const g=new T.Group();scene.add(g);return g});
 for(let i=0;i<3;i++){
  const g=entities[i],gold=0xffd26b;
  box(g,gold,0,-.045,0,.027,.18,.027,true);box(g,gold,.024,-.115,0,.06,.025,.025,true);
  for(const a of [-1,1]){
   box(g,gold,a*.048,.085,0,.02,.1,.024,true);
   box(g,gold,0,.085+a*.05,0,.115,.021,.024,true)
  }
 }
 const gate=entities[3],bot=entities[4];
 for(const a of [-1,1])box(gate,0x58ffbc,a*.32,.46,.39,.036,.92,.035,true);
 box(gate,0x58ffbc,0,.92,.39,.67,.035,.035,true);
 box(gate,0x573522,0,.46,.42,.6,.92,.04);
 box(bot,0x1e161d,0,.25,0,.49,.5,.38);
 box(bot,0x271824,0,.9,0,.52,.06,.49);
 box(bot,0x160f17,0,.96,0,.28,.1,.29);
 box(bot,0x252031,0,.41,0,.39,.47,.29);
 box(bot,0x181725,0,.76,0,.32,.28,.31);
 box(bot,0xff2049,0,.76,0,.335,.043,.33,true);
 for(const a of [-1,1]){
  box(bot,0x3a3149,a*.25,.44,0,.09,.38,.16);
  box(bot,0xfa3454,a*.25,.25,0,.09,.04,.16,true);
 }
 return(s,things,t)=>{
  shutters.forEach((list,i)=>list.forEach(m=>m.visible=i===s.floor));
  camera.position.set(s.x,.53,s.y);
  camera.lookAt(s.x+Math.cos(s.a),.53,s.y+Math.sin(s.a));
  light.position.copy(camera.position);
  neon[0].material.color.setHex([0x775130,0x874732,0x886332][s.floor]);
  entities.forEach(g=>g.visible=false);
  for(const [x,z,id] of things){
   const g=entities[id];g.visible=true;
   g.position.set(x,id<3?.46+.04*Math.sin(t*.05):id===4?.03*Math.sin(t*.1):0,z);
   g.rotation.y=id<3?t*.03:id===4?Math.atan2(s.x-x,s.y-z):0;
  }
  renderer.render(scene,camera);
  ctx.drawImage(renderer.domElement,0,0);
 }
}
