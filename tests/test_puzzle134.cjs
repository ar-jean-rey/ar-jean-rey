const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const dir = path.join(__dirname, "../jeux/puzzle");
const src = fs.readFileSync(path.join(dir, "jeu.js"), "utf8");
const records = Array(17).fill(null);
records[0] = 8;
records[14] = 9;
records[16] = 4;
let save = JSON.stringify(records);
function element(tag) {
  const classes = new Set();
  return {
    tag, children: [], style: {},
    set innerHTML(v) { this.children = []; this.html = v; },
    appendChild(n) { this.children.push(n); },
    prepend(n) { this.children.unshift(n); },
    classList: {
      add: x => classes.add(x), remove: x => classes.delete(x),
      contains: x => classes.has(x),
      toggle(x, on = !classes.has(x)) { if (on) classes.add(x); else classes.delete(x); }
    }
  };
}
function launch(season) {
  const ui = {};
  let actions;
  const ctx = {
    document: { createElement: element, getElementById: id => ui[id] ??= element(id) },
    MathV7: { register(a,b,c) { actions = c; }, verifier() {}, option() {} },
    stockageJeux: { getItem: () => save, setItem(k,v) { save = v; } },
    saisonJeu: season, ordreUnivers: ["nicolas","carnival"],
    terrainJeu: season && {lieu:"Bonus"}, illustrationSaison:"bonus.svg",
    innerWidth: 375, innerHeight: 740, objectifsJeux: {},
    confortJeu: { intervalle() {} }, clearInterval() {}, addEventListener() {}
  };
  vm.runInNewContext(src,ctx);
  const buttons = () => ui.lv.children.filter(n => n.tag === "button");
  function solve() {
    assert(ui.win.classList.contains("hide"));
    for (let i=0; i<60 && ui.win.classList.contains("hide"); i++) actions.hint();
    assert(!ui.win.classList.contains("hide"));
  }
  return {ui, buttons, solve, photos:ctx.IMGS};
}
const {ui,buttons,solve,photos} = launch("");
assert.equal(buttons().length,54);
assert.match(buttons()[0].html,/8 coups/);
assert(!buttons()[15].disabled && buttons()[16].disabled);
const images = new Set();
for (const [i,im] of photos.entries()) {
  assert.equal(im.s,"photo-"+(i+1)+(i<15?".jpg":".webp"));
  const bytes = fs.readFileSync(path.join(dir, im.s));
  images.add(bytes.toString("base64"));
  if (i<15) continue;
  assert.equal(bytes.toString("ascii",8,12),"WEBP");
  assert.equal(bytes.readUInt16LE(26),im.w);
  assert.equal(bytes.readUInt16LE(28),im.h);
}
assert.equal(images.size,54);
buttons()[15].onclick();
for (let i=15; i<54; i++) {
  assert.equal(ui.peek.src,photos[i].s);
  solve();
  assert.equal(ui.wn.classList.contains("hide"),i===53);
  if (i<53) ui.wn.onclick();
}
for (const season of ["carnival","christmas","nicolas",""]) {
  const game = launch(season);
  assert.equal(game.buttons().length,54);
  assert.equal(game.ui.prog.textContent,"41 / 54 puzzles terminés");
  assert.equal(JSON.parse(save)[16],4);
}
console.log("Puzzle OK");
