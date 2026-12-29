const CACHE = "jeux-v5-110-profils";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        c.addAll([
          "./",
          "./index.html",
          "./style.css?v=110",
          "./jeux.js?v=110",
          "./portail/interface/interface.js?v=110",
          "./jeux/commun/calendrier.js?v=110",
          "./accueil-jeux.js?v=110",
          "./script.js?v=110",
          "./portail/interface/sons.js?v=110",
          "./portail/admin/administration.js?v=110",
          "./portail/interface/saisons.js?v=110",
          "./jeux/commun/trophees.js?v=110",
          "./portail/compte/compte.js?v=110",
          "./portail/compte/progression.js?v=110",
          "./profils.js?v=110",
          "./jeux/commun/paliers.js?v=110",
          "./portail/compte/joueurs.js?v=110",
          "./portail/admin/cadeaux.js?v=110",
          "./portail/compte/classements.js?v=110",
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
  const actualiser = /\/jeux\/(commun\/(univers|outils|progression|confort|paliers|trophees|calendrier)\.js|commun\/themes\.css|[^/]+\/jeu\.js)$/.test(url.pathname);
  if (!url.searchParams.has("v") && (actualiser || /\/(accueil-jeux|profils)\.js$/.test(url.pathname))) url.searchParams.set("v", "110");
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
