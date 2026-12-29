const objectifsJeux = {
  "billard": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Billard américain", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "restaurant": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Restaurant", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "evasion": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Évasion", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "robots": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Bataille de robots", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "parkour": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Parkour 3D", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "regate": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Course de bateaux", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "basket": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Basket-ball", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "badminton": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Badminton", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "flechettes": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Fléchettes", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "air-hockey": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Air hockey", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "bowling": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Bowling 3D", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "flotte": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Bataille navale", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "dames": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Dames", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "mini-golf": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Mini-golf 3D", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "croquis": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Dessine et devine", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "cache-cache": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Cache-cache 3D", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "blindes": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Bataille de chars", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "mini-foot": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Football miniature", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},
  "obstacles": {"metric": "Record de victoires", "debut": 1, "step": 5, "gold": 10, "defis": ["Finir une partie de Course à obstacles", "Gagner deux fois de suite", "Finir dix manches", "Gagner cinq fois de suite"]},

  2048: {
    debut: 16,
    defis: [
      "Marquer 50 points",
      "Jouer cinq coups",
      "Réunir deux tuiles de 32 ou plus",
      "Marquer 5 000 points",
    ],
    metric: "Tuile maximale",
    step: 128,
    gold: 512,
  },
  agario: {
    debut: 50,
    defis: [
      "Diviser sa cellule",
      "Faire grossir une cellule à 75",
      "Contrôler quatre cellules",
      "Former une cellule de masse 350",
    ],
    metric: "Masse",
    step: 100,
    gold: 500,
  },
  "block-blast": {
    debut: 50,
    defis: [
      "Occuper 12 cases",
      "Effacer une ligne ou une colonne",
      "Enchaîner deux effacements",
      "Enchaîner trois effacements",
    ],
    metric: "Points",
    step: 200,
    gold: 1000,
  },
  "candy-crush": {
    debut: 40,
    defis: [
      "Réussir quatre échanges",
      "Déclencher une deuxième cascade",
      "Atteindre le niveau 2",
      "Réussir une cascade triple",
    ],
    metric: "Points",
    step: 200,
    gold: 1000,
  },
  "casse-brique": {
    debut: 50,
    defis: [
      "Jouer avec plusieurs balles",
      "Marquer 100 points avec trois vies ou plus",
      "Atteindre le niveau 2",
      "Atteindre le niveau 4",
    ],
    metric: "Points",
    step: 250,
    gold: 1250,
  },
  "clash-royal": {
    debut: 20,
    defis: [
      "Finir un combat",
      "Gagner une bataille",
      "Monter au niveau 2",
      "Remporter dix combats",
    ],
    metric: "Trophées",
    step: 100,
    gold: 500,
  },
  clickers: {
    debut: 25,
    defis: [
      "Acheter une amélioration",
      "Acheter deux types d’améliorations",
      "Posséder cinq exemplaires du même achat",
      "Développer quatre types d’améliorations",
    ],
    metric: "Gemmes",
    step: 250,
    gold: 1250,
  },
  diepio: {
    debut: 100,
    defis: [
      "Passer au niveau 2",
      "Réussir une élimination",
      "Atteindre le niveau 5",
      "Réussir cinq éliminations en une partie",
    ],
    metric: "Points",
    step: 500,
    gold: 2500,
  },
  dino: {
    debut: 50,
    defis: [
      "Faire un double saut",
      "Atteindre le troisième obstacle",
      "Atteindre la vitesse 7",
      "Tenir jusqu’à la vitesse 9",
    ],
    metric: "Distance",
    step: 150,
    gold: 750,
  },
  doodle: {
    debut: 60,
    defis: [
      "Rebondir cinq fois",
      "Ramasser une étoile",
      "Utiliser un propulseur",
      "Éliminer trois ennemis dans une ascension",
    ],
    metric: "Altitude",
    step: 250,
    gold: 1250,
  },
  echecs: {
    debut: 1,
    defis: [
      "Jouer trois tours complets",
      "Atteindre une position d’échec",
      "Tenir quinze tours complets",
      "Finir une partie par un mat",
    ],
    metric: "Captures",
    step: 3,
    gold: 10,
  },
  fish: {
    debut: 10,
    defis: [
      "Ajouter un poisson à l’album",
      "Accomplir une mission",
      "Posséder deux cannes",
      "Réunir six espèces dans l’album",
    ],
    metric: "Expérience",
    step: 60,
    gold: 300,
  },
  "flappy-birth": {
    debut: 1,
    defis: [
      "Passer deux tuyaux de nuit",
      "Passer deux tuyaux dans la lagune",
      "Passer cinq tuyaux au crépuscule",
      "Passer huit tuyaux en expert",
    ],
    metric: "Tuyaux franchis",
    step: 5,
    gold: 25,
  },
  "geometry-dash": {
    debut: 25,
    defis: [
      "Atteindre la moitié d’un niveau",
      "Atteindre 25 % avec le cristal",
      "Atteindre 50 % avec l’orbe",
      "Terminer un niveau à partir du troisième",
    ],
    metric: "Progression",
    step: 100,
    gold: 500,
  },
  "gere-ton-village": {
    debut: 10,
    defis: [
      "Cultiver trois parcelles à la fois",
      "Récolter cinq produits",
      "Agrandir son terrain",
      "Récolter 60 produits",
    ],
    metric: "Expérience",
    step: 40,
    gold: 200,
  },
  invasion: {
    debut: 50,
    defis: [
      "Marquer 100 points avec trois vies ou plus",
      "Passer la première vague",
      "Atteindre la troisième vague",
      "Atteindre la dernière vague",
    ],
    metric: "Points",
    step: 250,
    gold: 1250,
  },
  "jeu-de-voiture": {
    debut: 1,
    defis: [
      "Améliorer un kart",
      "Finir un contre-la-montre",
      "Améliorer les quatre caractéristiques d’un kart",
      "Signer un chrono sur trois circuits",
    ],
    metric: "Circuits remportés",
    step: 2,
    gold: 3,
  },
  memory: {
    debut: 1,
    defis: [
      "Jouer trois coups",
      "Trouver quatre paires sur huit",
      "Finir la grille de six paires",
      "Finir huit paires en 18 coups maximum",
    ],
    metric: "Paires trouvées",
    step: 3,
    gold: 12,
  },
  morpion: {
    debut: 1,
    defis: [
      "Faire gagner les croix",
      "Faire gagner les ronds",
      "Obtenir une égalité",
      "Obtenir trois victoires de chaque côté",
    ],
    metric: "Parties terminées",
    step: 3,
    gold: 15,
  },
  pendu: {
    debut: 1,
    defis: [
      "Trouver trois lettres différentes",
      "Trouver un mot de cinq lettres ou plus",
      "Trouver un mot avec deux erreurs maximum",
      "Trouver un mot sans erreur",
    ],
    metric: "Mots trouvés",
    step: 3,
    gold: 15,
  },
  "ping-pong": {
    debut: 1,
    defis: [
      "Renvoyer la balle",
      "Prendre la tête avec au moins deux points",
      "Prolonger un échange jusqu’à la vitesse 5,5",
      "Gagner en concédant deux points maximum",
    ],
    metric: "Points marqués",
    step: 3,
    gold: 7,
  },
  "puissance-4": {
    debut: 1,
    defis: [
      "Faire gagner le premier joueur",
      "Faire gagner le deuxième joueur",
      "Jouer 18 coups sur une grille",
      "Gagner quatre fois avec le premier joueur",
    ],
    metric: "Parties terminées",
    step: 3,
    gold: 15,
  },
  puzzle: {
    debut: 1,
    defis: [
      "Déplacer cinq pièces",
      "Jouer dix coups sur une grille",
      "Résoudre un puzzle en cinq minutes",
      "Résoudre un puzzle en deux minutes",
    ],
    metric: "Puzzles terminés",
    step: 2,
    gold: 5,
  },
  slitherio: {
    debut: 20,
    defis: [
      "Accélérer avec 15 segments",
      "Sprinter avec 20 segments",
      "Accélérer avec 50 segments",
      "Sprinter avec 100 segments",
    ],
    metric: "Longueur",
    step: 30,
    gold: 150,
  },
  snake: {
    debut: 10,
    defis: [
      "Manger deux fruits en mode classique",
      "Manger un fruit en mode rapide",
      "Manger deux fruits en mode Insane",
      "Atteindre 100 points",
    ],
    metric: "Points",
    step: 50,
    gold: 80,
  },
  sudoku: {
    debut: 25,
    defis: [
      "Placer un chiffre correct",
      "Compléter une ligne correctement",
      "Finir une grille avec deux vies ou plus",
      "Finir une grille avec trois vies",
    ],
    metric: "Progression",
    step: 100,
    gold: 500,
  },
  "survit-au-zombit": {
    debut: 2,
    defis: [
      "Éliminer un zombie",
      "Éliminer dix zombies dans une partie",
      "Posséder deux armes",
      "Éliminer cent zombies dans une partie",
    ],
    metric: "Vague",
    step: 5,
    gold: 25,
  },
  taupe: {
    debut: 3,
    defis: [
      "Enchaîner deux touches",
      "Enchaîner quatre touches",
      "Marquer 12 points en sprint",
      "Enchaîner dix touches",
    ],
    metric: "Points",
    step: 10,
    gold: 50,
  },
  tetris: {
    debut: 1,
    defis: [
      "Mettre une pièce en réserve",
      "Marquer 300 points",
      "Marquer 1 500 points",
      "Marquer 6 000 points",
    ],
    metric: "Lignes effacées",
    step: 10,
    gold: 50,
  },
  "tower-defence": {
    debut: 2,
    defis: [
      "Installer deux tours",
      "Améliorer une tour",
      "Combiner trois types de tours",
      "Monter deux tours au niveau maximal",
    ],
    metric: "Vague",
    step: 5,
    gold: 25,
  },
  "traineau-du-pere-noel": {
    debut: 100,
    defis: [
      "Ramasser un cadeau",
      "Effectuer dix sauts",
      "Utiliser deux congélations",
      "Ramasser cinquante cadeaux",
    ],
    metric: "Distance",
    step: 400,
    gold: 2000,
  },
};

const nomsDefis = ["Initiation", "Exploration", "Technique", "Expertise"];
const nomsTrophees = [
  "Découverte",
  "Premiers pas",
  ...nomsDefis,
  "Premier défi",
  "Endurance",
  "Maîtrise",
  "Passionné",
  ...Array.from({ length: 5 }, (_, i) =>
    Array.from({ length: 10 }, (_, j) => "p" + i + "-" + j),
  ).flat(),
];

function migrerTrophees(id, p) {
  if (
    !(p.edition >= 2) &&
    ((id === "snake" && p.best >= 5) || (id === "puzzle" && p.best >= 1))
  )
    p.ach.push("Premier défi");
  if (!(p.edition >= 2) && id === "snake" && p.best >= 25)
    p.ach.push("Maîtrise");
  const ancien =
    !(p.edition >= 2) &&
    p.seconds >= 600 &&
    p.best >= (id === "snake" ? 25 : objectifsJeux[id].gold);
  p.heritage = p.heritage === true || ancien;
  if (
    p.edition === 2 &&
    (p.ach.includes("Passionné") || tropheesBase(id, p).every((t) => t[3]))
  )
    p.heritage = true;
  p.edition = 3;
  p.paliers = paliersJeux[id].map((_, i) =>
    Math.min(1e9, Math.max(0, Number(p.paliers?.[i]) || 0)),
  );
  p.dates = datesValides(p.dates);
  p.ach = [...new Set(p.ach.filter((n) => nomsTrophees.includes(n)))];
  return p;
}

function tropheesBase(id, p, actions = []) {
  const { step, metric, gold, debut, defis } = objectifsJeux[id];
  const { best = 0, seconds = 0, ach = [], heritage = false } = p || {};
  const record = (metal, nom, seuil) => [
    metal,
    nom,
    metric + " ≥ " + seuil,
    best >= seuil || ach.includes(nom),
  ];
  const defi = (metal, i) => [
    metal,
    nomsDefis[i],
    defis[i],
    Boolean(actions[i]) || ach.includes(nomsDefis[i]),
  ];
  const liste = [
    ["Bronze", "Découverte", "1 min dans le jeu", seconds >= 60],
    record("Bronze", "Premiers pas", debut),
    defi("Bronze", 0),
    defi("Bronze", 1),
    record("Argent", "Premier défi", step),
    defi("Argent", 2),
    ["Argent", "Endurance", "10 min dans le jeu", seconds >= 600],
    record("Or", "Maîtrise", gold),
    defi("Or", 3),
  ];
  return liste;
}
function datesValides(dates) {
  return Object.fromEntries(
    Object.entries(dates || {}).filter(
      ([k, d]) =>
        nomsTrophees.includes(k) &&
        Number.isSafeInteger(d) &&
        d > 0 &&
        d <= Date.now(),
    ),
  );
}
function reunirDefis(a, b) {
  a.paliers = a.paliers.map((n, i) => Math.max(n, b.paliers[i] || 0));
  for (const [k, d] of Object.entries(b.dates))
    a.dates[k] = Math.min(a.dates[k] || d, d);
}
function tropheesJeu(id, p, actions = []) {
  const liste = tropheesBase(id, p, actions);
  const heritage = p?.heritage;
  paliersJeux[id].forEach(([titre, seuils], i) => {
    const atteint = p?.paliers?.[i] || 0;
    seuils.forEach((v, j) => {
      const metal =
        j === seuils.length - 1
          ? "Or"
          : j >= seuils.length / 2
            ? "Argent"
            : "Bronze";
      liste.push([
        metal,
        "p" + i + "-" + j,
        titre + " ≥ " + v,
        atteint >= v,
        atteint,
        v,
      ]);
    });
  });
  if ((typeof modeLibre !== "undefined" && modeLibre) ||
      (typeof stockageJeux !== "undefined" && stockageJeux.libre)) {
    for (const t of liste) t[3] = true;
  }
  const complet = liste.every((t) => t[3]);
  liste.push([
    "Platine",
    "Passionné",
    heritage && !complet
      ? "Platine conservé de la version précédente"
      : "Obtenir les " + liste.length + " autres trophées",
    complet || heritage,
  ]);
  return liste;
}
