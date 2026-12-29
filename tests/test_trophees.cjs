const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const code =
  fs.readFileSync("jeux/commun/paliers.js", "utf8") +
  fs.readFileSync("jeux/commun/trophees.js", "utf8");
const { paliersJeux, objectifsJeux, tropheesJeu, migrerTrophees, nomsDefis } =
  vm.runInNewContext(
    code +
      ";({paliersJeux,objectifsJeux,tropheesJeu,migrerTrophees,nomsDefis})",
  );
assert.equal(Object.keys(objectifsJeux).length, 50);
assert.equal(
  Object.keys(objectifsJeux).reduce(
    (sum, id) => sum + tropheesJeu(id).length,
    0,
  ),
  1856,
);
for (const [id, objectif] of Object.entries(objectifsJeux)) {
  const liste = tropheesJeu(id);
  assert.ok([25, 31, 37, 43, 49].includes(liste.length), id);
  assert.equal(new Set(liste.map((t) => t[1])).size, liste.length, id);
  assert.equal(new Set(liste.map((t) => t[2])).size, liste.length, id);
  assert.ok(
    liste.every((t) => !t[3]),
    id,
  );
  assert.equal(liste.filter((t) => t[0] === "Platine").length, 1);
  const p = {
    edition: 3,
    paliers: paliersJeux[id].map((s) => s[1].at(-1)),
    seconds: 600,
    best: objectif.gold,
    ach: [],
  };
  const toutes = [true, true, true, true];
  assert.ok(
    tropheesJeu(id, p, toutes).every((t) => t[3]),
    id,
  );
  for (const [i, [, seuils]] of paliersJeux[id].entries()) {
    for (const [j, seuil] of seuils.entries()) {
      const essai = tropheesJeu(
        id,
        { ...p, paliers: p.paliers.with(i, seuil - 1) },
        toutes,
      );
      assert.ok(!essai.find((t) => t[1] === "p" + i + "-" + j)[3], id);
      assert.ok(!essai.at(-1)[3], id);
    }
  }
  const v2 = migrerTrophees(id, {
    edition: 2,
    seconds: 600,
    best: objectif.gold,
    ach: [...nomsDefis, "Passionné"],
  });
  assert.ok(tropheesJeu(id, v2).at(-1)[3], id);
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
console.log("50 jeux et 1856 trophées vérifiés");
