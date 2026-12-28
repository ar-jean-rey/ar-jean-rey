(() => {
  const s = stockageJeux;
  const options = $("joueurLocal");
  options.add(new Option("Profil principal", ""));
  for (const p of s.profils) options.add(new Option(p.nom, p.id));
  options.value = s.actif;
  options.onchange = () => s.choisir(options.value);
  $("nouveauJoueur").onclick = () => {
    const nom = prompt("Nom du profil sur cet appareil")?.trim().slice(0, 24);
    if (!nom) return;
    if (s.profils.some((p) => p.nom === nom))
      return toast("Ce nom est déjà utilisé.");
    const id = crypto.randomUUID();
    localStorage.setItem(
      "arcade.profils",
      JSON.stringify([...s.profils, { id, nom }]),
    );
    s.choisir(id);
  };
  if(s.uid) {
    options.closest("label").hidden=true;
    $("nouveauJoueur").hidden=true;
  }
  $("ouvrirProfil").onclick=()=>{
    $("settings").showModal();
    $("fiche").open=true;
    $("fiche").scrollIntoView({block:"start"});
  };
  $("voirCompte").onclick=()=>{
    $("settings").close();
    $("compte").open=true;
    $("mathProgressHome").click();
  };
  const profil = read("profilPublic", {});
  function resume(){
    $("nomProfil").textContent=$("monPseudo").value.trim() || (s.uid?"Joueur connecté":options.selectedOptions[0]?.textContent);
    const records=Object.values(read("math.v71.progress",{}));
    $("resumeProfil").textContent=records.length+" jeux · "+records.reduce((n,r)=>n+(r.ach?.length||0),0)+" trophées · "+Math.floor(records.reduce((n,r)=>n+(r.seconds||0),0)/60)+" min";
  }
  $("fiche").addEventListener("toggle",resume);
  $("monPseudo").oninput=resume;
  async function profilEnLigne(modifier){
    if(!db||!s.uid) return;
    const table=db.from("math_v71_saves");
    const {data,error}= modifier
      ? await table.upsert({user_id:s.uid,game:"profil",snapshot:read("profilPublic",{}),updated_at:new Date().toISOString()},{onConflict:"user_id,game"})
      : await table.select("snapshot").eq("user_id",s.uid).eq("game","profil").maybeSingle();
    if(error) { $("etatLocal").textContent="Profil local conservé. Synchronisation indisponible."; return; }
    if(modifier) $("etatLocal").textContent="Profil enregistré sur ton compte.";
    else if(data?.snapshot && $("monPseudo").value===(profil.pseudo||"") && $("avatar").value===(profil.avatar||"Renard")){
      $("monPseudo").value=String(data.snapshot.pseudo||"").slice(0,24);
      $("avatar").value=data.snapshot.avatar||"Renard";
      if(!$("avatar").value) $("avatar").value="Renard";
      save("profilPublic",{pseudo:$("monPseudo").value,avatar:$("avatar").value});
      dessiner(); resume();
    }
  }
  $("monPseudo").value = profil.pseudo || "";
  $("avatar").value = profil.avatar || "Renard";
  const dessiner = () => {
    const c = $("portrait").getContext("2d"),
      i = Math.max(0, $("avatar").selectedIndex);
    c.clearRect(0, 0, 72, 72);
    function rond(x, y, r, couleur) {
      c.fillStyle = couleur;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fill();
    }
    const couleur = ["#f78a4c", "#a798ee", "#b98869", "#55ceb0"][i];
    for (const x of [18, 54]) {
      if (i === 2) rond(x, 20, 10, couleur);
      else {
        c.fillStyle = couleur;
        c.beginPath();
        c.moveTo(x - 9, 29);
        c.lineTo(x + (x - 36) * 0.38, i === 3 ? 0 : 6);
        c.lineTo(x + 10, 29);
        c.fill();
      }
    }
    rond(36, 38, 27, couleur);
    for (const x of [25, 47]) {
      rond(x, 34, i === 1 ? 11 : 7, "#fff");
      rond(x, 35, 4, "#142031");
    }
    rond(36, 49, 9, i === 1 ? "#ffcf52" : "#f5ddd1");
    rond(36, 47, 4, "#142031");
  };
  $("avatar").onchange = dessiner;
  dessiner();
  resume();
  profilEnLigne(false);
  $("profilSauver").onclick = () => {
    if (
      save("profilPublic", {
        pseudo: $("monPseudo").value.trim(),
        avatar: $("avatar").value,
      })
    )
      { $("etatLocal").textContent = "Profil enregistré sur cet appareil."; resume(); profilEnLigne(true); }
  };
  function archives() {
    const liste = $("revisions");
    liste.replaceChildren();
    s.archives().forEach(({ date, data }) => {
      const b = button(
        "Restaurer le " + new Date(date).toLocaleString("fr-BE"),
        () => {
          if (
            !confirm(
              "Remplacer les parties et réglages par cette version locale ?",
            )
          )
            return;
          try {
            s.archiver();
            s.cles().forEach((k) => s.removeItem(k));
            for (const [k, v] of Object.entries(data)) s.setItem(k, v);
            location.reload();
          } catch (e) {
            $("etatLocal").textContent =
              "Restauration interrompue. " + e.message;
          }
        },
      );
      liste.append(b);
    });
  }
  archives();
  $("sauverLocal").onclick = () => {
    try {
      s.archiver();
      archives();
    } catch (e) {
      $("etatLocal").textContent = e.message;
    }
  };
  $("exporter").onclick = () => {
    const partie = {
      version: 1,
      records: read("math.v71.progress", {}),
      favoris: read("jeux_favs", []),
      preferences: read("jeux_prefs", {}),
      profil: read("profilPublic", {}),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(partie)], { type: "application/json" }),
    );
    const a = el("a");
    a.href = url;
    a.download = "mes-jeux.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  $("importer").onchange = async (e) => {
    try {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 1000000) throw Error("Fichier trop volumineux.");
      const p = JSON.parse(await f.text());
      if (
        p.version !== 1 ||
        !p.records ||
        Array.isArray(p.records) ||
        typeof p.records !== "object" ||
        !Array.isArray(p.favoris)
      )
        throw Error("Format inconnu.");
      const noms = [];
      for (const [id, r] of Object.entries(p.records)) {
        const jeu = GAMES.find((g) => g.dossier === id);
        if (
          !jeu ||
          !Number.isFinite(r?.best) ||
          r.best < 0 ||
          !Number.isFinite(r.seconds) ||
          !Array.isArray(r.ach) ||
          !Number.isFinite(r.step) ||
          typeof r.metric !== "string"
        )
          throw Error("Record non valide pour " + id);
        migrerTrophees(id, r);
        noms.push(jeu.name);
      }
      const prefs = p.preferences || {};
      const choix = {
        theme: prefs.theme === "light" ? "light" : "dark",
        accent: /^#[0-9a-f]{6}$/i.test(prefs.accent) ? prefs.accent : "#8b5cf6",
        motion: !!prefs.motion,
      };
      if (
        !confirm(
          "Importer les records, les favoris et les réglages après sauvegarde de la version actuelle ?\n" +
            noms.join(", "),
        )
      )
        return;
      s.archiver();
      s.setItem("math.v71.progress", JSON.stringify(p.records));
      s.setItem(
        "jeux_favs",
        JSON.stringify(
          p.favoris.filter((url) => GAMES.some((g) => g.url === url)),
        ),
      );
      s.setItem("jeux_prefs", JSON.stringify(choix));
      if (p.profil)
        s.setItem(
          "profilPublic",
          JSON.stringify({
            pseudo: String(p.profil.pseudo || "").slice(0, 24),
            avatar: String(p.profil.avatar || "").slice(0, 20),
          }),
        );
      location.reload();
    } catch (err) {
      $("etatLocal").textContent = "Import impossible. " + err.message;
    } finally {
      e.target.value = "";
    }
  };
  $("viderProfil").onclick = async () => {
    if (
      !confirm(
        "Effacer les sauvegardes et archives de ce profil sur cet appareil ? Les données synchronisées resteront en ligne.",
      )
    )
      return;
    if (db) {
      const { error } = await db.auth.signOut({ scope: "local" });
      if (error) return ($("etatLocal").textContent = error.message);
    }
    s.effacer();
    location.reload();
  };
  const reprise = read("reprise.derniere", null);
  const jeu = GAMES.find((g) => g.dossier && g.dossier === reprise);
  if (jeu) {
    const b = button("Rouvrir " + jeu.name, () => openGame(jeu));
    b.id = "rouvrir";
    $("random").before(b);
  }
})();
