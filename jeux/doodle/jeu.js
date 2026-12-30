"use strict";

const $ = (id) => document.getElementById(id),
  W = 480,
  H = 680,
  rnd = (a, b) => a + Math.random() * (b - a),
  clamp = (x, a, b) => Math.max(a, Math.min(x, b));
const skins = [
  {
    id: "nova",
    name: "Violet",
    price: 0,
    body: "#9364d2",
    trim: "#f5d2ab",
    hair: "#3b2824",
    pants: "#3e4659",
    style: "hoodie",
    desc: "Tenue violette.",
  },
  {
    id: "ice",
    name: "Bleu clair",
    price: 35,
    body: "#70b9cc",
    trim: "#c78d65",
    hair: "#493328",
    pants: "#415569",
    style: "beanie",
    desc: "Bonnet à pompon et écharpe.",
  },
  {
    id: "bee",
    name: "Jaune",
    price: 65,
    body: "#e9be55",
    trim: "#e9b68c",
    hair: "#71432b",
    pants: "#506686",
    style: "cap",
    desc: "Jaune, avec casquette.",
  },
  {
    id: "orbit",
    name: "Vert",
    price: 100,
    body: "#77956e",
    trim: "#986342",
    hair: "#302620",
    pants: "#625b47",
    style: "bag",
    desc: "Vert, avec sac à dos.",
  },
  {
    id: "ember",
    name: "Rouge",
    price: 145,
    body: "#d45b58",
    trim: "#f2cfac",
    hair: "#8c5440",
    pants: "#373c52",
    style: "sport",
    desc: "Rouge, avec bandeau.",
  },
  {
    id: "prism",
    name: "Crème",
    price: 200,
    body: "#e7dfc9",
    trim: "#c88d68",
    hair: "#47302c",
    pants: "#6875a7",
    style: "artist",
    desc: "Crème, béret et taches de peinture.",
  },
];
const worlds = [
  {
    id: "nebula",
    name: "Violet foncé",
    price: 0,
    top: "#171226",
    bottom: "#302044",
    glow: "#a67fff",
    desc: "Papier noir et lignes violettes.",
  },
  {
    id: "arctic",
    name: "Bleu foncé",
    price: 55,
    top: "#101e32",
    bottom: "#244454",
    glow: "#77f3df",
    desc: "Papier sombre et lignes bleu polaire.",
  },
  {
    id: "sunrise",
    name: "Bordeaux",
    price: 110,
    top: "#281a35",
    bottom: "#63374b",
    glow: "#ffbb7a",
    desc: "Papier sombre et lignes bordeaux.",
  },
];
const defaults = () => ({
  coins: 0,
  best: 0,
  runs: 0,
  stars: 0,
  bounces: 0,
  boosts: 0,
  skin: "nova",
  world: "nebula",
  ownedSkin: ["nova"],
  ownedWorld: ["nebula"],
  claimed: [],
});
let profile = defaults();
try {
  const p = JSON.parse(stockageJeux.getItem("Doodle Jump-v1") || "null");
  if (p) profile = { ...profile, ...p };
} catch (problem) {
  MathV7.storageError(problem, "read");
}
function save() {
  try {
    stockageJeux.setItem("Doodle Jump-v1", JSON.stringify(profile));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
}
let mode = 0;
const modes = ["Classique", "Expert", "Zen"];
const missions = [
  ["Première ascension", "Monte à 250 m", () => profile.best, 250, 25],
  ["Dans les nuages", "Atteins 1000 m", () => profile.best, 1000, 75],
  ["Collectionneur", "Récupère 30 étoiles", () => profile.stars, 30, 40],
  ["Rebondisseur", "Effectue 100 rebonds", () => profile.bounces, 100, 35],
  ["Propulsion", "Utilise 15 propulseurs", () => profile.boosts, 15, 50],
];
const currentSkin = () => terrainJeu ? skins[0] : skins.find((s) => s.id === profile.skin) || skins[0],
  currentWorld = () => terrainJeu ? {...worlds[0],name:SEASONS[saisonJeu].name} : worlds.find((s) => s.id === profile.world) || worlds[0];
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function shape(c, pts, fill, stroke) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.5;
    c.stroke();
  }
}
function ink(c, col = "#292128", w = 1.8) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = "round";
  c.lineJoin = "round";
}
function oval(c, x, y, rx, ry, col, outline = true) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
  if (outline) {
    ink(c);
    c.stroke();
  }
}
function block(c, x, y, w, h, r, col) {
  rr(c, x, y, w, h, r);
  c.fillStyle = col;
  c.fill();
  ink(c);
  c.stroke();
}
function line(c, points, col = "#292128", w = 1.7) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  ink(c, col, w);
  c.stroke();
}
function path(c, fill, draw, stroke = "#211b29", width = 1.6) {
  c.beginPath();
  draw(c);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    ink(c, stroke, width);
    c.stroke();
  }
}
function robot(c, x, y, s, skin, t = 0, tilt = 0, gear = null) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(tilt);
  const b = Math.sin(t * 0.19) * 1.2,
    st = skin.style,
    box = (x, y, w, h, r, col) => {
      rr(c, x, y, w, h, r);
      c.fillStyle = col;
      c.fill();
    },
    dot = (x, y, r, col) => oval(c, x, y, r, r, col, false);
  if (gear === "jetpack") {
    box(-21, -10, 9, 24, 4, "#a7a3b8");
    path(
      c,
      "#ffb45c",
      (p) => {
        p.moveTo(-20, 15);
        p.lineTo(-16.5, 30 + Math.sin(t * 0.8) * 4);
        p.lineTo(-13, 15);
        p.closePath();
      },
      null,
    );
  }
  if (st === "bag") box(-19, -6, 10, 20, 5, "#c99b62");
  box(-11, 13 + b, 8, 7, 3, skin.pants);
  box(3, 13 - b, 8, 7, 3, skin.pants);
  box(-15, -28, 30, 44, 15, skin.body);
  c.save();
  rr(c, -15, -28, 30, 44, 15);
  c.clip();
  c.fillStyle = "#0000001f";
  c.fillRect(5, -30, 12, 48);
  c.restore();
  box(-10, -20, 23, 15, 7.5, skin.trim);
  const blink = t % 180 < 6 ? 0.6 : 2.6;
  oval(c, -1, -12.5, 2, blink, "#241f2e", false);
  oval(c, 8, -12.5, 2, blink, "#241f2e", false);
  if (st === "hoodie") box(-8, 3, 16, 6, 3, "#ffffff2e");
  if (st === "beanie") {
    box(-15, -31, 30, 12, 6, "#2f6f8f");
    dot(0, -33, 3.5, "#f2efe8");
    box(-15, -3, 30, 6, 3, "#f2efe8");
    box(-14, 0, 6, 13, 3, "#f2efe8");
  }
  if (st === "cap") {
    box(-14, -31, 28, 9, 5, "#2b2b35");
    box(6, -26, 16, 4, 2, "#2b2b35");
  }
  if (st === "bag") {
    box(-9, -3, 3, 14, 1.5, "#c99b62");
  }
  if (st === "sport") {
    box(-15, -25, 30, 4, 1, "#f4f1ea");
    box(-15, 3, 30, 3, 1, "#f4f1ea");
  }
  if (st === "artist") {
    oval(c, -2, -28, 15, 5, "#465b91", false);
    dot(-2, -33, 2, "#465b91");
    dot(-6, 4, 2.2, "#d66e64");
    dot(1, 8, 2.2, "#e5bf51");
    dot(7, 3, 2.2, "#5a9fd4");
  }
  if (gear === "heli") {
    box(-9, -33, 18, 6, 3, "#8b6fd1");
    box(-1.2, -42, 2.4, 10, 1, "#e6e0f2");
    oval(
      c,
      0,
      -43,
      21,
      2 + Math.abs(Math.sin(t * 0.8)) * 1.5,
      "#e6e0f2cc",
      false,
    );
  }
  c.restore();
}
function monster(c, t, phase) {
  const w = Math.sin(t * 0.16 + phase),
    col = ["#e2707f", "#5fb3a8", "#e0a458"][Math.floor(phase * 7) % 3];
  c.save();
  c.translate(0, w * 1.5);
  for (const d of [-1, 1]) oval(c, d * 21, 3 + w * d * 3, 6, 3.5, col, false);
  path(
    c,
    col,
    (p) => {
      p.moveTo(-17, 6);
      p.bezierCurveTo(-18, -22, 18, -22, 17, 6);
      p.quadraticCurveTo(17, 16, 0, 16);
      p.quadraticCurveTo(-17, 16, -17, 6);
      p.closePath();
    },
    null,
  );
  oval(c, 0, -3, 8.5, 8.5, "#fbf7ef", false);
  oval(c, 0, -2, 3.8, 3.8, "#241f2e", false);
  oval(c, 1.5, -3.8, 1.2, 1.2, "#fff", false);
  line(
    c,
    [
      [-4, 10],
      [4, 10],
    ],
    "#241f2e",
    1.6,
  );
  c.restore();
}
const paperGrain = Array.from({ length: 190 }, (_, i) => ({
  x: (i * 137.51) % W,
  y: (i * 211.37) % H,
}));
function background(c, w, h, world, cam = 0) {
  const palette = {
    nebula: ["#18151d", "#392b4a", "#6c467c"],
    arctic: ["#171a20", "#2c424a", "#527780"],
    sunrise: ["#20171e", "#4a3041", "#835369"],
  };
  const [paper, rule, margin] = palette[world.id] || palette.nebula;
  c.fillStyle = paper;
  c.fillRect(0, 0, w, h);
  paysageJeu(c, w, h);
  // Grain discret et lignes continues : la page défile avec le joueur.
  c.fillStyle = "#ffffff0b";
  for (const p of paperGrain) {
    let y = (((p.y + cam) % h) + h) % h;
    c.fillRect((p.x / w) * w, y, 1, 1);
  }
  let offset = ((cam % 28) + 28) % 28;
  c.strokeStyle = rule;
  c.lineWidth = 1;
  c.beginPath();
  for (let y = offset; y < h; y += 28) {
    c.moveTo(0, Math.floor(y) + 0.5);
    c.lineTo(w, Math.floor(y) + 0.5);
  }
  c.stroke();
  c.strokeStyle = margin;
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(39.5, 0);
  c.lineTo(39.5, h);
  c.moveTo(42.5, 0);
  c.lineTo(42.5, h);
  c.stroke();
  // Petites perforations sur le bord du carnet.
  let hole = ((cam % 112) + 112) % 112;
  for (let y = hole; y < h; y += 112) {
    oval(c, 14, y, 5, 5, "#100d15", false);
    c.strokeStyle = rule;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(14, y, 5.5, 0, Math.PI * 2);
    c.stroke();
  }
}
const platColors = {
  normal: "#ad89ff",
  moving: "#75c7ff",
  fragile: "#ffad72",
  boost: "#75f0b0",
};
function platform(c, x, y, w, type, cracked = false) {
  let col = platColors[type];
  c.save();
  c.translate(x, y);
  c.fillStyle = "#100e1c66";
  rr(c, -w / 2, y * 0 + 6, w, 13, 5);
  c.fill();
  shape(
    c,
    [
      [-w / 2, 4],
      [w / 2, 4],
      [w / 2 - 9, 15],
      [-w / 2 + 9, 15],
    ],
    col + "55",
  );
  c.fillStyle = col;
  rr(c, -w / 2, 0, w, 8, 4);
  c.fill();
  c.fillStyle = "#ffffff66";
  rr(c, -w / 2 + 5, 1, w - 10, 2, 1);
  c.fill();
  if (type === "boost") {
    c.strokeStyle = "#d5fff1";
    c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(i * 12 - 4, 5);
      c.lineTo(i * 12, -4);
      c.lineTo(i * 12 + 4, 5);
      c.stroke();
    }
  }
  if (type === "fragile") {
    c.strokeStyle = "#713b4f";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-2, 0);
    c.lineTo(3, 3);
    c.lineTo(-2, 8);
    c.stroke();
  }
  if (type === "moving") {
    c.fillStyle = "#e7f8ff";
    c.font = "bold 10px system-ui";
    c.textAlign = "center";
    c.fillText("‹  ›", 0, 7);
  }
  c.restore();
}
function star(c, x, y, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  let pts = [];
  for (let i = 0; i < 8; i++) {
    let a = -Math.PI / 2 + (i * Math.PI) / 4,
      r = i % 2 ? 4 : 11;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  shape(c, pts, "#ffde83", "#fff0bc");
  c.restore();
}
function cardGrid(id, data, key) {
  const el = $(id);
  el.replaceChildren();
  let own = key === "skin" ? "ownedSkin" : "ownedWorld";
  for (const item of data) {
    let isOwned = profile[own].includes(item.id);
    let box = document.createElement("article");
    box.className = "card" + (profile[key] === item.id ? " selected" : "");
    let info = document.createElement("div");
    info.className = "item-info";
    let h = document.createElement("h3");
    h.textContent = item.name;
    let p = document.createElement("p");
    p.textContent = item.desc;
    info.append(h, p);
    let b = document.createElement("button");
    b.textContent =
      profile[key] === item.id
        ? "Équipé"
        : isOwned
          ? "Équiper"
          : item.price + " pièces";
    b.disabled =
      profile[key] === item.id || (!isOwned && profile.coins < item.price);
    b.onclick = () => {
      if (!isOwned) {
        if (profile.coins < item.price) return;
        profile.coins -= item.price;
        profile[own].push(item.id);
      }
      profile[key] = item.id;
      save();
      renderMenu();
    };
    box.append(info, b);
    el.append(box);
  }
}
function renderMenu() {
  $("wallet").textContent = profile.coins;
  $("best").textContent = profile.best + " m";
  $("runs").textContent = profile.runs;
  $("stars").textContent = profile.stars;
  cardGrid("skinCards", skins, "skin");
  cardGrid("worldCards", worlds, "world");
  $("taskCards").replaceChildren();
  missions.forEach((m, i) => {
    let v = Math.min(m[2](), m[3]),
      done = profile.claimed.includes(i),
      row = document.createElement("div");
    row.className = "task";
    row.innerHTML =
      "<div><strong>" +
      m[0] +
      "</strong><br><small>" +
      m[1] +
      " – " +
      v +
      "/" +
      m[3] +
      '</small><div class="bar"><i style="width:' +
      (v / m[3]) * 100 +
      '%"></i></div></div>';
    let b = document.createElement("button");
    b.textContent = done ? "Récupéré ✓" : " " + m[4];
    b.disabled = done || v < m[3];
    b.onclick = () => {
      if (profile.claimed.includes(i) || m[2]() < m[3]) return;
      profile.coins += m[4];
      profile.claimed.push(i);
      save();
      renderMenu();
    };
    row.append(b);
    $("taskCards").append(row);
  });
  $("loadSkin").textContent = currentSkin().name;
  $("loadWorld").textContent = currentWorld().name;
}
document.querySelectorAll("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll("nav button")
        .forEach((n) => n.classList.toggle("active", n === b));
      document
        .querySelectorAll(".section")
        .forEach((n) => (n.hidden = n.id !== b.dataset.tab));
    }),
);
const modeHints = [
  "La partie standard : plateformes variées et obstacles.",
  "Plateformes plus petites et davantage de monstres.",
  "Sans monstres ni plateformes fragiles, avec rattrapage en cas de chute.",
];
document.querySelectorAll("[data-mode]").forEach(
  (b) =>
    (b.onclick = () => {
      mode = Number(b.dataset.mode);
      document
        .querySelectorAll("[data-mode]")
        .forEach((n) => n.setAttribute("aria-pressed", String(n === b)));
      $("modeHint").textContent = modeHints[mode];
    }),
);
let G = null,
  state = "menu",
  keys = {},
  touchDir = 0,
  fireTouch = false,
  last = 0,
  acc = 0;
const C = $("field").getContext("2d");
function newPlatform(y, x, first = false) {
  let difficulty = clamp(-y / 10000, 0, 1),
    r = Math.random(),
    type = first
      ? "normal"
      : r < 0.12
        ? "boost"
        : r < 0.27
          ? "moving"
          : r < 0.38 && mode !== 2
            ? "fragile"
            : "normal";
  let width = first
    ? 132
    : mode === 2
      ? rnd(96, 135)
      : rnd(78, 112) - difficulty * 12 - (mode === 1 ? 10 : 0);
  return {
    x,
    y,
    base: x,
    w: width,
    type,
    phase: rnd(0, 7),
    broken: false,
    star: !first && Math.random() < 0.54,
    drone:
      !first &&
      mode !== 2 &&
      -y > 130 &&
      Math.random() < (mode === 1 ? 0.14 : 0.075),
    collected: false,
    gear: null,
  };
}
function generate() {
  while (G.top > G.cam - 180) {
    let gap =
      mode === 2 ? rnd(63, 84) : mode === 1 ? rnd(87, 112) : rnd(75, 101);
    G.top -= gap;
    let x = clamp(G.lastX + rnd(-150, 150), 60, W - 60);
    const platform = newPlatform(G.top, x);
    if (--G.nextGear <= 0) {
      platform.gear = Math.random() < 0.7 ? "heli" : "jetpack";
      platform.star = false;
      platform.drone = false;
      G.nextGear = Math.floor(rnd(22, 35));
    }
    G.platforms.push(platform);
    G.lastX = x;
  }
}
function init() {
  G = {
    p: { x: W / 2, y: 520, vx: 0, vy: -11 },
    cam: 0,
    top: 569,
    lastX: W / 2,
    platforms: [newPlatform(569, W / 2, true)],
    score: 0,
    stars: 0,
    bounces: 0,
    boosts: 0,
    t: 0,
    fx: [],
    shots: [],
    fireCd: 0,
    defeated: 0,
    gear: null,
    gearTime: 0,
    testRun: false,
    god: false,
    nextGear: Math.floor(rnd(15, 23)),
    saved: false,
  };
  generate();
  state = "playing";
  confortJeu.etatPartie?.(state === "paused");
  keys = {};
  touchDir = 0;
  fireTouch = false;
  acc = 0;
  last = performance.now();
  $("overlay").hidden = true;
  $("menu").hidden = true;
  $("header").hidden = true;
  $("game").hidden = false;
  $("gameMode").textContent = modes[mode];
  $("gameBest").textContent = profile.best + " m";
  $("gameWorld").textContent = currentWorld().name;
  updateHud();
  draw();
  window.scrollTo(0, 0);
}
function burst(x, y, col, n = 10) {
  for (let i = 0; i < n; i++)
    G.fx.push({ x, y, vx: rnd(-2, 2), vy: rnd(-3, 0), life: rnd(14, 32), col });
}
function defeat(a) {
  if (!a.drone) return;
  a.drone = false;
  G.stars += 2;
  G.defeated++;
  burst(droneX(a), a.y - 65, "#ffb3c5", 14);
}
function fire() {
  if (state !== "playing" || G.fireCd > 0) return;
  const p = G.p;
  G.shots.push({ x: p.x, y: p.y - 32, life: 65 });
  G.fireCd = 13;
}
function updateShots() {
  const g = G;
  if (g.fireCd > 0) g.fireCd--;
  if (keys.fire || fireTouch) fire();
  for (const b of g.shots) {
    const prev = b.y;
    b.y -= 13;
    b.life--;
    for (const a of g.platforms) {
      if (!a.drone) continue;
      const dy = a.y - 65,
        dx = droneX(a);
      if (Math.abs(b.x - dx) < 22 && b.y <= dy + 14 && prev >= dy - 14) {
        defeat(a);
        b.life = 0;
        break;
      }
    }
  }
  g.shots = g.shots.filter((b) => b.life > 0 && b.y > g.cam - 180);
}
function step() {
  let g = G,
    p = g.p;
  g.t++;
  let dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (touchDir) dir = touchDir;
  p.vx = clamp(p.vx * 0.84 + dir * 0.97, -6, 6);
  p.x += p.vx;
  if (p.x < -20) p.x = W + 20;
  if (p.x > W + 20) p.x = -20;
  let old = p.y;
  if (g.gearTime > 0) {
    g.gearTime--;
    p.vy = g.gear === "jetpack" ? -13 : -7.7;
    if (g.gearTime === 0) {
      g.gear = null;
      p.vy = -8;
    }
  } else p.vy += 0.37;
  p.y += p.vy;
  updateShots();
  for (const a of g.platforms) {
    if (a.type === "moving")
      a.x = clamp(
        a.base + Math.sin(g.t * 0.025 + a.phase) * 53,
        a.w / 2,
        W - a.w / 2,
      );
    if (
      !a.broken &&
      p.vy > 0 &&
      old + 20 <= a.y &&
      p.y + 20 >= a.y &&
      Math.abs(p.x - a.x) < a.w / 2 + 14
    ) {
      p.y = a.y - 20;
      p.vy = a.type === "boost" ? -17.2 : -11.8;
      g.bounces++;
      burst(p.x, a.y, platColors[a.type], 7);
      if (a.type === "boost") {
        g.boosts++;
        p.vx = dir * 6;
      }
      if (a.type === "fragile") {
        a.broken = true;
        burst(a.x, a.y, "#ffad72", 16);
      }
    }
    let sx = a.x,
      sy = a.y - 41;
    if (a.gear && Math.hypot(p.x - sx, p.y - sy) < 32) {
      g.gear = a.gear;
      g.gearTime = a.gear === "jetpack" ? 145 : 190;
      a.gear = null;
      a.collected = true;
      burst(sx, sy, "#d2afff", 16);
    }
    if (
      a.star &&
      !a.gear &&
      !a.collected &&
      Math.hypot(p.x - sx, p.y - sy) < 32
    ) {
      a.collected = true;
      g.stars++;
      burst(sx, sy, "#ffe19b", 12);
    }
    if (a.drone) {
      let dx = droneX(a),
        dy = a.y - 65;
      if (Math.hypot(p.x - dx, p.y - dy) < 28) {
        if (g.gearTime > 0 || g.god) {
          defeat(a);
        } else if (p.vy > 1 && old + 16 < dy) {
          defeat(a);
          p.vy = -12;
        } else {
          finish("Un monstre t’a intercepté.");
          return;
        }
      }
    }
  }
  if (p.y < g.cam + H * 0.4) g.cam = p.y - H * 0.4;
  g.score = Math.max(g.score, Math.floor((520 - p.y) / 10));
  generate();
  g.platforms = g.platforms.filter((a) => a.y < g.cam + H + 80);
  for (let f of g.fx) {
    f.x += f.vx;
    f.y += f.vy;
    f.vy += 0.08;
    f.life--;
  }
  g.fx = g.fx.filter((f) => f.life > 0);
  if (p.y > g.cam + H + 55) {
    if (mode === 2 || g.god) {
      let near = g.platforms
        .filter((a) => a.y < g.cam + H - 30 && !a.broken)
        .sort((a, b) => b.y - a.y)[0];
      if (near) {
        p.x = near.x;
        p.y = near.y - 30;
        p.vy = -12;
      } else if (g.god) {
        p.y = g.cam + H * 0.55;
        p.vy = -12;
      } else finish("Fin de partie.");
    } else finish("Tu es descendu sous les îles.");
  }
  updateHud();
}
function droneX(a) {
  return clamp(a.base + Math.sin(G.t * 0.032 + a.phase) * 70, 22, W - 22);
}
function gearIcon(c, x, y, id, t) {
  c.save();
  c.translate(x, y + Math.sin(t * 0.1) * 2);
  if (id === "heli") {
    path(c, "#ba85ef", (p) => {
      p.moveTo(-14, 4);
      p.quadraticCurveTo(-15, -10, 0, -10);
      p.quadraticCurveTo(15, -10, 14, 4);
      p.closePath();
    });
    block(c, -15, 2, 30, 5, 2, "#e4ceff");
    line(
      c,
      [
        [0, -10],
        [0, -16],
      ],
      "#f7e5ff",
      2,
    );
    oval(c, 0, -17, 18, 2, "#c6a9fb", false);
    oval(c, 0, -17, 3, 3, "#ffe0a2");
  } else {
    block(c, -13, -13, 11, 24, 4, "#b3a5ca");
    block(c, 2, -13, 11, 24, 4, "#b3a5ca");
    block(c, -8, -10, 16, 19, 4, "#7859a5");
    block(c, -12, 7, 9, 5, 2, "#e4d7ff");
    block(c, 3, 7, 9, 5, 2, "#e4d7ff");
    for (let x of [-7, 7])
      shape(
        c,
        [
          [x - 3, 13],
          [x, 20],
          [x + 3, 13],
        ],
        "#f9b86c",
      );
  }
  c.restore();
}
function draw() {
  if (!G) return;
  let g = G,
    p = g.p;
  C.clearRect(0, 0, W, H);
  background(C, W, H, currentWorld(), -g.cam);
  C.save();
  C.translate(0, -g.cam);
  for (let a of g.platforms) {
    if (!a.broken) platform(C, a.x, a.y, a.w, a.type);
    if (a.gear) gearIcon(C, a.x, a.y - 41, a.gear, g.t);
    else if (a.star && !a.collected)
      star(C, a.x, a.y - 41, 1 + Math.sin(g.t * 0.08 + a.phase) * 0.12);
    if (a.drone) {
      let x = droneX(a),
        y = a.y - 65;
      C.save();
      C.translate(x, y);
      monster(C, g.t, a.phase);
      C.restore();
    }
  }
  for (const b of g.shots) {
    C.save();
    C.strokeStyle = "#e3c9ff80";
    C.lineWidth = 3;
    C.beginPath();
    C.moveTo(b.x, b.y + 15);
    C.lineTo(b.x, b.y);
    C.stroke();
    star(C, b.x, b.y, 0.62);
    C.restore();
  }

  for (let f of g.fx) {
    C.globalAlpha = clamp(f.life / 18, 0, 1);
    C.fillStyle = f.col;
    C.fillRect(f.x, f.y, 3, 3);
  }
  C.globalAlpha = 1;
  robot(C, p.x, p.y, 1, currentSkin(), g.t, p.vx * 0.026, g.gear);
  if (p.x < 24)
    robot(C, p.x + W, p.y, 1, currentSkin(), g.t, p.vx * 0.026, g.gear);
  if (p.x > W - 24)
    robot(C, p.x - W, p.y, 1, currentSkin(), g.t, p.vx * 0.026, g.gear);
  C.restore();
}
function updateHud() {
  $("alt").textContent = G.score + " m";
  $("cash").textContent = G.stars;
  $("gearHud").hidden = !G.gear;
  $("gearHud").textContent = G.gear
    ? (G.gear === "heli" ? "Hélice" : "Jetpack") +
      " – " +
      (G.gearTime / 60).toFixed(1) +
      " s"
    : "";
}
function bank() {
  if (!G || G.saved) return;
  G.saved = true;
  if (G.testRun) return;
  profile.best = Math.max(profile.best, G.score);
  profile.coins += G.stars + Math.floor(G.score / 50);
  profile.stars += G.stars;
  profile.runs++;
  profile.bounces += G.bounces;
  profile.boosts += G.boosts;
  save();
}
function openModal(title, txt, action, fn) {
  $("modalTitle").textContent = title;
  $("modalText").textContent = txt;
  $("modalAction").textContent = action;
  $("modalAction").onclick = fn;
  $("overlay").hidden = false;
}
function finish(msg) {
  if (state !== "playing") return;
  state = "ended";
  let record = !G.testRun && G.score > profile.best;
  bank();
  openModal(
    record ? "Nouveau record !" : "Fin de partie",
    msg +
      " Altitude : " +
      G.score +
      " m – " +
      (G.testRun
        ? "Partie de test, progression non comptabilisée."
        : "+" + (G.stars + Math.floor(G.score / 50)) + " pièces."),
    "Rejouer",
    init,
  );
}
function pause() {
  if (state === "playing") {
    state = "paused";
    confortJeu.etatPartie?.(state === "paused");
    keys = {};
    touchDir = 0;
    fireTouch = false;
    openModal("Pause", "Ta progression est en attente.", "Reprendre", pause);
  } else if (state === "paused") {
    state = "playing";
    confortJeu.etatPartie?.(state === "paused");
    $("overlay").hidden = true;
    last = performance.now();
    acc = 0;
  }
}
function menu() {
  bank();
  state = "menu";
  confortJeu.etatPartie?.(state === "paused");
  G = null;
  keys = {};
  touchDir = 0;
  fireTouch = false;
  $("game").hidden = true;
  $("menu").hidden = false;
  $("header").hidden = false;
  renderMenu();
  window.scrollTo(0, 0);
}
$("play").onclick = init;
$("pause").onclick = pause;
$("back").onclick = menu;
$("modalBack").onclick = menu;
let adminOpen = false,
  adminUnlocked = false,
  resumeAfterAdmin = false;
function adminMessage(message) {
  $("adminStatus").textContent = message;
}
function adminRefresh() {
  const inRun = !!G && !G.saved;
  ["adminGod", "adminHeli", "adminJet", "adminClear", "adminHeight"].forEach(
    (id) => ($(id).disabled = !inRun),
  );
  $("adminGod").textContent =
    "Invincible : " + (inRun && G.god ? "oui" : "non");
}
function toggleAdmin() {
  return;
  /* Ancien panneau admin désactivé */ if (adminOpen) {
    closeAdmin();
    return;
  }
  adminOpen = true;
  adminUnlocked = false;
  resumeAfterAdmin = state === "playing";
  if (resumeAfterAdmin) pause();
  keys = {};
  touchDir = 0;
  fireTouch = false;
  $("adminPanel").hidden = false;
  $("adminLogin").hidden = false;
  $("adminTools").hidden = true;
  $("adminCode").value = "";
  $("adminError").textContent = "";
  adminMessage("");
  $("adminCode").focus?.();
}
function closeAdmin() {
  if (!adminOpen) return;
  adminOpen = false;
  adminUnlocked = false;
  $("adminPanel").hidden = true;
  if (resumeAfterAdmin && state === "paused") pause();
  resumeAfterAdmin = false;
}
function adminLogin() {
  return;
  /* Accès depuis math. uniquement. */ if (!adminOpen) return;
  if ($("adminCode").value !== "1234") {
    $("adminError").textContent = "Code incorrect.";
    return;
  }
  adminUnlocked = true;
  $("adminLogin").hidden = true;
  $("adminTools").hidden = false;
  adminRefresh();
  adminMessage("Mode admin activé.");
}
function adminProfile(fn, msg) {
  if (!adminUnlocked || !adminOpen) return;
  fn();
  save();
  renderMenu();
  adminMessage(msg);
}
function adminRun(fn, msg) {
  if (!adminUnlocked || !adminOpen || !G || G.saved) return;
  G.testRun = true;
  fn();
  updateHud();
  draw();
  adminRefresh();
  adminMessage(msg);
}
$("adminEnter").onclick = adminLogin;
$("adminClose").onclick = closeAdmin;
$("adminCoins").onclick = () =>
  adminProfile(() => (profile.coins += 100), "100 pièces ajoutées.");
$("adminCoinsBig").onclick = () =>
  adminProfile(() => (profile.coins += 1000), "1 000 pièces ajoutées.");
$("adminUnlock").onclick = () =>
  adminProfile(() => {
    profile.ownedSkin = skins.map((x) => x.id);
    profile.ownedWorld = worlds.map((x) => x.id);
  }, "Tous les skins et mondes sont débloqués.");
$("adminGod").onclick = () =>
  adminRun(() => (G.god = !G.god), "Invincibilité modifiée.");
$("adminHeli").onclick = () =>
  adminRun(() => {
    G.gear = "heli";
    G.gearTime = 190;
  }, "Hélice activée.");
$("adminJet").onclick = () =>
  adminRun(() => {
    G.gear = "jetpack";
    G.gearTime = 145;
  }, "Jetpack activé.");
$("adminClear").onclick = () =>
  adminRun(() => {
    G.platforms.forEach((a) => (a.drone = false));
  }, "Monstres visibles retirés.");
$("adminHeight").onclick = () =>
  adminRun(() => {
    G.p.y -= 1000;
    G.p.vy = -8;
    G.cam = G.p.y - H * 0.4;
    G.score = Math.max(G.score, Math.floor((520 - G.p.y) / 10));
    generate();
  }, "100 m ajoutés.");
const km = {
  ArrowLeft: "left",
  KeyQ: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "fire",
};
window.addEventListener("keydown", (e) => {
  if (adminOpen) {
    if (
      e.code === "Escape" ||
      (e.code === "KeyI" && e.target?.id !== "adminCode")
    ) {
      e.preventDefault();
      closeAdmin();
    } else if (e.code === "Enter" && !adminUnlocked) {
      e.preventDefault();
      adminLogin();
    }
    return;
  }
  if (e.code === "KeyI" && !e.repeat) {
    e.preventDefault();
    toggleAdmin();
    return;
  }
  if (state !== "menu" && km[e.code]) {
    e.preventDefault();
    keys[km[e.code]] = true;
  }
  if (!e.repeat && ["Escape", "KeyP"].includes(e.code)) pause();
});
window.addEventListener("keyup", (e) => {
  if (km[e.code]) keys[km[e.code]] = false;
});
window.addEventListener("blur", () => {
  keys = {};
  touchDir = 0;
  fireTouch = false;
  if (state === "playing") pause();
});
document.querySelectorAll("[data-dir]").forEach((b) => {
  b.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    touchDir = +b.dataset.dir;
  });
  for (let n of ["pointerup", "pointercancel", "lostpointercapture"])
    b.addEventListener(n, () => (touchDir = 0));
});
let drag = null;
$("field").addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse") {
    if (state === "playing") {
      fireTouch = true;
      fire();
    }
    return;
  }
  drag = e.pointerId;
  $("field").setPointerCapture(e.pointerId);
  let r = $("field").getBoundingClientRect();
  touchDir = e.clientX < r.left + r.width / 2 ? -1 : 1;
});
$("field").addEventListener("pointermove", (e) => {
  if (e.pointerId === drag) {
    let r = $("field").getBoundingClientRect();
    touchDir = e.clientX < r.left + r.width / 2 ? -1 : 1;
  }
});
for (let ev of ["pointerup", "pointercancel", "lostpointercapture"])
  $("field").addEventListener(ev, (e) => {
    if (e.pointerId === drag) {
      drag = null;
      touchDir = 0;
    }
  });
window.addEventListener("pointerup", () => {
  fireTouch = false;
});
window.addEventListener("pointercancel", () => {
  fireTouch = false;
});
const fireBtn = $("fireBtn");
fireBtn.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  fireBtn.setPointerCapture(e.pointerId);
  fireTouch = true;
  fire();
});
for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
  fireBtn.addEventListener(ev, () => {
    fireTouch = false;
  });
function tick(now) {
  let delta = Math.min(80, now - last);
  last = now;
  if (state === "playing") {
    acc += Math.max(0, delta);
    while (acc >= 1000 / 60 && state === "playing") {
      step();
      acc -= 1000 / 60;
    }
    draw();
  }
  confortJeu.animer(tick);
}
renderMenu();
confortJeu.animer(tick);

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "doodle",
    ...objectifsJeux["doodle"],
    mesures: (valeur) => [valeur, G?.bounces, G?.stars, profile.bounces],
    defis: () => [
      G?.bounces >= 5,
      G?.stars >= 1,
      G?.boosts >= 1,
      G?.defeated >= 3,
    ],
    actions: [
      { id: "coins", label: "Pièces", default: 10000, min: 0, max: 1000000 },
      { id: "god", label: "Basculer l’invincibilité" },
      { id: "unlock", label: "Débloquer les skins et mondes" },
    ],
  },
  () => Math.max(profile.best, G?.score || 0),
  {
    coins: (v) => {
      profile.coins = v;
      save();
      renderMenu();
    },
    god: (v) => {
      if (!G || G.saved) throw Error("Lance une partie");
      G.testRun = true;
      G.god = !G.god;
      updateHud();
    },
    unlock: (v) => {
      profile.ownedSkin = skins.map((x) => x.id);
      profile.ownedWorld = worlds.map((x) => x.id);
      save();
      renderMenu();
    },
  },
);
MathV7.option("Sauvegarder le profil", () => {
  save();
  MathV7.notice("Profil sauvegardé");
});
