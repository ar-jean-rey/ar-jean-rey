window.gameMenu = [];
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
    const host = document.createElement("div");
    host.style.cssText =
      "position:fixed;right:8px;bottom:8px;z-index:2147483647";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>button{font:600 12px system-ui;color:#eee;background:#242333;border:1px solid #777;border-radius:8px;padding:8px;cursor:pointer}section{background:#171620;color:#eee;padding:10px;border-radius:10px;display:grid;gap:7px;box-shadow:0 4px 18px #0008}section[hidden]{display:none}</style><button id="open" aria-expanded="false">Options</button><section hidden><button id="full">Plein écran</button><button id="reload">Recommencer</button><button id="close">Fermer</button></section>`;
    const q = (x) => root.querySelector(x),
      panel = q("section");
    function toggle(v) {
      panel.hidden = !v;
      q("#open").setAttribute("aria-expanded", String(v));
    }
    q("#open").onclick = () => toggle(panel.hidden);
    q("#close").onclick = () => toggle(false);
    q("#reload").onclick = () => {
      if (confirm("Relancer le jeu ? La partie en cours peut être perdue."))
        location.reload();
    };
    q("#full").onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        q("#full").textContent = "Plein écran indisponible";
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
    panel.style.cssText =
      "max-height:70vh;max-width:min(80vw,310px);overflow:auto;font:14px system-ui";
    host.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") toggle(false);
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
          toggle(false);
        } catch (error) {
          if (item.values) control.selectedIndex = item.index;
          announce(error.message || "Cette commande a échoué.");
        }
      });
      row.append(control);
      panel.insertBefore(row, q("#close"));
    }
    document.body.append(host);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
