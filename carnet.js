(() => {
  const liste = GAMES.filter(g => g.dossier).sort((a,b) => a.name.localeCompare(b.name,"fr"));
  for (const g of liste) $("jeuEssai").add(new Option(g.name,g.dossier));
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
