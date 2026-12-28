MathV7.option("Morpion à neuf grilles", () => {
  const d = fenetreJeu("Neuf grilles"),
    info = document.createElement("p"),
    zone = document.createElement("div"),
    rejouer = document.createElement("button");
  d.append(info, zone, rejouer);
  info.role = "status";
  rejouer.textContent = "Revanche avec les côtés inversés";
  zone.style.cssText =
    "display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:min(78vw,55vh,430px)";
  const victoire = (cases) => {
    for (const [a, b, c] of [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ])
      if (
        cases[a] &&
        cases[a] !== "=" &&
        cases[a] === cases[b] &&
        cases[b] === cases[c]
      )
        return cases[a];
    return cases.every(Boolean) ? "=" : "";
  };
  let premier = "O",
    tour,
    grilles,
    gagnees,
    cible;
  function afficher() {
    zone.replaceChildren();
    const fin = victoire(gagnees);
    info.textContent = fin
      ? fin === "="
        ? "Match nul"
        : fin + " remporte la partie"
      : tour +
        " joue sur " +
        (cible < 0 ? "une grille libre" : "la grille " + (cible + 1));
    grilles.forEach((cases, g) => {
      const plateau = document.createElement("div");
      plateau.style.cssText =
        "display:grid;aspect-ratio:1;grid-template-columns:repeat(3,1fr);place-items:center;gap:1px;background:#132533;color:white";
      zone.append(plateau);
      if (gagnees[g]) {
        plateau.style.gridTemplateColumns = "1fr";
        plateau.textContent = gagnees[g];
        return;
      }
      cases.forEach((valeur, i) => {
        const b = document.createElement("button");
        plateau.append(b);
        b.disabled = !!(fin || valeur || (cible >= 0 && cible !== g));
        b.textContent = valeur;
        b.setAttribute(
          "aria-label",
          "Grille " + (g + 1) + ", case " + (i + 1) + " " + (valeur || "vide"),
        );
        b.style.cssText =
          "margin:0;padding:0;min-width:0;min-height:0;width:100%;height:100%;border:0;border-radius:2px;color:white;background:" +
          (b.disabled ? "#284050" : "#387659");
        b.onclick = () => {
          cases[i] = tour;
          gagnees[g] = victoire(cases);
          cible = gagnees[i] ? -1 : i;
          tour = tour === "X" ? "O" : "X";
          afficher();
          zone.querySelector("button:enabled")?.focus();
        };
      });
    });
  }
  rejouer.onclick = () => {
    tour = premier = premier === "O" ? "X" : "O";
    grilles = Array.from({ length: 9 }, () => Array(9).fill(""));
    gagnees = Array(9).fill("");
    cible = -1;
    afficher();
  };
  rejouer.click();
});
