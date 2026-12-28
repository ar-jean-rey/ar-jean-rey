(() => {
  "use strict";
  const URL = "https://woxljspqzqtzzkkypxdd.supabase.co",
    KEY = "sb_publishable_c50eC6bQtx7QLPvCeROmmg_hVQBvTcn";
  const skins = {
    original: "Original",
    math: "Améthyste",
    ocean: "Glacier",
    forest: "Émeraude",
    sunset: "Soleil",
    mono: "Lune",
    aurore: "Aurore boréale",
    corail: "Récif corail",
    cobalt: "Bleu électrique",
  };
  const colors = {
    math: "#a78bfa",
    ocean: "#67e8f9",
    forest: "#86efac",
    sunset: "#fbbf24",
    mono: "#e5e7eb",
    aurore: "#59efc1",
    corail: "#ff8079",
    cobalt: "#729bff",
  };
  for (const id of saisonsDisponibles) {
    skins[id] = universJeux[id].skin + " (" + SEASONS[id].name + ")";
    colors[id] = SEASONS[id].accent;
  }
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
  let conf,
    measure,
    actions,
    state,
    challenge,
    peer,
    adminUsed = false,
    dernierProbleme = "";
  const safeGet = (k, d) => {
      try {
        return JSON.parse(stockageJeux.getItem(k)) ?? d;
      } catch {
        notice("Lecture de la progression impossible.");
        return d;
      }
    },
    safeSet = (k, v) => {
      try {
        stockageJeux.setItem(k, JSON.stringify(v));
      } catch {
        notice(
          "Échec de la sauvegarde locale. Vérifie le stockage du navigateur.",
        );
      }
    };
  let skin = safeGet("math.v71.skin", null);
  if (!skin) {
    try {
      skin = stockageJeux.getItem("math.v7.skin") || "math";
    } catch {
      notice("Ton skin précédent est inaccessible sur cet appareil.");
      skin = "math";
    }
  }
  if (!Object.hasOwn(skins, skin)) skin = "math";
  function apply(v) {
    if (!Object.hasOwn(skins, v)) return;
    skin = v;
    document.documentElement.dataset.mathSkin = v;
    habillerJeu(v);
    if (confortJeu.reg.couleur)
      document.documentElement.style.setProperty(
        "--math-accent",
        confortJeu.reg.couleur,
      );
  }
  apply(skin);

  function notice(message) {
    window.dispatchEvent(
      new CustomEvent("game:notice", { detail: String(message) }),
    );
  }
  function option(label, run) {
    window.gameMenu.push({ label, run });
  }
  function choice(label, values, index, run) {
    window.gameMenu.push({ label, values, index, run });
  }

  function register(c, m, a) {
    if (conf) throw Error("Jeu déjà enregistré");
    conf = {
      ...c,
      actions: [
        ...c.actions,
        { id: "mesures", label: "Afficher les dimensions et le score" },
        { id: "contraste", label: "Basculer le contraste renforcé" },
        { id: "meteo", label: "Masquer ou rétablir les décorations" },
      ],
    };
    window.gameMenu ??= [];
    const preference = safeGet("jeux.skin." + c.id, "auto");
    const autoSkin = terrainJeu ? saisonJeu : skin;
    const selected = Object.hasOwn(skins, preference) ? preference : "auto";
    const choices = { auto: "Automatique", ...skins };
    const keys = Object.keys(choices);
    function equip(key, persist) {
      apply(key === "auto" ? autoSkin : key);
      if (persist) safeSet("jeux.skin." + c.id, key);
    }
    equip(selected, false);
    window.gameMenu.unshift({
      label: c.id === "memory" ? "Thème du jeu" : "Skin de ce jeu",
      values: Object.values(choices),
      index: keys.indexOf(selected),
      preview: true,
      run: (index) => equip(keys[index], true),
    });
    measure = m;
    actions = {
      ...a,
      mesures: () =>
        innerWidth +
        " × " +
        innerHeight +
        " px — " +
        c.metric +
        " : " +
        measure(),
      contraste: () => document.body.classList.toggle("contrasteTest"),
      meteo: () => document.body.classList.toggle("sansDecorTest"),
    };
    state = safeGet("math.v71.progress." + c.id, {
      best: 0,
      seconds: 0,
      ach: [],
    });
    if (!state || typeof state !== "object")
      state = { best: 0, seconds: 0, ach: [] };
    state.best = Math.max(0, Number(state.best) || 0);
    state.seconds = Math.max(0, Number(state.seconds) || 0);
    state.ach = Array.isArray(state.ach) ? state.ach : [];
    migrerTrophees(c.id, state);
    document.documentElement.dataset.mathGame = c.id;
  }
  function progress() {
    const level = conf.step ? 1 + Math.floor(state.best / conf.step) : null;
    return {
      best: state.best,
      seconds: state.seconds,
      ach: state.ach.slice(),
      edition: 3,
      paliers: state.paliers,
      dates: state.dates,
      heritage: state.heritage,
      level,
      metric: conf.metric,
      step: conf.step,
    };
  }
  function send(type, extra = {}) {
    if (peer)
      peer.source.postMessage(
        { type, game: conf.id, nonce: challenge, ...extra },
        peer.origin,
      );
  }
  const sessions = new Map();
  function noter(mesure, nouveaux) {
    const mode = String(conf.modeBilan?.() || "Standard");
    if (!sessions.has(mode)) sessions.set(mode, { mode, score: 0, defis: [] });
    const s = sessions.get(mode);
    s.score = Math.max(s.score, mesure);
    s.defis.push(...nouveaux.map((t) => t[2]));
  }
  function bilan() {
    if (!conf || conf.essai?.() || adminUsed || stockageJeux.isole) return;
    verifier(true);
    const cle = "bilan." + conf.id;
    const livret = safeGet(cle, { records: {}, historique: [] });
    for (const s of sessions.values()) {
      if (!s.score && !s.defis.length) continue;
      const avant = livret.records[s.mode] || 0;
      livret.records[s.mode] = Math.max(avant, s.score);
      livret.historique.unshift({
        ...s,
        avant,
        date: Date.now(),
        saison: saisonJeu,
      });
    }
    livret.historique = livret.historique.slice(0, 10);
    if (livret.historique.length) safeSet(cle, livret);
    sessions.clear();
  }
  function verifier(forcer = false) {
    if (
      !conf ||
      !state ||
      conf.essai?.() ||
      stockageJeux.isole ||
      adminUsed ||
      (!forcer && document.hidden)
    )
      return;
    try {
      const mesure = Math.min(1e9, Number(measure()) || 0);
      state.best = Math.max(state.best, mesure);
      const mesures = conf.mesures(mesure);
      state.paliers = state.paliers.map((n, i) =>
        Math.max(n, Math.min(1e9, Math.floor(mesures[i]) || 0)),
      );
      const nouveaux = tropheesJeu(conf.id, state, conf.defis()).filter(
        (t) => t[3] && !state.ach.includes(t[1]),
      );
      noter(mesure, nouveaux);
      if (nouveaux.length) {
        state.ach.push(...nouveaux.map((t) => t[1]));
        for (const [, cle] of nouveaux) state.dates[cle] = Date.now();
        const [metal, nom, critere] = nouveaux.at(-1);
        if (confortJeu.reg.avis)
          notice(
            "Trophée " + metal + " — " + (nom === "Passionné" ? nom : critere),
          );
      }
      if (forcer || nouveaux.length) {
        safeSet("math.v71.progress." + conf.id, state);
        send("math:v71:progress", { progress: progress() });
      }
    } catch (error) {
      if (dernierProbleme !== error.message) {
        dernierProbleme = error.message;
        notice("Mesure de progression impossible. " + error.message);
      }
    }
  }
  function tick() {
    if (
      !conf ||
      !state ||
      conf.essai?.() ||
      document.hidden ||
      confortJeu.pause ||
      stockageJeux.isole ||
      adminUsed
    )
      return;
    state.seconds += 5;
    verifier(true);
  }
  function nonce() {
    return crypto.randomUUID
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint8Array(24)), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join("");
  }
  let inFlight = false;
  addEventListener("message", async (e) => {
    if (
      !conf ||
      parent === window ||
      e.source !== parent ||
      !/^https?:\/\//.test(e.origin) ||
      !e.data ||
      typeof e.data !== "object"
    )
      return;
    const d = e.data;
    if (d.type === "math:v71:hello") {
      if (typeof d.request !== "string" || inFlight) return;
      peer = { source: e.source, origin: e.origin };
      challenge = nonce();
      send("math:v71:ready", {
        request: d.request,
        actions: conf.actions,
        progress: progress(),
        backup: !!backupKeys[conf.id],
      });
      return;
    }
    if (
      !peer ||
      e.origin !== peer.origin ||
      e.source !== peer.source ||
      d.nonce !== challenge ||
      d.game !== conf.id
    )
      return;
    if (d.type === "math:v71:restore") {
      const p = d.progress;
      if (
        !p ||
        !Number.isFinite(p.best) ||
        !Number.isFinite(p.seconds) ||
        !Array.isArray(p.ach)
      )
        return;
      state.best = Math.max(state.best, Math.min(1e9, Math.max(0, p.best)));
      state.seconds = Math.max(
        state.seconds,
        Math.min(1e9, Math.max(0, p.seconds)),
      );
      migrerTrophees(conf.id, p);
      reunirDefis(state, p);
      state.heritage ||= p.heritage;
      state.ach = [...new Set([...state.ach, ...p.ach])];
      safeSet("math.v71.progress." + conf.id, state);
      return;
    }
    if (d.type === "math:v71:backup") {
      const keys = backupKeys[conf.id];
      if (!keys || typeof d.request !== "string") return;
      try {
        if (
          !confirm(
            "Copier les sauvegardes locales de ce jeu vers le portail " +
              peer.origin +
              " ?",
          )
        )
          throw Error("Copie annulée");
        const data = {};
        for (const k of keys) {
          const v = stockageJeux.getItem(k);
          if (v !== null) data[k] = v;
        }
        if (JSON.stringify(data).length > 300000)
          throw Error("Sauvegarde trop volumineuse");
        send("math:v71:backup-result", { request: d.request, ok: true, data });
      } catch (err) {
        send("math:v71:backup-result", {
          request: d.request,
          ok: false,
          message: err.message,
        });
      }
      return;
    }
    if (d.type === "math:v71:apply-backup") {
      const keys = backupKeys[conf.id],
        data = d.data;
      if (
        !keys ||
        !data ||
        typeof data !== "object" ||
        Array.isArray(data) ||
        typeof d.request !== "string"
      )
        return;
      try {
        if (
          Object.entries(data).some(
            ([k, v]) => !keys.includes(k) || typeof v !== "string",
          ) ||
          JSON.stringify(data).length > 300000
        )
          throw Error("Sauvegarde invalide");
        if (
          !confirm(
            "Restaurer cette sauvegarde ? Les données actuelles de ce jeu peuvent être remplacées.",
          )
        )
          throw Error("Restauration annulée");
        for (const [k, v] of Object.entries(data)) stockageJeux.setItem(k, v);
        send("math:v71:backup-result", {
          request: d.request,
          ok: true,
          message: "Sauvegarde restaurée, rechargement…",
        });
        setTimeout(() => location.reload(), 350);
      } catch (err) {
        send("math:v71:backup-result", {
          request: d.request,
          ok: false,
          message: err.message,
        });
      }
      return;
    }
    if (
      d.type !== "math:v71:command" ||
      inFlight ||
      typeof d.grant !== "string" ||
      typeof d.action !== "string" ||
      typeof d.request !== "string"
    )
      return;
    const spec = conf.actions.find((x) => x.id === d.action);
    if (!spec) return;
    const v = d.value ?? null;
    if (
      spec.min !== undefined &&
      (!Number.isInteger(v) || v < spec.min || v > spec.max)
    )
      return;
    if (spec.min === undefined && v !== null) return;
    inFlight = true;
    try {
      const r = await fetch(URL + "/rest/v1/rpc/math_v71_consume", {
        method: "POST",
        headers: { apikey: KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          p_grant: d.grant,
          p_game: conf.id,
          p_nonce: challenge,
          p_action: spec.id,
          p_value: v,
        }),
      });
      if (!r.ok || (await r.json()) !== true)
        throw Error("Autorisation refusée ou expirée");
      stockageJeux.isoler();
      adminUsed = true;
      const rapport = actions[spec.id](v);
      notice(
        "Mode test admin : les succès communs sont suspendus pour cette session.",
      );
      send("math:v71:result", {
        request: d.request,
        ok: true,
        message: typeof rapport === "string" ? rapport : "Action appliquée",
      });
    } catch (err) {
      send("math:v71:result", {
        request: d.request,
        ok: false,
        message: err.message || "Action impossible",
      });
    } finally {
      inFlight = false;
    }
  });
  window.MathV7 = Object.freeze({
    terminer() {
      verifier(true);
      return progress();
    },
    register,
    option,
    choice,
    notice,
    storageError(error, operation) {
      if (error.name === "QuotaExceededError") {
        notice("Sauvegarde impossible, le stockage de cet appareil est plein.");
      } else if (error instanceof SyntaxError) {
        notice(
          "La sauvegarde locale est illisible. Le jeu utilise les valeurs par défaut.",
        );
      } else {
        notice(
          operation === "read"
            ? "Lecture des données du jeu impossible. Vérifie les autorisations de stockage."
            : "Partie non enregistrée. Vérifie les autorisations de stockage.",
        );
      }
    },
    verifier: () => verifier(),
    isTest: () => adminUsed || !!conf?.essai?.() || stockageJeux.isole,
    color: (fallback) => colors[skin] || fallback,
  });
  setInterval(tick, 5000);
  setInterval(() => verifier(), 250);
  addEventListener("pagehide", bilan);
})();
