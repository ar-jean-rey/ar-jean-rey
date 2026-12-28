const CACHE = "jeux-v5-90-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=90",
          "./jeux.js?v=90",
          "./interface.js?v=90",
          "./jeux/commun/calendrier.js?v=90",
          "./script.js?v=90",
          "./administration.js?v=90",
          "./saisons.js?v=90",
          "./jeux/commun/trophees.js?v=90",
          "./compte.js?v=90",
          "./progression.js?v=90",
          "./profils.js?v=90",
          "./jeux/commun/paliers.js?v=90",
          "./joueurs.js?v=90",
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
  if (actualiser || url.pathname.endsWith("/accueil-jeux.js")) url.searchParams.set("v", "90");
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
