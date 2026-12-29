// Les coordonnées et les décisions sont calculées par l’hôte à 30 pas par seconde.
const Disciplines=(()=>{
 const ids=['bowling','air-hockey','flechettes','badminton','basket','regate','parkour','robots','evasion','restaurant'];
 const tour=['bowling','flechettes','basket'];
 const coop=['evasion','restaurant'];
 const colors=['#73deff','#ff927d','#fada64','#81efb5','#dcafff','#ff89be','#c9deff','#fdae57','#92f0e2','#f8fafc'];
 const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const rand=n=>Math.floor(Math.random()*n);
 const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const pins=Array.from({length:4},(_,j)=>seq(j+1,i=>({x:(i-j/2)*45,y:76+j*36}))).flat();
 function order(s){
  const n=2+Math.min(3,Math.floor(s.servis/3));
  s.commande=seq(n,()=>rand(5));s.index=0;s.fin=s.t+330;
 }
 function puzzle(s){
  s.code=seq(3+s.round,()=>rand(6));s.index=0;s.fin=s.t+45+s.code.length*16;
 }
 function serve(s,side){
  s.ball={x:400,y:145,vx:side?5:-5,vy:-3,hit:false};
  s.attente=s.t+22;
 }
 function init(s){
  const {id,players:a}=s;
  s.limite=1800;s.attente=0;
  a.forEach((p,i)=>{
   p.x=i?685:115;p.y=225;p.tx=p.x;p.ty=p.y;p.vx=p.vy=p.cd=0;
   p.lane=1;if(id==="regate"||id==="parkour")p.x=1;p.alt=0;p.vz=0;p.z=0;p.next=0;p.combo=0;
  });
  if(tour.includes(id)){s.fin=360;s.manches=id==='flechettes'?9:5;s.limite=16000}
  if(id==='air-hockey')s.ball={x:400,y:225,vx:rand(2)?5:-5,vy:2};
  if(id==='badminton')serve(s,0);
  if(id==='regate'||id==='parkour'){
   s.items=seq(34,i=>({d:420+i*275,lane:rand(3),type:i%4===2?'boost':id==='parkour'&&i%3===0?'jump':'mur'}));
   s.limite=2250;
  }
  if(id==='robots'){
   a.forEach((p,i)=>{p.x=400+300*Math.cos(i*6.283/s.n);p.y=225+160*Math.sin(i*6.283/s.n);p.hp=5;p.face=0;p.tx=p.x;p.ty=p.y});
   s.walls=[
    [[225,100,45,95],[530,255,45,95],[349,192,102,66]],
    [[242,162,100,36],[458,252,100,36],[380,85,40,92],[380,273,40,92]],
    [[245,193,44,64],[511,193,44,64],[333,121,134,30],[333,299,134,30]]
   ][rand(3)];
  }
  if(id==='evasion'){s.limite=2700;puzzle(s)}
  if(id==='restaurant'){s.limite=2400;s.servis=0;s.but=7+s.n;order(s)}
 }
 function fx(s,type,x,y){s.fx={type,x,y,t:s.t,seq:(s.fx?.seq||0)+1}}
 function visee(s,x,y){
  const t=s.t;
  if(s.id==='flechettes')return {x:x+23*Math.sin(t*.102),y:y+18*Math.cos(t*.143)};
  return {x,y}
 }
 function cible(s){
  return {x:400+215*Math.sin(s.t*.041+s.round),y:120+35*Math.cos(s.t*.03)}
 }
 function lancer(s,x,y){
  if(s.tir||s.attente>s.t)return;
  const p=s.players[s.turn],id=s.id;
  const q=visee(s,x,y);
  let points=0,txt='';
  if(id==='flechettes'){
   const d=Math.hypot(q.x-400,q.y-225),n=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
   const secteur=n[Math.floor((Math.atan2(q.x-400,225-q.y)+Math.PI/20+2*Math.PI)*10/Math.PI)%20];
   points=d<10?50:d<22?25:d>185?0:secteur*(d>168?2:d>96&&d<111?3:1);
   txt=points===50?'Plein centre !':points? '+'+points:'Manqué';
  }else if(id==='basket'){
   const hoop=cible(s);
   points=dist(q,hoop)<19?3:dist(q,hoop)<42?2:0;
   txt=points?'Panier · +'+points:'Manqué';
   s.panier=hoop;
  }else{
   const offset=(x-400)*.57+33*Math.sin(s.t*.095);
   const courbe=(225-y)*.0015;
   s.tombe=pins.map(pin=>Math.abs(pin.x-offset-(pin.y-80)*courbe)<30+(pin.y-76)*.48);
   points=s.tombe.filter(Boolean).length;
   txt=points===10?'Strike !':points+' / 10';
   q.x=400+offset;q.y=90;
  }
  s.tir={...q,t:s.t,points,txt};s.attente=s.t+45;
 }
 function entree(s,i,x,y){
  const {id,players:a,t}=s,p=a[i];
  if(tour.includes(id)){if(i===s.turn)lancer(s,x,y);return}
  if(p.cd>t)return;
  if(id==='air-hockey'){p.tx=clamp(x,i?424:42,i?758:376);p.ty=clamp(y,42,408)}
  if(id==='badminton'){
   p.tx=clamp(x,i?440:34,i?766:360);
   const b=s.ball;
   if(t>=s.attente&&Math.abs(b.x-p.x)<85&&b.y>180&&b.y<386&&b.vx*(i?1:-1)>0){
    b.vx=(i?-1:1)*(5.7+(450-y)/160);b.vy=-Math.max(6,Math.min(10,6+y/100));b.hit=true;p.cd=t+8;
    fx(s,'frappe',b.x,b.y);
   }
  }
  if(id==='regate'||id==='parkour'){
   p.lane=clamp(Math.floor(x/266.67),0,2);
   if(id==='parkour'&&p.alt===0)p.vz=13;
  }
  if(id==='robots'){
   if(!p.hp)return;
   const d=Math.max(1,Math.hypot(x-p.x,y-p.y));
   p.face=Math.atan2(y-p.y,x-p.x);p.cd=t+10;
   p.tx=x;p.ty=y;
   s.balls.push({x:p.x,y:p.y,vx:11*(x-p.x)/d,vy:11*(y-p.y)/d,i,life:74});
  }
  if(id==='restaurant'||id==='evasion'){
   if(id==='evasion'&&s.t<s.fin)return;
   const n=id==='restaurant'?5:6,step=720/n;
   if(y<240||y>366||x<40||x>=760)return;
   const k=Math.floor((x-40)/step),suite=id==='restaurant'?s.commande:s.code;
   p.cd=t+4;
   if(k!==suite[s.index]){
    s.index=0;s.info='Réessaie';s.erreur=t+14;
    if(id==='evasion')s.fin=t+suite.length*16;
    else s.fin-=40;
    return;
   }
   s.info='';s.index++;p.score++;fx(s,'passe',x,y);
   if(s.index===suite.length){
    if(id==='restaurant'){if(++s.servis===s.but)s.win=-4;else order(s)}
    else if(s.round===3)s.win=-4;
    else{s.round++;puzzle(s)}
   }
  }
 }
 function bot(s,i,niveau=1){
  const erreur=[1.6,1,.48][niveau];
  const {id,players:a,t}=s,p=a[i],b=s.ball;
  if(tour.includes(id)){
   if(s.turn!==i||s.tir||t<s.fin-320)return;
   const q=id==='basket'?cible(s):{x:400,y:225};
   entree(s,i,q.x+(rand(90)-45)*erreur,q.y+(rand(70)-35)*erreur);
  }
  if(id==='air-hockey'){
   p.tx=b.x>360?clamp(b.x+21,429,745):675;
   p.ty=clamp(b.y+b.vy*4+(rand(29)-14)*erreur,45,405);
  }
  if(id==='badminton'){
   p.tx=clamp(b.x+b.vx*7,442,762);
   if(rand(9))entree(s,i,p.tx,rand(300)+80);
  }
  if(id==='regate'||id==='parkour'){
   const o=s.items[p.next];if(!o||o.d-p.z>180||!rand(6))return;
   if(o.type==='boost')p.lane=o.lane;
   else if(o.type==='jump'&&o.d-p.z<130&&!p.alt)p.vz=13;
   else if(o.type==='mur'&&o.lane===p.lane)p.lane=(p.lane+1+rand(2))%3;
  }
  if(id==='robots'){
   const q=a.filter(v=>v!==p&&v.hp).sort((u,v)=>dist(p,u)-dist(p,v))[0];
   if(q)entree(s,i,q.x+(rand(90)-45)*erreur,q.y+(rand(90)-45)*erreur);
  }
 }
 function step(s,rank){
  const {id,players:a,t,ball:b}=s;
  if(tour.includes(id)){
   if(!s.tir&&t>=s.fin)lancer(s,0,0);
   if(s.tir&&t>=s.attente){
    fx(s,s.tir.points?'but':'impact',s.tir.x,s.tir.y);
    a[s.turn].score+=s.tir.points;s.tir=null;s.panier=null;s.tombe=null;
    s.turn=(s.turn+1)%s.n;s.fin=t+360;
    if(!s.turn&&++s.round>s.manches)rank(s);
   }
   return;
  }
  if(id==='air-hockey'||id==='badminton'){
   a.forEach(p=>{p.vx=clamp(p.tx-p.x,-11,11);p.vy=clamp(p.ty-p.y,-11,11);p.x+=p.vx;p.y+=p.vy});
   if(t<s.attente)return;
   let goal=-1;
   if(id==='air-hockey'){
    for(let k=0;k<3;k++){
     b.x+=b.vx/3;b.y+=b.vy/3;
     if(b.y<26||b.y>424){b.vy*=-1;b.y=clamp(b.y,26,424)}
     if(b.x<26||b.x>774){
      if(Math.abs(b.y-225)<85){goal=b.x<400?1:0;break}
      b.vx*=-1;b.x=clamp(b.x,26,774)
     }
     for(const p of a){
      const d=dist(p,b);
      if(d<40){
       const nx=d?(b.x-p.x)/d:(p.x<400?1:-1),ny=d?(b.y-p.y)/d:0;
       const v=clamp(Math.hypot(b.vx,b.vy)+.3+.32*(p.vx*nx+p.vy*ny),5,16);
       Object.assign(b,{x:p.x+40*nx,y:p.y+40*ny,vx:v*nx,vy:v*ny});fx(s,'frappe',b.x,b.y)
      }
     }
    }
   }else{
    b.x+=b.vx;b.y+=b.vy;b.vy+=.27;
    if(b.y>=374||b.x<4||b.x>796)goal=b.x<400?1:0;
    if(Math.abs(b.x-400)<7&&b.y>270)goal=b.vx>0?1:0
   }
   if(goal>=0){
    a[goal].score++;fx(s,'but',b.x,b.y);
    if(a[goal].score===5)s.win=goal;
    if(id==='badminton')serve(s,1-goal);
    else{Object.assign(b,{x:400,y:225,vx:goal?5:-5,vy:rand(7)-3});s.attente=t+28}
   }
  }
  if(id==='regate'||id==='parkour')for(const [i,p] of a.entries()){
   p.x+=(p.lane-p.x)*.23;
   p.alt=Math.max(0,p.alt+p.vz);p.vz=p.alt?p.vz-1:0;
   p.z+=p.cd>t?2:p.boost>t?11:7;
   p.score=Math.floor(p.z/10);
   const o=s.items[p.next];
   if(o&&p.z>=o.d){
    p.next++;
    const align=Math.abs(p.x-o.lane)<.55;
    if(o.type==='boost'&&align)p.boost=t+39;
    if(o.type==='mur'&&align||o.type==='jump'&&p.alt<35){p.cd=t+22;fx(s,'impact',400,324)}
   }
   if(p.z>=9920&&s.win===null)s.win=i;
  }
  if(id==='robots'){
   const bloque=(x,y,r)=>s.walls.some(([u,v,w,h])=>x>=u-r&&y>=v-r&&x<=u+w+r&&y<=v+h+r);
   for(const p of a){
    const d=Math.max(1,dist(p,{x:p.tx,y:p.ty})/3.2);
    const x=clamp(p.x+(p.tx-p.x)/d,22,778),y=clamp(p.y+(p.ty-p.y)/d,22,428);
    if(!bloque(x,p.y,18))p.x=x;
    if(!bloque(p.x,y,18))p.y=y
   }
   s.balls=s.balls.filter(q=>{
    q.x+=q.vx;q.y+=q.vy;
    if(--q.life<=0||bloque(q.x,q.y,4)||q.x<0||q.y<0||q.x>800||q.y>450)return false;
    const p=a.find((p,j)=>j!==q.i&&p.hp&&dist(p,q)<21);
    if(!p)return true;
    p.hp--;a[q.i].score+=p.hp?1:4;fx(s,p.hp?'impact':'explosion',p.x,p.y);return false
   });
   if(a.filter(p=>p.hp).length<=1)s.win=a.some(p=>p.hp)?a.findIndex(p=>p.hp):-1;
  }
  if(id==='restaurant'&&t>=s.fin){order(s);s.erreur=t+18}
  if(t>=s.limite&&s.win===null){if(coop.includes(id))s.win=-2;else rank(s)}
 }
 function dessin(c,s,me){
  const {id,players:a,t,ball:b,tir:r}=s,white='#f6fbff',dark='#101c32',mint='#84f6cb',gold='#ffd564';
  const box=(x,y,w,h,f,r=0)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const circle=(x,y,z,f)=>{c.beginPath();c.arc(x,y,z,0,Math.PI*2);c.fillStyle=f;c.fill()};
  const line=(x,y,u,v,f,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=w;c.stroke()};
  const txt=(str,x,y,z=20,f=white)=>{c.font='bold '+z+'px system-ui';c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)};
  const poly=(ps,f)=>{c.fillStyle=f;c.beginPath();ps.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()};
  const ring=(x,y,r,f,w)=>{circle(x,y,r,f);circle(x,y,r-w,dark)};
  const pct=r?Math.min(1,(t-r.t)/23):0;
  box(0,0,800,450,dark);
  if(id==='bowling'){
   box(0,0,800,95,'#223456');box(0,67,800,7,mint);
   const proj=(x,z)=>[400+x*460/(z+320),90+345*(1-z/(z+290))];
   for(let j=-5;j<5;j++)poly([proj(j*40,0),proj(j*40,5200),proj(j*40+40,5200),proj(j*40+40,0)],j%2?'#e1ae77':'#f1c48b');
   for(const side of [-1,1])poly([proj(side*200,0),proj(side*200,5200),proj(side*242,5200),proj(side*242,0)],'#56657c');
   for(let i=0;i<10;i++){
    const p=pins[i],z=1330-(p.y-76)*6;
    const [x,y]=proj(p.x*3,z),k=460/(z+320);
    c.save();c.translate(x,y);c.scale(k,k);
    if(pct>.82&&s.tombe?.[i])c.rotate(Math.sign(p.x||1)*1.48);
    circle(0,-29,28,white);box(-13,-90,26,65,white);circle(0,-90,18,white);box(-14,-72,28,11,'#cc3045');c.restore()
   }
   const off=r?r.x-400:33*Math.sin(t*.095);
   const [x,y]=proj(off*3*pct,30+1100*pct*pct);const radius=38-23*pct;
   if(!r)line(400,370,400+off,165,'#713c48',5);
   circle(x+4,y+6,radius,'#23153060');circle(x,y,radius,colors[s.turn]);
   for(const [u,v] of [[-.35,-.3],[.08,-.46],[.22,-.07]])circle(x+radius*u,y+radius*v,radius*.095,dark)
  }
  if(id==='flechettes'){
   for(let i=0;i<20;i++){
    const a=i*Math.PI/10-Math.PI/2;
    for(const [rad,f] of [[185,i%2?'#258370':'#e35555'],[168,i%2?'#eee1c1':'#263442'],[111,i%2?'#258370':'#e35555'],[96,i%2?'#eee1c1':'#263442']]){
     c.fillStyle=f;c.beginPath();c.moveTo(400,225);c.arc(400,225,rad,a-Math.PI/20,a+Math.PI/20);c.fill()
    }
    txt([20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5][i],400+204*Math.cos(a),225+204*Math.sin(a),17)
   }
   circle(400,225,22,'#22735b');circle(400,225,10,'#f85252');
   const q=r||visee(s,400,225);
   if(r){line(q.x,q.y,q.x+39,q.y-45,white,5);circle(q.x+39,q.y-45,10,gold)}
   else{line(q.x-13,q.y,q.x+13,q.y,mint,4);line(q.x,q.y-13,q.x,q.y+13,mint,4)}
  }
  if(id==='basket'){
   box(0,300,800,150,'#bf8058');
   for(let i=0;i<12;i++)line(400+(i-6)*100,450,400+(i-6)*55,300,'#925636');
   const q=s.panier||cible(s);
   box(q.x-8,q.y,16,300-q.y,'#6a8a98');box(q.x-80,q.y-84,160,91,'#d7f0ff',8);
   box(q.x-40,q.y-54,80,54,'#ec673c');box(q.x-35,q.y-49,70,44,'#d7f0ff');
   for(let j=-4;j<=4;j++)line(q.x+j*10,q.y,q.x+j*6,q.y+50,white);
   box(q.x-46,q.y-4,92,9,'#fc5c30',4);
   const x=400+((r?.x||400)-400)*pct,y=386+((r?.y||386)-386)*pct-150*Math.sin(Math.PI*pct);
   const radius=34-16*pct;
   circle(x,y,radius,'#ff9941');line(x-radius,y,x+radius,y,'#823227',3);line(x,y-radius,x,y+radius,'#823227',3)
  }
  if(tour.includes(id)){
   box(16,16,137,45,dark,12);txt(Math.min(s.round,s.manches)+' / '+s.manches,84,38);
   if(r&&pct>.8){box(270,343,260,56,dark,14);txt(r.txt,400,371,27,gold)}
   else{box(650,16,128,45,dark,12);txt(Math.ceil((s.fin-t)/30)+' s',714,38)}
  }
  if(id==='air-hockey'){
   box(10,10,780,430,'#d4ebf3',24);box(16,16,768,418,'#183a55',20);
   line(400,16,400,434,white);ring(400,225,84,white,3);
   for(const [i,p] of a.entries()){
    box(i?780:6,140,14,170,colors[i],6);circle(p.x,p.y,28,colors[i]);circle(p.x,p.y,17,dark);circle(p.x,p.y,12,colors[i])
   }
   circle(b.x,b.y,14,white);circle(b.x,b.y,10,gold)
  }
  if(id==='badminton'){
   box(0,239,800,211,'#13776d');box(0,376,800,6,white);box(395,268,10,110,white);
   for(let i=0;i<13;i++)line(0,80+i*9,800,80+i*9,'#223950',5);
   a.forEach((p,i)=>{
    const x=p.x,dx=i?-1:1;
    for(const sign of [-1,1])line(x,321,x+sign*17,374,white,9);
    box(x-17,275,34,52,colors[i],9);circle(x,259,17,'#fac597');
    const y=p.cd>t?220:260;
    line(x,292,x+dx*40,y,'#ffcf99',8);line(x+dx*40,y,x+dx*56,y-22,white,4);
    ring(x+dx*60,y-31,20,colors[i],4)
   });
   poly([[b.x,b.y],[b.x-14,b.y-22],[b.x+14,b.y-22]],white);circle(b.x,b.y,7,gold)
  }
  if(id==='parkour'||id==='regate'){
   const p=a[me]||a[0],mer=id==='regate';
   box(0,0,800,450,mer?'#105074':'#263b60');box(0,0,800,116,mer?'#8fdbed':'#9774ae');circle(660,65,34,gold);
   for(let j=0;j<20;j++){const h=22+Math.sin(j*4)*17;box(j*40,116-h,41,h,mer?'#3a8b7c':'#492f61')}
   const pr=(lane,z,h=0)=>{const k=340/(340+z);return [400+(lane-1)*252*k,110+(268-h)*k,k]};
   for(let j=-.5;j<3;j++)line(...pr(j,0).slice(0,2),...pr(j,3000).slice(0,2),white,2);
   function slab(l,z,w,h,col){
    const [x,y,k]=pr(l,z),[u,v,m]=pr(l,z+70);
    poly([[x-w*k,y-h*k],[u-w*m,v-h*m],[u+w*m,v-h*m],[x+w*k,y-h*k]],white);
    box(x-w*k,y-h*k,w*2*k,h*k,col,2)
   }
   for(const o of s.items.slice().reverse()){
    const z=o.d-p.z;if(z<0||z>2700)continue;
    if(o.type==='boost'){const [x,y,k]=pr(o.lane,z,35);circle(x,y,24*k,gold);txt('»',x,y,30*k,dark)}
    else slab(o.type==='jump'?1:o.lane,z,o.type==='jump'?365:87,o.type==='jump'?38:90,o.type==='jump'?gold:'#f86657')
   }
   for(const [i,q] of a.entries()){
    if(i===me||q.z-p.z<20||q.z-p.z>1800)continue;
    const [x,y,k]=pr(q.x,q.z-p.z,q.alt+24);circle(x,y,21*k,colors[i]);txt(i+1,x,y,18*k,dark)
   }
   const x=400+(p.x-1)*252,y=376-p.alt;
   if(mer){poly([[x-41,y+17],[x,y-76],[x+41,y+17]],colors[me]);box(x-13,y-31,26,35,dark,8);line(x-23,y+17,x-42,y+63,white,5);line(x+23,y+17,x+42,y+63,white,5)}
   else{circle(x,y-76,16,white);box(x-17,y-60,34,40,colors[me],7);for(const j of [-1,1])line(x,y-20,x+j*16,y+Math.sin(t*.5)*7*j,white,7)}
   box(36,21,728,10,dark,5);box(36,21,728*Math.min(1,p.z/9920),10,mint,5);
   if(p.cd>t||p.boost>t)txt(p.cd>t?'Ralenti':'Turbo',400,64,26,dark)
  }
  if(id==='robots'){
   for(let x=0;x<800;x+=40)line(x,0,x,450,'#233a54');
   for(let y=0;y<450;y+=40)line(0,y,800,y,'#233a54');
   for(const [x,y,w,h] of s.walls){box(x,y,w,h,'#527597',8);box(x,y,w,8,'#92b9d1',4)}
   a.forEach((p,i)=>{
    if(!p.hp)return;
    const col=colors[i];
    line(p.x,p.y,p.x+29*Math.cos(p.face),p.y+29*Math.sin(p.face),col,9);
    box(p.x-18,p.y-18,36,36,col,9);box(p.x-12,p.y-9,24,10,dark,4);
    box(p.x-20,p.y-29,p.hp*8,4,mint);txt(i===me?'TOI':i+1,p.x,p.y+9,11,dark)
   });
   for(const q of s.balls)circle(q.x,q.y,5,colors[q.i])
  }
  if(coop.includes(id)){
   const cuisine=id==='restaurant',suite=cuisine?s.commande:s.code;
   const choix=cuisine?['🍞','🍅','🥬','🧀','🥕']:['◆','▲','●','✦','☾','✚'];
   const w=720/choix.length,voir=!cuisine&&s.fin>t;
   box(22,16,756,409,cuisine?'#45283a':'#202d49',22);
   txt(cuisine?'Service · '+s.servis+' / '+s.but:'Serrure '+s.round+' / 3',400,63,29);
   txt(cuisine?'Compose la commande de gauche à droite':voir?'Mémorise le code':'Reproduis le code',400,106,20,mint);
   suite.forEach((v,i)=>{
    const x=400+(i-(suite.length-1)/2)*84;
    box(x-36,134,72,72,i<s.index?'#277253':dark,10);
    txt(cuisine||voir||i<s.index?choix[v]:'?',x,170,36,cuisine?white:colors[v])
   });
   choix.forEach((v,i)=>{
    const x=40+w*i;
    box(x+5,240,w-10,126,voir?'#29354a':dark,14);
    txt(v,x+w/2,300,46,cuisine?white:colors[i])
   });
   if(s.erreur>t)txt('Réessaie',400,391,18,gold);
   else if(cuisine||voir)box(80,390,640*clamp((s.fin-t)/(cuisine?330:45+suite.length*16),0,1),7,gold,3)
  }
 }
 return {ids,tour,coop,init,entree,bot,step,dessin}
})();
