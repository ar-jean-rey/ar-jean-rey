(() => {
  "use strict";
  const E = MathChess,
    $ = (id) => document.getElementById(id),
    ch = $("chessboard"),
    status = $("chessStatus"),
    symbols = {
      wk: "♔",
      wq: "♕",
      wr: "♖",
      wb: "♗",
      wn: "♘",
      wp: "♙",
      bk: "♚",
      bq: "♛",
      br: "♜",
      bb: "♝",
      bn: "♞",
      bp: "♟",
    };
  let s = E.initial(),
    history = [],
    selected = -1,
    local = false,
    timer,
    active = false,
    ended = null,
    captures = 0,
    pending = null;
  const keys = () => history.map((h) => E.key(h.s)).concat(E.key(s));
  const name = (c) => (c === "w" ? "Blancs" : "Noirs");
  function store() {
    if (!active) return;
    try {
      stockageJeux.setItem(
        "math.v71.chess",
        JSON.stringify({
          s,
          history,
          local,
          captures,
          level: $("level").value,
        }),
      );
    } catch (problem) {
      MathV7.storageError(problem, "write");
    }
  }
  function render() {
    const valid = selected < 0 ? [] : E.legal(s, selected);
    ch.replaceChildren();
    for (let i = 0; i < 64; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className =
        "square " + ((Math.floor(i / 8) + (i % 8)) % 2 ? "dark" : "light");
      if (i === selected) b.classList.add("selected");
      if (valid.some((m) => m.to === i)) b.classList.add("highlight");
      if (s.board[i]) {
        const p = document.createElement("span");
        p.className = "piece " + s.board[i][0];
        p.textContent = symbols[s.board[i]];
        b.append(p);
      }
      b.ariaLabel =
        "abcdefgh"[i % 8] +
        (8 - Math.floor(i / 8)) +
        " " +
        (s.board[i] || "vide");
      b.setAttribute("role", "button");
      b.tabIndex = i === Math.max(0, selected) ? 0 : -1;
      b.onkeydown = (e) => {
        const pas = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[
          e.key
        ];
        if (pas) {
          e.preventDefault();
          ch.children[i + pas]?.focus();
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          click(i);
          ch.children[i]?.focus();
        }
      };
      if (valid.some((m) => m.to === i))
        b.ariaLabel += ", destination possible";
      b.onclick = () => click(i);
      ch.append(b);
    }
    ended = E.outcome(s, keys());
    status.textContent = ended
      ? (ended.winner ? name(ended.winner) + " gagnent – " : "Nul – ") +
        ended.reason
      : name(s.turn) + " au trait" + (E.check(s) ? " – Échec !" : "");
    $("chessMoves").textContent = history.length + " demi-coups";
    store();
  }
  function schedule() {
    timer?.annuler();
    if (active && !local && s.turn === "b" && !ended)
      timer = confortJeu.delai(() => {
        if (!active || local || s.turn !== "b" || ended) return;
        const m = E.pick(s, Number($("level").value));
        if (m) play(m);
      }, 450);
  }
  function play(m) {
    history.push({ s, captures });
    if (s.board[m.to] || m.ep !== undefined) captures++;
    s = E.make(s, m);
    selected = -1;
    pending = null;
    render();
    MathV7.verifier();
    schedule();
    if(ended&&!local)MathV7.resultat?.(!ended.winner?"Nul":ended.winner==="w"?"Victoire":"Défaite");
  }
  function click(i) {
    if (!active || ended || (!local && s.turn === "b") || pending) return;
    const moves =
      selected < 0 ? [] : E.legal(s, selected).filter((m) => m.to === i);
    if (moves.length) {
      if (moves[0].promotion) {
        pending = moves;
        $("promotion").hidden = false;
        return;
      }
      play(moves[0]);
      return;
    }
    selected = s.board[i]?.[0] === s.turn ? i : -1;
    render();
  }
  function undo() {
    timer?.annuler();
    if (!history.length) return;
    let h = history.pop();
    if (!local && h.s.turn === "b" && history.length) h = history.pop();
    s = h.s;
    captures = h.captures;
    selected = -1;
    pending = null;
    $("promotion").hidden = true;
    render();
    MathV7.verifier();
    schedule();
  }
  function start(resume = false) {
    timer?.annuler();
    s = E.initial();
    history = [];
    captures = 0;
    local = $("chessMode").value === "local";
    if (resume) {
      try {
        const d = JSON.parse(stockageJeux.getItem("math.v71.chess"));
        if (!d || !d.s || !Array.isArray(d.s.board) || d.s.board.length !== 64)
          throw Error();
        s = d.s;
        history = Array.isArray(d.history) ? d.history : [];
        local = !!d.local;
        captures = +d.captures || 0;
        $("level").value = d.level || "2";
        $("chessMode").value = local ? "local" : "bot";
      } catch {
        return MathV7.notice("Aucune partie enregistrée");
      }
    }
    active = true;
    selected = -1;
    pending = null;
    $("promotion").hidden = true;
    $("welcome").style.display = "none";
    $("game").style.display = "block";
    render();
    MathV7.verifier();
    schedule();
  }
  $("startBtn").onclick = () => start();
  $("chessResume").onclick = () => start(true);
  $("chessUndo").onclick = undo;
  $("chessNew").onclick = () => start();
  $("chessMenu").onclick = () => {
    timer?.annuler();
    active = false;
    $("game").style.display = "none";
    $("welcome").style.display = "flex";
  };
  for (const b of $("promotion").querySelectorAll("button"))
    b.onclick = () => {
      if (!pending) return;
      const m = pending.find((x) => x.promotion === b.dataset.p);
      $("promotion").hidden = true;
      if (m) play(m);
    };
  outilsEchecs(E, symbols, () => [...history.map((h) => h.s), s]);
  MathV7.register(
    {
      id: "echecs",
      ...objectifsJeux["echecs"],
      mesures: (valeur) => [
        history.length,
        captures,
        history.length && E.check(s) ? captures : 0,
      ],
      defis: () => [
        history.length >= 6,
        history.length > 0 && E.check(s),
        history.length >= 30,
        ended?.winner != null,
      ],
      actions: [
        { id: "undo", label: "Annuler le dernier tour" },
        { id: "queen", label: "Promouvoir les pions blancs (test)" },
      ],
    },
    () => captures,
    {
      undo,
      queen: () => {
        if (!active) throw Error("Lance une partie");
        history.push({ s, captures });
        s = { ...s, board: s.board.map((p) => (p === "wp" ? "wq" : p)) };
        render();
        schedule();
      },
    },
  );
  if(!terrainJeu)MathV7.choice("Échiquier",["Bois","Vert","Bleu","Gris"],0,i=>{
    const [clair,fonce]=[["#f0d9b5","#b58863"],["#e2ecd1","#67966d"],["#d8edff","#6189b9"],["#ececec","#898989"]][i];
    document.documentElement.style.setProperty("--clair128",clair);
    document.documentElement.style.setProperty("--fonce128",fonce)
  });
  MathV7.option("Annuler le dernier tour", undo);
  MathV7.option("Enregistrer la partie", () => {
    store();
    MathV7.notice("Partie enregistrée");
  });
})();
