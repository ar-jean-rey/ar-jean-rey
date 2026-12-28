const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const code=fs.readFileSync("jeux/brise/jeu.js","utf8").replace("return {defis:",`return {jet,jets,bloom,position:()=>({x,y,shield}),place(u,v){x=u;y=v;vy=air=0},defis:`);
function load(old){
 let game;
 const noop=()=>{};
 vm.runInNewContext(code,{MathV7:{color:a=>a},aventure(id,init,keys,fn){
  const s=old||{...init,stats:[0,0,0],won:0};
  game={s,...fn({s,keys:{},c:new Proxy({},{get:()=>noop}),dot:noop,sky:noop,text:noop,rect:noop,msg:noop,save:noop})}
 }});
 return game
}
let game=load(),t=0;
const f=game.bloom();
game.place(f.u,f.v+26);game.tick(++t);game.draw(t);
assert(game.s.loot.includes("maree"));
for(const i of game.jets){
 const {u,v}=game.jet(i,t);
 game.place(u,v);
 for(let j=0;j<170;j++){
  game.tick(++t);
  assert.equal(game.position().y,game.jet(i,t).v)
 }
 game.draw(t)
}
assert.equal(game.s.coins,21);
assert.equal(game.s.secrets,1);
assert(game.position().shield>0);
game=load(JSON.parse(JSON.stringify(game.s)));
const jet=game.jet(1,0);
game.place(jet.u,jet.v);game.tick(1);
assert.equal(game.s.coins,21);
assert.equal(game.position().y,game.jet(1,1).v);
console.log("Marée, sept jets, récompense et reprise vérifiés.");
