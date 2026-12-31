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
  for(const [nom,icones] of Object.entries({Cuisine:'🍕🍔🥨🥐🍟🍙🍰🍫🍓🥝🍉🍋',Musique:'🎼🎶🎹🥁🎷🎺🎻🎸🪕🎤🎧📻',Jardin:'🌻🌱🌷🌳🌵🌾🍄🌹🐝🐞🐌🪴',Espace:'🚀🌎🌙⭐🪐👽🛸🌞🌌🔭💫🌑'})){
   themes[nom]=Array.from(icones);themePicker.add(new Option(nom,nom))
  }
  themePicker.add(new Option("Sport", "sport"));
  themePicker.add(new Option("Voyage", "voyage"));
  for (const id of saisonsDisponibles) {
    themes[id] = Array.from(symbolesSaison[id]);
    themePicker.add(new Option(SEASONS[id].name, id));
  }
  if (terrainJeu) {themePicker.value = saisonJeu;themePicker.disabled=true;}
  confortJeu.intervalle(() => {
    if (!done && started)
      document.getElementById("memTime").textContent =
        Math.floor((confortJeu.temps() - started) / 1000) + " s";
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
  let sonMemoire = false,
    synthe;
  MathV7.option("Activer ou couper les paires sonores", () => {
    sonMemoire = !sonMemoire;
    MathV7.notice(sonMemoire ? "Sons activés" : "Sons coupés");
  });
  function flip(b) {
    if (lock || b.classList.contains("on") || b.classList.contains("ok"))
      return;
    if (!started) started = confortJeu.temps();
    b.classList.add("on");
    if (sonMemoire && window.AudioContext) {
      synthe ??= new AudioContext();
      const source = synthe.createOscillator(),
        gain = synthe.createGain();
      const indice = [
        ...new Set([...g.children].map((c) => c.dataset.e)),
      ].indexOf(b.dataset.e);
      source.frequency.value = 230 + indice * 58;
      gain.gain.setValueAtTime(0.12, synthe.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, synthe.currentTime + 0.32);
      source.connect(gain).connect(confortJeu.audio(synthe));
      source.start();
      source.stop(synthe.currentTime + 0.34);
    }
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
        var sec = Math.floor((confortJeu.temps() - started) / 1000),
          key = "math.v7.memory." + total,
          record = false;
        try {
          var best = Number(stockageJeux.getItem(key) || Infinity);
          if (!MathV7.isTest() && moves < best) {
            stockageJeux.setItem(key, moves);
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
      confortJeu.delai(function () {
        if (round !== epoch) return;
        a.classList.remove("on");
        b.classList.remove("on");
        lock = false;
      }, 750);
    }
  }
  window.recommencerManche=start;
  document.getElementById("n").onclick = start;
  document.getElementById("memLevel").onchange = start;
  document.getElementById("memTheme").onchange = start;
  start();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "memory",
      ...objectifsJeux["memory"],
      modeBilan: () => total + " paires",
      mesures: (valeur) => [
        total === 12 ? pairs : 0,
        total === 8 ? pairs : 0,
        total === 6 ? pairs : 0,
      ],
      defis: () => [
        moves >= 3,
        total === 8 && pairs >= 4,
        total === 6 && done,
        total === 8 && done && moves <= 18,
      ],
      actions: [
      {id:"niveau129",label:"Niveau · 6, 8 ou 12 paires",default:1,min:1,max:3},
        { id: "peek", label: "Révéler les cartes 2 secondes" },
        { id: "next", label: "Grand plateau" },
      ],
    },
    () => pairs || 0,
    {
      niveau129: (v) => { document.getElementById("memLevel").value=String([6,8,12][v-1]);start() },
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
    if (!started) started = confortJeu.temps();
    const epoch0 = epoch,
      cards = [...g.children].filter(
        (c) => !c.classList.contains("on") && !c.classList.contains("ok"),
      );
    lock = true;
    cards.forEach((c) => c.classList.add("on"));
    confortJeu.delai(() => {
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
