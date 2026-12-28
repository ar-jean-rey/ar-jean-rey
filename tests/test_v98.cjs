const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const read = file => fs.readFileSync(file, "utf8");
const games = vm.runInNewContext(read("jeux.js")+";GAMES").filter(g=>g.dossier);
for (const {dossier} of games) {
  const html = read("jeux/"+dossier+"/index.html");
  assert(html.includes("../../profils.js"), dossier);
  assert(!/<input[^>]*(pseudo|nameInput|username)/i.test(html), dossier);
}
const game = read("jeux/clash-royal/jeu.js");
const section = (start,end) => game.slice(game.indexOf(start),game.indexOf(end,game.indexOf(start)));
const code = read("profils.js") + "\n" + section("const START =", "function rng") +
  section("let profilJeu =", "function reward") + section("const cleDeck =", "const ACT =") +
  "\nloadProfile(); saveProfile(); ({name:P.name,gold:P.gold,deck:stockageJeux.getItem(cleDeck(1))});";
const data = new Map(), localStorage = {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const run = (id,name) => {
  data.set("sb-woxljspqzqtzzkkypxdd-auth-token",JSON.stringify({user:{id}}));
  data.set("arcade.compte."+id+".profilPublic",JSON.stringify({pseudo:name}));
  return vm.runInNewContext(code,{localStorage,sessionStorage:{getItem:()=>null},window:{},
    ARENAS:[{g:[]}],CARDS:new Proxy({},{get:()=>true}),showLobby(){}});
};
data.set("arcade.compte.a.ra_pseudo","Ancien");
data.set("arcade.compte.a.ra_p_ancien",'{"gold":765}');
data.set("arcade.compte.a.jeux.deck.p_ancien.1","deck1");
assert.equal(run("a","Luc").gold,765);
assert.equal(run("b","Luc").gold,300);
assert.equal(run("b","Luc").deck,null);
const renamed = run("a","Léo");
assert.equal(renamed.name,"Léo");
assert.equal(renamed.gold,765);
assert.equal(renamed.deck,"deck1");
console.log(games.length,"jeux, deux comptes homonymes, renommage et decks vérifiés");
