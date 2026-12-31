const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const read = path => fs.readFileSync(path,"utf8");
const html = read("index.html");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length);
const menu = html.split('<div id="liensMenu">')[1].split('</div>')[0];
assert.equal((menu.match(/<button/g)||[]).length,8);
assert(!html.slice(html.indexOf('id="ouvrirMenu"'),html.indexOf('<main>')).includes("<svg"));
for (const id of ["choixSync","autoSync","syncAttente","mathNativeSave","mathNativeRestore","mathNativeMessage","mathCloudSync","mathCloudInfo","etatSauvegarde"]) {
  assert(!ids.includes(id));
  for (const path of ["portail/compte/progression.js","portail/compte/compte.js"]) assert(!read(path).includes('$("'+id+'")'));
}
for(const nom of ["Profil","Trophées","Classements","Réglages","Amis","Chat","Guide du site","Idées et bugs"])
  assert(menu.includes(">"+nom+"</button>"));
for(const [,file] of html.matchAll(/(?:src|href)="([^"?]+)(?:\?[^"]*)?"/g))
  if (!file.startsWith("https:") && !file.startsWith("#")) assert(fs.existsSync(file),file);
for(const [,file] of read("sw.js").matchAll(/"\.\/([^"?]+)(?:\?[^"]*)?"/g))
  assert(fs.existsSync(file),file);
const jeux = vm.runInNewContext(read("jeux.js")+";GAMES.filter(g=>g.dossier).map(g=>g.dossier)");
const guides = vm.runInNewContext(read("accueil-jeux.js")+";guidesJeux");
assert.equal(jeux.length,50);
for(const jeu of jeux){
  assert(fs.existsSync("jeux/"+jeu+"/index.html"),jeu);
  assert.equal(guides[jeu].length,2);
}
console.log("8 entrées, 50 jeux, guides et cache vérifiés.");
