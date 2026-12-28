const CACHE = "jeux-v5-95-parcours";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=95",
          "./jeux.js?v=95",
          "./interface.js?v=95",
          "./jeux/commun/calendrier.js?v=95",
          "./script.js?v=95",
          "./administration.js?v=95",
          "./saisons.js?v=95",
          "./jeux/commun/trophees.js?v=95",
          "./compte.js?v=95",
          "./progression.js?v=95",
          "./profils.js?v=95",
          "./jeux/commun/paliers.js?v=95",
          "./joueurs.js?v=95",
          "./cadeaux.js?v=95",
          "./classements.js?v=95",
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
  const actualiser = /\/jeux\/(commun\/(outils|progression|confort|trophees)\.js|[^/]+\/jeu\.js)$/.test(url.pathname);
  if (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname)) url.searchParams.set("v", "95");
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
