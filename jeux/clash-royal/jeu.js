"use strict";

const C = document.getElementById("c"),
  X = C.getContext("2d");
const W = 360,
  H = 560,
  RY = H / 2,
  BR = [90, 270],
  dpr = Math.min(devicePixelRatio || 1, 2);
C.width = W * dpr;
C.height = H * dpr;
function fit() {
  const wide = matchMedia("(min-width: 540px) and (max-height: 590px)").matches;
  const side = wide ? 274 : 0;
  const m = Math.max(
    100,
    Math.min(
      innerWidth - 12 - side,
      ((innerHeight - (wide ? 14 : 204)) * W) / H,
      460,
    ),
  );
  C.style.width = m + "px";
  C.style.height = (m * H) / W + "px";
  document.getElementById("app").style.width = m + side + 12 + "px";
}
addEventListener("resize", fit);
fit();
const $ = (id) => document.getElementById(id);
/* c=coût hp=vie d=dégâts s=vitesse r=portée a=cadence k=nombre */
const CARDS = {
  knight: {
    n: "Chevalier",
    i: "⚔️",
    c: 3,
    hp: 800,
    d: 100,
    s: 42,
    r: 14,
    a: 1,
  },
  archers: {
    n: "Archères",
    i: "🏹",
    c: 3,
    hp: 260,
    d: 50,
    s: 44,
    r: 105,
    a: 1,
    k: 2,
    rg: 1,
  },
  giant: {
    n: "Géant",
    i: "🗿",
    c: 5,
    hp: 2200,
    d: 130,
    s: 28,
    r: 14,
    a: 1.4,
    bld: 1,
    big: 1,
  },
  goblins: {
    n: "Gobelins",
    i: "👺",
    c: 2,
    hp: 170,
    d: 55,
    s: 78,
    r: 12,
    a: 0.7,
    k: 3,
  },
  wizard: {
    n: "Mage",
    i: "🧙",
    c: 5,
    hp: 500,
    d: 130,
    s: 38,
    r: 95,
    a: 1.3,
    sp: 34,
    rg: 1,
  },
  dragon: {
    n: "Dragon",
    i: "🐲",
    c: 4,
    hp: 700,
    d: 90,
    s: 50,
    r: 85,
    a: 1.2,
    sp: 30,
    fly: 1,
    rg: 1,
  },
  musk: {
    n: "Mousquetaire",
    i: "🔫",
    c: 4,
    hp: 450,
    d: 110,
    s: 40,
    r: 120,
    a: 1,
    rg: 1,
  },
  fire: { n: "Boule de feu", i: "🔥", c: 4, spell: 1, d: 260, rad: 50 },
  skel: {
    n: "Squelettes",
    i: "💀",
    c: 1,
    hp: 60,
    d: 30,
    s: 70,
    r: 12,
    a: 0.7,
    k: 3,
  },
  prince: {
    n: "Bélier astral",
    charge: 84,
    i: "🐏",
    c: 5,
    hp: 1100,
    d: 200,
    s: 60,
    r: 14,
    a: 1.2,
  },
  bomber: {
    n: "Bombardier",
    i: "💣",
    c: 3,
    hp: 200,
    d: 120,
    s: 45,
    r: 70,
    a: 1.6,
    sp: 34,
    rg: 1,
  },
  brume: {n:"Onde polaire",i:"❄️",c:3,spell:1,d:65,rad:57,gel:1.75},
  comete: {n:"Météoriste",i:"☄️",c:4,hp:470,d:88,s:37,r:104,a:1.4,rg:1,sp:43},
  essaim: {n:"Lucioles",i:"✨",c:3,hp:100,d:38,s:73,r:13,a:.85,k:4,fly:1},
  zap: { n: "Foudre", i: "⚡", c: 3, spell: 1, d: 180, rad: 36 },
};
let units,
  towers,
  projs,
  fx,
  spells,
  crowns,
  el,
  deck,
  sel,
  time,
  over,
  run,
  ot,
  A,
  mouse,
  last = 0;
const rnd = (a, b) => a + Math.random() * (b - a),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function tower(t, kind, x, y) {
  const k = kind === "k";
  return {
    tw: 1,
    t,
    kind,
    x,
    y,
    hp: k ? 2400 : 1400,
    max: k ? 2400 : 1400,
    rad: k ? 28 : 24,
    cd: 0,
    active: !k,
    dead: 0,
    rng: k ? 140 : 130,
    dmg: k ? 70 : 60,
  };
}
function newGame() {
  units = [];
  projs = [];
  fx = [];
  spells = [];
  crowns = { p: 0, e: 0 };
  el = { p: 5, e: 5 };
  sel = null;
  time = 180;
  ot = false;
  over = false;
  mouse = null;
  A = { t: 3 };
  GR = arenaOf(P.trophies).g;
  diff = 1 + Math.min(0.5, P.trophies / 2000);
  towers = [
    tower("e", "k", 180, 48),
    tower("e", "l", 90, 130),
    tower("e", "r", 270, 130),
    tower("p", "k", 180, H - 48),
    tower("p", "l", 90, H - 130),
    tower("p", "r", 270, H - 130),
  ];
  deck = P.deck.slice().sort(() => Math.random() - 0.5);
  buildHand();
  buildEmotes();
  $("ov").classList.add("hide");
  run = true;
  last = performance.now();
  confortJeu.animer(loop);
}
function buildHand() {
  const h = $("hand");
  h.querySelectorAll(".card").forEach((e) => e.remove());
  for (let i = 0; i < 4; i++) {
    const b = document.createElement("button");
    b.className = "card";
    b.onclick = () => {
      if (!run) return;
      const D = CARDS[deck[i]];
      if (el.p < D.c) return;
      sel = sel === i ? null : i;
      ui();
    };
    h.insertBefore(b, $("next"));
  }
  ui();
}
function ui() {
  const cs = document.querySelectorAll(".card");
  cs.forEach((b, i) => {
    const D = CARDS[deck[i]];
    b.innerHTML = `<div class="k">${D.c}</div><div class="i">${D.i}</div><div class="n">${D.n}</div>`;
    b.classList.toggle("sel", sel === i);
    b.classList.toggle("no", el.p < D.c);
  });
  const N = CARDS[deck[4]];
  $("next").innerHTML = `Suivante<b>${N.i}</b>`;
}
function spawn(t, key, x, y) {
  const D = CARDS[key];
  if (D.spell) {
    spells.push({ t, x, y, w: 0.6, D, m: mult(t) });
    return;
  }
  const k = D.k || 1;
  for (let j = 0; j < k; j++)
    units.push({
      t,
      def: D,
      x: x + (j - (k - 1) / 2) * 20,
      y: y + rnd(-6, 6),
      hp: D.hp * mult(t),
      max: D.hp * mult(t),
      m: mult(t),
      cd: 0,
      wait: 0.8,
      rad: D.big ? 15 : 11,
      fly: !!D.fly,
    });
}
function play(i, x, y) {
  const key = deck[i],
    D = CARDS[key];
  if (el.p < D.c) return;
  el.p -= D.c;
  spawn("p", key, x, y);
  deck[i] = deck[4];
  deck.splice(4, 1);
  deck.push(key);
  sel = null;
  ui();
}
function pos(e) {
  const r = C.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}
C.addEventListener("pointermove", (e) => (mouse = pos(e)));
C.addEventListener("pointerleave", () => (mouse = null));
C.addEventListener("click", (e) => {
  if (!run || sel === null) return;
  const p = pos(e),
    D = CARDS[deck[sel]];
  if (!D.spell && p.y < RY + 16) {
    flash("Déploie dans ta moitié !");
    return;
  }
  play(sel, Math.max(14, Math.min(W - 14, p.x)), Math.min(H - 14, p.y));
});
let msg = "",
  msgT = 0;
function flash(t) {
  msg = t;
  msgT = 1.2;
}
function hit(tg, d) {
  if (tg.dead) return;
  tg.hp -= d;
  fx.push({
    x: tg.x + rnd(-8, 8),
    y: tg.y - 16,
    txt: Math.round(d),
    life: 0.7,
  });
  if (!tg.tw) {
    if (tg.hp <= 0) {
      tg.dead = 1;
      fx.push({ x: tg.x, y: tg.y, ring: 26, life: 0.3, col: "#fff" });
    }
    return;
  }
  if (tg.kind === "k") tg.active = true;
  if (tg.hp <= 0) {
    tg.dead = 1;
    tg.hp = 0;
    const by = tg.t === "p" ? "e" : "p";
    fx.push({ x: tg.x, y: tg.y, ring: 70, life: 0.5, col: "#ffb020" });
    shk = 7;
    if (tg.kind === "k") {
      crowns[by] = 3;
      end(by);
    } else {
      crowns[by]++;
      towers.find((o) => o.t === tg.t && o.kind === "k").active = true;
      flash(
        by === "p" ? "💥 Tour ennemie détruite !" : "💥 Tu as perdu une tour !",
      );
    }
  }
}
function end(w) {
  if (over) return;
  over = true;
  run = false;
  score();
  $("oh").textContent =
    w === "p" ? "Victoire !" : w === "e" ? "Défaite…" : "Égalité";
  $("op").textContent = essaiDeck
    ? "Entraînement terminé, classement inchangé."
    : reward(w);
  show("res");
  $("ov").classList.remove("hide");
  if (w === "p") confetti();
}
function score() {
  $("sc").textContent = `👑 ${crowns.p} – ${crowns.e} 👑`;
}
function target(u) {
  const D = u.def;
  let best = null,
    bd = 1e9;
  if (!D.bld)
    for (const o of units) {
      if (o.t === u.t || o.dead || (o.fly && !D.rg)) continue;
      const d = dist(u, o);
      if (d < 95 && d < bd) {
        bd = d;
        best = o;
      }
    }
  if (best) return best;
  bd = 1e9;
  for (const t of towers) {
    if (t.t === u.t || t.dead) continue;
    const d = dist(u, t);
    if (d < bd) {
      bd = d;
      best = t;
    }
  }
  return best;
}
const onBridge = (x) => BR.some((b) => Math.abs(x - b) < 26);
function step(dt) {
  time -= dt;
  if (time <= 0) {
    if (!ot) {
      if (crowns.p !== crowns.e) return end(crowns.p > crowns.e ? "p" : "e");
      ot = true;
      time = 60;
      flash("⚡ Prolongation !");
    } else {
      const s = (t) =>
          towers.filter((o) => o.t === t).reduce((a, o) => a + o.hp, 0),
        a = s("p"),
        b = s("e");
      return end(a > b ? "p" : a < b ? "e" : null);
    }
  }
  if (ot && crowns.p !== crowns.e) return end(crowns.p > crowns.e ? "p" : "e");
  const rate = (ot ? 3 : time < 60 ? 2 : 1) / 2.8;
  el.p = Math.min(10, el.p + dt * rate);
  el.e = Math.min(10, el.e + dt * rate * Math.min(diff, 1.25));
  for (const u of units) {
    if (u.dead) continue;
    if(u.gel>0){u.gel-=dt;continue}
    u.cd -= dt;
    if (u.wait > 0) {
      u.wait -= dt;
      continue;
    }
    const tg = target(u);
    if (!tg) continue;
    const d = dist(u, tg) - tg.rad;
    if (d <= u.def.r) {
      if (u.cd <= 0) {
        u.cd = u.def.a;
        if (u.def.rg)
          projs.push({
            x: u.x,
            y: u.y,
            tg,
            d: u.def.d * u.m,
            sp: u.def.sp,
            t: u.t,
            col: u.def.fly ? "#ff7b2e" : "#ffe066",
          });
        else {
          const charge=u.def.charge && u.elan>=u.def.charge;
          hit(tg,u.def.d*u.m*(charge?1.85:1));
          if(charge)fx.push({x:u.x,y:u.y,ring:36,life:.35,col:"#adf2ff"});
          u.elan=0;
        }
      }
    } else {
      let wx = tg.x,
        wy = tg.y;
      if (!u.fly && u.y < RY !== tg.y < RY) {
        const bx = BR.reduce((a, b) =>
          Math.abs(b - u.x) < Math.abs(a - u.x) ? b : a,
        );
        wx = bx;
        wy = RY + (tg.y > u.y ? 34 : -34);
      }
      const dx = wx - u.x,
        dy = wy - u.y,
        l = Math.hypot(dx, dy) || 1,
        sp = u.def.s * dt * (u.def.charge && u.elan>=u.def.charge ? 1.4 : 1);
      const ox=u.x;
      u.x += (dx / l) * sp;
      let ny = u.y + (dy / l) * sp;
      if (!u.fly && Math.abs(ny - RY) < 13 && !onBridge(u.x)) ny = u.y;
      if(u.def.charge)u.elan=(u.elan||0)+Math.hypot(u.x-ox,ny-u.y);
      u.y = ny;
    }
  }
  for (let i = 0; i < units.length; i++)
    for (let j = i + 1; j < units.length; j++) {
      const a = units[i],
        b = units[j];
      if (a.dead || b.dead || a.fly !== b.fly) continue;
      const d = dist(a, b),
        m = a.rad + b.rad - 2;
      if (d < m && d > 0) {
        const p = (m - d) / 2 / d;
        a.x -= (b.x - a.x) * p;
        a.y -= (b.y - a.y) * p;
        b.x += (b.x - a.x) * p;
        b.y += (b.y - a.y) * p;
      }
    }
  for (const u of units) {
    u.x = Math.max(10, Math.min(W - 10, u.x));
    u.y = Math.max(10, Math.min(H - 10, u.y));
  }
  for (const t of towers) {
    if (t.dead || !t.active) continue;
    t.cd -= dt;
    if (t.cd > 0) continue;
    let b = null,
      bd = t.rng;
    for (const u of units) {
      if (u.t === t.t || u.dead) continue;
      const d = dist(t, u);
      if (d < bd) {
        bd = d;
        b = u;
      }
    }
    if (b) {
      t.cd = 0.85;
      projs.push({
        x: t.x,
        y: t.y,
        tg: b,
        d: t.dmg,
        t: t.t,
        col: t.t === "p" ? "#7ec8ff" : "#ff8a8a",
      });
    }
  }
  for (const p of projs) {
    if (p.tg.dead) {
      p.gone = 1;
      continue;
    }
    const dx = p.tg.x - p.x,
      dy = p.tg.y - p.y,
      l = Math.hypot(dx, dy);
    if (l < 9) {
      hit(p.tg, p.d);
      if (p.sp)
        for (const o of units)
          if (o !== p.tg && o.t !== p.t && !o.dead && dist(o, p.tg) < p.sp)
            hit(o, p.d * 0.5);
      p.gone = 1;
    } else {
      p.x += (dx / l) * 300 * dt;
      p.y += (dy / l) * 300 * dt;
    }
  }
  for (const s of spells) {
    s.w -= dt;
    if (s.w > 0) continue;
    s.gone = 1;
    fx.push({
      x: s.x,
      y: s.y,
      ring: s.D.rad,
      life: 0.45,
      col: s.D.gel?"#7eeaff":"#ff7a1a",
    });
    for (const u of units)
      if (u.t !== s.t && !u.dead && dist(u, s) < s.D.rad + u.rad)
        {
          hit(u,s.D.d*s.m);
          if(s.D.gel){u.gel=s.D.gel;u.elan=0}
        }
    for (const t of towers)
      if (t.t !== s.t && !t.dead && dist(t, s) < s.D.rad + t.rad)
        hit(t, s.D.d * s.m * 0.4);
  }
  units = units.filter((u) => !u.dead);
  projs = projs.filter((p) => !p.gone);
  spells = spells.filter((s) => !s.gone);
  for (const f of fx) f.life -= dt;
  fx = fx.filter((f) => f.life > 0);
  if (!essaiDeck) ai(dt);
  msgT -= dt;
  shk = Math.max(0, shk - dt * 20);
}
function ai(dt) {
  A.t -= dt;
  if (A.t > 0) return;
  const th = units.filter((u) => u.t === "p" && u.y < RY + 50);
  let keys = Object.keys(CARDS).filter((k) => CARDS[k].c <= el.e);
  if (!keys.length) {
    A.t = 0.5;
    return;
  }
  let cl = null;
  for (const u of th) {
    const n = th.filter((o) => dist(o, u) < 50).length;
    if (n >= 3) {
      cl = u;
      break;
    }
  }
  if (!cl) keys = keys.filter((k) => !CARDS[k].spell);
  if (!keys.length) {
    A.t = 0.5;
    return;
  }
  if (!th.length && el.e < 6 && Math.random() < 0.7) {
    A.t = 0.6;
    return;
  }
  let k = keys[Math.floor(rnd(0, keys.length))];
  if (cl && keys.includes("fire") && Math.random() < 0.8) k = "fire";
  if (th.length && k === "giant" && keys.length > 1)
    k = keys.find((x) => x !== "giant");
  el.e -= CARDS[k].c;
  if (CARDS[k].spell) {
    spawn("e", k, cl.x, cl.y);
  } else if (th.length) {
    const m = th.reduce((a, b) => (b.y < a.y ? b : a));
    spawn(
      "e",
      k,
      Math.max(20, Math.min(W - 20, m.x + rnd(-20, 20))),
      Math.min(RY - 20, Math.max(70, m.y - 45)),
    );
  } else
    spawn(
      "e",
      k,
      BR[Math.random() < 0.5 ? 0 : 1] + rnd(-14, 14),
      RY - 30 - rnd(0, 60),
    );
  A.t = rnd(1, 2.5) / diff;
  if (Math.random() < 0.1)
    fx.push({
      emo: ["😂", "😎", "😡", "😮"][Math.floor(Math.random() * 4)],
      x: 180,
      y: 96,
      life: 2,
    });
}
/* ---------- dessin ---------- */
function drawUnit(u, oy, sc) {
  X.save();
  X.translate(u.x, u.y + oy);
  X.scale(sc * (u.rad / 12), sc * (u.rad / 12));
  X.globalAlpha = u.wait > 0 ? 0.65 : 1;
  const key = Object.keys(CARDS).find((k) => CARDS[k] === u.def),
    team = u.t === "p" ? "#658de3" : "#d96972",
    dark = u.t === "p" ? "#293f73" : "#78323d";
  const shape = (fill, pts) => {
    X.fillStyle = fill;
    X.beginPath();
    pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y)));
    X.closePath();
    X.fill();
  };
  const oval = (fill, x, y, rx, ry) => {
    X.fillStyle = fill;
    X.beginPath();
    X.ellipse(x, y, rx, ry, 0, 0, 7);
    X.fill();
  };
  const rect = (fill, x, y, w, h) => {
    X.fillStyle = fill;
    X.fillRect(x, y, w, h);
  };
  if(u.gel>0)oval("#95f2ffa8",0,0,17,17);
  if (key==="essaim"){
    const aile=5+Math.sin(performance.now()/60)*2;
    oval("#d4fcf4", -6,-3,aile,4);
    oval("#d4fcf4", 6,-3,aile,4);
    oval(dark,0,0,5,9);oval(team,0,-3,4,5);oval("#ffe66c",0,5,4,4);
  } else if (key==="comete"){
    shape(team,[[-10,9],[0,-14],[11,9]]);
    oval(dark,0,-3,6,6);
    rect("#fff4d6",-3,-5,6,2);
    shape("#ff986b",[[7,0],[11,-16],[14,-3]]);
    oval("#ffeb9e",10,0,4,4);
  } else if(key==="prince"){
    if(u.elan>=u.def.charge)oval("#9cfdff80",0,0,17,17);
    oval(team,0,3,10,11);
    for(const k of [-1,1]){
      oval("#f7d893",k*8,-6,6,7);
      oval(dark,k*8,-5,3,4);
    }
    oval("#30354d",0,-3,7,9);
    oval("#ebc6a9",0,2,5,3);
    rect("#a9f6ff",-4,-6,2,2);rect("#a9f6ff",2,-6,2,2);
  } else if (key === "dragon") {
    shape("#426d65", [
      [-4, 0],
      [-16, -9],
      [-13, 6],
      [-3, 8],
    ]);
    shape("#426d65", [
      [4, 0],
      [16, -9],
      [13, 6],
      [3, 8],
    ]);
    oval("#81bd8e", 0, 3, 8, 10);
    oval("#a9db93", 0, -6, 7, 6);
    shape("#ece2b2", [
      [-6, -9],
      [-9, -15],
      [-2, -10],
    ]);
    shape("#ece2b2", [
      [6, -9],
      [9, -15],
      [2, -10],
    ]);
    oval("#e0f6ac", 0, -3, 5, 3);
    rect("#20352d", -4, -8, 2, 2);
    rect("#20352d", 2, -8, 2, 2);
    rect(team, -5, 5, 10, 3);
  } else {
    const skin =
        key === "goblins"
          ? "#8dcf75"
          : key === "skel" || key === "bomber"
            ? "#eee8d8"
            : "#e6bb95",
      armored = key==="knight",
      robe = key === "wizard",
      archer = key === "archers";
    rect("#332b39", -7, 6, 5, 6);
    rect("#332b39", 2, 6, 5, 6);
    shape(dark, [
      [-8, -3],
      [8, -3],
      [10, 8],
      [-10, 8],
    ]);
    shape(team, [
      [-7, -3],
      [7, -3],
      [7, 5],
      [-7, 5],
    ]);
    rect("#e9c589", -6, 4, 12, 2);
    oval(skin, 0, -7, 6, 6);
    if (key === "goblins") {
      shape(skin, [
        [-5, -10],
        [-13, -13],
        [-7, -4],
      ]);
      shape(skin, [
        [5, -10],
        [13, -13],
        [7, -4],
      ]);
    }
    if (armored) {
      shape("#a6b6c9", [
        [-7, -7],
        [-6, -13],
        [0, -16],
        [6, -13],
        [7, -7],
      ]);
      rect("#536477", -6, -8, 12, 2);
    } else if (robe) {
      shape("#7655b3", [
        [-9, -11],
        [0, -20],
        [6, -11],
        [9, -8],
        [-9, -8],
      ]);
      rect("#f4e2b8", -3, -4, 6, 5);
    } else if (archer) {
      shape("#e08ca6", [
        [-7, -11],
        [0, -15],
        [7, -10],
        [7, -5],
        [4, -10],
        [-5, -9],
        [-7, -4],
      ]);
    } else if (key === "giant") {
      oval("#af754d", 0, -12, 6, 3);
      rect("#ae754d", -5, -3, 10, 3);
    } else if (key === "musk") {
      shape("#4d546b", [
        [-8, -12],
        [7, -12],
        [10, -8],
        [-9, -8],
      ]);
    }
    rect("#302c38", -3, -7, 2, 2);
    rect("#302c38", 1, -7, 2, 2);
    oval(skin, -9, 1, 2.5, 3);
    oval(skin, 9, 1, 2.5, 3);
    if (armored) {
      shape("#c6d4df", [
        [-12, 2],
        [-10, -9],
        [-8, 2],
        [-10, 7],
      ]);
      shape(team, [
        [7, -2],
        [13, -2],
        [13, 5],
        [10, 9],
        [7, 5],
      ]);
    } else if (archer) {
      X.strokeStyle = "#c99b64";
      X.lineWidth = 1.5;
      X.beginPath();
      X.arc(9, 0, 6, -Math.PI / 2, Math.PI / 2);
      X.stroke();
      rect("#e2d9bc", 9, -6, 1, 12);
    } else if (robe) {
      rect("#a78bfa", 9, -10, 2, 18);
      oval("#e8c9ff", 10, -11, 3, 3);
    } else if (key === "bomber") {
      oval("#474353", 9, 1, 4, 4);
    }
  }
  X.restore();
}
function draw() {
  X.setTransform(dpr, 0, 0, dpr, rnd(-shk, shk) * dpr, rnd(-shk, shk) * dpr);
  X.textAlign = "center";
  X.textBaseline = "middle";
  for (let y = 0; y < H; y += 28)
    for (let x = 0; x < W; x += 28) {
      X.fillStyle = GR[((x + y) / 28) % 2];
      X.fillRect(x, y, 28, 28);
      X.fillStyle = "#ffffff09";
      X.fillRect(x + 2, y + 2, 24, 1);
      X.fillRect(x + 2, y + 2, 1, 24);
    }
  X.fillStyle = "#3f9bd0";
  paysageJeu(X, W, H, 0.45);
  X.fillRect(0, RY - 14, W, 28);
  X.fillStyle = "#ffffff40";
  for (let x = 0; x < W; x += 40) {
    X.fillRect(x + ((Date.now() / 60) % 40), RY - 6, 16, 2);
    X.fillRect(x + 20 - ((Date.now() / 80) % 40), RY + 5, 12, 2);
  }
  for (const b of BR) {
    X.fillStyle = "#9a6a3a";
    X.fillRect(b - 24, RY - 18, 48, 36);
    X.fillStyle = "#7a4f27";
    for (let i = -24; i < 24; i += 8) X.fillRect(b + i, RY - 18, 2, 36);
  }
  X.fillStyle = "#ffffff22";
  X.fillRect(0, RY + 14, W, 0);
  const sel_ = sel !== null ? CARDS[deck[sel]] : null;
  if (sel_ && !sel_.spell) {
    X.fillStyle = "#ffffff18";
    X.fillRect(0, RY + 16, W, H - RY - 16);
  }
  for (const t of towers) {
    X.fillStyle = "#0004";
    X.beginPath();
    X.ellipse(t.x, t.y + t.rad - 2, t.rad, 9, 0, 0, 7);
    X.fill();
    if (t.dead) {
      X.font = "28px serif";
      X.fillText("🪨", t.x, t.y);
      continue;
    }
    X.fillStyle = t.t === "p" ? "#2f6fc4" : "#c43a3a";
    X.strokeStyle = t.t === "p" ? "#9fd0ff" : "#ffb3b3";
    X.lineWidth = 3;
    X.beginPath();
    X.roundRect(t.x - t.rad, t.y - t.rad, t.rad * 2, t.rad * 2, 8);
    X.fill();
    X.stroke();
    X.font = (t.kind === "k" ? 30 : 24) + "px serif";
    X.fillText(t.kind === "k" ? "👑" : "🏰", t.x, t.y + 1);
    if (t.kind === "k" && !t.active) {
      X.font = "10px sans-serif";
      X.fillStyle = "#fff";
      X.fillText("💤", t.x + t.rad, t.y - t.rad);
    }
    bar(
      t.x,
      t.y - t.rad - 9,
      44,
      6,
      t.hp / t.max,
      t.t === "p" ? "#4ade80" : "#f87171",
    );
  }
  const all = [...units].sort((a, b) => a.y - b.y);
  for (const u of all) {
    const oy = u.fly ? -10 : 0,
      sc = u.wait > 0 ? 1 - (u.wait / 0.8) * 0.5 : 1;
    X.fillStyle = "#0005";
    X.beginPath();
    X.ellipse(u.x, u.y + u.rad - 2, u.rad * 0.9, 4, 0, 0, 7);
    X.fill();
    drawUnit(u, oy, sc);
    if (u.hp < u.max)
      bar(
        u.x,
        u.y + oy - u.rad - 6,
        24,
        4,
        u.hp / u.max,
        u.t === "p" ? "#4ade80" : "#f87171",
      );
  }
  for (const p of projs) {
    X.fillStyle = p.col;
    X.shadowColor = p.col;
    X.shadowBlur = 8;
    X.beginPath();
    X.arc(p.x, p.y, 4, 0, 7);
    X.fill();
    X.shadowBlur = 0;
  }
  for (const s of spells) {
    const k = 1 - s.w / 0.6;
    X.font = "26px serif";
    X.fillText("🔥", s.x, s.y - 120 * (1 - k));
    X.strokeStyle = "#ff7a1a";
    X.setLineDash([5, 4]);
    X.beginPath();
    X.arc(s.x, s.y, s.D.rad, 0, 7);
    X.stroke();
    X.setLineDash([]);
  }
  for (const f of fx) {
    if (f.emo) {
      X.globalAlpha = Math.min(1, f.life);
      X.fillStyle = "#fff";
      X.beginPath();
      X.roundRect(f.x - 24, f.y - 24, 48, 44, 12);
      X.fill();
      X.font = "30px serif";
      X.fillText(f.emo, f.x, f.y);
      X.globalAlpha = 1;
    } else if (f.ring) {
      X.strokeStyle = f.col;
      X.lineWidth = 4;
      X.globalAlpha = f.life * 2;
      X.beginPath();
      X.arc(f.x, f.y, f.ring * (1 - f.life), 0, 7);
      X.stroke();
      X.globalAlpha = 1;
    } else {
      X.font = "bold 13px sans-serif";
      X.lineWidth = 3;
      X.strokeStyle = "#000";
      X.fillStyle = "#fff";
      X.globalAlpha = Math.min(1, f.life * 2);
      X.strokeText("-" + f.txt, f.x, f.y - (0.7 - f.life) * 30);
      X.fillText("-" + f.txt, f.x, f.y - (0.7 - f.life) * 30);
      X.globalAlpha = 1;
    }
  }
  if (sel_ && mouse) {
    const ok = sel_.spell || mouse.y > RY + 16;
    X.globalAlpha = 0.7;
    X.fillStyle = ok ? "#ffffff55" : "#ff000055";
    X.beginPath();
    X.arc(mouse.x, mouse.y, sel_.spell ? sel_.rad : 14, 0, 7);
    X.fill();
    X.font = "22px serif";
    X.fillText(sel_.i, mouse.x, mouse.y);
    X.globalAlpha = 1;
  }
  if (msgT > 0) {
    X.globalAlpha = Math.min(1, msgT * 2);
    X.font = "bold 20px sans-serif";
    X.lineWidth = 5;
    X.strokeStyle = "#000";
    X.fillStyle = "#fff";
    X.strokeText(msg, W / 2, RY - 50);
    X.fillText(msg, W / 2, RY - 50);
    X.globalAlpha = 1;
  }
}
function bar(x, y, w, h, r, c) {
  X.fillStyle = "#000a";
  X.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  X.fillStyle = c;
  X.fillRect(x - w / 2, y, w * Math.max(0, r), h);
}
function hud() {
  const m = Math.max(0, Math.ceil(time));
  $("tm").innerHTML = `${Math.floor(m / 60)}:${String(m % 60).padStart(
    2,
    "0",
  )}<small>${
    ot ? "Prolongation ⚡×3" : time < 60 ? "Élixir ×2" : "Tour de bataille"
  }</small>`;
  $("ef").style.width = el.p * 10 + "%";
  $("et").textContent = Math.floor(el.p) + " / 10";
  score();
  document
    .querySelectorAll(".card")
    .forEach((b, i) => b.classList.toggle("no", el.p < CARDS[deck[i]].c));
}
function loop(t) {
  if (!run) return;
  const dt = Math.min((t - last) / 1000, 0.05);
  last = t;
  step(dt);
  draw();
  hud();
  if (run) confortJeu.animer(loop);
}
/* ---------- profil, boutique, deck ---------- */
const ARENAS = [
  { n: "Arène des Gobelins", t: 0, g: ["#6fae4a", "#68a644"] },
  { n: "Camp d’Entraînement", t: 300, g: ["#d9c27a", "#d1b96f"] },
  { n: "Vallée de Glace", t: 600, g: ["#dfeaf2", "#d3e2ee"] },
  { n: "Volcan", t: 1000, g: ["#7b5650", "#734e49"] },
  { n: "Arène Royale", t: 1500, g: ["#8a7fd0", "#8176c8"] },
];
const START = [
  "knight",
  "archers",
  "giant",
  "goblins",
  "wizard",
  "dragon",
  "musk",
  "fire",
];
const SHOP = [
  ["skel", 200],
  ["prince", 500],
  ["bomber", 350],
  ["zap", 300],
  ["brume",250], ["comete",350], ["essaim",300],
  ["😂", 80],
  ["😎", 100],
  ["😭", 80],
  ["😡", 100],
  ["👏", 120],
  ["🤯", 150],
  ["🥶", 150],
  ["💀", 200],
];
let P = null,
  GR = ARENAS[0].g,
  diff = 1,
  TB = "play",
  slot0 = 0;
const arenaOf = (t) => ARENAS.filter((a) => t >= a.t).pop(),
  xpNeed = (l) => 100 * l;
const mult = (t) =>
  P
    ? t === "p"
      ? 1 + 0.05 * (P.level - 1)
      : 1 + Math.min(0.4, P.trophies / 2500)
    : 1;
const slug = (n) => "p_" + n.toLowerCase().replace(/[^a-z0-9]+/g, "_");
const show = (id) =>
  ["ld", "lobby", "res"].forEach((k) =>
    $(k).classList.toggle("hide", k !== id),
  );
const defP = () => ({
  trophies: 0,
  xp: 0,
  level: 1,
  wins: 0,
  losses: 0,
  best: 0,
  gold: 300,
  chests: [null, null, null, null],
  owned: [...START, "😀", "👍", "😮"],
  deck: [...START],
});
function rng(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const offers = () => {
  const r = rng(Math.floor(Date.now() / 3e5));
  return SHOP.map((x) => [r(), x])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 6)
    .map((a) => a[1]);
};
// Conserver la clé historique des cartes, decks et cadeaux dans le compte actif.
let profilJeu = "compte";
function loadProfile() {
  let d = null;
  try {
    profilJeu = stockageJeux.getItem("ra_pseudo") || "compte";
    d = JSON.parse(stockageJeux.getItem("ra_" + slug(profilJeu)));
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  P = Object.assign(defP(), d || {});
  P.name = stockageJeux.pseudo;
  if (stockageJeux.libre) {
    P.owned = [...new Set([...P.owned, ...Object.keys(CARDS), ...SHOP.map(([id])=>id)])];
    P.gold = 1000000;
    P.trophies = Math.max(P.trophies, ...ARENAS.map(a=>a.t));
    P.best = Math.max(P.best,P.trophies);
    P.level = Math.max(P.level,15);
  }
  P.deck = P.deck.filter((k) => CARDS[k] && P.owned.includes(k));
  if (!d) saveProfile();
  showLobby();
}
function saveProfile() {
  if (window.MathV7?.isTest()) return;
  const o = Object.assign({}, P, { ts: Date.now() });
  try {
    stockageJeux.setItem("ra_pseudo", profilJeu);
    stockageJeux.setItem("ra_" + slug(profilJeu), JSON.stringify(o));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
}
function reward(w) {
  const win = w === "p",
    loss = w === "e",
    t0 = P.trophies,
    lv = P.level,
    dt = win ? 30 : loss ? -20 : 0,
    g = 15 + crowns.p * 15 + (win ? 40 : 0),
    gold = win ? 50 + crowns.p * 20 : loss ? 10 + crowns.p * 5 : 25;
  P.trophies = Math.max(0, t0 + dt);
  P.best = Math.max(P.best, P.trophies);
  P.gold += gold;
  if (win) P.wins++;
  if (loss) P.losses++;
    MathV7.resultat?.(win?"Victoire":loss?"Défaite":"Nul");
  P.xp += g;
  while (P.xp >= xpNeed(P.level)) {
    P.xp -= xpNeed(P.level);
    P.level++;
  }
  let ch = "";
  if (win) {
    const si = P.chests.indexOf(null);
    if (si >= 0) {
      const x = Math.random(),
        t =
          x < 0.55 ? "wood" : x < 0.85 ? "silver" : x < 0.97 ? "gold" : "magic";
      P.chests[si] = { t, s: null };
      ch = `\n📦 ${CHESTS[t].n} obtenu !`;
    } else ch = "\n📦 Slots de coffres pleins";
  }
  saveProfile();
  let r = `Couronnes : ${crowns.p} – ${crowns.e}\n${
    dt >= 0 ? "+" : ""
  }${dt} 🏆 (total ${P.trophies})\n+${gold} 💰  +${g} XP`;
  r += ch;
  if (P.level > lv) r += `\n🎉 Niveau ${P.level} ! (+5 % de force)`;
  if (arenaOf(P.trophies) !== arenaOf(t0))
    r += `\n🏟️ ${P.trophies > t0 ? "Nouvelle arène" : "Retour"} : ${
      arenaOf(P.trophies).n
    }`;
  return r;
}
function head() {
  $("ln").textContent = P.name;
  $("lm").textContent = "Niv " + P.level;
  $("gd").textContent = `💰 ${P.gold}  🏆 ${P.trophies}`;
}
function showLobby() {
  essaiDeck = false;
  show("lobby");
  $("ov").classList.remove("hide");
  tab(TB);
}
function tab(t) {
  TB = t;
  document
    .querySelectorAll("#tabs button")
    .forEach((b) => b.classList.toggle("on", b.dataset.t === t));
  head();
  const p = $("pane");
  if (t === "play") {
    const a = arenaOf(P.trophies),
      nx = ARENAS.find((x) => x.t > P.trophies);
    p.innerHTML = `<div style="font-size:50px">🏟️</div><b>${
      a.n
    }</b><div id="xb"><div id="xf" style="width:${
      (P.xp / xpNeed(P.level)) * 100
    }%"></div></div><div id="xt">Niveau ${P.level} – XP ${
      P.xp
    } / ${xpNeed(P.level)}</div><div>${
      nx ? `Prochaine arène à ${nx.t} 🏆` : "Arène maximale atteinte !"
    }</div><b style="font-size:13px">Ton deck</b><div class="grid">${P.deck
      .map((k) => `<div class="t"><i>${CARDS[k].i}</i></div>`)
      .join(
        "",
      )}</div><b style="font-size:13px">Coffres</b><div class="grid">${P.chests
      .map(chSlot)
      .join("")}</div><button data-a="play">⚔️ Combattre</button>`;
  } else if (t === "deck") {
    p.innerHTML = `<b>Deck ${
      P.deck.length
    } / 8 — Élixir moyen ${(P.deck.reduce((s, k) => s + CARDS[k].c, 0) / (P.deck.length || 1)).toFixed(1)}</b><div>${[1, 2, 3].map((i) => `<button data-a="ranger" data-v="${i}">Sauver ${i}</button><button data-a="ouvrir" data-v="${i}">Deck ${i}</button>`).join("")}</div><button data-a="essai">Défense fixe</button><div class="grid">${Object.keys(
      CARDS,
    )
      .map((k) => {
        const D = CARDS[k],
          own = P.owned.includes(k);
        return `<div class="t${P.deck.includes(k) ? " on" : ""}${
          own ? "" : " lock"
        }" data-a="tog" data-v="${k}"><span class="c">${D.c}</span><i>${
          own ? D.i : "🔒"
        }</i>${D.n}<small>${D.gel?"Gel de zone":D.charge?"Charge":D.sp?"Dégâts de zone":D.spell?"Sort":D.bld?"Bâtiments":D.k?"Groupe × "+D.k:D.rg?"Tir à distance":"Corps à corps"}</small></div>`;
      })
      .join(
        "",
      )}</div><small>Touche une carte pour l’ajouter ou la retirer. Les cartes 🔒 s’achètent au magasin.</small>`;
  } else if (t === "shop") {
    slot0 = Math.floor(Date.now() / 3e5);
    p.innerHTML = `<b>🛒 Magasin</b><div id="sct"></div><div class="grid g3">${offers()
      .map(([id, pr]) => {
        const c = CARDS[id],
          own = P.owned.includes(id);
        return `<div class="t"><i>${c ? c.i : id}</i>${
          c ? c.n : "Emote"
        }<small>${c ? "Carte" : "Emote"}</small>${
          own
            ? "<span>✔ Possédé</span>"
            : `<button class="buy" data-a="buy" data-v="${id}" ${
                P.gold < pr ? "disabled" : ""
              }>💰 ${pr}</button>`
        }</div>`;
      })
      .join(
        "",
      )}</div><small>Les emotes se jouent en combat avec le bouton 😀.</small>`;
    tick();
  } else {
    const n = P.wins + P.losses;
    p.innerHTML = `<h3 id="pn"></h3><div class="grid g3"><div class="t"><i>🏆</i>${
      P.trophies
    }<small>Trophées</small></div><div class="t"><i>💰</i>${
      P.gold
    }<small>Or</small></div><div class="t"><i>⭐</i>${
      P.level
    }<small>Niveau</small></div></div><div>Record ${P.best} – ${
      P.wins
    } V / ${P.losses} D${
      n ? ` (${Math.round((P.wins / n) * 100)} %)` : ""
    }</div><button class="lnk" data-a="top">Classements</button>`;
    $("pn").textContent = P.name;

  }
}
function tick() {
  tickCh();
  const e = $("sct");
  if (!e || TB !== "shop") return;
  if (Math.floor(Date.now() / 3e5) !== slot0) {
    tab("shop");
    return;
  }
  const l = 3e5 - (Date.now() % 3e5);
  e.textContent = `Nouvelle sélection dans ${Math.floor(
    l / 6e4,
  )}:${String(Math.floor(l / 1e3) % 60).padStart(2, "0")}`;
}
confortJeu.intervalle(tick, 1000);
const msg2 = (t) => {
  $("st").textContent = t;
};
let essaiDeck = false;
const cleDeck = (i) => "jeux.deck." + slug(profilJeu) + "." + i;
const ACT = {
  top: () => {
    if (parent !== window) parent.postMessage("arcade:classements",location.origin);
    else location.href = "../../?jeu=clash-royal";
  },
  ranger(i) {
    if (P.deck.length !== 8) return msg2("Sélectionne huit cartes.");
    stockageJeux.setItem(cleDeck(i), JSON.stringify(P.deck));
    msg2("Deck " + i + " enregistré.");
  },
  ouvrir(i) {
    const deck = JSON.parse(stockageJeux.getItem(cleDeck(i)) || "null");
    if (
      !Array.isArray(deck) ||
      deck.length !== 8 ||
      deck.some((k) => !P.owned.includes(k))
    )
      return msg2("Ce deck est vide ou indisponible.");
    P.deck = deck;
    saveProfile();
    tab("deck");
  },
  essai() {
    if (P.deck.length !== 8) return msg2("Sélectionne huit cartes.");
    essaiDeck = true;
    newGame();
  },
  play() {
    essaiDeck = false;
    if (P.deck.length !== 8) {
      msg2("Il te faut 8 cartes dans ton deck !");
      tab("deck");
      return;
    }
    newGame();
  },
  tog(k) {
    if (!P.owned.includes(k)) {
      msg2("Carte verrouillée : à trouver au magasin");
      return;
    }
    const i = P.deck.indexOf(k);
    if (i >= 0) P.deck.splice(i, 1);
    else if (P.deck.length < 8) P.deck.push(k);
    else {
      msg2("Deck plein : retire une carte d’abord");
      return;
    }
    saveProfile();
    tab("deck");
  },
  buy(id) {
    const o = offers().find((x) => x[0] === id);
    if (!o || P.owned.includes(id) || P.gold < o[1]) return;
    P.gold -= o[1];
    P.owned.push(id);
    saveProfile();
    tab("shop");
  },
  ch(i) {
    chestTap(+i);
  },
};
$("pane").onclick = (e) => {
  const b = e.target.closest("[data-a]");
  if (b && ACT[b.dataset.a]) ACT[b.dataset.a](b.dataset.v);
};
document
  .querySelectorAll("#tabs button")
  .forEach((b) => (b.onclick = () => tab(b.dataset.t)));
function buildEmotes() {
  const b = $("eb");
  b.textContent = "";
  P.owned
    .filter((o) => !CARDS[o])
    .forEach((e) => {
      const s = document.createElement("span");
      s.textContent = e;
      s.onclick = () => {
        fx.push({ emo: e, x: 180, y: H - 100, life: 2 });
        b.classList.add("hide");
      };
      b.appendChild(s);
    });
  b.classList.add("hide");
}
$("eb0").onclick = () => $("eb").classList.toggle("hide");
$("go").onclick = newGame;
$("bk").onclick = showLobby;
/* ---------- coffres ---------- */
const CHESTS = {
  wood: { n: "Coffre en bois", i: "📦", m: 1, g: [40, 80], c: 0 },
  silver: { n: "Coffre d’argent", i: "🧰", m: 3, g: [100, 180], c: 0.3 },
  gold: { n: "Coffre doré", i: "🎁", m: 8, g: [250, 400], c: 0.6 },
  magic: { n: "Coffre magique", i: "🔮", m: 15, g: [600, 900], c: 1 },
};
let shk = 0,
  pend = -1;
const chRem = (c) =>
  c.s ? CHESTS[c.t].m * 6e4 - (Date.now() - c.s) : CHESTS[c.t].m * 6e4;
const chTxt = (c) => {
  if (!c.s) return CHESTS[c.t].m + " min";
  const r = chRem(c);
  return r <= 0
    ? "Ouvrir !"
    : Math.floor(r / 6e4) +
        ":" +
        String(Math.floor(r / 1e3) % 60).padStart(2, "0");
};
function chSlot(c, i) {
  return c
    ? `<div class="t${
        c.s && chRem(c) <= 0 ? " rdy" : ""
      }" data-a="ch" data-v="${i}"><i>${
        CHESTS[c.t].i
      }</i><small data-ci="${i}">${chTxt(c)}</small></div>`
    : `<div class="t lock"><i>▫️</i>Vide</div>`;
}
function tickCh() {
  if (!P) return;
  document.querySelectorAll("[data-ci]").forEach((e) => {
    const c = P.chests[e.dataset.ci];
    if (c) {
      e.textContent = chTxt(c);
      e.parentNode.classList.toggle("rdy", !!c.s && chRem(c) <= 0);
    }
  });
}
function chestTap(i) {
  const c = P.chests[i];
  if (!c) return;
  const busy = P.chests.findIndex((x) => x && x.s && chRem(x) > 0);
  if (c.s && chRem(c) <= 0) {
    openChest(i);
    return;
  }
  if (!c.s && busy < 0) {
    c.s = Date.now();
    pend = -1;
    saveProfile();
    tab("play");
    return;
  }
  if (!c.s) {
    msg2("Un coffre est déjà en cours d’ouverture");
    return;
  }
  const cost = Math.ceil(chRem(c) / 6e4) * 10;
  if (pend !== i) {
    pend = i;
    msg2(`Touche encore pour l’ouvrir maintenant : ${cost} 💰`);
    return;
  }
  if (P.gold < cost) {
    msg2("Pas assez d’or");
    return;
  }
  P.gold -= cost;
  pend = -1;
  openChest(i);
}
function openChest(i) {
  const c = P.chests[i],
    D = CHESTS[c.t],
    gold = Math.round(rnd(D.g[0], D.g[1])),
    rw = [`💰 ${gold}`];
  P.gold += gold;
  if (Math.random() < D.c) {
    const l = SHOP.map((x) => x[0]).filter((x) => !P.owned.includes(x));
    if (l.length) {
      const x = l[Math.floor(Math.random() * l.length)];
      P.owned.push(x);
      rw.push(CARDS[x] ? `${CARDS[x].i} ${CARDS[x].n}` : `${x} Emote`);
    } else {
      P.gold += 100;
      rw.push("💰 100");
    }
  }
  P.chests[i] = null;
  saveProfile();
  head();
  const m = $("cm");
  m.classList.remove("hide");
  m.innerHTML = `<div class="cb">${D.i}</div><div class="rw"></div><button>Super !</button>`;
  setTimeout(() => {
    m.firstChild.classList.add("o");
    const w = m.querySelector(".rw");
    rw.forEach((t, k) => {
      const s = document.createElement("span");
      s.textContent = t;
      s.style.animationDelay = k * 0.25 + "s";
      w.appendChild(s);
    });
    confetti();
  }, 1300);
  m.querySelector("button").onclick = () => {
    m.classList.add("hide");
    tab("play");
  };
}
function confetti() {
  const a = $("app");
  for (let k = 0; k < 28; k++) {
    const s = document.createElement("span");
    s.className = "cf";
    s.textContent = ["🎉", "", "👑", "🪙"][k % 4];
    s.style.left = rnd(2, 95) + "%";
    s.style.animationDelay = rnd(0, 0.8) + "s";
    a.appendChild(s);
    setTimeout(() => s.remove(), 3500);
  }
}
/* ---------- écran de chargement ---------- */
const TIPS = [
  "Prépare ton deck avant la bataille.",
  "Garde de l’élixir pour défendre tes tours.",
  "Observe les deux côtés du terrain.",
  "Protège tes troupes à distance.",
  "Choisis le bon moment pour attaquer."
];
let pg = 0;
const iv = confortJeu.intervalle(async () => {
  pg += Math.random() * 3 + 1.5;
  $("lf").style.width = Math.min(100, pg) + "%";
  $("lt").textContent = TIPS[Math.floor(Math.min(pg, 99) / 20)];
  if (pg >= 100) {
    clearInterval(iv);
    loadProfile();
  }
}, 90);

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "clash-royal",
    essai: () => essaiDeck,
    ...objectifsJeux["clash-royal"],
    mesures: (valeur) => [
      valeur,
      P?.wins + P?.losses,
      P?.wins,
      P?.gold,
      P?.level,
    ],
    defis: () => [
      P?.wins + P?.losses >= 1,
      P?.wins >= 1,
      P?.level >= 2,
      P?.wins >= 10,
    ],
    actions: [
      {
        id: "gold",
        label: "Or du profil courant",
        default: 10000,
        min: 0,
        max: 1000000,
      },
      { id: "elixir", label: "Élixir en combat", default: 10, min: 0, max: 10 },
      { id: "unlock", label: "Débloquer les cartes du profil courant" },
    ],
  },
  () => P?.trophies || 0,
  {
    gold: (v) => {
      if (!P) throw Error("Connecte ton profil de jeu");
      P.gold = v;
      head();
    },
    elixir: (v) => {
      if (!run || !el) throw Error("Lance un combat");
      el.p = v;
      hud();
    },
    unlock: (v) => {
      if (!P) throw Error("Connecte ton profil de jeu");
      SHOP.forEach(([x]) => {
        if (!P.owned.includes(x)) P.owned.push(x);
      });
      head();
    },
  },
);
MathV7.option("Sauvegarde locale du profil", () => {
  if (!P) throw Error("Connecte ton profil de jeu");
  if (MathV7.isTest()) throw Error("Profil de test : sauvegarde désactivée");
  stockageJeux.setItem("ra_" + slug(profilJeu), JSON.stringify(P));
  MathV7.notice("Profil sauvegardé sur cet appareil");
});
