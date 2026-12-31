(function () {
  var W = 10,
    H = 20,
    S = 24,
    cv = document.getElementById("c"),
    x = cv.getContext("2d");
  var msg = document.getElementById("msg"),
    t = document.getElementById("t"),
    go = document.getElementById("go");
  var SH = [
    [[1, 1, 1, 1]],
    [
      [1, 1],
      [1, 1],
    ],
    [
      [0, 1, 0],
      [1, 1, 1],
    ],
    [
      [1, 0, 0],
      [1, 1, 1],
    ],
    [
      [0, 0, 1],
      [1, 1, 1],
    ],
    [
      [0, 1, 1],
      [1, 1, 0],
    ],
    [
      [1, 1, 0],
      [0, 1, 1],
    ],
  ];
  var COL = [
    "#22d3ee",
    "#fbbf24",
    "#a78bfa",
    "#60a5fa",
    "#fb923c",
    "#4ade80",
    "#f87171",
  ];
  var mathBest = 0;
  try {
    mathBest = Number(stockageJeux.getItem("math.v71.tetris.best")) || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  var b,
    p,
    score,
    lines,
    state = "ready",
    last = 0,
    acc = 0,
    raf;
  function hit(s, px, py) {
    for (var r = 0; r < s.length; r++)
      for (var c = 0; c < s[r].length; c++)
        if (s[r][c]) {
          var nx = px + c,
            ny = py + r;
          if (nx < 0 || nx >= W || ny >= H || (ny >= 0 && b[ny][nx]))
            return true;
        }
    return false;
  }
  function rot(s) {
    return s[0].map(function (_, i) {
      return s
        .map(function (r) {
          return r[i];
        })
        .reverse();
    });
  }
  var bag = [],
    nextPiece = null,
    held = null,
    heldUsed = false;
  function take() {
    if (!bag.length) {
      bag = [0, 1, 2, 3, 4, 5, 6];
      for (var j = 6; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        [bag[j], bag[k]] = [bag[k], bag[j]];
      }
    }
    return bag.pop();
  }
  function preview(id, i) {
    var c = document.getElementById(id),
      a = c.getContext("2d");
    a.fillStyle = "#191921";
    a.fillRect(0, 0, 64, 64);
    if (i === null) return;
    a.fillStyle = COL[i];
    SH[i].forEach((row, r) =>
      row.forEach((v, k) => {
        if (v) a.fillRect(8 + k * 12, 12 + r * 12, 11, 11);
      }),
    );
  }
  function hold() {
    if (state !== "play" || heldUsed) return;
    var i = p.i;
    if (held === null) {
      held = i;
      spawn();
    } else {
      var j = held;
      held = i;
      spawn(j);
    }
    heldUsed = true;
    preview("holdPreview", held);
    draw();
  }
  function spawn(forced) {
    var i =
      forced === undefined ? (nextPiece === null ? take() : nextPiece) : forced;
    if (forced === undefined) nextPiece = take();
    preview("nextPreview", nextPiece);
    p = {
      i: i,
      s: SH[i],
      c: COL[i],
      x: Math.floor((W - SH[i][0].length) / 2),
      y: 0,
    };
    if (hit(p.s, p.x, p.y)) {
      state = "over";
      pauseButton.hidden = true;
      t.textContent = "Perdu ! Score : " + score;
      go.textContent = "Rejouer";
      msg.classList.remove("hide");
    }
  }
  function lockP() {
    for (var r = 0; r < p.s.length; r++)
      for (var c = 0; c < p.s[r].length; c++)
        if (p.s[r][c] && p.y + r >= 0) b[p.y + r][p.x + c] = p.c;
    var n = 0;
    for (r = H - 1; r >= 0; r--)
      if (b[r].every(Boolean)) {
        b.splice(r, 1);
        b.unshift(new Array(W).fill(0));
        n++;
        r++;
      }
    score += [0, 100, 300, 500, 800][n];
    lines += n;
    MathV7.verifier();
    document.getElementById("s").textContent = score;
    document.getElementById("l").textContent = lines;
    document.getElementById("lv").textContent = 1 + Math.floor(lines / 10);
    heldUsed = false;
    if (sprint40 && lines >= (intermediaires.length + 1) * 10) {
      intermediaires.push(
        ((performance.now() - debutSprint) / 1000).toFixed(2),
      );
      MathV7.notice(lines + " lignes en " + intermediaires.at(-1) + " s");
      if (lines >= 40) {
        state = "over";
        pauseButton.hidden = true;
        msg.classList.remove("hide");
        t.textContent =
          "Temps aux 10, 20, 30 et 40 lignes en secondes — " +
          intermediaires.join(" / ");
        go.textContent = "Rejouer";
        sprint40 = false;
        return;
      }
    }
    spawn();
  }
  function down() {
    if (state !== "play") return false;
    if (!hit(p.s, p.x, p.y + 1)) {
      p.y++;
      return true;
    }
    lockP();
    return false;
  }
  function side(d) {
    if (state === "play" && !hit(p.s, p.x + d, p.y)) p.x += d;
  }
  function turn() {
    if (state !== "play") return;
    var n = rot(p.s),
      k = [0, -1, 1, -2, 2];
    for (var i = 0; i < k.length; i++)
      if (!hit(n, p.x + k[i], p.y)) {
        p.s = n;
        p.x += k[i];
        return;
      }
  }
  function drop() {
    if (state !== "play") return;
    while (down()) score += 2;
  }
  const pauseButton = document.getElementById("pause");
  function togglePause() {
    if (state === "play") {
      state = "paused";
      confortJeu.etatPartie?.(state === "paused");
      cancelAnimationFrame(raf);
      pauseButton.textContent = "Reprendre";
    } else if (state === "paused") {
      state = "play";
      confortJeu.etatPartie?.(state === "paused");
      pauseButton.textContent = "Pause";
      last = performance.now();
      raf = confortJeu.animer(loop);
    }
  }
  pauseButton.onclick = togglePause;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "play") togglePause();
  });
  function draw() {
    if (state === "paused") return;
    if (!MathV7.isTest() && Number.isFinite(score) && score > mathBest) {
      mathBest = score;
      try {
        stockageJeux.setItem("math.v71.tetris.best", String(mathBest));
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    x.fillStyle = "#17171b";
    x.fillRect(0, 0, W * S, H * S);
    paysageJeu(x, W * S, H * S);
    for (var r = 0; r < H; r++)
      for (var c = 0; c < W; c++)
        if (b[r][c]) {
          x.fillStyle = b[r][c];
          x.fillRect(c * S + 1, r * S + 1, S - 2, S - 2);
        }
    if (state === "play" && p) {
      var ghostY = p.y;
      while (!hit(p.s, p.x, ghostY + 1)) ghostY++;
      x.fillStyle = p.c;
      x.globalAlpha = 0.22;
      for (var gr = 0; gr < p.s.length; gr++)
        for (var gc = 0; gc < p.s[gr].length; gc++)
          if (p.s[gr][gc])
            x.fillRect((p.x + gc) * S + 1, (ghostY + gr) * S + 1, S - 2, S - 2);
      x.globalAlpha = 1;
      x.fillStyle = p.c;
      for (r = 0; r < p.s.length; r++)
        for (c = 0; c < p.s[r].length; c++)
          if (p.s[r][c])
            x.fillRect((p.x + c) * S + 1, (p.y + r) * S + 1, S - 2, S - 2);
    }
  }
  function loop(ts) {
    if (state === "play") {
      var d = Math.max(90, 700 - Math.floor(lines / 10) * 60);
      acc += Math.min(120,ts - last);
      last = ts;
      if (acc > d) {
        acc = 0;
        down();
      }
    }
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  let sprint40 = false,
    debutSprint,
    intermediaires;
  MathV7.option("Sprint de 40 lignes", () => {
    sprint40 = true;
    start();
  });
  function start() {
    debutSprint = performance.now();
    intermediaires = [];
    pauseButton.hidden = false;
    pauseButton.textContent = "Pause";
    b = [];
    for (var r = 0; r < H; r++) b.push(new Array(W).fill(0));
    score = 0;
    lines = 0;
    bag = [];
    nextPiece = null;
    held = null;
    heldUsed = false;
    preview("holdPreview", null);
    document.getElementById("lv").textContent = 1;
    document.getElementById("s").textContent = 0;
    document.getElementById("l").textContent = 0;
    state = "play";
    confortJeu.etatPartie?.(state === "paused");
    msg.classList.add("hide");
    spawn();
    last = performance.now();
    acc = 0;
    cancelAnimationFrame(raf);
    raf = confortJeu.animer(loop);
  }
  document.addEventListener("keydown", function (e) {
    var k = e.key;
    if (k.toLowerCase() === "p" && !e.repeat) {
      togglePause();
      return;
    }
    if (state !== "play") return;
    if (k === " " && e.repeat) {
      e.preventDefault();
      return;
    }
    if (k.toLowerCase() === "c") {
      e.preventDefault();
      hold();
      return;
    }
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].indexOf(k) < 0)
      return;
    e.preventDefault();
    if (k === "ArrowLeft") side(-1);
    else if (k === "ArrowRight") side(1);
    else if (k === "ArrowUp") turn();
    else if (k === "ArrowDown") down();
    else drop();
    draw();
  });
  function bind(id, fn) {
    document.getElementById(id).addEventListener("click", function () {
      fn();
      draw();
    });
  }
  bind("bl", function () {
    side(-1);
  });
  bind("br", function () {
    side(1);
  });
  bind("bt", turn);
  bind("bd", down);
  bind("bh", drop);
  bind("holdBtn", hold);
  go.onclick = start;
  b = [];
  for (var r = 0; r < H; r++) b.push(new Array(W).fill(0));
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "tetris",
      ...objectifsJeux["tetris"],
      modeBilan: () => (sprint40 ? "Sprint" : "Classique"),
      mesures: (valeur) => [lines, score, held != null ? lines : 0],
      defis: () => [held != null, score >= 300, score >= 1500, score >= 6000],
      actions: [
      {id:"niveau129",label:"Niveau de vitesse",default:1,min:1,max:11},
        {
          id: "score",
          label: "Fixer le score",
          default: 5000,
          min: 0,
          max: 1000000,
        },
        {
          id: "lines",
          label: "Lignes / vitesse",
          default: 20,
          min: 0,
          max: 100,
        },
        { id: "clear", label: "Vider le plateau" },
      ],
    },
    () => lines || 0,
    {
      score: (v) => {
        score = v;
        document.getElementById("s").textContent = score;
        draw();
      },
      niveau129: (v) => { lines=(v-1)*10;document.getElementById("l").textContent=lines;document.getElementById("lv").textContent=v },
    lines: (v) => {
        lines = v;
        document.getElementById("l").textContent = lines;
        document.getElementById("lv").textContent = 1 + Math.floor(lines / 10);
        draw();
      },
      clear: (v) => {
        b = Array.from({ length: H }, () => Array(W).fill(0));
        draw();
      },
    },
  );
  MathV7.option("Voir le record", () => MathV7.notice("Record : " + mathBest));
  MathV7.option("Réserve de pièce", () => {
    if (state === "play") hold();
  });
})();
