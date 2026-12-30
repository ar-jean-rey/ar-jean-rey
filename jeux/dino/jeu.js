(function () {
  let mathGod = false,
    mathDouble = true;

  var W = 480,
    H = 200,
    G = 165,
    cv = document.getElementById("c"),
    x = cv.getContext("2d");
  var msg = document.getElementById("msg"),
    t = document.getElementById("t"),
    go = document.getElementById("go");
  var d,
    obs,
    speed,
    score,
    timer,
    state = "ready",
    best = 0,
    raf,
    frame;
  try {
    best = +stockageJeux.getItem("dinobest") || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  document.getElementById("r").textContent = best;
  const pause = document.getElementById("pause");
  function togglePause() {
    if (state === "play") {
      state = "paused";
      confortJeu.etatPartie?.(state === "paused");
      cancelAnimationFrame(raf);
      pause.textContent = "Reprendre";
    } else if (state === "paused") {
      state = "play";
      confortJeu.etatPartie?.(state === "paused");
      pause.textContent = "Pause";
      loop();
    }
  }
  pause.onclick = togglePause;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "play") togglePause();
  });
  let poursuite = false,
    precedent = [],
    trace = [];
  MathV7.option("Afficher ou masquer la course précédente", () => {
    poursuite = !poursuite;
    MathV7.notice(
      poursuite ? "Fantôme actif après une tentative." : "Fantôme désactivé.",
    );
  });
  let numeroObstacle = 0;
  function start() {
    if (trace.length) precedent = trace;
    trace = [];
    numeroObstacle = 0;
    pause.hidden = false;
    pause.textContent = "Pause";
    mathDouble = true;
    d = { x: 50, y: G - 32, w: 30, h: 32, vy: 0 };
    obs = [];
    speed = 5;
    score = 0;
    timer = 40;
    frame = 0;
    state = "play";
    confortJeu.etatPartie?.(state === "paused");
    msg.classList.add("hide");
    cancelAnimationFrame(raf);
    loop();
  }
  function jump() {
    if (state !== "play") return;
    if (d.y >= G - d.h - 1) d.vy = -11.5;
    else if (mathDouble) {
      d.vy = -9;
      mathDouble = false;
      MathV7.verifier();
    }
  }
  function end() {
    state = "over";
    pause.hidden = true;
    var sc = Math.floor(score);
    if (!MathV7.isTest() && sc > best) {
      best = sc;
      document.getElementById("r").textContent = best;
      try {
        stockageJeux.setItem("dinobest", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    t.textContent = "Perdu ! Score : " + sc;
    go.textContent = "Rejouer";
    msg.classList.remove("hide");
  }
  function update() {
    frame++;
    d.vy += 0.65;
    d.y += d.vy;
    if (d.y >= G - d.h) {
      d.y = G - d.h;
      d.vy = 0;
      mathDouble = true;
    }
    if (--timer <= 0) {
      const rythme = 1 + ordreUnivers.indexOf(saisonJeu);
      const phase = ++numeroObstacle * (0.6 + rythme / 10) + rythme;
      obs.push({
        x: W,
        w: 23 + 9 * (terrainJeu ? Math.cos(phase) : 2 * Math.random() - 1),
        h: 40 + 14 * (terrainJeu ? Math.sin(phase) : 2 * Math.random() - 1),
      });
      timer = Math.max(
        32,
        85 +
          30 * (terrainJeu ? Math.cos(phase / 2) : 2 * Math.random() - 1) -
          speed * 3,
      );
    }
    obs.forEach(function (o) {
      o.x -= speed;
    });
    obs = obs.filter(function (o) {
      return o.x + o.w > -10;
    });
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i];
      if (
        !mathGod &&
        d.x + 5 < o.x + o.w &&
        d.x + d.w - 5 > o.x &&
        d.y + d.h - 4 > G - o.h
      ) {
        end();
        return;
      }
    }
    speed = Math.min(12, speed + 0.003);
    if (frame < 36000) trace[frame] = d.y;
    score += speed / 12;
    document.getElementById("s").textContent = Math.floor(score);
  }
  function draw() {
    var biome = Math.floor((score || 0) / 150) % 5,
      sky = ["#191a30", "#12333d", "#382437", "#153159", "#522b1f"][biome],
      ground = ["#4c3d65", "#426e68", "#a36272", "#85c8ed", "#d67d43"][biome];
    x.fillStyle = sky;
    x.fillRect(0, 0, W, H);
    paysageJeu(x, W, H);
    x.fillStyle = "#f4d7a3";
    x.beginPath();
    x.arc(390, 34, 18, 0, Math.PI * 2);
    x.fill();
    for (var i = 0; i < 6; i++) {
      var px = ((((i * 105 - (frame || 0) * 0.45) % 600) + 600) % 600) - 60;
      x.fillStyle = ground;
      x.beginPath();
      x.moveTo(px, 145);
      x.lineTo(px + 52, 75 + (i % 2) * 24);
      x.lineTo(px + 112, 145);
      x.fill();
    }
    if (biome === 3) {
      x.fillStyle = "#f1fbff";
      for (let i = 0; i < 36; i++)
        x.fillRect(
          (i * 97 - (frame % W) + W) % W,
          (i * 67 + frame * 0.6) % G,
          2,
          2,
        );
    }
    if (biome === 4) {
      x.fillStyle = "#ffc48e";
      for (let i = 0; i < 8; i++)
        x.fillRect((i * 79 - ((2 * frame) % W) + W) % W, 40 + i * 12, 18, 1);
    }
    x.fillStyle = ground;
    x.fillRect(0, G, W, H - G);
    x.fillStyle = "#f4f4f866";
    x.font = "12px system-ui";
    x.fillText("NIVEAU " + (1 + Math.floor((score || 0) / 150)), 10, 18);
    x.fillStyle = "#3b3b46";
    x.fillRect(0, G, W, 3);
    x.fillStyle = "#8b5cf6";
    obs.forEach(function (o) {
      x.fillStyle = "#4da87f";
      x.fillRect(o.x + o.w * 0.35, G - o.h, o.w * 0.35, o.h);
      x.fillRect(o.x, G - o.h * 0.65, o.w * 0.45, 6);
      x.fillRect(o.x, G - o.h * 0.85, 5, o.h * 0.25);
      x.fillRect(o.x + o.w * 0.55, G - o.h * 0.45, o.w * 0.45, 5);
      x.fillRect(o.x + o.w - 5, G - o.h * 0.65, 5, o.h * 0.25);
    });
    x.save();
    x.translate(d.x, d.y);
    var skin = document.documentElement.dataset.mathSkin,
      tint =
        skin === "sunset"
          ? "#f0a76a"
          : skin === "ocean"
            ? "#6dd9ef"
            : "#87dc9b";
    x.fillStyle = SEASONS[skin]?.accent || tint;
    x.fillRect(9, 11, 15, 16);
    x.fillRect(15, 2, 15, 12);
    x.fillRect(21, 11, 9, 6);
    x.fillRect(2, 12, 9, 5);
    x.fillRect(0, 8, 5, 8);
    x.fillStyle = "#10251d";
    x.fillRect(25, 5, 3, 3);
    x.fillStyle = "#d5f3c7";
    x.fillRect(19, 12, 8, 3);
    x.fillStyle = SEASONS[skin]?.accent || tint;
    if (poursuite && precedent[frame] != null) {
      x.save();
      x.globalAlpha = 0.5;
      x.strokeStyle = "#5cf9cc";
      x.lineWidth = 3;
      x.strokeRect(5, precedent[frame] - d.y + 9, 20, 16);
      x.strokeRect(19, precedent[frame] - d.y, 12, 11);
      x.restore();
    }
    var stride = state === "play" && Math.floor((frame || 0) / 6) % 2 ? 3 : 0;
    x.fillRect(10, 25, 5, 7 - stride);
    x.fillRect(20, 25, 5, 4 + stride);
    x.restore();
  }
  function loop() {
    if (state === "play") update();
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  document.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.key.toLowerCase() === "p") {
      togglePause();
      return;
    }
    if (e.key === " " && e.target === pause && state === "paused") return;
    if (e.key === " " || e.key === "ArrowUp") {
      e.preventDefault();
      jump();
    }
  });
  cv.addEventListener("pointerdown", function (e) {
    e.preventDefault();
    jump();
  });
  go.onclick = start;
  d = { x: 50, y: G - 32, w: 30, h: 32, vy: 0 };
  obs = [];
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "dino",
      ...objectifsJeux["dino"],
      mesures: (valeur) => [valeur, numeroObstacle, !mathDouble ? score : 0],
      defis: () => [
        mathDouble === false,
        numeroObstacle >= 3,
        speed >= 7,
        speed >= 9,
      ],
      actions: [
        {
          id: "score",
          label: "Fixer le score",
          default: 500,
          min: 0,
          max: 100000,
        },
        { id: "god", label: "Basculer le mode entraînement" },
        { id: "clear", label: "Retirer les obstacles" },
      ],
    },
    () => score || 0,
    {
      score: (v) => {
        if (state !== "play") throw Error("Lance une partie");
        score = v;
        document.getElementById("s").textContent = Math.floor(score);
      },
      god: (v) => {
        mathGod = !mathGod;
      },
      clear: (v) => {
        obs = [];
        draw();
      },
    },
  );
  MathV7.notice("Double saut disponible");
})();
