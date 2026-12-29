(function () {
  let mathHistory = [];

  var L = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  var g = document.getElementById("g"),
    h = document.getElementById("h");
  var b,
    over,
    turn = "X",
    starter = "X",
    mode = "ai",
    sc = { X: 0, D: 0, O: 0 };
  function result(b) {
    for (var i = 0; i < 8; i++) {
      var l = L[i];
      if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[0]] === b[l[2]])
        return { w: b[l[0]], l: l };
    }
    return b.indexOf("") < 0 ? { w: "D" } : null;
  }
  function mm(b, t) {
    var r = result(b);
    if (r) return r.w === "O" ? 1 : r.w === "X" ? -1 : 0;
    var best = t === "O" ? -2 : 2;
    for (var i = 0; i < 9; i++)
      if (!b[i]) {
        b[i] = t;
        var s = mm(b, t === "O" ? "X" : "O");
        b[i] = "";
        best = t === "O" ? Math.max(best, s) : Math.min(best, s);
      }
    return best;
  }
  var difficulty = 0.25;
  function ai() {
    var free = [];
    for (var i = 0; i < 9; i++) if (!b[i]) free.push(i);
    if (Math.random() < difficulty)
      return free[Math.floor(Math.random() * free.length)];
    var bm = free[0],
      bs = -2;
    free.forEach(function (i) {
      b[i] = "O";
      var s = mm(b, "X");
      b[i] = "";
      if (s > bs) {
        bs = s;
        bm = i;
      }
    });
    return bm;
  }
  function caseLabel(i) {
    return (
      "Ligne " +
      (Math.floor(i / 3) + 1) +
      ", colonne " +
      ((i % 3) + 1) +
      ", " +
      (b[i] || "vide")
    );
  }
  g.addEventListener("keydown", (event) => {
    const index = Array.from(g.children).indexOf(event.target);
    if (index < 0) return;
    const steps = {
      ArrowLeft: index % 3 ? -1 : 0,
      ArrowRight: index % 3 === 2 ? 0 : 1,
      ArrowUp: -3,
      ArrowDown: 3,
    };
    if (!Object.hasOwn(steps, event.key)) return;
    event.preventDefault();
    g.children[index + steps[event.key]]?.focus();
  });
  let initialisation = true;
  function conserver(){
    if(initialisation || MathV7.isTest()) return;
    try {
      stockageJeux.setItem("math.morpion.partie",JSON.stringify({
        b,turn,starter,mode,sc,difficulty,mathHistory,message:h.textContent
      }));
    }catch(e){MathV7.storageError(e,"write");}
  }
  function draw(res) {
    conserver();
    for (var i = 0; i < 9; i++) {
      var e = g.children[i];
      e.textContent = b[i];
      e.setAttribute("aria-label", caseLabel(i));
      e.className = "c " + b[i].toLowerCase();
      if (res && res.l && res.l.indexOf(i) >= 0) e.className += " w";
    }
  }
  function scores() {
    document.getElementById("s1").textContent = sc.X;
    document.getElementById("s2").textContent = sc.D;
    document.getElementById("s3").textContent = sc.O;
  }
  function turnText() {
    h.textContent =
      mode === "ai" ? "À toi de jouer." : "Au tour de " + turn + ".";
  }
  function finish(r) {
    if(r.w!=="D"&&(mode!=="ai"||r.w==="X"))window.MathV7?.celebrer?.();
    if (mode === "ai" && !stockageJeux.isole) {
      const cle = "bilan.serie.morpion",
        suite = JSON.parse(
          stockageJeux.getItem(cle) || '{"actuelle":0,"record":0}',
        );
      suite.actuelle = r.w === "X" ? suite.actuelle + 1 : 0;
      suite.record = Math.max(suite.record, suite.actuelle);
      stockageJeux.setItem(cle, JSON.stringify(suite));
      if (suite.actuelle >= 2)
        MathV7.notice(
          suite.actuelle + " victoires consécutives, record " + suite.record,
        );
    }
    over = true;
    sc[r.w]++;
    scores();
    if (r.w === "D") h.textContent = "Match nul.";
    else if (mode === "ai")
      h.textContent =
        r.w === "X" ? "Bravo, tu as gagné !" : "Le bot remporte cette manche.";
    else h.textContent = "Le joueur " + r.w + " gagne !";
    draw(r);
  }
  function play(i) {
    if (over || b[i]) return;
    document.documentElement.dataset.joue="1";
    mathHistory.push({ b: b.slice(), turn, starter });
    var r;
    if (mode === "ai") {
      b[i] = "X";
      r = result(b);
      if (r) {
        finish(r);
        return;
      }
      b[ai()] = "O";
      r = result(b);
      if (r) {
        finish(r);
        return;
      }
    } else {
      b[i] = turn;
      r = result(b);
      if (r) {
        finish(r);
        return;
      }
      turn = turn === "X" ? "O" : "X";
      turnText();
    }
    draw();
  }
  function start() {
    document.documentElement.dataset.joue="0";
    mathHistory = [];
    b = ["", "", "", "", "", "", "", "", ""];
    over = false;
    if (mode === "local") {
      turn = starter;
      starter = starter === "X" ? "O" : "X";
    }
    turnText();
    g.innerHTML = "";
    for (var i = 0; i < 9; i++) {
      (function (i) {
        var e = document.createElement("button");
        e.type = "button";
        e.className = "c";
        e.setAttribute("aria-label", caseLabel(i));
        e.onclick = function () {
          play(i);
        };
        g.appendChild(e);
      })(i);
    }
    conserver();
  }
  function setMode(m) {
    mode = m;
    sc = { X: 0, D: 0, O: 0 };
    starter = "X";
    scores();
    document.getElementById("m1").classList.toggle("sel", m === "ai");
    document.getElementById("m2").classList.toggle("sel", m === "local");
    document.getElementById("l1").textContent =
      m === "ai" ? "Toi (X)" : "Joueur X";
    document.getElementById("l3").textContent =
      m === "ai" ? "bot (O)" : "Joueur O";
    start();
  }
  document.getElementById("m1").onclick = function () {
    setMode("ai");
  };
  document.getElementById("m2").onclick = function () {
    setMode("local");
  };
  document.getElementById("n").onclick = start;
  var difficultySelect = document.createElement("select");
  difficultySelect.setAttribute("aria-label", "Difficulté");
  for (const [name, value] of [
    ["Facile", 1],
    ["Normal", 0.25],
    ["Expert", 0],
  ]) {
    const o = new Option(name, value);
    difficultySelect.add(o);
  }
  difficultySelect.value = String(difficulty);
  difficultySelect.onchange = () => {
    difficulty = Number(difficultySelect.value);
    conserver();
  };
  document.getElementById("m1").after(difficultySelect);
  try {
    const p=JSON.parse(stockageJeux.getItem("math.morpion.partie"));
    const grille=a=>Array.isArray(a)&&a.length===9&&a.every(x=>["","X","O"].includes(x));
    if(p && grille(p.b) && ["ai","local"].includes(p.mode) &&
      ["X","O"].includes(p.starter) && ["X","O"].includes(p.turn) &&
      ["X","O","D"].every(k=>Number.isSafeInteger(p.sc?.[k])) && [0,0.25,1].includes(p.difficulty)){
      setMode(p.mode);
      ({b,turn,starter,sc,difficulty}=p);
      difficultySelect.value=String(difficulty);
      mathHistory=Array.isArray(p.mathHistory)?p.mathHistory.filter(x=>grille(x?.b)).slice(-9):[];
      const fin=result(b);
      over=!!fin;
      scores();draw(fin);turnText();
      if(fin) h.textContent=p.message;
    } else setMode("ai");
  } catch(e){setMode("ai"); MathV7.storageError(e,"read");}
  initialisation=false;
  window.recommencerManche=start;

  /* math. V7.1 — liaison au portail et progression */
  MathV7.register(
    {
      id: "morpion",
      ...objectifsJeux["morpion"],
      modeBilan: () => (mode === "ai" ? "Robot" : "Duel"),
      mesures: (valeur) => [sc.X, sc.O, valeur],
      defis: () => [sc.X >= 1, sc.O >= 1, sc.D >= 1, sc.X >= 3 && sc.O >= 3],
      actions: [
        { id: "undo", label: "Annuler le dernier tour" },
        { id: "win", label: "Placer un X sur une case libre" },
      ],
    },
    () => sc.X + sc.O + sc.D,
    {
      undo: (v) => {
        mathUndo();
      },
      win: (v) => {
        const i = b.indexOf("");
        if (over || i < 0) throw Error("Recommence une partie");
        b[i] = "X";
        const r = result(b);
        if (r) finish(r);
        else draw();
      },
    },
  );
  function mathUndo() {
    if (over || !mathHistory.length) return;
    const p = mathHistory.pop();
    b = p.b;
    turn = p.turn;
    starter = p.starter;
    draw();
    turnText();
  }
  MathV7.option("Annuler le dernier tour", mathUndo);
})();
