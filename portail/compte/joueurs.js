(() => {
  const s = stockageJeux;
  const entree = () => document.body.classList.contains("avantProfil");
  const panneau = $("fiche");
  function entrer() {
    $("aideProfil").hidden=true;
    $("profilSauver").hidden=false;
    $("inscriptionProfil").hidden=$("creerProfil").hidden=true;
    $("nouveauSecret").value="";
    document.body.classList.remove("avantProfil");
    window.tendancesJeux?.();
    panneau.close();
    $("titreProfil").textContent = "Profil";
    $("choisirBanniere").hidden=false;
    $("profilSauver").textContent = "Enregistrer";
    $("compteEntree").hidden = !!s.uid || !db;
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
      const cible = games.find(g => !g.hidden && !g.deleted_at && (dossierJeu(g.url) === id || (id==="subway" && g.cls==="subway")));
      if (cible) salon ? openGame(cible) : presenter(cible);
    }
  }
  panneau.addEventListener("cancel", e => { if (entree()) e.preventDefault(); });
  panneau.addEventListener("close", () => { if (entree() && !panneau.open) panneau.showModal(); });
  $("compteEntree").hidden = !db;
  $("compteEntree").textContent = s.uid ? "Changer de compte" : "Se connecter";
  $("compteEntree").onclick = () => $("compte").showModal();
  $("formProfil").onsubmit=e=>{
    e.preventDefault();
    const bouton=s.uid ? $("profilSauver") : $("creerProfil");
    if(!bouton.hidden&&!bouton.disabled)bouton.click();
  };
  $("ouvrirProfil").onclick=()=>{
    resume();
    $("fiche").showModal();
  };
  $("voirCompte").onclick = () => $("compte").showModal();
  const cleAttente="profilEnAttente";
  let attente=s.uid ? read(cleAttente,null) : null;
  const profil = s.uid ? attente?.profil || read("profilPublic", {}) || {} : {};

  function resume(){
    if($("pseudoHaut")){
      const publicProfile=s.uid ? attente?.profil || read("profilPublic",{})||{} : {};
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
    $("nomProfil").textContent=$("monPseudo").value.trim() || (entree()?"Ton pseudo":"Joueur connecté");
    if (typeof modeLibre !== "undefined" && modeLibre) {
      const ids = Object.keys(objectifsJeux);
      return;
    }
    const records=Object.entries(read("math.v71.progress",{})).filter(([id])=>Object.hasOwn(objectifsJeux,id));
    const listes=records.map(([id,r])=>tropheesJeu(id,r));
    const n=listes.flat().filter(t=>t[3]).length,m=listes.filter(l=>l.every(t=>t[3])).length;
    const obtenus=listes.flat().filter(t=>t[3]);
    const niveau=1+Math.floor(n/10);
    const carte=$("carteProfil");

    $("palierProfil").textContent="Niveau "+niveau;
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
    $("boutique").replaceChildren(...offres.map(([k,label,prix,seuil])=>{
      const acquis=achats.includes(k)||niveau>=seuil;
      const b=button(label+" · "+(acquis?"Équiper":seuil?"Niveau "+seuil:prix+" pièces"),()=>{
        if(!acquis&&!save("couleursProfil",[...achats,k]))return;if(!acquis)window.achat128?.(label,prix);
        $("banniere").value=k;$("banniere").onchange();modifier();resume()
      });
      b.dataset.fond=k;
      b.type="button";b.disabled=!acquis&&(!!seuil||solde<prix);
      const o=$("banniere").querySelector('option[value="'+k+'"]');
      if(o){
        o.disabled=!acquis;
        o.textContent=acquis?label:label+" · "+(seuil?"niveau "+seuil:prix+" pièces");
      }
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
  let profilDistant, synchro;
  const badge=$("syncProfil");
  function statut(message){
    etat.textContent=message;
    badge.hidden=!attente;
    badge.textContent=attente ? message+" · Réessayer" : "";
    $("retenterProfil").hidden=!attente;
  }
  const normaliser=p=>JSON.stringify([p?.pseudo,p?.banniere||"aurore",p?.photo]);
  async function lireServeur(){
    const {data,error}=await db.from("math_v71_saves").select("snapshot,updated_at")
      .eq("user_id",s.uid).eq("game","profil").maybeSingle();
    if(error)throw error;
    return data;
  }
  function terminerEnvoi(tache,ligne){
    if(attente!==tache)return;
    const copie=read(cleAttente,null);
    if(copie&&copie.id!==tache.id)throw Error("Autre onglet");
    profilDistant=ligne;
    if(save("profilPublic",ligne.snapshot))save(cleAttente,null);
    attente=null;
    try{localStorage.removeItem("arcade.inscription."+s.uid)}catch{}
    statut("Profil synchronisé.");
    resume();
  }
  function envoyer(interactif=false){
    if(synchro)return synchro;
    if(!attente||!s.uid)return Promise.resolve({});
    if(!db){statut("Connexion indisponible. Recharge la page.");return Promise.resolve({})}
    const tache=attente,version=modification;
    synchro=(async()=>{
      try{
        const ligne=await lireServeur();
        if(tache!==attente)return {};
        if(normaliser(ligne?.snapshot)===normaliser(tache.profil)){
          terminerEnvoi(tache,ligne);return {}
        }
        if(ligne && ligne.updated_at!==tache.base){
          if(!interactif)throw Error("Conflit");
          if(!confirm("Le profil en ligne a changé. Envoyer ta copie de cet appareil à la place ?")){
            if(!confirm("Charger la version en ligne et retirer tes changements en attente ? Annuler garde les deux versions."))throw Error("Conflit");
            terminerEnvoi(tache,ligne);
            if(version===modification)afficherProfil(ligne.snapshot);
            return {}
          }
        }
        const table=db.from("math_v71_saves");
        const values={snapshot:tache.profil,updated_at:new Date().toISOString()};
        const requete=ligne ? table.update(values).eq("user_id",s.uid).eq("game","profil").eq("updated_at",ligne.updated_at)
          : table.insert({...values,user_id:s.uid,game:"profil"});
        const {data,error}=await requete.select("snapshot,updated_at").maybeSingle();
        if(error||!data)throw error||Error("Conflit");
        terminerEnvoi(tache,data);
        return {};
      }catch(error){
        if(tache===attente)statut(error.message==="Conflit"?"Deux versions du profil.":"Profil en attente de synchronisation.");
        return {error};
      }finally{synchro=null}
    })();
    window.inscriptionClassement=synchro;
    return synchro;
  }
  badge.onclick=$("retenterProfil").onclick=()=>envoyer(true);
  window.addEventListener?.("online",()=>envoyer());
  window.addEventListener?.("focus",()=>envoyer());
  if(attente)statut("Profil en attente de synchronisation.");
  async function chargerProfil() {
    if (!db || !s.uid) return;
    if(attente)return envoyer();
    try {
      const data=await lireServeur();
      if(attente||modification)return;
      profilDistant=data;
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

        save("profilPublic",fiche());
        resume();
      }
    } catch {
      if (!modification) etat.textContent = "Profil local affiché. Synchronisation indisponible.";
    }
  }
  afficherProfil(profil);

  if (entree()) {
    panneau.showModal();
    if (!s.uid && !db) $("compteEntree").focus();
    else if (profil.pseudo && !photo) $("choisirPhoto").focus({preventScroll:true});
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
    $("choisirBanniere").hidden=entree();
    $("editionProfil").hidden=!db&&!s.uid;
    const inscription = !s.uid && !!db && entree();
    champs.hidden = creation.hidden = !inscription;
    $("profilSauver").hidden = !s.uid;
    $("aideProfil").hidden = !!s.uid;
    if (s.uid) return;
    $("titreProfil").textContent = "Créer un compte";
    $("aideProfil").textContent = "51 jeux en solo ou entre amis. Crée ton compte pour jouer. Les autres joueurs voient ton pseudo et tes résultats. Utilise une image que tu peux partager.";
    if (!db) {
      $("titreProfil").textContent = "Connexion indisponible";
      $("aideProfil").textContent = "Vérifie ta connexion Internet puis réessaie.";
      $("compteEntree").hidden = false;
      $("compteEntree").textContent = "Réessayer";
      $("compteEntree").onclick = () => location.reload();
    }
  }
  proposerInscription();
  window.ouvrirInscription=()=>{
    if(s.uid||!db)return;
    if(!panneau.open)panneau.showModal();
    proposerInscription();
    $("monPseudo").focus();
  };
  creation.onclick=async()=>{
    if(creation.disabled||!db||s.uid)return;
    if(importEnCours){etat.textContent="Attends la fin du chargement de l’image.";return}
    const profile=fiche(),mail=$("nouvelEmail"),secret=$("nouveauSecret");
    if(!profile.pseudo.replace(/[\u200B-\u200F\u2060\uFEFF]/g,"").trim()){
      etat.textContent="Choisis un pseudo.";$("monPseudo").focus();return
    }
    if(!mail.reportValidity()){etat.textContent="Indique une adresse e-mail valide.";return}
    if(!secret.reportValidity()){etat.textContent="Choisis au moins 8 caractères.";return}
    if(!profile.photo||importEnCours){etat.textContent="Choisis une photo ou un dessin.";$("choisirPhoto").focus();return}
    const controls=[...panneau.querySelectorAll("button,input,select")].filter(b=>!b.disabled);
    controls.forEach(b=>b.disabled=true);
    const compteur='arcade.inscriptions139';
    try{
      const essais=JSON.parse(localStorage.getItem(compteur)||'[]').filter(t=>t>Date.now()-600000);
      if(essais.length>=5){
        controls.forEach(b=>b.disabled=false);etat.textContent='Trop de tentatives sur cet appareil. Patiente 10 minutes.';return
      }
      localStorage.setItem(compteur,JSON.stringify([...essais,Date.now()]));
    }catch{}
    window.inscriptionEnCours=true;
    etat.textContent="Création du compte…";
    try{
      const {data,error}=await db.auth.signUp({email:mail.value.trim(),password:secret.value,options:{data:{pseudo:profile.pseudo}}});
      if(error)throw error;
      if(data.user?.id&&data.user.identities?.length!==0){
        try{localStorage.setItem("arcade.inscription."+data.user.id,JSON.stringify({profil:profile,expire:Date.now()+86400000}))}catch{}
      }
      if(data.session){location.reload();return}
      $("connexion").elements.email.value=mail.value.trim();
      $("compte").showModal();
      $("etatCompte").textContent="Essaie de te connecter ou demande de l’aide à l’admin.";
      $("connexion").elements.password.focus();
    }catch(e){
      etat.textContent=e.status===429?"Attends un peu avant de réessayer.":e.code==="weak_password"?"Choisis un mot de passe plus fort.":"Création impossible. Vérifie ton adresse ou connecte-toi.";
    }finally{
      secret.value="";window.inscriptionEnCours=false;controls.forEach(b=>b.disabled=false)
    }
  };
  let verification=false;
  $("profilSauver").onclick = async () => {
    if (!s.uid || importEnCours) return;
    if (entree()) {
      if (verification) return;
      verification=true;
      etat.textContent="Vérification de la connexion…";
      try {
        const session = await verifierCompte();
        if (!session?.data?.user || session.error || session.data.user.id !== s.uid) {
          etat.textContent="Connexion requise. Reconnecte-toi pour jouer.";
          if(db && !$("compte").open) $("compte").showModal();
          if(!db) { $("compteEntree").hidden=false; $("compteEntree").textContent="Réessayer"; $("compteEntree").onclick=()=>location.reload(); }
          return;
        }
        if(window.pret139 && !(await window.pret139())){etat.textContent="Consulte le centre d’aide avant de jouer.";return}
        etat.textContent="";
      } catch {
        etat.textContent="Vérifie ta connexion puis réessaie.";
        return;
      } finally { verification=false; }
    }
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
    if(window.profil139?.(snapshot,profilDistant?.snapshot)===false){etat.textContent="Modifie ton pseudo ou consulte les mesures dans Aide.";return}
    if(synchro){
      if(attente && entree() && read(cleAttente,null)?.id===attente.id &&
         normaliser(attente.profil)===normaliser(snapshot) && save("profilPublic",snapshot)){
        entrer();
      }else statut("Envoi en cours. Réessaie dans un instant.");
      return
    }
    ++modification;
    if (!attente && profilDistant && normaliser(profilDistant.snapshot)===normaliser(snapshot)){
      if(entree())entrer();
      statut("Profil à jour.");return
    }
    const tache={profil:snapshot,base:attente?attente.base:profilDistant?.updated_at,id:Date.now()+"-"+Math.random()};
    const durable=save(cleAttente,tache);
    attente=tache;
    const local=save("profilPublic",snapshot);
    resume();
    statut("Profil en attente de synchronisation.");
    if(durable && local && entree())entrer();
    $("profilSauver").disabled=$("choisirPhoto").disabled=true;
    try{
      await envoyer();
      if(!attente && entree())entrer();
      if(!durable && attente)statut("Enregistrement impossible. Garde cette page ouverte.");
    }finally{
      $("profilSauver").disabled=$("choisirPhoto").disabled=false;
    }
  };
})();
