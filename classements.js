(() => {
  "use strict";
  const dialog = $("classements"), choix = $("palmaresJeu"), record = $("palmaresRecord");
  const boutons = [...$("palmaresModes").querySelectorAll("button")];
  const liste = $("palmaresListe"), etat = $("palmaresEtat"), statut = $("statutTop");
  const uid = stockageJeux.uid;
  let mode = "trophees", requete = 0, session = 0;
  const nombre = new Intl.NumberFormat("fr-FR");
  choix.add(new Option("Tous les jeux", "tous"));
  for (const jeu of GAMES.filter(g => g.dossier).sort((a,b)=>a.name.localeCompare(b.name,"fr")))
    choix.add(new Option(jeu.name.charAt(0).toUpperCase()+jeu.name.slice(1), jeu.dossier));

  function duree(n) {
    const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60;
    return (h ? nombre.format(h)+" h " : "") + (h || m ? m+" min " : "") + n%60+" s";
  }
  function valeur(n, jeu, mesure) {
    if (mesure === "temps") return duree(n);
    if (mesure === "record" && ["geometry-dash","sudoku"].includes(jeu))
      return "Niv. "+Math.ceil(n/100)+" · "+(n%100 || 100)+" %";
    if (/^p[0-4]$/.test(mesure)) {
      const label = paliersJeux[jeu][Number(mesure[1])][0];
      if (label.includes("en %")) return nombre.format(n)+" %";
      if (label.includes("km/h")) return nombre.format(n)+" km/h";
    }
    return nombre.format(n);
  }
  function options() {
    const jeu = choix.value;
    record.replaceChildren();
    if (jeu === "tous") {
      if (mode === "record") mode = "trophees";
      return;
    }
    const titre = objectifsJeux[jeu].metric;
    record.add(new Option(titre, "record"));
    paliersJeux[jeu].forEach(([nom], i) => {
      if (nom !== titre) record.add(new Option(nom, "p"+i));
    });
  }
  function ligne(row, jeu, mesure) {
    const li = el("li", "", row.moi ? "monScore" : "");
    li.dataset.place = row.place;
    const nom = el("span", row.pseudo);
    if (row.moi) nom.append(el("small"," · toi"));
    li.append(el("b","#"+row.place),nom,el("strong",valeur(row.valeur,jeu,mesure)));
    return li;
  }
  async function afficher(actualiser = false) {
    const numero = ++requete, jeu = choix.value, mesure = mode === "record" ? record.value : mode;
    for (const b of boutons) {
      b.hidden = b.dataset.mode === "record" && jeu === "tous";
      b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    }
    record.hidden = mode !== "record";
    liste.replaceChildren();
    $("monRang").hidden = true;
    etat.textContent = "Chargement…";
    $("palmaresAide").textContent = mode === "temps"
      ? "Le temps inclut les menus ouverts dans le jeu."
      : mode === "record" ? "Meilleur résultat enregistré. Les scores ne sont pas vérifiés."
      : "Chaque trophée compte une fois, platines inclus.";
    try {
      if (!db || !navigator.onLine) throw Error();
      const aJour = actualiser && uid ? await window.actualiserRecords() : true;
      if (numero !== requete) return;
      const {data,error} = await db.rpc("arcade_classement",{p_jeu:jeu,p_mesure:mesure});
      if (numero !== requete) return;
      if (error || !Array.isArray(data)) throw Error();
      const moi = data.find(row=>row.moi);
      if (moi) {
        $("monRang").textContent = "Ton rang · #"+moi.place+" — "+valeur(moi.valeur,jeu,mesure);
        $("monRang").hidden = false;
      }
      etat.textContent = !data.length ? "Aucun résultat pour le moment." : "";
      if (!aJour) etat.textContent += " Derniers résultats en ligne.";
      liste.replaceChildren(...data.slice(0,50).map(row=>ligne(row,jeu,mesure)));
      liste.scrollTop = 0;
    } catch {
      if (numero === requete) etat.textContent = "Classement indisponible. Réessaie plus tard.";
    }
  }
  function participation(alias) {
    $("rejoindreTop").hidden = !!alias;
    $("quitterTop").hidden = !alias;
    $("aliasTop").textContent = alias ? "Tu participes sous le nom "+alias : "";
  }
  async function profil() {
    const ouverture = ++session;
    $("rejoindreTop").hidden = $("quitterTop").hidden = true;
    $("connexionTop").hidden = !!uid || !db;
    statut.textContent = "";
    if (!uid || !db) return;
    try {
      const {data,error} = await db.from("math_v71_saves").select("snapshot")
        .eq("user_id",uid).eq("game","classement").maybeSingle();
      if (ouverture !== session) return;
      if (error) throw error;
      participation(data?.snapshot?.visible === true ? data.snapshot.alias : "");
    } catch {
      if (ouverture === session) statut.textContent = "Participation indisponible. Réessaie plus tard.";
    }
  }
  async function changer(alias) {
    if (!uid || !db) return;
    const ouverture = session;
    const actions = [$("retraitTop"),$("rejoindreTop").querySelector("button")];
    actions.forEach(b => b.disabled = true);
    statut.textContent = "Enregistrement…";
    try {
      const {error} = await db.from("math_v71_saves").upsert({
        user_id:uid, game:"classement", snapshot:alias ? {visible:true,alias} : {visible:false},
        updated_at:new Date().toISOString()
      },{onConflict:"user_id,game"});
      if (error) throw error;
      if (session !== ouverture) { if (dialog.open) profil(); return; }
      participation(alias);
      statut.textContent = alias ? "Tu participes. Seuls les résultats supérieurs à zéro apparaissent." : "Tu as quitté le classement. Tes sauvegardes sont conservées.";
      afficher(!!alias);
    } catch {
      if (session === ouverture) statut.textContent = "Modification impossible. Réessaie.";
    } finally { actions.forEach(b=>b.disabled=false); }
  }
  function ouvrir(jeu) {
    choix.value = jeu || "tous";
    mode = jeu ? "record" : "trophees";
    options();
    dialog.showModal();
    dialog.scrollTop = 0;
    profil();
    afficher(true);
  }
  $("ouvrirClassements").onclick = () => ouvrir();
  $("classementJeu").onclick = () => ouvrir(current && dossierJeu(current.url));
  choix.onchange = () => { mode = choix.value === "tous" ? "trophees" : "record"; options(); afficher(); };
  record.onchange = () => afficher();
  for (const b of boutons) b.onclick = () => { mode = b.dataset.mode; afficher(); };
  $("actualiserTop").onclick = () => { profil(); afficher(true); };
  $("connexionTop").onclick = () => {
    dialog.close();
    $("compte").open = true;
    $("mathProgressHome").click();
  };
  $("rejoindreTop").onsubmit = e => {
    e.preventDefault();
    const alias = $("pseudoTop").value.trim();
    if (!/^[A-Za-z0-9_-]{3,18}$/.test(alias)) {
      statut.textContent = "Choisis un pseudo de 3 à 18 caractères."; return;
    }
    changer(alias);
  };
  $("retraitTop").onclick = () => changer("");
  dialog.addEventListener("close",()=>{ ++requete; ++session; });
})();
