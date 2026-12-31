(() => {
  "use strict";
  const dialog = $("classements"), choix = $("palmaresJeu"), record = $("palmaresRecord");
  const boutons = [...$("palmaresModes").querySelectorAll("button")];
  const liste = $("palmaresListe"), etat = $("palmaresEtat");
  const uid = stockageJeux.uid;
  let mode = "trophees", requete = 0, critere, titre;
  const nombre = new Intl.NumberFormat("fr-FR");
  const tous = new Option("Tous les jeux", "tous");
  choix.add(tous);
  for (const jeu of GAMES.filter(g => g.dossier && objectifsJeux[g.dossier] && paliersJeux[g.dossier]).sort((a,b)=>a.name.localeCompare(b.name,"fr")))
    choix.add(new Option(jeu.name.charAt(0).toUpperCase()+jeu.name.slice(1), jeu.dossier));

  function duree(n) {
    const h = Math.floor(n / 3600), m = Math.floor(n / 60) % 60;
    return (h ? nombre.format(h)+" h " : "") + (h || m ? m+" min " : "") + n%60+" s";
  }
  function valeur(n, jeu, mesure) {
    if (!n) return "0"+(mesure === "temps" ? " s" : "");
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
  const favoris = {
    "clash-royal": [["p2","Victoires"],["record","Trophées"],["p3","Or"],["p1","Combats"],["p4","Niveau"]],
    fish: [["p1","Prises"],["p4","Espèces"],["p2","Série"],["p3","Missions"],["record","Expérience"]],
    tetris: [["record","Lignes"],["p1","Points"],["p2","Lignes avec réserve"]],
    "survit-au-zombit": [["p0","Éliminations"],["record","Vague"],["p3","Combo"],["p1","Pièces"]],
    "gere-ton-village": [["p0","Récoltes"],["p3","Pièces"],["record","Expérience"],["p1","Cultures"],["p4","Stock"]],
    "tower-defence": [["record","Vague"],["p2","Or"],["p0","Tours"],["p3","Types de tours"],["p4","Tours améliorées"]],
    diepio: [["p2","Éliminations"],["record","Points"],["p1","Niveau"],["p3","Pièces"]],
    "jeu-de-voiture": [["record","Victoires"],["p0","Vitesse"],["p1","Pièces"],["p2","Garage"],["p3","Contre-la-montre"],["p4","Expert"]],
    "2048": [["record","Tuile maximale"],["p0","Score"],["p1","Coups"],["p2","Somme des tuiles"]],
    "geometry-dash": [["record","Progression"],["p3","Niveau"],["p0","Parcours"],["p1","Cristal"],["p2","Orbe"]]
  };
  function options() {
    record.replaceChildren();
    tous.disabled = mode === "record";
    if (mode !== "record") return;
    if (choix.value === "tous") choix.value = "2048";
    const jeu = choix.value, principal = objectifsJeux[jeu].metric;
    const types = favoris[jeu] || [["record",principal], ...paliersJeux[jeu]
      .map(([nom],i)=>["p"+i,nom]).filter(([,nom])=>nom!==principal)];
    [critere,titre] = types[0];
    for (const [id,label] of types) {
      const bouton = el("button",label);
      bouton.dataset.id = id;
      bouton.onclick = () => { critere=id; titre=label; afficher(); };
      record.append(bouton);
    }
  }
  function ligne(row, jeu, mesure) {
    const li = el("li", "", row.moi ? "monScore" : "");
    li.dataset.place = row.place;
    const nom = el("button", row.pseudo,"pseudoTop125");
    nom.onclick=()=>window.public125(row.fiche);
    if(row.ecart)nom.append(el("small",(row.ecart>0?" ↑ ":" ↓ ")+Math.abs(row.ecart)));
    if (row.moi) nom.append(el("small"," · toi"));
    li.append(el("b",["","🥇","🥈","🥉"][row.place]||"#"+row.place),nom,el("strong",valeur(row.valeur,jeu,mesure)));
    return li;
  }
  async function afficher(actualiser = false) {
    const numero = ++requete, jeu = choix.value, mesure = mode === "record" ? critere : mode;
    for (const b of boutons) {

      b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
    }
    $("champPeriode").hidden=$("periode").hidden=mode!=="trophees";
    $("semaine125").hidden=mode==="trophees";
    $("pseudo125").oninput=null;
    record.hidden = mode !== "record";
    for (const b of record.children) b.setAttribute("aria-pressed",String(b.dataset.id === mesure));
    $("mesureTop").textContent = mode === "record" ? titre : mode === "temps" ? "Temps de jeu" : "Trophées";
    $("connexionTop").hidden = !!uid || !db;
    $("palmaresEntete").hidden = $("colonnesTop").hidden = $("palmaresAide").hidden = !uid;
    $("totalClassement").textContent="Joueurs";
    liste.replaceChildren();
    $("monRang").hidden = true;$("courbe128").replaceChildren();
    $("colonnesTop").hidden=true;
    if (!uid) {
      etat.textContent = "Connecte-toi pour voir les classements et participer.";
      return;
    }
    etat.textContent = "Chargement…";
    $("palmaresAide").textContent = mode === "temps"
      ? "Le temps inclut les menus ouverts dans le jeu."
      : mode === "record" ? "Meilleur résultat enregistré sur ton compte."
      : $("periode").value==="trophees" ? "Chaque trophée compte une fois, platines inclus." : "Trophées datés obtenus pendant cette période.";
    try {
      if (!db || !navigator.onLine) throw Error();
      const inscription = await window.inscriptionClassement;
      const aJour = actualiser && uid ? await window.actualiserRecords() : true;
      if (numero !== requete) return;
      const jours=mode==="trophees"?0:Number($("sept125").value)||0;
      const etendu=jours>7||(mode==="trophees"&&$("periode").value==="annee");
      const fn=etendu?"sport_periode128":"sport_top", hebdo=mode!=="trophees"&&jours>0;
      if(hebdo)$("palmaresAide").textContent=mode==="temps"?"Temps ajouté depuis "+jours+" jours.":"Records améliorés depuis "+jours+" jours. Les autres restent à zéro.";
      const params = {proches:!!$("cercle").value,...(etendu?{jours128:jours}:{hebdo}),p_jeu:jeu,p_mesure:mode==="trophees" ? $("periode").value||mesure : mesure};
      const data = [], taille = 500;
      while (true) {
        const {data:page,error} = await db.rpc(fn,params).range(data.length,data.length+taille-1);
        if (numero !== requete) return;
        if (error || !Array.isArray(page)) throw Error();
        data.push(...page);
        if (page.length < taille) break;
      }
      $("totalClassement").textContent=nombre.format(data.length)+(data.length===1?" joueur":" joueurs");
      $("colonnesTop").hidden=!data.length;
      const moi = data.find(row=>row.moi);
      if (moi) {
        $("monRang").textContent = "Ton rang · #"+moi.place+" — "+valeur(moi.valeur,jeu,mesure);
        $("monRang").hidden = false;
        const cleProfil='places128.'+JSON.stringify(params),places=read(cleProfil,[]);
        if(places.at(-1)!==moi.place)places.push(moi.place);
        const pic=read(cleProfil+'.pic',moi.place),best=Math.min(pic,...places);
        save(cleProfil,places.slice(-24));save(cleProfil+'.pic',best);
        const avant=data[data.indexOf(moi)-1];
        $("courbe128").append(el("small","Meilleur rang observé · #"+best+(avant?" · Écart avec le précédent · "+valeur(avant.valeur-moi.valeur,jeu,mesure):"")));
        if(places.length>1){
          const c=el('canvas','');c.width=440;c.height=62;c.style.width='min(100%,440px)';c.style.display='block';
          c.setAttribute('aria-label','Rangs successifs '+places.join(', '));
          const ctx=c.getContext('2d');ctx.strokeStyle=getComputedStyle(document.body).getPropertyValue('--accent');ctx.lineWidth=3;ctx.beginPath();
          const max=Math.max(...places);places.forEach((v,i)=>ctx.lineTo(5+i*430/(places.length-1),6+50*(v-best)/Math.max(1,max-best)));ctx.stroke();$("courbe128").append(c)
        }
      }
      etat.textContent = !data.length ? "Aucun résultat pour le moment." : "";
      if (inscription?.error) etat.textContent = "Profil non synchronisé. Enregistre ton profil pour réessayer.";
      else if (!aJour) etat.textContent += " Derniers résultats en ligne.";
      const cle="rangs125."+JSON.stringify(params);
      const anciens=read(cle,{}), rangs={};
      for(const row of data)if(row.fiche){
        rangs[row.fiche]=row.place;
        if(anciens[row.fiche])row.ecart=anciens[row.fiche]-row.place;
      }
      save(cle,rangs);
      const filtre=()=>{
        const q=$("pseudo125").value.trim().toLowerCase();
        const visibles=data.filter(r=>r.pseudo.toLowerCase().includes(q));
        liste.replaceChildren(...visibles.map(row=>ligne(row,jeu,mesure)));
        $("totalClassement").textContent=q?visibles.length+" / "+data.length:nombre.format(data.length)+(data.length===1?" joueur":" joueurs");
        liste.scrollTop=0;
      };
      $("pseudo125").oninput=filtre;filtre();
      liste.scrollTop = 0;
    } catch {
      if (numero === requete) etat.textContent = "Classement indisponible. Réessaie plus tard.";
    }
  }
  if($("cercle")) $("cercle").onchange=()=>afficher();
  $("sept125").onchange=()=>afficher();
  $("periode").onchange=()=>afficher();
  function ouvrir(jeu) {
    $("pseudo125").value="";$("sept125").value="0";
    choix.value = jeu || "tous";
    $("periode").value="trophees";
    mode = jeu ? "record" : $("topDefaut")?.value || "trophees";
    if($("cercle"))$("cercle").value=$("groupeDefaut")?.value||"";
    options();
    dialog.showModal();
    dialog.scrollTop = 0;
    afficher(true);
  }
  window.voirTop=ouvrir;
  for(const id of ["topDefaut","groupeDefaut"]){
    const input=$(id);
    if(!input)continue;
    input.value=read("jeux."+id,input.value);
    input.onchange=()=>save("jeux."+id,input.value);
  }
  if($("topReglages"))$("topReglages").onclick=()=>ouvrir();
  $("ouvrirClassements").onclick = () => ouvrir();
  $("classementJeu").onclick = () => ouvrir(current && dossierJeu(current.url));
  choix.onchange = () => { options(); afficher(); };
  for (const b of boutons) b.onclick = () => {
    if (mode === b.dataset.mode) return;
    mode = b.dataset.mode;
    options();
    afficher();
  };
  window.addEventListener("message",e=>{
    if (e.origin === location.origin && e.source === $("frame").contentWindow &&
        e.data === "arcade:classements" && current && !dialog.open)
      ouvrir(dossierJeu(current.url));
  });
  $("actualiserTop").onclick = () => afficher(true);
  $("connexionTop").onclick = () => {
    dialog.close();
    $("compte").showModal();
  };
  dialog.addEventListener("close",()=>{ ++requete; });
})();
