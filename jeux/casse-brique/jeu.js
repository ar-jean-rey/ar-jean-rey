(function () {
  var W = 360,
    H = 480,
    cv = document.getElementById("c"),
    x = cv.getContext("2d");
  var msg = document.getElementById("msg"),
    t = document.getElementById("t"),
    go = document.getElementById("go");
  var LV = [
    ["11111111", "1B1111B1", "11111111", "11111111"],
    ["12121212", "21212121", "1B1221B1", "21212121", "12121212"],
    ["2.2.2.2.", ".1B1B1B1", "2.2.2.2.", ".1B1B1B1", "2.2.2.2."],
    ["33333333", "2222B222", "11111111", "1B1111B1", "..1111.."],
    ["3B3333B3", "22222222", "3.1BB1.3", "22222222", "11111111", "1B1111B1"],
    ["33333333", "3B3223B3", "32211223", "3B3223B3", "33333333", "11111111"],
  ];
  LV.push(
    ["1.2222.1", ".3B33B3.", "22333322", ".2B22B2.", "11111111"],
    ["33333333", "3B....B3", "3.2222.3", "3.2BB2.3", "33333333"],
    ["1.1.1.1.", ".2.2.2.2", "3.3.3.3.", ".B.B.B.B", "33333333", "22222222"],
    ["33333333", "3B3BB3B3", "33333333", "22222222", "33333333", "11111111"],
  );
  LV.push(
    ["3..22..3", "23.11.32", "12B33B21", ".123321.", "..2BB2..", "...11..."],
    ["B......B", "23....32", "123..321", "21233212", "1.B22B.1", "3..11..3"],
    ["..3333..", ".32BB23.", "32.11.23", "32.11.23", ".32BB23.", "..3333.."],
    [
      "B122221B",
      "3.3..3.3",
      "2B.33.B2",
      "1.2BB2.1",
      "33.22.33",
      "2.3113.2",
      "B3....3B",
    ],
  );
  LV.push(
    ["...BB...","..2332..",".231132.","23.11.32","B..22..B","23.11.32",".231132."],
    ["333..333","2B1..1B2","2..33..2","1.3223.1","..1BB1..",".32..23.","33....33"],
    ["B22..22B",".33..33.","..3113..","...BB...","..3113..",".33..33.","B22..22B"],
    ["332BB233","3......3","3.3223.3","2.2BB2.2","2.3333.2","3......3","333..333"]
  );
  const citrouille = [
    "....2...",
    "..1111..",
    ".111111.",
    "11.11.11",
    "11111111",
    "1.1111.1",
    ".1....1.",
    "..1BB1..",
  ];
  const plans = {
    halloween: citrouille,
    newyear: [
      "1..BB..1",
      ".1.22.1.",
      "..1111..",
      "B112211B",
      "..1111..",
      ".1.22.1.",
      "1..BB..1",
    ],
    valentine: [
      ".11..11.",
      "1BB11BB1",
      "11111111",
      ".111111.",
      "..1221..",
      "...11...",
    ],
    easter: [
      "...11...",
      "..1221..",
      ".111111.",
      ".B1BB1B.",
      "11111111",
      "12211221",
      ".111111.",
      "..1111..",
    ],
    nicolas: [
      "...BB...",
      "..1221..",
      ".211112.",
      "111BB111",
      ".211112.",
      "..1221..",
      "...11...",
    ],
    carnival: [
      "..1..1..",
      ".111111.",
      "..1BB1..",
      ".111111.",
      "..1221..",
      "11.11.11",
      ".111111.",
    ],
    belgium: [
      "..B...B.",
      ".111.111",
      "11.111.1",
      "........",
      "1.111.11",
      "111.111.",
      ".B...B..",
    ],
    april: [
      ".....111",
      "...11221",
      "..111B21",
      ".11B111.",
      "111111..",
      "1B11....",
      "11......",
    ],
  };
  const mode = document.getElementById("parcours");
  const noms = { halloween: "Citrouille" };
  mode.hidden = !plans[saisonJeu];
  mode.add(new Option("Classique", "classic"));
  for (const id of saisonsDisponibles.filter((id) => plans[id]))
    mode.add(new Option(noms[id] || universJeux[id].lieu, id));
  mode.value = plans[saisonJeu] ? saisonJeu : "classic";
  mode.onchange = () => {
    build();
    draw();
  };
  t.textContent = LV.length + " niveaux à terminer";
  const HP = { 1: "#60a5fa", 2: "#a78bfa", 3: "#f472b6" };
  var PU = {
    E: { c: "#38bdf8", n: "Raquette large !" },
    M: { c: "#4ade80", n: "Multi-balles !" },
    L: { c: "#fb923c", n: "Balle ralentie !" },
    V: { c: "#f472b6", n: "+1 vie !" },
    F: { c: "#ef4444", n: "Boule de feu !" },
  };
  var BAG = "EEMMLLVF";
  var bricks,
    pad,
    balls,
    caps,
    fx,
    toast,
    score,
    lives,
    level,
    base,
    launched,
    state = "ready",
    best = 0,
    raf,
    keys = {};
  try {
    best = +stockageJeux.getItem("briques") || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  document.getElementById("r").textContent = best;
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  let creation = null;
  function build() {
    bricks = [];
    const plan =
      level === 1 && creation
        ? creation
        : level === 1 && plans[mode.value]
          ? plans[mode.value]
          : LV[level - 1];
    plan.forEach(function (row, r) {
      for (var c = 0; c < 8; c++) {
        var ch = row.charAt(c);
        if (ch === ".") continue;
        bricks.push({
          x: c * 44 + 4,
          y: r * 22 + 50,
          hp: ch === "B" ? 1 : +ch,
          bonus: ch === "B",
        });
      }
    });
  }
  function prep() {
    launched = false;
    caps = [];
    base = 4.4 + level * 0.25;
    balls = [{ x: pad.x + pad.w / 2, y: pad.y - 7, vx: 0, vy: 0, r: 6 }];
  }
  function start() {
    pad = { x: W / 2 - 35, y: H - 30, w: 70, h: 10 };
    fx = { wide: 0, slow: 0, fire: 0 };
    toast = { t: "", n: 0 };
    score = 0;
    lives = 3;
    level = 1;
    build();
    prep();
    state = "play";
    msg.classList.add("hide");
    cancelAnimationFrame(raf);
    loop();
  }
  function launch() {
    if (state !== "play" || launched) return;
    launched = true;
    balls[0].vx = (Math.random() < 0.5 ? -1 : 1) * 2.6;
    balls[0].vy = -base;
  }
  function end(win) {
    state = "over";
    if (!MathV7.isTest() && score > best) {
      best = score;
      document.getElementById("r").textContent = best;
      try {
        stockageJeux.setItem("briques", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    t.textContent =
      (win ? "Bravo, " + LV.length + " niveaux terminés ! " : "Perdu ! ") +
      "Score : " +
      score;
    go.textContent = "Rejouer";
    msg.classList.remove("hide");
  }
  function drop(br) {
    var k = BAG.charAt(Math.floor(Math.random() * BAG.length));
    caps.push({ x: br.x + 20, y: br.y + 9, t: k });
  }
  function apply(k) {
    toast = { t: PU[k].n, n: 100 };
    score += 20;
    if (k === "E") fx.wide = 720;
    else if (k === "L") fx.slow = 600;
    else if (k === "F") fx.fire = 420;
    else if (k === "V") lives = Math.min(5, lives + 1);
    else if (k === "M" && launched) {
      var add = [];
      balls.forEach(function (b) {
        var s = Math.hypot(b.vx, b.vy),
          a0 = Math.atan2(b.vy, b.vx);
        [-0.5, 0.5].forEach(function (a) {
          add.push({
            x: b.x,
            y: b.y,
            vx: Math.cos(a0 + a) * s,
            vy: Math.sin(a0 + a) * s,
            r: 6,
          });
        });
      });
      balls = balls.concat(add).slice(0, 6);
    }
  }
  function hitBrick(b, br) {
    if (fx.fire > 0) br.hp = 0;
    else {
      if (b.x > br.x && b.x < br.x + 40) b.vy = -b.vy;
      else b.vx = -b.vx;
      br.hp--;
    }
    if (br.hp <= 0) {
      score += 10;
      if (br.bonus || Math.random() < 0.07) drop(br);
    } else score += 2;
  }
  function nextLevel() {
    if (level >= LV.length) {
      end(true);
      return;
    }
    level++;
    score += 100;
    build();
    prep();
    toast = { t: "Niveau " + level + " ! Clique pour lancer", n: 140 };
  }
  function update() {
    if (keys.l) pad.x -= 6;
    if (keys.r) pad.x += 6;
    pad.w += ((fx.wide > 0 ? 110 : 70) - pad.w) * 0.2;
    pad.x = clamp(pad.x, 0, W - pad.w);
    ["wide", "slow", "fire"].forEach(function (k) {
      if (fx[k] > 0) fx[k]--;
    });
    if (toast.n > 0) toast.n--;
    if (!launched) {
      balls[0].x = pad.x + pad.w / 2;
      balls[0].y = pad.y - balls[0].r - 1;
    } else {
      var m = fx.slow > 0 ? 0.7 : 1;
      balls.forEach(function (b) {
        b.x += b.vx * m;
        b.y += b.vy * m;
        if (b.x < b.r || b.x > W - b.r) {
          b.vx = -b.vx;
          b.x = clamp(b.x, b.r, W - b.r);
        }
        if (b.y < b.r) {
          b.vy = Math.abs(b.vy);
          b.y = b.r;
        }
        if (
          b.vy > 0 &&
          b.y + b.r >= pad.y &&
          b.y + b.r <= pad.y + pad.h + 8 &&
          b.x >= pad.x - 4 &&
          b.x <= pad.x + pad.w + 4
        ) {
          var k = (b.x - pad.x - pad.w / 2) / (pad.w / 2),
            sp = Math.min(8, Math.hypot(b.vx, b.vy) + 0.12);
          b.vx = k * sp * 0.8;
          b.vy = -Math.sqrt(Math.max(1, sp * sp - b.vx * b.vx));
        }
        for (var i = 0; i < bricks.length; i++) {
          var br = bricks[i];
          if (br.hp <= 0) continue;
          if (
            b.x + b.r > br.x &&
            b.x - b.r < br.x + 40 &&
            b.y + b.r > br.y &&
            b.y - b.r < br.y + 18
          ) {
            hitBrick(b, br);
            break;
          }
        }
      });
      balls = balls.filter(function (b) {
        return b.y <= H + 10;
      });
    }
    caps.forEach(function (c) {
      c.y += 2.2;
    });
    caps = caps.filter(function (c) {
      if (c.y > H) return false;
      if (
        c.y + 7 > pad.y &&
        c.y < pad.y + pad.h &&
        c.x > pad.x - 12 &&
        c.x < pad.x + pad.w + 12
      ) {
        apply(c.t);
        return false;
      }
      return true;
    });
    if (
      !bricks.some(function (b) {
        return b.hp > 0;
      })
    ) {
      nextLevel();
      return;
    }
    if (launched && balls.length === 0) {
      lives--;
      fx = { wide: 0, slow: 0, fire: 0 };
      if (lives <= 0) {
        end(false);
        return;
      }
      prep();
      toast = {
        t: "Il te reste " + lives + " vie" + (lives > 1 ? "s" : ""),
        n: 90,
      };
    }
  }
  function draw() {
    x.fillStyle = SEASONS[mode.value].bg || "#17171b";
    x.fillRect(0, 0, W, H);
    paysageJeu(x, W, H);
    bricks.forEach(function (b) {
      if (b.hp <= 0) return;
      x.fillStyle = b.bonus
        ? "#fbbf24"
        : (b.hp === 1 && SEASONS[mode.value].accent) || HP[Math.min(3, b.hp)];
      x.beginPath();
      x.roundRect(b.x, b.y, 40, 18, 4);
      x.fill();
      x.fillStyle = "#ffffff44";
      x.fillRect(b.x + 3, b.y + 2, 34, 2);
      x.fillStyle = "#00000026";
      x.fillRect(b.x + 3, b.y + 14, 34, 2);
      if (b.bonus) {
        x.fillStyle = "#111";
        x.font = "bold 13px Arial";
        x.textAlign = "center";
        x.fillText("★", b.x + 20, b.y + 14);
      }
    });
    caps.forEach(function (c) {
      x.fillStyle = PU[c.t].c;
      x.fillRect(c.x - 13, c.y - 7, 26, 14);
      x.fillStyle = "#111";
      x.font = "bold 11px Arial";
      x.textAlign = "center";
      x.fillText(c.t, c.x, c.y + 4);
    });
    x.fillStyle = fx.wide > 0 ? "#38bdf8" : MathV7.color("#8b5cf6");
    x.beginPath();
    x.roundRect(pad.x,pad.y,pad.w,pad.h,pad.h/2);
    x.fill();
    x.fillStyle="#ffffffaa";
    x.fillRect(pad.x+6,pad.y+2,pad.w-12,2);
    balls.forEach(function (b) {
      const reflet=x.createRadialGradient(b.x-b.r*.3,b.y-b.r*.4,0,b.x,b.y,b.r);
      reflet.addColorStop(0,"#fff");
      reflet.addColorStop(.55,fx.fire>0?"#ffd162":"#dfedff");
      reflet.addColorStop(1,fx.fire>0?"#ff5317":"#879bd0");
      x.fillStyle=reflet;
      x.beginPath();
      x.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      x.fill();
    });
    x.textAlign = "left";
    x.font = "12px Arial";
    x.fillStyle = "#ddd";
    var hud = [];
    if (fx.wide > 0) hud.push("Large " + Math.ceil(fx.wide / 60) + "s");
    if (fx.slow > 0) hud.push("Lent " + Math.ceil(fx.slow / 60) + "s");
    if (fx.fire > 0) hud.push("Feu " + Math.ceil(fx.fire / 60) + "s");
    x.fillText(hud.join("  "), 8, H - 8);
    if (toast.n > 0) {
      x.globalAlpha = Math.min(1, toast.n / 30);
      x.fillStyle = "#fff";
      x.font = "bold 20px Arial";
      x.textAlign = "center";
      x.fillText(toast.t, W / 2, H / 2 + 60);
      x.globalAlpha = 1;
    }
    document.getElementById("s").textContent = score;
    document.getElementById("v").textContent = lives;
    document.getElementById("lv").textContent = level;
  }
  function loop() {
    if (state === "play") update();
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  function mv(e) {
    var r = cv.getBoundingClientRect();
    pad.x = clamp(
      ((e.clientX - r.left) * W) / r.width - pad.w / 2,
      0,
      W - pad.w,
    );
  }
  cv.addEventListener("pointermove", mv);
  cv.addEventListener("pointerdown", function (e) {
    mv(e);
    launch();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      keys.l = true;
      e.preventDefault();
    }
    if (e.key === "ArrowRight") {
      keys.r = true;
      e.preventDefault();
    }
    if (e.key === " ") {
      e.preventDefault();
      launch();
    }
  });
  document.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft") keys.l = false;
    if (e.key === "ArrowRight") keys.r = false;
  });
  go.onclick = start;
  pad = { x: W / 2 - 35, y: H - 30, w: 70, h: 10 };
  fx = { wide: 0, slow: 0, fire: 0 };
  toast = { t: "", n: 0 };
  score = 0;
  lives = 3;
  level = 1;
  build();
  prep();
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.option("Dessiner un niveau", () => {
    const d = fenetreJeu("Mon niveau");
    const plan =
      JSON.parse(stockageJeux.getItem("jeux.briquesPlan") || "null") ||
      Array(6).fill("........");
    const grille = document.createElement("div");
    grille.className = "atelierGrille";
    d.append("Clique pour changer la résistance. B donne un bonus.", grille);
    for (let i = 0; i < 48; i++) {
      const r = i >> 3,
        c = i % 8,
        b = document.createElement("button");
      function peindre() {
        b.textContent = plan[r][c];
        b.style.background = {
          ".": "#202737",
          1: "#396490",
          2: "#6c4caf",
          3: "#8c334b",
          B: "#136449",
        }[plan[r][c]];
      }
      b.onclick = () => {
        const ligne = [...plan[r]];
        ligne[c] = ".123B"[(".123B".indexOf(ligne[c]) + 1) % 5];
        plan[r] = ligne.join("");
        peindre();
      };
      peindre();
      grille.append(b);
    }
    const lancer = document.createElement("button");
    lancer.textContent = "Sauver et tester";
    lancer.onclick = () => {
      if (!/[123B]/.test(plan.join("")))
        return (lancer.textContent = "Ajoute une brique");
      stockageJeux.setItem("jeux.briquesPlan", JSON.stringify(plan));
      stockageJeux.isoler();
      creation = plan;
      d.close();
      start();
    };
    d.append(lancer);
  });
  MathV7.register(
    {
      id: "casse-brique",
      ...objectifsJeux["casse-brique"],
      mesures: (valeur) => [
        valeur,
        balls?.length > 1 ? score : 0,
        lives >= 2 ? score : 0,
      ],
      defis: () => [
        balls?.length >= 2,
        score >= 100 && lives >= 3,
        level >= 2,
        level >= 4,
      ],
      actions: [
        { id: "lives", label: "Vies", default: 5, min: 1, max: 99 },
        {
          id: "level",
          label: "Choisir un niveau",
          default: 2,
          min: 1,
          max: LV.length,
        },
        { id: "multi", label: "Multiballe" },
      ],
    },
    () => score,
    {
      lives: (v) => {
        lives = v;
        draw();
      },
      level: (v) => {
        start();
        level = v;
        build();
        prep();
        draw();
      },
      multi: (v) => {
        if (state !== "play") throw Error("Lance une partie");
        apply("M");
      },
    },
  );
  MathV7.option("Nouvelle balle", () => {
    if (state !== "play" || launched)
      throw Error("Disponible avant le lancement");
    prep();
    draw();
  });
})();
