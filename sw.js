const CACHE = "jeux-v5-92-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=92",
          "./jeux.js?v=92",
          "./interface.js?v=92",
          "./jeux/commun/calendrier.js?v=92",
          "./script.js?v=92",
          "./administration.js?v=92",
          "./saisons.js?v=92",
          "./jeux/commun/trophees.js?v=92",
          "./compte.js?v=92",
          "./progression.js?v=92",
          "./profils.js?v=92",
          "./jeux/commun/paliers.js?v=92",
          "./joueurs.js?v=92",
          "./classements.js?v=92",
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
  const actualiser = /\/jeux\/(commun\/(outils|progression|confort)\.js|fish\/jeu\.js|puzzle\/jeu\.js)$/.test(url.pathname);
  if (actualiser || url.pathname.endsWith("/accueil-jeux.js")) url.searchParams.set("v", "92");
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
