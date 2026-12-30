(function () {
  let mathLocal = false,
    mathUp = false,
    mathDown = false,
    mathTarget = 7;

  var cv = document.getElementById("c"),
    x = cv.getContext("2d"),
    W = 480,
    H = 320,
    PH = 64,
    PW = 10;
  var msg = document.getElementById("msg"),
    t = document.getElementById("t"),
    go = document.getElementById("go");
  var py,
    ay,
    bx,
    by,
    vx,
    vy,
    ps,
    as,
    state = "ready",
    up = false,
    down = false,
    raf,
    frame = 0;
  var reacted = false,
    aimOff = 0,
    aiErr = 0,
    tgt = H / 2;
  let echanges=0,maximum=0;
  const cotes=new Map();
  function renvoi(){
    echanges++;
    maximum=Math.max(maximum,echanges);
  }
  function serve(d) {
    echanges=0;
    bx = W / 2;
    by = H / 2;
    vx = 4 * d;
    vy = Math.random() * 4 - 2;
    reacted = false;
  }
  let manches = null;
  MathV7.option("Match en deux manches gagnantes", () => {
    manches = [0, 0];
    start();
  });
  function start() {
    up = down = mathUp = mathDown = false;
    py = ay = H / 2 - PH / 2;
    ps = as = 0;
    frame = maximum = 0;
    cotes.clear();
    serve(manches && (manches[0] + manches[1]) % 2 ? -1 : 1);
    state = "play";
    msg.classList.add("hide");
    cancelAnimationFrame(raf);
    loop();
  }
  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  // Où la balle arrivera au bord droit (rebonds sur les murs inclus)
  function landing() {
    var tt = (W - 16 - PW - bx) / vx,
      m = H - 12,
      y = by + vy * tt - 6;
    y = ((y % (2 * m)) + 2 * m) % (2 * m);
    if (y > m) y = 2 * m - y;
    return y + 6;
  }
  // Nouvelle intention de l'IA à chaque échange : viser loin du joueur, avec une petite erreur
  function newAim() {
    aimOff = (py + PH / 2 < H / 2 ? 1 : -1) * (6 + Math.random() * 18);
    aiErr = (Math.random() * 2 - 1) * 10;
    if (Math.random() < 0.12)
      aiErr += (Math.random() < 0.5 ? -1 : 1) * (26 + Math.random() * 24);
  }
  function aiMove() {
    var sp;
    if (vx > 0) {
      if (!reacted && bx > W * 0.35) {
        reacted = true;
        newAim();
      }
      if (reacted) {
        tgt = landing() - aimOff + aiErr;
        sp = 5.4;
      } else {
        tgt = H / 2 + Math.sin(frame / 50) * 25;
        sp = 2;
      }
    } else {
      reacted = false;
      tgt = H / 2 + Math.sin(frame / 50) * 25;
      sp = 2;
    }
    var d = tgt - (ay + PH / 2);
    ay = clamp(ay + clamp(d * 0.25, -sp, sp), 0, H - PH);
  }
  function update() {
    frame++;
    if (up) py -= 5;
    if (down) py += 5;
    py = clamp(py, 0, H - PH);
    if (mathLocal) {
      if (mathUp) ay -= 5;
      if (mathDown) ay += 5;
      ay = clamp(ay, 0, H - PH);
    } else aiMove();
    bx += vx;
    by += vy;
    if (by < 6 || by > H - 6) {
      vy = -vy;
      by = clamp(by, 6, H - 6);
    }
    if (
      vx < 0 &&
      bx - 6 < 16 + PW &&
      bx > 16 &&
      by > py - 4 &&
      by < py + PH + 4
    ) {
      renvoi();
      vx = Math.min(9, -vx * 1.06);
      MathV7.verifier();
      vy += (by - (py + PH / 2)) * 0.12;
      bx = 16 + PW + 6;
    }
    if (
      vx > 0 &&
      bx + 6 > W - 16 - PW &&
      bx < W - 16 &&
      by > ay - 4 &&
      by < ay + PH + 4
    ) {
      renvoi();
      vx = -Math.min(9, vx * 1.06);
      vy += (by - (ay + PH / 2)) * 0.12;
      bx = W - 16 - PW - 6;
    }
    vy = clamp(vy, -7, 7);
    if (bx < 0) {
      as++;
      serve(1);
    }
    if (bx > W) {
      ps++;
      serve(-1);
    }
    if (ps >= mathTarget || as >= mathTarget) {
      state = "over";
      t.textContent = mathLocal
        ? "Victoire du joueur " +
          (ps > as ? 1 : 2) +
          " (" +
          ps +
          " à " +
          as +
          ")"
        : ps >= mathTarget
          ? "Bravo, tu as gagné ! " + ps + " à " + as
          : "Perdu " + ps + " à " + as;
      if (manches) {
        manches[ps > as ? 0 : 1]++;
        const fin = Math.max(...manches) === 2;
        t.textContent =
          (fin ? "Match terminé" : "Manches") + " — " + manches.join(" à ");
        go.textContent = fin ? "Rejouer" : "Manche suivante";
        if (fin) manches = null;
      } else go.textContent = "Rejouer";
    if(!manches&&!mathLocal)MathV7.resultat?.(ps>as?"Victoire":"Défaite");
      if(maximum)t.textContent+=" · "+maximum+(maximum===1?" renvoi":" renvois")+" au mieux";
      msg.classList.remove("hide");
    }
  }
  function draw() {
    x.fillStyle = "#121725";
    x.fillRect(0, 0, W, H);
    paysageJeu(x, W, H);
    x.strokeStyle = "#776b9d";
    x.lineWidth = 2;
    x.strokeRect(4, 4, W - 8, H - 8);
    x.beginPath();
    x.arc(W / 2, H / 2, 40, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = "#2e2e36";
    for (var i = 0; i < H; i += 24) x.fillRect(W / 2 - 2, i, 4, 12);
    x.fillStyle = MathV7.color("#8b5cf6");
    x.beginPath();
    x.roundRect(16, py, PW, PH, 4);
    x.fill();
    x.fillStyle = "#a78bfa";
    x.fillRect(W - 16 - PW, ay, PW, PH);
    x.fillStyle = "#fff";
    x.beginPath();
    x.arc(bx, by, 6, 0, Math.PI * 2);
    x.fill();
    x.font = "bold 40px Arial";
    x.textAlign = "center";
    x.fillText(ps, W / 2 - 50, 50);
    x.fillText(as, W / 2 + 50, 50);
    if(echanges){
      x.font="bold 14px system-ui";
      x.fillText(echanges+(echanges===1?" renvoi":" renvois"),W/2,H-17);
    }
  }
  function loop() {
    if (state === "play") update();
    draw();
    if (state === "play") raf = confortJeu.animer(loop);
  }
  function move(e) {
    var r = cv.getBoundingClientRect();
    const pos = clamp(((e.clientY - r.top) * H) / r.height - PH / 2, 0, H - PH);
    if(state!=="play"||confortJeu.pause)return;
    const droite=cotes.get(e.pointerId)??(e.clientX>r.left+r.width/2);
    if (mathLocal && droite) ay = pos;
    else py = pos;
  }
  cv.addEventListener("pointermove", move);
  cv.addEventListener("pointerdown",e=>{
    if(state!=="play")return;
    const r=cv.getBoundingClientRect();
    cotes.set(e.pointerId,e.clientX>r.left+r.width/2);
    cv.setPointerCapture(e.pointerId);
    move(e);
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])
    cv.addEventListener(type,e=>cotes.delete(e.pointerId));
  document.addEventListener("keydown", function (e) {
    if (mathLocal) return;
    if (e.key === "ArrowUp" || e.key.toLowerCase()==="z") {
      up = true;
      e.preventDefault();
    }
    if (e.key === "ArrowDown" || e.key.toLowerCase()==="s") {
      down = true;
      e.preventDefault();
    }
  });
  document.addEventListener("keyup", function (e) {
    if (mathLocal) return;
    if (e.key === "ArrowUp" || e.key.toLowerCase()==="z") up = false;
    if (e.key === "ArrowDown" || e.key.toLowerCase()==="s") down = false;
  });
  go.onclick = start;
  py = ay = H / 2 - PH / 2;
  bx = W / 2;
  by = H / 2;
  ps = as = 0;
  draw();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "ping-pong",
      ...objectifsJeux["ping-pong"],
      modeBilan: () => mathTarget + " points",
      mesures: (valeur) => [
        mathTarget === 11 ? ps : 0,
        mathTarget === 7 ? ps : 0,
        Math.abs(vx) * 10,
      ],
      defis: () => [
        Math.abs(vx) > 4,
        ps >= 2 && ps > as,
        Math.abs(vx) >= 5.5,
        ps >= mathTarget && as <= 2,
      ],
      actions: [
        {
          id: "score",
          label: "Points du joueur 1",
          default: 3,
          min: 0,
          max: 6,
        },
        {
          id: "other",
          label: "Points du joueur 2",
          default: 0,
          min: 0,
          max: 6,
        },
        { id: "slow", label: "Ralentir la balle" },
      ],
    },
    () => ps || 0,
    {
      score: (v) => {
        ps = v;
        draw();
      },
      other: (v) => {
        as = v;
        draw();
      },
      slow: (v) => {
        vx *= 0.65;
        vy *= 0.65;
      },
    },
  );
  MathV7.choice(
    "Adversaire",
    ["Ordinateur", "Deux joueurs sur cet écran"],
    0,
    (v) => {
      mathLocal = !!v;
      document.querySelector(".hint").textContent=mathLocal?"Un doigt de chaque côté, ou Z/W et S à gauche et les flèches à droite.":"Bouge la raquette avec les flèches, la souris ou le doigt.";
      if (state === "play") start();
    },
  );
  MathV7.choice("Points pour gagner", ["5", "7", "11"], 1, (v) => {
    mathTarget = [5, 7, 11][v];
    document.querySelector(".hint").textContent=mathLocal?"À gauche, Z ou W et S. À droite, flèches haut et bas.":"Bouge la raquette avec les flèches, la souris ou le doigt.";
    t.textContent = "Premier à " + mathTarget + " points";
    if (state === "play") start();
  });
  addEventListener("keydown", (e) => {
    if (!mathLocal) return;
    if (["w","z"].includes(e.key.toLowerCase())) up = true;
    if (e.code === "KeyS") down = true;
    if (e.code === "ArrowUp") {
      mathUp = true;
      e.preventDefault();
    }
    if (e.code === "ArrowDown") {
      mathDown = true;
      e.preventDefault();
    }
  });
  addEventListener("keyup", (e) => {
    if (["w","z"].includes(e.key.toLowerCase())) up = false;
    if (e.code === "KeyS") down = false;
    if (e.code === "ArrowUp") mathUp = false;
    if (e.code === "ArrowDown") mathDown = false;
  });
  addEventListener("blur", () => {
    up = down = mathUp = mathDown = false;
  });
})();
