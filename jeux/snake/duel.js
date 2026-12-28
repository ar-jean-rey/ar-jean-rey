MathV7.option("Duel local", () => {
  const d = fenetreJeu("Duel local"),
    p = document.createElement("p"),
    terrain = document.createElement("canvas"),
    go = document.createElement("button");
  d.append(p, terrain, go);
  p.role = "status";
  terrain.width = terrain.height = 400;
  terrain.style.cssText =
    "display:block;position:static;width:min(78vw,53vh,400px);height:auto;margin:auto";
  const ctx = terrain.getContext("2d"),
    couleurs = ["#68f3cf", "#ffba71"];
  let boucle,
    inverse = true,
    corps,
    directions,
    prochaines,
    fruit;
  function dessiner() {
    ctx.fillStyle = "#101e2b";
    ctx.fillRect(0, 0, 400, 400);
    [...corps, [fruit]].forEach((segments, i) =>
      segments.forEach(([x, y]) => {
        ctx.fillStyle = couleurs[i] || "#ff6078";
        ctx.fillRect(x * 20 + 1, y * 20 + 1, 18, 18);
      }),
    );
  }
  function preparer() {
    inverse = !inverse;
    corps = [
      [
        [3, 6],
        [2, 6],
      ],
      [
        [16, 13],
        [17, 13],
      ],
    ];
    directions = [
      [1, 0],
      [-1, 0],
    ];
    if (inverse) {
      corps.reverse();
      directions.reverse();
    }
    prochaines = [...directions];
    fruit = [10, 10];
    dessiner();
    p.textContent = "Turquoise avec ZQSD ou WASD, orange avec les flèches.";
  }
  d.addEventListener("keydown", (e) => {
    const cle = e.key.toLowerCase(),
      index = [
        "arrowup",
        "arrowleft",
        "arrowdown",
        "arrowright",
        "z",
        "q",
        "s",
        "d",
        "w",
        "a",
      ].indexOf(cle);
    if (index < 0) return;
    e.preventDefault();
    const i = index < 4 ? 1 : 0,
      v = [
        [0, -1],
        [-1, 0],
        [0, 1],
        [1, 0],
      ][index % 4];
    if (!directions[i].some((n, j) => n * v[j])) prochaines[i] = v;
  });
  function avancer() {
    if (document.hidden) return;
    directions = [...prochaines];
    const tetes = corps.map((s, i) => s[0].map((x, j) => x + directions[i][j]));
    const occupe = ([x, y]) =>
      corps.some((s) => s.some(([a, b]) => x === a && y === b));
    const morts = tetes.map(
      (t) =>
        t.some((n) => n < 0 || n >= 20) ||
        occupe(t) ||
        String(tetes[0]) === String(tetes[1]),
    );
    if (morts.some(Boolean)) {
      p.textContent = morts.every(Boolean)
        ? "Match nul"
        : (morts[0] ? "Orange" : "Turquoise") + " gagne";
      clearInterval(boucle);
      go.disabled = false;
      go.textContent = "Revanche en échangeant les côtés";
      return;
    }
    let manger = false;
    tetes.forEach((t, i) => {
      corps[i].unshift(t);
      if (String(t) === String(fruit)) manger = true;
      else corps[i].pop();
    });
    if (manger) {
      const libres = Array.from({ length: 400 }, (_, i) => [
        i % 20,
        Math.floor(i / 20),
      ]).filter((t) => !occupe(t));
      fruit = libres[Math.floor(Math.random() * libres.length)] || [-1, -1];
    }
    dessiner();
  }
  preparer();
  go.textContent = "Jouer";
  go.onclick = () => {
    if (boucle) preparer();
    go.disabled = true;
    boucle = setInterval(avancer, 165);
  };
  d.addEventListener("close", () => clearInterval(boucle));
});
