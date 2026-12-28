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
  const prefix = actif ? "arcade." + actif + "." : "";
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
    actif,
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
