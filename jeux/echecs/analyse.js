function outilsEchecs(E, symboles, positions) {
  const caseNom = (i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
  function notation(s, m, suite) {
    const piece = s.board[m.from][1],
      prise = !!s.board[m.to] || m.ep !== undefined;
    let coup = "";
    if (m.castle) coup = m.to > m.from ? "O-O" : "O-O-O";
    else {
      if (piece !== "p") {
        coup = piece.toUpperCase();
        const autres = E.legal(s).filter(
          (a) =>
            a.to === m.to &&
            a.from !== m.from &&
            s.board[a.from] === s.board[m.from],
        );
        const depart = caseNom(m.from);
        if (autres.length)
          coup += autres.every((a) => a.from % 8 !== m.from % 8)
            ? depart[0]
            : autres.every(
                  (a) => Math.floor(a.from / 8) !== Math.floor(m.from / 8),
                )
              ? depart[1]
              : depart;
      } else if (prise) coup = caseNom(m.from)[0];
      if (prise) coup += "x";
      coup += caseNom(m.to);
      if (m.promotion) coup += "=" + m.promotion.toUpperCase();
    }
    if (E.check(suite)) coup += E.legal(suite).length ? "+" : "#";
    return coup;
  }
  function grille(d, s, choisir) {
    let g = d.querySelector(".atelierGrille");
    if (!g) {
      g = document.createElement("div");
      g.className = "atelierGrille";
      d.append(g);
    }
    g.replaceChildren();
    s.board.forEach((piece, i) => {
      const b = document.createElement("button");
      b.style.background = (i + Math.floor(i / 8)) % 2 ? "#60938e" : "#c4dee4";
      b.style.color = "#142339";
      b.textContent = symboles[piece] || "";
      b.ariaLabel = caseNom(i) + " " + (piece || "vide");
      if (choisir) b.onclick = () => choisir(i, b);
      g.append(b);
    });
  }
  MathV7.option("Revoir les coups et exporter en PGN", () => {
    const etats = positions(),
      coups = [],
      prises = [];
    for (let i = 1; i < etats.length; i++) {
      const s = etats[i - 1],
        suite = etats[i];
      const m = E.legal(s).find((m) => E.key(E.make(s, m)) === E.key(suite));
      if (!m) throw Error("La partie contient un coup de test.");
      if (s.board[m.to] || m.ep !== undefined)
        prises.push([i, symboles[s.board[m.ep ?? m.to]]]);
      coups.push((i % 2 ? (i + 1) / 2 + ". " : "") + notation(s, m, suite));
    }
    const d = fenetreJeu("Analyse de la partie");
    const slider = document.createElement("input"),
      note = document.createElement("p"),
      exporter = document.createElement("button");
    slider.type = "range";
    slider.min = 0;
    slider.max = coups.length;
    slider.value = coups.length;
    slider.ariaLabel = "Coup à revoir";
    exporter.textContent = "Télécharger le PGN";
    d.append(slider, note, exporter);
    slider.oninput = () => {
      const i = +slider.value;
      grille(d, etats[i]);
      note.textContent =
        (coups[i - 1] || "Position initiale") +
        " — prises " +
        prises
          .filter(([j]) => j <= i)
          .map(([, p]) => p)
          .join(" ");
    };
    slider.oninput();
    exporter.onclick = () => {
      const fin = E.outcome(
        etats.at(-1),
        etats.map((s) => E.key(s)),
      );
      const r = !fin
        ? "*"
        : fin.winner === "w"
          ? "1-0"
          : fin.winner === "b"
            ? "0-1"
            : "1/2-1/2";
      const pgn =
        '[Event "Partie locale"]\n[Site "?"]\n[Date "????.??.??"]\n[Round "-"]\n[White "Blancs"]\n[Black "Noirs"]\n[Result "' +
        r +
        '"]\n\n' +
        coups.join(" ") +
        " " +
        r;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([pgn], { type: "application/x-chess-pgn" }),
      );
      a.download = "partie.pgn";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  });
  for (const nb of [1, 2])
    MathV7.option("Mat en " + nb + " coup" + (nb === 2 ? "s" : ""), () => {
      const d = fenetreJeu("Aux blancs de jouer"),
        message = document.createElement("p");
      d.append(message);
      let pos = E.initial(),
        selection = -1;
      pos.board.fill(null);
      pos.rights = "";
      pos.board[0] = "bk";
      pos.board[18] = "wk";
      pos.board[nb === 1 ? 17 : 19] = "wq";
      function jouer(i, b) {
        if (pos.board[i]?.[0] === "w") {
          selection = i;
          grille(d, pos, jouer);
          d.querySelector(".atelierGrille").children[i].style.outline =
            "3px solid orange";
          return;
        }
        if (selection < 0) return;
        const m = E.legal(pos, selection).find((m) => m.to === i);
        selection = -1;
        if (!m) {
          message.textContent = "Ce coup est interdit.";
          return;
        }
        const suivant = E.make(pos, m);
        if (E.outcome(suivant)?.winner === "w") {
          grille(d, suivant);
          message.textContent =
            "Mat. La dame donne échec et le roi blanc contrôle les cases de fuite.";
          return;
        }
        const reponses = E.legal(suivant);
        if (
          nb === 2 &&
          pos.full === 1 &&
          reponses.length &&
          reponses.every((r) => {
            const a = E.make(suivant, r);
            return E.legal(a).some(
              (c) => E.outcome(E.make(a, c))?.winner === "w",
            );
          })
        ) {
          pos = E.make(suivant, reponses[0]);
          message.textContent =
            "Le roi noir est repoussé. Cherche le dernier échec.";
          grille(d, pos, jouer);
        } else message.textContent = "Ce coup ne force pas le mat. Réessaie.";
      }
      grille(d, pos, jouer);
    });
}
