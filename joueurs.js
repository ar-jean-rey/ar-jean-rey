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
  const etat = $("etatLocal");
  const fichier = $("photoAvatar");
  const image = $("imageProfil");
  const messagePhoto = "JPG, PNG ou WebP · 10 Mo maximum. Recadrage au centre. ";
  $("aidePhoto").textContent = messagePhoto + (s.uid
    ? "Enregistre ton profil pour synchroniser la miniature avec ton compte."
    : "Enregistre ton profil pour conserver la miniature sur cet appareil.");
  let photo = "", modification = 0;
  function montrerPhoto(valeur) {
    photo = typeof valeur === "string" && valeur.length < 180000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(valeur) ? valeur : "";
    image.hidden = $("retirerPhoto").hidden = !photo;
    $("portrait").hidden = Boolean(photo);
    $("choisirPhoto").textContent = photo ? "Changer la photo" : "Importer une photo";
    if (photo) image.src = photo;
    else image.removeAttribute("src");
  }
  function fiche() {
    return {pseudo: $("monPseudo").value.trim(), avatar: $("avatar").value,
      ...(photo ? {photo} : {})};
  }
  function afficherProfil(data) {
    $("monPseudo").value = String(data?.pseudo || "").slice(0,24);
    $("avatar").value = data?.avatar || "Renard";
    if (!$("avatar").value) $("avatar").value = "Renard";
    montrerPhoto(data?.photo);
    dessiner();
    resume();
  }
  async function chargerProfil() {
    if (!db || !s.uid) return;
    try {
      const {data,error} = await db.from("math_v71_saves").select("snapshot")
        .eq("user_id",s.uid).eq("game","profil").maybeSingle();
      if (error) throw error;
      if (data?.snapshot && !modification) {
        afficherProfil(data.snapshot);
        save("profilPublic",fiche());
      }
    } catch {
      if (!modification) etat.textContent = "Profil local affiché. Synchronisation indisponible.";
    }
  }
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
  afficherProfil(profil);
  chargerProfil();
  function modifier() {
    modification++;
    etat.textContent = "Enregistre ton profil pour garder les changements.";
  }
  $("monPseudo").addEventListener("input",modifier);
  $("avatar").onchange = () => { montrerPhoto(""); dessiner(); modifier(); };
  $("retirerPhoto").onclick = () => { montrerPhoto(""); dessiner(); modifier(); };
  $("choisirPhoto").onclick = () => fichier.click();
  fichier.onchange = async () => {
    const source = fichier.files[0];
    fichier.value = "";
    if (!source) return;
    const controles = [$("avatar"),$("choisirPhoto"),$("retirerPhoto"),$("profilSauver")];
    controles.forEach(b => b.disabled = true);
    const url = URL.createObjectURL(source);
    try {
      if (!["image/jpeg","image/png","image/webp"].includes(source.type))
        throw Error("Choisis une image JPG, PNG ou WebP.");
      if (source.size > 10 * 1024 * 1024) throw Error("Choisis une photo de 10 Mo maximum.");
      const original = new Image();
      original.src = url;
      await original.decode();
      const w = original.naturalWidth, h = original.naturalHeight, cote = Math.min(w,h);
      if (!cote) throw Error("Photo illisible.");
      const miniature = document.createElement("canvas");
      miniature.width = miniature.height = 256;
      const ctx = miniature.getContext("2d");
      ctx.fillStyle = "#14162d";
      ctx.fillRect(0,0,256,256);
      ctx.drawImage(original,(w-cote)/2,(h-cote)/2,cote,cote,0,0,256,256);
      montrerPhoto(miniature.toDataURL("image/jpeg",0.85));
      modifier();
    } catch (e) {
      etat.textContent = e.name === "Error" ? e.message : "Impossible de lire cette image. Essaie une autre photo.";
    } finally {
      URL.revokeObjectURL(url);
      controles.forEach(b => b.disabled = false);
    }
  };
  $("profilSauver").onclick = async () => {
    const version = ++modification;
    const snapshot = fiche();
    const local = save("profilPublic",snapshot);
    etat.textContent = local ? "Profil enregistré sur cet appareil." : "Enregistrement local impossible.";
    resume();
    if (!db || !s.uid) return;
    $("profilSauver").disabled = $("choisirPhoto").disabled = true;
    try {
      const {error} = await db.from("math_v71_saves").upsert({
        user_id:s.uid,game:"profil",snapshot,updated_at:new Date().toISOString()
      },{onConflict:"user_id,game"});
      if (error) throw error;
      if (version === modification) etat.textContent = "Profil enregistré sur ton compte.";
    } catch {
      if (version === modification) etat.textContent += " Synchronisation impossible. Réessaie une fois connecté.";
    } finally {
      $("profilSauver").disabled = $("choisirPhoto").disabled = false;
    }
  };
  const reprise = read("reprise.derniere", null);
  const jeu = GAMES.find((g) => g.dossier && g.dossier === reprise);
  if (jeu) {
    const b = button("Rouvrir " + jeu.name, () => openGame(jeu));
    b.id = "rouvrir";
    $("random").before(b);
  }
})();
