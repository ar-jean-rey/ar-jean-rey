const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const read=f=>fs.readFileSync(f,'utf8');
const max=JSON.parse(read('script.js').match(/const capacitesClub = (.*);/)[1]);
assert.deepEqual(max,JSON.parse(read('supabase/extension120.sql').match(/limite:=\('(.*?)'/)[1]));
const {a,b}=vm.runInNewContext(read('jeux/commun/club/disciplines.js')+read('jeux/commun/club/moteur.js')+read('jeux/commun/club/scene.js')+';({a:ArcadeClub,b:SceneClub})',{MathChess:require('../jeux/echecs/chess-engine.js')});
const c=new Proxy({save(){},restore(){},translate(){},rotate(){},scale(){},createLinearGradient:()=>({addColorStop(){}})},{get:(t,k)=>t[k]||((...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),k)})});
for(const [id,n] of Object.entries(max)){
 const s=a.start(id,n);
 for(let t=0;t<3800&&s.win===null;t++){
  if(t%13===0)for(let i=0;i<n;i++)a.input(s,i,(t*37+i*21)%801,(t*7+i*19)%451);
  a.step(s);
  if(t%100===0)b.draw(c,s,n-1)
 }
 b.draw(c,s,0);assert.equal(s.players.length,n);
 if(!a.turns.includes(id)&&id!=='croquis')assert.notEqual(s.win,null,id)
}
for(const course of ['parkour','regate']){
 const etat=a.start(course,2);
 a.input(etat,0,50,240,'voie');
 assert.equal(etat.players[0].lane,0);
 assert.equal(etat.players[0].vz,0);
 a.input(etat,0,50,240,'saut');
 assert.equal(etat.players[0].vz,course==='parkour'?13:0)
}
let s=a.start('morpion',2);
for(let i=0;i<5;i++)a.input(s,i%2,270+Math.floor(i/2)*130,90+i%2*130);
assert.equal(s.win,0);
s=a.start('echecs',2);
for(const y of [350,250])a.input(s,0,425,y);
assert.equal(s.turn,1);
s=a.start('flotte',2);
for(let i=0;i<2;i++)a.input(s,i,0,0,'ready');
for(let k=0;k<64;k++)if(s.fleets[1][k])a.input(s,0,225+k%8*50,50+(k>>3)*50);
assert.equal(s.win,0);
console.log('35 modes simulés à capacité maximale, dessins et coups vérifiés');
for(const id of ['billard','mini-golf']){
 const power=p=>{
  const g=a.start(id,2);
  a.input(g,0,490,225,null,p);
  assert(g.rolling);
  return (g.balls[0]||g.players[0]).vx
 };
 assert(power(1)>4*power(.1))
}
for(let n=2;n<=4;n++){
 const f=a.start('mini-foot',n);
 assert.equal(f.team.length,14);
 assert.equal(f.ball.x,400);assert.equal(f.ball.vx,0);
 const start=f.turn;
 a.input(f,start,400,225,start?6:13,1);assert(!f.rolling);
 a.input(f,start,400,225,start?10:3,.12);assert(f.rolling);
 for(let t=0;t<500&&f.rolling;t++)a.step(f);
 assert(!f.rolling);assert.equal(f.turn%2,1-start);
 for(let goal=1;goal<=3;goal++){
   const ancienne=f.disposition;
   Object.assign(f.ball,{x:783,y:225,vx:15,vy:0});f.rolling=true;
   for(let j=0;j<4&&f.rolling;j++)a.step(f);
   assert.notEqual(f.disposition,ancienne);
   assert.equal(f.players[0].score,goal);assert.equal(f.ball.x,400);
   assert.equal(f.win,goal===3?0:null)
 }
}
s=a.start('flotte',2);
s.fleets[0]=[4,4,4,4,0,0,0,0,3,3,3,0,0,0,0,0,2,2,...Array(46).fill(0)];
a.input(s,0,425,250);
assert.equal(s.fleets[0][36],4);
a.input(s,0,0,0,'rotate');
assert.equal(s.fleets[0][60],4);
a.input(s,0,0,0,'ready');
const snapshot=s.fleets[0].join();
a.input(s,0,0,0,'random');assert.equal(s.fleets[0].join(),snapshot);
assert.equal(Object.keys(s.shots[0]).length,0);
a.input(s,1,0,0,'ready');a.input(s,0,225,50);
assert.equal(Object.keys(s.shots[0]).length,1);
console.log("Charge, placement naval, équipes, alternance et fin à 3 buts validés");
s=a.start('mini-foot',2);s.turn=0;
Object.assign(s.team[6],{x:335,y:225});
Object.assign(s.team[4],{x:479,y:225});
Object.assign(s.team[13],{x:580,y:110});
a.input(s,0,410,225,6,.47);
for(let t=0;t<200&&s.rolling;t++)a.step(s);
assert.equal(s.receiver,4);assert.equal(s.turn,0);assert.equal(s.fx.type,'passe');
a.input(s,0,420,225,6,.5);assert(!s.rolling);
a.input(s,0,780,180,4,.65);assert(s.rolling);assert.equal(s.receiver,null);
s=a.start('mini-golf',2);
assert.equal(a.courses.length,50);
for(let i=0;i<a.courses.length;i++){
 s.round=i+1;a.course(s);b.draw(c,s,0);
 const m=a.courses[i],p=s.players[0];
 if(m.tunnel){
  p.x=m.tunnel[0];p.y=m.tunnel[1];a.terrain(s,p);assert(p.tunnel);
  for(let n=0;n<17;n++)a.terrain(s,p);
  assert.equal(p.x,m.tunnel[2]);assert.equal(p.tunnel,0)
 }
 if(m.portal){
  p.vx=p.vy=0;p.x=m.portal[0];p.y=m.portal[1];a.terrain(s,p);a.terrain(s,p);
  assert.equal(p.x,m.portal[2])
 }
 if(m.water){
  p.x=m.water[0][0]+16;p.y=m.water[0][1]+16;a.terrain(s,p);assert.equal(p.x,86);assert.equal(p.vx,0)
 }
 if(m.trees){
  p.x=m.trees[0][0];p.y=m.trees[0][1];p.vx=10;a.terrain(s,p);assert(p.vx<9)
 }
}
console.log("Passes, 50 parcours, tunnels, portails, eau et sapins OK");
for(const id of a.extension.ids){
 let state=a.start(id,2);
 for(let t=0;t<3800&&state.win===null;t++){
  for(let i=0;i<2;i++){
   if(id==='restaurant'){
    const p=state.players[i],q=state.tables[i];
    if(!p.route.length&&!q.ok&&state.t>=q.arrive+35&&!(p.cuit>state.t)){
     if(p.main===q.plat)a.input(state,i,q.x,q.y);
     else a.input(state,i,300+q.plat%3*100,q.plat<3?201:277)
    }
   }else if(id==='evasion'){
    const suite=state.commande||state.code;
    const width=720/(state.code?6:5);
    if(i===t%2)a.input(state,i,40+width*(suite[state.index]+.5),300)
   }else if(t%5===0)a.extension.bot(state,i,i+1)
  }
  a.step(state);
  if(t===45)state=JSON.parse(JSON.stringify(state))
 }
 assert.notEqual(state.win,null,id);
 if(a.extension.coop.includes(id))assert.equal(state.win,-4,id);
 if(a.extension.tour.includes(id))assert.equal(state.round,state.manches+1,id);
 assert(state.players.every(p=>Number.isFinite(p.score)),id)
}
s=a.start('bowling',2);
a.input(s,1,400,225);assert(!s.tir);
a.input(s,0,400,162,400,1);assert.equal(s.tir.points,10);
for(let t=0;t<45;t++)a.step(s);
assert.equal(s.players[0].score,10);assert.equal(s.turn,1);
console.log('Dix fins de partie, coopération, reprise réseau et strike vérifiés.');
s=a.start('badminton',2);
a.input(s,0,180,160,'marche');
for(let t=0;t<66;t++)a.step(s);
assert.equal(s.players[0].x,180);assert.equal(s.players[0].y,160);
assert(s.ball.vx<0);a.input(s,0,180,160,'frappe');assert(s.ball.vx>0);
s=a.start('air-hockey',2);
a.extension.bot(s,1,1);assert.equal(s.players[1].vitesse,5);
s=a.start('flechettes',2);
a.input(s,0,400,225);assert.equal(s.tir.points,50);
s=a.start('restaurant',1);
for(let t=0;t<40;t++)a.step(s);
a.input(s,0,92,105);
for(let t=0;t<30;t++)a.step(s);
assert.equal(s.servis,0);
console.log('Badminton, air hockey, lancer centré et service à vide vérifiés.');
s=a.start('restaurant',1);
for(let t=0;t<42;t++)a.step(s);
const plat=s.tables[0].plat;
a.input(s,0,300+(plat%3)*100,plat<3?201:277);
a.input(s,0,92,105);
assert.equal(s.players[0].livraison,0);
for(let t=0;t<230;t++)a.step(s);
assert.equal(s.servis,1);assert.equal(s.players[0].main,null);
assert(s.pourboires>0);
console.log("Livraison programmée pendant la préparation OK");
{
 const f=a.start('mini-foot',2);
 a.penalty(f);
 const t=f.turn;
 a.input(f,t,0,0,'droite');
 a.input(f,t,t?0:800,225,f.receiver,.83);
 assert(f.rolling);a.step(f);assert.notEqual(f.ball.vy,0);
 for(let i=0;i<80&&f.rolling;i++)a.step(f);
 assert(!f.rolling);assert.equal(f.turn,1-t);
 const g=a.start('mini-golf',2);
 g.round=21;a.course(g);a.step(g);const y=g.walls[0][1];a.step(g);assert.notEqual(g.walls[0][1],y);
 const b=a.start('billard',2);
 a.input(b,0,0,0,'gauche');a.input(b,0,450,225,null,.6);a.step(b);assert(b.balls[0].vy<0);
 const d=a.start('restaurant',1);
 d.servis=4;a.step(d);assert.equal(d.tables.length,8);assert(d.aide);
}
for(const side of [0,1]){
 const p=a.start('mini-foot',2);p.turn=side;a.penalty(p);
 a.input(p,side,side?0:800,172,p.receiver,.8);
 for(let i=0;i<80&&p.rolling;i++)a.step(p);
 assert.equal(p.players[side].score,1);
}
for(const [x,expected] of [[400,300],[0,0]]){
 const z=a.start('bowling',2);
 for(let n=0;n<45&&z.win===null;n++){
  a.input(z,z.turn,x,162,400,1);
  for(let t=0;t<45;t++)a.step(z)
 }
 assert.equal(z.win,-1);assert.equal(z.players[0].score,expected);
 assert.equal(z.players[0].tours.length,x?12:20)
}
console.log('Bowling · partie parfaite à 300 et vingt lancers manqués vérifiés.');
assert.deepEqual(max,JSON.parse(read('supabase/salons128.sql').match(/caps constant jsonb:='(.*?)'/)[1]));
for(let i=0;i<a.tactiques.length;i++){
 const z=a.start('mini-foot',2);z.choix128=i;a.formation(z);
 assert.equal(z.team.length,14);assert.equal(z.team[6].x,342);
 for(const p of z.team)for(const q of z.team)if(p!==q)assert(a.dist(p,q)>=42);
}
const cible128=a.start('flechettes',2);
cible128.cible128=301;cible128.players[0].score=252;
a.input(cible128,0,400,225);
for(let t=0;t<45;t++)a.step(cible128);
assert.equal(cible128.players[0].score,252);
cible128.players[1].score=251;a.input(cible128,1,400,225);
for(let t=0;t<45;t++)a.step(cible128);
assert.equal(cible128.win,1);
