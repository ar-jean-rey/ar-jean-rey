const vm=require("node:vm"),fs=require("node:fs"),assert=require("node:assert/strict");
const read=f=>fs.readFileSync(f,"utf8");
const store=new Map();
const stockageJeux={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
function node(){
 return {children:[],dataset:{},style:{},classList:{add(){},remove(){},toggle(){}},
  getBoundingClientRect(){return {bottom:60,top:650}},getContext(){return {fillRect(){},fillText(){}}},
  set innerHTML(t){this.children=[]},setAttribute(){},addEventListener(){},after(){},add(){},
  appendChild(e){this.children.push(e)},prepend(){}};
}
function game(){
 const nodes={};
 const ctx=vm.createContext({console,performance,innerWidth:1000,innerHeight:800,devicePixelRatio:1,
  document:{documentElement:node(),body:node(),createElement:node,getElementById:id=>nodes[id]??=node()},
  Option:class{},stockageJeux,confortJeu:{reg:{pixels:1},animer(){},audio(){}},
  MathV7:{isTest:()=>false,register(c){nodes.game=c.id},option(){},storageError(e){throw e}},
  objectifsJeux:{},saisonJeu:"christmas",ordreUnivers:["christmas"],terrainJeu:{sol:"#fff",arbre:"#090"}});
 ctx.window=ctx;ctx.self=ctx;
 return {nodes,ctx};
}
function morpion(){
 const {nodes,ctx}=game();
 vm.runInContext(read("jeux/morpion/jeu.js"),ctx);
 assert.equal(nodes.game,"morpion");
 return nodes;
}
for(const mode of ["ai","local"]){
 let n=morpion();
 n[mode==="ai"?"m1":"m2"].onclick();
 n.g.children[4].onclick();
 const before=n.g.children.map(c=>c.textContent);
 const status=n.h.textContent;
 n=morpion();
 assert.deepEqual(n.g.children.map(c=>c.textContent),before);
 assert.equal(n.h.textContent,status);
 if(mode==="local"){
   for(const i of [1,0,2,8])n.g.children[i].onclick();
   assert.equal(n.s1.textContent,1);
   n=morpion();
   assert.equal(n.s1.textContent,1);
   assert.equal(n.h.textContent,"Le joueur X gagne !");
 }
}
for(const webgl of [true,false]){
 const {nodes,ctx}=game();
 vm.runInContext(read("jeux/commun/three.min.js"),ctx);
 ctx.THREE.WebGLRenderer=class{constructor(){if(!webgl)throw Error("WebGL")};domElement=node();shadowMap={};setPixelRatio(){} setSize(){} render(){}};
 vm.runInContext(read("jeux/gere-ton-village/jeu.js"),ctx);
 assert.equal(nodes.game,"gere-ton-village");
 if(!webgl){
  vm.runInContext("ren.domElement.onpointerdown({clientX:480,clientY:345})",ctx);
  assert.equal(Object.keys(JSON.parse(store.get("ferme1")).plots).length,1);
 }
}
const jeux=vm.runInNewContext(read("jeux.js")+";GAMES");
assert.equal(jeux.length,41);
assert.equal(jeux.filter(g=>g.isnew).length,16);
assert.equal(jeux.filter(g=>["agario","slitherio","diepio","morpion","puissance-4"].includes(g.dossier)).length,5);
console.log("Morpion, village en 3D simulée et en 2D, catalogue et nouveautés vérifiés.");
const html=read("index.html");
const element=()=>Object.assign(node(),{
 value:"",selectedOptions:[{}],add(){},focus(){},click(){this.onclick?.()},close(){this.open=false},showModal(){this.open=true},
 replaceChildren(...n){this.children=n},append(...n){this.children.push(...n)},closest(){return this},removeAttribute(){},
 querySelectorAll(){return []},querySelector(){return node()},style:{setProperty(){},removeProperty(){}},
 getContext(){return {beginPath(){},arc(){},fill(){},clearRect(){},moveTo(){},lineTo(){}}}
});
const ids=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,element()]));
let gate=true;
const doc={body:element(),documentElement:element(),createElement:element,querySelector:element,
 getElementById:id=>ids[id],querySelectorAll:()=>[],addEventListener(){}};
doc.body.classList.contains=()=>gate;
doc.body.classList.remove=()=>{gate=false};
const storeMock={getItem(k){return k==="profilPublic"?JSON.stringify({pseudo:"Test",photo:"data:image/jpeg;base64,QUJD"}):null},setItem(){},removeItem(){}};
const portal=vm.createContext({document:doc,console,URL,location:new URL("https://example.test/"),navigator:{},
  Option:class{},localStorage:storeMock,sessionStorage:storeMock,addEventListener(){},setTimeout,clearTimeout,setInterval(){},
  getComputedStyle:()=>({getPropertyValue:()=>""})});
portal.window=portal;
for(const [,file] of html.matchAll(/<script defer src="([^"?]+)\?v=/g)){
 vm.runInContext(read(file),portal,{filename:file});
}
assert.equal(gate,false);
assert.equal(ids.games.children.length,41);
ids.search.value="village";ids.search.oninput();
assert.equal(ids.games.children.length,1);
ids.games.children[0].children[0].click();
assert.equal(ids.titreJeu.textContent,"Gère ton village");
vm.runInContext("navigate('Multijoueur')",portal);
assert.equal(ids.games.children.length,25);
console.log("Accueil invité, recherche, fiche et catégorie multijoueur vérifiés.");
