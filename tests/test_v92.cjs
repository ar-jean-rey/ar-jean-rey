const assert = require("node:assert/strict");
const vm = require("node:vm");
const read = p => require("node:fs").readFileSync(p,"utf8");
const {objectifsJeux,paliersJeux,GAMES} = vm.runInNewContext(
  read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+read("jeux.js")+";({objectifsJeux,paliersJeux,GAMES})");
const rules = JSON.parse(read("supabase/extension120.sql").match(/constant jsonb := '([^']+)'/)[1]);
for (const [k,v] of Object.entries(objectifsJeux))
  assert.equal(JSON.stringify(rules[k]), JSON.stringify([v.debut,v.step,v.gold,paliersJeux[k].map(a=>a[1])]));
function el(tag, textContent="",className="") {
  return {tag,textContent,className,children:[],dataset:{},value:"",
    add(item){if(!this.children.length)this.value=item.value;this.children.push(item)},
    append(...items){this.children.push(...items)},
    replaceChildren(...items){this.children=items;this.value=""},
    showModal(){this.open=true},addEventListener(){},setAttribute(k,v){this[k]=v}};
}
const nodes=Object.fromEntries([...read("index.html").matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],el(m[1])]));
const $=id=>nodes[id];
const modes=["trophees","temps","record"].map(mode=>({...el("button"),dataset:{mode}}));
$("palmaresModes").querySelectorAll=()=>modes;
assert(!$("pseudoTop"));
let last;
const db={
  rpc(fn,args) {
    assert.equal(fn,args.jours128===undefined?"sport_top":"sport_periode128"); last=args;
    return {async range(a,b){
      const rows=Array.from({length:501},(_,i)=>({place:i+1,pseudo:"Test"+i,valeur:i===500?0:3661,moi:i===50}));
      return {data:rows.slice(a,b+1)};
    }};
  }
};
vm.runInNewContext(read("portail/compte/classements.js"),{$,el,db,GAMES,objectifsJeux,paliersJeux,read:(k,d)=>d,save:()=>true,
  stockageJeux:{uid:"me"},Option:class {constructor(n,v){this.value=v}},
  window:{addEventListener(){},actualiserRecords:async()=>true},navigator:{onLine:true},current:{url:"fish"},dossierJeu:x=>x});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
  $("ouvrirClassements").onclick(); await tick();
  assert.equal($("palmaresJeu").children.length,51);
  assert.equal(last.p_mesure,"trophees");
  assert.equal($("palmaresListe").children.length,501);
  assert.equal($("palmaresListe").children[500].children[2].textContent,"0");
  assert.match($("monRang").textContent,/#51/);
  $("pseudo125").value="TEST500";$("pseudo125").oninput();
  assert.equal($("palmaresListe").children.length,1);
  $("pseudo125").value="";
  modes[1].onclick();await tick();
  $("sept125").value="7";$("sept125").onchange();await tick();assert.equal(last.hebdo,true);
  for(const n of [30,365]){$("sept125").value=String(n);$("sept125").onchange();await tick();assert.equal(last.jours128,n)}
  assert.match($("monRang").textContent,/1 h 1 min 1 s/);
  $("classementJeu").onclick(); await tick();
  assert.equal(last.p_jeu,"fish");assert.equal(last.p_mesure,"p1");
  assert.equal($("palmaresListe").children[0].children[1].textContent,"Test0");
  $("palmaresJeu").value="clash-royal";$("palmaresJeu").onchange();await tick();
  for (const [i,id] of ["p2","record","p3"].entries()){
    $("palmaresRecord").children[i].onclick();await tick();
    assert.equal(last.p_mesure,id);
  }
  for(const g of GAMES.filter(g=>g.dossier)){
    $("palmaresJeu").value=g.dossier;$("palmaresJeu").onchange();await tick();
    for(const b of $("palmaresRecord").children){
      b.onclick();await tick();
      assert(last.p_mesure==="record" || paliersJeux[g.dossier][+last.p_mesure[1]]);
    }
  }
  console.log("Classements, 501 profils sur deux pages, temps, records et participation vérifiés.");
})().catch(err=>{console.error(err);process.exitCode=1});
