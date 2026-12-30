const CACHE = "jeux-v5-125-jeux";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=125",
          "./jeux.js?v=125",
          "./portail/interface/interface.js?v=125",
          "./jeux/commun/calendrier.js?v=125",
          "./accueil-jeux.js?v=125",
          "./jeux/commun/club/club.css?v=125",
          "./portail/club.css?v=125",
          "./jeux/echecs/chess-engine.js?v=125",
          "./jeux/commun/club/disciplines.js?v=125",
          "./jeux/commun/club/moteur.js?v=125",
          "./jeux/commun/club/scene.js?v=125",
          "./jeux/commun/club/partie.js?v=125",
          "./portail/admin/moderation.js?v=125",
          "./portail/interface/arcade.js?v=125",
          "./portail/club.js?v=125",
          "./portail/sport.js?v=125",
          "./script.js?v=125",
          "./portail/interface/sons.js?v=125",
          "./portail/admin/administration.js?v=125",
          "./portail/interface/saisons.js?v=125",
          "./jeux/commun/trophees.js?v=125",
          "./portail/compte/compte.js?v=125",
          "./portail/compte/progression.js?v=125",
          "./profils.js?v=125",
          "./jeux/commun/paliers.js?v=125",
          "./portail/compte/joueurs.js?v=125",
          "./portail/admin/cadeaux.js?v=125",
          "./portail/compte/classements.js?v=125",
          "./manifest.json",
        ]),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("jeux-v5-") && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    new URL(e.request.url).origin !== location.origin
  )
    return;
  const url = new URL(e.request.url);
  const actualiser = /\/jeux\/(commun\/(univers|outils|progression|confort|paliers|trophees|calendrier)\.js|commun\/themes\.css|[^/]+\/(?:jeu\.js|jeu\.css|style\.css))$/.test(url.pathname);
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "125");
  e.respondWith(
    fetch(url.href !== e.request.url ? url.href : e.request).catch(() =>
      caches
        .match(e.request)
        .then(
          (r) =>
            r ||
            (e.request.mode === "navigate" &&
            !new URL(e.request.url).pathname.includes("/jeux/")
              ? caches.match("./index.html")
              : Response.error()),
        ),
    ),
  );
});
