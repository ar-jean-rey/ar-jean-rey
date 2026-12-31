(() => {
  const s = stockageJeux;
  const options = $("joueurLocal");
  const entree = () => document.body.classList.contains("avantProfil");
  const panneau = $("fiche");
  function entrer() {
    $("modeProfil").hidden=$("aideProfil").hidden=true;
    $("profilSauver").hidden=false;
    $("inscriptionProfil").hidden=$("creerProfil").hidden=true;
    $("nouveauSecret").value="";
    document.body.classList.remove("avantProfil");
    panneau.close();
    $("titreProfil").textContent = "Profil";
    $("profilSauver").textContent = "Enregistrer";
    $("compteEntree").hidden = !!s.uid || !db;
    if (!s.uid) {
      $("choixLocal").hidden = false;
      $("nouveauJoueur").hidden = false;
    }
    const url = new URL(location.href);
    if (url.searchParams.has("aide") && s.uid===ADMIN_ID) {
      $("admin").showModal();
      $("aideAdmin").open=true;
      refreshAdmin();
      return;
    }
    const id = url.searchParams.get("jeu");
    if (id) {
      const salon=url.searchParams.get("salon")||"";
      if(["morpion","puissance-4"].includes(id)&&/^[a-f0-9]{6}$/i.test(salon))
        $("frame").dataset.salon=salon;
      url.searchParams.delete("salon");
      url.searchParams.delete("jeu");
      history.replaceState(null,"",url);
      const cible = games.find(g => !g.hidden && !g.deleted_at && dossierJeu(g.url) === id);
      if (cible) salon ? openGame(cible) : presenter(cible);
    }
  }
  panneau.addEventListener("cancel", e => { if (entree()) e.preventDefault(); });
  panneau.addEventListener("close", () => { if (entree() && !panneau.open) panneau.showModal(); });
  $("compteEntree").hidden = !db;
  $("compteEntree").textContent = s.uid ? "Changer de compte" : "Se connecter";
  $("compteEntree").onclick = () => $("compte").showModal();
  $("monPseudo").addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      if(!$("creerProfil").hidden)$("creerProfil").click();else $("profilSauver").click();
    }
  });
  options.add(new Option("Profil principal", ""));
  for (const p of s.profils) options.add(new Option(p.nom, p.id));
  options.value = s.actif;
  options.onchange = () => s.choisir(options.value);
  $("nouveauJoueur").onclick = () => {
    const nom = prompt("Nom du profil")?.trim().slice(0, 24);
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
    resume();
    $("fiche").showModal();
  };
  $("voirCompte").onclick = () => $("compte").showModal();
  const profil = read("profilPublic", {}) || {};
  if (!s.uid) {
    const local = s.profils.find(p => p.id === s.actif);
    if (!profil.pseudo && local) profil.pseudo = local.nom;
    if (profil.pseudo) options.selectedOptions[0].textContent = profil.pseudo;
    $("choixLocal").hidden = !s.profils.length;
    $("nouveauJoueur").hidden = !profil.pseudo && !s.profils.length;
  }

  function resume(){
    if($("pseudoHaut")){
      const publicProfile=read("profilPublic",{})||{};
      $("pseudoHaut").textContent=publicProfile.pseudo||"Invité";
      $("avatarHaut").textContent="";
      if(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(publicProfile.photo||"") && $("avatarHaut").replaceChildren){
        const vignette=document.createElement("img");
        vignette.src=publicProfile.photo;
        vignette.alt="";
        vignette.width=vignette.height=30;
        $("avatarHaut").replaceChildren(vignette);
      }
    }
    $("nomProfil").textContent=$("monPseudo").value.trim() || (entree()?"Ton pseudo":s.uid?"Joueur connecté":options.selectedOptions[0]?.textContent);
    if (typeof modeLibre !== "undefined" && modeLibre) {
      const ids = Object.keys(objectifsJeux);
      $("resumeProfil").textContent = "Mode libre · "+ids.reduce((n,id)=>n+tropheesJeu(id).length,0)+" trophées";
      return;
    }
    const records=Object.entries(read("math.v71.progress",{})).filter(([id])=>Object.hasOwn(objectifsJeux,id));
    const listes=records.map(([id,r])=>tropheesJeu(id,r));
    const n=listes.flat().filter(t=>t[3]).length,m=listes.filter(l=>l.every(t=>t[3])).length;
    $("resumeProfil").textContent=records.length+(records.length===1?" jeu":" jeux")+" · "+n+(n===1?" trophée":" trophées")+"\nSur cet appareil · "+bilanLocal();
    const identifiant=s.getItem("ra_pseudo");
    const combats=identifiant && read("ra_p_"+identifiant.toLowerCase().replace(/[^a-z0-9]+/g,"_"),null);
    $("combatsProfil").hidden=!combats;
    if(combats){
      const v=Number(combats.wins)||0,d=Number(combats.losses)||0;
      $("combatsProfil").textContent="Clash Royale · "+v+(v===1?" victoire":" victoires")+" · "+d+(d===1?" défaite":" défaites");
    }
    const obtenus=listes.flat().filter(t=>t[3]);
    const niveau=1+Math.floor(n/10);
    const carte=$("carteProfil");
    carte.dataset.cadre=niveau>=75?"anime":niveau>=50?"or":niveau>=30?"argent":niveau>=10?"bronze":"";
    $("palierProfil").textContent="Niveau "+niveau+" · "+m+(m===1?" jeu maîtrisé":" jeux maîtrisés");
    const dates=records.flatMap(([id,r],i)=>listes[i].filter(t=>t[3]).map(t=>r.dates?.[t[1]])).filter(x=>x>0&&x<=Date.now());
    const jours=new Set(dates.map(x=>Math.floor(x/86400000))),semaines=new Map();
    for(const x of dates){
      const k=Math.floor((x/86400000+3)/7);
      semaines.set(k,1+(semaines.get(k)||0));
    }
    const semainesFinies=[...semaines.values()].filter(v=>v>=5).length;
    const gain=n*5+obtenus.filter(t=>t[0]==="Platine").length*100+jours.size*10+semainesFinies*50;
    const offres=[["menthe","Vert clair",0,2],["cuivre","Cuivre",0,3],["argent","Argent",0,8],["or","Or",0,15],["vert","Vert",50],["rose","Rose",100],["jaune","Jaune",200],["bleu-nuit","Bleu nuit",0,5],["lilas","Violet clair",0,20]];
    const achats=read("couleursProfil",[]);
    const apresAchats=gain-offres.reduce((n,[k,,prix])=>n+(achats.includes(k)?prix:0),0);
    const today=Math.floor(Date.now()/86400000),week=Math.floor((today+3)/7);
    $("xp").value=n%10*10;
    const reste=10-n%10;
    $("palierSuivant").textContent="Niveau "+(niveau+1)+" dans "+reste+(reste===1?" trophée":" trophées");
    const badges=[["Premier trophée",n,1],["Collection",n,25],["Maîtrise",m,1],["Assiduité",jours.size,7],["Platine",obtenus.filter(t=>t[0]==="Platine").length,1]];
    const fetes=new Set(dates.map(x=>automaticSeason(new Date(x))));
    fetes.delete("classic");
    badges.push(["Champion",m,5],["Fidèle",semainesFinies,10],["En fête",fetes.size,3]);
    const compte=id=>listes[records.findIndex(([k])=>k===id)]?.filter(t=>t[3]).length||0;
    // Les primes restent acquises avec les mêmes seuils, sans équipement.
    const primes=[[n,5,25],[compte("dames")+compte("echecs"),6,50],
      [compte("regate")+compte("jeu-de-voiture"),5,50],[compte("restaurant"),3,35],
      [compte("flechettes")+compte("basket")+compte("bowling"),8,60],
      [m,5,150],[semainesFinies,10,100]];
    const prime=read('prime127',{pieces:0,skins:[]}),acquis127=read('achats127',[]);
    const paliers=10*Math.max(0,niveau-1)+100*Math.floor(niveau/10);
    const solde=apresAchats+paliers+(read('defis128',{}).prime||0)+prime.pieces-50*acquis127.length+fetes.size*20+primes.reduce((t,[v,but,prix])=>t+(v>=but?prix:0),0);
    const missions=$("missions127");
    missions.replaceChildren(el('h3','Missions'));
    for(const [titre,fini,max,prix] of [['Connexion du jour',prime.pieces?1:0,1,5],['Trophée du jour',+jours.has(today),1,10],['Trophées de la semaine',semaines.get(week)||0,5,50]]){
      const barre=el('progress','');barre.max=max;barre.value=fini;
      missions.append(el('div',titre+' · '+Math.min(fini,max)+'/'+max+' · +'+prix+' pièces'),barre)
    }
    const magasin=$('skins127');magasin.replaceChildren(el('h3','Skins'),el('small','Retrouve tes couleurs dans les jeux compatibles, hors fêtes.'));
    for(const [cle,nom] of Object.entries({corail:'Brique',glace:'Bleu clair',prune:'Violet foncé'})){
      const ok=acquis127.includes(cle)||prime.skins.includes(cle);
      const b=button(nom+' · '+(ok?'Obtenu':'50 pièces'),()=>{
        if(!ok&&solde>=50&&save('achats127',[...acquis127,cle])){window.achat128?.(b.textContent.split(' · ')[0],50);resume()}
      });
      b.type='button';b.disabled=ok||solde<50;magasin.append(b)
    }
    $("badges").replaceChildren(...badges.map(([nom,v,but])=>el("span",nom+" · "+(v>=but?"Obtenu":v+"/"+but),v>=but?"gagne":"")));

    $("solde").textContent=n*10+" XP · "+Math.max(0,solde)+" pièces";
    const favori=games.filter(g=>stats[g.url]?.seconds>0).sort((a,b)=>stats[b.url].seconds-stats[a.url].seconds)[0];
    $("favoriProfil").textContent=favori?"Le plus joué · "+favori.name+" · "+Math.floor(stats[favori.url].seconds/60)+" min":"";
    $("boutique").replaceChildren(...offres.map(([k,label,prix,seuil])=>{
      const acquis=achats.includes(k)||niveau>=seuil;
      const b=button(label+" · "+(acquis?"Équiper":seuil?"Niveau "+seuil:prix+" pièces"),()=>{
        if(!acquis&&!save("couleursProfil",[...achats,k]))return;if(!acquis)window.achat128?.(label,prix);
        $("banniere").value=k;$("banniere").onchange();modifier();resume()
      });
      b.dataset.fond=k;
      b.type="button";b.disabled=!acquis&&(!!seuil||solde<prix);
      const o=$("banniere").querySelector('option[value="'+k+'"]');
      if(o)o.disabled=!acquis;
      return b
    }));
  }
  $("monPseudo").oninput=resume;
  const etat = $("etatLocal");
  const fichier = $("photoAvatar");
  const image = $("imageProfil");
  let photo = "", modification = 0, importEnCours = false;
  function montrerPhoto(valeur) {
    photo = typeof valeur === "string" && valeur.length < 180000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(valeur) ? valeur : "";
    image.hidden = !photo;
    $("choisirPhoto").textContent = photo ? "Changer la photo" : "Importer une photo";
    if (photo) image.src = photo;
    else image.removeAttribute("src");
  }
  function fiche() {
    return {banniere:$("banniere").value,pseudo: $("monPseudo").value.trim(),
      ...(photo ? {photo} : {})};
  }
  function afficherProfil(data) {

    $("monPseudo").value = String(data?.pseudo || "").slice(0,24);
    $("banniere").value=data?.banniere||"aurore";
    $("banniere").onchange=()=>$("carteProfil").dataset.fond=$("banniere").value;
    $("banniere").onchange();
    montrerPhoto(data?.photo);
    $("confidentialite").hidden=!s.uid;
    resume();
  }
  let profilDistant;
  async function chargerProfil() {
    if (!db || !s.uid) return;
    try {
      const {data,error} = await db.from("math_v71_saves").select("snapshot")
        .eq("user_id",s.uid).eq("game","profil").maybeSingle();
      if (error) throw error;
      if(!data?.snapshot&&!modification&&typeof localStorage!=="undefined"){
        const key="arcade.inscription."+s.uid;
        const pending=JSON.parse(localStorage.getItem(key)||"null");
        if(pending?.expire>Date.now()&&pending.profil?.photo){
          afficherProfil(pending.profil);
          etat.textContent="Ton profil est prêt. Appuie sur Jouer.";
        }else localStorage.removeItem(key)
      }
      if (data?.snapshot && !modification) {
        afficherProfil(data.snapshot);
        profilDistant = JSON.stringify(fiche());
        save("profilPublic",fiche());
        resume();
      }
    } catch {
      if (!modification) etat.textContent = "Profil local affiché. Synchronisation indisponible.";
    }
  }
  afficherProfil(profil);
  if (entree() && !s.uid && profil.pseudo && photo) entrer();
  if (entree()) {
    panneau.showModal();
    if (profil.pseudo && !photo) $("choisirPhoto").focus({preventScroll:true});
    else if (profil.pseudo) $("profilSauver").focus({preventScroll:true});
    else $("monPseudo").focus({preventScroll:true});
  }
  let lecture = !!(s.uid && db);
  $("profilSauver").disabled = lecture;
  function pret() {
    lecture = false;
    if (!importEnCours) $("profilSauver").disabled = false;
  }
  const delai = lecture ? setTimeout(pret,5000) : null;
  chargerProfil().finally(() => { clearTimeout(delai); pret(); });
  function modifier() {
    modification++;
    etat.textContent = entree() ? "" : "Modifications non enregistrées.";
  }
  $("banniere").addEventListener("change",modifier);
  $("monPseudo").addEventListener("input",modifier);
  $("choisirPhoto").onclick = () => fichier.click();
  fichier.onchange = async () => {
    const source = fichier.files[0];
    fichier.value = "";
    if (!source) return;
    modification++;
    importEnCours = true;
    const controles = [$("choisirPhoto"),$("profilSauver")];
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
      const z=$('zoom128'),x=$('horizontal128'),y=$('vertical128');
      z.value=100;x.value=y.value=50;
      function rogner(){
        const taille=cote*100/z.value;
        ctx.fillRect(0,0,256,256);
        ctx.drawImage(original,(w-taille)*x.value/100,(h-taille)*y.value/100,taille,taille,0,0,256,256);
        montrerPhoto(miniature.toDataURL("image/jpeg",0.85));modifier()
      }
      z.oninput=x.oninput=y.oninput=rogner;
      $('recadrer128').hidden=false;rogner();
    } catch (e) {
      etat.textContent = e.name === "Error" ? e.message : "Image illisible. Essaie une autre photo.";
    } finally {
      importEnCours = false;
      URL.revokeObjectURL(url);
      controles.forEach(b => b.disabled = false);
      $("profilSauver").disabled = lecture;
    }
  };
  panneau.addEventListener("close",()=>{
    $("nouveauSecret").value="";
    $("nouvelEmail").value="";
    if(!entree())$("creerProfil").hidden=$("inscriptionProfil").hidden=true;
  });
  const creation=$("creerProfil"),champs=$("inscriptionProfil");
  function proposerInscription(){
    champs.hidden=creation.hidden=!!s.uid||!db||!entree();
    $("modeProfil").hidden=champs.hidden;
    if(!champs.hidden)choisirMode(true);
  }
  function choisirMode(compte){
    champs.hidden=creation.hidden=!compte;
    $("profilSauver").hidden=compte;
    $("profilSauver").textContent="Jouer sur cet appareil";
    $("avecCompte").setAttribute?.("aria-pressed",String(compte));
    $("enLocal").setAttribute?.("aria-pressed",String(!compte));
    $("aideProfil").hidden=false;
    $("aideProfil").textContent=compte?"Tes parties sont synchronisées. Tous les joueurs connectés voient ton pseudo et tes résultats dans les classements.":"Tes parties restent dans ce navigateur. Tu ne participes pas aux classements en ligne.";
    if(!compte)$("nouveauSecret").value="";
    etat.textContent="";
  }
  $("avecCompte").onclick=()=>choisirMode(true);
  $("enLocal").onclick=()=>choisirMode(false);
  proposerInscription();
  window.ouvrirInscription=()=>{
    if(s.uid||!db)return;
    if(!$("fiche").open)$("fiche").showModal();
    if(entree())choisirMode(true);
    else champs.hidden=creation.hidden=false;
    $("monPseudo").focus();
  };
  creation.onclick=async()=>{
    if(creation.disabled||!db||s.uid)return;
    const profile=fiche(),mail=$("nouvelEmail"),secret=$("nouveauSecret");
    if(!profile.pseudo.replace(/[\u200B-\u200F\u2060\uFEFF]/g,"").trim()){
      etat.textContent="Choisis un pseudo.";$("monPseudo").focus();return
    }
    if(!mail.reportValidity()||!secret.reportValidity())return;
    if(!profile.photo||importEnCours){etat.textContent="Choisis une photo ou un dessin.";$("choisirPhoto").focus();return}
    const controls=[...panneau.querySelectorAll("button,input,select")].filter(b=>!b.disabled);
    controls.forEach(b=>b.disabled=true);
    window.inscriptionEnCours=true;
    etat.textContent="Création du compte…";
    try{
      const {data,error}=await db.auth.signUp({email:mail.value.trim(),password:secret.value,options:{data:{pseudo:profile.pseudo}}});
      if(error)throw error;
      if(data.user?.id&&data.user.identities?.length!==0){
        try{localStorage.setItem("arcade.inscription."+data.user.id,JSON.stringify({profil:profile,expire:Date.now()+86400000}))}catch{}
      }
      if(data.session){location.reload();return}
      etat.textContent="Vérifie tes e-mails pour confirmer ton compte. Si tu as déjà un compte, connecte-toi.";
    }catch(e){
      etat.textContent=e.status===429?"Attends un peu avant de réessayer.":e.code==="weak_password"?"Choisis un mot de passe plus fort.":"Création impossible. Vérifie ton adresse ou connecte-toi.";
    }finally{
      secret.value="";window.inscriptionEnCours=false;controls.forEach(b=>b.disabled=false)
    }
  };
  $("profilSauver").onclick = async () => {
    if(!champs.hidden)$("nouveauSecret").value="";
    const snapshot = fiche();
    if (!snapshot.pseudo.replace(/[\u200B-\u200F\u2060\uFEFF]/g,"").trim()) {
      etat.textContent = "Choisis un pseudo pour jouer.";
      $("monPseudo").focus();
      return;
    }
    if (!snapshot.photo || importEnCours) {
      etat.textContent = "Importe une photo ou un dessin pour jouer.";
      $("choisirPhoto").focus();
      return;
    }
    const version = ++modification;
    const precedent = read("profilPublic", {});
    if (!s.uid && entree() && JSON.stringify(precedent) === JSON.stringify(snapshot)) {
      entrer();
      return;
    }
    const local = save("profilPublic",snapshot);
    etat.textContent = local ? "Profil enregistré ici." : "Enregistrement local impossible.";
    resume();
    if (local && !s.uid) options.selectedOptions[0].textContent = snapshot.pseudo;
    if (local && entree()) entrer();
    if (!db || !s.uid) return;
    $("profilSauver").disabled = $("choisirPhoto").disabled = true;
    try {
      const base = {user_id:s.uid,updated_at:new Date().toISOString()};
      const lignes = [{...base,game:"profil",snapshot}];
      const identique = profilDistant === JSON.stringify(snapshot);
      window.inscriptionClassement = identique ? Promise.resolve({}) : Promise.resolve(db.from("math_v71_saves")
        .upsert(lignes,{onConflict:"user_id,game"})).catch(error=>({error}));
      const {error} = await window.inscriptionClassement;
      if (error) throw error;
      profilDistant = JSON.stringify(snapshot);
      try{localStorage.removeItem("arcade.inscription."+s.uid)}catch{}
      if (version === modification) {
        etat.textContent = "Profil enregistré.";
        if (entree()) entrer();
      }
    } catch {
      if (version === modification) etat.textContent += " Synchronisation impossible. Réessaie une fois connecté.";
    } finally {
      $("profilSauver").disabled = $("choisirPhoto").disabled = false;
    }
  };
})();
