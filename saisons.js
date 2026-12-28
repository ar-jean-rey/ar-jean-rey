let lastDecor = "";
if(prefs.accent==="#8b5cf6") prefs.accent="#bb9cff";
let apercuSaison = "auto";
$("ambiance").value=prefs.ambiance||"auto";
$("ambiance").onchange=()=>{
  prefs.ambiance=$("ambiance").value;
  apercuSaison="auto";
  save("jeux_prefs",prefs);
  applySeason();
};
function applySeason() {
  let mode = apercuSaison;
  if (mode !== "auto" && !SEASONS[mode]) mode = "auto";
  const choix=prefs.ambiance||"auto";
  let key = mode !== "auto" ? mode : choix==="auto" ? automaticSeason() : Object.hasOwn(SEASONS,choix) ? choix : "classic",
    t = SEASONS[key],
    active = key !== "classic",
    decor = t.emoji.length > 0;
  document.body.dataset.season = key;
  $("frame").dataset.season = key;
  document.body.style.setProperty("--icone-saison", JSON.stringify(t.icon));
  let root = document.documentElement;
  for (let prop of ["bg", "panel", "line"])
    root.style.removeProperty("--season-" + prop);
  if (active) {
    for (let prop of ["bg", "panel", "line"])
      root.style.setProperty("--season-" + prop, t[prop]);
    root.style.setProperty("--accent", t.accent);
  } else root.style.setProperty("--accent", prefs.accent || "#8b5cf6");

  $("adminSeason").value = mode;

  $("seasonBanner").hidden = page!=="Accueil" || !!$("search").value || cat!=="Tous";
  $("seasonTitle").textContent = t.title || "À toi de jouer.";
  $("seasonSubtitle").textContent = games.length+" jeux à découvrir";
  $("seasonIcon").textContent = key==="christmas" ? "🎄🎁" : decor ? t.icon : "";
  $("manette").style.display=decor?"none":"";
  $("seasonLogo").textContent = decor ? t.icon : "";
  document
    .querySelectorAll(".season-mark")
    .forEach((e) => (e.textContent = decor ? t.icon : ""));
  $("bootMessage").textContent = active
    ? t.title
    : "Chargement…";
  let signature = key + decor;
  if (lastDecor !== signature) {
    lastDecor = signature;
    $("seasonDecor").replaceChildren();
    if (active && decor) {
      for (let i = 0; i < 24; i++) {
        let p = el("span", i<6||key!=="christmas"?t.emoji[i%t.emoji.length]:"❄", "season-particle");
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
$("adminSeason").onchange = () => {
  apercuSaison = $("adminSeason").value;
  applySeason();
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
    .catch(() => toast("Connexion requise pour jouer."));
applyPrefs();
render();
$("boot").hidden = true;
fetchGames();

/* math. V7.1 — panneau admin unique, progression privée */
