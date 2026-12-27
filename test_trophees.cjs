const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code = fs.readFileSync("jeux/commun/trophees.js", "utf8");
const { objectifsJeux, tropheesJeu, migrerTrophees, nomsDefis } =
  vm.runInNewContext(
    code + ";({objectifsJeux,tropheesJeu,migrerTrophees,nomsDefis})",
  );
assert.equal(Object.keys(objectifsJeux).length, 31);
for (const [id, objectif] of Object.entries(objectifsJeux)) {
  const liste = tropheesJeu(id);
  assert.equal(liste.length, 10, id);
  assert.equal(new Set(liste.map((t) => t[1])).size, 10, id);
  assert.equal(new Set(liste.map((t) => t[2])).size, 10, id);
  assert.ok(
    liste.every((t) => !t[3]),
    id,
  );
  for (const [metal, n] of Object.entries({
    Bronze: 4,
    Argent: 3,
    Or: 2,
    Platine: 1,
  }))
    assert.equal(liste.filter((t) => t[0] === metal).length, n);
  const p = { edition: 2, seconds: 600, best: objectif.gold, ach: [] };
  const toutes = [true, true, true, true];
  assert.ok(
    tropheesJeu(id, p, toutes).every((t) => t[3]),
    id,
  );
  for (let i = 0; i < 4; i++) {
    const incomplet = toutes.with(i, false);
    assert.ok(!tropheesJeu(id, p, incomplet).at(-1)[3], id);
    assert.ok(
      tropheesJeu(id, { ...p, ach: [nomsDefis[i]] }, incomplet).at(-1)[3],
      id,
    );
  }
  for (const cas of [{ seconds: 599 }, { best: objectif.gold - 1 }]) {
    assert.ok(!tropheesJeu(id, { ...p, ...cas }, toutes).at(-1)[3], id);
  }
  const ancien = migrerTrophees(id, {
    seconds: 600,
    best: objectif.gold,
    ach: [],
  });
  assert.ok(tropheesJeu(id, ancien).at(-1)[3], id);
  const nouveau = migrerTrophees(id, {
    seconds: 595,
    best: objectif.gold,
    ach: [],
  });
  nouveau.seconds = 600;
  assert.ok(!tropheesJeu(id, migrerTrophees(id, nouveau)).at(-1)[3], id);
}
console.log("31 jeux et 310 trophées vérifiés");
