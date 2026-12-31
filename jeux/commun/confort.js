const confortJeu = (() => {
  const id = location.pathname
    .split("/")
    .filter(Boolean)
    .filter((k) => k !== "index.html")
    .at(-1);
  const cle = "confort." + id;
  function lire(k, d) {
    try {
      return JSON.parse(stockageJeux.getItem(k)) ?? d;
    } catch {
      return d;
    }
  }
  const reg = {
    touches: {},
    taillePad: 48,
    hauteurPad: 0,
    positionPad: 100,
    opacitePad: 100,
    volume: 80,
    ambiance: 60,
    avis: true,
    pixels: 1.25,
    taille: 100,
    pad: matchMedia("(pointer:coarse)").matches,
    ...lire(cle, {}),

  };
  if(!lire(cle,{}).pixels&&(navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4))reg.pixels=.85;
  const sauver = () => stockageJeux.setItem(cle, JSON.stringify(reg));
  const appliquer = () => {
    const html = document.documentElement;
    html.classList.toggle(
      "repos",
      !!(reg.repos || lire("jeux_prefs", {}).motion),
    );
    html.classList.toggle("motifs", !!reg.motifs);
    html.classList.toggle("gauche", !!reg.gauche);
    html.style.setProperty("--tailleJeu", reg.taille + "%");
    if (!terrainJeu && reg.couleur) html.style.setProperty("--math-accent", reg.couleur);
  };
  appliquer();
  let pause = false,
    enAttente = false,
    reprise,
    cible,
    pausePartie = false,
    racine;
  // Le temps actif est commun au profil, aux chronos et au classement.
  let origine=performance.now(), cumul=0, suspendu=document.hidden;
  const attente=new Set();
  const temps=()=>cumul+(suspendu?0:performance.now()-origine);
  function horloge(){
    const stop=pause||pausePartie||document.hidden;
    if(stop===suspendu)return;
    cumul=temps();origine=performance.now();suspendu=stop;
    for(const t of attente)stop?t.arret():t.depart()
  }
  function delai(fn,ms){
    let timer,fin=temps()+ms;
    const t={
      arret(){clearTimeout(timer)},
      depart(){timer=setTimeout(()=>{attente.delete(t);fn()},Math.max(0,fin-temps()))},
      annuler(){t.arret();attente.delete(t)}
    };
    attente.add(t);
    if(!suspendu)t.depart();
    return t
  }
  document.addEventListener("visibilitychange",horloge);
  const touches = new Set();
  const clavier = (key, type) => {
    const code =
      key === " "
        ? "Space" : key === "Shift" ? "ShiftLeft"
        : key.length === 1
          ? "Key" + key.toUpperCase()
          : key;
    document.body.dispatchEvent(
      new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true }),
    );
  };
  for (const type of ["keydown", "keyup"])
    addEventListener(
      type,
      (e) => {
        if (
          !e.isTrusted ||
          id === "pendu" ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.target.matches?.("input,textarea,select") ||
          e.target.closest?.(".commandesJeu")
        )
          return;
        const alias=["2048","doodle","invasion","casse-brique","diepio","tetris","geometry-dash","flappy-birth","dino"].includes(id)
          ? {z:"ArrowUp",q:"ArrowLeft",s:"ArrowDown",d:"ArrowRight"} : {};
        const key = reg.touches[e.key.toLowerCase()]||lire("touches125",{})[e.key.toLowerCase()]||alias[e.key.toLowerCase()];
        if (key) {
          e.preventDefault();
          e.stopImmediatePropagation();
          clavier(key, type);
        }
      },
      true,
    );
  const groupes = new WeakMap();
  const effetsActifs = lire("jeux_prefs", {}).sfx !== false;
  function audio(ctx, genre = "volume") {
    if (!groupes.has(ctx)) groupes.set(ctx, {});
    const sorties = groupes.get(ctx);
    if (!sorties[genre]) {
      sorties[genre] = ctx.createGain();
      sorties[genre].connect(ctx.destination);
    }
    sorties[genre].gain.value = effetsActifs ? reg[genre] / 100 : 0;
    return sorties[genre];
  }
  const animer = (fn) =>
    requestAnimationFrame(function attendre(t) {
      if (pause || document.hidden)
        requestAnimationFrame(attendre);
      else fn(t);
    });
  function intervalle(fn, delai, ...args) {
    return setInterval(() => {
      if (!pause && !document.hidden) fn(...args);
    }, delai);
  }
  function interrompre(manuel=false) {
    if (enAttente || pause || !racine || (manuel!==true && !reg.pauseAuto)) return;
    pause = true;horloge();
    const p=lire("math.v71.progress."+id,{})||{};
    const liste=tropheesJeu(id,p);
    const acquis=liste.filter(t=>t[3]).length;
    const bilan=reprise.querySelector("progress");
    bilan.max=liste.length;bilan.value=acquis;
    reprise.querySelector("strong").textContent=acquis+" / "+liste.length+" trophées";
    reprise.querySelector("small").textContent=objectifsJeux[id].metric+" · "+Number(p.best||0).toLocaleString("fr-FR");
    reprise.querySelector("p").textContent=guidesJeux[id]?.[1]||"";
    reprise.showModal();
  }
  addEventListener("blur", interrompre);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) interrompre();
  });
  function installer(root) {
    racine = root;
    const q = (s) => root.querySelector(s);
    const panneau = document.createElement("dialog");
    panneau.innerHTML = `<style>dialog{box-sizing:border-box;max-width:min(94vw,480px);max-height:88dvh;overflow:auto;color:white;background:var(--fete-panel,#171b26);border:1px solid #8993ad;border-radius:12px;padding:18px}dialog::backdrop{background:#050a14aa}dialog label{margin:8px 0}dialog input:not([type=checkbox]){max-width:100%}dialog fieldset{margin:12px 0;border:1px solid #677285}dialog button{margin:4px}</style>
    <button id="quitterConfort">Reprendre</button><h2>Réglages</h2><p id="objectifSuivi"></p>
    <details open><summary>Commandes</summary><p>Choisis tes touches.</p>
    <button data-clavier="zqsd">AZERTY</button><button data-clavier="wasd">QWERTY</button><button data-clavier="">Par défaut</button>
    <div id="actionsTouches"></div><output role="status"></output>
    <label><span><input type="checkbox" data-reg="pad"> Boutons tactiles</span></label>
    <label><span><input type="checkbox" data-reg="gauche"> Mode gaucher</span></label>
    <label>Taille des boutons<input type="range" min="36" max="72" data-reg="taillePad"></label>
    <label>Position horizontale<input type="range" min="0" max="100" data-reg="positionPad"></label>
    <label>Hauteur des boutons<input type="range" min="0" max="65" data-reg="hauteurPad"></label>
    <label>Opacité des boutons<input type="range" min="45" max="100" data-reg="opacitePad"></label>
    <p id="manette"></p></details>
    <details><summary>Affichage et son</summary>
    <label>Effets sonores<input type="range" data-reg="volume"></label>
    <label>Ambiance<input type="range" data-reg="ambiance"></label>
    <label><span><input type="checkbox" data-reg="avis"> Alertes de trophées</span></label>
    <label><span><input type="checkbox" data-reg="repos"> Réduire les mouvements</span></label>
    <label><span><input type="checkbox" data-reg="motifs"> Motifs de couleur</span></label>
    <label>Taille des menus<input type="range" min="90" max="135" data-reg="taille"></label>
    <label>Qualité 3D au redémarrage<select data-reg="pixels"><option value="0.75">Économie</option><option value="1.25">Équilibrée</option><option value="2">Élevée</option></select></label>
    <label>Couleur du jeu<input type="color" data-reg="couleur"></label><p id="contraste"></p></details>
    <label><span><input type="checkbox" data-reg="pauseAuto"> Pause en arrière-plan</span></label>
    <label><span><input type="checkbox" data-reg="instant"> Reprendre sans décompte</span></label>
`;
    root.append(panneau);
    const commandes = document.createElement("button");
    commandes.textContent = "Réglages";
    commandes.id = "confort";
    q("#launchers").append(commandes);
    const fermer = () => {
      panneau.querySelector("output").textContent="";
      pause = false;horloge();cible=null;
      q("#launchers").hidden = true;
      q("#ouvrir").setAttribute("aria-expanded", "false");
      q("#ouvrir").focus();
    };
    panneau.onclose = fermer;
    commandes.onclick = () => {
      pause = true;horloge();
      panneau.showModal();
      q("#objectifSuivi").textContent = objectif();
    };
    q("#quitterConfort").onclick = () => panneau.close();

    reprise = document.createElement("dialog");
    reprise.innerHTML =
      `<h2>Pause</h2><small></small><strong></strong>
       <progress aria-label="Trophées obtenus"></progress>
       <button>Reprendre</button><details><summary>Commandes</summary><p></p></details>`;
    reprise.id="pauseRapide";
    reprise.setAttribute("aria-label","Pause");
    root.append(reprise);
    reprise.oncancel = (e) => e.preventDefault();
    reprise.querySelector("button").onclick = (e) => {
      if(reg.instant){reprise.close();pause=false;horloge();return}
      enAttente = true;
      e.target.disabled = true;
      let reste = 3;
      e.target.textContent = reste;
      const minuteur = setInterval(() => {
        if (--reste) {
          e.target.textContent = reste;
          return;
        }
        clearInterval(minuteur);
        reprise.close();
        pause = enAttente = false;horloge();
        e.target.disabled = false;
        e.target.textContent = "Reprendre";
      }, 1000);
    };
    const actions = [
      "ArrowUp",
      "ArrowLeft",
      "ArrowDown",
      "ArrowRight",
      " ",
      "Enter",
    ];
    const noms = ["Haut", "Gauche", "Bas", "Droite", "Action", "Valider"];
    function liste() {
      const div = q("#actionsTouches");
      div.replaceChildren();
      actions.forEach((action, i) => {
        const b = document.createElement("button");
        b.textContent =
          noms[i] +
          " — " +
          (Object.keys(reg.touches).find((k) => reg.touches[k] === action) ||
            "origine");
        b.onclick = () => {
          cible = action;
          panneau.querySelector("output").textContent = "Appuie sur une touche";
          b.focus();
        };
        div.append(b);
      });
    }
    liste();
    panneau.addEventListener("keydown", (e) => {
      if (!cible) return;
      if (e.key === "Escape") {
        e.preventDefault();e.stopPropagation();panneau.querySelector("output").textContent = "Annulé";
        cible = null;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const k = e.key.toLowerCase();
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (reg.touches[k] && reg.touches[k] !== cible)
      ) {
        panneau.querySelector("output").textContent = "Touche indisponible";
        return;
      }
      for (const nom in reg.touches)
        if (reg.touches[nom] === cible) delete reg.touches[nom];
      reg.touches[k] = cible;
      cible = null;
      sauver();
      liste();
      panneau.querySelector("output").textContent = "Enregistré";
    });
    for (const b of panneau.querySelectorAll("[data-clavier]"))
      b.onclick = () => {
        reg.touches = Object.fromEntries(
          [...b.dataset.clavier].map((k, i) => [k, actions[i]]),
        );
        sauver();
        liste();
      };
    const pad = document.createElement("div");
    pad.style.cssText =
      "position:fixed;touch-action:none;display:flex;gap:3px;align-items:center";
    root.append(pad);
    const positions128=['positionPad','hauteurPad','taillePad','opacitePad','gauche'];
    const valeurs128=()=>Object.fromEntries(positions128.map(k=>[k,reg[k]??false]));
    reg.orientation128??={portrait:valeurs128(),paysage:valeurs128()};
    let vue128='';
    function placer() {
      const vue=innerWidth>innerHeight?'paysage':'portrait';
      if(vue!==vue128){
        vue128=vue;Object.assign(reg,reg.orientation128[vue]);
        for(const k of positions128){
          const input=q('[data-reg="'+k+'"]');
          if(k==='gauche')input.checked=!!reg[k];else input.value=reg[k]
        }
      }
      pad.style.display = reg.pad && pad.childElementCount ? "flex" : "none";
      const taille = Math.min(
        reg.taillePad || 48,
        Math.floor(innerWidth / 2) - 4,
      );
      for (const b of pad.children)
        b.style.cssText =
          "padding:0;min-width:50px;width:" +
          taille +
          "px;height:" +
          taille +
          "px;font-size:11px";
      pad.style.opacity=reg.opacitePad/100;
      pad.style.left =
        Math.max(
          0,
          Math.min(
            innerWidth - pad.offsetWidth,
            4+(innerWidth-pad.offsetWidth-8)*(reg.gauche?100-reg.positionPad:reg.positionPad)/100,
          ),
        ) + "px";
      pad.style.top =
        Math.max(
          0,
          Math.min(
            innerHeight - pad.offsetHeight,
            innerHeight - pad.offsetHeight - 8 - innerHeight*reg.hauteurPad/100,
          ),
        ) + "px";
    }
    const action = ["agario","badminton","casse-brique","diepio","dino","doodle","fish",
      "flappy-birth","geometry-dash","invasion","jeu-de-voiture","parkour","restaurant",
      "slitherio","tetris","traineau-du-pere-noel"].includes(id);
    const boutons = action ? [[" ", "Action"]] : [];
    if(id==="slitherio")boutons.push(["Shift","Dash"]);
    if(id==="survit-au-zombit")boutons.push([" ","Dash"],["e","Pouvoir"]);
    if(!boutons.length){
      for(const nom of ["pad","gauche","taillePad","positionPad","hauteurPad","opacitePad"])q('[data-reg="'+nom+'"]').closest("label").hidden=true;
    }
    if (id === "pendu") q("#actionsTouches").closest("details").hidden = true;
    if (id !== "jeu-de-voiture") q('[data-reg="ambiance"]').closest("label").hidden = true;
    if (!["jeu-de-voiture","fish","tower-defence","survit-au-zombit","traineau-du-pere-noel","gere-ton-village"].includes(id))
      q('[data-reg="pixels"]').closest("label").hidden = true;
    pad.id="actionsTactiles";
    boutons.forEach(([key, titre]) => {
      const b = document.createElement("button");
      b.textContent = titre;
      pad.append(b);
      let contact = null;
      b.onpointerdown = (e) => {
        e.preventDefault();
        if (contact !== null || pause) return;
        b.setPointerCapture(e.pointerId);
        contact = e.pointerId;
        clavier(key, "keydown");
      };
      function relacher(e) {
        if (contact === null || (e.pointerId != null && e.pointerId !== contact)) return;
        contact = null;
        clavier(key, "keyup");
      }
      b.onpointerup = b.onpointercancel = b.onlostpointercapture = relacher;
      addEventListener("blur", relacher);
    });
    placer();
    addEventListener("resize", placer);
    new ResizeObserver(placer).observe(document.documentElement);
    for (const input of panneau.querySelectorAll("[data-reg]")) {
      const k = input.dataset.reg;
      if(k==="couleur" && terrainJeu){
        input.disabled=true;
        input.closest("label").style.display="none";
        continue;
      }
      if (input.type === "checkbox") input.checked = !!reg[k];
      else input.value = reg[k] ?? (k === "couleur" ? "#a0baff" : 42);
      input.oninput = () => {
        reg[k] =
          input.type === "checkbox"
            ? input.checked
            : input.type === "color"
              ? input.value
              : Number(input.value);
        if (k === "couleur") {
          const [r, g, b] = reg.couleur
            .slice(1)
            .match(/../g)
            .map((x) => parseInt(x, 16) / 255)
            .map((v) =>
              v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
            );
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          q("#contraste").textContent =
            lum > 0.179
              ? "Écriture noire recommandée"
              : "Écriture blanche recommandée";
        }
        if(positions128.includes(k))reg.orientation128[vue128]=valeurs128();
        sauver();
        appliquer();
        placer();
      };
    }
    let nomPad = "";
    setInterval(() => {
      if (document.hidden || reprise.open) return;
      let manette;
      try {
        manette = Array.from(navigator.getGamepads?.() || []).find(Boolean);
      } catch {
        return;
      }
      if (nomPad !== manette?.id) {
        nomPad = manette?.id;
        q("#manette").textContent = nomPad || "Aucune manette détectée";
      }
      const [x, y] = manette?.axes || [0, 0];
      const presses = [y < -0.55, x < -0.55, y > 0.55, x > 0.55, false, false];
      actions.forEach((key, i) => {
        const appui =
          presses[i] || manette?.buttons[[12, 14, 13, 15, 0, 1][i]]?.pressed;
        if (!!appui === touches.has(key)) return;
        if (appui) touches.add(key);
        else touches.delete(key);
        const zone = root.querySelector("dialog[open]") || document;
        const liste = [
          ...zone.querySelectorAll("button:not(:disabled),select,input"),
        ].filter((b) => b.offsetWidth);
        if (
          liste.length &&
          appui &&
          (panneau.open || document.querySelector("#menu")?.offsetWidth)
        ) {
          const index = liste.indexOf(
            zone === document ? document.activeElement : root.activeElement,
          );
          if (i < 4)
            liste[
              (index + (i < 2 ? -1 : 1) + liste.length) % liste.length
            ].focus();
          else liste[index]?.click();
        } else clavier(key, appui ? "keydown" : "keyup");
      });
    }, 50);
  }
  function objectif() {
    const suivi = lire("suivi." + id, null);
    const p = lire("math.v71.progress." + id, {});
    const liste = tropheesJeu(id, p);
    const choisis=liste.filter(t=>[suivi].flat().includes(t[1])&&!t[3]);
    if(choisis.length)return choisis.map(t=>t[2]+(t[5]?" ("+t[4]+"/"+t[5]+")":"")).join(" · ");
    const prochain=liste.find(t=>!t[3]);
    return prochain
      ? "Objectif — " +
          prochain[2] +
          (prochain[5] ? " (" + prochain[4] + "/" + prochain[5] + ")" : "")
      : "Tous les trophées sont obtenus.";
  }
  return {
    id,
    reg,
    animer,
    intervalle,
    audio,
    installer,
    objectif,
    temps,delai,
    etatPartie(arret){pausePartie=!!arret;horloge()},
    suspendre:()=>interrompre(true),
    get pause() {
      return pause;
    },
  };
})();

function fenetreJeu(titre) {
  const d = document.createElement("dialog");
  d.className = "atelierJeu";
  const h = document.createElement("h2");
  h.textContent = titre;
  const b = document.createElement("button");
  b.textContent = "Fermer";
  b.onclick = () => d.close();
  d.append(b, h);
  for (const type of ["keydown", "keyup", "pointerdown", "click", "touchstart"])
    d.addEventListener(type, (e) => e.stopPropagation());
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  return d;
}

// Les jeux autonomes créent parfois le terrain après le chargement de la page.
if(typeof MutationObserver!=="undefined")document.addEventListener("DOMContentLoaded",()=>{
 const decrire=e=>{
  if(e.matches("canvas:not([aria-label]):not([aria-hidden])"))e.setAttribute("aria-label","Terrain de "+document.title);
  if(e.matches("#score,#gameOver,[data-score],#turn,#status,#result")&&!e.hasAttribute("aria-live"))
    e.setAttribute("aria-live","polite");
 };
 const cible="canvas,#score,#gameOver,[data-score],#turn,#status,#result";
 document.querySelectorAll(cible).forEach(decrire);
 new MutationObserver(list=>{
  for(const record of list)for(const e of record.addedNodes)if(e.nodeType===1){
    decrire(e);if(e.childElementCount)e.querySelectorAll(cible).forEach(decrire)
  }
 }).observe(document.body,{childList:true,subtree:true})
});
