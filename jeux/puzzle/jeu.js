var IMGS = [
  {
    s: "photo-1.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-2.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-3.jpg",
    w: 640,
    h: 639,
  },
  {
    s: "photo-4.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-5.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-6.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-7.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-8.jpg",
    w: 640,
    h: 481,
  },
  {
    s: "photo-9.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-10.jpg",
    w: 481,
    h: 640,
  },
  {
    s: "photo-11.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-12.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-13.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-14.jpg",
    w: 480,
    h: 640,
  },
  {
    s: "photo-15.jpg",
    w: 480,
    h: 640,
  },
];
(function () {
  let mathHistory = [];

  var N = [3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5];
  const premierBonus = IMGS.length;
  if (terrainJeu && saisonJeu !== "christmas") {
    IMGS.push({ s: illustrationSaison, w: 800, h: 480 });
    N.push(3);
  }
  const perso = IMGS.length;
  const fichier = document.createElement("input");
  fichier.type = "file";
  fichier.accept = "image/png,image/jpeg,image/webp";
  const choisirPhoto = document.createElement("button");
  choisirPhoto.textContent = "Jouer avec ma photo";
  choisirPhoto.onclick = () => fichier.click();
  document.getElementById("menu").append(choisirPhoto);
  fichier.onchange = async () => {
    const f = fichier.files[0];
    if (!f) return;
    try {
      if (f.size > 10000000) throw Error("Photo trop lourde (10 Mo maximum).");
      const image = await createImageBitmap(f);
      const canvas = document.createElement("canvas"),
        dim = Math.min(1200, image.width, image.height);
      canvas.width = canvas.height = dim;
      const m = Math.min(image.width, image.height);
      canvas
        .getContext("2d")
        .drawImage(
          image,
          (image.width - m) / 2,
          (image.height - m) / 2,
          m,
          m,
          0,
          0,
          dim,
          dim,
        );
      image.close();
      IMGS[perso] = { s: canvas.toDataURL("image/jpeg", 0.88), w: dim, h: dim };
      N[perso] = 4;
      start(perso);
    } catch (e) {
      MathV7.notice("Ouverture de la photo impossible. " + e.message);
    }
    fichier.value = "";
  };
  var mathAll = false;
  var best = [],
    cur = 0,
    order = [],
    cols = 0,
    rows = 0,
    sel = -1,
    moves = 0,
    secs = 0,
    timer = null,
    solved = false;
  var $ = function (i) {
    return document.getElementById(i);
  };
  try {
    best = JSON.parse(stockageJeux.getItem("puzzlephotos")) || [];
  } catch {
    MathV7.notice("Les records de Puzzle sont illisibles sur cet appareil.");
    best = [];
  }
  function save() {
    try {
      stockageJeux.setItem("puzzlephotos", JSON.stringify(best));
    } catch (problem) {
      MathV7.storageError(problem, "write");
    }
  }
  function unlocked(i) {
    return mathAll || i === premierBonus || i === 0 || best[i - 1] > 0;
  }

  function menu() {
    clearInterval(timer);
    $("game").classList.add("hide");
    $("menu").classList.remove("hide");
    var lv = $("lv");
    lv.innerHTML = "";
    var d = 0;
    IMGS.forEach(function (im, i) {
      if (i === perso) return;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lvl";
      const record =
        best[i === premierBonus ? i + ordreUnivers.indexOf(saisonJeu) : i];
      if (record > 0) {
        d++;
        b.classList.add("done");
        b.style.backgroundImage = "url(" + im.s + ")";
        b.innerHTML = i + 1 + "<small>" + record + " coups</small>";
      } else if (unlocked(i)) b.textContent = i + 1;
      else {
        b.textContent = "🔒";
        b.disabled = true;
      }
      if (i === premierBonus) {
        b.textContent = terrainJeu.lieu;
        b.style.backgroundImage = "url(" + im.s + ")";
        b.style.fontSize = "13px";
      }
      b.onclick = function () {
        start(i);
      };
      if (i === premierBonus) lv.prepend(b);
      else lv.appendChild(b);
    });
    $("prog").textContent = d + " / " + IMGS.length + " puzzles terminés";
  }

  function shuffle() {
    var t = cols * rows;
    order = [];
    for (var i = 0; i < t; i++) order.push(i);
    do {
      for (i = t - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1)),
          x = order[i];
        order[i] = order[j];
        order[j] = x;
      }
    } while (isSolved());
  }
  function isSolved() {
    for (var i = 0; i < order.length; i++) if (order[i] !== i) return false;
    return true;
  }
  function fmt(s) {
    return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
  }

  function layout() {
    var im = IMGS[cur],
      a = im.w / im.h;
    var w = Math.min(innerWidth - 32, 460, innerHeight * 0.6 * a);
    $("wrap").style.width = w + "px";
    $("wrap").style.height = w / a + "px";
  }
  function render() {
    var im = IMGS[cur],
      b = $("board");
    b.style.gridTemplateColumns = "repeat(" + cols + ",1fr)";
    b.style.gridTemplateRows = "repeat(" + rows + ",1fr)";
    b.innerHTML = "";
    order.forEach(function (p, pos) {
      var e = document.createElement("div");
      e.className = "p" + (pos === sel ? " sel" : "");
      var c = p % cols,
        r = Math.floor(p / cols);
      e.style.backgroundImage = "url(" + im.s + ")";
      e.style.backgroundSize = cols * 100 + "% " + rows * 100 + "%";
      e.style.backgroundPosition =
        (cols > 1 ? (c / (cols - 1)) * 100 : 0) +
        "% " +
        (rows > 1 ? (r / (rows - 1)) * 100 : 0) +
        "%";
      e.onclick = function () {
        click(pos);
      };
      b.appendChild(e);
    });
    $("gm").textContent = moves;
  }
  function start(i) {
    cur = i;
    var im = IMGS[i],
      a = im.w / im.h,
      n = N[i];
    if (a >= 1) {
      rows = n;
      cols = Math.max(2, Math.round(n * a));
    } else {
      cols = n;
      rows = Math.max(2, Math.round(n / a));
    }
    $("menu").classList.add("hide");
    $("game").classList.remove("hide");
    $("gl").textContent = i + 1;
    $("peek").src = im.s;
    reset();
  }
  let aideUtilisee = false;
  function reset() {
    aideUtilisee = false;
    mathHistory = [];
    shuffle();
    sel = -1;
    moves = 0;
    secs = 0;
    solved = false;
    $("win").classList.add("hide");
    $("peek").classList.add("hide");
    $("bp").textContent = "Voir la photo";
    $("gt").textContent = "0:00";
    layout();
    render();
    clearInterval(timer);
    timer = confortJeu.intervalle(function () {
      secs++;
      $("gt").textContent = fmt(secs);
    }, 1000);
  }
  function click(pos) {
    if (solved) return;
    if (sel < 0) {
      sel = pos;
      render();
      return;
    }
    if (sel === pos) {
      sel = -1;
      render();
      return;
    }
    mathHistory.push({ order: order.slice(), moves });
    var t = order[sel];
    order[sel] = order[pos];
    order[pos] = t;
    sel = -1;
    moves++;
    render();
    if (isSolved()) win();
  }
  function win() {
    solved = true;
    MathV7.verifier();
    clearInterval(timer);
    const index =
      cur === perso
        ? null
        : cur === premierBonus
          ? cur + ordreUnivers.indexOf(saisonJeu)
          : cur;
    if (index !== null && (!(best[index] > 0) || moves < best[index]))
      best[index] = moves;
    save();
    var last = cur >= premierBonus - 1;
    $("wt").textContent =
      cur === premierBonus
        ? "Paysage reconstitué en " + moves + " coups."
        : last
          ? "Bravo, tu as terminé tous les puzzles !"
          : "Bravo ! " + moves + " coups en " + fmt(secs);
    $("wn").classList.toggle("hide", last);
    $("win").classList.remove("hide");
  }
  $("bs").onclick = reset;
  $("bm").onclick = menu;
  $("wm").onclick = menu;
  $("wn").onclick = function () {
    start(cur + 1);
  };
  $("bp").onclick = function () {
    aideUtilisee = true;
    var p = $("peek");
    p.classList.toggle("hide");
    this.textContent = p.classList.contains("hide")
      ? "Voir la photo"
      : "Cacher la photo";
  };
  addEventListener("resize", function () {
    if (!$("game").classList.contains("hide")) layout();
  });
  menu();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "puzzle",
      ...objectifsJeux["puzzle"],
      mesures: (valeur) => [
        valeur,
        moves ? order.filter((v, i) => v === i).length : 0,
        solved && !aideUtilisee ? 600 - secs : 0,
      ],
      defis: () => [
        moves >= 5,
        moves >= 10,
        solved && secs <= 300,
        solved && secs <= 120,
      ],
      actions: [
        { id: "hint", label: "Placer une pièce correctement" },
        { id: "unlock", label: "Débloquer les puzzles existants" },
      ],
    },
    () => best.filter((x) => x > 0).length,
    {
      hint: (v) => {
        mathHint();
      },
      unlock: (v) => {
        mathAll = true;
        menu();
      },
    },
  );
  function mathHint() {
    aideUtilisee = true;
    if (solved || !order.length) throw Error("Ouvre un puzzle");
    const i = order.findIndex((v, i) => v !== i);
    if (i < 0) return;
    const j = order.indexOf(i);
    mathHistory.push({ order: order.slice(), moves });
    [order[i], order[j]] = [order[j], order[i]];
    sel = -1;
    moves++;
    render();
    if (isSolved()) win();
  }
  MathV7.option("Annuler le dernier échange", () => {
    if (solved || !mathHistory.length) return;
    const p = mathHistory.pop();
    order = p.order;
    moves = p.moves;
    sel = -1;
    render();
  });
  MathV7.option("Indice : une pièce", mathHint);
})();
