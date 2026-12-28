const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
const T={...require("../jeux/commun/three.min.js")};
const noop=()=>{},ctx=new Proxy({canvas:{addEventListener:noop,style:{}},createRadialGradient:()=>({addColorStop:noop})},{get:(o,k)=>o[k]||noop});
let renders=0;
T.WebGLRenderer=class{setSize(){}render(scene,camera){scene.updateMatrixWorld();camera.updateMatrixWorld();renders++}};
T.TextureLoader=class{load(url){assert(url.startsWith("data:image/jpeg"));return new T.Texture()}};
const elements={souterrain:{},partir:{click:noop},touches:{children:[],append(b){this.children.push(b)}}};
const document={getElementById:id=>elements[id],createElement:()=>({getContext:()=>ctx})};
const read=f=>fs.readFileSync("jeux/veille/"+f+".js","utf8");
const init=vm.runInNewContext(read("matieres")+read("egouts")+";egouts",{document,window:{addEventListener:noop},Image:class{},navigator:{}});
let status="",saved=0;
const keys={},s={floor:2,found:[1]},g=init(T,ctx,s,()=>saved++,m=>status=m,keys,noop);
elements.souterrain.onclick();assert(g.active);
function go(n,k){keys[k]=true;for(let i=0;i<n;i++)g.tick();keys[k]=false;g.draw()}
go(220,"ArrowUp");assert.match(status,/Clé/);
elements.souterrain.onclick();go(10,"KeyE");go(80,"ArrowUp");go(200,"wait");assert.match(status,/Attrapé/);
elements.souterrain.onclick();go(10,"KeyE");go(420,"ArrowUp");assert.match(status,/Dehors/);
assert.equal(saved,1);assert.equal(s.egouts.wins,1);assert.equal(s.floor,2);assert.deepEqual(s.found,[1]);assert.equal(renders,6);
