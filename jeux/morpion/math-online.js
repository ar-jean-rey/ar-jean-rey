(() => {
  "use strict";
  const game = document.documentElement.dataset.mathGame;
  if (!["morpion", "puissance-4"].includes(game)) return;
  const base = "https://woxljspqzqtzzkkypxdd.supabase.co/rest/v1/rpc/",
    key = "sb_publishable_c50eC6bQtx7QLPvCeROmmg_hVQBvTcn";
  let session = null,
    view = null,
    active = false,
    busy = false,
    poll = null,
    dialog,
    grid,
    status,
    invite,
    create,
    join,
    code;
  const w = game === "morpion" ? 3 : 7,
    h = game === "morpion" ? 3 : 6;
  async function rpc(name, args) {
    const res = await fetch(base + (name === "create" ? "math_v88_room_create" : "math_v71_room_" + name), {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify(args),
    });
    const d = await res.json();
    if (!res.ok) throw Error(d.message || "Service indisponible");
    return d;
  }
  function show(text) {
    status.textContent = text;
  }
  function reset() {
    clearInterval(poll);
    session = null;
    view = null;
    active = false;
    busy = false;
    grid.replaceChildren();
    invite.value = "";
    dialog.firstChild.shadowRoot.querySelector("#copy").textContent="Copier le code";
    show("Crée un salon et partage uniquement son code avec un ami.");
    create.disabled = join.disabled = false;
  }
  function draw() {
    grid.replaceChildren();
    if (!view) return;
    const legal =
      view.ready && !view.winner && view.seat === view.turn && !busy;
    for (let i = 0; i < view.board.length; i++) {
      const v = view.board[i],
        b = document.createElement("button");
      b.type = "button";
      b.textContent =
        game === "morpion"
          ? v === 1
            ? "X"
            : v === 2
              ? "O"
              : "·"
          : v
            ? "●"
            : "○";
      b.className = "cell p" + v;
      b.disabled =
        !legal ||
        (game === "morpion" && v !== 0) ||
        (game === "puissance-4" && view.board[i % w] !== 0);
      b.setAttribute(
        "aria-label",
        (game === "morpion" ? "Case " + (i + 1) : "Colonne " + ((i % w) + 1)) +
          (v ? " joueur " + v : ""),
      );
      b.onclick = () => sync(game === "morpion" ? i : i % w);
      grid.append(b);
    }
    show(
      !view.ready
        ? "En attente du deuxième joueur…"
        : view.winner === 3
          ? "Match nul !"
          : view.winner
            ? view.winner === view.seat
              ? "Victoire !"
              : "Ton ami a gagné."
            : view.seat === view.turn
              ? "À toi de jouer"
              : "Tour de ton ami",
    );
  }
  async function sync(move = null) {
    if (!session || !active || busy) return;
    busy = true;
    const snapshot = session;
    try {
      const next = await rpc("state", {
        p_code: snapshot.code,
        p_token: snapshot.token,
        p_move: move,
      });
      if (session !== snapshot || !active) return;
      view = next;
    } catch (e) {
      if (session === snapshot && active) show(e.message);
      return;
    } finally {
      busy = false;
    }
    draw();
  }
  async function connect(make) {
    if (busy) return;
    busy = true;
    create.disabled = join.disabled = true;
    try {
      const c = code.value.trim().toLowerCase();
      if (!make && !/^(?:[a-f0-9]{6}|[a-f0-9]{32})$/.test(c))
        throw Error("Le code du salon doit contenir 6 caractères.");
      const next = await rpc(
        make ? "create" : "join",
        make ? { p_game: game } : { p_game: game, p_code: c },
      );
      if (!dialog.open) return;
      session = next;
      invite.value = next.code.toUpperCase();
      active = true;
      busy = false;
      await sync();
      poll = setInterval(() => sync(), 2000);
    } catch (e) {
      show(e.message);
      create.disabled = join.disabled = false;
    } finally {
      busy = false;
    }
  }
  function open() {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.id = "mathOnline";
      dialog.style.cssText =
        "max-width:min(94vw,480px);width:480px;max-height:90vh;overflow:auto;background:#181523;color:#fff;border:1px solid #6b548c;border-radius:16px;padding:18px";
      const host = document.createElement("div");
      dialog.append(host);
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = `<style>*{box-sizing:border-box}section{display:grid;gap:10px;font:14px system-ui}button,input{font:inherit;background:#302744;color:#fff;border:1px solid #8270a8;border-radius:8px;padding:9px}button:disabled{opacity:.5;cursor:default}#board{display:grid;grid-template-columns:repeat(${w},minmax(0,1fr));gap:4px}#board .cell{padding:0;aspect-ratio:1;font-size:clamp(16px,5vw,28px)}#board .p1{color:#c4b5fd}#board .p2{color:#fbbf24}label{display:grid;gap:4px}h2{margin:0}p{margin:0;color:#ddd}</style><section><h2>Multijoueur · ${game === "morpion" ? "Morpion" : "Puissance 4"}</h2><p>Deux joueurs, sans chat. Le salon expire après deux heures.</p><button id="create">Créer un salon</button><label>Code reçu<input id="code" placeholder="Ex. A5F902" maxlength="32" autocomplete="off" spellcheck="false"></label><button id="join">Rejoindre</button><label>Code à partager<input id="invite" readonly></label><button id="copy">Copier le code</button><button id="lien">Copier le lien</button><div id="board" aria-label="Plateau"></div><p id="status" role="status"></p><button id="new">Nouveau salon</button><button id="close">Fermer</button></section>`;
      const q = (s) => root.querySelector(s);
      grid = q("#board");
      status = q("#status");
      invite = q("#invite");
      code = q("#code");
      create = q("#create");
      join = q("#join");
      q("#copy").onclick = async () => {
        if (!invite.value) return show("Crée d’abord un salon.");
        try { await navigator.clipboard.writeText(invite.value); q("#copy").textContent="Copié !"; }
        catch { invite.select(); }
      };
      q("#lien").onclick=async()=>{
        if(!invite.value) return show("Crée d’abord un salon.");
        const lien=new URL("../../",location.href);
        lien.searchParams.set("jeu",game);
        lien.searchParams.set("salon",invite.value);
        try {await navigator.clipboard.writeText(lien.href);show("Lien copié !");}
        catch {show(lien.href);}
      };
      invite.onfocus = () => invite.select();
      create.onclick = () => connect(true);
      join.onclick = () => connect(false);
      q("#new").onclick = reset;
      q("#close").onclick = () => dialog.close();
      dialog.addEventListener("close", reset);
      document.body.append(dialog);
    }
    reset();
    dialog.showModal();
  }
  MathV7.option("Multijoueur", open);
  const salon=window.frameElement?.dataset.salon;
  if(salon==="ouvrir"){delete window.frameElement.dataset.salon;open();}
  else if(salon && /^[a-f0-9]{6}$/i.test(salon)){
    delete window.frameElement.dataset.salon;
    open();
    code.value=salon;
    show("Invitation reçue. Appuie sur Rejoindre.");
    join.focus();
  }
})();
