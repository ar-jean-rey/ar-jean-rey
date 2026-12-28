(function () {
  var N = 4,
    grid,
    score,
    best = 0,
    over = false,
    won = false,
    keepGoing = false,
    id = 0;
  var boardEl = document.getElementById("board"),
    tilesEl = document.getElementById("tiles");
  var scoreEl = document.getElementById("score"),
    bestEl = document.getElementById("best");
  var msg = document.getElementById("msg"),
    msgtxt = document.getElementById("msgtxt");
  for (var i = 0; i < 16; i++) {
    var c = document.createElement("div");
    c.className = "cell";
    boardEl.appendChild(c);
  }
  try {
    best = parseInt(stockageJeux.getItem("2048best"), 10) || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  var colors = {
    2: "#ddd6fe",
    4: "#c4b5fd",
    8: "#a78bfa",
    16: "#8b5cf6",
    32: "#7c3aed",
    64: "#6d28d9",
    128: "#5b21b6",
    256: "#4c1d95",
    512: "#db2777",
    1024: "#e11d48",
    2048: "#f59e0b",
  };

  function empty() {
    var e = [];
    for (var r = 0; r < N; r++)
      for (var c = 0; c < N; c++) if (!grid[r][c]) e.push([r, c]);
    return e;
  }
  let graine = 0,
    defi = 0;
  function hasard() {
    if (!graine) return Math.random();
    graine = (graine * 16807) % 2147483647;
    return graine / 2147483647;
  }
  function spawn() {
    var e = empty();
    if (!e.length) return;
    var p = e[Math.floor(hasard() * e.length)];
    grid[p[0]][p[1]] = {
      v: hasard() < 0.9 ? 2 : 4,
      id: ++id,
      fresh: true,
    };
  }
  var previous = [],
    mathGoal = 2048,
    mathGoalReached = false;
  function saveGame() {
    if (MathV7.isTest()) return;
    try {
      stockageJeux.setItem(
        "math.v7.2048",
        JSON.stringify({ grid, score, won, keepGoing, id, over, previous }),
      );
    } catch (problem) {
      MathV7.storageError(problem, "write");
    }
  }
  function restoreGame() {
    try {
      var v = JSON.parse(stockageJeux.getItem("math.v7.2048"));
      if (!v || !Array.isArray(v.grid) || v.grid.length !== 4) return false;
      ({ grid, score, won, keepGoing, id, over } = v);
      previous = Array.isArray(v.previous) ? v.previous : [];
      draw();
      check();
      return true;
    } catch (e) {
      return false;
    }
  }
  function start() {
    previous = [];
    mathGoalReached = false;
    grid = [];
    for (var r = 0; r < N; r++) {
      grid.push([null, null, null, null]);
    }
    score = 0;
    over = false;
    won = false;
    keepGoing = false;
    msg.classList.remove("show");
    if (terrainJeu && !graine) {
      const index = ordreUnivers.indexOf(saisonJeu);
      const ligne = Math.floor(index / 3),
        colonne = index % 3;
      grid[ligne][colonne] = { v: 2, id: ++id, fresh: true };
      grid[ligne + 1][colonne + 1] = { v: 2, id: ++id, fresh: true };
    } else {
      spawn();
      spawn();
    }
    draw();
    saveGame();
  }
  function draw() {
    undo.disabled = !previous.length;
    tilesEl.innerHTML = "";
    for (var r = 0; r < N; r++)
      for (var c = 0; c < N; c++) {
        var t = grid[r][c];
        if (!t) continue;
        var d = document.createElement("div");
        d.className = "tile" + (t.fresh ? " new" : "");
        d.textContent = t.v;
        d.style.left = "calc(" + c + " * (25% + 2.5px))";
        d.style.top = "calc(" + r + " * (25% + 2.5px))";
        d.style.background = colors[t.v] || "#f59e0b";
        d.style.color = t.v <= 4 ? "#2e1065" : "#fff";
        if (t.v >= 1024) d.style.fontSize = "clamp(1rem,4.5vw,1.5rem)";
        tilesEl.appendChild(d);
        t.fresh = false;
      }
    if (
      !mathGoalReached &&
      Math.max(0, ...grid.flat().map((t) => t?.v || 0)) >= mathGoal
    ) {
      mathGoalReached = true;
      MathV7.notice("Défi réussi : tuile " + mathGoal);
    }
    scoreEl.textContent = score;
    if (!MathV7.isTest() && score > best) {
      best = score;
      try {
        stockageJeux.setItem("2048best", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    bestEl.textContent = best;
  }
  function slideLine(line) {
    var arr = line.filter(Boolean),
      out = [],
      gained = 0;
    for (var i = 0; i < arr.length; i++) {
      if (i + 1 < arr.length && arr[i].v === arr[i + 1].v) {
        var m = { v: arr[i].v * 2, id: ++id };
        gained += m.v;
        out.push(m);
        i++;
      } else out.push(arr[i]);
    }
    while (out.length < N) out.push(null);
    return { line: out, gained: gained };
  }
  function move(dir) {
    if (over) return;
    var snapshot = {
      grid: JSON.parse(JSON.stringify(grid)),
      score,
      won,
      keepGoing,
      id,
    };
    var moved = false,
      gained = 0,
      r,
      c,
      line,
      res;
    for (var k = 0; k < N; k++) {
      line = [];
      for (var j = 0; j < N; j++) {
        if (dir === "left") line.push(grid[k][j]);
        else if (dir === "right") line.push(grid[k][N - 1 - j]);
        else if (dir === "up") line.push(grid[j][k]);
        else line.push(grid[N - 1 - j][k]);
      }
      res = slideLine(line);
      gained += res.gained;
      for (j = 0; j < N; j++) {
        var nv = res.line[j];
        if (dir === "left") {
          r = k;
          c = j;
        } else if (dir === "right") {
          r = k;
          c = N - 1 - j;
        } else if (dir === "up") {
          r = j;
          c = k;
        } else {
          r = N - 1 - j;
          c = k;
        }
        if (grid[r][c] !== nv) moved = true;
        grid[r][c] = nv;
      }
    }
    if (!moved) return;
    previous.push(snapshot);
    if (previous.length > 100) previous.shift();
    score += gained;
    spawn();
    draw();
    check();
    saveGame();
  }
  function canMove() {
    if (empty().length) return true;
    for (var r = 0; r < N; r++)
      for (var c = 0; c < N; c++) {
        var v = grid[r][c].v;
        if (c + 1 < N && grid[r][c + 1].v === v) return true;
        if (r + 1 < N && grid[r + 1][c].v === v) return true;
      }
    return false;
  }
  function check() {
    if (!keepGoing) {
      for (var r = 0; r < N; r++)
        for (var c = 0; c < N; c++)
          if (grid[r][c] && grid[r][c].v >= 2048) {
            won = true;
            keepGoing = true;
            msgtxt.textContent = "Bravo, tu as atteint 2048 !";
            msg.classList.add("show");
            return;
          }
    }
    if (!canMove()) {
      over = true;
      msgtxt.textContent = "Partie terminée. Score : " + score;
      msg.classList.add("show");
    }
  }
  var keys = {
    ArrowLeft: "left",
    ArrowRight: "right",
    ArrowUp: "up",
    ArrowDown: "down",
    a: "left",
    d: "right",
    w: "up",
    z: "up",
    q: "left",
    s: "down",
  };
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      if (!e.repeat) undo.click();
      return;
    }
    var d = keys[e.key.toLowerCase()] || keys[e.key];
    if (d) {
      e.preventDefault();
      move(d);
    }
  });
  var sx,
    sy,
    wrap = document.getElementById("wrap");
  wrap.addEventListener(
    "touchstart",
    function (e) {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    },
    { passive: true },
  );
  wrap.addEventListener(
    "touchend",
    function (e) {
      var dx = e.changedTouches[0].clientX - sx,
        dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
      else move(dy > 0 ? "down" : "up");
    },
    { passive: true },
  );
  var undo = document.createElement("button");
  undo.textContent = "Annuler";
  undo.type = "button";
  undo.title = "Annuler le dernier coup (Ctrl + Z)";
  document.getElementById("new").after(undo);
  undo.onclick = () => {
    if (!previous.length) return;
    ({ grid, score, won, keepGoing, id } = previous.pop());
    over = false;
    msg.classList.remove("show");
    draw();
    saveGame();
  };
  document.getElementById("new").onclick = start;
  document.getElementById("again").onclick = function () {
    if (won && !over) {
      msg.classList.remove("show");
      saveGame();
    } else start();
  };
  window.recommencerManche=start;
  if (!restoreGame()) start();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "2048",
      ...objectifsJeux["2048"],
      modeBilan: () => (defi ? "Grille " + defi : "Libre"),
      mesures: (valeur) => [
        score,
        previous.length,
        grid.flat().reduce((s, t) => s + (t?.v ?? 0), 0),
      ],
      defis: () => [
        score >= 50,
        previous.length >= 5,
        grid.flat().filter((t) => t?.v >= 32).length >= 2,
        score >= 5000,
      ],
      actions: [
        {
          id: "score",
          label: "Fixer le score",
          default: 1000,
          min: 0,
          max: 1000000,
        },
        { id: "tile", label: "Ajouter une tuile 128" },
      ],
    },
    () => Math.max(0, ...grid.flat().map((t) => t?.v || 0)),
    {
      score: (v) => {
        score = v;
        draw();
        saveGame();
      },
      tile: (v) => {
        const e = empty();
        if (!e.length) throw Error("Grille pleine");
        const [r, c] = e[0];
        grid[r][c] = { v: 128, id: ++id, fresh: true };
        draw();
        saveGame();
      },
    },
  );
  MathV7.option("Grille quotidienne", () => {
    defi = graine = Number(
      new Date().toISOString().slice(0, 10).replaceAll("-", ""),
    );
    start();
  });
  MathV7.option("Défi par code", () => {
    const code = prompt("Même numéro de 1 à 99999999 pour les deux joueurs");
    if (!code) return;
    if (!/^\d{1,8}$/.test(code) || !Number(code))
      return MathV7.notice("Numéro incorrect");
    defi = graine = Number(code);
    start();
  });
  MathV7.choice("Objectif de défi", ["128", "512", "1024", "2048"], 3, (v) => {
    mathGoal = [128, 512, 1024, 2048][v];
    mathGoalReached = false;
    draw();
  });
  MathV7.option("Indice : meilleure fusion", () => {
    let options = [];
    for (const dir of ["left", "right", "up", "down"]) {
      let total = 0;
      for (let i = 0; i < N; i++) {
        const a = [];
        for (let j = 0; j < N; j++) {
          let t = dir === "left" || dir === "right" ? grid[i][j] : grid[j][i];
          if (t) a.push(t.v);
        }
        if (dir === "right" || dir === "down") a.reverse();
        for (let j = 0; j < a.length - 1; j++)
          if (a[j] === a[j + 1]) {
            total += a[j] * 2;
            j++;
          }
      }
      options.push([dir, total]);
    }
    options.sort((a, b) => b[1] - a[1]);
    MathV7.notice(
      options[0][1]
        ? "Essaie : " +
            { left: "gauche", right: "droite", up: "haut", down: "bas" }[
              options[0][0]
            ]
        : "Aucune fusion directe : libère une case.",
    );
  });
})();
