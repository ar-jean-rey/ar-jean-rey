const CACHE = "jeux-v5-99-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=99",
          "./jeux.js?v=99",
          "./interface.js?v=99",
          "./jeux/commun/calendrier.js?v=99",
          "./accueil-jeux.js?v=99",
          "./script.js?v=99",
          "./administration.js?v=99",
          "./saisons.js?v=99",
          "./jeux/commun/trophees.js?v=99",
          "./compte.js?v=99",
          "./progression.js?v=99",
          "./profils.js?v=99",
          "./jeux/commun/paliers.js?v=99",
          "./joueurs.js?v=99",
          "./cadeaux.js?v=99",
          "./classements.js?v=99",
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
  const actualiser = /\/jeux\/(commun\/(outils|progression|confort|paliers|trophees|calendrier)\.js|commun\/themes\.css|[^/]+\/jeu\.js)$/.test(url.pathname);
  if (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname)) url.searchParams.set("v", "99");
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
