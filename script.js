const SUPABASE_URL = "https://woxljspqzqtzzkkypxdd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_c50eC6bQtx7QLPvCeROmmg_hVQBvTcn";

const supabaseReady =
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.startsWith("sb_publishable_");

const db = supabaseReady
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const $ = (id) => document.getElementById(id),
  read = (k, d) => {
    try {
      return JSON.parse(stockageJeux.getItem(k)) ?? d;
    } catch {
      queueMicrotask(() =>
        toast(
          "Lecture du stockage local impossible. Valeurs par défaut utilisées.",
        ),
      );
      return d;
    }
  },
  save = (k, v) => {
    try {
      stockageJeux.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      toast(
        "Enregistrement impossible. Vérifie l’espace disponible et les autorisations du navigateur.",
      );
      return false;
    }
  };
let games = GAMES.map((g) => ({
    ...g,
    name: g.name.replace(/^./, (c) => c.toUpperCase()),
    device: "unknown",
  })),
  favs = read("jeux_favs", []),
  recent = read("jeux_recent", []),
  stats = read("jeux_stats", {}),
  prefs = read("jeux_prefs", {
    theme: "dark",
    accent: "#8b5cf6",
    motion: false,
  }),
  page = "Accueil",
  cat = "Tous",
  current = null,
  started = 0,
  timer,
  toastTimer,
  installPrompt;
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const el = (tag, text, cls) => {
  let e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const button = (text, fn) => {
  let b = el("button", text);
  b.onclick = fn;
  return b;
};
function toast(s) {
  $("toast").textContent = s;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2500);
}
const searchKey = (text) => norm(text).replace(/[^a-z0-9]+/g, "");
function filtered() {
  let q = searchKey($("search").value),
    a = games.filter(
      (g) =>
        !g.hidden &&
        !g.deleted_at &&
        norm(g.name) !== "simon" &&
        (page !== "Favoris" || favs.includes(g.url)) &&
        (page !== "Récents" || recent.includes(g.url)) &&
        (page !== "Nouveautés" || fresh(g)) &&
        (cat === "Tous" ||
          g.cat === cat ||
          g.device === cat ||
          (["desktop", "mobile"].includes(cat) && g.device === "both")) &&
        searchKey(
          g.name + " " + g.cat + " " + (dossierJeu(g.url) || ""),
        ).includes(q),
    );
  if (tri === "az") a.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  if (tri === "popular")
    a.sort((a, b) => (stats[b.url]?.plays || 0) - (stats[a.url]?.plays || 0));
  if (tri === "new") a.sort((a, b) => Number(fresh(b)) - Number(fresh(a)));
  if (page === "Récents")
    a.sort((a, b) => recent.indexOf(a.url) - recent.indexOf(b.url));
  return a;
}
function fresh(g) {
  return (
    !!(g.fresh ?? g.isnew) &&
    Date.now() - new Date(g.created_at || "2026-12-25").getTime() <
      30 * 86400000
  );
}
function card(g) {
  let a = el("article", "", "game"),
    p = button("", () => openGame(g));
  p.className = "play";
  p.append(iconeJeu(g));
  const titre = el("span", "", "titreJeu");
  titre.append(
    el("strong", g.name),
    el(
      "small",
      g.cat +
        (g.device === "unknown"
          ? ""
          : ", " +
            ({ desktop: "PC", mobile: "Mobile", both: "PC / Mobile" }[
              g.device
            ] || "")),
    ),
  );
  if (fresh(g)) titre.append(el("small", "Nouveau", "nouveau"));
  p.append(titre);
  let f = button(favs.includes(g.url) ? "★" : "☆", () => {
    const next = favs.includes(g.url)
      ? favs.filter((x) => x !== g.url)
      : [...favs, g.url];
    if (!save("jeux_favs", next)) return;
    favs = next;
    render();
    toast("Favoris mis à jour");
  });
  f.className = "fav" + (favs.includes(g.url) ? " on" : "");
  f.setAttribute("aria-label", "Favori : " + g.name);
  f.setAttribute("aria-pressed", favs.includes(g.url));
  a.append(p, f);
  return a;
}
function navigate(p) {
  page = p;
  cat = "Tous";
  $("search").value = "";
  render();
}
function render() {
  $("heading").textContent = page;
  $("nav").replaceChildren(
    ...["Accueil", "Favoris", "Récents", "Nouveautés"].map((p) => {
      let b = button(p, () => navigate(p));
      b.classList.toggle("active", p === page);
      b.setAttribute("aria-pressed", p === page);
      return b;
    }),
  );

  const devices = { desktop: "PC", mobile: "Mobile", both: "PC et mobile" };
  const categories = new Set(
    games
      .filter((game) => !game.hidden && !game.deleted_at)
      .map((game) => game.cat),
  );
  const options = ["Tous", ...categories, ...Object.keys(devices)];
  if (!options.includes(cat)) cat = "Tous";
  remplirChoix(
    "category",
    new Map(options.map((value) => [value, devices[value] || value])),
    cat,
    (value) => (cat = value),
  );
  remplirChoix(
    "sort",
    new Map(Object.entries(tris)),
    tri,
    (value) => (tri = value),
  );
  let a = filtered();
  $("games").replaceChildren(...a.map(card));
  $("count").textContent = a.length + (a.length === 1 ? " jeu" : " jeux");
  $("listTitle").textContent = page === "Accueil" ? "Tous les jeux" : page;
  $("empty").hidden = !!a.length;
  $("recent").replaceChildren();
  if (page === "Accueil" && cat === "Tous" && !$("search").value) {
    let r = recent
      .slice(0, 4)
      .map((u) => games.find((g) => g.url === u && !g.hidden && !g.deleted_at))
      .filter(Boolean);
    if (r.length) {
      let grid = el("div", "", "grid");
      grid.append(...r.map(card));
      $("recent").append(el("h2", "Reprendre"), grid);
    }
  }
}
function record() {
  if (!current) return;
  window.dispatchEvent(new Event("jeu:sortie"));
  stats[current.url] ??= { plays: 0, seconds: 0 };
  stats[current.url].seconds += (Date.now() - started) / 1000;
  save("jeux_stats", stats);
}
function openGame(g) {
  if (document.body.classList.contains("avantProfil")) return;
  if (!g) return toast("Aucun jeu disponible");
  if (current) {
    if (!confirm("Quitter la partie ?")) return;
    record();
  }
  current = g;
  save("reprise.derniere", dossierJeu(g.url) || null);
  $("frame").dataset.libre = modeLibre ? "1" : "0";
  $("frame").dataset.profil = stockageJeux.actif;
  versionGitHub = true;
  started = Date.now();
  stats[g.url] ??= { plays: 0, seconds: 0 };
  stats[g.url].plays++;
  save("jeux_stats", stats);
  recent = [g.url, ...recent.filter((u) => u !== g.url)].slice(0, 20);
  save("jeux_recent", recent);
  $("player").hidden = false;
  document.body.style.overflow = "hidden";
  $("gameTitle").textContent = (modeLibre ? "Libre · " : "") + g.name;
  $("gameInfo").textContent =
    g.controls || "Consulte l’aide du jeu.";
  loadFrame();
  render();
}
let versionGitHub = true;
$("version").onclick = () => {
  if (!current || !dossierJeu(current.url)) return;
  if (
    !confirm(
      "Quitter la partie et changer de version ? Chaque version a ses propres sauvegardes.",
    )
  )
    return;
  versionGitHub = !versionGitHub;
  loadFrame();
};
function loadFrame() {
  clearTimeout(timer);
  $("gameLoading").hidden = false;
  $("loadingTitle").textContent = current.name;
  const dossier = dossierJeu(current.url);
  const local = dossier && versionGitHub;
  $("classementJeu").hidden = !local;
  const frame = $("frame");
  frame.title = current.name;
  frame.inert = true;
  applySeason();
  $("loadingText").textContent = "Chargement…";
  $("retryGame").hidden = true;
  $("dismissLoad").hidden = true;
  frame.onload = () => {
    if (local && frame.contentDocument?.URL === "about:blank") return;
    clearTimeout(timer);
    if (
      local &&
      frame.contentDocument?.documentElement.dataset.mathGame !== dossier
    ) {
      $("loadingText").textContent = !navigator.onLine
        ? "Connexion requise pour jouer."
        : frame.contentDocument?.querySelector("canvas") &&
            !document.createElement("canvas").getContext("webgl2")
          ? "Accélération WebGL indisponible sur cet appareil."
          : "Le jeu ne démarre pas.";
      $("retryGame").hidden = false;
      return;
    }
    afficherPartie();
  };
  $("version").hidden = !dossier;
  $("version").textContent = versionGitHub
    ? "Version CodeSandbox"
    : "Version GitHub";
  const lancement = current;
  const numero = frame.dataset.lancement = crypto.randomUUID();
  const charger = () => {
    if (current !== lancement || frame.dataset.lancement !== numero) return;
    $("frame").src =
    dossier && versionGitHub
      ? new URL("jeux/" + dossier + "/index.html", document.baseURI).href
      : current.url;
  };
  if (local && window.restaurerJeu) window.restaurerJeu(dossier).finally(charger);
  else charger();
  timer = setTimeout(() => {
    $("loadingText").textContent =
      "Chargement lent. Vérifie ta connexion.";
    $("retryGame").hidden = false;
    $("dismissLoad").hidden = false;
  }, 12000);
}
function closeGame() {
  if (!current || !confirm("Quitter cette partie ?")) return;
  record();
  current = null;
  stockageJeux.removeItem("reprise.derniere");
  $("rouvrir")?.remove();
  clearTimeout(timer);
  $("frame").onload = null;
  $("frame").src = "about:blank";
  $("player").hidden = true;
  document.body.style.overflow = "";
  if (document.fullscreenElement)
    document
      .exitFullscreen()
      .catch(() => toast("Quitte le plein écran avec Échap."));
  render();
}
$("search").oninput = render;
$("search").onkeydown = (event) => {
  if (event.key === "Enter" && !event.isComposing && !event.repeat) {
    const matches = filtered();
    if (matches.length === 1) {
      event.preventDefault();
      openGame(matches[0]);
    }
  }
};

$("home").onclick = (e) => {
  e.preventDefault();
  navigate("Accueil");
};
$("random").onclick = $("next").onclick = () => {
  let a = filtered().filter((g) => g !== current);
  openGame(a[Math.floor(Math.random() * a.length)]);
};
$("back").onclick = closeGame;
$("reload").onclick = () => {
  if (confirm("Relancer le jeu ?")) loadFrame();
};
function afficherPartie() {
  $("gameLoading").hidden = true;
  $("frame").inert = false;
  $("frame").focus();
}
$("retryGame").onclick = loadFrame;
$("dismissLoad").onclick = afficherPartie;
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("player").requestFullscreen();
  } catch {
    toast("Plein écran indisponible");
  }
};
$("report").onclick = () => {
  $("ideaForm").elements.type.value = "Bug";
  $("ideaForm").elements.message.value =
    "Jeu : " +
    current.name +
    " — version 94, " +
    innerWidth +
    " × " +
    innerHeight +
    "\n";
  $("idea").showModal();
};
const menuPrincipal = $("menuPrincipal");
$("ouvrirMenu").onclick = () => {
  fermerChoix();
  menuPrincipal.showModal();
};
menuPrincipal.addEventListener("click", event => {
  if (event.target.closest("#liensMenu button")) menuPrincipal.close();
  else if (event.target === menuPrincipal) {
    const r = menuPrincipal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) menuPrincipal.close();
  }
}, true);
document.querySelectorAll("[data-dialog]").forEach(
  (b) =>
    (b.onclick = () => {
      $(b.dataset.dialog).showModal();
      if (b.dataset.dialog === "settings") showStats();
      if (b.dataset.dialog === "admin") refreshAdmin();
    }),
);
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !document.querySelector("dialog[open]") &&
    !current &&
    !e.target.matches("input,textarea,select")
  ) {
    e.preventDefault();
    $("search").focus();
  }
});
function applyPrefs() {
  document.body.classList.toggle("light", prefs.theme === "light");
  document.body.classList.toggle("reduce", prefs.motion);
  document.documentElement.style.setProperty("--accent", prefs.accent);
  $("theme").value = prefs.theme;
  $("accent").value = prefs.accent;
  $("motion").checked = prefs.motion;
  const compact = !prefs.showControls;

  document.body.classList.toggle("compact", compact);
  save("jeux_prefs", prefs);
  applySeason();
}
for (let id of ["theme", "accent", "motion"])
  $(id).onchange = () => {
    prefs[id] = $(id).type === "checkbox" ? $(id).checked : $(id).value;
    applyPrefs();
  };
function showStats() {
  let a = Object.values(stats);
  $("stats").textContent =
    a.reduce((s, x) => s + x.plays, 0) +
    " parties · " +
    Math.round(a.reduce((s, x) => s + x.seconds, 0) / 60) +
    " min de jeu";
}
$("clearHistory").onclick = () => {
  if (confirm("Effacer les statistiques et l’historique ?")) {
    recent = [];
    stats = {};
    save("jeux_recent", recent);
    save("jeux_stats", stats);
    showStats();
    render();
  }
};
window.addEventListener("pagehide", record);
$("ideaForm").onsubmit = async (e) => {
  e.preventDefault();
  let f = e.target,
    b = f.querySelector("button"),
    v = Object.fromEntries(new FormData(f));
  if (!db) return ($("ideaStatus").textContent = "Service indisponible");
  if (Date.now() - read("jeux_lastIdea", 0) < 30000)
    return ($("ideaStatus").textContent =
      "Réessaie dans 30 secondes.");
  b.disabled = true;
  try {
    let { error } = await db.from("suggestions").insert({
      pseudo: v.pseudo.trim() || "Anonyme",
      type: v.type === "Bug de compte" ? "Bug" : v.type,
      message: (v.type === "Bug de compte" ? "[Compte] " : "") + v.message.trim().slice(0,v.type === "Bug de compte" ? 991 : 1000),
    });
    if (error) throw error;
    save("jeux_lastIdea", Date.now());
    f.reset();
    $("ideaStatus").textContent = "Merci pour ton message !";
  } catch {
    $("ideaStatus").textContent = "Envoi impossible. Réessaie plus tard.";
  } finally {
    b.disabled = false;
  }
};
