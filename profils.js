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
    echecs: ["math.v71.chess"],
    2048: ["2048best", "math.v7.2048"],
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
    "geometry-dash":["jeux.geometry.records"], morpion:["bilan.serie.morpion"]
  };
  function accepte(id,k) {
    return [...(backupKeys[id]||[]), ...(autres[id]||[]), "math.v71.progress."+id,
      "jeux.skin."+id, "confort."+id, "bilan."+id].includes(k)
      || (id==="clash-royal" && /^(ra_|jeux\.deck\.)/.test(k))
      || (id==="jeu-de-voiture" && k.startsWith("fantome."));
  }
  const essais = new Map();
  let test = false;
  const cles = () =>
    Object.keys(localStorage)
      .filter((k) => k.startsWith(prefix))
      .map((k) => k.slice(prefix.length))
      .filter((k) =>
        /^(math\.|jeux[._]|suivi\.|vitrine$|profilPublic$|bilan\.|reprise\.|confort\.|2048best|blockBlastVioletBest|briques|clickersave|overdriveProfile|dinobest|Doodle Jump-v1|peche1|flappybest|ferme1|invbest|kart3d-v2|puzzlephotos|snakeDeluxeHighscore|snakeHighscore|zombie1|taupebest|forteresse_violet|noel3d|ra_|agarCustomBotNames|candyScores|fantome\.)/.test(
          k,
        ),
      );
  return {
    actif, uid, accepte,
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
    instantane() {
      return Object.fromEntries(cles().map((k) => [k, this.getItem(k)]));
    },
    archiver() {
      const key = prefix + "arcade.revisions";
      const precedents = JSON.parse(localStorage.getItem(key) || "[]");
      const data = this.instantane();
      if (
        Object.keys(data).length &&
        JSON.stringify(data) !== JSON.stringify(precedents[0]?.data)
      )
        localStorage.setItem(
          key,
          JSON.stringify(
            [{ date: Date.now(), data }, ...precedents].slice(0, 3),
          ),
        );
    },
    archives() {
      return JSON.parse(
        localStorage.getItem(prefix + "arcade.revisions") || "[]",
      );
    },
    effacer() {
      cles().forEach((k) => this.removeItem(k));
      localStorage.removeItem(prefix + "arcade.revisions");
    },
  };
})();
