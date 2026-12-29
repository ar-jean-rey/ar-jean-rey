const CACHE = "jeux-v5-121-jeux";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=121",
          "./jeux.js?v=121",
          "./portail/interface/interface.js?v=121",
          "./jeux/commun/calendrier.js?v=121",
          "./accueil-jeux.js?v=121",
          "./jeux/commun/club/club.css?v=121",
          "./portail/club.css?v=121",
          "./jeux/echecs/chess-engine.js?v=121",
          "./jeux/commun/club/disciplines.js?v=121",
          "./jeux/commun/club/moteur.js?v=121",
          "./jeux/commun/club/scene.js?v=121",
          "./jeux/commun/club/partie.js?v=121",
          "./portail/admin/moderation.js?v=121",
          "./portail/interface/arcade.js?v=121",
          "./portail/club.js?v=121",
          "./script.js?v=121",
          "./portail/interface/sons.js?v=121",
          "./portail/admin/administration.js?v=121",
          "./portail/interface/saisons.js?v=121",
          "./jeux/commun/trophees.js?v=121",
          "./portail/compte/compte.js?v=121",
          "./portail/compte/progression.js?v=121",
          "./profils.js?v=121",
          "./jeux/commun/paliers.js?v=121",
          "./portail/compte/joueurs.js?v=121",
          "./portail/admin/cadeaux.js?v=121",
          "./portail/compte/classements.js?v=121",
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
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "121");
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
