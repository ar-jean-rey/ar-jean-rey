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
const seen=new Set(["1,1"]);
for(const p of seen){
 let [x,y]=p.split(",").map(Number);
 for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(rows[b][a]===".")seen.add(a+","+b);
}
for(const level of JSON.parse(read("jeux/veille/jeu.js").match(/const sets=(.*);/)[1])){
 for(const [x,y] of [...level,[13,11]]){
  assert(seen.has(x+","+y));night.s.x=x+.5;night.s.y=y+.5;night.tick();
 }
}
assert.equal(night.s.won,1);
const islands=model("brise");
assert.equal(islands.s.level,0);
for(let i=0;i<500;i++)islands.tick(i);
assert.equal(islands.s.stats[0],0);
console.log("Forge, accès aux fusibles et aux sorties, départ des îles et structure mobile vérifiés");
// Validation de chaque traversée avec les mêmes collisions et vitesses que le jeu.
const platform=read("jeux/brise/jeu.js").replace("return {defis:", "return {position:()=>({x,y,vy,air,blocks}),defis:");
let sim,runState,clock=0;
vm.runInNewContext(platform,{aventure(id,init,_,fn){
 runState={...init,stats:[0,0,0],won:0};
 const keys={};sim={keys,...fn({keys,s:runState,save(){},msg(){},end(){runState.won++}})}
}});
for(let level=0;level<6;level++){
 for(let i=1;i<=11;i++){
  const block=sim.position().blocks[i],target=block.x+(i===11?88:52);
  let ok=false;
  for(let tries=0;tries<160;tries++){
   let {x,y,air,vy}=sim.position();
   if(x>=target-4&&y===block.y&&!air){ok=true;break}
   sim.keys.ArrowRight=x<target-4;
   if(tries===0||air===1&&vy>1)sim.press("Space");
   sim.tick(++clock);
   if(runState.level!==level||runState.won){ok=true;break}
  }
  assert(ok,JSON.stringify([level,i,sim.position().x,sim.position().y]));
 }
}
assert.equal(runState.won,1);
console.log("Six îles traversées et mission finale validée.");
