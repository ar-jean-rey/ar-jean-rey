function adminStatus(s) {
  $("adminStatus").textContent = s;
}
function editGame(g = {}) {
  let f = $("gameForm");
  f.reset();
  for (let k of ["id", "name", "url", "cat", "device", "controls"])
    f.elements[k].value = g[k] ?? (k === "device" ? "unknown" : "");
  f.elements.hidden.checked = !!g.hidden;
  f.elements.fresh.checked = !!g.fresh;
  f.hidden = false;
  f.scrollIntoView({ block: "nearest" });
  f.elements.name.focus();
}
function renderAdminGames() {
  let q = norm($("adminSearch").value),
    v = $("adminView").value;
  $("adminCounts").textContent =
    `${adminRows.filter((g) => !g.hidden && !g.deleted_at).length} visibles, ${adminRows.filter((g) => g.hidden && !g.deleted_at).length} masqués, ${adminRows.filter((g) => g.deleted_at).length} corbeille`;
  let rows = adminRows.filter(
    (g) =>
      (v === "trash"
        ? !!g.deleted_at
        : v === "hidden"
          ? g.hidden && !g.deleted_at
          : !g.deleted_at) && norm(g.name + " " + g.cat).includes(q),
  );
  $("adminGames").replaceChildren(
    ...rows.map((g) => {
      let a = el("article", "", "adminItem");
      a.append(
        el("strong", g.name),
        el(
          "p",
          g.cat +
            ", " +
            (g.deleted_at ? "Corbeille" : g.hidden ? "Masqué" : "Visible"),
        ),
      );
      let actions = el("div", "", "adminToolbar");
      if (g.deleted_at) {
        actions.append(
          button("Restaurer", () => changeGame(g, { deleted_at: null })),
          button("Supprimer définitivement", () => {
            if (confirm("Supprimer définitivement " + g.name + " ?"))
              changeGame(g, null);
          }),
        );
      } else {
        actions.append(
          button("Modifier", () => editGame(g)),
          button(g.maintenance?"Rouvrir":"Maintenance",()=>changeGame(g,{maintenance:!g.maintenance})),
          button(g.hidden ? "Afficher" : "Masquer", () =>
            changeGame(g, { hidden: !g.hidden }),
          ),
          button("Supprimer", () => {
            if (confirm("Déplacer " + g.name + " dans la corbeille ?"))
              changeGame(g, { deleted_at: new Date().toISOString() });
          }),
        );
      }
      a.append(actions);
      return a;
    }),
  );
  if (!rows.length)
    $("adminGames").append(el("p", "Aucun jeu dans cette vue."));
}
async function changeGame(g, patch) {
  let query = patch
    ? db.from("games").update(patch)
    : db.from("games").delete();
  let { data, error } = await query.eq("id", g.id).select("id");
  if (error || !data?.length)
    return adminStatus(error?.message || "Action refusée");
  await fetchGames();
  await refreshAdmin();
  adminStatus("Modification enregistrée.");
}
function basculerLibre(actif) {
  modeLibre = actif;
  $("quitterLibre").hidden = !actif;
  $("toutOuvrir").textContent = actif ? "Quitter le mode libre" : "Tout débloquer";
  $("toutOuvrir").setAttribute("aria-pressed", String(actif));
  $("aGagner").checked = false;
  $("rechercheTrophees").value = "";
}
$("quitterLibre").onclick = () => basculerLibre(false);
$("toutOuvrir").onclick = async () => {
  const b = $("toutOuvrir");
  b.disabled = true;
  try {
    if (!modeLibre) {
      const {data,error} = await db.auth.getUser();
      if (error || data.user?.id !== ADMIN_ID || stockageJeux.uid !== ADMIN_ID)
        return adminStatus("Connexion admin requise.");
    }
    basculerLibre(!modeLibre);
    $("admin").close();
    if (modeLibre) $("mathProgressHome").click();
  } catch {
    adminStatus("Connexion impossible. Réessaie.");
  } finally { b.disabled = false; }
};
async function afficherAdministration() {
  if (!db) return adminStatus("Supabase indisponible");
  let { data } = await db.auth.getUser();
  let allowed = data.user?.id === ADMIN_ID;
  $("login").hidden = allowed;
  $("inbox").hidden = !allowed;
  if (!allowed) basculerLibre(false);
  if (!allowed) return adminStatus(data.user ? "Compte non autorisé" : "");
  Promise.resolve(db.rpc("club",{action:"bilan"})).then(({data:d})=>{
    if(d)$("activiteAdmin").textContent=d.presents+" en ligne · "+d.salons+" salons · "+d.visiteurs+" joueurs connectés sur 7 jours"
  }).catch(()=>{});
  pilotage();
  chargerAide();
  let c = await db
    .from("catalog_config")
    .select("ready")
    .eq("id", 1)
    .maybeSingle();
  if (!c.data?.ready) {
    $("catalog").hidden = true;
    return adminStatus("Catalogue indisponible. Vérifie la configuration Supabase.");
  }
  let { data: rows, error: ge } = await db
    .from("games")
    .select("*")
    .order("name");
  if (ge) return adminStatus(ge.message);
  adminRows = rows.filter(jeuDisponible);
  renderAdminGames();
  let { data: items, error } = await db
    .from("suggestions")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) return adminStatus(error.message);
  $("suggestions").replaceChildren(
    ...items
      .map(x=>x.type==="Bug" && x.message.startsWith("[Compte] ") ? {...x,type:"Bug de compte",message:x.message.slice(9)} : x)
      .filter(
        (x) => !$("adminFilter").value || x.type === $("adminFilter").value,
      )
      .map((x) => {
        let a = el("article", "", "adminItem");
        a.append(el("strong", x.type + " — " + x.pseudo), el("p", x.message));
        let s = document.createElement("select");
        for (let v of ["En attente", "En cours", "Terminé", "Archivé"])
          s.add(new Option(v, v));
        s.value = x.status || "En attente";
        s.onchange = async () => {
          let { error } = await db
            .from("suggestions")
            .update({ status: s.value })
            .eq("id", x.id);
          if (error) adminStatus(error.message);
        };
        a.append(
          s,
          button("Supprimer", async () => {
            if (confirm("Supprimer cette suggestion ?")) {
              let { error } = await db
                .from("suggestions")
                .delete()
                .eq("id", x.id);
              if (error) adminStatus(error.message);
              else refreshAdmin();
            }
          }),
        );
        return a;
      }),
  );
}
document.querySelectorAll("[data-tab]").forEach(
  (b) =>
    (b.onclick = () => {
      document.querySelectorAll("[data-tab]").forEach(t=>t.setAttribute("aria-pressed",String(t===b)));
      $("conseil129").textContent=({
        direct:"Regarde les connexions, les salons et les signalements. Programme aussi la maintenance et les fêtes.",
        catalog:"Organise le catalogue ou lance le mode libre pour essayer les jeux.",
        profilsAdmin:"Trouve un joueur pour gérer son compte, lui offrir un cadeau ou laisser un mémo privé.",
        messages:"Trie les idées et les bugs envoyés par les joueurs.",
        options:"Choisis le décor et vérifie le calendrier ou les notifications."
      })[b.dataset.tab];
      for (let id of ["catalog", "messages", "options", "profilsAdmin","direct"])
        $(id).hidden = id !== b.dataset.tab;
      if(b.dataset.tab==="direct")window.actualiserActifs();
      if(b.dataset.tab==="profilsAdmin") chargerProfils();
    }),
);
$("adminSearch").oninput = renderAdminGames;
$("adminView").onchange = renderAdminGames;
$("addGame").onclick = () => editGame();
$("cancelGame").onclick = () => ($("gameForm").hidden = true);
$("login").onsubmit = async (e) => {
  e.preventDefault();
  if (!db) return;
  let { error } = await db.auth.signInWithPassword(
    Object.fromEntries(new FormData(e.target)),
  );
  adminStatus(error ? "Connexion refusée" : "");
  if (!error) {
    e.target.reset();
    await fetchGames();
    refreshAdmin();
  }
};
$("logout").onclick = async () => {
  await db.auth.signOut();
  apercuSaison = null;
  applySeason();
  $("gameForm").hidden = true;
  await fetchGames();
  refreshAdmin();
};
$("adminFilter").onchange = refreshAdmin;
$("gameForm").onsubmit = async (e) => {
  e.preventDefault();
  let f = e.target,
    v = Object.fromEntries(new FormData(f));
  if (!v.url.startsWith("https://")) return adminStatus("URL HTTPS requise");
  let row = {
    name: v.name.trim(),
    url: v.url.trim(),
    cat: v.cat.trim(),
    device: v.device,
    controls: v.controls,
    hidden: f.elements.hidden.checked,
    fresh: f.elements.fresh.checked,
  };
  let query = v.id
    ? db.from("games").update(row).eq("id", v.id)
    : db.from("games").insert(row);
  let { data, error } = await query.select("id");
  if (error || !data?.length)
    return adminStatus(error?.message || "Enregistrement refusé");
  f.hidden = true;
  await fetchGames();
  await refreshAdmin();
  adminStatus("Jeu enregistré");
};


async function gererCompte(body){
  const {data,error}=await db.functions.invoke("arcade-comptes",{body});
  if(!error&&data?.ok)return;
  const code=error?.context?.status;
  throw Error(({403:"Accès réservé à l’administrateur.",404:"Compte introuvable.",409:"Ce compte existe déjà.",429:"Trop de demandes. Réessaie plus tard."})[code]||"Opération impossible. Actualise les profils et réessaie.");
}
$("creationCompte").onsubmit=async e=>{
  e.preventDefault();
  const champ=$("mailInvitation"),email=champ.value.trim(),b=$("inviterCompte");
  if(b.disabled||!champ.reportValidity()||!confirm("Créer le compte et envoyer une invitation à "+email+" ?"))return;
  b.disabled=true;
  try{
    await gererCompte({action:"inviter",email});
    champ.value="";$("filtreProfil").value="";
    adminStatus("Invitation envoyée. Le joueur choisira son mot de passe.");
    await chargerProfils();
  }catch(err){adminStatus(err.message)}finally{b.disabled=false}
};
async function supprimerCompte(ligne,b){
  const code="SUPPRIMER "+ligne.joueur.slice(-6);
  const confirmation=prompt("Supprimer définitivement "+(ligne.pseudo||"ce compte sans pseudo")+" ?\n"+ligne.joueur+
    "\nLes sauvegardes en ligne, trophées et liens d’amitié seront effacés. Cette action est irréversible.\nTape "+code+" pour confirmer.");
  if(confirmation===null)return;
  if(confirmation!==code)return adminStatus("Confirmation incorrecte. Compte conservé.");
  b.disabled=true;
  try{
    await gererCompte({action:"supprimer",joueur:ligne.joueur,confirmation});
    adminStatus("Compte supprimé.");await chargerProfils();
  }catch(err){adminStatus(err.message)}finally{b.disabled=false}
}

let lectureAnnuaire=0;
$("admin").addEventListener("close",()=>{
  lectureAnnuaire++;
  $("listeProfils").replaceChildren();
  $("filtreProfil").oninput=null;
  $("filtreProfil").value=$("mailInvitation").value="";
  $("profilsAdmin").hidden=true;
});
async function chargerProfils(){
  const numero=++lectureAnnuaire;
  const zone=$("listeProfils");
  zone.textContent="Chargement…";
  const {data,error}=await db.rpc("arcade_annuaire");
  if(numero!==lectureAnnuaire||!$("admin").open)return;
  if(error) {zone.textContent="Annuaire indisponible. Réessaie.";return;}
  function afficher(){
    const filtre=norm($("filtreProfil").value);
    zone.replaceChildren();
    for(const ligne of data){
      if(!norm(ligne.pseudo+" "+ligne.joueur+" "+(ligne.email||"")).includes(filtre)) continue;
      const carte=el("article","","adminItem"), nom=document.createElement("input");
      nom.maxLength=24; nom.value=ligne.pseudo;
      nom.placeholder="Pseudo"; nom.setAttribute("aria-label","Pseudo");
      const valider=button("Enregistrer",async()=>{
        valider.disabled=true;
        const {error}=await db.rpc("arcade_modifier_profil",{joueur:ligne.joueur,pseudo:nom.value.trim(),avatar:null});
        valider.disabled=false;
        if(error) return adminStatus(error.message);
        ligne.pseudo=nom.value.trim();
        adminStatus("Profil mis à jour.");
      });
      const ouvrir=button("Cadeaux et compte",()=>window.ouvrirCadeaux(ligne));
      ouvrir.className="gestionJoueur";
      carte.append(el("strong",ligne.email||"Sans adresse"),el("small",(ligne.confirme?"E-mail confirmé":"En attente")+" · "+new Date(ligne.creation).toLocaleDateString("fr")),el("small",ligne.joueur),nom,valider,ouvrir,button("Jeu et messages",()=>ouvrirModeration132(ligne)));
      window.gererSalons?.(ligne,carte);window.gestion127?.(ligne,carte);
      if(ligne.joueur!==ADMIN_ID){
        const del=button("Supprimer le compte",()=>supprimerCompte(ligne,del));
        del.className="dangerCompte";carte.append(del);
      }
      zone.append(carte);
    }
    if(!zone.children.length) zone.textContent="Aucun profil trouvé.";
  }
  $("filtreProfil").oninput=afficher;
  afficher();
}

// Tests du catalogue après chargement des trophées.
{
  const liste = GAMES.filter(g => g.dossier).sort((a,b) => a.name.localeCompare(b.name,"fr"));
  for (const g of liste) $("jeuEssai").add(new Option(g.name,g.dossier));
  $("essaiDate").onchange = () => {
    const champ=$("essaiDate");
    $("transition").replaceChildren();
    if(!champ.valueAsDate)return;
    const [y,m,d]=champ.value.split("-").map(Number);
    for(const n of [-1,0,1]){
      const jour=new Date(y,m-1,d+n,12);
      const fete=SEASONS[automaticSeason(jour)];
      $("transition").append(el(n===0?"strong":"span",jour.toLocaleDateString("fr-BE")+" · "+fete.icon+" "+fete.name));
    }
  };
  $("jeuEssai").onchange = () => {
    const choix = $("defiEssai");
    choix.replaceChildren();
    for (const [metal, , critere] of tropheesJeu($("jeuEssai").value))
      choix.add(new Option(metal + " — " + critere));
  };
  $("jeuEssai").onchange();
  $("essaiNotification").onclick = () => {
    const avis=$("notificationEssai");
    avis.hidden=false;
    avis.textContent="🏆 Aperçu · "+$("jeuEssai").selectedOptions[0].textContent+" · "+$("defiEssai").value;
    clearTimeout(avis.timer);
    avis.timer=setTimeout(()=>{avis.hidden=true},5500);
  };
  $("rapportJeux").ontoggle = async () => {
    if (!$("rapportJeux").open) return;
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
}

async function chargerAide(){
  const zone=$("demandesAide"), statut=$("statutAide");
  const {data,error}=await db.from("arcade_aide").select("*").is("traite",null).order("cree",{ascending:false});
  if(error){statut.textContent="Demandes indisponibles.";return;}
  $("titreAide").textContent="Mots de passe · "+data.length+" en attente";
  zone.replaceChildren();
  if(!data.length){statut.textContent="Aucune demande en attente.";return;}
  $("aideAdmin").open=true;
  const {data:profils}=await db.rpc("arcade_profils");
  const selection=new URL(location.href).searchParams.get("aide");
  statut.textContent="";
  for(const d of data.sort((a,b)=>Number(b.id===selection)-Number(a.id===selection))){
    const nom=profils?.find(p=>p.joueur===d.joueur)?.pseudo || "Sans pseudo";
    const carte=el("article","","adminItem");
    const titre=nom+" · "+d.joueur.slice(0,8);
    const message=el("small",new Date(d.cree).toLocaleString("fr-FR")+" · "+
      ({envoyee:"Alerte envoyée",erreur:"Échec de l’alerte",inactif:"Alerte e-mail non configurée"}[d.alerte]||"En attente"));
    const action=async envoyer=>{
      if(!confirm((envoyer?"Envoyer un lien de réinitialisation à ":"Classer la demande de ")+titre+" ?")) return;
      lien.disabled=fin.disabled=true;
      try {
        if(envoyer){
          const {data,error}=await db.functions.invoke("arcade-reinitialiser",{body:{joueur:d.joueur}});
          if(error || !data?.ok) throw Error("Envoi impossible. Réessaie plus tard.");
        }
        const {error}=await db.rpc("arcade_terminer_aide",{demande:d.id});
        if(error) throw Error(envoyer?"Lien demandé. Classe la demande manuellement.":"Impossible de classer la demande.");
        await chargerAide();
        statut.textContent=envoyer?"Lien demandé pour "+titre+".":"Demande classée.";
      }catch(e){message.textContent=e.message;}
      finally {lien.disabled=fin.disabled=false;}
    };
    const lien=button("Envoyer le lien",()=>action(true)),fin=button("Classer",()=>action(false));
    carte.append(el("strong",titre),message,lien,fin);
    zone.append(carte);
  }
}
$("majAide").onclick=chargerAide;

async function pilotage(acte="bilan",params={}){
  const bouton=$("maintenance"),etat=$("etatProgramme");
  const {data,error}=await db.rpc("pilotage",{acte,...params});
  if(error||!data){etat.textContent=error?.message||"Tableau indisponible";return}
  const {jours,programme:p,journal,alertes}=data;
  const max=Math.max(1,...jours.map(j=>j.total));
  $("semaineAdmin").replaceChildren(...jours.map(j=>{
    const col=el("div"),bar=el("div");
    bar.style.height=2+j.total/max*72+"px";
    col.append(el("strong",String(j.total)),bar,el("small",j.jour.slice(5).split("-").reverse().join("/")));
    return col
  }));
  bouton.disabled=false;
  bouton.textContent=p.maintenance?"Rouvrir les jeux":"Activer la maintenance";
  bouton.onclick=()=>{if(p.maintenance||confirm("Bloquer les nouveaux lancements et salons ? Les parties en cours pourront finir."))pilotage(p.maintenance?"ouvrir":"fermer")};
  const menu=$("progFete");
  menu.replaceChildren(...Object.entries(SEASONS).filter(([k])=>k!=="classic").map(([k,v])=>new Option(v.icon+" "+v.name,k)));
  const date=d=>new Date(d).toLocaleString("fr-BE");
  etat.textContent=p.fete?(Date.parse(p.fin)<=Date.now()?"Terminé · ":"")+(SEASONS[p.fete]?.name||p.fete)+" · "+date(p.debut)+" → "+date(p.fin):"Aucune fête programmée";
  $("progAnnuler").disabled=!p.fete;
  $("progAnnuler").onclick=()=>pilotage("annuler");
  $("progValider").onclick=()=>{
    const a=new Date($("progDebut").value),b=new Date($("progFin").value);
    if(!(a<b&&b>Date.now())){etat.textContent="Vérifie les deux dates.";return}
    if(!p.fete||confirm("Remplacer la programmation actuelle ?"))pilotage("programmer",{evenement:menu.value,depart:a.toISOString(),arrivee:b.toISOString()})
  };
  $("traces").replaceChildren(...(journal||[]).map(j=>el("p",date(j.date_action)+" · "+j.libelle)));
  $("anomalies").replaceChildren(...(alertes||[]).map(j=>el("p",(games.find(g=>g.dossier===j.game)?.name||j.game)+" · "+j.total)));
  if(!alertes?.length)$("anomalies").textContent="Aucune anomalie détectée";
  if(acte!=="bilan")lireDecor()
}

// Consultation ponctuelle, déclenchée depuis la fiche d'un compte.
function ouvrirModeration132(profil){
  if (stockageJeux.uid!==ADMIN_ID || !$("admin").open) return;
  const fenetre=el("dialog","","revue132");
  const titre=el("h2",profil.pseudo||"Joueur");
  titre.id="titreRevue132";
  fenetre.setAttribute("aria-labelledby",titre.id);
  const jeu=el("p",""),etat=el("p",""),fil=el("div","","messages127");
  etat.setAttribute("role","status");
  const fin=button("Fermer",()=>fenetre.close());
  const entete=el("div","","enteteMenu");
  entete.append(titre,fin);
  const nav=el("div","","boutons132");
  let numero=0,volet="jeu",avant=null;
  const onglets=new Map();
  for(const [id,nom] of [["jeu","Jeu en cours"],["amis","Entre amis"],["equipe","Équipe"]]){
    const b=button(nom,()=>charger(id));
    onglets.set(id,b);nav.append(b);
  }
  const anciens=button("Plus anciens",()=>charger(volet,avant));
  const actualiser=button("Actualiser",()=>charger(volet));
  const bas=el("div","","boutons132");
  bas.append(anciens,actualiser);
  fenetre.append(entete,el("small","Modération · Chaque consultation est enregistrée."),jeu,nav,etat,fil,bas);
  document.body.append(fenetre);
  const quitter=()=>fenetre.close();
  $("admin").addEventListener("close",quitter);
  fenetre.onclose=()=>{
    ++numero;
    $("admin").removeEventListener("close",quitter);
    fenetre.remove();
  };
  fenetre.showModal();
  async function charger(type,curseur=null){
    const appel=++numero;
    volet=type;
    for(const [k,b] of onglets)b.setAttribute("aria-pressed",String(k===type));
    if(!curseur)fil.replaceChildren();
    fil.hidden=!fil.childElementCount;
    anciens.hidden=true;
    actualiser.disabled=true;
    etat.textContent="Chargement…";
    jeu.textContent="";
    try{
      const {data,error}=await db.rpc("moderation132",{p_compte:profil.joueur,volet:type,avant:curseur});
      if(appel!==numero||!fenetre.open)return;
      if(error||!data)throw Error();
      const actif=games.find(g=>g.dossier&&g.dossier===data.jeu);
      jeu.textContent=actif?"En jeu · "+actif.name:"Aucun jeu détecté";
      if(type==="jeu"){
        etat.textContent="Présence des 75 dernières secondes. Les jeux externes ne sont pas suivis.";
        return;
      }
      const page=data.messages.slice(0,60);
      for(const m of page){
        const bloc=el("article","",m.sortant?"mien":"autre");
        const qui=type==="equipe"?(m.auteur||"Joueur")+" → "+m.equipe:
          m.sortant?titre.textContent+" → "+m.autre:m.autre+" → "+titre.textContent;
        bloc.append(el("small",qui+" · "+new Date(m.instant).toLocaleString("fr-BE")),el("div",m.message));
        fil.append(bloc);
      }
      fil.hidden=!fil.childElementCount;
      if(!curseur)fil.scrollTop=0;
      avant=page.at(-1)?.curseur;
      anciens.hidden=data.messages.length<=60;
      etat.textContent=fil.hidden?"Aucun message sur 30 jours.":"30 derniers jours · Du plus récent au plus ancien";
    }catch{
      if(appel!==numero)return;
      etat.textContent="Consultation indisponible. Réessaie.";
      anciens.hidden=!curseur;
    }finally{
      if(appel===numero)actualiser.disabled=false;
    }
  }
  charger("jeu");
}
