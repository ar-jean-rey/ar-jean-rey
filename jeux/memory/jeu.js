(function () {
  var E = ["🍎", "🚀", "🐱", "⚽", "🎸", "🌈", "🍕", "👾"],
    g = document.getElementById("g");
  var first,
    lock,
    moves,
    pairs,
    total = 8,
    epoch = 0,
    started = 0,
    done = false;
  var themes = {
    classic: E.concat(["🎲", "🎨", "🎁", "🎯"]),
    space: [
      "🚀",
      "🪐",
      "🌙",
      "⭐",
      "☄️",
      "🛸",
      "👾",
      "🌍",
      "🌞",
      "🔭",
      "🌌",
      "🛰️",
    ],
    nature: [
      "🍎",
      "🌸",
      "🌵",
      "🐱",
      "🐸",
      "🦋",
      "🌈",
      "🍄",
      "🌻",
      "🐬",
      "🍃",
      "🦊",
    ],
    gems: [
      "💎",
      "🔮",
      "🟣",
      "🔷",
      "🔶",
      "🟢",
      "🌟",
      "🔴",
      "🟡",
      "🔵",
      "⚪",
      "🟠",
    ],
    ocean: [
      "🐬",
      "🐙",
      "🐚",
      "🐠",
      "🪸",
      "🐳",
      "🦀",
      "🐢",
      "🐡",
      "🦑",
      "🦈",
      "🪼",
    ],
  };
  themes.sport = Array.from("⚽🏀🏈⚾🎾🏐🎱🏉🥏🏓🥊🥅");
  themes.voyage = Array.from("🚗🚀🚂🚲🚁🛸🚤🚋🚕🛶🚚🚜");
  const themePicker = document.getElementById("memTheme");
  themePicker.add(new Option("Sport", "sport"));
  themePicker.add(new Option("Voyage", "voyage"));
  for (const id of saisonsDisponibles) {
    themes[id] = Array.from(symbolesSaison[id]);
    themePicker.add(new Option(SEASONS[id].name, id));
  }
  if (terrainJeu) themePicker.value = saisonJeu;
  setInterval(() => {
    if (!done && started)
      document.getElementById("memTime").textContent =
        Math.floor((Date.now() - started) / 1000) + " s";
  }, 250);
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)),
        t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function show() {
    document.getElementById("m").textContent = moves;
    document.getElementById("p").textContent = pairs + "/" + total;
  }
  function start() {
    epoch++;
    total = Number(document.getElementById("memLevel").value);
    started = 0;
    document.getElementById("memTime").textContent = "0 s";
    done = false;
    g.style.gridTemplateColumns = `repeat(${total === 12 ? 6 : 4},1fr)`;
    first = null;
    lock = false;
    moves = 0;
    pairs = 0;
    show();
    document.getElementById("h").textContent =
      "Retrouve les paires identiques.";
    g.innerHTML = "";
    var deck = themes[document.getElementById("memTheme").value].slice(
      0,
      total,
    );
    shuffle(deck.concat(deck)).forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "card";
      b.textContent = e;
      b.dataset.e = e;
      b.onclick = function () {
        flip(b);
      };
      g.appendChild(b);
    });
  }
  function flip(b) {
    if (lock || b.classList.contains("on") || b.classList.contains("ok"))
      return;
    if (!started) started = Date.now();
    b.classList.add("on");
    if (!first) {
      first = b;
      return;
    }
    moves++;
    var a = first;
    first = null;
    if (a.dataset.e === b.dataset.e) {
      a.className = b.className = "card ok";
      pairs++;
      show();
      if (pairs === total) {
        done = true;
        var sec = Math.floor((Date.now() - started) / 1000),
          key = "math.v7.memory." + total,
          record = false;
        try {
          var best = Number(localStorage.getItem(key) || Infinity);
          if (!MathV7.isTest() && moves < best) {
            localStorage.setItem(key, moves);
            record = true;
          }
        } catch (problem) {
          MathV7.storageError(problem, "write");
        }
        document.getElementById("h").textContent =
          `Bravo : ${moves} coups, ${sec} s${record ? " – Nouveau record !" : ""}`;
      }
    } else {
      lock = true;
      show();
      var round = epoch;
      setTimeout(function () {
        if (round !== epoch) return;
        a.classList.remove("on");
        b.classList.remove("on");
        lock = false;
      }, 750);
    }
  }
  document.getElementById("n").onclick = start;
  document.getElementById("memLevel").onchange = start;
  document.getElementById("memTheme").onchange = start;
  start();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "memory",
      ...objectifsJeux["memory"],
      defis: () => [
        moves >= 3,
        total === 8 && pairs >= 4,
        total === 6 && done,
        total === 8 && done && moves <= 18,
      ],
      actions: [
        { id: "peek", label: "Révéler les cartes 2 secondes" },
        { id: "next", label: "Grand plateau" },
      ],
    },
    () => pairs || 0,
    {
      peek: (v) => {
        mathPeek();
      },
      next: (v) => {
        document.getElementById("memLevel").value = "12";
        start();
      },
    },
  );
  function mathPeek() {
    if (done || lock) throw Error("Commence une partie");
    if (!started) started = Date.now();
    const epoch0 = epoch,
      cards = [...g.children].filter(
        (c) => !c.classList.contains("on") && !c.classList.contains("ok"),
      );
    lock = true;
    cards.forEach((c) => c.classList.add("on"));
    setTimeout(() => {
      if (epoch !== epoch0) return;
      cards.forEach((c) => c.classList.remove("on"));
      lock = false;
    }, 2000);
  }
  let mathPeeked = -1;
  MathV7.option("Aperçu (1 par partie)", () => {
    if (mathPeeked === epoch) return MathV7.notice("Aperçu déjà utilisé");
    mathPeek();
    mathPeeked = epoch;
  });
})();
