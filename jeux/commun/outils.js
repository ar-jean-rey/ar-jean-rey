window.gameMenu ??= [];
window.addEventListener(
  "game:notice",
  (event) => (window.pendingGameNotice = event.detail),
);
(() => {
  "use strict";
  let errors = 0,
    frames = 0,
    fps = 0,
    last = performance.now();
  addEventListener("error", () => errors++);
  addEventListener("unhandledrejection", () => errors++);
  function tick(t) {
    frames++;
    if (t - last >= 1000) {
      fps = Math.round((frames * 1000) / (t - last));
      frames = 0;
      last = t;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  addEventListener("message", (e) => {
    if (
      parent === window ||
      e.source !== parent ||
      !/^https?:\/\//.test(e.origin) ||
      e.data?.type !== "math:diagnostic:request" ||
      typeof e.data.id !== "string"
    )
      return;
    e.source.postMessage(
      {
        type: "math:diagnostic:response",
        id: e.data.id,
        fps,
        errors,
        width: innerWidth,
        height: innerHeight,
      },
      e.origin,
    );
  });
})();
(() => {
  function init() {
    if (terrainJeu && racineJeu.dataset.mathGame !== "snake") {
      const pluie = document.createElement("div");
      pluie.className = "pluieSaison";
      pluie.setAttribute("aria-hidden", "true");
      const fete = SEASONS[saisonJeu];
      for (let i = 0; i < 14; i++) {
        const flocon = document.createElement("span");
        flocon.textContent = fete.emoji.length
          ? fete.emoji[i % fete.emoji.length]
          : fete.icon;
        flocon.style.left = ((i * 37) % 96) + "%";
        flocon.style.setProperty("--temps", 12 + (i % 7) + "s");
        flocon.style.setProperty("--debut", -(i * 3.71) + "s");
        pluie.append(flocon);
      }
      document.body.prepend(pluie);
    }
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:5px;top:5px;z-index:2147483647";
    host.className = "commandesJeu";
    for (const type of ["pointerdown", "mousedown", "click", "touchstart"]) {
      host.addEventListener(type, (event) => event.stopPropagation());
    }
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
:host{color-scheme:dark;--accent:var(--fete-accent,var(--math-accent,#9b8cff));font:14px/1.4 system-ui;text-align:left;letter-spacing:normal}
button,select{box-sizing:border-box;font:600 14px system-ui;color:#f5f7ff;background:var(--math-panel,var(--fete-panel,#1b1525));border:1px solid var(--math-line,#30263e);border-radius:9px;padding:10px 13px;cursor:pointer}
button:hover,select:hover,button:focus-visible,select:focus-visible{border-color:var(--accent);outline:2px solid var(--accent);outline-offset:-2px}
#open[hidden]{display:none}#open:not([hidden]){display:flex;align-items:center;gap:8px;margin-left:auto;background:var(--fete-bg,#151925);border-color:#646a81}
#ouvrir{padding:5px 9px;background:var(--math-bg,var(--fete-bg,#100d17));font-size:17px}
#pauseRapide{width:min(340px,90vw);border-radius:18px;padding:21px}
#pauseRapide h2{margin:0 0 12px;font-size:23px}
#pauseRapide :is(small,strong){display:block;font-size:14px;line-height:1.75}
#pauseRapide progress{width:100%;height:10px;accent-color:var(--accent);margin:7px 0 15px}
#pauseRapide button{display:block;width:100%;min-height:44px;background:var(--accent);color:#101522;margin:0 0 10px}
#pauseRapide details{font-size:14px}
#launchers{max-width:min(95vw,460px);margin-top:4px;display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap}
#launchers[hidden],button[hidden]{display:none}
#open::before{content:"";width:20px;height:20px;background:var(--motif) center/contain no-repeat;display:var(--insigne,none)}
#open svg{display:var(--reglages,block);stroke:var(--accent);stroke-width:2;fill:none}
section{box-sizing:border-box;display:grid;gap:7px;width:min(302px,90vw);max-height:min(80dvh, calc(100dvh - 120px));overflow:auto;overscroll-behavior:contain;background:var(--fete-bg,#151925);color:#f5f7ff;padding:13px;border:1px solid #454b62;border-radius:14px}
section[hidden]{display:none}
section{border-radius:16px;gap:10px;padding:16px;scrollbar-width:thin}
section summary{line-height:1.45}
section details[open] summary{color:var(--accent);border-color:var(--accent);margin-bottom:8px}
section :is(button,select){min-height:40px}
button,summary,select{touch-action:manipulation}
@media(pointer:coarse){section :is(button,select,summary){min-height:44px}#ouvrir{min-width:40px;min-height:40px}}
@media(prefers-reduced-motion:no-preference){section:not([hidden]){animation:ouvrirPanneau .14s ease-out}@keyframes ouvrirPanneau{from{transform:translateY(-4px);opacity:.5}}}
.saison{text-align:center;color:var(--fete-accent);padding:3px}
summary{cursor:pointer;padding:11px 12px;border:1px solid var(--fete-line,#414657);border-radius:9px;font-weight:600;background:var(--fete-panel,#262a39)}
details p{margin:10px 4px;line-height:1.5}
section button,select{width:100%;white-space:normal}
label[hidden]{display:none}label{display:grid;gap:5px;color:#c5cce2}
#close{background:color-mix(in srgb,var(--accent) 65%,white);color:#111522}
output{border-radius:8px;margin-bottom:6px}
button[aria-pressed=true]{color:#10271c!important;background:#a6f0c4!important}</style><button id="ouvrir" aria-label="Menu du jeu" aria-expanded="false">Menu</button><div id="launchers" hidden><button id="pauseDirecte">Pause</button><button id="personalize">Modes et skins</button><button id="open" aria-expanded="false"> Options</button></div><section id="settings" hidden><button id="done">Fermer</button></section><section id="options" hidden><button id="pausePartie">Pause</button><button id="full">Plein écran</button><button id="reload">Recommencer</button><details id="aide"><summary>Comment jouer ?</summary><p id="objectif"></p><p id="commandes"></p></details><button id="close">Fermer</button></section>`;
    const q = (selector) => root.querySelector(selector);
    if (racineJeu.dataset.mathGame === "memory")
      q("#personalize").textContent = "Modes et thèmes";
    const settings = q("#settings");
    if(terrainJeu){
      q("#personalize").textContent="Modes";
      const note=document.createElement("p");
      note.textContent="Décor "+SEASONS[saisonJeu].name+" · Couleurs fixes";
      settings.prepend(note);
    }
    const options = q("#options");
    const guide = guidesJeux[document.documentElement.dataset.mathGame];
    if (guide) {
      q("#objectif").textContent = guide[0];
      q("#commandes").textContent = guide[1]+" Pause avec Menu → Pause.";
    } else q("#aide").hidden = true;
    if (terrainJeu) {
      for (const panel of [settings, options]) {
        const titre = document.createElement("strong");
        titre.className = "saison";
        titre.textContent =
          SEASONS[saisonJeu].name;
        panel.prepend(titre);
      }
    }

    function showPanel(panel) {
      q("#aide").open = false;
      settings.hidden = panel !== settings;
      options.hidden = panel !== options;
      q("#launchers").hidden = true;
      q("#ouvrir").hidden = Boolean(panel);
      q("#ouvrir").setAttribute("aria-expanded", "false");
      q("#open").setAttribute("aria-expanded", String(panel === options));
      if (panel) {
        panel.scrollTop = 0;
        panel.querySelector("select,button").focus();
      } else {
        if (!document.querySelector("dialog[open]"))
          q("#ouvrir").focus({ preventScroll: true });
        window.focus();
      }
    }
    function toggleSettings() {
      showPanel(settings.hidden ? settings : null);
    }
    window.addEventListener("keydown", (event) => {
      if (event.key === "F2" && !event.repeat&&!root.querySelector("dialog[open]")) {
        event.preventDefault();
        toggleSettings();
      }
    });
    q("#ouvrir").onclick = () => {
      if (
        q("#launchers").hidden &&
        stockageJeux.getItem("suivi." + confortJeu.id)
      )
        announce(confortJeu.objectif());
      q("#launchers").hidden = !q("#launchers").hidden;
      q("#ouvrir").setAttribute(
        "aria-expanded",
        String(!q("#launchers").hidden),
      );
    };
    q("#personalize").onclick = toggleSettings;
    q("#open").onclick = () => showPanel(options);
    q("#done").onclick = q("#close").onclick = () => showPanel(null);
    q("#reload").onclick = () => {
      if (!confirm("Recommencer ?")) return;
      showPanel(null);
      if(window.recommencerManche) window.recommencerManche();
      else location.reload();
    };
    if(!window.gameMenu.length&&!terrainJeu)q("#personalize").hidden=true;
    q("#pauseDirecte").onclick=()=>q("#pausePartie").click();
    document.addEventListener("fullscreenchange",()=>{
      q("#full").textContent=document.fullscreenElement?"Quitter le plein écran":"Plein écran";
    });
    window.addEventListener("keydown",event=>{
      if(event.key!=="Escape"||root.querySelector("dialog[open]")||document.fullscreenElement)return;
      if(!options.hidden||!settings.hidden||!q("#launchers").hidden){
        event.preventDefault();event.stopImmediatePropagation();showPanel(null)
      }
    },true);
    q("#pausePartie").onclick=()=>{showPanel(null);confortJeu.suspendre()};
    q("#full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        showPanel(null);
      } catch {
        announce("Plein écran indisponible sur cet appareil.");
      }
    };
    const status = document.createElement("output");
    status.setAttribute("role", "status");
    status.style.cssText =
      "display:none;max-width:min(80vw,310px);background:#191925;color:white;font:15px system-ui;padding:10px";
    root.prepend(status);
    let timeout;
    function announce(message) {
      status.textContent = message;
      status.style.display = "block";
      clearTimeout(timeout);
      timeout = setTimeout(() => (status.style.display = "none"), 4500);
    }
    window.addEventListener("game:notice", (event) => announce(event.detail));
    if (window.pendingGameNotice) announce(window.pendingGameNotice);

    host.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        showPanel(null);
      }
    });
    for (const item of window.gameMenu) {
      const control = document.createElement(item.values ? "select" : "button");
      const row = document.createElement("label");
      if (item.values) {
        row.textContent = item.label + " ";
        item.values.forEach((value, i) =>
          control.add(new Option(value, i, false, i === item.index)),
        );
      } else control.textContent = item.label;
      control.addEventListener(item.values ? "change" : "click", async () => {
        try {
          await item.run(...(item.values ? [control.selectedIndex] : []));
          if (item.values) item.index = control.selectedIndex;
          if (!item.keepOpen) showPanel(null);
        } catch (error) {
          if (item.values) control.selectedIndex = item.index;
          announce(error.message || "Cette commande a échoué.");
        }
      });
      row.append(control);
      settings.insertBefore(row, q("#done"));
    }
    document.body.append(host);
    confortJeu.installer(root);
    if (saisonJeu === "easter") {
      const cle = "jeux.oeufs." + new Date().getFullYear();
      const album = () => JSON.parse(stockageJeux.getItem(cle) || "[]");
      const collecte = document.createElement("p");
      const afficher = () =>
        (collecte.textContent =
          "Album de Pâques — " + album().length + " sur 40");
      afficher();
      settings.insertBefore(collecte, q("#done"));
      const id = racineJeu.dataset.mathGame;
      if (!album().includes(id)) {
        const oeuf = document.createElement("button");
        oeuf.setAttribute("aria-label", "Trouver l’œuf de Pâques");
        oeuf.style.cssText =
          "position:fixed;right:6px;top:" +
          (18 + id.length * 3) +
          "%;width:21px;height:28px;min-width:0;min-height:0;padding:0;border-radius:60% 60% 50% 50%;background:repeating-linear-gradient(45deg,#fbd570 0 5px,#da7fa7 5px 10px)";
        oeuf.onclick = () => {
          stockageJeux.setItem(
            cle,
            JSON.stringify([...new Set([...album(), id])]),
          );
          oeuf.remove();
          afficher();
          announce(collecte.textContent);
        };
        root.append(oeuf);
      }
    }
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();

function organiserMenu(conteneur) {
  const titres = [...conteneur.querySelectorAll(":scope > h3")];
  if (!titres.length) return;
  const actif = conteneur.dataset.rubrique;
  const nav = document.createElement("nav");
  nav.className = "rubriques";
  titres[0].before(nav);
  const panneaux = titres.map((titre, index) => {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = titre.textContent;
    const zone = document.createElement("div");
    zone.className = "rubrique";
    titre.before(zone);
    while (titre.nextSibling && titre.nextSibling !== titres[index + 1])
      zone.append(titre.nextSibling);
    titre.remove();
    nav.append(bouton);
    bouton.onclick = () => afficher(index);
    return { bouton, zone };
  });
  function afficher(index) {
    conteneur.dataset.rubrique = index;
    panneaux.forEach(({ bouton, zone }, i) => {
      zone.hidden = i !== index;
      bouton.setAttribute("aria-pressed", String(i === index));
    });
  }
  afficher(panneaux[actif] ? Number(actif) : 0);
}
