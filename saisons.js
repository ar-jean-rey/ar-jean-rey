const SEASONS = {
  classic: {
    name: "Classique",
    icon: "",
    title: "",
    accent: "",
    bg: "",
    panel: "",
    line: "",
    emoji: [],
  },
  christmas: {
    name: "Noël",
    icon: "🎄",
    title: "Joyeuses fêtes !",
    accent: "#83dfb1",
    bg: "#0c1916",
    panel: "#172620",
    line: "#30483c",
    emoji: ["❄️", "🎄", "🎁", "⭐", "☃️"],
  },
  halloween: {
    name: "Halloween",
    icon: "🎃",
    title: "Joyeux Halloween !",
    accent: "#ffab63",
    bg: "#1a1220",
    panel: "#281e2d",
    line: "#493448",
    emoji: ["🎃", "👻", "🦇", "🕸️", "🌙"],
  },
  newyear: {
    name: "Nouvel An",
    icon: "❄",
    title: "Bonne année !",
    accent: "#f2cf80",
    bg: "#111522",
    panel: "#202535",
    line: "#3c4050",
    emoji: ["❄", "🎆", "🎉", "⭐", "🎊"],
  },
  valentine: {
    name: "Saint-Valentin",
    icon: "💗",
    title: "Bonne Saint-Valentin !",
    accent: "#f5a5c1",
    bg: "#21131d",
    panel: "#30212b",
    line: "#513646",
    emoji: ["💗", "💌", "💕", "🌹", "♡"],
  },
  easter: {
    name: "Pâques",
    icon: "🐰",
    title: "Joyeuses Pâques !",
    accent: "#d2b5ff",
    bg: "#191626",
    panel: "#282338",
    line: "#453b59",
    emoji: ["🐣", "🐰", "🥚", "🌷", "❄"],
  },
};
function easterDate(y) {
  let a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451),
    n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}
function automaticSeason(date = new Date()) {
  let m = date.getMonth() + 1,
    d = date.getDate();
  if (m === 12) return "christmas";
  if (m === 10) return "halloween";
  if (m === 1 && d <= 7) return "newyear";
  if (m === 2 && d >= 10 && d <= 14) return "valentine";
  if (
    Math.abs(
      Date.UTC(date.getFullYear(), m - 1, d) - easterDate(date.getFullYear()),
    ) <=
    7 * 86400000
  )
    return "easter";
  return "classic";
}
let lastDecor = "";
function applySeason() {
  let mode = prefs.season || "auto";
  if (mode !== "auto" && !SEASONS[mode]) mode = "auto";
  let key = mode === "auto" ? automaticSeason() : mode,
    t = SEASONS[key],
    active = key !== "classic",
    decor = prefs.decorations !== false;
  document.body.dataset.season = key;
  let root = document.documentElement;
  for (let prop of ["bg", "panel", "line"])
    root.style.removeProperty("--season-" + prop);
  if (active) {
    for (let prop of ["bg", "panel", "line"])
      root.style.setProperty("--season-" + prop, t[prop]);
    root.style.setProperty("--accent", t.accent);
  } else root.style.setProperty("--accent", prefs.accent || "#8b5cf6");
  $("season").value = mode;
  $("adminSeason").value = mode;
  $("decorations").checked = decor;
  $("seasonStatus").textContent = "Thème actif : " + t.name;
  $("seasonBanner").hidden = !active;
  $("seasonTitle").textContent = t.title;
  $("seasonSubtitle").textContent = "Retrouve tous tes jeux préférés.";
  $("seasonIcon").textContent = decor ? t.icon : "";
  $("seasonLogo").textContent = decor ? t.icon : "";
  document
    .querySelectorAll(".season-mark")
    .forEach((e) => (e.textContent = decor ? t.icon : ""));
  $("bootMessage").textContent = active
    ? t.title
    : "Préparation de votre espace de jeux";
  let signature = key + decor;
  if (lastDecor !== signature) {
    lastDecor = signature;
    $("seasonDecor").replaceChildren();
    if (active && decor) {
      for (let i = 0; i < 22; i++) {
        let p = el("span", t.emoji[i % t.emoji.length], "season-particle");
        p.style.setProperty("--x", ((i * 37 + 3) % 96) + "%");
        p.style.setProperty("--y", ((i * 23 + 5) % 94) + "%");
        p.style.setProperty("--size", 15 + (i % 5) * 8 + "px");
        p.style.setProperty("--delay", -(i % 7) + "s");
        $("seasonDecor").append(p);
      }
    }
  }
  document.querySelector("meta[name=theme-color]").content =
    getComputedStyle(document.body).getPropertyValue("--bg").trim() ||
    "#101016";
}
for (let id of ["season", "adminSeason"])
  $(id).onchange = () => {
    prefs.season = $(id).value;
    applyPrefs();
  };
$("decorations").onchange = () => {
  prefs.decorations = $("decorations").checked;
  applyPrefs();
};
setInterval(applySeason, 60000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) applySeason();
});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  $("install").hidden = false;
});
$("install").onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    $("install").hidden = true;
  }
};
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("Le portail ne sera pas disponible hors connexion."));
applyPrefs();
render();
$("boot").hidden = true;
fetchGames();

/* math. V7.1 — panneau admin unique, progression privée */
