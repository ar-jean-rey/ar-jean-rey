// Passage des égouts. Les textures et les deux silhouettes sont tirées de la capture fournie.
function egouts(T,ctx,s,save,msg,keys,sound){
 const canvas=ctx.canvas,button=document.getElementById("souterrain");
 let active=false,world,drag,stick,run;
 const label=()=>button.textContent="Jouer aux égouts"+(s.egouts?.wins?" · "+s.egouts.wins+" évasion"+(s.egouts.wins>1?"s":""):"");
 label();
 function reset(){
  run={x:0,z:10,a:0,pitch:0,key:false,open:0,monster:14,time:0,finish:"",delay:0,arm:0};
  drag=stick=null;
 }
 const bar=document.getElementById("touches"),back=document.createElement("button");
 back.textContent="Retour";bar.append(back);back.hidden=true;
 button.onclick=()=>{
  try{world??=galerie(T,ctx)}catch(e){world=galerieCanvas(ctx)}
  reset();active=true;canvas.style.touchAction="none";
  for(const b of bar.children)b.hidden=!(["↑","↓","↶","↷","Retour","◀","▶"].includes(b.textContent));
  document.getElementById("partir").click()
 };
 back.onclick=()=>{save();location.reload()};
 canvas.addEventListener("pointerdown",e=>{
  if(!active)return;
  canvas.setPointerCapture(e.pointerId);
  const r=canvas.getBoundingClientRect(),p={id:e.pointerId,x:e.clientX,y:e.clientY};
  if(e.pointerType!=="mouse"&&e.clientX-r.left<r.width*.4)stick={...p,u:0,v:0};
  else drag=p
 });
 canvas.addEventListener("pointermove",e=>{
  if(!active)return;
  if(stick?.id===e.pointerId){
   stick.u=clamp((e.clientX-stick.x)/36,-1,1);stick.v=clamp((stick.y-e.clientY)/36,-1,1)
  }else if(drag?.id===e.pointerId){
   run.a+=(e.clientX-drag.x)*4/canvas.clientWidth;
   run.pitch=clamp(run.pitch-(e.clientY-drag.y)*3/canvas.clientWidth,-.84,.84);
   drag.x=e.clientX;drag.y=e.clientY
  }
 });
 canvas.addEventListener("lostpointercapture",e=>{
  if(stick?.id===e.pointerId)stick=null;
  if(drag?.id===e.pointerId)drag=null
 });
 window.addEventListener("blur",()=>{stick=drag=null});
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 function tick(){
  const p=run;
  if(p.finish){
   msg(p.finish);
   if(--p.delay<=0){if(p.win)back.click();else reset()}
   return
  }
  p.time++;
  p.a+=(!!keys.ArrowRight-!!keys.ArrowLeft)*.044;
  const f=(!!keys.ArrowUp-!!keys.ArrowDown)+(stick?.v||0),u=(stick?.u||0)+(!!keys.KeyE-!!keys.KeyQ);
  const speed=.052/Math.max(1,Math.hypot(f,u));
  const dx=speed*(f*Math.sin(p.a)+u*Math.cos(p.a)),dz=speed*(u*Math.sin(p.a)-f*Math.cos(p.a));
  const z=clamp(p.z+dz,-12,13);
  if(z>.35||p.open>.82&&Math.abs(p.x)<.8)p.z=z;
  p.x=clamp(p.x+dx,p.z>.35?-1.32:-.79,p.z>.35?1.32:.79);
  if(!p.key&&Math.hypot(p.x-1.04,p.z-6)<.89){
   p.key=true;sound(660);p.monster=12
  }
  if(p.key&&p.z<1.6&&!p.open){p.open=.01;sound(103)}
  if(p.open)p.open=Math.min(1,p.open+.023);
  p.arm=clamp(1-Math.abs(p.z-4.3)/1.7,0,1);
  if(p.key){
   p.monster-=.033;
   if(p.time%31===0)sound(75,.13);
  }
  const caught=p.key&&p.monster-p.z<.64||p.arm>.78&&p.x<-.55;
  if(caught||p.z< -10.6){
   p.win=!caught;p.delay=125;
   p.finish=caught?"Attrapé ! Nouvel essai…":"Dehors ! Tu as quitté les égouts.";
   sound(caught?92:530);
   if(p.win){s.egouts={wins:(s.egouts?.wins||0)+1};save()}
  }
  msg(p.finish||(!p.key?"Clé à droite · Décale-toi avec Q et E ou glisse à gauche":p.open?"Cours vers les arbres !":"Évite le bras et vise le centre de la porte !"))
 }
 function draw(){
  const p=run;world(p);
  ctx.save();
  const g=ctx.createRadialGradient(400,225,95,400,225,473);
  g.addColorStop(0,"transparent");g.addColorStop(1,p.key&&p.monster-p.z<3?"#600808be":"#000b");
  ctx.fillStyle=g;ctx.fillRect(0,0,800,450);
  ctx.strokeStyle="#fff";ctx.lineWidth=2;
  const circle=(x,y,r,fill)=>{ctx.beginPath();ctx.arc(x,y,r,0,7);fill?ctx.fill():ctx.stroke()};
  ctx.fillStyle="#fff";circle(400,225,2,true);
  if(p.key){
   ctx.save();ctx.translate(48,48);ctx.rotate(.7);ctx.lineWidth=6;
   ctx.beginPath();ctx.arc(0,-12,10,-.6,Math.PI+.6);ctx.moveTo(0,-2);ctx.lineTo(0,22);ctx.stroke();ctx.restore()
  }
  if(navigator.maxTouchPoints){
   const r=canvas.getBoundingClientRect();
   const x=stick?(stick.x-r.left)*800/r.width:88,y=stick?(stick.y-r.top)*450/r.height:330;
   circle(x,y,54);circle(x+(stick?.u||0)*42,y-(stick?.v||0)*42,22,true)
  }
  if(p.finish&&p.delay<65){
   ctx.fillStyle="#000d";ctx.fillRect(0,0,800,450);ctx.fillStyle="white";ctx.font="italic 44px Georgia";ctx.textAlign="center";ctx.fillText(p.win?"À l’air libre":"Fin",400,235)
  }
  ctx.restore()
 }
 return {get active(){return active},tick,draw}
}
function galerie(T,ctx){
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setSize(800,450,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,800/450,.025,60);
 scene.background=new T.Color(0x62697c);scene.fog=new T.FogExp2(0x0c0e0c,.063);
 const loader=new T.TextureLoader(),cube=new T.BoxGeometry();
 function surface(name,u=1,v=1){
  const map=loader.load(matiereEgouts[name]);
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;map.repeat.set(u,v);
  return new T.MeshLambertMaterial({map,side:T.DoubleSide})
 }
 function mesh(geo,mat,x,y,z,parent=scene){
  const m=new T.Mesh(geo,typeof mat==="number"?new T.MeshLambertMaterial({color:mat}):mat);
  m.position.set(x,y,z);parent.add(m);return m
 }
 function box(mat,x,y,z,w,h,d,parent){
  const b=mesh(cube,mat,x,y,z,parent);b.scale.set(w,h,d);return b
 }
 const wall=surface("wall",1,1),ground=surface("floor",2,9),iron=surface("iron");
 for(let i=0;i<14;i++)for(const d of [-1,1]){
  if(d===-1&&i===4)continue;
  box(wall,1.66*d,1.24,i+.5,.12,2.52,1)
 }
 box(ground,0,-.05,7,3.3,.1,14);box(ground,0,2.53,7,3.3,.1,14);
 box(wall,0,1.24,14,3.3,2.52,.1);box(0x050404,-1.92,1.24,4.5,.1,2.5,1.1);
 const doors=[];
 for(const d of [-1,1]){
  box(wall,d*1.43,1.24,0,.65,2.52,.1);
  const door=new T.Group();scene.add(door);doors.push(door);
  box(iron,d*.57,1.22,0,1.135,2.46,.1,door);
  box(0x39251a,d*.32,1,.08,.07,.8,.06,door);
  mesh(new T.CylinderGeometry(.085,.085,.18,12),0x777269,d*.32,1,.17,door).rotation.x=Math.PI/2
 }
 const pipe=mesh(new T.CylinderGeometry(1.25,1.25,12,48,1,true),surface("moss",6,10),0,1.17,-6);
 pipe.rotation.x=Math.PI/2;
 for(let i=0;i<=12;i+=3)mesh(new T.TorusGeometry(1.24,.043,8,48),0x372f26,0,1.17,-i);
 box(0x29351c,0,-.09,-19,30,.18,15);
 for(let i=0;i<33;i++){
  const x=11*Math.sin(i*17),z=-14-i*.31;
  box(0x191714,x,3,z,.32,6,.35);mesh(new T.ConeGeometry(2,7,9),0x101b12,x,5,z)
 }
 const tool=new T.Group();scene.add(tool);tool.position.set(1.04,.63,6);
 const silver=new T.MeshBasicMaterial({color:0xe7eeff});
 box(silver,0,0,0,.065,.51,.053,tool);
 mesh(new T.TorusGeometry(.098,.034,8,22,4.6),silver,0,.3,0,tool).rotation.z=2.4;
 const torch=new T.PointLight(0xfff6dc,1.65,7,1);scene.add(torch,new T.HemisphereLight(0xfaf8ef,0x939693,.54));
 function cutout(name,w,h,path){
  const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
  const c=canvas.getContext("2d"),tex=new T.CanvasTexture(canvas),img=new Image();
  img.onload=()=>{c.clip(new Path2D(path));c.drawImage(img,0,0);tex.needsUpdate=true};img.src=matiereEgouts[name];
  return new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide})
 }
 const woman=mesh(new T.PlaneGeometry(1.43,2.04),cutout("figure",204,292,"M6 242L9 115 41 59 64 58Q78 -25 124 11L135 41 117 79 143 100 199 269 120 154 66 221 76 292 46 292 34 237Z"),-1.3,1.02,4.5);
 const beast=new T.Group();scene.add(beast);
 mesh(new T.SphereGeometry(.55,20,12),0x070606,0,.53,0,beast);
 mesh(new T.PlaneGeometry(.96,1.34),cutout("head",149,208,"M0 108Q8 2 82 1Q150 8 148 111L138 166 100 207 64 207 15 150Z"),0,1.11,.38,beast);
 const legs=[];
 for(const d of [-1,1])for(let i=0;i<4;i++){
  const leg=new T.Group();beast.add(leg);legs.push(leg);
  leg.position.set(0,.52,(i-1.5)*.24);
  box(0x090807,d*.43,.14,0,.89,.105,.11,leg).rotation.z=d*.38;
  box(0x090807,d*.93,-.14,0,.085,1,.09,leg).rotation.z=d*.28
 }
 return p=>{
  const t=p.time,attack=p.finish&&!p.win;
  camera.position.set(p.x,1.08+.012*Math.sin(t*.2),p.z);
  camera.rotation.set(p.pitch,-p.a,0,"YXZ");
  torch.position.copy(camera.position);
  doors.forEach((g,i)=>g.position.x=(i?1:-1)*1.17*p.open);
  tool.visible=!p.key;tool.rotation.z=.76;tool.position.y=.69+.046*Math.sin(t*.06);
  woman.position.x=-1.83+p.arm*.72;woman.rotation.y=-.58;
  beast.visible=p.key||attack;
  beast.position.set(p.x*.62,.032*Math.sin(t*.24),p.monster);
  beast.rotation.y=Math.PI;
  legs.forEach((l,i)=>l.rotation.y=.46*Math.sin(t*.15+i*2));
  if(attack){
   camera.rotation.set(.04,Math.PI,0);beast.position.set(p.x,0,p.z+Math.max(1.04,p.delay*.022))
  }
  renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0)
 }
}

// Projection logicielle pour les navigateurs sans accélération graphique.
function galerieCanvas(c){
 const images={};
 for(const [name,url] of Object.entries(matiereEgouts)){
  const img=new Image();img.src=url;images[name]=img
 }
 const head=new Path2D("M0 108Q8 2 82 1Q150 8 148 111L138 166 100 207 64 207 15 150Z");
 const woman=new Path2D("M6 242L9 115 41 59 64 58Q78 -25 124 11L135 41 143 100 199 269 120 154 66 221 76 292 46 292 34 237Z");
 return p=>{
  const mid=225+340*Math.tan(p.pitch),sin=Math.sin(p.a),cos=Math.cos(p.a);
  const fill=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const pic=(id,x,y,w,h)=>{if(images[id].naturalWidth)c.drawImage(images[id],x,y,w,h)};
  fill(0,0,800,450,"#121313");
  for(let j=0;j<2;j++){
   c.save();c.translate(0,mid);if(j)c.scale(1,-1);
   pic("floor",0,0,800,700);fill(0,0,800,700,j?"#080808a6":"#18161140");c.restore()
  }
  const depth=[];
  for(let x=0;x<800;x+=2){
   const f=(x-400)/340,dx=sin+f*cos,dz=-cos+f*sin;
   let d=30,tex="wall",u=0;
   function side(r,lo,hi,name){
    const t=((dx>0?r:-r)-p.x)/dx,z=p.z+t*dz;
    if(t>0&&t<d&&z>=lo&&z<=hi){d=t;tex=name;u=z}
   }
   side(1.6,0,14,"wall");side(1.22,-12,0,"moss");
   for(const z of [0,14,-12]){
    const t=(z-p.z)/dz,b=p.x+dx*t;
    if(t<=0||t>=d||z===0&&Math.abs(b)<1.17*p.open)continue;
    d=t;tex=z===-12?"sky":z===0&&Math.abs(b)<1.15?"iron":"wall";u=b-Math.sign(b)*p.open
   }
   depth.push(d);
   const h=850/d,y=mid-480/d,img=images[tex];
   if(tex==="sky"){
    fill(x,y,2,h,"#777c81");fill(x,y+h*.63,2,h*.37,"#1d291b");
    const a=Math.sin(u*19);
    fill(x,y+h*(.12+a*.14),2,h*(.58-a*.14),a>.6?"#101616":"#253027")
   }else if(img.naturalWidth){
    c.drawImage(img,Math.floor(Math.abs(u%2)<1?Math.abs(u%1)*(img.width-1):(1-Math.abs(u%1))*(img.width-1)),0,1,img.height,x,y,2,h);
    fill(x,y,2,h,"rgba(4,6,6,"+Math.min(.78,d*.056)+")")
   }
  }
  function sprite(x,z,paint){
   const d=(x-p.x)*sin-(z-p.z)*cos;
   if(d<.09)return;
   const k=340/d,u=400+k*((x-p.x)*cos+(z-p.z)*sin);
   if(u< -k||u>800+k||depth[Math.max(0,Math.min(399,Math.floor(u/2)))]<d-.12)return;
   c.save();c.translate(u,mid+367/d);c.scale(k,k);paint();c.restore()
  }
  function face(){
   c.fillStyle="#090706";c.beginPath();c.arc(0,-.54,.53,0,7);c.fill();
   for(const d of [-1,1])for(let i=0;i<4;i++){
    c.strokeStyle="#070605";c.lineWidth=.09;c.beginPath();c.moveTo(0,-.48);
    c.lineTo(d*(.54+i*.12),-1+.18*Math.sin(p.time*.16+i));c.lineTo(d*(.72+i*.16),0);c.stroke()
   }
   c.translate(-.48,-1.84);c.scale(.0065,.0065);c.clip(head);pic("head",0,0,149,208)
  }
  sprite(-1.48+p.arm*.55,4.3,()=>{c.translate(-.72,-2.05);c.scale(.007,.007);c.clip(woman);pic("figure",0,0,204,292)});
  if(!p.key)sprite(1.04,6,()=>{
   c.translate(0,-.7);c.rotate(.65);fill(-.032,0,.064,.49,"#e7eeff");
   c.strokeStyle="#e7eeff";c.lineWidth=.06;c.beginPath();c.arc(0,-.07,.1,-.6,3.8);c.stroke()
  });
  if(p.key)sprite(p.x*.62,p.monster,face);
  if(p.finish&&!p.win){
   fill(0,0,800,450,"#0c0909c9");c.save();c.translate(400,495);
   const k=Math.min(325,110+(125-p.delay)*4);c.scale(k,k);face();c.restore()
  }
 }
}
