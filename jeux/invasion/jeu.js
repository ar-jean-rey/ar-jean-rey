(function () {
  var W = 360,
    H = 480,
    cv = document.getElementById("c"),
    x = cv.getContext("2d");
  var msg = document.getElementById("msg"),
    t = document.getElementById("t"),
    go = document.getElementById("go");
  var LV = [
    ["11111111", "1G1111G1", "11111111"],
    ["11111111", "1G2222G1", "11111111", "11111111"],
    ["2.2.2.2.", "11111111", "1G1111G1", "22222222"],
    ["22222222", "2G2222G2", "11111111", "1G1111G1", "11111111"],
    ["2G2..2G2", "22222222", "1.1.1.1.", "G111111G"],
    ["22222222", "2G2GG2G2", "22222222", "1G1111G1"],
    "boss",
  ];
  const formations = {
    nicolas: ["...11...", "..1GG1..", ".111111.", "..1111..", "...11..."],
    carnival: [".11..11.", ".1G11G1.", "..1111..", "...11...", ".111111."],
    belgium: ["..11..11", ".1G11G11", "11..11..", "11111111"],
    april: ["....1111", "...111G1", "..11G11.", ".11111..", "11......"],
    halloween: ["1......1", "11.11.11", "1G1111G1", ".11..11.", "...11..."],
    newyear: ["1..11..1", ".1.GG.1.", "..1111..", ".11..11.", "1..11..1"],
    valentine: [".11..11.", "1G1111G1", ".111111.", "..1111..", "...11..."],
    easter: ["...11...", "..1GG1..", ".111111.", ".111111.", "..1111.."],
  };
  if (terrainJeu && saisonJeu !== "christmas") LV[0] = formations[saisonJeu];
  var PU = {
    T: { c: "#38bdf8", n: "Tir triple !" },
    R: { c: "#fbbf24", n: "Tir rapide !" },
    S: { c: "#4ade80", n: "Bouclier !" },
    V: { c: "#f472b6", n: "+1 vie !" },
    X: { c: "#ef4444", n: "Bombe !" },
  };
  var BAG = "TTRRSSVX";
  var ship,
    aliens,
    boss,
    dir,
    bullets,
    abullets,
    caps,
    fx,
    toast,
    pause,
    flash,
    score,
    lives,
    level,
    cool,
    state = "ready",
    raf,
    keys = {},
    firing = false,
    best = 0;
  try {
    best = +stockageJeux.getItem("invbest") || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  document.getElementById("r").textContent = best;
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }
  function wave() {
    aliens = [];
    boss = null;
    dir = 1;
    bullets = [];
    abullets = [];
    caps = [];
    var L = LV[level - 1];
    if (L === "boss")
      boss = { x: W / 2 - 32, y: 60, hp: 30, max: 30, dir: 1, cd: 70 };
    else
      L.forEach(function (row, r) {
        for (var c = 0; c < 8; c++) {
          var ch = row.charAt(c);
          if (ch === ".") continue;
          aliens.push({
            x: 30 + c * 36,
            y: 50 + r * 34,
            hp: ch === "2" ? 2 : 1,
            g: ch === "G",
            t: ch,
          });
        }
      });
    pause = 100;
    toast = { t: boss ? "BOSS FINAL !" : "Vague " + level, n: 100 };
  }
  function start() {
    ship = { x: W / 2, y: H - 40 };
    fx = { tri: 0, rapid: 0, shield: 0 };
    toast = { t: "", n: 0 };
    flash = 0;
    score = 0;
    lives = 3;
    level = 1;
    cool = 0;
    wave();
    state = "play";
    msg.classList.add("hide");
    cancelAnimationFrame(raf);
    loop();
  }
  function end(win) {
    state = "over";
    if (score > best) {
      best = score;
      document.getElementById("r").textContent = best;
      try {
        stockageJeux.setItem("invbest", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    t.textContent =
      (win
        ? "Victoire ! La Terre est sauvée. "
        : "Les envahisseurs gagnent ! ") +
      "Score : " +
      score;
    go.textContent = "Rejouer";
    msg.classList.remove("hide");
  }
  function drop(px, py) {
    caps.push({
      x: px,
      y: py,
      t: BAG.charAt(Math.floor(Math.random() * BAG.length)),
    });
  }
  function damage(a, n) {
    a.hp -= n;
    if (a.hp <= 0) {
      score += a.g ? 30 : a.t === "2" ? 25 : 10;
    window.MathV7?.effet?.("explosion");
      if (a.g || Math.random() < 0.06) drop(a.x + 12, a.y + 14);
    }
  }
  function apply(k) {
    toast = { t: PU[k].n, n: 100 };
    score += 20;
    if (k === "T") fx.tri = 600;
    else if (k === "R") fx.rapid = 600;
    else if (k === "S") fx.shield = 900;
    else if (k === "V") lives = Math.min(5, lives + 1);
    else if (k === "X") {
      flash = 15;
      abullets = [];
      aliens.forEach(function (a) {
        if (a.hp > 0) damage(a, 1);
      });
      if (boss) {
        boss.hp = Math.max(0, boss.hp - 5);
        score += 25;
      }
    }
  }
  function fire() {
    if (fx.tri > 0)
      [-2, 0, 2].forEach(function (vx) {
        bullets.push({ x: ship.x, y: ship.y - 14, vx: vx, vy: -8 });
      });
    else bullets.push({ x: ship.x, y: ship.y - 14, vx: 0, vy: -8 });
  }
  function clear() {
    level++;
    if (level > LV.length) {
      score += 300;
      end(true);
      return;
    }
    score += 100;
    wave();
  }
  function hurt() {
    if (fx.shield > 0) {
      fx.shield = 0;
      toast = { t: "Bouclier brisé !", n: 60 };
      return;
    }
    lives--;
  }
  function update() {
    if (keys.l) ship.x -= 5;
    if (keys.r) ship.x += 5;
    ship.x = clamp(ship.x, 18, W - 18);
    ["tri", "rapid", "shield"].forEach(function (k) {
      if (fx[k] > 0) fx[k]--;
    });
    if (toast.n > 0) toast.n--;
    if (flash > 0) flash--;
    cool--;
    if ((firing || keys.f) && cool <= 0 && pause <= 0) {
      fire();
      cool = fx.rapid > 0 ? 7 : 18;
    }
    bullets.forEach(function (b) {
      b.x += b.vx;
      b.y += b.vy;
    });
    caps.forEach(function (c) {
      c.y += 2;
    });
    caps = caps.filter(function (c) {
      if (c.y > H) return false;
      if (
        Math.abs(c.x - ship.x) < 24 &&
        c.y > ship.y - 16 &&
        c.y < ship.y + 16
      ) {
        apply(c.t);
        return false;
      }
      return true;
    });
    if (pause > 0) {
      pause--;
      return;
    }
    var alive = aliens.filter(function (a) {
      return a.hp > 0;
    });
    if (boss) {
      var ratio = 1 - boss.hp / boss.max;
      if (ratio > 0.33)
        boss.y = 60 + Math.sin(boss.x / 36) * (ratio > 0.66 ? 36 : 20);
      boss.x += boss.dir * (1.5 + ratio * 1.8);
      if (boss.x < 4 || boss.x > W - 68) boss.dir = -boss.dir;
      if (--boss.cd <= 0) {
        [-1.2, 0, 1.2].forEach(function (vx) {
          abullets.push({
            x: boss.x + 32,
            y: boss.y + 44,
            vx: vx,
            vy: 3.4,
          });
        });
        boss.cd = Math.max(35, 70 - ratio * 40);
      }
      if (boss.hp <= 0) {
        score += 500;
        clear();
        return;
      }
    } else {
      if (!alive.length) {
        clear();
        return;
      }
      var sp = 0.45 + level * 0.12 + (aliens.length - alive.length) * 0.03,
        edge = false;
      alive.forEach(function (a) {
        a.x += dir * sp;
        if (a.x < 8 || a.x > W - 32) edge = true;
      });
      if (edge) {
        dir = -dir;
        alive.forEach(function (a) {
          a.y += 16;
        });
      }
      if (
        alive.some(function (a) {
          return a.y > H - 80;
        })
      ) {
        end(false);
        return;
      }
      if (Math.random() < 0.012 + level * 0.004) {
        var s = alive[Math.floor(Math.random() * alive.length)];
        abullets.push({
          x: s.x + 12,
          y: s.y + 20,
          vx: 0,
          vy: 3.6 + level * 0.3,
        });
      }
    }
    bullets = bullets.filter(function (b) {
      if (b.y < -10 || b.x < -10 || b.x > W + 10) return false;
      if (boss) {
        if (
          Math.abs(b.x - (boss.x + 32)) < 34 &&
          Math.abs(b.y - (boss.y + 22)) < 26
        ) {
          boss.hp--;
          score += 5;
          if (boss.hp > 0 && boss.hp % 8 === 0) drop(boss.x + 32, boss.y + 44);
          return false;
        }
        return true;
      }
      for (var i = 0; i < alive.length; i++) {
        var a = alive[i];
        if (
          a.hp > 0 &&
          Math.abs(b.x - (a.x + 12)) < 16 &&
          Math.abs(b.y - (a.y + 12)) < 14
        ) {
          damage(a, 1);
          return false;
        }
      }
      return true;
    });
    abullets.forEach(function (b) {
      b.x += b.vx;
      b.y += b.vy;
    });
    abullets = abullets.filter(function (b) {
      if (b.y > H || b.x < -10 || b.x > W + 10) return false;
      if (
        Math.abs(b.x - ship.x) < 16 &&
        b.y > ship.y - 8 &&
        b.y < ship.y + 14
      ) {
        hurt();
        return false;
      }
      return true;
    });
    if (lives <= 0) end(false);
  }
  function draw() {
    x.fillStyle = flash > 0 ? "#3b2a5c" : "#111321";
    x.fillRect(0, 0, W, H);
    paysageJeu(x, W, H);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = i % 5 ? "#a78bfa55" : "#ffffff99";
      x.fillRect(
        (i * 73 + 11) % W,
        (i * 137 + level * 21) % H,
        i % 5 ? 1 : 2,
        i % 5 ? 1 : 2,
      );
    }
    x.textAlign = "left";
    aliens.forEach(function (a) {
      if (a.hp <= 0) return;
      if (a.g) {
        x.fillStyle = "rgba(251,191,36,.35)";
        x.beginPath();
        x.arc(a.x + 12, a.y + 12, 15, 0, Math.PI * 2);
        x.fill();
      }
      x.globalAlpha = a.t === "2" && a.hp === 1 ? 0.55 : 1;
      x.font = "24px Arial";
      x.fillText(a.g ? "🛸" : a.t === "2" ? "👹" : "👾", a.x, a.y + 20);
      x.globalAlpha = 1;
    });
    if (boss) {
      x.font = "62px Arial";
      x.fillText("👹", boss.x, boss.y + 48);
      x.fillStyle = "#2a2a30";
      x.fillRect(20, 14, W - 40, 10);
      x.fillStyle = "#ef4444";
      x.fillRect(20, 14, ((W - 40) * Math.max(0, boss.hp)) / boss.max, 10);
    }
    caps.forEach(function (c) {
      x.fillStyle = PU[c.t].c;
      x.fillRect(c.x - 13, c.y - 7, 26, 14);
      x.fillStyle = "#111";
      x.font = "bold 11px Arial";
      x.textAlign = "center";
      x.fillText(c.t, c.x, c.y + 4);
    });
    x.textAlign = "left";
    x.fillStyle = MathV7.color("#8b5cf6");
    x.beginPath();
    x.moveTo(ship.x, ship.y - 14);
    x.lineTo(ship.x + 16, ship.y + 12);
    x.lineTo(ship.x - 16, ship.y + 12);
    x.fill();
    x.fillStyle = "#e0f2fe";
    x.beginPath();
    x.ellipse(ship.x, ship.y - 1, 4, 7, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fbbf24";
    x.fillRect(ship.x - 3, ship.y + 12, 6, 5);
    if (fx.shield > 0) {
      x.strokeStyle = "#4ade80";
      x.lineWidth = 3;
      x.beginPath();
      x.arc(ship.x, ship.y, 24, 0, Math.PI * 2);
      x.stroke();
    }
    x.fillStyle = "#fff";
    bullets.forEach(function (b) {
      x.fillRect(b.x - 1.5, b.y, 3, 10);
    });
    x.fillStyle = "#f87171";
    abullets.forEach(function (b) {
      x.fillRect(b.x - 2, b.y, 4, 10);
    });
    var hud = [];
    if (fx.tri > 0) hud.push("Triple " + Math.ceil(fx.tri / 60) + "s");
    if (fx.rapid > 0) hud.push("Rapide " + Math.ceil(fx.rapid / 60) + "s");
    if (fx.shield > 0) hud.push("Bouclier");
    x.font = "12px Arial";
    x.fillStyle = "#ddd";
    x.fillText(hud.join("  "), 8, H - 8);
    if (toast.n > 0) {
      x.globalAlpha = Math.min(1, toast.n / 30);
      x.fillStyle = "#fff";
      x.font = "bold 22px Arial";
      x.textAlign = "center";
      x.fillText(toast.t, W / 2, H / 2);
      x.globalAlpha = 1;
    }
    document.getElementById("s").textContent = score;
    document.getElementById("v").textContent = Math.max(0, lives);
    document.getElementById("w").textContent = Math.min(level, LV.length);
  }
  function loop() {
    if (state === "play") update();
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  function mv(e) {
    var r = cv.getBoundingClientRect();
    ship.x = clamp(((e.clientX - r.left) * W) / r.width, 18, W - 18);
  }
  cv.addEventListener("pointermove", mv);
  cv.addEventListener("pointerdown", function (e) {
    mv(e);
    firing = true;
  });
  addEventListener("pointerup", function () {
    firing = false;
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
      keys.f = true;
      e.preventDefault();
    }
  });
  document.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft") keys.l = false;
    if (e.key === "ArrowRight") keys.r = false;
    if (e.key === " ") keys.f = false;
  });
  go.onclick = start;
  ship = { x: W / 2, y: H - 40 };
  fx = { tri: 0, rapid: 0, shield: 0 };
  toast = { t: "", n: 0 };
  flash = 0;
  aliens = [];
  bullets = [];
  abullets = [];
  caps = [];
  boss = null;
  score = 0;
  lives = 3;
  level = 1;
  pause = 0;
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "invasion",
      ...objectifsJeux["invasion"],
      mesures: (valeur) => [
        valeur,
        lives >= 2 ? score : 0,
        level >= 2 ? score : 0,
      ],
      defis: () => [
        score >= 100 && lives >= 3,
        level >= 2,
        level >= 3,
        level >= LV.length,
      ],
      actions: [
      {id:"niveau129",label:"Vague",default:1,min:1,max:LV.length},
        { id: "lives", label: "Vies", default: 5, min: 1, max: 99 },
        { id: "clear", label: "Vider la vague" },
      ],
    },
    () => score,
    {
      niveau129: (v) => { if(state!=="play")start();level=v;wave() },
    lives: (v) => {
        lives = v;
        draw();
      },
      clear: (v) => {
        if (state !== "play") throw Error("Lance une partie");
        clear();
      },
    },
  );
  MathV7.option("Bouclier de départ (mode détente)", () => {
    if (state !== "play") throw Error("Lance une partie");
    if (score > 0) throw Error("Disponible au début");
    fx.shield = 1;
  });
  MathV7.option("Recommencer la campagne", () => {
    if (confirm("Recommencer ?")) start();
  });
})();
