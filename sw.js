const CACHE = "jeux-v5-103-manoir";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=103",
          "./jeux.js?v=103",
          "./interface.js?v=103",
          "./jeux/commun/calendrier.js?v=103",
          "./accueil-jeux.js?v=103",
          "./script.js?v=103",
          "./administration.js?v=103",
          "./saisons.js?v=103",
          "./jeux/commun/trophees.js?v=103",
          "./compte.js?v=103",
          "./progression.js?v=103",
          "./profils.js?v=103",
          "./jeux/commun/paliers.js?v=103",
          "./joueurs.js?v=103",
          "./cadeaux.js?v=103",
          "./classements.js?v=103",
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
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "103");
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
