const assert=require("node:assert/strict"), fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(f,"utf8");
const html=read("index.html"),css=read("style.css"),code=read("progression.js");
assert(!/id="(mathProgressButton|version|reload|next|report)"/.test(html));
assert(!html.match(/<header>[\s\S]*?<\/header>/)[0].includes("ambiance"));
assert(!css.includes("attr(data-icone)"));
assert(!css.includes("christmas] #seasonBanner:after"));
const el=(tag,textContent)=>({tag,textContent,children:[],append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(){}});
const nodes={},$=id=>nodes[id]??=el(id);
const {GAMES,proche,tableau,tropheesJeu}=vm.runInNewContext(
  read("jeux.js")+read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+
  code.slice(code.indexOf("  const pictos"),code.indexOf("  function showProgress"))+
  ";({GAMES,proche,tableau,tropheesJeu})",{$,el,modeLibre:false});
const games=GAMES.filter(g=>g.dossier);
const suite=games.map(g=>{
 const p={best:0,seconds:g.dossier==="snake"?45:0};
 return proche(g.dossier,p,tropheesJeu(g.dossier,p));
});
const max=games.reduce((s,g)=>s+tropheesJeu(g.dossier).length,0);
tableau({Bronze:1,Argent:2,Or:3,Platine:4},10,max,suite);
assert.equal($("progressionTotale").max,1153);
assert.equal($("progressionTotale").value,10);
assert.deepEqual($("medailles").children.map(c=>c.children[1].textContent),[1,2,3,4]);
assert.equal($("prochains").children.length,3);
assert.equal($("prochains").children[0].children[2].textContent,"75 %");
tableau({},max,max,[]);
assert.match($("prochains").textContent,/obtenus/);
console.log("Compteurs, progression, prochains trophées et menus vérifiés.");
