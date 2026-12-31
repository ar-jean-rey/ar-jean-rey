const CACHE = "jeux-v5-128-jeux";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./signe.svg",
          "./portail/plus.js?v=128",
          "./style.css?v=128",
          "./jeux.js?v=128",
          "./portail/interface/interface.js?v=128",
          "./jeux/commun/calendrier.js?v=128",
          "./accueil-jeux.js?v=128",
          "./jeux/commun/club/club.css?v=128",
          "./portail/club.css?v=128",
          "./jeux/echecs/chess-engine.js?v=128",
          "./jeux/commun/club/disciplines.js?v=128",
          "./jeux/commun/club/moteur.js?v=128",
          "./jeux/commun/club/scene.js?v=128",
          "./jeux/commun/club/partie.js?v=128",
          "./portail/admin/moderation.js?v=128",
          "./portail/interface/arcade.js?v=128",
          "./portail/club.js?v=128",
          "./portail/social.js?v=128",
          "./portail/sport.js?v=128",
          "./script.js?v=128",
          "./portail/interface/sons.js?v=128",
          "./portail/admin/administration.js?v=128",
          "./portail/interface/saisons.js?v=128",
          "./jeux/commun/trophees.js?v=128",
          "./portail/compte/compte.js?v=128",
          "./portail/compte/progression.js?v=128",
          "./profils.js?v=128",
          "./jeux/commun/paliers.js?v=128",
          "./portail/compte/joueurs.js?v=128",
          "./portail/admin/cadeaux.js?v=128",
          "./portail/compte/classements.js?v=128",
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
  const actualiser = /\/jeux\/(commun\/(univers|outils|progression|confort|paliers|trophees|calendrier)\.js|commun\/club\/(partie|moteur|scene|disciplines)\.js|commun\/club\/club\.css|commun\/themes\.css|[^/]+\/(?:script\.js|jeu\.js|jeu\.css|style\.css))$/.test(url.pathname);
  if (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname)) url.searchParams.set("v", "128");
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
