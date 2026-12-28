const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=p=>fs.readFileSync(p,"utf8");
const store={
  getItem(k){return this[k]??null},
  setItem(k,v){this[k]=String(v)},
  removeItem(k){delete this[k]}
};
function compte(id){
  store.setItem("sb-woxljspqzqtzzkkypxdd-auth-token",JSON.stringify({user:{id}}));
  return vm.runInNewContext(source("profils.js")+";stockageJeux",{window:{},localStorage:store,sessionStorage:store});
}
const a=compte("alice");
for(const jeu of fs.readdirSync("jeux").filter(id=>fs.existsSync("jeux/"+id+"/index.html"))){
  const key="math.v71.progress."+jeu;
  a.setItem(key,"{}");
  assert.equal(a.donnees(jeu)[key],"{}");
  assert(!a.accepte(jeu,"sb-woxljspqzqtzzkkypxdd-auth-token"));
}
a.setItem("peche1","lac");
assert.equal(a.donnees("fish").peche1,"lac");
assert.equal(a.donnees("morpion").peche1,undefined);
assert.equal(compte("bob").getItem("peche1"),null);
assert.equal(compte("").getItem("peche1"),null);
assert.equal(compte("alice").getItem("peche1"),"lac");
a.isoler(); a.setItem("peche1","test");
assert.equal(compte("alice").getItem("peche1"),"lac");
const html=source("index.html");
assert(!/Tournoi local|Résultats et nouveautés par jeu|Jeux hors ligne/.test(html));
assert(!source("jeux/puzzle/jeu.js").includes("Jouer avec ma photo"));
for(const jeu of ["morpion","puissance-4"]){
 const code=source("jeux/"+jeu+"/math-online.js");
 assert(code.includes('MathV7.option("Multijoueur"'));
 assert(!code.includes("Défi privé"));
}
console.log("Comptes, jeux, isolation, menus et multijoueur vérifiés.");
