const assert=require("node:assert/strict"),vm=require("node:vm");
const read=p=>require("fs").readFileSync(p,"utf8");
const catalogue=JSON.parse(read("supabase/supabase-v95.sql").split("$json$")[1]);
const GAMES=vm.runInNewContext(read("jeux.js")+";GAMES");
catalogue.games.push(...JSON.parse(read("supabase/cadeaux111.sql").match(/\x27(\[.*?\])\x27/)[1]));
assert.deepEqual([...GAMES.filter(x=>x.dossier).map(x=>x.dossier)].sort(),[...catalogue.games].sort());
const nodes={},$=id=>nodes[id];
function el(tag,textContent){
  return {tag,textContent,children:[],value:"",showModal(){},addEventListener(){},querySelectorAll(){return []},
    append(...items){this.children.push(...items)},
    replaceChildren(...items){this.children=items;this.value=""},
    add(item){if(!this.children.length)this.value=item.value;this.children.push(item)},
    get selectedOptions(){return this.children.filter(i=>i.value===this.value)}};
}
for(const [,id] of read("index.html").matchAll(/\bid="([^"]+)"/g))nodes[id]=el(id);
const db={from(){return this},select(){return this},eq(){return this},order(){return this},limit:async()=>({data:[]}),
  rpc:async(name,params)=>{
    if(name==="arcade_catalogue")return {data:catalogue};
    assert.equal(name,"arcade_offrir");
    sent=params;return {};
  }};
let sent;
const window={};
vm.runInNewContext(read("profils.js").slice(read("profils.js").indexOf("const nomsCouleurs"))+read("portail/admin/cadeaux.js"),{window,db,GAMES,el,$,ADMIN_ID:"admin",stockageJeux:{uid:"admin"},setInterval(){},
  crypto:require("node:crypto"),confirm:()=>true,Option:class{constructor(n,v){this.textContent=n;this.value=v}}});
(async()=>{
  await window.ouvrirCadeaux({joueur:"joueur-test",pseudo:"Test"});
  for(const id of catalogue.games){
    $("jeuCadeau").value=id;$("jeuCadeau").onchange();
    assert.equal($("objetCadeau").children.length,Object.keys(catalogue.skins).length+Object.keys(catalogue.catalog[id]?.items||{}).length);
  }
  $("jeuCadeau").value="fish";$("jeuCadeau").onchange();
  $("nombreCadeau").value=25;
  $("offrir").onsubmit({preventDefault(){}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(sent.cible,"joueur-test");
  assert.equal(sent.article,"coins");
  assert.equal(sent.nombre,25);
  $("objetCadeau").value="rods-5";$("objetCadeau").onchange();
  assert($("champNombre").hidden);
  assert.equal(Number($("nombreCadeau").value),1);
  console.log("40 catalogues et envoi simulé vérifiés.");
})().catch(err=>{console.error(err);process.exitCode=1});
