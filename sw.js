const CACHE = "jeux-v5-88-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=88",
          "./jeux.js?v=88",
          "./interface.js?v=88",
          "./jeux/commun/calendrier.js?v=88",
          "./script.js?v=88",
          "./administration.js?v=88",
          "./saisons.js?v=88",
          "./jeux/commun/trophees.js?v=88",
          "./compte.js?v=88",
          "./progression.js?v=88",
          "./profils.js?v=88",
          "./jeux/commun/paliers.js?v=88",
          "./carnet.js?v=88",
          "./joueurs.js?v=88",
          "./fichiers.json?v=88",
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
  e.respondWith(
    fetch(e.request).catch(() =>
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
