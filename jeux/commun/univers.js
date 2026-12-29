const saisonJeu = window.frameElement?.dataset.season || saisonDuSite(decorLocal());
const universJeux = {
  nicolas: {
    skin:"Rouge",lieu:"Place des confiseries",sol:"#e8cba7",arbre:"#be4146",ciel:"#702f42",
    dessin:"M5 8H19V21H5ZM3 5H21V9H3ZM12 5V21M12 5Q2 4 7 1Q10 1 12 5Q14 1 17 1Q22 4 12 5Z"
  },
  carnival: {
    skin:"Violet",lieu:"Place du carnaval",sol:"#8c63ba",arbre:"#fbcc62",ciel:"#512f73",
    dessin:"M2 5Q12 10 22 5L20 15Q16 21 12 16Q8 21 4 15ZM5 10L10 12Q7 16 5 10ZM19 10L14 12Q17 16 19 10Z"
  },
  belgium: {
    skin:"Jaune",lieu:"Parc de Bruxelles",sol:"#77865c",arbre:"#f9c93a",ciel:"#668ab4",
    dessin:"M4 23V2L21 5V16L4 13M10 3V14M15 4V15"
  },
  april: {
    skin:"Turquoise",lieu:"Lagune des poissons",sol:"#63b8b2",arbre:"#f7b76b",ciel:"#17658b",
    dessin:"M2 12Q10 1 17 11L22 7V17L17 13Q10 23 2 12ZM7 11H8"
  },
  christmas: {
    skin: "Vert pâle",
    lieu: "Col des sapins",
    sol: "#e3f4ff",
    arbre: "#115452",
    ciel: "#739ab9",
    dessin: "M12 1 5 10H8L3 16H7L2 20H22L17 16H21L16 10H19Z M12 20V23",
  },
  halloween: {
    skin: "Orange",
    lieu: "Vallée des citrouilles",
    sol: "#573855",
    arbre: "#ff7518",
    ciel: "#382344",
    dessin:
      "M1 5Q6 10 9 9L10 6 12 9 14 6 15 9Q18 10 23 5L21 15Q16 13 12 20Q8 13 3 15Z",
  },
  newyear: {
    skin: "Jaune doré",
    lieu: "Quais de minuit",
    sol: "#263560",
    arbre: "#eabe55",
    ciel: "#151732",
    dessin: "M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM12 5V12L17 15",
  },
  valentine: {
    skin: "Rose",
    lieu: "Jardin des roses",
    sol: "#a84c70",
    arbre: "#f699b4",
    ciel: "#9a527b",
    dessin: "M12 21C-8 9 6 -4 12 7C18 -4 32 9 12 21Z",
  },
  easter: {
    skin: "Violet clair",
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
if(saisonJeu==="christmas")foretEnneigee(racineJeu);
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
  const ciel = ctx.createLinearGradient(0, 0, 0, 480);
  ciel.addColorStop(0, theme.bg);
  ciel.addColorStop(1, terrainJeu.ciel);
  ctx.fillStyle = ciel;
  ctx.fillRect(0, 0, 800, 480);
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 1.2;
  const index = ordreUnivers.indexOf(saisonJeu);
  const motif = new Path2D(terrainJeu.dessin);
  for (let i = 0; i < 13; i++) {
    ctx.save();
    ctx.translate(24 + i * 60, 25 + ((i * 73 + index * 19) % 160));
    ctx.stroke(motif);
    ctx.restore();
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 ? terrainJeu.arbre : theme.accent;
    ctx.beginPath();
    ctx.arc(
      17 + ((i * 193) % 767),
      231 + ((i * 117) % 222),
      6 + (i % 6) * 4,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  illustrationSaison = fond.toDataURL();
  return (context, largeur, hauteur, opacite = 0.26) => {
    context.save();
    context.globalAlpha = opacite;
    context.fillStyle = theme.bg;
    context.fillRect(0, 0, largeur, hauteur);
    context.restore();
  };
})();
const symbolesSaison = {
  christmas: "🎄🎁⛄🧤🦌🔔🛷🍪⭐🧣🎅🕯",
  halloween: "🎃👻🦇🐈🕸🕷🧙🍬🌙💀🦉🧹",
  nicolas: "🍬👞🍊🍫🎁🍭🍪🥕⭐🧤🔔🧸",
  carnival: "🎭🎊🥁🎺🎉🎈🎩🎤🎪🎷🎵💃",
  belgium: "🎆🎉🎈🎊🍟🍫🧇🚲👑🏰🌟🎺",
  april: "🐟🐠🐡🌊🐬🐙🐚🦀🐳🐋🦈🦑",
  newyear: "🎆🎉🎊🎈🎇🎶🎤📸🕛🎩🎺🎷",
  valentine: "💌🌹💗🎀🍫💍🧸💕🎁🍓💐💎",
  easter: "🐇🥚🐣🌷🍫🐑🌱🧺🥕🐥🌼🦋",
};
