(() => {
  "use strict";
  const frame = $("frame"),
    b = $("jeuxDiagnostic"),
    panel = $("jeuxDiagnosticPanel"),
    info = $("jeuxDiagnosticInfo"),
    controls = $("mathAdminControls"),
    progressButton = $("mathProgressButton"),
    progressDialog = $("mathProgressDialog"),
    progressList = $("mathProgressList"),
    cloudInfo = $("mathCloudInfo");
  const ids = [...dossiers.values()];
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
    authEpoch = 0,
    backupPending = null;
  const nativeButton = $("mathNativeSave"),
    restoreButton = $("mathNativeRestore");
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
    backupPending = null;
    nativeButton.disabled = restoreButton.disabled = true;
    clearTimeout(wait);
    clearTimeout(opTimer);
    op = null;
    controls.replaceChildren();
    panel.hidden = true;
    progressButton.hidden = false;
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
    if ($("autoSync").checked)
      $("syncAttente").textContent = "Modifications locales en attente.";
    save("math.v71.progress", history);
    if (progressDialog.open) showProgress();
  }
  function showProgress() {
    const ouverts = new Set(
      [...progressList.querySelectorAll("details[open]")].map((d) => d.id),
    );
    const lignes = document.createDocumentFragment();
    let total = 0,
      possibles = 0,
      platines = 0;
    for (const id of ids) {
      const p = clean(history[id]);
      if (p) migrerTrophees(id, p);
      const liste = tropheesJeu(id, p);
      possibles += liste.length;
      if (liste.at(-1)[3]) platines++;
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
      jeu.append(resume);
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
              " défis restants pour compléter la collection",
      );
      vue.append(titre);
      jeu.append(vue);
      for (const [metal, cle, critere, ok, n, max] of liste) {
        const ligne = el("p", "", ok ? "gagne" : "verrouille");
        ligne.append(
          el("strong", metal),
          el("span", critere),
          el("small", ok ? "Obtenu" : "À gagner"),
        );
        const date = p?.dates?.[cle];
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
        } else {
          const vitrine = read("vitrine", []);
          const nomCle = id + "#" + cle;
          const expose = vitrine.includes(nomCle);
          ligne.append(
            button(expose ? "Retirer" : "Exposer", () => {
              if (!expose && vitrine.length >= 3)
                return toast("Retire d’abord un des trois trophées exposés.");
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
    $("bilan").textContent =
      total +
      " trophées obtenus sur " +
      possibles +
      " — " +
      platines +
      " platine" +
      (platines > 1 ? "s" : "");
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
      if (!jeu.hidden) visibles++;
      for (const ligne of jeu.querySelectorAll(".gagne"))
        ligne.hidden = restants;
    }
    $("aucunTrophee").hidden = visibles > 0;
  }
  $("rechercheTrophees").oninput = filtrerTrophees;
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
        backup: d.backup === true,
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
      nativeButton.disabled = restoreButton.disabled = !peer.backup;
      merge(d.game, d.progress);
      if (history[d.game])
        send("math:v71:restore", { progress: history[d.game] });
      if (!panel.hidden) renderCommands();
      return;
    }
    if (!peer || d.nonce !== peer.nonce) return;
    if (d.type === "math:v71:progress") merge(d.game, d.progress);
    if (d.type === "math:v71:backup-result") finishBackup(d);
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
  progressButton.onclick = $("mathProgressHome").onclick = () => {
    showProgress();
    progressDialog.showModal();
  };
  $("mathProgressClose").onclick = () => progressDialog.close();
  async function cloudUser() {
    if (!db) throw Error("Supabase indisponible");
    const { data, error } = await db.auth.getUser();
    if (error || !data.user)
      throw Error("Ouvre « Mon compte » et connecte-toi pour synchroniser.");
    if (data.user.id !== stockageJeux.uid) throw Error("Compte modifié, recharge la page.");
    return data.user.id;
  }
  const selection = $("choixSync");
  const config = read("jeux.sync", null);
  for (const g of GAMES.filter((g) => g.dossier))
    selection.add(
      new Option(
        g.name,
        g.dossier,
        false,
        !config || config.ids.includes(g.dossier),
      ),
    );
  const selectionIds = () =>
    Array.from(selection.selectedOptions, (o) => o.value);
  const automatic = $("autoSync");
  automatic.checked = !!stockageJeux.uid && config !== false;
  automatic.onchange = async () => {
    if (!automatic.checked) {
      save("jeux.sync", false);
      return;
    }
    try {
      save("jeux.sync", { uid: await cloudUser(), ids: selectionIds() });
    } catch (e) {
      automatic.checked = false;
      $("syncAttente").textContent = e.message;
    }
  };
  selection.onchange = () => {
    if (automatic.checked) automatic.onchange();
  };
  const auto = () => {
    if (automatic.checked && stockageJeux.uid && navigator.onLine) sync(stockageJeux.uid);
  };
  addEventListener("jeu:sortie", () => {
    if (!versionGitHub || !frame.contentDocument) return;
    const jeu = frame.contentWindow.MathV7;
    const id = frame.contentDocument.documentElement.dataset.mathGame;
    if (!jeu || jeu.isTest() || !ids.includes(id)) return;
    merge(id, jeu.terminer());
    envoyerJeu(id);
    setTimeout(auto, 100);
  });
  const s = stockageJeux, uid = s.uid, envoi = new Map();
  const etat = message => $("etatSauvegarde").textContent = message;
  const autorise = id => uid && automatic.checked && selectionIds().includes(id);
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
      etat("Sauvegarde chargée · "+id);
    } catch { etat("Lecture en ligne indisponible. Partie locale conservée."); }
  };
  function envoyerJeu(id) {
    if(!autorise(id)||!db) return;
    const donnees=local(id);
    if(donnees==="{}") return;
    const meta=read(cle(id),{});
    if(meta.conflit) return etat("Deux sauvegardes pour "+id+" · choisis la copie à restaurer.");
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
          return etat("Sauvegarde modifiée ailleurs · rouvre "+id+" pour la vérifier.");
        }
        const attente=local(id)!==donnees;
        save(cle(id),{date:data.updated_at,attente});
        etat("Sauvegardé · "+id+" · "+new Date().toLocaleTimeString("fr-BE"));
        if(attente) setTimeout(()=>envoyerJeu(id),500);
      } catch { etat("Copie locale conservée · nouvel essai automatique."); }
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
  if(uid && db){
    etat(automatic.checked?"Sauvegarde automatique activée":"Sauvegarde automatique désactivée");
    setTimeout(reprendre,250);
    setInterval(()=>{ if(navigator.onLine && !document.hidden)
      for(const id of ids) if(read(cle(id),{}).attente) envoyerJeu(id);
    },60000);
    setInterval(()=>{ if(versionGitHub && frame.contentDocument) sauverPartie(); },15000);
    addEventListener("visibilitychange",()=>{ if(document.hidden && frame.contentDocument) sauverPartie(); });
    addEventListener("online", reprendre);
  }
  $("mathCloudSync").onclick = () => sync();
  let enCours = false;
  async function sync(compte) {
    if (enCours) return;
    const jeuxChoisis = selectionIds();
    if (!jeuxChoisis.length) {
      cloudInfo.textContent = "Sélectionne au moins un jeu.";
      return;
    }
    enCours = true;
    cloudInfo.textContent = "Synchronisation…";
    try {
      const uid = await cloudUser();
      if (compte && compte !== uid)
        throw Error("Le compte associé à cette synchronisation a changé.");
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
      cloudInfo.textContent = "Progression commune synchronisée.";
      $("syncAttente").textContent =
        "Dernière synchronisation à " + new Date().toLocaleTimeString("fr-BE");
    } catch (e) {
      cloudInfo.textContent =
        "Synchronisation indisponible : " + (e.message || "erreur");
    } finally {
      enCours = false;
    }
  }

  const nativeMessage = $("mathNativeMessage");
  function backupInfo(s) {
    nativeMessage.textContent = s;
    toast(s);
  }
  async function nativeStart(restore) {
    if (!peer?.backup || backupPending) return;
    const snap = peer;
    let uid = null;
    try {
      uid = await cloudUser();
    } catch {
      return backupInfo(
        "Connexion au compte impossible. Réessaie avant de synchroniser.",
      );
    }
    if (peer !== snap) return;
    const request = rand();
    let data = null;
    try {
      if (restore) {
        data = read(
          "math.v71.native." + (uid || "guest") + "." + snap.game,
          null,
        );
        if (uid) {
          const res = await db
            .from("math_v71_saves")
            .select("snapshot")
            .eq("user_id", uid)
            .eq("game", snap.game)
            .maybeSingle();
          if (res.error) throw res.error;
          if (res.data) {
            if (
              data &&
              JSON.stringify(data) !== JSON.stringify(res.data.snapshot)
            ) {
              const mesures = (s) =>
                Object.keys(s).length +
                " éléments, " +
                new Blob([JSON.stringify(s)]).size +
                " octets";
              if (
                confirm(
                  "Les sauvegardes diffèrent. Copie en ligne (" +
                    mesures(res.data.snapshot) +
                    "), copie locale (" +
                    mesures(data) +
                    "). OK pour choisir la copie en ligne ou Annuler pour garder la locale.",
                )
              )
                data = res.data.snapshot;
            } else data = res.data.snapshot;
          }
        }
        if (!data) throw Error("Aucune sauvegarde disponible");
      }
      backupPending = { request, game: snap.game, uid, restore };
      progressDialog.close();
      send(restore ? "math:v71:apply-backup" : "math:v71:backup", {
        request,
        ...(restore ? { data } : {}),
      });
      setTimeout(() => {
        if (backupPending?.request === request) {
          backupPending = null;
          backupInfo("Le jeu ne confirme pas la sauvegarde.");
        }
      }, 60000);
    } catch (e) {
      backupPending = null;
      backupInfo(e.message || "Sauvegarde indisponible");
    }
  }
  const distantManuel = distant;
  async function finishBackup(d) {
    if (!backupPending || d.request !== backupPending.request) return;
    const p = backupPending;
    backupPending = null;
    if (!d.ok) return backupInfo(d.message || "Action annulée");
    if (p.restore) return backupInfo(d.message || "Sauvegarde restaurée");
    const data = d.data;
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      Object.entries(data).some(
        ([k, v]) => typeof k !== "string" || typeof v !== "string",
      ) ||
      JSON.stringify(data).length > 300000
    )
      return backupInfo("Données de sauvegarde invalides");
    const cleLocale = "math.v71.native." + p.uid + "." + p.game;
    const precedent = read(cleLocale, null);
    save("math.v71.native." + (p.uid || "guest") + "." + p.game, data);
    if (p.uid) {
      try {
        if ((await cloudUser()) !== p.uid) throw Error("Compte changé");
        const distant = await db
          .from("math_v71_saves")
          .select("snapshot,updated_at")
          .eq("user_id", p.uid)
          .eq("game", p.game)
          .maybeSingle();
        if (distant.error) throw distant.error;
        const enLigne = distant.data?.snapshot;
        if (
          enLigne &&
          JSON.stringify(enLigne) !== JSON.stringify(precedent) &&
          JSON.stringify(enLigne) !== JSON.stringify(data) &&
          !confirm(
            "Sauvegarde en ligne différente du " +
              new Date(distant.data.updated_at).toLocaleString("fr-BE") +
              ". Remplacer ses " +
              Object.keys(enLigne).length +
              " éléments par les " +
              Object.keys(data).length +
              " éléments locaux ?",
          )
        )
          return backupInfo(
            "Copie locale enregistrée. Sauvegarde en ligne inchangée.",
          );
        const { error } = await db.from("math_v71_saves").upsert(
          {
            user_id: p.uid,
            game: p.game,
            snapshot: data,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,game" },
        );
        if (error) throw error;
        const copie=await distantManuel(p.game);
        if(copie) save(cle(p.game),{date:copie.updated_at});
        return backupInfo("Sauvegarde locale et cloud enregistrée.");
      } catch (e) {
        return backupInfo(
          "Sauvegarde locale uniquement : " +
            (e.message || "cloud indisponible"),
        );
      }
    }
    backupInfo("Sauvegarde locale enregistrée.");
  }
  nativeButton.onclick = () => nativeStart(false);
  restoreButton.onclick = () => nativeStart(true);
  if (db) db.auth.onAuthStateChange(() => setTimeout(auth, 0));
  auth();
})();
