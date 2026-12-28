(function () {
  var UP = [
    {
      id: "mult",
      name: "Gros doigts",
      desc: "+1 gemme par clic",
      base: 50,
      click: 1,
    },
    {
      id: "auto",
      name: "Curseur auto",
      desc: "+1 gemme par seconde",
      base: 15,
      ps: 1,
    },
    {
      id: "mine",
      name: "Mine",
      desc: "+5 gemmes par seconde",
      base: 100,
      ps: 5,
    },
    {
      id: "usine",
      name: "Usine",
      desc: "+25 gemmes par seconde",
      base: 600,
      ps: 25,
    },
    {
      id: "portail",
      name: "Portail magique",
      desc: "+120 gemmes par seconde",
      base: 3500,
      ps: 120,
    },
    {
      id: "observatoire",
      name: "Observatoire",
      desc: "+650 gemmes par seconde",
      base: 25000,
      ps: 650,
    },
    {
      id: "galaxie",
      name: "Galaxie de cristal",
      desc: "+3000 gemmes par seconde",
      base: 150000,
      ps: 3000,
    },
  ];
  var s = { g: 0, n: {}, prestige: 0, stamp: Date.now() };
  UP.forEach(function (u) {
    s.n[u.id] = 0;
  });
  try {
    var sv = JSON.parse(stockageJeux.getItem("clickersave"));
    if (sv && typeof sv.g === "number") {
      s.g = sv.g;
      s.prestige = Math.max(0, Number(sv.prestige) || 0);
      s.stamp = Number(sv.stamp) || Date.now();
      UP.forEach(function (u) {
        s.n[u.id] = (sv.n && sv.n[u.id]) || 0;
      });
    }
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  var shop = document.getElementById("shop"),
    btns = {};
  var qty = 1;
  var sel = document.createElement("select");
  sel.setAttribute("aria-label", "Quantité à acheter");
  [1, 10, 25].forEach((n) => {
    var o = document.createElement("option");
    o.value = n;
    o.textContent = "Acheter ×" + n;
    sel.append(o);
  });
  shop.before(sel);
  sel.onchange = () => {
    qty = Number(sel.value);
    render();
  };
  var level = document.createElement("p");
  level.setAttribute("aria-live", "off");
  shop.before(level);
  function cost(u) {
    return Math.ceil(u.base * Math.pow(1.15, s.n[u.id]));
  }
  function totalCost(u) {
    var t = 0;
    for (var i = 0; i < qty; i++)
      t += Math.ceil(u.base * Math.pow(1.15, s.n[u.id] + i));
    return t;
  }
  function perClick() {
    return (1 + s.n.mult) * (1 + s.prestige * 0.25);
  }
  function perSec() {
    var t = 0;
    UP.forEach(function (u) {
      if (u.ps) t += u.ps * s.n[u.id];
    });
    return t * (1 + s.prestige * 0.25);
  }
  function fmt(n) {
    return n >= 1e6
      ? (n / 1e6).toFixed(2) + " M"
      : n >= 1e4
        ? (n / 1e3).toFixed(1) + " k"
        : Math.floor(n).toString();
  }
  function render() {
    document.getElementById("g").textContent = fmt(s.g);
    document.getElementById("ps").textContent = fmt(perSec());
    document.getElementById("pc").textContent = perClick();
    level.textContent =
      "Niveau " +
      (1 + Math.floor(Object.values(s.n).reduce((a, b) => a + b, 0) / 10)) +
      " – Prestige " +
      s.prestige;
    UP.forEach(function (u) {
      var b = btns[u.id],
        c = totalCost(u);
      b.querySelector(".nm").textContent = u.name + " (" + s.n[u.id] + ")";
      const gain = (u.ps || 0) * qty * (1 + s.prestige * 0.25);
      b.querySelector("small").textContent =
        u.desc +
        (gain
          ? " — +" +
            fmt(gain) +
            "/s, coût récupéré en " +
            Math.ceil(c / gain) +
            " s"
          : " — +" + fmt(qty * (1 + s.prestige * 0.25)) + " par clic");
      b.querySelector(".pr").textContent = fmt(c) + " 💎";
      b.disabled = s.g < c;
    });
  }
  function save() {
    s.stamp = Date.now();
    try {
      stockageJeux.setItem("clickersave", JSON.stringify(s));
    } catch (problem) {
      MathV7.storageError(problem, "write");
    }
  }
  UP.forEach(function (u) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "up buy";
    b.innerHTML =
      '<span><b class="nm"></b><small></small></span><span class="pr"></span>';
    b.onclick = function () {
      var c = totalCost(u);
      if (s.g >= c) {
        s.g -= c;
        s.n[u.id] += qty;
        render();
        save();
      }
    };
    shop.appendChild(b);
    btns[u.id] = b;
  });
  document.getElementById("gem").onclick = function () {
    s.g += perClick();
    render();
    save();
  };
  confortJeu.intervalle(function () {
    var p = perSec();
    if (p) {
      s.g += p / 10;
      render();
    }
  }, 100);
  confortJeu.intervalle(save, 5000);
  document.getElementById("reset").onclick = function () {
    if (!this.dataset.sure) {
      this.dataset.sure = 1;
      this.textContent = "Clique encore pour confirmer";
      var t = this;
      setTimeout(function () {
        delete t.dataset.sure;
        t.textContent = "Tout recommencer";
      }, 3000);
      return;
    }
    s.g = 0;
    s.prestige = 0;
    UP.forEach(function (u) {
      s.n[u.id] = 0;
    });
    save();
    render();
    delete this.dataset.sure;
    this.textContent = "Tout recommencer";
  };
  const offline =
    Math.min(8 * 3600, Math.max(0, (Date.now() - s.stamp) / 1000)) * perSec();
  s.g += offline;
  render();
  save();
  if (offline > 0)
    MathV7.notice("Gains hors ligne : " + fmt(offline) + " gemmes");

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "clickers",
      ...objectifsJeux["clickers"],
      mesures: (valeur) => [
        valeur,
        Object.values(s.n).reduce((a, b) => a + b, 0),
        perSec(),
      ],
      defis: () => [
        Object.values(s.n).some(Boolean),
        Object.values(s.n).filter(Boolean).length >= 2,
        Object.values(s.n).some((n) => n >= 5),
        Object.values(s.n).filter(Boolean).length >= 4,
      ],
      actions: [
        { id: "gems", label: "Gemmes", default: 10000, min: 0, max: 100000000 },
        {
          id: "buildings",
          label: "Quantité de chaque bâtiment",
          default: 10,
          min: 0,
          max: 100,
        },
      ],
    },
    () => s.g,
    {
      gems: (v) => {
        s.g = v;
        save();
        render();
      },
      buildings: (v) => {
        UP.forEach((u) => (s.n[u.id] = v));
        save();
        render();
      },
    },
  );
  MathV7.option("Prestige : +25 % permanent", () => {
    if (s.g < 1000000) throw Error("Il faut 1 000 000 gemmes.");
    if (!confirm("Recommencer les bâtiments contre un bonus de 25 % ?")) return;
    s.prestige++;
    s.g = 0;
    UP.forEach((u) => (s.n[u.id] = 0));
    save();
    render();
  });
  MathV7.choice("Skin de gemme", ["Diamant", "Étoile", "Cristal"], 0, (v) => {
    document.getElementById("gem").textContent = ["💎", "⭐", "🔮"][v];
  });
  MathV7.option("Acheter ce qui est abordable", () => {
    let n = 0;
    for (const u of UP) {
      let c = cost(u);
      if (s.g >= c) {
        s.g -= c;
        s.n[u.id] = (s.n[u.id] || 0) + 1;
        n++;
      }
    }
    save();
    render();
    MathV7.notice(n + " achats");
  });
})();
