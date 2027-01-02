const ADMIN_ID = "2a5cdc8d-8e86-4b50-9dfc-f3666cb3a95f";
let catalogReady = false,
  adminRows = [];
const jeuDisponible = g => !/\/jeux\/(brise|geode|veille)(?:[/?#]|$)/i.test(g.url);
async function fetchGames() {
  if (!db) return;
  try {
    let c = await db
      .from("catalog_config")
      .select("ready")
      .eq("id", 1)
      .maybeSingle();
    let { data, error } = await db.from("games").select("*");
    if (error) throw error;
    if (c.error) throw c.error;
    data = data.filter(jeuDisponible);
    if (c.data?.ready) {
      catalogReady = true;
      games = data.filter((g) => !g.hidden && !g.deleted_at).map(jeuCatalogue);
      for (const jeu of GAMES.filter(g=>g.places))
        if(!data.some(row=>row.url===jeu.url)) games.push({...jeu,device:"both"});
      render();
    } else {
      catalogReady = false;
      let by = new Map(GAMES.map((g) => [g.url, g]));
      data.forEach((g) => by.set(g.url, { ...by.get(g.url), ...g }));
      games = [...by.values()].map(jeuCatalogue);
      render();
    }
  } catch {
    toast("Catalogue indisponible");
  }
}
let modeLibre = false;

// Les scripts classiques partagent des définitions. Respecter l’ordre des dépendances.
const scriptsCharges = new Map();
function chargerModule(fichier){
  if(!scriptsCharges.has(fichier)){
    const script=document.createElement("script");
    script.src=new URL(fichier+"?v=140",document.baseURI).href;
    scriptsCharges.set(fichier,new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>{scriptsCharges.delete(fichier);script.remove();reject(Error("Chargement impossible. Réessaie."))};
      document.head.append(script);
    }));
  }
  return scriptsCharges.get(fichier);
}
async function refreshAdmin(rubrique){
  if(!db||stockageJeux.uid!==ADMIN_ID){
    $("adminStatus").textContent="Réservé au propriétaire du site.";
    return;
  }
  $("login").hidden=true;
  $("adminStatus").textContent="Chargement…";
  try{
    await chargerModule("portail/admin/administration.js");
    if($("admin").hidden||!$("centre139").open||rubrique&&$("admin").dataset.page!==rubrique)return;
    rubriqueAdmin($("admin").dataset.page);
    $("adminStatus").textContent="";
    await afficherAdministration();
  }catch{ $("adminStatus").textContent="Administration indisponible. Ferme et rouvre le panneau." }
}
