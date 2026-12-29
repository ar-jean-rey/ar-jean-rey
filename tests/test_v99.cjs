const assert=require("node:assert/strict"),fs=require("fs"),vm=require("vm");
const read=f=>fs.readFileSync(f,"utf8");
const {GAMES,objectifsJeux}=vm.runInNewContext(read("jeux.js")+read("jeux/commun/paliers.js")+read("jeux/commun/trophees.js")+";({GAMES,objectifsJeux})");
for(const g of GAMES.filter(g=>g.dossier)){
 const h=read("jeux/"+g.dossier+"/index.html");
 assert(h.includes("viewport") && h.includes("commun/confort.js") && h.includes("commun/outils.js"),g.name);
 assert(objectifsJeux[g.dossier]);
}
for(const id of ["brise","geode","veille"]){
 assert(!GAMES.some(game=>game.dossier===id));
 assert(!objectifsJeux[id]);
 assert(!fs.existsSync("jeux/"+id+"/index.html"));
}
console.log("Catalogue et jeux retirés vérifiés.");
