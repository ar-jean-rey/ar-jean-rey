// Précharger les ressources sans démarrer le moteur ni incrémenter les statistiques.
let preparationJeu;
async function preparerMenu(g){
  if(typeof fetch!=="function")return;
  preparationJeu?.abort();
  const controle=preparationJeu=new AbortController();
  const barre=$("ligneJeu"),texte=$("etatChargement");
  $("choixPartie").hidden=true;
  $("preparation").hidden=false;
  barre.value=0;
  texte.textContent=guidesJeux[g.dossier]?.[0]||"Préparation…";
  const delai=ms=>new Promise(fin=>setTimeout(fin,ms));
  const minimum=delai(prefs.motion?0:140);
  const limite=setTimeout(()=>controle.abort(),4500);
  try{
    if(g.dossier){
      const url=new URL("jeux/"+g.dossier+"/index.html?v=128",document.baseURI);
      async function charger(lien){
        const r=await fetch(lien,{signal:controle.signal});
        if(!r.ok)throw Error();
        return r;
      }
      const page=await (await charger(url)).text();
      if(preparationJeu!==controle)return;
      barre.value=22;
      texte.textContent=guidesJeux[g.dossier]?.[1]||"Chargement…";
      // Seuls les scripts et feuilles de style du jeu sont lus. Aucun code n’est exécuté ici.
      const doc=new DOMParser().parseFromString(page,"text/html");
      const fichiers=[...doc.querySelectorAll('script[src],link[rel=stylesheet]')]
        .map(n=>new URL(n.getAttribute('src')||n.getAttribute('href'),url))
        .filter(l=>l.origin===url.origin&&l.pathname.startsWith(new URL('../',url).pathname));
      let finis=0;
      await Promise.all(fichiers.map(async lien=>{
        await (await charger(lien)).arrayBuffer();
        if(preparationJeu===controle)barre.value=22+68*++finis/fichiers.length;
      }));
    }else barre.value=75;
  }catch{
    if(preparationJeu===controle)texte.textContent="Chargement au lancement";
  }finally{clearTimeout(limite)}
  await minimum;
  if(preparationJeu!==controle)return;
  barre.value=100;
  await delai(prefs.motion?0:160);
  if(preparationJeu!==controle)return;
  $("preparation").hidden=true;
  $("choixPartie").hidden=false;
}
$("presentation").addEventListener("close",()=>{
  if(!$("presentation").open){preparationJeu?.abort();preparationJeu=null}
});

let totauxActifs=null,lectureActifs=0;
function libelleActifs(id){
  if(!totauxActifs)return stockageJeux.uid?"Activité indisponible":"Connecte-toi pour voir l’activité";
  const n=totauxActifs[id]||0;
  return n+(n===1?" joueur en jeu":" joueurs en jeu");
}
function tableauDirect(){
  if($("direct").hidden||$("admin").hidden)return;
  const liste=games.filter(g=>g.dossier&&norm(g.name).includes(norm($("filtreDirect").value)));
  liste.sort((a,b)=>(totauxActifs?.[b.dossier]||0)-(totauxActifs?.[a.dossier]||0)||a.name.localeCompare(b.name,"fr"));
  const total=liste.reduce((n,g)=>n+(totauxActifs?.[g.dossier]||0),0);
  $("bilanDirect").textContent=totauxActifs?total+" en jeu · Comptes actifs sur les 75 dernières secondes":"Activité indisponible";
  $("jeuxDirect").replaceChildren(...liste.map(g=>{
    const row=el("div","");
    row.append(el("strong",g.name),el("small",libelleActifs(g.dossier)),button("Fiche",()=>presenter(g)),button("Classement",()=>window.voirTop(g.dossier)));
    return row;
  }));
}
window.actualiserActifs=async()=>{
  if(!db||!stockageJeux.uid)return;
  const n=++lectureActifs;
  try{
    const {data,error}=await db.rpc("arcade_actifs");
    if(n!==lectureActifs)return;
    totauxActifs=error?null:data;
  }catch{if(n===lectureActifs)totauxActifs=null}
  document.querySelectorAll("[data-actifs]").forEach(b=>b.textContent=libelleActifs(b.dataset.actifs));
  tableauDirect();
};
$("majDirect").onclick=window.actualiserActifs;
$("filtreDirect").oninput=tableauDirect;
