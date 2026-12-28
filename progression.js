(() => {
  "use strict";
  const frame = $("frame"),
    b = $("jeuxDiagnostic"),
    panel = $("jeuxDiagnosticPanel"),
    info = $("jeuxDiagnosticInfo"),
    controls = $("mathAdminControls"),
    progressDialog = $("mathProgressDialog"),
    progressList = $("mathProgressList");
  const ids = [...dossiers.values()].filter(id=>objectifsJeux[id]&&paliersJeux[id]);
  // Les anciens service workers imposaient leur version aux scripts de trophées.
  if(ids.length!==dossiers.size && navigator.serviceWorker){
    const relancer=()=>{
      if(!current && !document.querySelector("dialog[open]")) location.reload();
      else toast("Mise à jour prête. Recharge le site après ta partie.");
    };
    navigator.serviceWorker.addEventListener("controllerchange",relancer,{once:true});
    navigator.serviceWorker.ready.then(reg=>reg.update()).catch(()=>{});
  }
  const alias = {
    "agar.io": "agario",
    snake: "snake",
    "slither.io": "slitherio",
    "candy crush": "candy-crush",
    "block blast": "block-blast",
    "geometry dash": "geometry-dash",
    sudoku: "sudoku",
    echecs: "echecs",
    "clash royale": "clash-royal",
    2048: "2048",
    "flappy bird": "flappy-birth",
    puzzle: "puzzle",
    tetris: "tetris",
    morpion: "morpion",
    "ping pong": "ping-pong",
    memory: "memory",
    "casse brique": "casse-brique",
    invasion: "invasion",
    taupe: "taupe",
    pendu: "pendu",
    clicker: "clickers",
    clickers: "clickers",
    dino: "dino",
    "puissance 4": "puissance-4",
    "traineau de noel": "traineau-du-pere-noel",
    "traineau du pere noel": "traineau-du-pere-noel",
    karting: "jeu-de-voiture",
    "jeu de voiture": "jeu-de-voiture",
    "survie aux zombies": "survit-au-zombit",
    "tower defense": "tower-defence",
    fish: "fish",
    chp: "gere-ton-village",
    "gere ton village": "gere-ton-village",
    "diep.io": "diepio",
    "doodle jump": "doodle",
  };
  let allowed = false,
    peer = null,
    hello = null,
    wait,
    op = null,
    opTimer,
    authEpoch = 0;
  let history = read("math.v71.progress", {});
  if (!history || typeof history !== "object" || Array.isArray(history))
    history = {};
  const rand = () =>
    crypto.randomUUID
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint8Array(24)), (v) =>
          v.toString(16).padStart(2, "0"),
        ).join("");
  function expected() {
    if (!current) return null;
    return (
      dossierJeu(current.url) ||
      alias[norm(current.name).replace(/-/g, " ")] ||
      null
    );
  }
  function target() {
    try {
      const u = new URL(frame.src);
      return u.protocol === "https:" || u.protocol === "http:"
        ? u.origin
        : null;
    } catch {
      return null;
    }
  }
  function send(type, extra) {
    if (!peer || !current || peer.origin !== target()) return;
    frame.contentWindow.postMessage(
      { type, game: peer.game, nonce: peer.nonce, ...extra },
      peer.origin,
    );
  }
  function clear() {
    peer = null;
    hello = null;
    clearTimeout(wait);
    clearTimeout(opTimer);
    op = null;
    controls.replaceChildren();
    panel.hidden = true;
    b.hidden = !allowed || !expected();
  }
  function request() {
    if (!expected() || !target()) return;
    hello = rand();
    frame.contentWindow.postMessage(
      { type: "math:v71:hello", request: hello },
      target(),
    );
    clearTimeout(wait);
    wait = setTimeout(() => {
      if (!peer && !panel.hidden)
        info.textContent =
          "Ce jeu ne répond pas. Vérifie sa version V7.1 et son URL directe dans le catalogue.";
    }, 3500);
  }
  function clean(p) {
    if (
      !p ||
      !Number.isFinite(p.best) ||
      !Number.isFinite(p.seconds) ||
      !Array.isArray(p.ach) ||
      typeof p.metric !== "string" ||
      !Number.isFinite(p.step)
    )
      return null;
    const step = Math.max(0, Math.min(1e6, p.step));
    return {
      best: Math.min(1e9, Math.max(0, p.best)),
      seconds: Math.min(1e9, Math.max(0, p.seconds)),
      ach: p.ach.filter((n) => nomsTrophees.includes(n)),
      edition: [2, 3].includes(p.edition) ? p.edition : 1,
      paliers: p.paliers,
      dates: p.dates,
      heritage: p.heritage === true,
      metric: p.metric.slice(0, 60),
      step,
    };
  }
  function merge(game, p) {
    const v = clean(p);
    if (!v || !ids.includes(game)) return;
    migrerTrophees(game, v);
    const old = clean(history[game]);
    if (old) {
      migrerTrophees(game, old);
      reunirDefis(v, old);
      v.heritage ||= old.heritage;
      v.best = Math.max(old.best, v.best);
      v.seconds = Math.max(old.seconds, v.seconds);
      v.ach = [...new Set([...old.ach, ...v.ach])];
    }
    history[game] = v;
    save("math.v71.progress", history);
    if (progressDialog.open) showProgress();
  }
  const pictos = {
    brise:"🏝️",geode:"⛏️",veille:"🔦",snake:"🐍",echecs:"♟️","jeu-de-voiture":"🏎️",fish:"🐟",morpion:"❌",
    "2048":"🔢","gere-ton-village":"🌾",tetris:"🧱",dino:"🦖",agario:"🫧",
    slitherio:"🐛","block-blast":"🟪","candy-crush":"🍬","casse-brique":"🏓",
    "clash-royal":"👑",clickers:"💎",diepio:"🎯",doodle:"🚀","flappy-birth":"🐤",
    "geometry-dash":"🟨",invasion:"👾",memory:"🃏",pendu:"🔤","ping-pong":"🏓",
    "puissance-4":"🔴",puzzle:"🧩",sudoku:"✏️","survit-au-zombit":"🧟",
    taupe:"🔨","tower-defence":"🏰","traineau-du-pere-noel":"🛷"
  };
  function proche(id,p,liste){
    const regles=objectifsJeux[id];
    let choix=null;
    for(const [metal,cle,objectif,ok,n,max] of liste){
      if(ok || metal==="Platine") continue;
      const seuil={"Premiers pas":regles.debut,"Premier défi":regles.step,"Maîtrise":regles.gold}[cle];
      const temps={"Découverte":60,"Endurance":600}[cle];
      const cible=max||seuil||temps;
      if(!cible) continue;
      const progres=n??(temps?p?.seconds:p?.best)??0;
      const ratio=Math.max(0,Math.min(1,progres/cible));
      if(!choix || ratio>choix.ratio || (choix.ratio===0 && seuil && !choix.record))
        choix={id,ratio,objectif,record:!!seuil,nom:cle.startsWith("p")?metal:cle};
    }
    return choix;
  }
  function tableau(medailles,total,possibles,suite){
    const icones={Bronze:"🥉",Argent:"🥈",Or:"🥇",Platine:"💎"};
    $("medailles").replaceChildren(...Object.entries(icones).map(([m,i])=>{
      const bloc=el("div");
      bloc.append(el("span",i),el("strong",medailles[m]),el("small",m));
      return bloc;
    }));
    const nombre=n=>n.toLocaleString("fr-FR");
    $("obtenus").textContent=(modeLibre?"Mode libre · ":"")+nombre(total)+(total===1?" trophée obtenu":" trophées obtenus");
    $("fraction").textContent=nombre(total)+" / "+nombre(possibles);
    $("progressionTotale").max=possibles;
    $("progressionTotale").value=total;
    const prochains=suite.sort((a,b)=>b.ratio-a.ratio).slice(0,3);
    $("prochains").replaceChildren(...prochains.map(t=>{
      const jeu=GAMES.find(g=>g.dossier===t.id);
      const ligne=el("div","","objectifTrophee");
      const texte=el("div"),barre=el("progress");
      const titre=jeu.name+" · "+t.nom;
      barre.max=1;barre.value=t.ratio;
      barre.setAttribute("aria-label",titre);
      texte.append(el("strong",titre),el("small",t.objectif),barre);
      ligne.append(el("span",pictos[t.id]||"🏆"),texte,el("small",Math.floor(t.ratio*100)+" %"));
      return ligne;
    }));
    if(!prochains.length) $("prochains").textContent=total===possibles?"Tous les trophées sont obtenus !":"Consulte les défis restants par jeu.";
  }
  function showProgress() {
    const ouverts = new Set(
      [...progressList.querySelectorAll("details[open]")].map((d) => d.id),
    );
    const dates=[];
    const lignes = document.createDocumentFragment();
    const medailles={Bronze:0,Argent:0,Or:0,Platine:0},suite=[];
    let total=0,possibles=0;
    for (const id of ids) {
      const p = clean(history[id]);
      if (p) migrerTrophees(id, p);
      const liste = tropheesJeu(id, p);
      possibles += liste.length;
      for(const [metal,,,ok] of liste) if(ok) medailles[metal]++;
      const suivant=proche(id,p,liste);
      if(suivant) suite.push(suivant);
      const acquis = liste.filter((t) => t[3]).length;
      total += acquis;
      const jeu = el("details");
      jeu.id = "trophees-" + id;
      jeu.open = ouverts.has(jeu.id);
      const nom = GAMES.find((g) => g.dossier === id).name;
      const resume = el("summary");
      resume.append(
        el("span", nom),
        el(
          "span",
          acquis + "/" + liste.length + (liste.at(-1)[3] ? "  Platine" : ""),
        ),
      );
      const barre=el("progress");
      barre.max=liste.length;
      barre.value=acquis;
      barre.setAttribute("aria-label","Trophées de "+nom);
      jeu.append(resume,barre);
      jeu.dataset.nom = searchKey(nom);
      jeu.dataset.complet = String(acquis === liste.length);
      const prochain = liste.find((t) => !t[3]);
      if (prochain)
        jeu.append(el("p", "Prochain objectif — " + prochain[2], "prochain"));
      if (p)
        jeu.append(
          el(
            "p",
            p.metric +
              " : " +
              Math.floor(p.best) +
              " — " +
              Math.floor(p.seconds / 60) +
              " min",
          ),
        );
      const vue = el("div", "", "actionsProfil");
      const suivi = read("suivi." + id, "");
      const titre = el(
        "small",
        acquis === liste.length
          ? "Collection complète"
          : liste.length -
              acquis -
              Number(!liste.at(-1)[3]) +
              " défis restants",
      );
      vue.append(titre);
      jeu.append(vue);
      for (const [metal, cle, critere, ok, n, max] of liste) {
        const secret = !ok && cle==="Expertise" && ["brise","geode","veille"].includes(id);
        const ligne = el("p", "", ok ? "gagne" : "verrouille");
        ligne.append(
          el("strong", ({Bronze:"🥉",Argent:"🥈",Or:"🥇",Platine:"🏆"}[metal]||"")+" "+metal),
          el("span",secret?"Secret · Termine l’aventure pour le découvrir":critere),
          el("small", ok ? "Obtenu" : "À gagner"),
        );
        ligne.dataset.metal=metal;
        const date = p?.dates?.[cle];
        if(ok && date) dates.push([date,nom+" · "+critere]);
        if (ok && date)
          ligne.lastChild.textContent = new Date(date).toLocaleDateString(
            "fr-BE",
          );
        if (!ok && max)
          ligne.children[1].append(el("small", " (" + n + "/" + max + ")"));
        if (!ok) {
          const pin = button(
            suivi === cle ? "Ne plus suivre" : "Suivre",
            () => {
              save("suivi." + id, suivi === cle ? "" : cle);
              showProgress();
            },
          );
          ligne.lastChild.replaceWith(pin);
        } else if (!modeLibre) {
          const vitrine = read("vitrine", []);
          const nomCle = id + "#" + cle;
          const expose = vitrine.includes(nomCle);
          ligne.append(
            button(expose ? "Retirer" : "Exposer", () => {
              if (!expose && vitrine.length >= 3)
                return toast("Vitrine pleine. Retire un trophée.");
              save(
                "vitrine",
                expose
                  ? vitrine.filter((v) => v !== nomCle)
                  : [...vitrine, nomCle],
              );
              showProgress();
            }),
          );
        }
        jeu.append(ligne);
      }
      lignes.append(jeu);
    }
    tableau(medailles,total,possibles,suite);
    $("vitrine").replaceChildren(
      ...read("vitrine", []).map((v) => {
        const [id, cle] = v.split("#");
        const t = tropheesJeu(id, history[id]).find((t) => t[1] === cle);
        return el(
          "li",
          GAMES.find((g) => g.dossier === id).name + " — " + (t?.[2] || ""),
        );
      }),
    );
    $("recentsT").replaceChildren(...(dates.length?[el("h3","Derniers trophées"),...dates.sort((a,b)=>b[0]-a[0]).slice(0,4).map(([d,t])=>el("p",new Date(d).toLocaleDateString("fr-BE")+" · "+t))]:[]));
    progressList.replaceChildren(lignes);
    filtrerTrophees();
  }
  function filtrerTrophees() {
    const recherche = searchKey($("rechercheTrophees").value.trim());
    const restants = $("aGagner").checked;
    let visibles = 0;
    for (const jeu of progressList.children) {
      jeu.hidden =
        !jeu.dataset.nom.includes(recherche) ||
        (restants && jeu.dataset.complet === "true");
      const metal=$("rarete").value;
      let nb=0;
      for(const ligne of jeu.querySelectorAll("[data-metal]")){
        ligne.hidden=(restants && ligne.classList.contains("gagne")) || (!!metal && ligne.dataset.metal!==metal);
        if(!ligne.hidden) nb++;
      }
      if(!nb) jeu.hidden=true;
      if (!jeu.hidden) visibles++;
    }
    $("aucunTrophee").hidden = visibles > 0;
  }
  $("rechercheTrophees").oninput = filtrerTrophees;
  $("rarete").onchange=filtrerTrophees;
  $("aGagner").onchange = filtrerTrophees;
  function renderCommands() {
    controls.replaceChildren();
    if (!allowed || !peer) return;
    info.textContent =
      "Mode test, commandes de " +
      current.name +
      ". Les scores de test ne comptent pas dans la progression commune.";
    for (const spec of peer.actions) {
      const row = el("div", "", "adminToolbar");
      let input = null;
      if (
        Number.isInteger(spec.min) &&
        Number.isInteger(spec.max) &&
        Number.isInteger(spec.default) &&
        spec.min <= spec.max &&
        spec.min >= 0 &&
        spec.max <= 100000000
      ) {
        const label = el("label", spec.label);
        input = document.createElement("input");
        input.type = "number";
        input.min = spec.min;
        input.max = spec.max;
        input.step = 1;
        input.value = spec.default;
        label.append(input);
        row.append(label);
      }
      const action = button(input ? "Appliquer" : spec.label, () =>
        command(spec, input),
      );
      row.append(action);
      controls.append(row);
    }
  }
  async function auth() {
    const epoch = ++authEpoch;
    let ok = false;
    try {
      ok = !!db && (await db.auth.getUser()).data.user?.id === ADMIN_ID;
    } catch {
      ok = false;
    }
    if (epoch !== authEpoch) return allowed;
    allowed = ok;
    b.hidden = !allowed || !expected();
    if (!allowed) {
      panel.hidden = true;
      controls.replaceChildren();
      op = null;
      clearTimeout(opTimer);
    }
    return allowed;
  }
  async function command(spec, input) {
    if (op || !peer) return;
    const before = peer;
    if (!(await auth()) || !peer || peer !== before || op) return;
    let v = input ? Number(input.value) : null;
    if (
      input &&
      (!input.value || !Number.isInteger(v) || v < spec.min || v > spec.max)
    ) {
      info.textContent = "Valeur invalide.";
      return;
    }
    const snapshot = peer,
      request = rand();
    op = { request };
    info.textContent = "Autorisation en cours…";
    try {
      const { data, error } = await db.rpc("math_v71_issue", {
        p_game: peer.game,
        p_nonce: peer.nonce,
        p_action: spec.id,
        p_value: v,
      });
      if (error) throw error;
      if (!allowed || peer !== snapshot || !op || op.request !== request)
        return;
      send("math:v71:command", {
        grant: data,
        action: spec.id,
        value: v,
        request,
      });
      opTimer = setTimeout(() => {
        if (op?.request === request) {
          op = null;
          info.textContent =
            "Pas de confirmation du jeu. Vérifie la connexion.";
        }
      }, 6500);
    } catch (e) {
      if (op?.request === request) {
        op = null;
        info.textContent =
          "Autorisation impossible : " + (e.message || "migration SQL requise");
      }
    }
  }
  addEventListener("message", (e) => {
    if (
      !current ||
      e.source !== frame.contentWindow ||
      e.origin !== target() ||
      !e.data ||
      typeof e.data !== "object"
    )
      return;
    const d = e.data;
    if (d.game !== expected()) return;
    if (
      d.type === "math:v71:ready" &&
      d.request === hello &&
      typeof d.nonce === "string" &&
      Array.isArray(d.actions)
    ) {
      clearTimeout(wait);
      peer = {
        game: d.game,
        nonce: d.nonce,
        origin: e.origin,
        actions: d.actions
          .filter(
            (s) =>
              s &&
              typeof s.id === "string" &&
              /^[a-z0-9-]{1,40}$/.test(s.id) &&
              typeof s.label === "string",
          )
          .slice(0, 25),
      };
      if (frame.dataset.libre !== "1") merge(d.game, d.progress);
      if (history[d.game])
        send("math:v71:restore", { progress: history[d.game] });
      if (!panel.hidden) renderCommands();
      return;
    }
    if (!peer || d.nonce !== peer.nonce) return;
    if (frame.dataset.libre !== "1" && d.type === "math:v71:progress") merge(d.game, d.progress);
    if (d.type === "math:v71:result" && op && op.request === d.request) {
      clearTimeout(opTimer);
      op = null;
      info.textContent =
        (d.ok ? "✓ " : "") +
        String(d.message || "Action terminée").slice(0, 250);
    }
  });
  frame.addEventListener("load", () => {
    clear();
    request();
  });
  $("back").addEventListener("click", () => {
    if (!current) clear();
  });
  $("jeuxDiagnosticClose").onclick = () => (panel.hidden = true);
  b.onclick = async () => {
    if (!(await auth())) return;
    panel.hidden = false;
    if (peer) renderCommands();
    else {
      info.textContent = "Connexion au jeu…";
      request();
    }
  };
  $("mathProgressHome").onclick = () => {
    showProgress();
    progressDialog.showModal();
    progressDialog.scrollTop=0;
    if ($("compte").open) $("compte").scrollIntoView({block:"start"});
  };
  progressDialog.addEventListener("close",()=>{ $("compte").open=false; });
  $("mathProgressClose").onclick = () => progressDialog.close();
  async function cloudUser() {
    if (!db) throw Error("Supabase indisponible");
    const { data, error } = await db.auth.getUser();
    if (error || !data.user)
      throw Error("Connecte-toi dans Compte.");
    if (data.user.id !== stockageJeux.uid) throw Error("Compte modifié, recharge la page.");
    return data.user.id;
  }
  // Conserver les choix des comptes qui avaient limité ou désactivé la synchro.
  const config = read("jeux.sync", null);
  const jeuxChoisis = config === false ? [] : ids.filter(id =>
    !Array.isArray(config?.ids) || config.ids.includes(id)
  );
  const auto = () => {
    if (jeuxChoisis.length && stockageJeux.uid && navigator.onLine) sync(stockageJeux.uid);
  };
  addEventListener("jeu:sortie", () => {
    if (!frame.contentDocument) return;
    const jeu = frame.contentWindow.MathV7;
    const id = frame.contentDocument.documentElement.dataset.mathGame;
    if (!jeu || jeu.isTest() || !ids.includes(id)) return;
    frame.contentWindow.sauverAventure?.();
    merge(id, jeu.terminer());
    envoyerJeu(id);
    setTimeout(auto, 100);
  });
  const s = stockageJeux, uid = s.uid, envoi = new Map();
  const autorise = id => uid && jeuxChoisis.includes(id);
  const cle = id => "math.v88.sync."+id;
  function local(id) {
    const snapshot=s.donnees(id);
    return JSON.stringify(snapshot,Object.keys(snapshot).sort());
  }
  async function distant(id) {
    const {data,error}=await db.from("math_v71_saves").select("snapshot,updated_at")
      .eq("user_id",uid).eq("game",id).maybeSingle();
    if(error) throw error;
    return data;
  }
  function appliquer(id,row) {
    const valeurs = Object.entries(row.snapshot);
    if(valeurs.some(([k,v])=>!s.accepte(id,k)||typeof v!=="string")) throw Error("Format inconnu");
    for(const [k,v] of valeurs) s.setItem(k,v);
    save(cle(id),{date:row.updated_at});
  }
  window.restaurerJeu = async id => {
    if(!autorise(id)||!db||!navigator.onLine) return;
    try {
      await envoi.get(id);
      const meta=read(cle(id),{});
      if(meta.attente) return;
      const row=await distant(id);
      if(!row || (!meta.conflit && meta.date===row.updated_at)) return;
      if((meta.conflit || !meta.date) && local(id)!=="{}") {
        if(!confirm("Une sauvegarde en ligne existe aussi pour ce jeu. La charger ? Annuler conserve la copie locale et suspend son envoi.")){
          save(cle(id),{conflit:true}); return;
        }
      }
      appliquer(id,row);
    } catch { toast("Partie locale conservée. Connexion indisponible."); }
  };
  window.recupererCadeau = async (g) => {
    const id=g.jeu;
    if (!db || !uid || g.joueur!==uid || !ids.includes(id) || current || modeLibre)
      throw Error("Reviens à l’accueil en mode normal.");
    await envoi.get(id);
    const meta=read(cle(id),{});
    if (meta.attente || meta.conflit)
      throw Error("Synchronise ce jeu avant de récupérer le cadeau. Ouvre-le puis reviens ici.");
    const row=await distant(id);
    const copie=JSON.parse(local(id));
    if (row && row.updated_at!==meta.date && Object.keys(copie).length)
      throw Error("Ouvre ce jeu pour charger sa dernière sauvegarde, puis reviens ici.");
    const {data,error}=await db.rpc("arcade_recevoir",{
      cadeau:g.id,version_attendue:row?.updated_at||null,copie:row?null:copie
    });
    if(error) {
      if(error.message==="Profil de jeu requis") throw Error("Crée d’abord ton profil dans Clash Royale puis reviens ici.");
      throw Error("Actualise la liste et vérifie ta sauvegarde avant de réessayer.");
    }
    try { appliquer(id,data); }
    catch { throw Error("Cadeau reçu en ligne. Rouvre le jeu pour charger ta sauvegarde."); }
  };
  function envoyerJeu(id) {
    if(!autorise(id)||!db) return;
    const donnees=local(id);
    if(donnees==="{}") return;
    const meta=read(cle(id),{});
    if(meta.conflit) return;
    save(cle(id),{...meta,attente:true});
    if(!navigator.onLine || envoi.has(id)) return;
    const travail=(async()=>{
      try{
        const date=new Date().toISOString();
        const ligne={user_id:uid,game:id,updated_at:date,snapshot:JSON.parse(donnees)};
        const table=db.from("math_v71_saves");
        const requete=meta.date ? table.update(ligne).eq("user_id",uid).eq("game",id).eq("updated_at",meta.date) : table.insert(ligne);
        const {data,error}=await requete.select("updated_at").maybeSingle();
        if(error && error.code!=="23505") throw error;
        if(!data) {
          save(cle(id),{...meta,conflit:true,attente:false});
          return toast("Sauvegarde modifiée ailleurs. Rouvre le jeu pour choisir.");
        }
        const attente=local(id)!==donnees;
        save(cle(id),{date:data.updated_at,attente});
        if(attente) setTimeout(()=>envoyerJeu(id),500);
      } catch { /* La copie reste en attente du prochain envoi. */ }
      finally { envoi.delete(id); }
    })();
    envoi.set(id,travail);
  }
  function sauverPartie() {
    const jeu=frame.contentWindow?.MathV7;
    const id=frame.contentDocument?.documentElement.dataset.mathGame;
    if(id && ids.includes(id) && jeu && !jeu.isTest()) envoyerJeu(id);
  }
  function reprendre() {
    auto();
    for(const id of ids) if(read(cle(id),{}).attente) envoyerJeu(id);
  }
  if(uid && db && jeuxChoisis.length){
    setTimeout(reprendre,250);
    setInterval(()=>{ if(navigator.onLine && !document.hidden)
      for(const id of ids) if(read(cle(id),{}).attente) envoyerJeu(id);
    },60000);
    setInterval(()=>{ if(frame.contentDocument) sauverPartie(); },15000);
    addEventListener("visibilitychange",()=>{ if(document.hidden && frame.contentDocument) sauverPartie(); });
    addEventListener("online", reprendre);
  }
  let enCours;
  async function sync(compte) {
    if (enCours) return enCours;
    enCours = synchroniser(compte);
    try { return await enCours; } finally { enCours = null; }
  }
  window.actualiserRecords = async () => {
    if (!uid || !db || !jeuxChoisis.length || !navigator.onLine) return false;
    if (enCours) await enCours;
    const jeu = frame.contentDocument && frame.contentWindow?.MathV7;
    const id = frame.contentDocument?.documentElement.dataset.mathGame;
    if (jeu && ids.includes(id) && !jeu.isTest()) merge(id, jeu.terminer());
    return sync(uid);
  };
  async function synchroniser(compte) {
    try {
      const uid = await cloudUser();
      if (compte && compte !== uid)
        throw Error("Compte modifié. Reconnecte-toi.");
      const { data, error } = await db
        .from("math_v71_progress")
        .select("game,progress")
        .eq("user_id", uid);
      if (error) throw error;
      for (const row of data || [])
        if (jeuxChoisis.includes(row.game)) merge(row.game, row.progress);
      const rows = Object.entries(history)
        .filter(([game, p]) => jeuxChoisis.includes(game) && clean(p))
        .map(([game, p]) => ({
          user_id: uid,
          game,
          progress: migrerTrophees(game, clean(p)),
          updated_at: new Date().toISOString(),
        }));
      if (rows.length) {
        const res = await db
          .from("math_v71_progress")
          .upsert(rows, { onConflict: "user_id,game" });
        if (res.error) throw res.error;
      }
      if (peer && history[peer.game])
        send("math:v71:restore", { progress: history[peer.game] });
      showProgress();
      return true;
    } catch {
      return false;
    }
  }

  if (db) db.auth.onAuthStateChange(() => setTimeout(auth, 0));
  auth();
})();
