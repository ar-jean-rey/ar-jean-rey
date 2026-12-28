const assert = require("node:assert/strict");
const vm = require("node:vm");
const read = p => require("node:fs").readFileSync(p,"utf8");
const {objectifsJeux,paliersJeux,GAMES} = vm.runInNewContext(
  read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+read("jeux.js")+";({objectifsJeux,paliersJeux,GAMES})");
const rules = JSON.parse(read("supabase/supabase-v92.sql").match(/constant jsonb := '([^']+)'/)[1]);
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
$("rejoindreTop").querySelector=()=>el("button");
let last,visible;
const db={
  from(table){
    assert.equal(table,"math_v71_saves");
    return {select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),
      async upsert(row){assert.equal(row.user_id,"me");assert.equal(row.game,"classement");visible=row.snapshot.visible;return {}}};
  },
  async rpc(fn,args) {
    assert.equal(fn,"arcade_classement"); last=args;
    return {data:Array.from({length:51},(_,i)=>({place:i+1,pseudo:"Test"+i,valeur:3661,moi:i===50}))};
  }
};
vm.runInNewContext(read("classements.js"),{$,el,db,GAMES,objectifsJeux,paliersJeux,
  stockageJeux:{uid:"me"},Option:class {constructor(n,v){this.value=v}},
  window:{actualiserRecords:async()=>true},navigator:{onLine:true},current:{url:"fish"},dossierJeu:x=>x});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
  $("ouvrirClassements").onclick(); await tick();
  assert.equal($("palmaresJeu").children.length,32);
  assert.equal(last.p_mesure,"trophees");
  assert.equal($("palmaresListe").children.length,50);
  assert.match($("monRang").textContent,/#51/);
  modes[1].onclick();await tick();
  assert.match($("monRang").textContent,/1 h 1 min 1 s/);
  $("classementJeu").onclick(); await tick();
  assert.equal(last.p_jeu,"fish");assert.equal(last.p_mesure,"record");
  $("palmaresRecord").value="p4";$("palmaresRecord").onchange();await tick();
  assert.equal(last.p_mesure,"p4");
  $("pseudoTop").value="Panda42";$("rejoindreTop").onsubmit({preventDefault(){}});await tick();
  assert.equal(visible,true);
  $("retraitTop").onclick();await tick();
  assert.equal(visible,false);
  console.log("Classements, rang hors top 50, temps, records et participation vérifiés.");
})().catch(err=>{console.error(err);process.exitCode=1});
