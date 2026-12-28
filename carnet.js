(() => {
  const nouveautes = {
    2048: "Grille quotidienne et défi par code",
    agario: "Atelier de division",
    "block-blast": "Prévisualisation des lignes et colonnes",
    "candy-crush": "Gravité alternée",
    "casse-brique": "Éditeur de niveaux",
    "clash-royal": "Compositions de cartes et défense fixe",
    clickers: "Rentabilité des améliorations",
    diepio: "Terrain d’essai",
    dino: "Poursuite de la dernière tentative",
    doodle: "Rebonds orientables",
    echecs: "Relecture, export PGN et exercices de mat",
    fish: "Carnet des lacs",
    "flappy-birth": "Couloir d’entraînement",
    "geometry-dash": "Entraînement par portion",
    "gere-ton-village": "Calendrier des récoltes",
    invasion: "Trajectoire du boss selon ses dégâts",
    "jeu-de-voiture": "Secteurs et fantôme du meilleur tour",
    memory: "Paires sonores",
    morpion: "Duel sur neuf grilles",
    pendu: "Vocabulaire et définitions",
    "ping-pong": "Match en trois manches",
    "puissance-4": "Relecture des derniers coups",
    puzzle: "Image personnelle locale",
    slitherio: "Portes de slalom",
    snake: "Duel au clavier",
    sudoku: "Notes et suppression des candidats",
    "survit-au-zombit": "Escorte du convoi",
    taupe: "Séquences à mémoriser",
    tetris: "Sprint de 40 lignes",
    "tower-defence": "Portée et priorités de ciblage",
    "traineau-du-pere-noel": "Livraisons à droite et à gauche",
  };
  const liste = GAMES.filter((g) => g.dossier).sort((a, b) =>
    a.name.localeCompare(b.name, "fr"),
  );
  for (const g of liste)
    for (const id of ["choixCarnet", "jeuEssai"])
      $(id).add(new Option(g.name, g.dossier));
  function afficher() {
    const id = $("choixCarnet").value,
      jeu = liste.find((g) => g.dossier === id),
      zone = $("resultats");
    const { historique = [], records = {} } = read("bilan." + id, {});
    const acquis = (j) =>
      read("math.v71.progress." + j, { ach: [] }).ach?.length || 0;
    const platines = liste.filter((g) =>
      read("math.v71.progress." + g.dossier, {}).ach?.includes("Passionné"),
    ).length;
    const logique = ["2048", "sudoku", "echecs"].filter(
      (j) => acquis(j) >= 3,
    ).length;
    const titre = platines
      ? "Collectionneur de platines"
      : logique === 3
        ? "Logicien"
        : "";
    zone.replaceChildren(
      el("h3", nouveautes[id]),
      button("Ouvrir " + jeu.name, () => {
        $("carnet").closest("dialog")?.close();
        openGame(jeu);
      }),
      el(
        "p",
        "Défi logique — trois trophées dans chacun de ces jeux (2048, Sudoku et Échecs). " +
          logique +
          " sur 3.",
      ),
      el("p", titre),
    );
    if (id === "morpion")
      zone.append(
        el(
          "p",
          "Meilleure série face au robot — " +
            (read("bilan.serie.morpion", {}).record || 0),
        ),
      );
    zone.append(el("h3", objectifsJeux[id].metric + " par mode"));
    for (const [mode, n] of Object.entries(records))
      zone.append(el("p", mode + " — " + n));
    if (!historique.length)
      zone.append(el("p", "Le bilan apparaît après avoir quitté le jeu."));
    for (const s of historique) {
      zone.append(
        el(
          "p",
          new Date(s.date).toLocaleString("fr-BE") +
            " — " +
            s.mode +
            " — " +
            s.score +
            " (ancien record " +
            s.avant +
            ")" +
            (s.defis.length ? " — " + s.defis.join(", ") : ""),
        ),
      );
    }
    if (
      historique.some(
        (s) =>
          s.defis.length &&
          s.saison === automaticSeason() &&
          new Date(s.date).getFullYear() === new Date().getFullYear(),
      )
    )
      zone.append(
        el(
          "p",
          "Souvenir obtenu pour la saison " + SEASONS[automaticSeason()].name,
        ),
      );
    if (!historique.length) return;
    const champ = el("textarea");
    champ.setAttribute("aria-label", "Résultat à échanger");
    champ.maxLength = 300;
    const retour = el("p"),
      dernier = historique[0];
    zone.append(
      el("h3", "Comparer le dernier résultat avec un ami"),
      el(
        "p",
        "Partage ce texte uniquement avec ton ami. Remplace-le par son résultat pour comparer. Les scores sont déclaratifs.",
      ),
      champ,
      button("Accepter et comparer", () => {
        try {
          const [jeuId, mode, n, pseudo] = JSON.parse(champ.value);
          if (
            jeuId !== id ||
            mode !== dernier.mode ||
            !Number.isFinite(n) ||
            n < 0 ||
            n > 1e9 ||
            typeof pseudo !== "string"
          )
            throw Error();
          retour.textContent = [
            ["Moi", dernier.score],
            [pseudo.slice(0, 24), n],
          ]
            .sort((a, b) => b[1] - a[1])
            .map(([nom, v]) => nom + " — " + v)
            .join(" / ");
        } catch {
          retour.textContent = "Vérifie le résultat, le jeu et le mode de jeu.";
        }
      }),
      retour,
    );
    champ.value = JSON.stringify([
      id,
      dernier.mode,
      dernier.score,
      read("profilPublic", {}).pseudo || "Invité",
    ]);
  }
  $("carnet").ontoggle = $("choixCarnet").onchange = afficher;
  let rencontres = read("bilan.tournoi", null);
  function match() {
    const zone = $("duels");
    zone.replaceChildren();
    if (!rencontres) return;
    const { joueurs, suivants } = rencontres;
    if (joueurs.length < 2) {
      const restants = [...suivants, ...joueurs];
      if (restants.length === 1) {
        zone.append(el("p", "Victoire de " + restants[0]));
        return;
      }
      rencontres = { joueurs: restants, suivants: [] };
      return match();
    }
    zone.append(el("p", "Après la manche, sélectionne le gagnant."));
    for (const nom of joueurs.slice(0, 2))
      zone.append(
        button(nom, () => {
          suivants.push(nom);
          joueurs.splice(0, 2);
          save("bilan.tournoi", rencontres);
          match();
        }),
      );
  }
  $("tournoi").onclick = () => {
    const joueurs = $("participants")
      .value.split("\n")
      .map((n) => n.trim().slice(0, 24))
      .filter(Boolean);
    if (
      joueurs.length < 2 ||
      joueurs.length > 16 ||
      new Set(joueurs).size !== joueurs.length
    )
      return toast("Entre 2 et 16 pseudos différents.");
    rencontres = { joueurs, suivants: [] };
    save("bilan.tournoi", rencontres);
    match();
  };
  match();
  $("essaiDate").onchange = () => {
    const date = $("essaiDate").valueAsDate;
    if (!date) return;
    $("transition").textContent = [-1, 0, 1]
      .map((n) => {
        const jour = new Date(date.getTime() + n * 86400000);
        return (
          jour.toLocaleDateString("fr-BE") +
          " — " +
          SEASONS[automaticSeason(jour)].name
        );
      })
      .join(" / ");
  };
  $("jeuEssai").onchange = () => {
    const choix = $("defiEssai");
    choix.replaceChildren();
    for (const [metal, , critere] of tropheesJeu($("jeuEssai").value))
      choix.add(new Option(metal + " — " + critere));
  };
  $("jeuEssai").onchange();
  $("essaiNotification").onclick = () => {
    $("testsRecents").textContent = "Trophée " + $("defiEssai").value;
  };
  $("controle").ontoggle = async () => {
    if (!$("controle").open) return;
    try {
      const r = await fetch("controles.json");
      if (!r.ok) throw Error();
      const donnees = await r.json();
      $("testsRecents").replaceChildren(
        ...liste.map((g) =>
          el("p", g.name + " — " + (donnees[g.dossier] || "Non testé")),
        ),
      );
    } catch {
      $("testsRecents").textContent = "Rapport de tests indisponible.";
    }
  };
})();
