(function () {
  let mathGod = false,
    mathDifficulty = 1;

  var cv = document.getElementById("c"),
    ctx = cv.getContext("2d"),
    W = 360,
    H = 540;
  var msg = document.getElementById("msg"),
    msgtxt = document.getElementById("msgtxt"),
    go = document.getElementById("go");
  var scoreEl = document.getElementById("score"),
    bestEl = document.getElementById("best");
  var best = 0,
    state = "ready",
    bird,
    pipes,
    score,
    frame,
    raf;
  var GRAV = 0.42,
    JUMP = -7.2,
    GAP = 150,
    SPEED = 2.4,
    PW = 56;
  try {
    best = parseInt(stockageJeux.getItem("flappybest"), 10) || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  bestEl.textContent = best;

  let parcours, modePartie, atelierVol;
  function reset() {
    bird = { x: 90, y: H / 2, vy: 0, r: 14 };
    pipes = [];
    parcours = scenery;
    modePartie = mathDifficulty;
    score = 0;
    GAP = mathDifficulty === 0 ? 180 : mathDifficulty === 2 ? 130 : 150;
    SPEED = mathDifficulty === 2 ? 3 : 2.4;
    frame = 0;
    scoreEl.textContent = 0;
  }
  function addPipe() {
    const phase = Math.floor(frame / 90);
    const altitude =
      scenery < 4
        ? Math.random()
        : 0.5 + 0.36 * Math.sin(scenery + phase * (0.55 + scenery * 0.06));
    if (atelierVol) GAP = atelierVol.gap;
    const top = atelierVol ? atelierVol.y : 60 + altitude * (H - GAP - 160);
    pipes.push({ x: W, top: top, gap: GAP, passed: false });
  }
  function flap() {
    if (state === "ready" || state === "over") {
      begin();
      return;
    }
    if (state === "play") bird.vy = JUMP;
  }
  function begin() {
    reset();
    state = "play";
    msg.classList.add("hide");
    bird.vy = JUMP;
    cancelAnimationFrame(raf);
    loop();
  }
  function end() {
    state = "over";
    if (!MathV7.isTest() && score > best) {
      best = score;
      bestEl.textContent = best;
      try {
        stockageJeux.setItem("flappybest", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    msgtxt.textContent = "Perdu ! Score : " + score;
    go.textContent = "Rejouer";
    msg.classList.remove("hide");
  }
  function update() {
    frame++;
    bird.vy += GRAV;
    bird.y += bird.vy;
    if (frame % 90 === 1) addPipe();
    for (var i = pipes.length - 1; i >= 0; i--) {
      var p = pipes[i];
      p.x -= SPEED;
      if (!p.passed && p.x + PW < bird.x) {
        p.passed = true;
        score++;
        MathV7.verifier();
        GAP = Math.max(
          100,
          (mathDifficulty === 0 ? 180 : mathDifficulty === 2 ? 130 : 150) -
            6 * Math.floor(score / 5),
        );
        SPEED = Math.min(
          4.8,
          (mathDifficulty === 2 ? 3 : 2.4) + 0.22 * Math.floor(score / 5),
        );
        scoreEl.textContent = score;
      }
      if (p.x + PW < 0) pipes.splice(i, 1);
      else if (
        bird.x + bird.r > p.x &&
        bird.x - bird.r < p.x + PW &&
        (bird.y - bird.r < p.top || bird.y + bird.r > p.top + p.gap)
      )
        if (!mathGod) end();
    }
    if (bird.y + bird.r > H - 20 || bird.y - bird.r < 0) {
      if (mathGod) {
        bird.y = Math.max(bird.r, Math.min(H - 20 - bird.r, bird.y));
        bird.vy = 0;
      } else end();
    }
  }
  const lieux = [
    "christmas",
    "halloween",
    ...ordreUnivers.filter((id) => !["christmas", "halloween"].includes(id)),
  ];
  let scenery = terrainJeu ? lieux.indexOf(saisonJeu) + 4 : 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    const lieu = universJeux[lieux[scenery - 4]];
    g.addColorStop(
      0,
      lieu?.ciel ||
        ["#26262e", "#15334e", "#0c463d", "#8c3852", "#205377", "#48244e"][
          scenery
        ],
    );
    g.addColorStop(1, "#111116");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (scenery === 4) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.lineWidth = 7 + i * 4;
        ctx.strokeStyle = ["#38ebc83d", "#8392ff42", "#c3ffbc44"][i];
        for (let x = 0; x <= W; x += 4)
          ctx.lineTo(
            x,
            55 +
              i * 14 +
              Math.sin(
                x * 0.018 +
                  i * 0.5 +
                  (confortJeu.reg.repos ? 0 : frame * 0.008),
              ) *
                25,
          );
        ctx.stroke();
      }
      ctx.restore();
      ctx.fillStyle = "#ffefca";
      ctx.beginPath();
      ctx.arc(W * 0.76, 80, 35, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 2; i++) {
        const pos =
          ((frame * (0.52 + i * 0.18) + i * 230 + 120) % (W + 160)) - 80;
        ctx.save();
        ctx.translate(pos, 68 + i * 72 + Math.sin(pos / 42) * 10);
        ctx.scale(i ? 0.7 : 1, i ? 0.7 : 1);
        ctx.strokeStyle = "#ffe19c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-26, 12);
        ctx.lineTo(15, 12);
        ctx.quadraticCurveTo(23, 12, 24, 5);
        ctx.moveTo(-17, 11);
        ctx.lineTo(-17, 4);
        ctx.moveTo(9, 11);
        ctx.lineTo(9, 4);
        ctx.stroke();
        ctx.fillStyle = "#a82643";
        ctx.beginPath();
        ctx.moveTo(-29, -12);
        ctx.lineTo(-18, -12);
        ctx.lineTo(-15, -3);
        ctx.lineTo(18, -3);
        ctx.lineTo(12, 6);
        ctx.lineTo(-23, 6);
        ctx.fill();
        ctx.fillStyle = "#f5ba52";
        ctx.fillRect(-13, -16, 13, 13);
        ctx.fillStyle = "#1a7259";
        ctx.fillRect(-8, -16, 3, 13);
        ctx.font = "25px system-ui";
        ctx.fillText("🦌", 32, 2);
        ctx.restore();
      }
    }
    if (scenery === 4) {
      ctx.fillStyle = "#e9faff";
      for (let i = 0; i < 44; i++) {
        const y = (i * 73 + frame * 0.6) % H;
        ctx.fillRect((i * 83 + Math.sin(y / 42) * 7 + W) % W, y, 2, 2);
      }
    } else if (scenery === 5) {
      ctx.fillStyle = "#ffcc7b";
      ctx.beginPath();
      ctx.arc(W * 0.75, 72, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1c1027";
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        const x = W - ((frame * 0.26 + 53 * i) % W);
        const y = 52 + i * 19;
        ctx.beginPath();
        ctx.moveTo(x - 11, y - 4);
        ctx.quadraticCurveTo(x - 4, y - 6, x, y + 3);
        ctx.quadraticCurveTo(x + 4, y - 6, x + 11, y - 4);
        ctx.stroke();
      }
    }
    const pipeColor =
      scenery === 4
        ? "#57abc6"
        : scenery === 5
          ? "#d46220"
          : lieu?.arbre || "#8b5cf6";
    ctx.fillStyle = pipeColor;
    pipes.forEach(function (p) {
      ctx.fillRect(p.x, 0, PW, p.top);
      ctx.fillRect(p.x, p.top + p.gap, PW, H - p.top - p.gap);
      ctx.fillStyle =
        scenery === 4 ? "#e2faff" : scenery === 5 ? "#ffa845" : "#a78bfa";
      ctx.fillRect(p.x - 4, p.top - 16, PW + 8, 16);
      ctx.fillRect(p.x - 4, p.top + p.gap, PW + 8, 16);
      ctx.fillStyle = pipeColor;
    });
    ctx.fillStyle = "#3b3b46";
    ctx.fillRect(0, H - 20, W, 20);
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(Math.max(-0.5, Math.min(1.1, bird.vy * 0.07)));
    ctx.fillStyle =
      SEASONS[document.documentElement.dataset.mathSkin]?.accent ||
      { ocean: "#76d5fa", forest: "#98e5a6", sunset: "#f6ba70" }[
        document.documentElement.dataset.mathSkin
      ] ||
      "#f4e7ff";
    ctx.beginPath();
    ctx.arc(0, 0, bird.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#7c3aed";
    ctx.beginPath();
    ctx.arc(-4, 4, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath();
    ctx.arc(6, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(22, 3);
    ctx.lineTo(12, 7);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";
    if (state !== "ready") ctx.fillText(score, W / 2, 70);
    ctx.font = "bold 14px system-ui";
    ctx.fillText("NIVEAU " + (1 + Math.floor(score / 5)), W / 2, 94);
  }
  function loop() {
    if (state === "play") update();
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  document.addEventListener("keydown", function (e) {
    if (e.repeat || e.defaultPrevented || confortJeu.pause || e.target.closest?.("input,select,textarea,dialog")) return;
    if (e.code === "Space" || e.key === "ArrowUp") {
      e.preventDefault();
      flap();
    }
  });
  cv.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    flap();
  });
  go.addEventListener("click", function () {
    begin();
  });
  reset();
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "flappy-birth",
      ...objectifsJeux["flappy-birth"],
      modeBilan: () => [modePartie, parcours].join(" / "),
      mesures: (valeur) => [
        valeur,
        modePartie === 1 ? score : 0,
        parcours === 1 ? score : 0,
      ],
      defis: () => [
        parcours === 1 && score >= 2,
        parcours === 2 && score >= 2,
        parcours === 3 && score >= 5,
        score >= 8 && modePartie === 2,
      ],
      actions: [
        {
          id: "score",
          label: "Fixer le score",
          default: 20,
          min: 0,
          max: 10000,
        },
        { id: "god", label: "Basculer le mode entraînement" },
        { id: "clear", label: "Retirer les tuyaux" },
      ],
    },
    () => score || 0,
    {
      score: (v) => {
        score = v;
        scoreEl.textContent = v;
      },
      god: (v) => {
        mathGod = !mathGod;
      },
      clear: (v) => {
        pipes = [];
        draw();
      },
    },
  );
  const paysages = ["Voyage", "Nuit", "Lagune", "Crépuscule"];
  const paysageActif = scenery;
  if (terrainJeu) {
    const noms = { christmas: "Neige", halloween: "Pleine lune" };
    paysages.push(noms[saisonJeu] || terrainJeu.lieu);
  }
  MathV7.option("Couloir d’entraînement", () => {
    const d = fenetreJeu("Régler le passage");
    d.insertAdjacentHTML(
      "beforeend",
      '<p>Entraînement sans record jusqu’au rechargement.</p><label>Ouverture <input type="range" min="90" max="190" value="160"></label><label>Hauteur <input type="range" min="0" max="100" value="50"></label><button>Jouer</button>',
    );
    d.lastChild.onclick = () => {
      const [a, b] = d.querySelectorAll("input");
      const gap = +a.value;
      atelierVol = { gap, y: 35 + ((H - gap - 100) * b.value) / 100 };
      stockageJeux.isoler();
      d.close();
      begin();
    };
  });
  MathV7.choice("Paysage", paysages, terrainJeu ? 4 : 0, (index) => {
    scenery = index === 4 ? paysageActif : index;
    draw();
  });
  MathV7.choice(
    "Difficulté (prochaine partie)",
    ["Facile", "Normal", "Expert"],
    1,
    (v) => (mathDifficulty = v),
  );
})();
