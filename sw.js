const CACHE = "jeux-v5-104-minuit";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=104",
          "./jeux.js?v=104",
          "./interface.js?v=104",
          "./jeux/commun/calendrier.js?v=104",
          "./accueil-jeux.js?v=104",
          "./script.js?v=104",
          "./administration.js?v=104",
          "./saisons.js?v=104",
          "./jeux/commun/trophees.js?v=104",
          "./compte.js?v=104",
          "./progression.js?v=104",
          "./profils.js?v=104",
          "./jeux/commun/paliers.js?v=104",
          "./joueurs.js?v=104",
          "./cadeaux.js?v=104",
          "./classements.js?v=104",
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
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "104");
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
