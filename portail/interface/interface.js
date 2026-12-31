const dessins = {
  subway:
    "M6 20l-2 2m14-2 2 2M5 5Q5 2 12 2t7 3v12q0 2-2 2H7q-2 0-2-2zM5 11h14M9 15h.1m6 0h.1",
  agar: "M15 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0M19 3a2 2 0 1 1 0 4 2 2 0 1 1 0-4M18 18h.1",
  snake: "M3 19h13a4 4 0 0 0 0-8H8a3 3 0 0 1 0-6h6M14 3h4l3 2-3 2h-4z",
  slither: "M3 17q4 8 8 0t-3-7 0 4 7-6 6 0M19 7h.1",
  candy:
    "M7 7Q12 2 17 7t0 10-10 0 0-10M6 6 2 7l1-5 5 1-2 3m12 12 4-1-1 5-5-1zM9 15l6-6",
  block: "M3 3h8v8H3zM13 13h8v8h-8zM3 13h8v8H3z",
  Geometry: "M3 3h18v18H3zM8 9h1m6 0h1M8 16v-2h8v2",
  sudoku: "M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18M6 6h.1M18 18h.1",
  echecs:
    "M6 21h13M7 18c0-4 5-5 5-9L5 13l-2-3 6-7 4 1 3-2c5 7 0 11 2 16zM9 7h.1",
  clash: "M12 2 3 6v5q1 7 9 11 8-4 9-11V6zM7 9l2 5h6l2-5-3 2-2-4-2 4z",
  2048: "M3 3h18v18H3zM7 10q0-4 4-2t-4 8h6M16 5v5m-2-2h5",
  flappy: "M3 10q5-9 13-4l3 5 3 2-4 2q-7 8-14 1M9 11H2q0 6 7 5zM15 9h.1",
  puzzle: "M3 3h7a3 3 0 1 0 4 0h7v7a3 3 0 1 0 0 4v7H3v-7a3 3 0 1 0 0-4z",
  tetris: "M2 5h20v7h-7v7H9v-7H2zM9 5v7h6V5",
  morpion:
    "M3 3l7 7m0-7-7 7m11 4 7 7m0-7-7 7M7 14a3 3 0 1 0 0 6 3 3 0 1 0 0-6M17 4a3 3 0 1 0 0 6 3 3 0 1 0 0-6",
  ping: "M4 20l5-6M8 15C0 7 14-2 20 5s-4 17-12 10M6 10l8 8M18 21h.1",
  memory: "M8 3h12v15H8zM4 7v14h12M14 7l3 3-3 4-3-4z",
  casse: "M3 4h8v4H3zM13 4h8v4h-8zM5 20h14M13 16l4-4M8 13h.1",
  invasion:
    "M4 16v-6l4-4h8l4 4v6H4M8 6 5 3m11 3 3-3M8 11h.1M16 11h.1M2 13v5m20-5v5M9 16l-3 4m9-4 3 4",
  taupe: "M2 19h20M6 19V9a6 6 0 0 1 12 0v10M9 10h.1m6 0h.1M10 14h4l-2 2z",
  pendu: "M3 21h8M6 21V3h12v4M6 9l6-6M18 7a3 3 0 1 0 0 6 3 3 0 1 0 0-6M18 13v6",
  clicker: "M3 3l7 18 2-8 8-3zM14 14l6 6",
  dino: "M3 9v6l5 4v2m0-2h6v2m0-2 2-6h3m-3 0v-3h5V3H11v8l-5 2zM16 6h.1",
  puissance:
    "M3 4h18v15H3zM6 8h.1m6 0h.1m6 0h.1M6 14h.1m6 0h.1m6 0h.1M6 19v2m12-2v2",
  course: "M3 19h14q4 0 4-4M3 7l3 7h10q4 0 4-4M9 14v5m6-5v5",
  karting: "M3 12l4-7h10l4 7v6H3zM4 11h16M7 15h1m8 0h1M5 18v2m14-2v2",
  survie: "M6 15a8 8 0 1 1 12 0v5H6zM9 10h.1M15 10h.1M10 20v-3m4 3v-3",
  tower: "M5 3v6l3 3-2 9h12l-2-9 3-3V3h-3v3h-3V3h-2v3H8V3zM8 12h8m-4 4v4",
  fish: "M2 12q8-11 15-2l5-4v12l-5-4Q10 23 2 12M8 11h.1M14 8q-4 4 0 8",
  chp: "M2 11l10-8 10 8M5 10v11h14V10M10 21v-7h4v7",
  diep: "M17 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 10h6v4h-6M10 10v4m-2-2h4",
  doodle: "M3 20h8M15 15h6M5 10V6q4-6 8 0v4zM7 10v3m4-3v3m2-6h4",
};
const couleurs = [
  "#72d5fd",
  "#ffb76b",
  "#6fe4b4",
  "#d4a0ff",
  "#ff8d9f",
  "#99abff",
];
function iconeJeu(game) {
  const reference = GAMES.find((entry) => entry.url === game.url);
  const key = reference?.cls || game.cls;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.style.setProperty(
    "--ink",
    couleurs[Math.max(GAMES.indexOf(reference), 0) % couleurs.length],
  );
  path.setAttribute("d", dessins[key] || dessins.block);
  svg.append(path);
  return svg;
}
const tris = {
  default: "Par défaut",
  az: "A – Z",
  defis:"Difficulté",
  duree:"Durée estimée",
  live:"En ce moment",
  popular: "Les plus joués",
  new: "Nouveautés",
};
let tri = "default";
function fermerChoix() {
  for (const id of ["category", "sort"]) {
    $(id).setAttribute("aria-expanded", "false");
    $(id + "Panel").hidden = true;
  }
}
function remplirChoix(id, labels, valeur, choisir) {
  const ouvrir = $(id),
    zone = $(id + "Panel");
  ouvrir.textContent =
    (id === "category" ? "Filtrer" : "Trier") +
    (valeur === "Tous" || valeur === "default"
      ? ""
      : " : " + labels.get(valeur));
  ouvrir.onclick = () => {
    const afficher = zone.hidden;
    fermerChoix();
    if (afficher) {
      zone.hidden = false;
      ouvrir.setAttribute("aria-expanded", "true");
    }
  };
  zone.replaceChildren(
    ...Array.from(labels, ([key, label]) => {
      const item = button(label, () => {
        choisir(key);
        fermerChoix();
        render();
        ouvrir.focus();
      });
      item.setAttribute("aria-pressed", String(key === valeur));
      return item;
    }),
  );
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    const actif = document.querySelector(".search [aria-expanded=true]");
    if (actif) {
      fermerChoix();
      actif.focus();
    }
  }
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".recherche")) fermerChoix();
});
