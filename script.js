const SUPABASE_URL = "https://woxljspqzqtzzkkypxdd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_c50eC6bQtx7QLPvCeROmmg_hVQBvTcn";

const lienInvitation = typeof location!=="undefined" && /(?:#|&)type=invite(?:&|$)/.test(location.hash||"");
const supabaseReady =
  window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  SUPABASE_ANON_KEY.startsWith("sb_publishable_");

const db = supabaseReady
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

async function verifierCompte(){return db?.auth.getUser()}

const $ = (id) => document.getElementById(id),
  read = (k, d) => {
    try {
      return JSON.parse(stockageJeux.getItem(k)) ?? d;
    } catch {
      queueMicrotask(() =>
        toast(
          "Lecture du stockage local impossible. Valeurs par défaut utilisées.",
        ),
      );
      return d;
    }
  },
  save = (k, v) => {
    try {
      stockageJeux.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      toast(
        "Enregistrement impossible. Vérifie l’espace disponible et les autorisations du navigateur.",
      );
      return false;
    }
  };
let games = GAMES.map((g) => ({
    ...g,
    name: g.name,
    device: g.dossier ? "both" : "unknown",
  })),
  favs = read("jeux_favs", []),
  recent = read("jeux_recent", []).slice(0,8),
  stats = read("jeux_stats", {}),
  prefs = read("jeux_prefs", {
    theme: "dark",
    accent: "#bb9cff",
    motion: false,
  }),
  page = "Accueil",
  cat = "Tous",
  current = null,
  started = 0,
  timer,
  toastTimer,
  installPrompt;
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const el = (tag, text, cls) => {
  let e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const button = (text, fn) => {
  let b = el("button", text);
  b.onclick = fn;
  return b;
};
function toast(s) {
  $("toast").textContent = s;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 2500);
}
const searchKey = (text) => norm(text).replace(/[^a-z0-9]+/g, "");
const capacitesClub = {"billard": 2, "dames": 2, "flotte": 2, "mini-golf": 8, "croquis": 12, "cache-cache": 10, "blindes": 10, "mini-foot": 4, "obstacles": 12, "echecs": 2, "memory": 2, "ping-pong": 2, "agario": 20, "slitherio": 20, "diepio": 10, "snake": 10, "2048": 2, "fish": 8, "clash-royal": 4, "survit-au-zombit": 4, "tower-defence": 4, "gere-ton-village": 4, "jeu-de-voiture": 8, "morpion": 2, "puissance-4": 2, "bowling": 4, "air-hockey": 2, "flechettes": 4, "badminton": 2, "basket": 4, "regate": 8, "parkour": 10, "robots": 8, "evasion": 4, "restaurant": 4};
function niveau128(g){
  if(["echecs","tower-defence","diepio","survit-au-zombit","geometry-dash","clash-royal","blindes","sudoku"].includes(g.dossier))return 3;
  return ["taupe","morpion","memory","pendu","clickers","flappy-birth","dino","bowling","basket","flechettes","croquis","puzzle"].includes(g.dossier)?1:2
}
function duree128(g){
  const s=stats[g.url];
  if(s?.plays>=2&&s.seconds>0)return Math.max(1,Math.round(s.seconds/60/s.plays));
  return ["restaurant","morpion","flechettes","basket","dino","flappy-birth","taupe","parkour","regate"].includes(g.dossier)?2:
    ["gere-ton-village","fish","tower-defence","echecs","sudoku","mini-golf"].includes(g.dossier)?15:5
}
function filtered() {
  let q = searchKey($("search").value),
    a = games.filter(
      (g) =>
        !g.hidden &&
        !g.deleted_at &&
        norm(g.name) !== "simon" &&
        (page !== "Multijoueur" || capacitesClub[g.dossier]) &&
        (page !== "Favoris" || favs.includes(g.url)) &&
        (page !== "Récents" || recent.includes(g.url)) &&
        (page !== "Nouveautés" || fresh(g)) &&
        (cat === "Tous" ||
          g.cat === cat ||
          g.device === cat ||
          (["desktop", "mobile"].includes(cat) && g.device === "both")) &&
        searchKey(
          g.name + " " + g.cat + " " + (dossierJeu(g.url) || ""),
        ).includes(q),
    );
  if(tri==="defis")a.sort((x,y)=>niveau128(x)-niveau128(y));
  if(tri==="duree")a.sort((x,y)=>duree128(x)-duree128(y));
  if(tri==="live")a.sort((x,y)=>(totauxActifs?.[y.dossier]||0)-(totauxActifs?.[x.dossier]||0));
  if(page==="Favoris"&&tri==="default")a.sort((x,y)=>favs.indexOf(x.url)-favs.indexOf(y.url));
  if (tri === "az") a.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  if (tri === "popular")
    a.sort((a, b) => (stats[b.url]?.plays || 0) - (stats[a.url]?.plays || 0));
  if (tri === "new") a.sort((a, b) => Number(fresh(b)) - Number(fresh(a)));
  if (page === "Récents")
    a.sort((a, b) => recent.indexOf(a.url) - recent.indexOf(b.url));
  return a;
}
function fresh(g) {
  return !!g.isnew || !!g.fresh;
}
function etapesJeu(texte){
  const phrases=(texte||"").trim().split(/(?<=[.!?])\s+(?=[A-ZÀ-Ü0-9])/);
  return phrases.length<2 ? phrases[0] : phrases.map((p,i)=>(i+1)+". "+p).join("\n");
}
let populaires135=[],lecture135=0;
async function tendancesJeux(choix=null){
  if(!db || !stockageJeux.uid)return;
  const n=++lecture135;
  try {
    const {data,error}=await db.rpc("recherches135",{choix});
    if(error || n!==lecture135 || !Array.isArray(data))return;
    populaires135=data;
    suggestions135(filtered());
  } catch { /* Le catalogue reste utilisable hors réseau. */ }
}
function suggestions135(liste){
  const rang=g=>{const i=populaires135.indexOf(g.dossier);return i===-1?99:i};
  const jeux=liste.slice().sort((x,y)=>rang(x)-rang(y)).slice(0,8);
  $("suggestionsJeux").replaceChildren(...jeux.map(g=>
    new Option(rang(g)<8?"Tendance n° "+(rang(g)+1)+" · 7 jours":g.name,g.name)));
}
$("search").addEventListener("focus",()=>tendancesJeux());
function presenter(g){
  if(!g) return toast("Aucun jeu disponible");
  if(g.dossier && (!objectifsJeux[g.dossier] || !paliersJeux[g.dossier]))
    return toast("Mise à jour des trophées en cours. Recharge la page dans un instant.");
  const guide=guidesJeux[g.dossier]||[g.controls||"Ouvre le jeu pour découvrir les commandes.",""];
  $("titreJeu").textContent=g.name;
  const symbole=({"mini-foot":"⚽",doodle:"🚀",fish:"🐟",puzzle:"🧩","tower-defence":"🏰","block-blast":"🟪","candy-crush":"🍬",basket:"🏀",billard:"🎱",echecs:"♟️","jeu-de-voiture":"🏎️",taupe:"🐹",snake:"🐍","clash-royal":"🛡️"})[g.dossier] ||
    ({Sport:"🏆",Puzzle:"🧩",Arcade:"🕹️",Réflexion:"💡"})[g.cat] || "🎮";
  $("motifJeu").textContent=[symbole,"✦",symbole,"✧",symbole,"✦",symbole].join("  ");
  if(g.dossier && $("search").value.trim() && filtered().some(x=>x.url===g.url))
    tendancesJeux(g.dossier);
  $("typeJeu").textContent=g.cat;
  $("butJeu").textContent=guide[0];
  $("commandesJeu").textContent=guide[1];
  if(["morpion","puissance-4"].includes(g.dossier))
    $("commandesJeu").textContent+=" Choisis Jouer avec des amis pour créer un salon.";
  else if(["agario","slitherio","diepio"].includes(g.dossier))
    $("commandesJeu").textContent+=" Contre des bots en solo.";
  $("commandesJeu").textContent=etapesJeu($("commandesJeu").textContent||"Les commandes sont indiquées sur le site du jeu.");
  const id=g.dossier, duel=["morpion","puissance-4"].includes(id);
  const rec=read("math.v71.progress",{})[id];
  const appareil={desktop:"Ordinateur",mobile:"Mobile",both:"Ordinateur · Mobile"};
  let mode="Solo";
  if(!id)mode="Jeu externe";
  else if(["restaurant","evasion"].includes(id))mode="Solo ou coopération en salon";
  else if(id==="croquis")mode="Deux sur cet écran ou en ligne";
  else if(["agario","slitherio","diepio"].includes(id))mode="Solo contre des bots";
  else if(duel||["bowling","flechettes","basket","billard","mini-foot","mini-golf","dames","echecs","ping-pong"].includes(id))mode="Solo · Deux sur cet appareil";
  const lignes=[["Appareils",appareil[g.device]||"Compatibilité non vérifiée"],["Modes",mode]];
  lignes.push(["Difficulté indicative",["","Facile","Moyen","Difficile"][niveau128(g)]],["Durée estimée",duree128(g)+" min"]);
  const places=capacitesClub[id];
  if(places){
    const variante=GAMES.find(j=>j.dossier===id)?.places||duel?"":" · Variante rapide";
    lignes.push(["Salon",(places===2?"2":"2 à "+places)+" joueurs"+variante]);
  }
  if(id){
    const ts=tropheesJeu(id,rec);
    lignes.push(["Trophées",ts.filter(t=>t[3]).length+" / "+ts.length],
      ["Record",rec ? objectifsJeux[id].metric+" · "+rec.best : "Aucun record"],
      ["Sauvegarde",partieExistante(g)?"Reprise disponible":"Records et trophées automatiques"]);
    if(stats[g.url])lignes.push(["Bilan",bilanLocal([stats[g.url]])]);
  }else lignes.push(["Suivi","Ce jeu externe ne transmet ni records ni trophées au site."]);
  $("infosJeu").replaceChildren(...lignes.map(([label,texte])=>{
    const ligne=el("div","");
    ligne.append(el("small",label),el("span",texte));
    return ligne;
  }));
  $("ouvrirSalon").hidden=!!g.maintenance||!capacitesClub[id];
  $("ouvrirSalon").textContent="Jouer avec des amis";
  $("ouvrirSalon").onclick=!duel?()=>{$("presentation").close();ouvrirClub(id)}:()=>{$("presentation").close();$("frame").dataset.salon="ouvrir";openGame(g)};
  const favori=$("favoriJeu");
  const label=()=>favori.textContent=favs.includes(g.url)?"Retirer des favoris":"Ajouter aux favoris";
  label();
  favori.onclick=()=>{basculerFavori(g);label()};
  $("lancerJeu").textContent=partieExistante(g)?"Reprendre":"Jouer";
  $("lancerJeu").disabled=!!g.maintenance;
  if(g.maintenance)$("lancerJeu").textContent="En maintenance";
  $("lancerJeu").onclick=()=>{$("presentation").close();openGame(g)};
  $("topPartie").hidden=!id;
  $("topPartie").onclick=()=>window.voirTop(id);
  $("guidePartie").open=$("specPartie").open=false;
  preparerMenu(g);
  $("presentation").showModal();
}
function partieExistante(g){
  if(nouvellesManches.has(g.dossier))return false;
  if(GAMES.some(j=>j.places&&j.dossier===g.dossier))return read("jeux.club."+g.dossier,null)?.game;
  const cle={echecs:"math.v71.chess","gere-ton-village":"ferme1"}[g.dossier];
  return cle && read(cle,null);
}
function basculerFavori(g){
  const existe=favs.includes(g.url);
  const next=existe?favs.filter(u=>u!==g.url):[...favs,g.url];
  if(save("jeux_favs",next)){favs=next;window.sync128?.("favoris");render();toast(existe?"Retiré des favoris":"Ajouté aux favoris");}
}
function card(g,rapide=false) {
  const a=el("article","","game"),p=button("",()=>presenter(g));
  p.className="play";
  const titre=el("span","","titreJeu");
  if(g.maintenance)titre.append(el("small","Maintenance"));
  titre.append(el("strong",g.name),el("small",rapide && partieExistante(g)?"Reprendre":g.cat));
  if(!rapide&&["mini-foot","mini-golf","bowling","restaurant","jeu-de-voiture","fish","gere-ton-village","billard","flotte"].includes(g.dossier))titre.append(el("small","Amélioré","nouveau"));
  else if(partieExistante(g)&&!rapide)titre.append(el("small","Reprendre","nouveau"));
  else if(fresh(g) && !rapide) titre.append(el("small","Nouveau","nouveau"));
  if(g.dossier){
    const compteur=el("small",libelleActifs(g.dossier),"actifs");
    compteur.dataset.actifs=g.dossier;
    titre.append(compteur);
  }else titre.append(el("small","Jeu externe"));
  p.append(titre);
  const f=button(favs.includes(g.url)?"♥":"♡",()=>basculerFavori(g));
  f.className = "fav" + (favs.includes(g.url) ? " on" : "");
  f.setAttribute("aria-label", "Favori : " + g.name);
  f.setAttribute("aria-pressed", favs.includes(g.url));
  a.append(p, f);
  if(page==="Favoris"&&favs.indexOf(g.url)>0&&!rapide){
    const first=button("En premier",()=>{const v=[g.url,...favs.filter(x=>x!==g.url)];if(save("jeux_favs",v)){favs=v;tri="default";render()}});
    first.className="priorite128";a.append(first)
  }
  return a;
}
function navigate(p) {
  if(page!==p&&!prefs.motion) $("games").animate?.([{opacity:.55},{opacity:1}],{duration:180});
  page = p;
  cat = "Tous";
  $("search").value = "";
  render();
}
function render() {
  $("heading").textContent = page;
  for(const zone of ["nav","navMobile"]) $(zone).replaceChildren(
    ...["Accueil","Favoris","Récents","Nouveautés","Multijoueur"].map(p => {
      let b = button(p, () => {if($("menuPrincipal").open)$("menuPrincipal").close();navigate(p)});
      b.classList.toggle("active", p === page);
      b.setAttribute("aria-pressed", p === page);
      return b;
    }),
  );

  const devices = { desktop: "PC", mobile: "Mobile", both: "PC et mobile" };
  const categories = new Set(
    games
      .filter((game) => !game.hidden && !game.deleted_at)
      .map((game) => game.cat),
  );
  const options = ["Tous", ...categories, ...Object.keys(devices)];
  if (!options.includes(cat)) cat = "Tous";
  remplirChoix(
    "category",
    new Map(options.map((value) => [value, devices[value] || value])),
    cat,
    (value) => (cat = value),
  );
  remplirChoix(
    "sort",
    new Map(Object.entries(tris)),
    tri,
    (value) => (tri = value),
  );
  let a = filtered();
  $("seasonBanner").hidden=page!=="Accueil"||cat!=="Tous"||!!$("search").value.trim();
  $("seasonSubtitle").textContent=a.length+(a.length===1?" jeu à découvrir":" jeux à découvrir");
  $("random").disabled=!a.length;
  $("filtres").replaceChildren(...["Tous",...categories].map(c=>{
    const b=button(c,()=>{
      cat=c;render();
      $("filtres").querySelector('[aria-pressed="true"]')?.focus({preventScroll:true})
    });
    b.setAttribute("aria-pressed",String(c===cat));
    return b;
  }));
  $("games").replaceChildren(...a.map(g=>card(g)));
  $("count").textContent = a.length + (a.length === 1 ? " jeu" : " jeux");
  $("listTitle").textContent = $("search").value.trim() ? "Résultats" : cat!=="Tous" ? devices[cat]||cat : page==="Accueil" ? "Tous les jeux" : page;
  $("empty").hidden = !!a.length;
  if(!a.length){
    $("messageVide").textContent=$("search").value||cat!=="Tous"?"Aucun jeu trouvé.":
      page==="Favoris"?"Utilise le cœur pour ajouter un jeu à tes favoris.":
      page==="Récents"?"Tes dernières parties apparaîtront ici.":"Aucun jeu disponible.";
  }
  suggestions135(a);
  $("recent").replaceChildren();
  if (page === "Accueil" && cat === "Tous" && !$("search").value) {
    let r = recent
      .slice(0, 3)
      .map((u) => games.find((g) => g.url === u && !g.hidden && !g.deleted_at))
      .filter(Boolean);
    const visible=games.filter(g=>!g.hidden&&!g.deleted_at);
    const pins=favs.map(u=>visible.find(g=>g.url===u)).filter(Boolean).slice(0,3);
    const dispo=visible.filter(g=>g.dossier&&!g.maintenance);
    const daily=dispo[Math.floor(Date.now()/86400000)%dispo.length];
    const pref=new Map();
    for(const g of dispo)pref.set(g.cat,(pref.get(g.cat)||0)+(stats[g.url]?.plays||0)+(favs.includes(g.url)?3:0));
    const rec=dispo.filter(g=>pref.get(g.cat)&&!recent.slice(0,3).includes(g.url)&&g!==daily)
      .sort((a,b)=>pref.get(b.cat)-pref.get(a.cat)||(stats[a.url]?.plays||0)-(stats[b.url]?.plays||0)).slice(0,3);
    const bloc=el("div","","choix129");
    if(daily){
      const jour=button("",()=>presenter(daily));jour.className="jour129";
      jour.append(el("small","Jeu du jour"),el("strong",daily.name),el("span","Découvrir →"));
      $("recent").append(jour)
    }
    const top=(window.topClub||[]).map(id=>dispo.find(g=>g.dossier===id)).filter(Boolean);
    const suggestions=[...rec,...dispo.filter(g=>g!==daily&&!rec.includes(g))].slice(0,3);
    for(const [name,list] of [["Pour toi",suggestions],["Populaires cette semaine",top.slice(0,3)]]){
      const carte=el("section","","selection129");
      carte.append(el("h2",name));
      if(!list.length)carte.append(el("small","Les jeux les plus joués apparaîtront ici."));
      list.forEach((g,i)=>{
        const b=button("",()=>presenter(g));
        b.append(el("span",name==="Pour toi"?g.cat:String(i+1).padStart(2,"0")),el("strong",g.name),el("small",duree128(g)+" min"));
        carte.append(b)
      });
      bloc.append(carte)
    }
    if(daily)$("recent").append(bloc);
    if(pins.length){
      const line=el("div","","ligneClub");
      line.append(el("strong","Favoris"),...pins.map(g=>button(g.name,()=>presenter(g))));
      $("recent").append(line)
    }
    if (r.length) {
      let grid = el("div", "", "grid");
      grid.append(...r.map(g=>card(g,true)));
      $("recent").append(el("h2","Jeux récents"),grid)
    }
  }
}
function record() {
  if (!current) return;
  window.dispatchEvent(new Event("jeu:sortie"));
  stats[current.url] ??= { plays: 0, seconds: 0 };
  const jeu=$("frame").contentDocument?.defaultView?.MathV7;
  const temps=jeu?.tempsSession?.()??(current.dossier||!started?0:Date.now()-started);
  if(!modeLibre&&!stockageJeux.isole&&current.dossier)window.visite128?.(current.dossier,Math.floor(temps/1000),$("frame").dataset.charge);
  stats[current.url].seconds += Math.max(0,Math.floor(temps/1000));
  save("jeux_stats", stats);
}
function sortieConfirmee(){
  const doc=$("frame").contentDocument;
  if(!doc || $("gameLoading").hidden===false || doc.documentElement.dataset.joue!=="1") return true;
  return confirm("Quitter cette partie ?");
}
function openGame(g) {
  if(window.entree139?.()===false)return;
  if(g?.maintenance)return toast("Jeu en maintenance.");
  if(window.maintenanceActive===true&&stockageJeux.uid!==ADMIN_ID)return toast("Maintenance en cours. Réessaie plus tard.");
  if (!stockageJeux.uid || document.body.classList.contains("avantProfil")) return;
  if (!g) return toast("Aucun jeu disponible");
  if (current) {
    if (!sortieConfirmee()) return;
    record();
  }
  current = g;
  window.majPresence?.();
  if(g.dossier&&db&&stockageJeux.uid&&!modeLibre)
    Promise.resolve(db.rpc("club",{action:"debut",param:g.dossier})).then(r=>{if(!r?.error)window.bonus127?.(g.dossier)}).catch(()=>{});
  save("reprise.derniere", nouvellesManches.has(g.dossier) ? null : dossierJeu(g.url) || null);
  $("frame").dataset.libre = modeLibre ? "1" : "0";
  $("frame").dataset.profil = stockageJeux.actif;
  started = 0;
  stats[g.url] ??= { plays: 0, seconds: 0 };
  stats[g.url].plays++;
  save("jeux_stats", stats);
  recent = [g.url, ...recent.filter((u) => u !== g.url)].slice(0, 8);
  save("jeux_recent", recent);
  $("player").hidden = false;
  document.body.style.overflow = "hidden";
  $("gameTitle").textContent = (modeLibre ? "Libre · " : "") + g.name;
  $("gameInfo").textContent =
    g.controls || "Consulte l’aide du jeu.";
  loadFrame();
  render();
}
function loadFrame() {
  clearTimeout(timer);
  $("gameLoading").hidden = false;
  $("loadingTitle").textContent = current.name;
  const dossier = dossierJeu(current.url);
  const local = dossier;
  const secours=$("secoursJeu");
  secours.hidden=true;
  secours.removeAttribute?.("href");
  if(!local){
    try{
      const url=new URL(current.url);
      if(url.protocol==="https:"){secours.href=url.href;secours.hidden=false}
    }catch{}
    $("gameInfo").textContent="Jeu externe. La sauvegarde et les trophées du portail sont indisponibles.";
  }
  $("classementJeu").hidden = !local;
  const frame = $("frame");
  frame.title = current.name;const debut128=Date.now();frame.dataset.charge="0";
  frame.inert = true;
  applySeason();
  $("loadingText").textContent = "Chargement…";
  $("retryGame").hidden = true;
  $("dismissLoad").hidden = true;
  frame.onload = () => {
    if (local && frame.contentDocument?.URL === "about:blank") return;frame.dataset.charge=String(Date.now()-debut128);
    clearTimeout(timer);
    if (
      local &&
      frame.contentDocument?.documentElement.dataset.mathGame !== dossier
    ) {
      $("loadingText").textContent = !navigator.onLine
        ? "Connexion requise pour jouer."
        : frame.contentDocument?.querySelector("canvas") &&
            !document.createElement("canvas").getContext("webgl2")
          ? "Accélération WebGL indisponible sur cet appareil."
          : "Le jeu ne démarre pas.";
      $("retryGame").hidden = false;
      return;
    }
    if(local){
      const doc=frame.contentDocument;
      const marquer=()=>doc.documentElement.dataset.joue="1";
      if(dossier!=="morpion"){
        doc.addEventListener("pointerdown",e=>{if(!e.target.closest("button,select,input,dialog")) marquer()},true);
        doc.addEventListener("keydown",e=>{if(!e.repeat && e.key!=="Escape")marquer()},true);
      }
    }
    afficherPartie();
  };
  const lancement = current;
  const numero = frame.dataset.lancement = crypto.randomUUID();
  const charger = () => {
    if (current !== lancement || frame.dataset.lancement !== numero) return;
    $("frame").src =
    dossier
      ? new URL("jeux/" + dossier + "/index.html?v=131", document.baseURI).href
      : current.url;
  };
  if (local) Promise.allSettled([premierDecor,window.restaurerJeu?.(dossier)]).then(charger);
  else charger();
  timer = setTimeout(() => {
    $("loadingText").textContent =
      "Chargement lent. Vérifie ta connexion.";
    $("retryGame").hidden = false;
    $("dismissLoad").hidden = false;
  }, 12000);
}
function closeGame(force=false) {
  if (!current || (force!==true&&!sortieConfirmee())) return;
  record();
  current = null;
  window.majPresence?.();
  delete $("frame").dataset.salon;
  stockageJeux.removeItem("reprise.derniere");

  clearTimeout(timer);
  $("frame").onload = null;
  $("frame").src = "about:blank";
  $("player").hidden = true;
  document.body.style.overflow = "";
  if (document.fullscreenElement)
    document
      .exitFullscreen()
      .catch(() => toast("Quitte le plein écran avec Échap."));
  render();
}
function allerAuCatalogue(){
  $("listTitle").focus({preventScroll:true});
  $("listTitle").scrollIntoView({block:"start"});
}
$("decouvrir").onclick=allerAuCatalogue;
$("resetRecherche").onclick=()=>{navigate("Accueil");allerAuCatalogue()};
let dernierHasard;
$("random").onclick=()=>{
  const liste=filtered().filter(g=>!g.maintenance);
  const choix=liste.length>1?liste.filter(g=>g.url!==dernierHasard):liste;
  const jeu=choix[Math.floor(Math.random()*choix.length)];
  if(jeu){dernierHasard=jeu.url;presenter(jeu)}
};
$("search").oninput = render;
$("search").onkeydown = (event) => {
  if (event.key === "Enter" && !event.isComposing && !event.repeat) {
    const matches = filtered();
    if (matches.length === 1) {
      event.preventDefault();
      presenter(matches[0]);
    }
  }
};

$("home").onclick = (e) => {
  e.preventDefault();
  navigate("Accueil");
};

$("profilHaut").onclick=()=>$("ouvrirProfil").click();
$("mobileMenu").onclick=()=>$("ouvrirMenu").click();
$("back").onclick = closeGame;
function afficherPartie() {
  if(!started)started=Date.now();
  $("gameLoading").hidden = true;
  $("frame").inert = false;
  $("frame").focus();
}
$("retryGame").onclick = loadFrame;
$("dismissLoad").onclick = afficherPartie;
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $("player").requestFullscreen();
  } catch {
    toast("Plein écran indisponible");
  }
};
[...$("liensMenu").children].forEach(source=>{
  const b=button(source.textContent,()=>source.click());
  if(source.id==="ouvrirChat")b.id="chatGauche129";
  $("raccourcis").append(b);
});
const menuPrincipal = $("menuPrincipal");
$("ouvrirMenu").onclick = () => {
  fermerChoix();
  menuPrincipal.showModal();
};
menuPrincipal.addEventListener("click", event => {
  if (event.target.closest("#liensMenu button")) menuPrincipal.close();
  else if (event.target === menuPrincipal) {
    const r = menuPrincipal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom) menuPrincipal.close();
  }
}, true);
document.querySelectorAll("[data-dialog]").forEach(
  (b) =>
    (b.onclick = () => {
      $(b.dataset.dialog).showModal();

      if (b.dataset.dialog === "amis") amis();
      if (b.dataset.dialog === "admin") refreshAdmin();
    }),
);
document
  .querySelectorAll("[data-close]")
  .forEach((b) => (b.onclick = () => b.closest("dialog").close()));
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !document.querySelector("dialog[open]") &&
    !current &&
    !e.target.matches("input,textarea,select")
  ) {
    e.preventDefault();
    $("search").focus();
  }
});
function applyPrefs() {
  document.body.classList.toggle("light", prefs.theme === "light");
  document.body.classList.toggle("reduce", prefs.motion);
  document.documentElement.style.setProperty("--accent", prefs.accent);
  $("theme").value = prefs.theme;
  $("accent").value = prefs.accent;

  $("sfx").checked = prefs.sfx !== false;
  $("motion").checked = prefs.motion;
  $("formatJeu").value=prefs.formatJeu||"auto";
  $("player").dataset.format=$("formatJeu").value;
  const compact = prefs.showControls===false;

  document.body.classList.toggle("compact", compact);
  save("jeux_prefs", prefs);
  applySeason();
}
for (let id of ["theme", "accent", "motion","sfx","formatJeu"])
  $(id).onchange = () => {
    prefs[id] = $(id).type === "checkbox" ? $(id).checked : $(id).value;
    applyPrefs();
  };
function bilanLocal(a=Object.values(stats)) {
  const n=a.reduce((s,x)=>s+x.plays,0), t=Math.floor(a.reduce((s,x)=>s+x.seconds,0));
  return n+(n===1?" lancement":" lancements")+" · "+Math.floor(t/60)+" min "+t%60+" s";
}
window.addEventListener("pagehide", record);
$("ideaForm").onsubmit = async (e) => {
  e.preventDefault();
  let f = e.target,
    b = f.querySelector("button"),
    v = Object.fromEntries(new FormData(f));
  if (!db) return ($("ideaStatus").textContent = "Service indisponible");
  if (Date.now() - read("jeux_lastIdea", 0) < 30000)
    return ($("ideaStatus").textContent =
      "Réessaie dans 30 secondes.");
  b.disabled = true;
  try {
    let { error } = await db.from("suggestions").insert({
      pseudo: v.pseudo.trim() || "Anonyme",
      type: v.type === "Bug de compte" ? "Bug" : v.type,
      message: (v.type === "Bug de compte" ? "[Compte] " : "") + v.message.trim().slice(0,v.type === "Bug de compte" ? 991 : 1000),
    });
    if (error) throw error;
    save("jeux_lastIdea", Date.now());
    f.reset();
    $("ideaStatus").textContent = "Merci pour ton message !";
  } catch {
    $("ideaStatus").textContent = "Envoi impossible. Réessaie plus tard.";
  } finally {
    b.disabled = false;
  }
};

function barreReduite(active){
 document.body.classList.toggle("railFerme",active);
 $("replier").textContent=active?"›":"‹";
 $("replier").setAttribute("aria-expanded",String(!active));
 $("replier").setAttribute("aria-label",active?"Afficher la barre latérale":"Replier la barre latérale");
}
barreReduite(read("jeux.compact",false));
$("replier").onclick=()=>{
 const active=!document.body.classList.contains("railFerme");
 barreReduite(active);save("jeux.compact",active);
};

$("filtreAmis127").oninput=e=>{
 for(const l of $("amisListe").children)l.hidden=!l.dataset.nom.includes(norm(e.target.value))
};
let requeteAmis=0;
async function amis(action="liste",parametre=""){
 const num=++requeteAmis,etat=$("etatAmis");
 $("club").hidden=true;
 if(!stockageJeux.uid || !db){etat.textContent="Connecte-toi pour ajouter des amis.";return}
 etat.textContent="Chargement…";
 try {
  const {data,error}=await db.rpc("jeux_amis",{action,parametre});
  if(num!==requeteAmis)return;
  if(error)throw error;
  $("codeAmi").textContent="Ton code · "+data.code;
  $("amisListe").replaceChildren();
  const favoris=read('amisFavoris128',[]);
  const rang=a=>(favoris.includes(a.id)?4:0)+(window.amisClub?.[a.id]!=null?2:0)+(a.etat==='reçue'?8:0);
  for(const a of data.liens.sort((x,y)=>rang(y)-rang(x)||x.pseudo.localeCompare(y.pseudo,'fr'))){
   const ligne=el("div");
   ligne.append(el("span",a.pseudo+" · "+a.etat));
   if(a.etat==="reçue")ligne.append(button("Accepter",()=>amis("accepter",a.id)));
   if(a.etat==="ami"){
    ligne.append(button(favoris.includes(a.id)?"Désépingler":"Épingler",()=>{
     save("amisFavoris128",favoris.includes(a.id)?favoris.filter(id=>id!==a.id):[a.id,...favoris]);amis()
    }));
    const online=window.amisClub?.[a.id];
    const code=window.salonsAmis?.[a.id];
    ligne.append(button("Chat",()=>window.discuter(a.id)),button("Nos duels",()=>window.duels125(a)));
    if(code)ligne.append(button("Rejoindre",()=>{$("amis").close();window.rejoindreAmi(code)}));
    ligne.append(el("small",online===undefined?"Hors ligne":online==="absent"?"Absent":games.find(g=>g.dossier===online)?.name||"En ligne"),button("Inviter",()=>{$("amis").close();ouvrirClub("dames",a)}),
      button("Bloquer",async()=>{if(confirm("Bloquer le chat et les invitations de "+a.pseudo+" ?")){
        const {error}=await db.rpc("club",{action:"bloquer",ami:a.id});if(error)toast("Blocage impossible");else amis()
      }}))
   }
   ligne.append(button(a.etat==="ami"?"Retirer":a.etat==="reçue"?"Refuser":"Annuler",()=>{
    if(a.etat!=="ami"||confirm("Retirer "+a.pseudo+" de tes amis ?"))amis("retirer",a.id)
   }));
   window.actionAmi?.(a,ligne);if(a.etat==="ami")window.compare128?.(a,ligne);
   if(a.etat==="ami"){
    const plus=el("details"),titre=el("summary","Plus");
    plus.append(titre);
    for(const b of ligne.querySelectorAll("button"))if(!["Inviter","Chat","Rejoindre"].includes(b.textContent))plus.append(b);
    ligne.append(plus);
   }
   ligne.dataset.nom=norm(a.pseudo);$("amisListe").append(ligne)
  }
  $("filtreAmis127").value="";$("club").hidden=false;$("demande").reset();
  etat.textContent=data.liens.length?"":"Aucune invitation en cours.";
 }catch(e){if(num===requeteAmis){$("club").hidden=false;etat.textContent=action==="inviter"?"Invitation impossible. Vérifie le code ou tes demandes en attente.":"Amis indisponibles. Réessaie."}}
}
$("demande").onsubmit=e=>{e.preventDefault();amis("inviter",e.target.querySelector("input").value)};
$("relireAmis").onclick=()=>amis();
