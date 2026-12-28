const CACHE = "jeux-v5-89-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=89",
          "./jeux.js?v=89",
          "./interface.js?v=89",
          "./jeux/commun/calendrier.js?v=89",
          "./script.js?v=89",
          "./administration.js?v=89",
          "./saisons.js?v=89",
          "./jeux/commun/trophees.js?v=89",
          "./compte.js?v=89",
          "./progression.js?v=89",
          "./profils.js?v=89",
          "./jeux/commun/paliers.js?v=89",
          "./carnet.js?v=89",
          "./joueurs.js?v=89",
          "./fichiers.json?v=89",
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
  const actualiser = /\/jeux\/(commun\/(outils|progression)\.js|fish\/jeu\.js|puzzle\/jeu\.js)$/.test(url.pathname);
  if (actualiser) url.searchParams.set("v", "89");
  e.respondWith(
    fetch(actualiser ? new Request(url.href, e.request) : e.request).catch(() =>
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
