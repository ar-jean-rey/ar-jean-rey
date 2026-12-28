const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
const read=f=>fs.readFileSync(f,"utf8");
const {GAMES,objectifsJeux}=vm.runInNewContext(read("jeux.js")+read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+";({GAMES,objectifsJeux})");
for(const g of GAMES.filter(g=>g.dossier)){
 const h=read("jeux/"+g.dossier+"/index.html");
 assert(h.includes("viewport") && h.includes("commun/confort.js") && h.includes("commun/outils.js"),g.name);
 assert(objectifsJeux[g.dossier]);
}
function model(id){
 let result;
 vm.runInNewContext(read("jeux/"+id+"/jeu.js"),{window:{},aventure(_,init,keys,fn){
  const s={...init,stats:[0,0,0],won:0};
  const args={s,keys:{},msg(){},end(){s.won++},save(){}};
  result={...args,...fn(args)}
 }});
 return result
}
const mine=model("geode");
for(let tier=0;tier<4;tier++){
 const move=mine.press;
 while(mine.s.y<2+tier*9)move("ArrowDown");
 while(mine.s.x>0)move("ArrowLeft");
 while(mine.s.bag[tier]<6&&mine.s.x<43)move("ArrowRight");
 assert(mine.s.bag[tier]>=6);move("Space");
}
assert(mine.s.won===1);
mine.s.stone=4;mine.press("KeyL");assert.equal(mine.s.lights.length,1);
mine.press("KeyL");assert.equal(mine.s.stone,4);
const night=model("veille");
const rows=JSON.parse(read("jeux/veille/jeu.js").match(/const map=(.*);/)[1]);
const partitions=JSON.parse(read("jeux/veille/jeu.js").match(/const partitions=(.*);/)[1]);
for(const level of JSON.parse(read("jeux/veille/jeu.js").match(/const sets=(.*);/)[1])){
const blocked=partitions[night.s.floor].map(pair=>pair.join(","));
const seen=new Set(["1,1"]);
for(const p of seen){
 let [x,y]=p.split(",").map(Number);
 for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(rows[b][a]==="."&&!blocked.includes(a+","+b))seen.add(a+","+b);
}
 for(const [x,y] of [...level,[13,11]]){
  assert(seen.has(x+","+y));night.s.x=x+.5;night.s.y=y+.5;night.tick();
 }
 const code=["QEQ","EEQ","EQE"][night.s.floor];
 night.press(code[0]==="Q"?"KeyE":"KeyQ");night.tick();
 assert.equal(night.s.found.length,3);
 for(const key of code)night.press("Key"+key);
 night.tick();
}
assert.equal(night.s.won,1);
const islands=model("brise");
assert.equal(islands.s.level,0);
for(let i=0;i<500;i++)islands.tick(i);
assert.equal(islands.s.stats[0],0);
console.log("Forge, accès aux clés et aux sorties, départ des îles et structure mobile vérifiés");
// Validation de chaque traversée avec les mêmes collisions et vitesses que le jeu.
const platform=read("jeux/brise/jeu.js").replace("return {defis:", "return {position:()=>({x,y,vy,air,blocks}),defis:");
let sim,runState,clock=0;
vm.runInNewContext(platform,{aventure(id,init,_,fn){
 runState={...init,stats:[0,0,0],won:0};
 const keys={};sim={keys,...fn({keys,s:runState,save(){},msg(){},end(){runState.won++}})}
}});
for(let world=0;world<3;world++)for(let level=0;level<6;level++){
 assert.equal(runState.world,world);
 for(let i=1;i<=11;i++){
  const block=sim.position().blocks[i],target=block.x+(i===11?88:52);
  let ok=false;
  for(let tries=0;tries<360;tries++){
   let {x,y,air,vy}=sim.position();
   if(x>=target-4&&y===block.y&&!air&&i!==11){ok=true;break}
   sim.keys.ArrowRight=x<target-4;
   if(i<11)sim.press("KeyF");
   if(tries===0||i===11&&x<block.x&&!air||air===1&&vy>1)sim.press("Space");
   if(level===5&&i===11)sim.press("KeyF");
   sim.tick(++clock);
   if(runState.level!==level||runState.won){ok=true;break}
  }
  assert(ok,JSON.stringify([level,i,sim.position().x,sim.position().y]));
 }
}
assert.equal(runState.won,1);
console.log("Dix-huit îles traversées et mission finale validée.");

const camp=model("geode");
camp.s.stone=1;
camp.press("KeyC");camp.press("ArrowUp");
assert.equal(camp.s.cells[0][20],-2);
camp.press("ArrowUp");assert.equal(camp.s.stone,1);
camp.s.bag[0]=3;camp.press("KeyA");assert.equal(camp.s.hp,7);
camp.s.beasts=[{x:20,y:1,hp:1,boss:true}];
camp.press("KeyF");assert.equal(camp.s.bag[3],6);
for(const id of ["brise","geode","veille"]){
 let state;
 for(let pass=0;pass<2;pass++){
  vm.runInNewContext(read("jeux/"+id+"/jeu.js"),{window:{},MathV7:{color:v=>v},aventure(_,init,labels,fn){
   const s=state?JSON.parse(state):{...init,stats:[0,0,0],won:0};
   const noop=()=>{},keys={};
   const g=fn({keys,s,c:new Proxy({createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop}),sky:noop,dot:noop,text:noop,rect:noop,msg:noop,end:noop,save:noop});
   g.draw(0);
   if(id==="veille"){g.press("KeyD");keys.ArrowUp=true}
   for(let i=1;i<=420;i++){g.tick(i);if(i%70===0)g.draw(i)}
   if(id==="geode"){assert.equal(s.clock,420*(pass+1));assert.equal(s.chests.length,16)}
   state=JSON.stringify(s);
  }});
 }
}
console.log("Construction, armure, onde, scènes et reprise validées.");
const manor=model('veille');
manor.keys.Space=true;
manor.s.x=3.5;manor.s.y=1.5;
let notice;
vm.runInNewContext(read('jeux/veille/jeu.js'),{window:{},aventure(_,init,keys,fn){
 const g=fn({s:manor.s,keys:manor.keys,msg:m=>notice=m,save(){}});
 g.tick(1);assert.match(notice,/Caché/);
 manor.s.x=1.5;g.tick(2);assert.doesNotMatch(notice,/Caché/);
}});
const old={cells:Array.from({length:40},()=>Array(44).fill(-1)),bag:[3,2,1,0],lights:[[1,1]],stone:12};
old.cells[4][3]=-2;
vm.runInNewContext(read('jeux/geode/jeu.js'),{aventure(_,init,labels,fn){
 const s={...init,...old,stats:[0,0,0],won:0,x:60};
 const g=fn({s,keys:{},msg(){},save(){}});
 assert.equal(s.cells.length,64);assert(s.cells.every(row=>row.length===176));
 assert.equal(s.cells[4][3],-2);assert.equal(s.bag.length,10);
 assert.equal(s.bag[0],3);assert.equal(s.lights.length,1);
 g.press("KeyI");g.press("Space");assert.equal(s.bases[0],60);
 g.press("ArrowRight");g.press("KeyR");assert.equal(s.x,60);
 s.bag[4]=s.bag[5]=3;
 g.press("KeyI");g.press("ArrowDown");g.press("Space");
 assert(s.buffs[0]);assert.equal(s.bag[5],0);
}});
console.log("Cachettes, agrandissement d’une ancienne mine, refuge et atelier vérifiés.");
