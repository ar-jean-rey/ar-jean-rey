(function () {
  let mathDuration = 30,
    dureePartie = 30;

  var g = document.getElementById("g"),
    wrap = document.getElementById("wrap"),
    ov = document.getElementById("ov"),
    ham = document.getElementById("ham");
  var sEl = document.getElementById("s"),
    tEl = document.getElementById("t"),
    cEl = document.getElementById("combo"),
    goBtn = document.getElementById("go");
  var holes = [],
    st = [],
    score = 0,
    time = 30,
    best = 0,
    combo = 0,
    playing = false,
    tick,
    spawnT;
  try {
    best = +stockageJeux.getItem("taupebest") || 0;
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  document.getElementById("r").textContent = best;

  function retrigger(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function hud() {
    sEl.textContent = score;
    retrigger(sEl, "bump");
    if (combo >= 3) {
      cEl.textContent = "Combo ×" + combo + " 🔥";
      retrigger(cEl, "pop");
    } else cEl.textContent = "";
  }
  function floatText(i, txt, cls) {
    var hl = holes[i],
      f = document.createElement("span");
    f.className = "float " + (cls || "");
    f.textContent = txt;
    f.style.left = hl.offsetLeft + hl.offsetWidth / 2 + "px";
    f.style.top = hl.offsetTop + hl.offsetHeight * 0.25 + "px";
    g.appendChild(f);
    confortJeu.delai(function () {
      f.remove();
    }, 850);
  }
  function sink(k) {
    var m = st[k];
    if (!m || !m.up) return;
    m.up = false;
    holes[k].classList.remove("up", "gold", "boom");
  }
  function spawn() {
    if (!playing) return;
    var free = [];
    for (var i = 0; i < 9; i++) if (!st[i] || !st[i].up) free.push(i);
    if (free.length >= 8) {
      var k = free[Math.floor(Math.random() * free.length)],
        r = Math.random(),
        type = "n";
      if (score >= 5 && r < 0.12) type = "b";
      else if (r > 0.92) type = "g";
      var vis = Math.max(550, 1050 - score * 10);
      if (type === "g") vis *= 0.65;
      var hl = holes[k];
      hl.querySelector(".mole").textContent =
        type === "b" ? "💣" : type === "g" ? "⭐" : "🐹";
      hl.classList.remove("hit");
      hl.classList.add("up");
      if (type === "g") hl.classList.add("gold");
      if (type === "b") hl.classList.add("boom");
      st[k] = { up: true, type: type };
      st[k].t = confortJeu.delai(function () {
        sink(k);
      }, vis);
    }
    spawnT = confortJeu.delai(spawn, Math.max(380, 850 - score * 9));
  }
  function hit(k) {
    if (!playing) return;
    var m = st[k],
      el = holes[k];
    if (m && m.up) {
      m.t?.annuler();
      m.up = false;
      el.classList.remove("up", "gold", "boom");
      retrigger(el, "hit");
      if (m.type === "b") {
        score = Math.max(0, score - 3);
        combo = 0;
        floatText(k, "−3", "bad");
        retrigger(g, "shake");
        g.classList.add("fail");
        confortJeu.delai(function () {
          g.classList.remove("fail", "shake");
        }, 450);
      } else {
        combo++;
        var pts = m.type === "g" ? 5 : 1 + Math.floor(combo / 5);
        score += pts;
        MathV7.verifier();
        floatText(k, "+" + pts, m.type === "g" ? "gold" : "");
      }
    } else {
      combo = 0;
      retrigger(el, "miss");
    }
    hud();
  }
  function confetti() {
    for (var i = 0; i < 22; i++) {
      var c = document.createElement("span");
      c.className = "conf";
      c.textContent = ["🎉", "", "⭐", "🎊"][i % 4];
      c.style.left = Math.random() * 100 + "%";
      c.style.animationDelay = Math.random() * 0.8 + "s";
      ov.appendChild(c);
    }
  }
  function end() {
    playing = false;
    clearInterval(tick);
    spawnT?.annuler();
    for (var i = 0; i < 9; i++) {
      if (st[i]) st[i].t?.annuler();
      holes[i].classList.remove("up", "gold", "boom");
    }
    var rec = score > best;
    if (rec) {
      best = score;
      document.getElementById("r").textContent = best;
      try {
        stockageJeux.setItem("taupebest", best);
      } catch (problem) {
        MathV7.storageError(problem, "write");
      }
    }
    ov.innerHTML =
      '<div class="res">Temps écoulé !</div><div class="res">' +
      score +
      " points</div>" +
      (rec ? '<div class="rec">Nouveau record ! 🏆</div>' : "");
    ov.classList.add("show");
    if (rec) confetti();
    cEl.textContent = "";
    goBtn.textContent = "Rejouer";
    goBtn.disabled = false;
  }
  function run() {
    score = 0;
    dureePartie = mathDuration;
    time = dureePartie;
    combo = 0;
    playing = true;
    st = [];
    sEl.textContent = 0;
    tEl.textContent = time;
    tEl.classList.remove("low");
    ov.classList.remove("show");
    tick = confortJeu.intervalle(function () {
      time--;
      tEl.textContent = time;
      if (time <= 5) tEl.classList.add("low");
      if (time <= 0) {
        tEl.classList.remove("low");
        end();
      }
    }, 1000);
    spawn();
  }
  function start() {
    goBtn.disabled = true;
    clearInterval(tick);
    spawnT?.annuler();
    var n = 3;
    ov.classList.add("show");
    (function cd() {
      if (n > 0) {
        ov.innerHTML = '<div class="big">' + n + "</div>";
        n--;
        confortJeu.delai(cd, 700);
      } else {
        ov.innerHTML = '<div class="big">Go !</div>';
        confortJeu.delai(run, 450);
      }
    })();
  }
  for (var i = 0; i < 9; i++) {
    (function (i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hole";
      b.setAttribute("aria-label", "Trou " + (i + 1));
      b.innerHTML =
        '<span class="dirt"></span><span class="clip"><span class="mole"></span></span>';
      b.onpointerdown = function (e) {
        e.preventDefault();
        hit(i);
      };
      g.appendChild(b);
      holes.push(b);
    })(i);
  }
  function moveHam(e) {
    ham.style.left = e.clientX + "px";
    ham.style.top = e.clientY + "px";
    ham.classList.add("on");
  }
  document.addEventListener("pointermove", moveHam);
  document.addEventListener("pointerdown", function (e) {
    moveHam(e);
    ham.classList.add("swing");
    confortJeu.delai(function () {
      ham.classList.remove("swing");
    }, 110);
  });
  goBtn.onclick = start;

  /* math. V7.1 — liaison au portail et progression */
  MathV7.option("Suite à retenir", () => {
    const d = fenetreJeu("Reproduis la suite");
    const texte = document.createElement("p"),
      g = document.createElement("div");
    g.className = "atelierGrille";
    g.style.gridTemplateColumns = "repeat(3,1fr)";
    d.append(texte, g);
    let suite = [],
      position = 0,
      pret = false;
    const suivant = async () => {
      pret = false;
      position = 0;
      suite.push(Math.floor(Math.random() * 9));
      texte.textContent = "Observe les " + suite.length + " cases";
      for (const i of suite) {
        if (!d.open) return;
        await new Promise((ok) => confortJeu.delai(ok, 220));
        g.children[i].textContent = "●";
        await new Promise((ok) => confortJeu.delai(ok, 450));
        g.children[i].textContent = String(i + 1);
      }
      pret = true;
      texte.textContent = "À toi";
    };
    for (let n = 0; n < 9; n++) {
      const b = document.createElement("button");
      b.textContent = n + 1;
      b.onclick = () => {
        if (!pret) return;
        if (suite[position++] !== n) {
          pret = false;
          texte.textContent =
            "Score " +
            (suite.length - 1) +
            ". La suite était " +
            suite.map((i) => i + 1).join(", ");
          return;
        }
        if (position === suite.length) suivant();
      };
      g.append(b);
    }
    suivant();
  });
  MathV7.register(
    {
      id: "taupe",
      ...objectifsJeux["taupe"],
      modeBilan: () => dureePartie + " s",
      mesures: (valeur) => [
        combo,
        dureePartie === 20 ? score : 0,
        dureePartie === 60 ? score : 0,
      ],
      defis: () => [
        combo >= 2,
        combo >= 4,
        dureePartie === 20 && score >= 12,
        combo >= 10,
      ],
      actions: [
        {
          id: "score",
          label: "Fixer le score",
          default: 30,
          min: 0,
          max: 10000,
        },
        { id: "time", label: "Temps restant", default: 60, min: 1, max: 180 },
      ],
    },
    () => score,
    {
      score: (v) => {
        score = v;
        hud();
      },
      time: (v) => {
        if (!playing) throw Error("Lance une partie");
        time = v;
        hud();
      },
    },
  );
  MathV7.choice(
    "Difficulté / durée",
    ["Sprint 20 s", "Classique 30 s", "Endurance 60 s"],
    1,
    (v) => (mathDuration = [20, 30, 60][v]),
  );
})();
