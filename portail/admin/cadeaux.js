(() => {
  "use strict";
  const uid=stockageJeux.uid;
  if (!db || !uid) return;
  const coffre=$("coffre"), liste=$("historiqueCadeaux"), etat=$("retourCadeau");
  const jeu=$("jeuCadeau"), objet=$("objetCadeau"), nombre=$("nombreCadeau");
  const jeux=GAMES.filter(g=>g.dossier).sort((a,b)=>a.name.localeCompare(b.name,"fr"));
  const nom=id=>jeux.find(g=>g.dossier===id)?.name || id;
  const statut={attente:"En attente",recu:"Reçu",annule:"Annulé"};
  let cible, catalogue, limite=12, revision=0, occupe=false, demande;
  const format=(label,n)=>n>1?n.toLocaleString("fr-FR")+" × "+label:label;
  async function compter(){
    const {count,error}=await db.from("arcade_cadeaux").select("id",{count:"exact",head:true})
      .eq("joueur",uid).eq("statut","attente");
    if (error) return;
    $("alerteCadeaux").hidden=!count;
    $("alerteCadeaux").textContent=count===1?"1 cadeau à ouvrir":count+" cadeaux à ouvrir";
  }
  async function operation(fn){
    if (occupe) return;
    occupe=true;
    coffre.querySelectorAll("button,input,select").forEach(b=>b.disabled=true);
    etat.textContent="En cours…";
    try { await fn(); }
    catch (e) { etat.textContent=e.message || "Réessaie dans un instant."; }
    finally {
      occupe=false;
      coffre.querySelectorAll("button,input,select").forEach(b=>b.disabled=false);
      $("envoyerCadeau").disabled=!catalogue;
      compter();
    }
  }
  function afficher(g){
    const carte=el("article","",g.statut);
    carte.append(el("small",nom(g.jeu)+" · "+new Date(g.envoi).toLocaleString("fr-FR",{dateStyle:"short",timeStyle:"short"})),
      el("strong",format(g.libelle,g.quantite)),el("small",statut[g.statut]));
    if(g.message) carte.append(el("span",g.message));
    if(g.statut==="attente"){
      const action=button(cible?"Annuler l’envoi":"Récupérer",()=>{
        if(cible && !confirm("Annuler cet envoi à "+identite(cible)+" ?")) return;
        operation(async()=>{
          if(cible){
            const {error}=await db.rpc("arcade_annuler",{cadeau:g.id});
            if(error) throw Error("Ce cadeau n’est plus disponible. Actualise la liste.");
            etat.textContent="Envoi annulé.";
          } else {
            await window.recupererCadeau(g);
            etat.textContent="Cadeau reçu dans "+nom(g.jeu)+" !";
          }
          await historique();
        });
      });
      if(!cible) action.className="recevoir";
      carte.append(action);
    }
    return carte;
  }
  async function historique(){
    const n=++revision;
    const {data,error}=await db.from("arcade_cadeaux").select("*").eq("joueur",cible?.joueur||uid)
      .order("fin",{ascending:false,nullsFirst:true}).order("envoi",{ascending:false}).limit(limite+1);
    if(n!==revision) return;
    $("suiteCadeaux").hidden=!!error || data.length<=limite;
    if(error){liste.textContent="Historique indisponible.";return;}
    liste.replaceChildren(...data.slice(0,limite).map(afficher));
    if(!data.length) liste.textContent="Aucun cadeau pour le moment.";
  }
  function quantite(){
    const item=catalogue.catalog[jeu.value]?.items[objet.value];
    $("champNombre").hidden=item?.length!==3;
    nombre.value=item?.length===3?100:1;
  }
  function objets(){
    objet.replaceChildren();
    for(const [id,[titre]] of Object.entries(catalogue.catalog[jeu.value]?.items||{}))
      objet.add(new Option(titre,id));
    for(const [id,titre] of Object.entries(catalogue.skins))
      objet.add(new Option("Thème · "+(nomsCouleurs[id] || titre),id));
    quantite();
  }
  jeu.onchange=objets;
  objet.onchange=quantite;
  const identite=p=>(p.pseudo||"Sans pseudo")+" · "+p.joueur.slice(0,8);
  window.ouvrirCadeaux=async p=>{
    if(occupe || (p && uid!==ADMIN_ID)) return;
    cible=p;
    limite=12;
    etat.textContent="";
    $("titreCoffre").textContent=p?identite(p):"Mes cadeaux";
    $("outilsJoueur").hidden=!p;
    $("suiteCadeaux").hidden=true;
    liste.textContent="Chargement…";
    coffre.showModal();
    historique();
    if(!p) return;
    demande=crypto.randomUUID();
    $("refJoueur").textContent=p.joueur;
    $("motCadeau").value="";
    $("envoyerCadeau").disabled=true;
    if(!catalogue){
      const {data,error}=await db.rpc("arcade_catalogue");
      if(error){etat.textContent="Catalogue indisponible. Rouvre la fiche.";return;}
      catalogue=data;
    }
    jeu.replaceChildren();
    for(const g of jeux) if(catalogue.games.includes(g.dossier)) jeu.add(new Option(g.name,g.dossier));
    objets();
    $("envoyerCadeau").disabled=false;
  };
  $("offrir").onsubmit=e=>{
    e.preventDefault();
    if(!cible || occupe || !catalogue) return;
    const q=Number(nombre.value);
    const titre=format(objet.selectedOptions[0].textContent,q);
    if(!confirm("Offrir "+titre+" dans "+nom(jeu.value)+" à "+identite(cible)+" ?")) return;
    operation(async()=>{
      const {error}=await db.rpc("arcade_offrir",{cible:cible.joueur,jeu_id:jeu.value,
        article:objet.value,nombre:q,mot:$("motCadeau").value.trim(),demande});
      if(error && error.code!=="23505") throw Error("Envoi non confirmé. Vérifie l’historique avant de réessayer.");
      demande=crypto.randomUUID();
      $("motCadeau").value="";
      etat.textContent=error?"Envoi déjà enregistré.":"Cadeau envoyé à "+identite(cible)+".";
      await historique();
    });
  };
  $("lienCompte").onclick=()=>{
    if(!cible || !confirm("Envoyer un lien de réinitialisation à l’adresse vérifiée de "+identite(cible)+" ?")) return;
    operation(async()=>{
      const {data,error}=await db.functions.invoke("arcade-reinitialiser",{body:{joueur:cible.joueur}});
      if(error || !data?.ok) throw Error(error?.context?.status===429?"Trop de demandes. Réessaie plus tard.":
        error?.context?.status===422?"Ce compte n’a pas d’adresse vérifiée.":"Envoi impossible. Réessaie plus tard.");
      etat.textContent="Lien demandé. Le joueur choisira son nouveau mot de passe par e-mail.";
    });
  };
  coffre.addEventListener("cancel",e=>{if(occupe)e.preventDefault()});
  $("relireCadeaux").onclick=()=>{etat.textContent="";historique();compter()};
  $("suiteCadeaux").onclick=()=>{limite+=12;historique()};
  $("mesCadeaux").hidden=false;
  $("mesCadeaux").onclick=$("alerteCadeaux").onclick=()=>window.ouvrirCadeaux(null);
  compter();
  setInterval(()=>{if(!document.hidden && navigator.onLine && !current) compter()},60000);
})();
