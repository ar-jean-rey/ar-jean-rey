const objectifsJeux = {
  2048: {
    metric: "Tuile maximale",
    step: 128,
    gold: 512,
  },
  agario: {
    metric: "Masse",
    step: 100,
    gold: 500,
  },
  "block-blast": {
    metric: "Points",
    step: 200,
    gold: 1000,
  },
  "candy-crush": {
    metric: "Points",
    step: 200,
    gold: 1000,
  },
  "casse-brique": {
    metric: "Points",
    step: 250,
    gold: 1250,
  },
  "clash-royal": {
    metric: "Trophées",
    step: 100,
    gold: 500,
  },
  clickers: {
    metric: "Gemmes",
    step: 250,
    gold: 1250,
  },
  diepio: {
    metric: "Points",
    step: 500,
    gold: 2500,
  },
  dino: {
    metric: "Distance",
    step: 150,
    gold: 750,
  },
  doodle: {
    metric: "Altitude",
    step: 250,
    gold: 1250,
  },
  echecs: {
    metric: "Captures",
    step: 3,
    gold: 10,
  },
  fish: {
    metric: "Expérience",
    step: 60,
    gold: 300,
  },
  "flappy-birth": {
    metric: "Tuyaux franchis",
    step: 5,
    gold: 25,
  },
  "geometry-dash": {
    metric: "Progression",
    step: 100,
    gold: 500,
  },
  "gere-ton-village": {
    metric: "Expérience",
    step: 40,
    gold: 200,
  },
  invasion: {
    metric: "Points",
    step: 250,
    gold: 1250,
  },
  "jeu-de-voiture": {
    metric: "Circuits remportés",
    step: 2,
    gold: 3,
  },
  memory: {
    metric: "Paires trouvées",
    step: 3,
    gold: 12,
  },
  morpion: {
    metric: "Parties terminées",
    step: 3,
    gold: 15,
  },
  pendu: {
    metric: "Mots trouvés",
    step: 3,
    gold: 15,
  },
  "ping-pong": {
    metric: "Points marqués",
    step: 3,
    gold: 7,
  },
  "puissance-4": {
    metric: "Parties terminées",
    step: 3,
    gold: 15,
  },
  puzzle: {
    metric: "Puzzles terminés",
    step: 0,
    gold: 5,
  },
  slitherio: {
    metric: "Longueur",
    step: 30,
    gold: 150,
  },
  snake: {
    metric: "Points",
    step: 5,
    gold: 25,
  },
  sudoku: {
    metric: "Progression",
    step: 100,
    gold: 500,
  },
  "survit-au-zombit": {
    metric: "Vague",
    step: 5,
    gold: 25,
  },
  taupe: {
    metric: "Points",
    step: 10,
    gold: 50,
  },
  tetris: {
    metric: "Lignes effacées",
    step: 10,
    gold: 50,
  },
  "tower-defence": {
    metric: "Vague",
    step: 5,
    gold: 25,
  },
  "traineau-du-pere-noel": {
    metric: "Distance",
    step: 400,
    gold: 2000,
  },
};

function tropheesJeu(id, progression) {
  const { step, metric, gold } = objectifsJeux[id];
  const { seconds, best } = progression || { seconds: 0, best: 0 };
  const bronze = seconds >= 60;
  const argent = best >= (step || 1);
  const or = best >= gold;
  return [
    ["Bronze", "Découverte", "1 min dans le jeu", bronze],
    ["Argent", "Premier défi", metric + " ≥ " + (step || 1), argent],
    ["Or", "Maîtrise", metric + " ≥ " + gold, or],
    [
      "Platine",
      "Passionné",
      "Les trois trophées et 10 min dans le jeu",
      bronze && argent && or && seconds >= 600,
    ],
  ];
}
