const saisonJeu = window.frameElement?.dataset.season || automaticSeason();
const universJeux = {
  winter: {
    skin: "Cristal de givre",
    lieu: "Glacier bleu",
    sol: "#bedcea",
    arbre: "#266581",
    ciel: "#719fc9",
    dessin: "M12 1 21 9 12 23 3 9Z M3 9H21 M12 1 8 9 12 23 16 9Z",
  },
  spring: {
    skin: "Cerisier",
    lieu: "Collines en fleurs",
    sol: "#83c888",
    arbre: "#f395ad",
    ciel: "#93d6d3",
    dessin:
      "M12 8C4 -4 0 11 8 12C-4 20 11 24 12 16C20 28 24 13 16 12C28 4 13 0 12 8Z M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0",
  },
  summer: {
    skin: "Écume",
    lieu: "Baie turquoise",
    sol: "#debb70",
    arbre: "#219880",
    ciel: "#48b6df",
    dessin: "M2 9Q7 1 12 8T22 7M2 15Q7 7 12 14T22 13M2 21Q7 13 12 20T22 19",
  },
  autumn: {
    skin: "Cuivre",
    lieu: "Forêt rousse",
    sol: "#af7647",
    arbre: "#ea682b",
    ciel: "#df9a67",
    dessin: "M5 18Q0 6 21 2Q20 24 5 18ZM2 22 16 8M9 15V9M12 12H17",
  },
  christmas: {
    skin: "Sapin givré",
    lieu: "Col des sapins",
    sol: "#e3f4ff",
    arbre: "#115452",
    ciel: "#739ab9",
    dessin: "M12 1 5 10H8L3 16H7L2 20H22L17 16H21L16 10H19Z M12 20V23",
  },
  halloween: {
    skin: "Aile de nuit",
    lieu: "Vallée des citrouilles",
    sol: "#573855",
    arbre: "#ff7518",
    ciel: "#382344",
    dessin:
      "M1 5Q6 10 9 9L10 6 12 9 14 6 15 9Q18 10 23 5L21 15Q16 13 12 20Q8 13 3 15Z",
  },
  newyear: {
    skin: "Minuit doré",
    lieu: "Quais de minuit",
    sol: "#263560",
    arbre: "#eabe55",
    ciel: "#151732",
    dessin: "M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM12 5V12L17 15",
  },
  valentine: {
    skin: "Grenat",
    lieu: "Jardin des roses",
    sol: "#a84c70",
    arbre: "#f699b4",
    ciel: "#9a527b",
    dessin: "M12 21C-8 9 6 -4 12 7C18 -4 32 9 12 21Z",
  },
  easter: {
    skin: "Lavande",
    lieu: "Vallon des œufs",
    sol: "#97c775",
    arbre: "#b691e8",
    ciel: "#b5a0e8",
    dessin: "M12 2C5 2 0 22 12 22C24 22 19 2 12 2ZM5 13L9 10 13 13 17 10 19 13",
  },
};
const ordreUnivers = Object.keys(universJeux);
const terrainJeu = universJeux[saisonJeu];
const saisonsDisponibles = terrainJeu ? [saisonJeu] : [];
function skinDisponible(liste, index) {
  const entree = liste[index];
  return Boolean(entree && (!entree.saison || entree.saison === saisonJeu));
}
const racineJeu = document.documentElement;
racineJeu.dataset.season = saisonJeu;
racineJeu.style.setProperty(
  "--icone-saison",
  JSON.stringify(SEASONS[saisonJeu].icon),
);
if (terrainJeu) {
  for (const prop of ["bg", "panel", "accent", "line"]) {
    racineJeu.style.setProperty("--fete-" + prop, SEASONS[saisonJeu][prop]);
  }
}
function motifJeu(cle) {
  const motif = universJeux[cle].dessin;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${motif}" fill="none" stroke="${SEASONS[cle].accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
}

function habillerJeu(cle) {
  const style = racineJeu.style;
  const theme = universJeux[cle] && SEASONS[cle];
  for (const prop of ["bg", "panel", "accent", "line"]) {
    if (theme) style.setProperty("--math-" + prop, theme[prop]);
    else style.removeProperty("--math-" + prop);
  }
  racineJeu.toggleAttribute("data-costume", Boolean(theme));
  if (theme) {
    style.setProperty("--motif", motifJeu(cle));
    style.setProperty("--math-hue", "0deg");
  } else {
    style.removeProperty("--motif");
    style.removeProperty("--math-hue");
  }
}

let illustrationSaison;
const paysageJeu = (() => {
  if (!terrainJeu) return () => {};
  const fond = document.createElement("canvas");
  fond.width = 800;
  fond.height = 480;
  const ctx = fond.getContext("2d");
  const theme = SEASONS[saisonJeu];
  const index = ordreUnivers.indexOf(saisonJeu);
  const ciel = ctx.createLinearGradient(0, 0, 0, 480);
  ciel.addColorStop(0, theme.bg);
  ciel.addColorStop(1, terrainJeu.ciel);
  ctx.fillStyle = ciel;
  ctx.fillRect(0, 0, 800, 480);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.2;
  const motif = new Path2D(terrainJeu.dessin);
  for (let i = 0; i < 13; i++) {
    ctx.save();
    ctx.translate(24 + i * 60, 25 + ((i * 73 + index * 19) % 160));
    ctx.stroke(motif);
    ctx.restore();
  }
  for (let plan = 0; plan < 3; plan++) {
    ctx.fillStyle = [terrainJeu.sol, terrainJeu.arbre, theme.bg][plan];
    ctx.beginPath();
    ctx.moveTo(0, 480);
    for (let x = 0; x <= 800; x += 8) {
      const relief = Math.sin(x / (28 + 7 * index) + plan * 4) * 55;
      const hauteur = 260 + plan * 66 + relief;
      ctx.lineTo(
        x,
        hauteur - (saisonJeu === "newyear" ? (Math.floor(x / 40) % 4) * 18 : 0),
      );
    }
    ctx.lineTo(800, 480);
    ctx.fill();
  }
  illustrationSaison = fond.toDataURL();
  racineJeu.style.setProperty("--paysage", 'url("' + illustrationSaison + '")');
  return (context, largeur, hauteur, opacite = 0.26) => {
    context.save();
    context.globalAlpha = opacite;
    context.drawImage(fond, 0, 0, largeur, hauteur);
    context.restore();
  };
})();
const symbolesSaison = {
  christmas: "🎄🎁⛄🧤🦌🔔🛷🍪⭐🧣🎅🕯",
  halloween: "🎃👻🦇🐈🕸🕷🧙🍬🌙💀🦉🧹",
  winter: "🧣🧤🧊🏂⛄🛷🌨🎿🐧🐻🦌🏔",
  spring: "🌷🌱🦋🐝🐞🌸🐌🌿🌻🐦🌼🐇",
  summer: "🐚🌴🍉🐬🦀🏄🌞🍦⛵🐠🌊🥥",
  autumn: "🍂🌰🦔🍄🍁🦊🐿🌾🍎🍐🦉🌲",
  newyear: "🎆🎉🎊🎈🎇🎶🎤📸🕛🎩🎺🎷",
  valentine: "💌🌹💗🎀🍫💍🧸💕🎁🍓💐💎",
  easter: "🐇🥚🐣🌷🍫🐑🌱🧺🥕🐥🌼🦋",
};
