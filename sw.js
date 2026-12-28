const CACHE = "jeux-v5-87-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=87",
          "./jeux.js?v=87",
          "./interface.js?v=87",
          "./jeux/commun/calendrier.js?v=87",
          "./script.js?v=87",
          "./administration.js?v=87",
          "./saisons.js?v=87",
          "./jeux/commun/trophees.js?v=87",
          "./compte.js?v=87",
          "./progression.js?v=87",
          "./profils.js?v=87",
          "./jeux/commun/paliers.js?v=87",
          "./carnet.js?v=87",
          "./joueurs.js?v=87",
          "./hors-ligne.js?v=87",
          "./fichiers.json?v=87",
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
