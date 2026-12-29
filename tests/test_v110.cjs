const assert = require("node:assert/strict");
const fs = require("node:fs"), vm = require("node:vm");
const read = f => fs.readFileSync(f,"utf8");
const html = read("index.html");
assert(!/id="(updates|portrait|avatar|retirerPhoto)"|Subway Surfers est externe/.test(html));
assert(!/#(nav|raccourcis) button.*:before/.test(read("style.css")));
let played = 0;
const noop = ()=>{};
const param = {setValueAtTime:noop, exponentialRampToValueAtTime:noop, linearRampToValueAtTime:noop};
const audio = {currentTime:0,createGain:()=>({gain:param,connect:noop}),
  createOscillator:()=>({frequency:param,connect:noop,start(){played++},stop:noop})};
const prefs = {}, document = {addEventListener:noop}, window = {AudioContext:class {constructor(){return audio}}};
vm.runInNewContext(read("portail/interface/sons.js"), {prefs,window,document,$:()=>document});
window.effetArcade("clic");
window.effetArcade("action");
assert.equal(played,1);
audio.currentTime = 1;
prefs.sfx = false;
window.effetArcade("succes");
assert.equal(played,1);
prefs.sfx = true;
window.effetArcade("succes",0);
window.effetArcade("succes");
assert.equal(played,2);
for (const game of vm.runInNewContext(read("jeux.js")+";GAMES.filter(g=>g.dossier)")) {
 const page=read("jeux/"+game.dossier+"/index.html");
 const shared=page.indexOf("../../profils.js");
 assert(shared>=0 && page.indexOf("../commun/progression.js")>shared,game.name);
 for(const [,src] of page.matchAll(/<script[^>]+src="([^"?]+)(?:\?[^"]*)?"/g))
   if(!src.startsWith("http"))assert(fs.existsSync("jeux/"+game.dossier+"/"+src),game.name+" "+src);
}
console.log("Effets, mode silencieux et scripts du catalogue vérifiés.");
