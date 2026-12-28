aventure("veille",{floor:0,x:1.5,y:1.5,a:0,found:[],steps:0},{ArrowLeft:"↶",ArrowUp:"↑",ArrowDown:"↓",ArrowRight:"↷",Space:"Se cacher",KeyD:"Leurre",KeyQ:"◀",KeyE:"▶"},({s,c,sky,dot,text,rect,msg,keys,end,save})=>{
 const map=["###############","#.............#","#.###.###.###.#","#...#...#...#.#","###.#.#.###.#.#","#...#.#.....#.#","#.###.###.###.#","#.....#.......#","#.###.#.#####.#","#...#...#.....#","###.#####.###.#","#.............#","###############"];
 const sets=[[[5,1],[1,7],[13,3]],[[3,3],[7,9],[9,1]],[[11,5],[1,9],[5,11]]];
 const wall=(x,y)=>map[Math.floor(y)]?.[Math.floor(x)]!=="." ;
 const dist=(x,y)=>Math.hypot(s.x-x,s.y-y);
 let gx=13.5,gy=1.5,target=1,stealth=false,warn=0;
 const route=[[13.5,1.5],[1.5,1.5],[13.5,1.5],[13.5,11.5],[1.5,11.5],[13.5,11.5]];
 const codes=["◀▶◀","▶▶◀","▶◀▶"];
 let alarm=0,noise=0,way=[],decoy=0,entry="",audio,age=0;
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
 let render3D;
 try{if(window.THREE)render3D=station3D(window.THREE,map,c)}catch{render3D=null}
 return {defis:()=>[s.stats[0]>0,s.stats[0]>=3,s.stats[2]>0,s.won>0],
 start(){try{audio??=new window.AudioContext();audio.resume()}catch{}},
 press(k){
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
  age++;if(decoy)decoy--;if(alarm)alarm--;if(noise)noise--;
  stealth=keys.Space;
  s.a+=(!!keys.ArrowRight-!!keys.ArrowLeft)*.044;
  const speed=stealth?0:(!!keys.ArrowUp-!!keys.ArrowDown)*.055;
  const x=speed*Math.cos(s.a),y=speed*Math.sin(s.a);
  if(!wall(s.x+x*4,s.y)){s.x+=x;s.steps+=Math.abs(x)}
  if(!wall(s.x,s.y+y*4)){s.y+=y;s.steps+=Math.abs(y)}
  s.stats[1]=Math.floor(s.steps);
  if(speed&&age%24===0){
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
   if(s.floor===3){s.floor=0;end("Le sas se referme. Tu as rétabli le courant et quitté la station.")}
   save()
  }
  if(panel())return msg("Sas · Reproduis le code avec ◀ et ▶ (Q et E)");
  msg("Étage "+(s.floor+1)+" / 3 · "+(warn-->0?"Repéré ! Fusibles conservés":stealth?"Caché":s.found.length<3?"Fusibles "+s.found.length+"/3 · Évite le gardien rouge":"Rejoins le sas vert"))
 },
 draw(t){
  const things=[...items(),[13.5,11.5,3],[gx,gy,4]].sort((a,b)=>dist(...b)-dist(...a));
  if(render3D)render3D(s,things,t);
  else {
  sky("#070918","#465064");rect(0,225,800,225,"#222435");
  const z=[];
  for(let x=0;x<800;x+=3){
   const f=Math.atan((x-400)/540),a=s.a+f,dx=Math.cos(a),dy=Math.sin(a);
   let d=.02;while(d<21&&!wall(s.x+dx*d,s.y+dy*d))d+=.024;
   let u=s.x+dx*d,v=s.y+dy*d,face=Math.abs(u-Math.round(u))<.025;
   const side=face?v:u;d*=Math.cos(f);z.push(d);
   const h=485/d,l=(face?43:53)/(1+.25*d);
   rect(x,225-h/2,3,h,"hsl("+[203,244,171][s.floor]+" 29% "+(side%1<.05?l*.5:l)+"%)");
   rect(x,225-h*.41,3,h*.02,"#79fcf5");rect(x,225+h*.39,3,h*.11,"#090d1e80");
   rect(x,225-h*.29,3,h*.09,"#0002");
  }
  for(const [x,y,i] of things){
   const rel=Math.atan2(y-s.y,x-s.x)-s.a,d=dist(x,y)*Math.cos(rel),u=400+540*Math.tan(rel);
   if(d<.05||u<0||u>=800||z[Math.floor(u/3)]<d-.1)continue;
   const k=Math.min(130,100/d);
   if(i===4){rect(u-.58*k,225-k,k*1.16,k*3,"#100f1a");dot(u,225-k,k*.6,"#18111f");rect(u-.4*k,225-k,k*.8,.14*k,"#ff405f")}
   else if(i===3){rect(u-k,225-k*2,k*2,k*4,"#124442");text(u-k*.8,225,"SAS","#67ffbf",k*.72)}
   else {dot(u,225,k*.61,"#ffd74933");rect(u-k*.2,225-k*.35,k*.4,k*.7,"#ffdf67");rect(u-k*.12,225-k*.22,k*.24,k*.44,"#fff")}
  }
  }
  if(stealth)rect(0,0,800,450,"#0311209c");
  rect(570,14,214,65,"#050d1dee");
  text(583,39,stealth?"Caché":alarm?"Enquête en cours":noise?"Pas audibles":"Silence",alarm?"#ff8596":"#7cffdf",18);
  text(583,65,decoy?"Leurre · "+Math.ceil(decoy/60)+" s":"Leurre prêt · D","#c7d4ee",16);
  if(panel()){
   rect(218,130,364,182,"#090f23f5");
   text(256,165,"SAS   /   SÉQUENCE  0"+(s.floor+1),"#8cf8ec",21);
   for(let i=0;i<3;i++){
    rect(270+i*93,186,75,60,i<entry.length?"#1b705c":"#293650");
    text(293+i*93,228,codes[s.floor][i],"white",30);
   }
   text(267,283,"◀  Q        ou        E  ▶","#e6ebff",23)
  }
  rect(10,10,160,140,"#050d1dee");
  map.forEach((row,j)=>row.split("").forEach((v,i)=>{if(v==="#")rect(15+i*10,15+j*10,10,10,"#51647c")}));
  for(const [x,y,i] of things)dot(15+x*10,15+y*10,4,i===4?"#f35":i===3?"#6fc":"#fd5");
  dot(15+s.x*10,15+s.y*10,4,MathV7.color("white"));dot(15+s.x*10+7*Math.cos(s.a),15+s.y*10+7*Math.sin(s.a),2,"white")
 }};
});

// Décor en volumes. Sur les appareils sans WebGL, le tracé de rayons prend le relais.
function station3D(T,map,ctx){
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
 box(scene,0x25354b,7.5,-.05,6.5,15,.1,13);
 box(scene,0x141d2e,7.5,1.11,6.5,15,.1,13);
 const walls=[],neon=[];
 map.forEach((row,z)=>[...row].forEach((tile,x)=>{
  const X=x+.5,Z=z+.5;
  if(tile==="#"){
   walls.push(box(scene,0x526581,X,.53,Z,.995,1.06,.995));
   box(scene,0x1c2a42,X,.13,Z,1.006,.25,1.006);
   neon.push(box(scene,0x60fff1,X,.25,Z,1.01,.018,1.01,true));
   box(scene,0x273c55,X,.98,Z,1.016,.14,1.016);
  }else if((x+z)%3===0)box(scene,0xd4faff,X,1.046,Z,.34,.02,.08,true);
 }));
 const entities=Array.from({length:5},()=>{const g=new T.Group();scene.add(g);return g});
 for(let i=0;i<3;i++){
  const g=entities[i];box(g,0xffcb49,0,0,0,.115,.26,.115,true);
  for(const a of [-1,1])box(g,0x986633,0,a*.14,0,.14,.065,.14);
  box(g,0xfffde3,0,0,0,.122,.11,.122,true);
 }
 const gate=entities[3],bot=entities[4];
 for(const a of [-1,1])box(gate,0x58ffbc,a*.32,.46,.39,.036,.92,.035,true);
 box(gate,0x58ffbc,0,.92,.39,.67,.035,.035,true);
 box(gate,0x154b50,0,.46,.42,.6,.92,.04);
 box(bot,0x252031,0,.41,0,.39,.47,.29);
 box(bot,0x181725,0,.76,0,.32,.28,.31);
 box(bot,0xff2049,0,.76,0,.335,.043,.33,true);
 for(const a of [-1,1]){
  box(bot,0x3a3149,a*.25,.44,0,.09,.38,.16);
  box(bot,0xfa3454,a*.25,.25,0,.09,.04,.16,true);
 }
 return(s,things,t)=>{
  camera.position.set(s.x,.53,s.y);
  camera.lookAt(s.x+Math.cos(s.a),.53,s.y+Math.sin(s.a));
  light.position.copy(camera.position);
  neon[0].material.color.setHex([0x55ffe0,0xc1a0ff,0xf3b25a][s.floor]);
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
