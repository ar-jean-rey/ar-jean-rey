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
  { s: "photo-16.webp", w: 572, h: 800 },
  { s: "photo-17.webp", w: 800, h: 797 },
  { s: "photo-18.webp", w: 800, h: 797 },
  { s: "photo-19.webp", w: 600, h: 800 },
  { s: "photo-20.webp", w: 613, h: 800 },
  { s: "photo-21.webp", w: 550, h: 650 },
  { s: "photo-22.webp", w: 521, h: 800 },
  { s: "photo-23.webp", w: 581, h: 800 },
  { s: "photo-24.webp", w: 600, h: 800 },
  { s: "photo-25.webp", w: 680, h: 605 },
  { s: "photo-26.webp", w: 800, h: 466 },
  { s: "photo-27.webp", w: 581, h: 800 },
  { s: "photo-28.webp", w: 800, h: 800 },
  { s: "photo-29.webp", w: 600, h: 800 },
  { s: "photo-30.webp", w: 651, h: 800 },
  { s: "photo-31.webp", w: 691, h: 800 },
  { s: "photo-32.webp", w: 579, h: 800 },
  { s: "photo-33.webp", w: 600, h: 800 },
  { s: "photo-34.webp", w: 600, h: 800 },
  { s: "photo-35.webp", w: 800, h: 600 },
  { s: "photo-36.webp", w: 602, h: 800 },
  { s: "photo-37.webp", w: 800, h: 529 },
  { s: "photo-38.webp", w: 497, h: 660 },
  { s: "photo-39.webp", w: 600, h: 800 },
  { s: "photo-40.webp", w: 566, h: 800 },
  { s: "photo-41.webp", w: 600, h: 800 },
  { s: "photo-42.webp", w: 645, h: 800 },
  { s: "photo-43.webp", w: 568, h: 800 },
  { s: "photo-44.webp", w: 431, h: 800 },
  { s: "photo-45.webp", w: 800, h: 792 },
  { s: "photo-46.webp", w: 800, h: 797 },
  { s: "photo-47.webp", w: 600, h: 800 },
  { s: "photo-48.webp", w: 562, h: 800 },
  { s: "photo-49.webp", w: 474, h: 759 },
  { s: "photo-50.webp", w: 681, h: 800 },
  { s: "photo-51.webp", w: 603, h: 800 },
  { s: "photo-52.webp", w: 800, h: 756 },
  { s: "photo-53.webp", w: 800, h: 736 },
  { s: "photo-54.webp", w: 600, h: 800 },
];
(function () {
  let mathHistory = [];

  var N = [3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5];
  const debutSerie = N.length;
  for (let i = debutSerie; i < IMGS.length; i++) {
    N.push(Math.min(5, 3 + Math.floor((i - debutSerie) / 13)));
  }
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
  // Les anciennes sauvegardes réservent les indices 15 et suivants aux fêtes.
  function cleRecord(i) {
    return i < debutSerie ? i : 64 + i - debutSerie;
  }
  function unlocked(i) {
    return mathAll || i === 0 || i === debutSerie || best[cleRecord(i - 1)] > 0;
  }

  function menu() {
    clearInterval(timer);
    $("game").classList.add("hide");
    $("menu").classList.remove("hide");
    var lv = $("lv");
    lv.innerHTML = "";
    var d = 0;
    IMGS.forEach(function (im, i) {
      if (i === debutSerie) {
        const titre = document.createElement("h2");
        titre.textContent = "Nouvelles photos · " + (i + 1) + " à " + IMGS.length;
        titre.style.cssText = "grid-column:1/-1;font-size:1.1rem;margin:14px 0 4px";
        lv.appendChild(titre);
      }
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lvl";
      const record = best[cleRecord(i)];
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
      b.onclick = function () {
        start(i);
      };
      lv.appendChild(b);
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
    const index = cleRecord(cur);
    if (!(best[index] > 0) || moves < best[index])
      best[index] = moves;
    save();
    var last = cur === IMGS.length - 1;
    $("wt").textContent = last
      ? "Bravo, tu as terminé la série !"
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
      {id:"niveau129",label:"Puzzle",default:1,min:1,max:IMGS.length},
        { id: "hint", label: "Placer une pièce correctement" },
        { id: "unlock", label: "Débloquer les puzzles existants" },
      ],
    },
    () => IMGS.filter((_, i) => best[cleRecord(i)] > 0).length,
    {
      niveau129: (v) => { start(v-1) },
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
