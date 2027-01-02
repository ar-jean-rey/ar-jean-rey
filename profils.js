// Le profil conserve les résultats, jamais la position de ces manches.
const nouvellesManches = new Set([
  "bowling","air-hockey","flechettes","badminton","basket","regate","parkour","robots","evasion","restaurant","billard","mini-foot","mini-golf","agario","snake","slitherio","clash-royal",
  "2048","flappy-birth","morpion","ping-pong","memory","casse-brique","invasion",
  "taupe","pendu","dino","puissance-4","traineau-du-pere-noel","jeu-de-voiture",
  "doodle","flotte","croquis"
]);
const stockageJeux = (() => {
  let actif = "",
    profils = [];
  try {
    profils = JSON.parse(localStorage.getItem("arcade.profils") || "[]");
    actif =
      window.frameElement?.dataset.profil ??
      sessionStorage.getItem("arcade.actif") ??
      localStorage.getItem("arcade.actif") ??
      "";
    if (!Array.isArray(profils)) profils = [];
    if (!profils.some((p) => p.id === actif)) actif = "";
  } catch {
    console.warn(
      "Profils locaux indisponibles, ouverture du profil principal.",
    );
  }
  let uid = "";
  try {
    uid = JSON.parse(localStorage.getItem("sb-woxljspqzqtzzkkypxdd-auth-token"))?.user?.id || "";
  } catch {}
  if (uid) actif = "";
  const prefix = uid ? "arcade.compte."+uid+"." : actif ? "arcade." + actif + "." : "";
  const backupKeys = {
    "billard": ["jeux.club.billard"],
    "restaurant": ["jeux.club.restaurant"],
    "evasion": ["jeux.club.evasion"],
    "robots": ["jeux.club.robots"],
    "parkour": ["jeux.club.parkour"],
    "regate": ["jeux.club.regate"],
    "basket": ["jeux.club.basket"],
    "badminton": ["jeux.club.badminton"],
    "flechettes": ["jeux.club.flechettes"],
    "air-hockey": ["jeux.club.air-hockey"],
    "bowling": ["jeux.club.bowling"],
    "flotte": ["jeux.club.flotte"],
    "dames": ["jeux.club.dames"],
    "mini-golf": ["jeux.club.mini-golf"],
    "croquis": ["jeux.club.croquis"],
    "cache-cache": ["jeux.club.cache-cache"],
    "blindes": ["jeux.club.blindes"],
    "mini-foot": ["jeux.club.mini-foot"],
    "obstacles": ["jeux.club.obstacles"],

    veille: ["jeux.aventure.veille"],
    geode: ["jeux.aventure.geode"],
    brise: ["jeux.aventure.brise"],
    echecs: ["math.v71.chess"],
    2048: ["2048best"],
    "block-blast": ["blockBlastVioletBest"],
    "casse-brique": ["briques"],
    clickers: ["clickersave"],
    diepio: ["overdriveProfile"],
    dino: ["dinobest"],
    doodle: ["Doodle Jump-v1"],
    fish: ["peche1"],
    "flappy-birth": ["flappybest"],
    "gere-ton-village": ["ferme1"],
    invasion: ["invbest"],
    "jeu-de-voiture": ["kart3d-v2"],
    puzzle: ["puzzlephotos"],
    snake: ["snakeDeluxeHighscore", "snakeHighscore"],
    "survit-au-zombit": ["zombie1"],
    taupe: ["taupebest"],
    "tower-defence": ["forteresse_violet"],
    "traineau-du-pere-noel": ["noel3d", "noel3d-v2"],
    tetris: ["math.v71.tetris.best"],
    memory: ["math.v7.memory.6", "math.v7.memory.8", "math.v7.memory.12"],
  };
  const autres = {
    agario:["agarCustomBotNames"], "candy-crush":["candyScores"], "casse-brique":["jeux.briquesPlan"],
    "geometry-dash":["jeux.geometry.records"], morpion:["bilan.serie.morpion","math.morpion.partie"]
  };
  function accepte(id,k) {
    return [...(backupKeys[id]||[]), ...(autres[id]||[]), "math.v71.progress."+id,
      "jeux.skin."+id, "confort."+id, "bilan."+id].includes(k)
      || (id==="clash-royal" && /^(ra_|jeux\.deck\.)/.test(k))
      || (id==="jeu-de-voiture" && k.startsWith("fantome."));
  }
  const essais = new Map();
  const libre = window.frameElement?.dataset.libre === "1";
  let test = libre;
  const cles = () =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length))
      .filter((k) =>
        /^(math\.|jeux[._]|couleursProfil$|suivi\.|vitrine$|profilPublic$|bilan\.|reprise\.|confort\.|2048best|blockBlastVioletBest|briques|clickersave|overdriveProfile|dinobest|Doodle Jump-v1|peche1|flappybest|ferme1|invbest|kart3d-v2|puzzlephotos|snakeDeluxeHighscore|snakeHighscore|zombie1|taupebest|forteresse_violet|noel3d|ra_|agarCustomBotNames|candyScores|fantome\.)/.test(
          k,
        ),
      );
  return {
    actif, uid, accepte, libre,
    get pseudo() {
      try {
        const nom = JSON.parse(this.getItem("profilPublic"))?.pseudo;
        if (typeof nom === "string" && nom.trim()) return nom.trim();
      } catch {}
      return profils.find(p => p.id === actif)?.nom || "";
    },
    donnees(id) {
      return Object.fromEntries(cles().filter(k=>accepte(id,k)).map(k=>[k,this.getItem(k)]));
    },
    profils,
    cles,
    isoler() {
      test = true;
    },
    get isole() {
      return test;
    },
    getItem(k) {
      return test && essais.has(k)
        ? essais.get(k)
        : localStorage.getItem(prefix + k);
    },
    setItem(k, v) {
      if (test) essais.set(k, String(v));
      else localStorage.setItem(prefix + k, v);
    },
    removeItem(k) {
      if (test) essais.set(k, null);
      else localStorage.removeItem(prefix + k);
    },
    choisir(id) {
      localStorage.setItem("arcade.actif", id);
      sessionStorage.setItem("arcade.actif", id);
      location.reload();
    },
  };
})();

// Un lien direct vers un jeu revient au choix du profil lors de la première visite.
if (typeof document !== "undefined" && window.top === window) {
  const match = location.pathname.match(/\/jeux\/([a-z0-9-]+)\/(?:index\.html)?$/);
  if (match) {
    let photo;
    try { photo=JSON.parse(stockageJeux.getItem("profilPublic"))?.photo; } catch {}
    if (!stockageJeux.uid || !stockageJeux.pseudo || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(photo || "")) {
      document.documentElement.hidden = true;
      location.replace(new URL("../../?jeu=" + match[1], location.href));
    }
  }
}

// Les clés restent stables pour les anciens achats et les cadeaux.
const nomsCouleurs = Object.freeze({
  original:"Original", math:"Violet", ocean:"Turquoise", forest:"Vert",
  sunset:"Jaune", mono:"Gris", aurore:"Vert clair", corail:"Rouge clair", cobalt:"Bleu"
});
