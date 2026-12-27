(function () {
  let mathDifficulty = 1,
    mathHints = 1;

  var WORDS = [
    "ORDINATEUR",
    "CLAVIER",
    "SOURIS",
    "PROGRAMME",
    "JAVASCRIPT",
    "FOOTBALL",
    "CHOCOLAT",
    "MONTAGNE",
    "ELEPHANT",
    "BIBLIOTHEQUE",
    "AVENTURE",
    "PIRATE",
    "DRAGON",
    "GALAXIE",
    "PLANETE",
    "VOITURE",
    "BICYCLETTE",
    "CROISSANT",
    "TELEPHONE",
    "ECOLE",
    "MUSIQUE",
    "GUITARE",
    "CHAMPION",
    "TRESOR",
    "ROBOT",
    "FUSEE",
    "ORAGE",
    "FROMAGE",
    "PAPILLON",
    "DAUPHIN",
  ];
  const motsSaison = {
    winter: "NEIGE FROID GLACE PATINOIRE AVALANCHE",
    spring: "FLEUR HERBE NID HIRONDELLE COQUELICOT",
    summer: "PLAGE SOLEIL SABLE PARASOL BAIGNADE TOURNESOL COQUILLAGE",
    autumn: "PLUIE NOIX VENT CHAMPIGNON CHATAIGNE",
    halloween: "SORT CHAT OMBRE CITROUILLE FANTOMES SORCELLERIE",
    christmas: "SAPIN RENNE LUTIN GUIRLANDE REVEILLON",
    valentine: "ROSE COEUR AMOUR CHOCOLATS VALENTINE",
    easter: "OEUF LAPIN HERBE CLOCHETTE POUSSINET",
    newyear: "FETE MINUIT VOEUX CONFETTIS RESOLUTION",
  };
  if (terrainJeu) WORDS = motsSaison[saisonJeu].split(" ");
  var kb = document.getElementById("kb"),
    h = document.getElementById("h"),
    parts = document.querySelectorAll("svg .part");
  var word,
    found,
    errors,
    over,
    wins = 0,
    last = "";
  function show() {
    document.getElementById("word").textContent = word
      .split("")
      .map(function (c) {
        return found.indexOf(c) >= 0 || (over && errors >= 7) ? c : "_";
      })
      .join(" ");
    document.getElementById("e").textContent = errors + " / 7";
    for (var i = 0; i < parts.length; i++)
      parts[i].classList.toggle("on", i < errors);
  }
  function guess(l, btn) {
    if (over || btn.disabled) return;
    btn.disabled = true;
    if (word.indexOf(l) >= 0) {
      found.push(l);
    } else {
      errors++;
    }
    var won = word.split("").every(function (c) {
      return found.indexOf(c) >= 0;
    });
    if (won) {
      over = true;
      wins++;
      MathV7.verifier();
      document.getElementById("w").textContent = wins;
      h.textContent = "Bravo, tu as trouvé !";
    } else if (errors >= 7) {
      over = true;
      h.textContent = "Perdu ! Le mot était : " + word;
    }
    show();
  }
  function start() {
    do {
      const pool = WORDS.filter((w) =>
        mathDifficulty === 0
          ? w.length <= 6
          : mathDifficulty === 2
            ? w.length >= 9
            : true,
      );
      word = pool[Math.floor(Math.random() * pool.length)];
    } while (word === last);
    last = word;
    found = [];
    errors = 0;
    over = false;
    h.textContent = "Devine le mot lettre par lettre.";
    kb.innerHTML = "";
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = l;
      b.dataset.l = l;
      b.onclick = function () {
        guess(l, b);
      };
      kb.appendChild(b);
    });
    show();
  }
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    var l = e.key.normalize("NFD")[0].toUpperCase();
    if (l < "A" || l > "Z") return;
    var b = kb.querySelector('[data-l="' + l + '"]');
    if (b) guess(l, b);
  });
  document.getElementById("n").onclick = start;
  start();

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "pendu",
      ...objectifsJeux["pendu"],
      defis: () => [
        found.length >= 3,
        over && errors < 7 && word.length >= 5,
        over && errors < 7 && errors <= 2,
        over && errors === 0,
      ],
      actions: [
        { id: "hint", label: "Révéler une lettre" },
        { id: "lives", label: "Effacer les erreurs" },
      ],
    },
    () => wins,
    {
      hint: (v) => {
        mathHint();
      },
      lives: (v) => {
        if (over) throw Error("Recommence une partie");
        errors = 0;
        show();
      },
    },
  );
  function mathHint() {
    if (over) return;
    const l = word.split("").find((c) => !found.includes(c));
    if (l) {
      const b = kb.querySelector('[data-l="' + l + '"]');
      if (b) guess(l, b);
    }
  }
  MathV7.choice("Difficulté", ["Facile", "Normal", "Expert"], 1, (v) => {
    mathDifficulty = v;
    mathHints = 1;
    start();
  });
  MathV7.option("Indice (1 par mot)", () => {
    if (over) return;
    if (!mathHints) return MathV7.notice("Indice déjà utilisé");
    mathHints--;
    mathHint();
  });
  document.getElementById("n").addEventListener("click", () => (mathHints = 1));
})();
