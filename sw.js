const CACHE = "jeux-v5-108-catalogue";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=108",
          "./jeux.js?v=108",
          "./interface.js?v=108",
          "./jeux/commun/calendrier.js?v=108",
          "./accueil-jeux.js?v=108",
          "./script.js?v=108",
          "./administration.js?v=108",
          "./saisons.js?v=108",
          "./jeux/commun/trophees.js?v=108",
          "./compte.js?v=108",
          "./progression.js?v=108",
          "./profils.js?v=108",
          "./jeux/commun/paliers.js?v=108",
          "./joueurs.js?v=108",
          "./cadeaux.js?v=108",
          "./classements.js?v=108",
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
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "108");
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
