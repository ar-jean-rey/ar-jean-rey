let lastDecor = "";
if(prefs.accent==="#8b5cf6") prefs.accent="#bb9cff";
let apercuSaison=null, decorPublie=decorLocal(), revisionDecor=0;
function retenirDecor(mode){
  if(!decorValide(mode))return;
  decorPublie=mode;
  try{localStorage.setItem("arcade.decor",mode)}catch{}
}
async function lireDecor(){
  const revision=++revisionDecor;
  try{
    if(db){
      const {data}=await db.from("arcade_decor").select("mode").eq("id",1).single();
      if(revision===revisionDecor && data)retenirDecor(data.mode);
      const {data:prog}=await db.from("arcade_programme").select("*").eq("id",1).single();
      if(revision===revisionDecor && prog){
        window.maintenanceActive=prog.maintenance;
        $("avisMaintenance").hidden=!prog.maintenance;
        if(Date.parse(prog.debut)<=Date.now()&&Date.now()<Date.parse(prog.fin))retenirDecor(prog.fete)
      }
    }
  }catch{}
  applySeason();
}
function applySeason() {
  const mode=apercuSaison??decorPublie;
  const key=saisonDuSite(mode),
    t = SEASONS[key],
    active = key !== "classic",
    decor = t.emoji.length > 0;
  document.body.dataset.season = key;
  document.body.classList.toggle("light",!active && prefs.theme==="light");
  for(const id of ["theme","accent"]){
    const input=$(id);
    input.disabled=active;
    input.closest("label").hidden=active;
  }


  $("annulerDecor").hidden=apercuSaison===null;
  $("frame").dataset.season = key;
  document.body.style.setProperty("--icone-saison", JSON.stringify(t.icon));
  let root = document.documentElement;
  for (let prop of ["bg", "panel", "line"])
    root.style.removeProperty("--season-" + prop);
  if (active) {
    for (let prop of ["bg", "panel", "line"])
      root.style.setProperty("--season-" + prop, t[prop]);
    root.style.setProperty("--accent", t.accent);
  } else root.style.setProperty("--accent", prefs.accent || "#8b5cf6");

  $("adminSeason").value = mode;
  $("seasonTitle").textContent=t.title || "À toi de jouer !";
  const emojis=active?[t.icon,...t.emoji.filter(e=>e!==t.icon).slice(0,1)].join(" "):"";
  $("emojiFete").textContent=emojis;
  $("carteFete").textContent=[emojis,t.title||"Original"].filter(Boolean).join(" ");

  document
    .querySelectorAll(".season-mark")
    .forEach((e) => (e.textContent = decor ? t.icon : ""));
  $("bootMessage").textContent = active
    ? t.title
    : "Chargement…";
  let signature = key + decor;
  if (lastDecor !== signature) {
    lastDecor = signature;
    if(key==="christmas")foretEnneigee(root);
    $("seasonDecor").replaceChildren();
    if (active && decor) {
      for (let i = 0; i < 24; i++) {
        let p = el("span", i<6||key!=="christmas"?t.emoji[i%t.emoji.length]:"❄", "season-particle");
        p.style.setProperty("--x", ((i * 37 + 3) % 96) + "%");
        p.style.setProperty("--y", ((i * 23 + 5) % 94) + "%");
        p.style.setProperty("--size", 15 + (i % 5) * 8 + "px");
        p.style.setProperty("--delay", -(i % 7) + "s");
        $("seasonDecor").append(p);
      }
    }
  }
  document.querySelector("meta[name=theme-color]").content =
    getComputedStyle(document.body).getPropertyValue("--bg").trim() ||
    "#101016";
}
$("adminSeason").onchange=()=>{
  apercuSaison=$("adminSeason").value;
  $("etatDecor").textContent="Aperçu privé";
  applySeason();
};
function finApercu(){
  apercuSaison=null;
  $("etatDecor").textContent="";
  applySeason();
}
$("annulerDecor").onclick=finApercu;
$("admin").addEventListener("close",()=>{if(apercuSaison!==null)finApercu()});
$("publierDecor").onclick=async()=>{
  const mode=$("adminSeason").value;
  if(!db || stockageJeux.uid!==ADMIN_ID){
    $("etatDecor").textContent="Connexion admin requise.";
    return;
  }
  $("publierDecor").disabled=$("adminSeason").disabled=true;
  try{
    const {data,error}=await db.from("arcade_decor").update({mode}).eq("id",1).select("mode").single();
    if(error || data?.mode!==mode)throw Error();
    revisionDecor++;
    retenirDecor(mode);
    finApercu();
    $("etatDecor").textContent="Décor publié. Les parties en cours gardent leur décor jusqu’à la prochaine ouverture.";
  }catch{
    $("etatDecor").textContent="Publication impossible. Vérifie ta connexion.";
  }finally{
    $("publierDecor").disabled=$("adminSeason").disabled=false;
  }
};
const premierDecor=Promise.race([lireDecor(),new Promise(resolve=>setTimeout(resolve,3000))]);
setInterval(lireDecor,60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)lireDecor()});

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installPrompt = e;
  $("install").hidden = false;
});
$("install").onclick = async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    $("install").hidden = true;
  }
};
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => toast("Connexion requise pour jouer."));
applyPrefs();
render();
$("boot").hidden = true;
fetchGames();

/* math. V7.1 — panneau admin unique, progression privée */
