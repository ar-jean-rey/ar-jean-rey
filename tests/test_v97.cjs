const assert=require("node:assert/strict"), fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync(f,"utf8");
const html=read("index.html"),css=read("style.css"),code=read("portail/compte/progression.js");
assert(!/id="(mathProgressButton|version|reload|next|report)"/.test(html));
assert(!html.match(/<header>[\s\S]*?<\/header>/)[0].includes("ambiance"));
assert(!css.includes("attr(data-icone)"));
assert(!css.includes("christmas] #seasonBanner:after"));
const el=(tag,textContent)=>({tag,textContent,children:[],append(...n){this.children.push(...n)},replaceChildren(...n){this.children=n},setAttribute(){}});
const nodes={},$=id=>nodes[id]??=el(id);
const {GAMES,tableau,tropheesJeu}=vm.runInNewContext(
  read("jeux.js")+read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+
  code.slice(code.indexOf("  function tableau"),code.indexOf("  function showProgress"))+
  ";({GAMES,tableau,tropheesJeu})",{$,el,modeLibre:false});
const games=GAMES.filter(g=>g.dossier);
const max=games.reduce((s,g)=>s+tropheesJeu(g.dossier).length,0);
tableau({Bronze:1,Argent:2,Or:3,Platine:4},10,max);
assert.equal($("progressionTotale").max,1153);
assert.equal($("progressionTotale").value,10);
assert.deepEqual($("medailles").children.map(c=>c.children[1].textContent),[1,2,3,4]);
assert(html.includes('value="">Tous les trophées</option>'));
assert(!/Tous les métaux|Prochains trophées|Derniers trophées|Prochain objectif|prochains|recentsT/.test(html+code));
console.log("Compteurs, progression, filtre et menus vérifiés.");
