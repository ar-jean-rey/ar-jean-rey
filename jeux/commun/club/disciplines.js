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
 const carte=['🍔','🥤','☕','🍕','🥗','🍰'];
 const postes=carte.map((_,i)=>({x:300+i%3*100,y:i<3?201:277,service:i<3?141:337}));
 function client(q,t){
  q.aide=false;q.plat=rand(6);q.arrive=t;q.fin=t+565;q.ok=false;q.gain=0
 }
 function ouvrir(s){
  s.limite=3600;s.servis=0;s.serie=0;s.dernier=-999;s.phase=1;s.but=9+4*(s.n-1);s.pourboires=0;
  s.tables=seq(6,i=>{
   const q={x:i<3?92:708,y:105+i%3*132};
   client(q,i*63);return q
  });
  s.players.forEach((p,i)=>Object.assign(p,{x:245+i*85,y:133,main:null,route:[]}))
 }
 function cibleService(s,p,x,y,cmd){
  const destination=s.tables.findIndex(q=>dist(q,{x,y})<(s.aide?48:69));
  if(cmd!=='marche'&&destination>=0&&(p.cuit>s.t||p.route.length&&p.action!=null&&p.action<6)){
   p.livraison=destination;return
  }
  if(p.cuit>s.t)return;
  p.livraison=null;
  p.route=[];p.action=null;
  const near=cmd==='frappe',walk=cmd==='marche';
  const table=s.tables.reduce((best,q,i)=>dist(q,{x,y})<(best<0?(near?124:69):dist(s.tables[best],{x,y}))?i:best,-1);
  const k=postes.findIndex(q=>Math.abs(x-q.x)<51&&Math.abs(y-q.y)<(near?104:39));
  if(!walk&&table>=0){
   const q=s.tables[table];x=q.x<400?164:636;y=q.y;p.action=table+6
  }else if(!walk&&k>=0){
   x=postes[k].x;y=postes[k].service;p.action=k
  }
  x=clamp(x,148,652);y=clamp(y,62,416);
  if(x>230&&x<570&&y>147&&y<331){
   if(walk)return;
   y=y<239?141:337
  }
  if(!walk){
   const gauche=p.x+x<800,side=gauche?205:595;
   const milieu=v=>v>147&&v<331;
   if(milieu(p.y)&&milieu(y)&&Math.abs(p.x-x)>330){
    p.route.push({x:p.x,y:137},{x,y:137})
   }else if(milieu(p.y)&&!milieu(y))p.route.push({x:p.x,y});
   else if(!milieu(p.y)&&milieu(y))p.route.push({x,y:p.y});
   else if((p.y<=147&&y>=331)||(p.y>=331&&y<=147))p.route.push({x:side,y:p.y},{x:side,y})
  }
  p.route.push({x,y})
 }
 function service(s){
  s.phase=1+Math.min(2,Math.floor(s.servis*3/s.but));
  if(s.phase>=2&&!s.aide){
   s.aide={x:400,y:95};
   s.tables.forEach((q,i)=>q.y=90+i%3*98);
   for(const x of [92,708]){
    const q={x,y:384};client(q,s.t+20);s.tables.push(q)
   }
   for(const p of s.players)if(p.action>=6&&p.route.length)p.route.at(-1).y=s.tables[p.action-6].y;
  }
  if(s.aide){
   s.aide.x=400+125*Math.sin(s.t/48);
   if(s.t%150===0)for(const q of s.tables)if(!q.ok&&q.fin-s.t<180&&!q.aide){q.fin+=70;q.aide=true}
  }
  for(const q of s.tables)if(s.t>=q.fin){
   if(!q.ok)s.serie=0;
   client(q,s.t+40);q.fin-=(s.phase-1)*45
  }
  for(const p of s.players){
   if(p.cuit===s.t){
    p.main=p.plat;p.cuit=0;fx(s,'passe',p.x,p.y);
    const q=s.tables[p.livraison];p.livraison=null;
    if(q&&!q.ok&&q.plat===p.main)cibleService(s,p,q.x,q.y);
    else if(q)p.erreur=s.t+30
   }
   const dest=p.route[0];if(!dest)continue;
   const d=dist(p,dest);
   if(d>8){const pas=Math.min(d,8+(s.baskets128||0));p.x+=(dest.x-p.x)*pas/d;p.y+=(dest.y-p.y)*pas/d;continue}
   p.x=dest.x;p.y=dest.y;p.route.shift();
   if(p.route.length||p.action==null)continue;
   const k=p.action;p.action=null;
   if(k<6){
    p.main=null;p.plat=k;p.debut=s.t;p.cuit=s.t-2*(s.four128||0)+(s.phase===3?[31,10,14,24,16,9]:[34,12,16,36,19,15])[k];
   }else{
    const q=s.tables[k-6];
    if(q.ok||s.t<q.arrive+35||q.plat!==p.main){p.erreur=s.t+30;continue}
    p.main=null;p.score++;s.servis++;
    s.serie=s.t-s.dernier<240?Math.min(5,s.serie+1):1;s.dernier=s.t;
    q.gain=(q.fin-s.t>310?3:1)*s.serie;s.pourboires+=q.gain;
    if(s.serie===3)s.limite+=90;
    s.info=s.pourboires+' de pourboires';
    q.ok=true;q.fin=s.t+50;fx(s,'but',q.x,q.y);
    if(s.servis>=s.but){s.win=-4;return}
   }
  }
 }
 function puzzle(s){
  s.code=seq(3+s.round,()=>rand(6));s.index=0;s.fin=s.t+45+s.code.length*16;
 }
 function serve(s,side){
  s.ball={x:400,y:225,z:40,vx:side?5:-5,vy:0,age:0,duree:61};
  s.attente=s.t+25;
 }
 function init(s){
  const {id,players:a}=s;
  s.limite=1800;s.attente=0;
  a.forEach((p,i)=>{
   p.x=i?685:115;p.y=225;p.tx=p.x;p.ty=p.y;p.vx=p.vy=p.cd=0;
   p.lane=1;if(id==="regate"||id==="parkour")p.x=1;p.alt=0;p.vz=0;p.z=0;p.next=0;p.combo=0;
  });
  if(tour.includes(id)){s.fin=360;s.manches=id==='flechettes'?9:id==='bowling'?10:5;s.limite=id==='bowling'?38000:16000}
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
  if(id==='restaurant')ouvrir(s);
 }
 function fx(s,type,x,y){s.fx={type,x,y,t:s.t,seq:(s.fx?.seq||0)+1}}
 function cible(s){
  return {x:400+215*Math.sin(s.t*.041+s.round),y:120+35*Math.cos(s.t*.03)}
 }
 // Les bonus d'un strike ou d'un spare se complètent aux lancers suivants.
 function quilles(s,p){
  const n=s.tir.points;
  p.tours??=[];p.tours.push(n);
  let i=0,total=0;
  for(let f=0;f<10&&i<p.tours.length;f++){
   const a=p.tours[i],b=p.tours[i+1]||0,c=p.tours[i+2]||0;
   total+=a+b+(a===10||a+b===10?c:0);
   i+=a===10?1:2
  }
  p.score=total;
  const l=s.lancers??=[];l.push(n);
  const bonus=l[0]===10||l[0]+l[1]===10;
  const encore=s.round<10?l.length===1&&n<10:l.length===1||l.length===2&&bonus;
  const retrait=s.tombe.map((q,i)=>q||!!s.absentes?.[i]);
  s.absentes=encore&&!retrait.every(Boolean)?retrait:null;
  if(!encore)s.lancers=[];
  return encore
 }
 function lancer(s,x,y,origine=400,force=1){
  if(s.tir||s.attente>s.t)return;
  const p=s.players[s.turn],id=s.id;
  const q={x,y};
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
   const offset=(x-400)*.94;
   const courbe=(origine-x)*.0016*force;
   s.tombe=pins.map((pin,i)=>!s.absentes?.[i]&&Math.abs(pin.x-offset-(pin.y-80)*courbe)<(30+(pin.y-76)*.48)*(.55+.55*force));
   points=s.tombe.filter(Boolean).length;
   txt=points===10?'Strike !':s.absentes&&s.tombe.every((v,i)=>v||s.absentes[i])?'Spare !':points+' / 10';
   q.x=400+offset;q.y=90;
  }
  s.tir={...q,origine,force,t:s.t,points,txt};s.attente=s.t+45;
 }
 function entree(s,i,x,y,cmd,power=1){
  const {id,players:a,t}=s,p=a[i];
  if(tour.includes(id)){if(i===s.turn)lancer(s,x,y,Number.isFinite(cmd)?clamp(cmd,190,610):400,clamp(power,0,1));return}
  if(p.cd>t)return;
  if(id==='air-hockey'){p.tx=clamp(x,i?424:42,i?758:376);p.ty=clamp(y,42,408)}
  if(id==='badminton'){
   if(cmd!=='frappe'){p.tx=clamp(x,i?435:38,i?762:365);p.ty=clamp(y,42,408)}
   const b=s.ball;
   if(cmd!=='marche'&&t>=s.attente&&dist(b,p)<103&&b.age>=22&&b.vx*(i?1:-1)>0){
    const cibleY=clamp(225+(b.y-p.y)*3+(p.y-225)*.5,50,400);
    const duree=clamp(Math.round(Math.abs((i?85:715)-b.x)/10),38,65);
    Object.assign(b,{vx:((i?85:715)-b.x)/duree,vy:(cibleY-b.y)/duree,age:0,duree});
    p.cd=t+7;fx(s,'frappe',b.x,b.y);
   }
  }
  if(id==='regate'||id==='parkour'){
   p.lane=clamp(Math.floor(x/266.67),0,2);
   if(id==='parkour'&&cmd!=='voie'&&p.alt===0)p.vz=13;
  }
  if(id==='robots'){
   if(!p.hp)return;
   const d=Math.max(1,Math.hypot(x-p.x,y-p.y));
   p.face=Math.atan2(y-p.y,x-p.x);p.cd=t+10;
   p.tx=x;p.ty=y;
   s.balls.push({x:p.x,y:p.y,vx:11*(x-p.x)/d,vy:11*(y-p.y)/d,i,life:74});
  }
  if(id==='restaurant')return cibleService(s,p,x,y,cmd);
  if(id==='evasion'){
   if(s.t<s.fin)return;
   const n=6,step=720/n;
   if(y<240||y>366||x<40||x>=760)return;
   const k=Math.floor((x-40)/step),suite=s.code;
   p.cd=t+4;
   if(k!==suite[s.index]){
    s.index=0;s.info='Réessaie';s.erreur=t+14;
    s.fin=t+suite.length*16;
    return;
   }
   s.info='';s.index++;p.score++;fx(s,'passe',x,y);
   if(s.index===suite.length){
    if(s.round===3)s.win=-4;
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
   p.vitesse=[3,5,8][niveau];
   p.tx=b.x>[590,510,400][niveau]?clamp(b.x+28,429,745):680;
   if(t>=(p.reagit||0)){p.reagit=t+[24,15,7][niveau];p.ecart=(Math.random()-.5)*[190,108,48][niveau]}
   p.ty=clamp(b.y+b.vy*[0,1,3][niveau]+p.ecart,45,405);
  }
  if(id==='badminton'){
   if(b.vx<0){p.rate=false;p.tx=630;p.ty=225;return}
   p.vitesse=[2.6,4.2,7][niveau];
   if(b.age<[21,14,8][niveau])return;
   p.tx=clamp(b.x+b.vx*8,460,745);p.ty=clamp(b.y+b.vy*7+Math.sin(t*.13)*57*erreur,44,406);
   if(!p.rate&&dist(b,p)<80){
    if(rand(100)<[55,35,14][niveau])p.rate=true;
    else entree(s,i,0,0,'frappe')
   }
   if(b.age<15)p.rate=false;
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
    const joueur=a[s.turn];
    let continuer=false;
    if(id==='bowling')continuer=quilles(s,joueur);
    else if(id==='flechettes'&&s.cible128){
     if(joueur.score+s.tir.points<=s.cible128)joueur.score+=s.tir.points;
     if(joueur.score===s.cible128)s.win=s.turn
    }else joueur.score+=s.tir.points;
    s.tir=null;s.panier=null;s.tombe=null;
    if(continuer){s.fin=t+360;return}
    if(s.win!==null)return;
    s.turn=(s.turn+1)%s.n;s.fin=t+360;
    if(!s.turn&&++s.round>s.manches)rank(s);
   }
   return;
  }
  if(id==='air-hockey'||id==='badminton'){
   a.forEach(p=>{const v=p.vitesse||11;p.vx=clamp(p.tx-p.x,-v,v);p.vy=clamp(p.ty-p.y,-v,v);p.x+=p.vx;p.y+=p.vy});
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
    b.x+=b.vx;b.y+=b.vy;b.age++;
    b.z=42*(1-b.age/b.duree)+64*Math.sin(Math.PI*b.age/b.duree);
    if(b.age>=b.duree)goal=b.x<400?1:0;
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
  if(id==='restaurant')service(s);
  if(t>=s.limite&&s.win===null){if(coop.includes(id))s.win=-2;else rank(s)}
 }
 function dessin(c,s,me,drag){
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
    if(s.absentes?.[i])continue;
    const p=pins[i],z=1330-(p.y-76)*6;
    const [x,y]=proj(p.x*3,z),k=460/(z+320);
    c.save();c.translate(x,y);c.scale(k,k);
    if(s.tombe?.[i]){
     const chute=clamp((t-r.t-17-(185-p.y)/30)/10,0,1),dir=Math.sign(p.x||1);
     c.translate(dir*chute*42,-Math.sin(Math.PI*chute)*27);c.rotate(dir*chute*1.52)
    }
    circle(0,-29,28,white);box(-13,-90,26,65,white);circle(0,-90,18,white);box(-14,-72,28,11,'#cc3045');c.restore()
   }
   const off=r?r.x-400:0;
   const [x,y]=proj(off*3*pct+((r?.origine??400)-400)*1.4*pct*(1-pct)+((r?.origine??drag?.sx??400)-400)*.76*(1-pct),30+1100*pct*pct);const radius=38-23*pct;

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
   const q=r?{x:400+(r.x-400)*pct,y:386+(r.y-386)*pct}:drag?.valid?drag:{x:400,y:379};
   // Pointe, fût strié, tige et ailettes.
   c.save();c.translate(q.x,q.y);
   c.rotate(r?Math.PI*.79*pct:drag?.valid?-.28:0);
   const accent=colors[s.turn];
   poly([[0,-1],[-2,16],[2,16]],'#f6f7fc');
   box(-5,14,10,32,'#172337',4);box(-3,15,6,29,'#c7d7e5',3);
   for(let j=0;j<5;j++)box(-4,19+j*5,8,2,'#54667e',1);
   box(-2,44,4,22,white);
   for(const side of [-1,1]){
    poly([[0,50],[side*12,63],[side*13,81],[0,73]],accent);
    poly([[0,56],[side*8,65],[0,71]],'#21334f')
   }
   box(-1,53,2,23,white);c.restore()
  }
  if(id==='basket'){
   box(0,300,800,150,'#bf8058');
   for(let i=0;i<12;i++)line(400+(i-6)*100,450,400+(i-6)*55,300,'#925636');
   const q=s.panier||cible(s);
   box(q.x-8,q.y,16,300-q.y,'#6a8a98');box(q.x-80,q.y-84,160,91,'#d7f0ff',8);
   box(q.x-40,q.y-54,80,54,'#ec673c');box(q.x-35,q.y-49,70,44,'#d7f0ff');
   for(let j=-4;j<=4;j++)line(q.x+j*10,q.y,q.x+j*6,q.y+50,white);
   box(q.x-46,q.y-4,92,9,'#fc5c30',4);
   const x=drag?.valid?drag.x:400+((r?.x??400)-400)*pct,y=drag?.valid?drag.y:386+((r?.y??386)-386)*pct-100*Math.sin(Math.PI*pct);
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
   box(0,0,800,450,'#143851');box(22,22,756,406,'#13776d');
   for(const x of [22,85,294,506,715,778])line(x,22,x,428,white,3);
   for(const y of [22,54,396,428])line(22,y,778,y,white,3);
   line(22,225,294,225,white);line(506,225,778,225,white);
   line(407,18,407,434,'#123b48',10);line(400,15,400,435,white,5);
   for(let y=22;y<430;y+=12)line(393,y,407,y,white,2);
   a.forEach((p,i)=>{
    const dx=i?-1:1,hit=p.cd>t,reach=dist(p,b)<103&&b.age>=22&&b.vx*dx<0;
    if(reach){c.beginPath();c.arc(p.x,p.y,44,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=4;c.stroke()}
    circle(p.x+5,p.y+5,24,'#0b394a');circle(p.x,p.y,23,colors[i]);circle(p.x,p.y,14,'#fac597');
    const y=p.y+(hit?12:-25);
    line(p.x,p.y-14,p.x+dx*35,y,white,6);ring(p.x+dx*47,y,16,colors[i],4)
   });
   circle(b.x,b.y,10,'#083d43');
   const h=Math.min(b.z*.46,b.y-14);

   poly([[b.x,b.y-h],[b.x-15*Math.sign(b.vx),b.y-h-11],[b.x-15*Math.sign(b.vx),b.y-h+10]],white);
   circle(b.x,b.y-h,7,gold)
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
  if(id==='restaurant'){
   // Illustrations communes au comptoir, aux assiettes et au plateau.
   function plat(k,x,y,taille=1){
    c.save();c.translate(x,y);c.scale(taille,taille);
    const rouge='#cf4533',pain='#ef9938',vert='#41895f';
    if(k===0){
     box(-20,5,40,11,pain,6);box(-22,0,44,9,'#6e3629',4);
     poly([[-21,0],[1,8],[21,-2]],gold);box(-22,-7,44,7,vert,4);
     box(-20,-17,40,13,'#ffb74d', [13,13,3,3]);
     for(let i=-1;i<=1;i++)circle(i*9,-11+i%2*2,1.5,white)
    }else if(k===1){
     line(5,-9,10,-23,rouge,4);line(10,-23,17,-23,rouge,4);
     poly([[-15,-13],[15,-13],[11,19],[-11,19]],rouge);
     box(-17,-15,34,6,'#513638',3);circle(0,3,7,white);circle(0,3,4,pain)
    }else if(k===2){
     circle(14,3,9,'#945031');circle(14,3,5,'#fff0c8');
     box(-17,-9,32,25,'#925033',8);box(-16,-11,30,9,'#492717',5);
     for(const i of [-6,4])line(i,-15,i+2,-21,'#b28263',3)
    }else if(k===3&&s.phase<3){
     poly([[-22,-11],[21,-11],[0,21]],'#ea9124');box(-23,-17,46,9,'#bc5d25',4);
     for(const [u,v] of [[-9,-5],[8,-4],[0,7]])circle(u,v,4,rouge)
    }else if(k===3&&s.phase===3){
     box(-21,-14,42,29,'#e5a945',9);box(-16,-11,32,8,vert,4);box(-11,1,24,6,rouge,2)
    }else if(k===4){
     for(let i=0;i<5;i++)circle(-14+7*i,-5-i%2*5,8,i%2?vert:'#84ac3c');
     circle(-9,-7,5,rouge);circle(8,-5,4,rouge);box(-21,-1,42,18,'#257d83',[2,2,17,17])
    }else if(s.phase===3){
     poly([[-13,0],[13,0],[0,22]],'#c98043');
     circle(-6,-5,10,'#ffd9a8');circle(6,-6,10,'#ffa1b4');circle(0,-16,9,'#73bcaa')
    }else{
     box(-18,-6,36,22,'#ac5636',4);box(-18,3,36,5,'#f8cb77');box(-19,-8,38,7,'#f18c91',4);circle(0,-12,6,rouge)
    }
    c.restore()
   }
   box(0,0,800,450,'#cb9566');
   for(let j=0;j<12;j++)for(let k=0;k<11;k++)box(80*k-40*(j%2),40*j,78,38,(k+j)%2?'#e1ac79':'#eab782',2);
   box(0,0,800,43,'#193d3b');
   txt(['Matin','Midi','Soir'][s.phase-1]+'   '+s.servis+' / '+s.but,111,22,22,white);
   txt('Pourboires  '+s.pourboires,351,22,20,gold);
   if(s.aide){
    circle(s.aide.x,83,16,'#23695b');circle(s.aide.x,76,10,'#edb68d');box(s.aide.x-12,61,24,10,white,5);
    txt('Aide · les clients patientent',402,112,15,dark)
   }
   txt(s.serie>1?'Série ×'+s.serie:'',559,22,20,mint);
   txt(Math.max(0,Math.ceil((s.limite-t)/30))+' s',721,22,21,white);
   box(242,164,316,159,'#784a41',19);box(242,155,316,159,'#234254',19);
   if(s.phase===3)box(216,141,368,12,'#f8eab9',6);
   const moi=a[me]||a[0],choix=moi.main??(moi.cuit>t?moi.plat:moi.action<6?moi.action:null);
   postes.forEach((q,i)=>{
    box(q.x-45,q.y-37,90,67,choix===i?mint:'#fff0c8',10);plat(i,q.x,q.y-13,.89);
    txt(['Burger','Soda','Café',s.phase===3?'Tacos':'Pizza','Salade',s.phase===3?'Glace':'Gâteau'][i],q.x,q.y+17,15,dark)
   });
   s.tables.forEach((q,i)=>{
    const l=q.x<400?-1:1,age=t-q.arrive;
    box(q.x+l*60-18,q.y-18,36,40,'#693b40',10);
    if(age>=0){
     const x=q.x+l*(60+68*Math.max(0,1-age/35));
     circle(x,q.y,21,colors[i]);circle(x,q.y-5,14,'#713727');circle(x-l*4,q.y-3,11,'#fac597')
    }
    const match=age>=0&&!q.ok&&choix===q.plat;
    circle(q.x,q.y+5,43,'#9b5b40');circle(q.x,q.y,43,match?mint:'#fff0d4');circle(q.x,q.y,32,match?'#d9fff0':white);
    if(age<0)return;
    if(q.ok)txt('+'+q.gain,q.x,q.y,24,'#14754f');else plat(q.plat,q.x,q.y,1.15);
    if(!q.ok){
     box(q.x-40,q.y+48,80,7,dark,3);
     box(q.x-40,q.y+48,80*clamp((q.fin-t)/(q.fin-q.arrive-35),0,1),7,q.fin-t>135?mint:'#fa6464',3)
    }
    if(moi.livraison===i||moi.action===i+6){circle(q.x-l*33,q.y-26,15,dark);txt('✓',q.x-l*33,q.y-26,17,mint)}
   });
   a.forEach((p,i)=>{
    circle(p.x,p.y+4,23,dark);circle(p.x,p.y,21,colors[i]);circle(p.x,p.y-3,13,'#ab6947');
    for(let j=-1;j<2;j++)circle(p.x+j*10,p.y-13,9,white);
    txt(i===me?'TOI':i+1,p.x,p.y+10,11,dark);
    if(p.main!=null||p.cuit>t){
     circle(p.x+30,p.y-10,19,white);plat(p.main??p.plat,p.x+30,p.y-10,.71);
     if(p.cuit>t){box(p.x+9,p.y+11,42,7,dark,3);box(p.x+9,p.y+11,42*(t-p.debut)/(p.cuit-p.debut),7,mint,3)}
    }
    if(p.erreur>t)txt('!',p.x,p.y-33,24,'#962330')
   })
  }
  if(id==='evasion'){
   const suite=s.code,choix=['◆','▲','●','✦','☾','✚'];
   const w=720/choix.length,voir=s.fin>t;
   box(22,16,756,409,'#202d49',22);
   txt('Serrure '+s.round+' / 3',400,63,29);
   txt(voir?'Mémorise le code':'Reproduis le code',400,106,20,mint);
   suite.forEach((v,i)=>{
    const x=400+(i-(suite.length-1)/2)*84;
    box(x-36,134,72,72,i<s.index?'#277253':dark,10);
    txt(voir||i<s.index?choix[v]:'?',x,170,36,colors[v])
   });
   choix.forEach((v,i)=>{
    const x=40+w*i;
    box(x+5,240,w-10,126,voir?'#29354a':dark,14);
    txt(v,x+w/2,300,46,colors[i])
   });
   if(s.erreur>t)txt('Réessaie',400,391,18,gold);
   else if(voir)box(80,390,640*clamp((s.fin-t)/(45+suite.length*16),0,1),7,gold,3)
  }
 }
 return {ids,tour,coop,puzzle,init,entree,bot,step,dessin}
})();
