const CACHE = "jeux-v5-97-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=97",
          "./jeux.js?v=97",
          "./interface.js?v=97",
          "./jeux/commun/calendrier.js?v=97",
          "./accueil-jeux.js?v=97",
          "./script.js?v=97",
          "./administration.js?v=97",
          "./saisons.js?v=97",
          "./jeux/commun/trophees.js?v=97",
          "./compte.js?v=97",
          "./progression.js?v=97",
          "./profils.js?v=97",
          "./jeux/commun/paliers.js?v=97",
          "./joueurs.js?v=97",
          "./cadeaux.js?v=97",
          "./classements.js?v=97",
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
  const actualiser = /\/jeux\/(commun\/(outils|progression|confort|trophees|calendrier)\.js|commun\/themes\.css|[^/]+\/jeu\.js)$/.test(url.pathname);
  if (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname)) url.searchParams.set("v", "97");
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
