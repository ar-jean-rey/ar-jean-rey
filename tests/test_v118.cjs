const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const handlers={},modes={},nodes={},raquettes=[];
const ctx=new Proxy({
  roundRect(x,y){raquettes.push(y)},
  fillRect(x,y,w,h){if(w===10&&h===64)raquettes.push(y)}
},{get:(t,k)=>t[k]||(()=>{})});
const element=id=>nodes[id]??={
  getContext:()=>ctx, getBoundingClientRect:()=>({left:0,top:0,width:480,height:320}),
  classList:{add(){},remove(){}},setPointerCapture(){},
  addEventListener:(type,fn)=>{handlers[id+type]=fn}
};
let tick;
vm.runInNewContext(fs.readFileSync("jeux/ping-pong/jeu.js","utf8"),{
 document:{getElementById:element,querySelector:element,addEventListener(){}},
 MathV7:{option(){},choice:(k,v,i,f)=>{modes[k]=f},register(){},color:c=>c,verifier(){}},
 objectifsJeux:{},confortJeu:{animer:f=>{tick=f}},paysageJeu(){},cancelAnimationFrame(){},addEventListener(){}
});
modes.Adversaire(1);
element("go").onclick();
const pointer=(type,pointerId,clientX,clientY)=>handlers["cpointer"+type]({pointerId,clientX,clientY});
pointer("down",1,100,60);
pointer("down",2,380,170);
pointer("move",1,400,85);
pointer("move",2,90,214);
tick();
assert.deepEqual(raquettes.slice(-2),[53,182]);
pointer("cancel",1,400,85);
pointer("move",1,400,150);
tick();
assert.deepEqual(raquettes.slice(-2),[53,118]);
console.log("Ping-pong à deux, croisement et annulation des gestes OK");
