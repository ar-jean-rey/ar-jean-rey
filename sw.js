const CACHE = "jeux-v5-134-jeux";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./signe.svg?v=131",
          "./portail/plus.js?v=133",
          "./style.css?v=132",
          "./jeux.js?v=131",
          "./portail/interface/interface.js?v=131",
          "./jeux/commun/calendrier.js?v=131",
          "./accueil-jeux.js?v=131",
          "./jeux/commun/club/club.css?v=131",
          "./portail/club.css?v=131",
          "./portail/admin/moderation.js?v=131",
          "./portail/interface/arcade.js?v=131",
          "./portail/club.js?v=131",
          "./portail/social.js?v=131",
          "./portail/sport.js?v=131",
          "./script.js?v=131",
          "./portail/interface/sons.js?v=131",
          "./portail/catalogue.js?v=131",
          "./portail/interface/saisons.js?v=131",
          "./jeux/commun/trophees.js?v=131",
          "./portail/compte/compte.js?v=131",
          "./portail/compte/progression.js?v=131",
          "./profils.js?v=131",
          "./jeux/commun/paliers.js?v=131",
          "./portail/compte/joueurs.js?v=132",
          "./portail/admin/cadeaux.js?v=131",
          "./portail/compte/classements.js?v=131",
          "./manifest.json?v=131",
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
  if (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname)) url.searchParams.set("v", "131");
  if (url.pathname.endsWith("/jeux/puzzle/jeu.js")) url.searchParams.set("v", "134");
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
