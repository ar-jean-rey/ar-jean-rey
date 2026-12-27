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
    const host = document.createElement("div");
    host.style.cssText =
      "position:fixed;right:8px;bottom:8px;z-index:2147483647";
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>
:host{color-scheme:dark;--accent:var(--math-accent,#9b8cff);font:14px/1.4 system-ui;text-align:left;letter-spacing:normal}
button,select{box-sizing:border-box;font:600 14px system-ui;color:#f5f7ff;background:#262a39;border:1px solid #414657;border-radius:9px;padding:10px 13px;cursor:pointer}
button:hover,select:hover,button:focus-visible,select:focus-visible{border-color:var(--accent);outline:2px solid var(--accent);outline-offset:-2px}
#open[hidden]{display:none}#open:not([hidden]){display:flex;align-items:center;gap:8px;margin-left:auto;background:#151925;border-color:#646a81}
#open[aria-expanded=true]{display:none}
#open svg{stroke:var(--accent);stroke-width:2;fill:none}
section{box-sizing:border-box;display:grid;gap:7px;width:min(302px,90vw);max-height:80dvh;overflow:auto;overscroll-behavior:contain;background:#151925;color:#f5f7ff;padding:13px;border:1px solid #454b62;border-radius:14px}
section[hidden]{display:none}
section button,select{width:100%;white-space:normal}
label{display:grid;gap:5px;color:#c5cce2}
#close{background:color-mix(in srgb,var(--accent) 65%,white);color:#111522}
output{border-radius:8px;margin-bottom:6px}
</style><button id="open" aria-expanded="false"> <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><path d="M1 6h4m5 0h9M1 14h10m5 0h3"/><circle cx="7.5" cy="6" r="2.5"/><circle cx="13.5" cy="14" r="2.5"/></svg>Options</button><section hidden><button id="full">Plein écran</button><button id="reload">Recommencer</button><button id="close">Fermer</button></section>`;
    const q = (x) => root.querySelector(x),
      panel = q("section");
    function toggle(v) {
      panel.hidden = !v;
      q("#open").setAttribute("aria-expanded", String(v));
      if (v) {
        panel.scrollTop = 0;
        (panel.querySelector("select") || q("#full")).focus();
      } else if (host.matches(":focus-within")) q("#open").blur();
    }
    if (window.frameElement?.hasAttribute("data-compact")) {
      q("#open").hidden = true;
      window.addEventListener("keydown", (event) => {
        if (event.key === "F2" && !event.repeat) {
          event.preventDefault();
          toggle(panel.hidden);
        }
      });
    }
    window.addEventListener("message", (event) => {
      if (
        event.source === parent &&
        event.origin === location.origin &&
        event.data?.type === "jeux:personaliser"
      )
        toggle(panel.hidden);
    });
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

    host.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Escape") {
        toggle(false);
        q("#open").focus();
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
          if (!item.preview) toggle(false);
        } catch (error) {
          if (item.values) control.selectedIndex = item.index;
          announce(error.message || "Cette commande a échoué.");
        }
      });
      row.append(control);
      panel.insertBefore(row, item.preview ? q("#full") : q("#close"));
    }
    document.body.append(host);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
