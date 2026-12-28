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
    volume: 80,
    ambiance: 60,
    avis: true,
    pixels: 1.25,
    taille: 100,
    ...lire(cle, {}),
  };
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
    if (reg.couleur) html.style.setProperty("--math-accent", reg.couleur);
  };
  appliquer();
  let pause = false,
    enAttente = false,
    reprise,
    cible,
    entrainement = false,
    racine;
  const touches = new Set();
  const clavier = (key, type) => {
    const code =
      key === " "
        ? "Space"
        : key.length === 1
          ? "Key" + key.toUpperCase()
          : key;
    (document.activeElement || document.body).dispatchEvent(
      new KeyboardEvent(type, { key, code, bubbles: true, cancelable: true }),
    );
  };
  for (const type of ["keydown", "keyup"])
    addEventListener(
      type,
      (e) => {
        if (
          !e.isTrusted ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.target.matches?.("input,textarea,select") ||
          e.target.closest?.(".commandesJeu")
        )
          return;
        const key = reg.touches[e.key.toLowerCase()];
        if (key) {
          e.preventDefault();
          e.stopImmediatePropagation();
          clavier(key, type);
        }
      },
      true,
    );
  const groupes = new WeakMap();
  function audio(ctx, genre = "volume") {
    if (!groupes.has(ctx)) groupes.set(ctx, {});
    const sorties = groupes.get(ctx);
    if (!sorties[genre]) {
      sorties[genre] = ctx.createGain();
      sorties[genre].connect(ctx.destination);
    }
    sorties[genre].gain.value = reg[genre] / 100;
    return sorties[genre];
  }
  const animer = (fn) =>
    requestAnimationFrame(function attendre(t) {
      if (pause || (entrainement && Math.floor(t / 16.667) % 4 === 0))
        requestAnimationFrame(attendre);
      else fn(t);
    });
  function intervalle(fn, delai, ...args) {
    return setInterval(() => {
      if (!pause) fn(...args);
    }, delai);
  }
  function interrompre() {
    if (enAttente || pause || !racine || !reg.pauseAuto) return;
    pause = true;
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
    <button id="quitterConfort">Retour au jeu</button><h2>Mon jeu</h2><p id="objectifSuivi"></p>
    <details open><summary>Commandes</summary><p>Choisis les touches de direction, puis personnalise chaque action.</p>
    <button data-clavier="zqsd">AZERTY</button><button data-clavier="wasd">QWERTY</button><button data-clavier="">Par défaut</button>
    <div id="actionsTouches"></div><output role="status"></output>
    <label><span><input type="checkbox" data-reg="pad"> Afficher les commandes tactiles</span></label>
    <label><span><input type="checkbox" data-reg="gauche"> Mode gaucher</span></label>
    <label>Taille des boutons<input type="range" min="36" max="72" data-reg="taillePad"></label>
    <p>Déplace le pavé avec sa poignée. Les positions portrait et paysage sont indépendantes.</p>
    <p id="manette"></p></details>
    <details><summary>Affichage et son</summary>
    <label>Volume des effets<input type="range" data-reg="volume"></label>
    <label>Ambiance du jeu<input type="range" data-reg="ambiance"></label>
    <label><span><input type="checkbox" data-reg="avis"> Notifications des trophées</span></label>
    <label><span><input type="checkbox" data-reg="repos"> Réduire les mouvements</span></label>
    <label><span><input type="checkbox" data-reg="motifs"> Distinguer les couleurs par des motifs</span></label>
    <label>Taille des menus<input type="range" min="90" max="135" data-reg="taille"></label>
    <label>Qualité 3D au prochain démarrage<select data-reg="pixels"><option value="0.75">Économie</option><option value="1.25">Équilibrée</option><option value="2">Élevée</option></select></label>
    <label>Couleur du jeu<input type="color" data-reg="couleur"></label><p id="contraste"></p></details>
    <label><span><input type="checkbox" data-reg="pauseAuto"> Suspendre les animations en quittant l’onglet</span></label>
    <button id="ralenti">Entraînement ralenti sans sauvegarde</button>`;
    root.append(panneau);
    const commandes = document.createElement("button");
    commandes.textContent = "Confort";
    commandes.id = "confort";
    q("#launchers").append(commandes);
    const fermer = () => {
      pause = false;
      q("#launchers").hidden = true;
      q("#ouvrir").setAttribute("aria-expanded", "false");
      q("#ouvrir").focus();
    };
    panneau.onclose = fermer;
    commandes.onclick = () => {
      pause = true;
      panneau.showModal();
      q("#objectifSuivi").textContent = objectif();
    };
    q("#quitterConfort").onclick = () => panneau.close();
    q("#ralenti").onclick = () => {
      entrainement = true;
      stockageJeux.isoler();
      panneau.close();
      MathV7.notice(
        "Entraînement actif. Relance le jeu pour revenir au mode normal.",
      );
    };
    reprise = document.createElement("dialog");
    reprise.innerHTML =
      "<p>Animations suspendues</p><button>Reprendre</button>";
    root.append(reprise);
    reprise.oncancel = (e) => e.preventDefault();
    reprise.querySelector("button").onclick = (e) => {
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
        pause = enAttente = false;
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
          q("output").textContent = "Appuie sur une touche";
          b.focus();
        };
        div.append(b);
      });
    }
    liste();
    panneau.addEventListener("keydown", (e) => {
      if (!cible) return;
      if (e.key === "Escape") {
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
        q("output").textContent = "Touche indisponible";
        return;
      }
      for (const nom in reg.touches)
        if (reg.touches[nom] === cible) delete reg.touches[nom];
      reg.touches[k] = cible;
      cible = null;
      sauver();
      liste();
      q("output").textContent = "Enregistré";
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
    pad.innerHTML = "<button aria-label='Déplacer le pavé'>☰</button>";
    root.append(pad);
    function placer() {
      const pos = reg[innerWidth > innerHeight ? "horizontal" : "vertical"];
      pad.style.display = reg.pad ? "flex" : "none";
      const taille = Math.min(
        reg.taillePad || 42,
        Math.floor(innerWidth / 6) - 4,
      );
      for (const b of pad.children)
        b.style.cssText =
          "padding:0;width:" +
          taille +
          "px;height:" +
          taille +
          "px;font-size:11px";
      pad.style.left =
        Math.max(
          0,
          Math.min(
            innerWidth - pad.offsetWidth,
            pos?.[0] ?? (reg.gauche ? 4 : innerWidth - pad.offsetWidth - 4),
          ),
        ) + "px";
      pad.style.top =
        Math.max(
          0,
          Math.min(
            innerHeight - pad.offsetHeight,
            pos?.[1] ?? innerHeight - pad.offsetHeight - 8,
          ),
        ) + "px";
    }
    pad.firstChild.onpointerdown = (e) => {
      e.target.setPointerCapture(e.pointerId);
    };
    pad.firstChild.onpointermove = (e) => {
      if (e.target.hasPointerCapture(e.pointerId)) {
        reg[innerWidth > innerHeight ? "horizontal" : "vertical"] = [
          e.clientX - 18,
          e.clientY - 18,
        ];
        placer();
      }
    };
    pad.firstChild.onpointerup = sauver;
    actions.slice(0, 5).forEach((key, i) => {
      const b = document.createElement("button");
      b.textContent = noms[i];
      pad.append(b);
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        clavier(key, "keydown");
      };
      b.onlostpointercapture = () => clavier(key, "keyup");
    });
    placer();
    addEventListener("resize", placer);
    new ResizeObserver(placer).observe(document.documentElement);
    for (const input of panneau.querySelectorAll("[data-reg]")) {
      const k = input.dataset.reg;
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
        sauver();
        appliquer();
        placer();
      };
    }
    let nomPad = "";
    setInterval(() => {
      if (document.hidden) return;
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
    const prochain =
      liste.find((t) => t[1] === suivi && !t[3]) || liste.find((t) => !t[3]);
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
