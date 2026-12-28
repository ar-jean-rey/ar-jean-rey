(() => {
  const choix = $("jeuLocal"),
    info = $("tailleLocale");
  const jeux = GAMES.filter((g) => g.dossier);
  for (const jeu of jeux) choix.add(new Option(jeu.name, jeu.dossier));
  const racine = "jeux-horsligne-";
  let manifeste;
  const nom = (id) => racine + id;
  const liste = async () => {
    if (!("caches" in window) || !("serviceWorker" in navigator))
      throw Error("Ce navigateur ne permet pas le téléchargement.");
    manifeste ??= await fetch("./fichiers.json?v=87").then((r) => r.json());
    const stockes = (await caches.keys())
      .filter((k) => k.startsWith(racine))
      .map((k) => k.slice(racine.length));
    const taille = (id) => manifeste[id]?.octets || 0;
    const ko = (n) => Math.ceil(n / 1024) + " ko";
    for (const o of choix.options)
      o.textContent =
        jeux.find((g) => g.dossier === o.value).name +
        (stockes.includes(o.value) ? " (téléchargé)" : "");
    info.textContent =
      "Téléchargement de " +
      ko(taille(choix.value)) +
      " — total estimé sur cet appareil " +
      ko(stockes.reduce((s, id) => s + taille(id), 0));
    $("retirerLocal").disabled = !stockes.includes(choix.value);
  };
  const erreur = (e) =>
    (info.textContent = "Opération impossible. " + e.message);
  choix.onchange = () => liste().catch(erreur);
  $("horsLigne").ontoggle = () => {
    if ($("horsLigne").open) choix.onchange();
  };
  $("telecharger").onclick = async () => {
    const id = choix.value;
    const bouton = $("telecharger");
    bouton.disabled = true;
    try {
      await liste();
      if (
        !confirm(
          "Télécharger " +
            choix.selectedOptions[0].textContent +
            " (" +
            Math.ceil(manifeste[id].octets / 1024) +
            " ko) ?",
        )
      )
        return;
      const cache = await caches.open(nom(id));
      try {
        await cache.addAll(manifeste[id].fichiers);
      } catch (e) {
        if (!(await cache.keys()).length) await caches.delete(nom(id));
        throw e;
      }
      await liste();
    } catch (e) {
      erreur(e);
    } finally {
      bouton.disabled = false;
    }
  };
  $("retirerLocal").onclick = async () => {
    try {
      await caches.delete(nom(choix.value));
      await liste();
    } catch (e) {
      erreur(e);
    }
  };
})();
