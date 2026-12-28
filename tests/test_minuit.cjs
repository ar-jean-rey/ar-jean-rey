const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
const src=fs.readFileSync("jeux/commun/minuit.js","utf8").replace("return persist\n}", "return {persist,pick,loop,restore,key,clock,use,craft,dig,leave:$('#leave'),view:()=>({p,stars,bag,items,code,map,t,done,guard})}\n}");
function start(id){
 const noop=()=>{},nodes={},node=()=>({dataset:{},append:noop,after:noop,focus:noop,setAttribute:noop,querySelectorAll:()=>[],querySelector:get,getBoundingClientRect:()=>({left:0,top:0,width:480,height:270}),getContext:()=>new Proxy({},{get:()=>()=>({addColorStop:noop})})});
 function get(k){return nodes[k]??=node()}
 const run=vm.runInNewContext(src+";minuit",{document:{createElement:node,getElementById:get,addEventListener:noop},addEventListener:noop,confortJeu:{animer:noop}});
 const state={stats:[1,2,3],level:4};
 const g=run(id,state,noop);g.pick.onclick();g.loop(100);g.persist();
 assert(state.minuit);g.leave.onclick();g.pick.onclick();assert.equal(g.view().t,1);
 assert.equal(state.level,4);return {...g,state}
}
const forest=start('geode');
let {p,bag,map}=forest.view();
assert.equal(bag[5],0);forest.craft();assert(!p.sword);
for(const [x,y,a] of [[4,10,5],[5,10,5],[6,10,3],[7,10,3],[7,11,3]]){
 map[y][x]=a;forest.dig({clientX:x*16+1,clientY:y*16+1});
}
forest.craft();assert(p.sword);assert.equal(bag[5],0);
forest.leave.onclick();forest.pick.onclick();assert(forest.view().p.sword);
const house=start('veille');
function visit(name){
 const {items,p}=house.view(),o=items.find(a=>a.name===name);
 Object.assign(p,{x:o.x,y:o.y});house.use()
}
for(const name of ['Carnet','Soleil','Lune','Étoile','Pendule'])visit(name);
for(const n of [4,7,2])house.clock(n);assert.equal(house.view().code,'');
for(const n of [2,7,4])house.clock(n);visit('Coffre');visit('Sortie');house.loop(150);
assert(house.state.minuitGagne);assert(!house.state.minuit);
const race=start('brise');
for(const [x,y] of race.view().stars){Object.assign(race.view().p,{x,y,v:0});race.loop(100+20*(7-race.view().stars.length))}
assert.equal(race.view().stars.length,0);race.view().p.x=1820;race.loop(300);assert(race.state.minuitGagne);
console.log("Minuit · reprise, fabrication, pendule et phare validés");
