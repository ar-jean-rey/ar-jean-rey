const $ = (i) => document.getElementById(i),
  g = $("hud").getContext("2d"),
  W = 960,
  H = 540,
  MW = 2600,
  MH = 1800,
  R = (a, b) => a + Math.random() * (b - a);
const T = {
  tanks: [
    ["vanguard", "Vanguard", 0, [0], 22, 12],
    ["twin", "Twinfang", 90, [-0.12, 0.12], 25, 9],
    ["trident", "Trident", 220, [-0.28, 0, 0.28], 29, 8],
    ["sniper", "Longshot", 260, [0], 42, 30],
    ["rotor", "Cyclone", 0, [0, 1.57, 3.14, 4.71], 18, 7],
    ["gatling", "Mitrailleur", 180, [0], 10, 6],
    ["scorpion", "Scorpion", 240, [0, 3.14], 24, 11],
    ["mortar", "Obusier", 350, [0], 55, 55],
    ["falcon", "Faucon", 480, [-0.45, 0, 0.45, 3.14], 30, 9],
    [
      "star",
      "Étoile",
      650,
      [0, 0.785, 1.57, 2.356, 3.14, 3.927, 4.71, 5.498],
      36,
      8,
    ],
  ],
  skins: [
    ["amethyst", "Violet", 0, "#a879ff"],
    ["glacier", "Bleu clair", 70, "#64d8ef"],
    ["inferno", "Rouge", 100, "#ff654f"],
    ["aurora", "Vert clair", 150, "#65e3b2"],
    ["solar", "Jaune", 220, "#ffd35e"],
    ["void", "Gris clair", 300, "#a5a9c5"],
    ["toxic", "Vert jaune", 380, "#b8ee58"],
    ["prism", "Multicolore", 550, "rainbow"],
    ["camo", "Vert foncé", 80, "#5a6b3b"],
    ["desert", "Beige", 90, "#c2a36b"],
    ["steel", "Gris", 130, "#8d96a0"],
    ["navy", "Bleu foncé", 140, "#2f4f6f"],
    ["rust", "Marron", 160, "#8a4b2a"],
    ["hazard", "Jaune foncé", 210, "#f2b705"],
    ["santa", "Rouge foncé", 0, "#d62839"],
    ["gift", "Vert", 100, "#2a9d55"],
    ["elf", "Vert vif", 120, "#3fbf5f"],
    ["reindeer", "Marron clair", 150, "#8b5a2b"],
    ["snowman", "Blanc", 200, "#ffffff"],
    ["obsidian", "Violet foncé", 380, "#3b355e"],
    ["mint", "Vert pâle", 200, "#9fffd5"],
  ],
  maps: [
    ["grid", "Grille", 0, "#15151d", 12],
    ["ruins", "Ruines", 100, "#1d171b", 24],
    ["ice", "Cryo-dôme", 160, "#101b24", 7],
    ["forest", "Forêt enchantée", 200, "#14261b", 14],
    ["lava", "Volcan", 300, "#1c0f0d", 12],
    ["noel", "Village de Noël", 0, "#dbe9f4", 14],
  ],
};
if (terrainJeu)
  T.maps.push([
    "saison",
    terrainJeu.lieu,
    0,
    terrainJeu.sol,
    9 + ordreUnivers.indexOf(saisonJeu),
  ]);
let P = {
  coins: 0,
  best: 0,
  kills: 0,
  runs: 0,
  ownedTanks: ["vanguard"],
  ownedSkins: ["amethyst"],
  ownedMaps: ["grid"],
  tank: "vanguard",
  skin: "amethyst",
  map: "grid",
  progress: {},
};
try {
  Object.assign(P, JSON.parse(stockageJeux.getItem("overdriveProfile")) || {});
} catch (problem) {
  MathV7.storageError(problem, "read");
}
if (saisonJeu !== "christmas") {
  const noel = new Set(["santa", "gift", "elf", "reindeer", "snowman"]);
  T.skins = T.skins.filter(([id]) => !noel.has(id));
  T.maps = T.maps.filter(([id]) => id !== "noel");
  if (noel.has(P.skin)) P.skin = "amethyst";
}
const carteSauvee =
  P.map !== "saison" && T.maps.some(([id]) => id === P.map) ? P.map : "grid";
if (!terrainJeu) P.map = carteSauvee;
if (terrainJeu) {
  if (!P.ownedMaps.includes("saison")) P.ownedMaps.push("saison");
  P.map = "saison";
}
const save = () => {
  try {
    stockageJeux.setItem(
      "overdriveProfile",
      JSON.stringify({ ...P, map: P.map === "saison" ? carteSauvee : P.map }),
    );
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};
const get = (k) => T[k + "s"].find((x) => x[0] == P[k]) || T[k + "s"][0],
  own = (k) => P["owned" + k[0].toUpperCase() + k.slice(1) + "s"];
const missions = () => [
  ["Détruis 25 formes en une partie", P.progress.forms || 0, 25, 60],
  ["Élimine 12 rivaux au total", P.kills, 12, 120],
  ["Bats un boss", P.progress.boss || 0, 1, 150],
  ["Atteins le niveau 7", P.progress.level || 0, 7, 150],
];
if (saisonJeu === "christmas" && !P.ownedMaps.includes("noel")) {
  P.ownedMaps.push("noel");
}
let tab = "skin";
function menu() {
  if (P.kills >= 12 && !P.ownedTanks.includes("rotor"))
    P.ownedTanks.push("rotor");
  $("stats").innerHTML =
    ` <b>${P.coins}</b> pièces – record ${P.best} – ${P.kills} éliminations – ${P.runs} parties`;
  let h =
    [
      ["tank", "Tanks"],
      ["skin", "Skins"],
      ["map", "Cartes"],
      ["def", "Défis"],
    ]
      .map(
        ([k, n]) =>
          `<button data-tab="${k}" class="${tab == k ? "" : "off"}">${n}</button>`,
      )
      .join("") + '<div class="grid">';
  if (tab == "def")
    missions().forEach(([t, v, max, r], i) => {
      const c = P.progress["claimed" + i];
      h += `<button class="card" data-m="${i}" ${c || v < max ? "disabled" : ""}><span>${t}</span>${Math.min(v, max)}/${max}<small>${c ? "Récupéré ✓" : r + " "}</small></button>`;
    });
  else
    for (const [id, n, prix, extra] of T[tab + "s"]) {
      const o = own(tab).includes(id),
        lock = id == "rotor" && !o,
        l = tab == "skin" ? looks[id] : null;
      const pic =
        tab == "map"
          ? `<img alt="" src="${mapShot(id)}">`
          : `<img alt="" src="${tab == "tank" ? snap(id, P.skin) : snap(P.tank, id)}">`;
      h += `<button class="card ${P[tab] == id ? "sel" : ""}" data-id="${id}" ${!o && (lock || P.coins < prix) ? "disabled" : ""}>${pic}${n}<small>${P[tab] == id ? "Équipé" : o ? "Équiper" : lock ? "12 rivaux" : prix + " "}</small></button>`;
    }
  $("shop").innerHTML = h + "</div>";
}
$("shop").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const { tab: t, id, m } = b.dataset;
  if (t) tab = t;
  else if (m) {
    P.coins += missions()[m][3];
    P.progress["claimed" + m] = true;
  } else {
    if (!own(tab).includes(id)) {
      P.coins -= T[tab + "s"].find((x) => x[0] == id)[2];
      own(tab).push(id);
    }
    P[tab] = id;
  }
  save();
  menu();
};
let pmOn = false;
function pauseMenu(v) {
  if (v == pmOn) return;
  pmOn = v;
  $("pm").hidden = !v;
  if (v) {
    keys = {};
    mouse.down = false;
  }
}
let G,
  run = false,
  paused = false,
  auto = false,
  mute = false,
  god = false,
  admin = false,
  keys = {},
  mouse = { x: 700, y: 270, down: false },
  touch,
  ac;
function beep(f, d = 0.08) {
  if (mute) return;
  try {
    ac = ac || new AudioContext();
    const o = ac.createOscillator(),
      v = ac.createGain();
    o.type = "triangle";
    o.frequency.value = f;
    v.gain.setValueAtTime(0.06, ac.currentTime);
    v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
    o.connect(v).connect(confortJeu.audio(ac));
    o.start();
    o.stop(ac.currentTime + d);
  } catch (problem) {
    MathV7.notice("Le son est indisponible sur cet appareil.");
  }
}
function enemy(boss) {
  let x, y;
  do {
    x = R(40, MW - 40);
    y = R(40, MH - 40);
  } while (Math.hypot(x - G.p.x, y - G.p.y) < 550);
  const hp = boss ? 500 + G.lv * 60 : 45 + G.lv * 4;
  G.e.push({
    bot: 1,
    boss,
    x,
    y,
    r: boss ? 38 : 16,
    hp,
    max: hp,
    cd: R(60, 120),
    a: 0,
    col: boss ? "#ff3d6e" : ["#e85f7c", "#e4a64d", "#5cbce5"][0 | R(0, 3)],
  });
}
function shape() {
  const n = Math.random() < 0.6 ? 4 : Math.random() < 0.8 ? 3 : 5,
    hp = { 4: 20, 3: 35, 5: 90 }[n];
  G.e.push({
    n,
    x: R(30, MW - 30),
    y: R(30, MH - 30),
    r: { 4: 13, 3: 15, 5: 22 }[n],
    hp,
    max: hp,
    a: R(0, 6),
    col: { 4: "#e7c34b", 3: "#e16c72", 5: "#a66be8" }[n],
  });
}
function block() {
  const x = R(40, MW - 40),
    y = R(40, MH - 40);
  if (Math.hypot(x - G.p.x, y - G.p.y) > (G.t ? 600 : 150))
    G.e.push({
      wall: 1,
      n: 4,
      x,
      y,
      r: R(18, 30),
      hp: 70,
      max: 70,
      a: 0.785,
      col: "#6b6282",
    });
}
function start() {
  G = {
    p: {
      u: Array(10).fill(0),
      x: MW / 2,
      y: MH / 2,
      r: 17,
      hp: 100,
      max: 100,
      sp: 3,
      dmg: 1,
      rate: 0,
      cd: 0,
      inv: 150,
      a: 0,
    },
    e: [],
    s: [],
    fx: [],
    xp: 0,
    lv: 1,
    pts: 0,
    score: 0,
    coins: 0,
    kills: 0,
    forms: 0,
    combo: 0,
    ct: 0,
    t: 0,
    next: 2700,
    shake: 0,
  };
  for (let i = 0; i < 100; i++) shape();
  for (let i = 0; i < 30; i++) enemy();
  for (let i = 0; i < get("map")[4] * 5; i++) block();
  run = true;
  paused = false;
  confortJeu.etatPartie?.(paused);
  ups();
  $("menu").hidden = true;
  $("game").hidden = false;
}
const text = (x, y, s, c) => G.fx.push({ x, y, vx: 0, vy: -0.8, t: 50, s, c });
function burst(x, y, c, n) {
  for (let i = 0; i < n; i++)
    G.fx.push({ x, y, vx: R(-4, 4), vy: R(-4, 4), t: R(15, 35), c });
}
const UPS = [
  "Blindage",
  "Dégâts",
  "Cadence",
  "Moteur",
  "Régénération",
  "Balles rapides",
  "Gros projectiles",
  "Perforation",
  "Aimant",
  "Vol de vie",
];
function ups() {
  $("ups").innerHTML = G.pts
    ? `<div>${G.pts} point(s) à dépenser</div>` +
      UPS.map(
        (n, i) =>
          `<button data-u="${i}" ${G.p.u[i] >= 8 ? "disabled" : ""}>${(i + 1) % 10}. ${n} ${G.p.u[i]}/8</button>`,
      ).join("")
    : "";
}
function up(i) {
  const p = G && G.p;
  if (!run || !G.pts || !(i >= 0 && i < 10) || p.u[i] >= 8) return;
  G.pts--;
  p.u[i]++;
  if (i == 0) {
    p.max += 25;
    p.hp = Math.min(p.max, p.hp + 50);
  }
  if (i == 1) p.dmg += 0.25;
  if (i == 2) p.rate += 2;
  if (i == 3) p.sp += 0.3;
  ups();
}
function xp(n) {
  G.xp += n;
  while (G.xp >= G.lv * 40) {
    G.xp -= G.lv * 40;
    G.lv++;
    G.pts++;
    text(G.p.x, G.p.y - 30, "Niveau " + G.lv, "#fbbf24");
    beep(880, 0.3);
  }
  ups();
}
function kill(e) {
  G.p.hp = Math.min(G.p.max, G.p.hp + G.p.u[9] * 3);
  G.combo++;
  G.ct = 180;
  const m = Math.min(5, 1 + (0 | (G.combo / 5))),
    pts =
      (e.boss
        ? 1000
        : e.bot
          ? 100
          : e.wall
            ? 15
            : { 4: 10, 3: 20, 5: 50 }[e.n]) * m;
  G.score += pts;
  G.coins += e.boss ? 80 : e.bot ? 8 : e.wall ? 2 : e.n == 5 ? 4 : 1;
  burst(e.x, e.y, e.col, e.boss ? 60 : 14);
  text(e.x, e.y, "+" + pts, "#fff");
  beep(200 + Math.min(G.combo, 20) * 30);
  if (e.bot) {
    G.kills++;
    window.MathV7?.effet?.("explosion");
    G.shake = e.boss ? 20 : 5;
  } else if (!e.wall) G.forms++;
  if (e.boss) {
    P.progress.boss = 1;
    G.next = G.t + 3600;
  }
  if (Math.random() < (e.boss ? 1 : 0.07))
    G.fx.push({
      x: e.x,
      y: e.y,
      heal: 1 + (0 | R(0, 3)),
      t: 500,
      vx: 0,
      vy: 0,
    });
  xp(e.boss ? 100 : e.bot ? 18 : e.n == 5 ? 12 : 5);
}
function shoot(o, a, foe, d) {
  G.s.push({
    o,
    x: o.x + Math.cos(a) * (o.r + 6),
    y: o.y + Math.sin(a) * (o.r + 6),
    vx: Math.cos(a) * (foe ? 4 : 8),
    vy: Math.sin(a) * (foe ? 4 : 8),
    foe,
    d,
    t: 110,
    r: foe ? 6 : 5,
    hit: new Set(),
  });
  if (o === G.p) {
    const b = G.s[G.s.length - 1],
      u = o.u,
      k = 1 + u[5] * 0.12;
    b.vx *= k;
    b.vy *= k;
    b.r += u[6];
    b.pierce = u[7];
  }
}
function hurt(d) {
  const p = G.p;
  if (god || p.inv > 0) return;
  p.hp -= d;
  p.inv = 20;
  G.shake = 9;
  G.combo = 0;
  burst(p.x, p.y, "#ff9aaa", 8);
  beep(90, 0.2);
}
function step() {
  const p = G.p;
  G.t++;
  let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
    dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
  if (touch) {
    dx = (touch.x - touch.sx) / 40;
    dy = (touch.y - touch.sy) / 40;
  }
  const l = Math.max(1, Math.hypot(dx, dy));
  p.x = Math.max(17, Math.min(MW - 17, p.x + (dx / l) * p.sp));
  p.y = Math.max(17, Math.min(MH - 17, p.y + (dy / l) * p.sp));
  p.a = Math.atan2(mouse.y - p.y, mouse.x - p.x);
  if (touch) {
    let n = 1e9;
    for (const e of G.e) {
      const q = Math.hypot(e.x - p.x, e.y - p.y);
      if (!e.wall && q < n) {
        n = q;
        p.a = Math.atan2(e.y - p.y, e.x - p.x);
      }
    }
  }
  const t = get("tank");
  if (--p.cd <= 0 && (mouse.down || keys.fire || auto || touch)) {
    for (const b of t[3])
      shoot(
        p,
        p.a + b + (t[0] == "rotor" ? G.t * 0.05 : 0),
        false,
        t[5] * p.dmg,
      );
    p.cd = Math.max(7, t[4] - p.rate) * (G.rage > 0 ? 0.5 : 1);
    beep(420, 0.03);
  }
  p.inv--;
  G.rage--;
  p.hp = Math.min(p.max, p.hp + 0.015 + p.u[4] * 0.02);
  for (const e of G.e) {
    let q = Math.hypot(p.x - e.x, p.y - e.y),
      a = Math.atan2(p.y - e.y, p.x - e.x);
    const me = q;
    if (e.bot) {
      for (const o of G.e)
        if (o.bot && o !== e && o.hp > 0) {
          const d = Math.hypot(o.x - e.x, o.y - e.y);
          if (d < q) {
            q = d;
            a = Math.atan2(o.y - e.y, o.x - e.x);
          }
        }
      e.a = a;
      const v = (e.boss ? 0.7 : 1.3) * (q > 220 ? 1 : q < 130 ? -0.6 : 0);
      if (!e.dir || Math.random() < 0.012) e.dir = Math.random() < 0.5 ? -1 : 1;
      const side = e.boss ? 0.4 : 1.2;
      e.x = Math.max(
        e.r,
        Math.min(
          MW - e.r,
          e.x + Math.cos(a) * v + Math.cos(a + 1.5708) * e.dir * side,
        ),
      );
      e.y = Math.max(
        e.r,
        Math.min(
          MH - e.r,
          e.y + Math.sin(a) * v + Math.sin(a + 1.5708) * e.dir * side,
        ),
      );
      if (e.x <= e.r || e.x >= MW - e.r || e.y <= e.r || e.y >= MH - e.r)
        e.dir *= -1;
      if (--e.cd <= 0 && q < 480) {
        if (e.boss)
          for (let i = 0; i < 12; i++)
            shoot(e, i * 0.5236 + G.t * 0.01, true, 10);
        else shoot(e, a, true, 8);
        e.cd = e.boss ? 80 : R(70, 120);
      }
    } else if (!e.wall) e.a += 0.006;
    if (!e.wall && me < p.r + e.r - 3) hurt(e.boss ? 20 : 10);
  }
  for (const s of G.s) {
    s.x += s.vx;
    s.y += s.vy;
    s.t--;
    if (s.foe && Math.hypot(s.x - p.x, s.y - p.y) < p.r + s.r) {
      s.t = 0;
      hurt(s.d);
    }
    for (const e of G.e)
      if (
        s.t > 0 &&
        e.hp > 0 &&
        e !== s.o &&
        !s.hit.has(e) &&
        (!s.foe || e.wall || e.bot) &&
        Math.hypot(s.x - e.x, s.y - e.y) < e.r + s.r
      ) {
        s.hit.add(e);
        if (s.pierce > 0 && !e.wall) s.pierce--;
        else s.t = 0;
        if (!s.foe || e.bot) {
          e.hp -= s.d;
          burst(s.x, s.y, e.col, 3);
          if (e.hp <= 0) {
            if (s.foe) burst(e.x, e.y, e.col, 16);
            else kill(e);
          }
        }
      }
  }
  for (const f of G.fx) {
    f.x += f.vx;
    f.y += f.vy;
    f.t--;
    if (f.heal && p.u[8]) {
      const d = Math.hypot(p.x - f.x, p.y - f.y);
      if (d < p.u[8] * 50 && d > 1) {
        f.x += ((p.x - f.x) / d) * 5;
        f.y += ((p.y - f.y) / d) * 5;
      }
    }
    if (f.heal && Math.hypot(f.x - p.x, f.y - p.y) < 28) {
      f.t = 0;
      beep(660, 0.2);
      if (f.heal == 1) {
        p.hp = Math.min(p.max, p.hp + 30);
        text(p.x, p.y, "+30 ♥", "#65e3b2");
      } else if (f.heal == 2) {
        p.inv = 300;
        text(p.x, p.y, "Bouclier !", "#64d8ef");
      } else {
        G.rage = 360;
        text(p.x, p.y, "Frénésie !", "#fbbf24");
      }
    }
  }
  G.s = G.s.filter((s) => s.t > 0);
  G.fx = G.fx.filter((f) => f.t > 0);
  G.e = G.e.filter((e) => e.hp > 0);
  if (--G.ct <= 0) G.combo = 0;
  G.shake *= 0.88;
  if (G.t > G.next) {
    G.next = 1e9;
    enemy(true);
    text(G.p.x, G.p.y - 60, "Le boss arrive !", "#ff3d6e");
    beep(70, 0.8);
  }
  if (G.t % 30 == 0) {
    if (G.e.filter((e) => e.bot).length < 30) enemy();
    for (let i = 0; i < 3; i++)
      if (G.e.filter((e) => !e.bot && !e.wall).length < 100) shape();
    if (G.e.filter((e) => e.wall).length < get("map")[4] * 5) block();
  }
  if (p.hp <= 0) end();
}
function end() {
  run = false;
  P.coins += G.coins;
  P.kills += G.kills;
  P.runs++;
  const rec = G.score > P.best;
  P.best = Math.max(P.best, G.score);
  for (const [k, v] of [
    ["forms", G.forms],
    ["level", G.lv],
  ])
    P.progress[k] = Math.max(P.progress[k] || 0, v);
  save();
  menu();
  $("game").hidden = true;
  $("menu").hidden = false;
  $("stats").innerHTML =
    `<h3>${rec ? "Nouveau record !" : "Tank détruit"} Score ${G.score} – +${G.coins} </h3>` +
    $("stats").innerHTML;
  scrollTo(0, 0);
}
const ren = new THREE.WebGLRenderer({ canvas: $("cv"), antialias: true });
ren.setSize(960, 540, false);
ren.shadowMap.enabled = true;
const sc = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(42, 16 / 9, 1, 3000);
cam.position.set(0, 690, 450);
cam.lookAt(0, 0, 25);
sc.add(new THREE.HemisphereLight(0xcfd8ff, 0x302030, 0.75));
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(-250, 600, 200);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -600,
  right: 600,
  top: 450,
  bottom: -450,
  far: 1500,
});
sc.add(sun);
const geo = {
  box: new THREE.BoxGeometry(1, 1, 1),
  ball: new THREE.SphereGeometry(1, 20, 14),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 24),
  cone: new THREE.ConeGeometry(1, 1, 7),
  gem: new THREE.OctahedronGeometry(1),
  rock: new THREE.DodecahedronGeometry(1),
  ring: new THREE.TorusGeometry(1, 0.12, 8, 32),
  3: new THREE.CylinderGeometry(1, 1, 1, 3),
  4: new THREE.BoxGeometry(1.5, 1, 1.5),
  5: new THREE.CylinderGeometry(1, 1, 1, 5),
};
const mats = {},
  mat = (c, m = 0.25, r = 0.45, glow = 0) =>
    mats[c + m + r + glow] ||
    (mats[c + m + r + glow] = new THREE.MeshStandardMaterial({
      color: c,
      metalness: m,
      roughness: r,
      emissive: c,
      emissiveIntensity: 0,
    }));
function part(parent, k, m, sx, sy, sz, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo[k], m);
  o.scale.set(sx, sy, sz);
  o.position.set(x, y, z);
  o.castShadow = true;
  parent.add(o);
  return o;
}
/* couleur, accent, métal, rugosité, lueur */
const looks = {
  obsidian: ["#22213c", "#c4b5fd", 0.85, 0.22, 0.15],
  mint: ["#9fffd5", "#e9d5ff", 0.45, 0.25, 0.25],
  amethyst: ["#8b5cf6", "#fbbf24", 0.4, 0.3, 0.1],
  glacier: ["#8fe6ff", "#ffffff", 0.6, 0.1, 0.15],
  inferno: ["#3a1512", "#ff5a1f", 0.3, 0.5, 0],
  aurora: ["#1f9e80", "#b388ff", 0.5, 0.25, 0.2],
  solar: ["#ffc533", "#fff3c4", 0.75, 0.25, 0.2],
  void: ["#15151f", "#22e5ff", 0.9, 0.2, 0],
  toxic: ["#2c3320", "#b6ff2e", 0.3, 0.4, 0],
  prism: ["#ffffff", "#ffffff", 0.5, 0.2, 0.3],
  santa: ["#d62839", "#ffffff", 0.2, 0.5, 0.1],
  gift: ["#2a9d55", "#ffd35e", 0.3, 0.4, 0.1],
  elf: ["#3fbf5f", "#d62839", 0.2, 0.5, 0.1],
  reindeer: ["#8b5a2b", "#e0b080", 0.1, 0.7, 0],
  snowman: ["#f4f8ff", "#9fd4ff", 0.1, 0.6, 0.1],
};
Object.assign(looks, {
  camo: ["#5a6b3b", "#2f3522", 0.2, 0.8, 0, "camo"],
  desert: ["#c2a36b", "#7a623c", 0.2, 0.8, 0, "camo"],
  steel: ["#9aa3ad", "#4a515a", 0.85, 0.35, 0],
  navy: ["#2f4f6f", "#c9d3dd", 0.5, 0.45, 0],
  rust: ["#8a4b2a", "#4a2a1c", 0.6, 0.75, 0, "camo"],
  hazard: ["#f2b705", "#1d1d1f", 0.3, 0.55, 0, "stripes"],
});
const icons = {
  santa: "🎅",
  gift: "🎁",
  elf: "🧝",
  reindeer: "🦌",
  snowman: "⛄",
};
function hat(o, id, r) {
  const w = mat("#ffffff"),
    red = mat("#d62839"),
    gold = mat("#ffd35e", 0.6, 0.3, 0.3);
  if (id == "santa" || id == "elf") {
    const c = id == "santa" ? red : mat("#1f7a45");
    part(
      o,
      "ring",
      id == "santa" ? w : red,
      r * 0.55,
      r * 0.55,
      r * 1.4,
      0,
      r * 1.45,
    ).rotation.x = 1.5708;
    part(o, "cone", c, r * 0.55, r * 1.2, r * 0.55, 0, r * 2.05);
    part(
      o,
      "ball",
      id == "santa" ? w : gold,
      r * 0.2,
      r * 0.2,
      r * 0.2,
      0,
      r * 2.7,
    );
  }
  if (id == "reindeer") {
    for (const z of [-1, 1]) {
      part(
        o,
        "cyl",
        mat("#e0b080"),
        r * 0.09,
        r,
        r * 0.09,
        0,
        r * 1.9,
        z * r * 0.5,
      ).rotation.x = z * 0.45;
      part(
        o,
        "cyl",
        mat("#e0b080"),
        r * 0.07,
        r * 0.5,
        r * 0.07,
        r * 0.15,
        r * 2.1,
        z * r * 0.62,
      ).rotation.z = -0.8;
    }
    part(
      o,
      "ball",
      mat("#ff2a2a", 0.2, 0.3, 0.9),
      r * 0.22,
      r * 0.22,
      r * 0.22,
      r * 0.68,
      r * 1.05,
    );
  }
  if (id == "snowman") {
    part(o, "ball", w, r * 0.45, r * 0.45, r * 0.45, 0, r * 1.6);
    part(o, "cyl", mat("#1b1b22"), r * 0.5, r * 0.08, r * 0.5, 0, r * 1.95);
    part(o, "cyl", mat("#1b1b22"), r * 0.3, r * 0.5, r * 0.3, 0, r * 2.2);
    part(
      o,
      "cone",
      mat("#ff8c1a"),
      r * 0.11,
      r * 0.5,
      r * 0.11,
      r * 0.62,
      r * 1.6,
    ).rotation.z = -1.5708;
  }
  if (id == "gift") {
    part(o, "box", gold, r * 1.4, r * 0.12, r * 0.25, 0, r * 1.5);
    part(o, "box", gold, r * 0.25, r * 0.14, r * 1.4, 0, r * 1.5);
    for (const z of [-1, 1])
      part(
        o,
        "ring",
        gold,
        r * 0.28,
        r * 0.28,
        r * 0.6,
        0,
        r * 1.75,
        z * r * 0.25,
      );
  }
}
const patterns = {};
function paint(k) {
  const [c, ac, me, ro, , type] = looks[k] || [];
  return (
    patterns[k] ||
    (patterns[k] = (() => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const x = cv.getContext("2d");
      x.fillStyle = c;
      x.fillRect(0, 0, 128, 128);
      x.fillStyle = ac;
      if (type == "stripes")
        for (let i = -128; i < 128; i += 32) {
          x.beginPath();
          x.moveTo(i, 0);
          x.lineTo(i + 14, 0);
          x.lineTo(i + 142, 128);
          x.lineTo(i + 128, 128);
          x.fill();
        }
      else
        for (let i = 0; i < 26; i++) {
          x.globalAlpha = R(0.4, 0.9);
          x.beginPath();
          x.ellipse(R(0, 128), R(0, 128), R(6, 20), R(4, 12), R(0, 3), 0, 7);
          x.fill();
        }
      return new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(cv),
        metalness: me,
        roughness: ro,
      });
    })())
  );
}
const SHAPE = {
  sniper: [1.45, 0.8],
  mortar: [0.8, 2],
  gatling: [1.15, 0.65],
  star: [0.85, 0.8],
};
function makeTank(look, barrels, r, type, key) {
  const [c, ac, me, ro, gl] = look,
    o = new THREE.Group(),
    body = key && looks[key][5] ? paint(key) : mat(c, me, ro, gl),
    acc = mat(ac, 0.4, 0.5),
    dark = mat("#25262b", 0.5, 0.7),
    metal = mat("#777d85", 0.8, 0.35),
    [len, wid] = SHAPE[type] || [1, 1];
  for (const z of [-1, 1]) {
    part(o, "box", dark, r * 2.2, r * 0.5, r * 0.48, 0, r * 0.3, z * r * 0.86);
    for (let i = -2; i <= 2; i++) {
      const w = part(
        o,
        "cyl",
        metal,
        r * 0.2,
        r * 0.52,
        r * 0.2,
        i * r * 0.45,
        r * 0.26,
        z * r * 0.86,
      );
      w.rotation.x = 1.5708;
    }
    part(o, "box", body, r * 2.3, r * 0.1, r * 0.55, 0, r * 0.6, z * r * 0.86);
  }
  part(o, "box", body, r * 1.9, r * 0.45, r * 1.25, 0, r * 0.62);
  part(o, "box", acc, r * 0.4, r * 0.06, r * 1, -r * 0.65, r * 0.87);
  part(o, "cyl", body, r * 0.68, r * 0.45, r * 0.68, -r * 0.05, r * 1.08);
  part(
    o,
    "cyl",
    dark,
    r * 0.26,
    r * 0.1,
    r * 0.26,
    -r * 0.25,
    r * 1.34,
    r * 0.2,
  );
  part(
    o,
    "cyl",
    metal,
    r * 0.025,
    r * 1.1,
    r * 0.025,
    -r * 0.6,
    r * 1.6,
    -r * 0.4,
  );
  for (const b of barrels) {
    const h = new THREE.Group();
    h.rotation.y = -b;
    o.add(h);
    const tube = part(
      h,
      "cyl",
      metal,
      r * 0.13 * wid,
      r * 1.4 * len,
      r * 0.13 * wid,
      r * (0.5 + 0.7 * len),
      r * 1.05,
    );
    tube.rotation.z = 1.5708;
    part(
      h,
      "box",
      dark,
      r * 0.25,
      r * 0.32 * wid,
      r * 0.32 * wid,
      r * (0.5 + 1.4 * len),
      r * 1.05,
    );
  }
  return o;
}
const pr = new THREE.WebGLRenderer({ alpha: true, antialias: true });
pr.setSize(240, 160);
const ps = new THREE.Scene(),
  pc = new THREE.PerspectiveCamera(32, 1.5, 1, 600),
  pl = new THREE.DirectionalLight(0xffffff, 0.9),
  shots = {};
pc.position.set(95, 95, 120);
pc.lookAt(0, 18, 0);
pl.position.set(60, 120, 90);
ps.add(pl, new THREE.HemisphereLight(0xffffff, 0x40404a, 0.9));
function mapShot(id) {
  return (
    shots["map" + id] ||
    (shots["map" + id] = (() => {
      const g0 = ground,
        m0 = curMap,
        bg = sc.background;
      ground = null;
      buildMap(id);
      const scene = ground;
      sc.remove(scene);
      ps.add(scene);
      ps.background = sc.background;
      const extra = new THREE.Group();
      ps.add(extra);
      for (const [x, y, r] of [
        [90, 150, 26],
        [330, 90, 22],
        [420, 260, 28],
        [180, 330, 20],
      ]) {
        const w = make({ wall: 1, r });
        w.position.set(x - 480, 0, y - 270);
        extra.add(w);
      }
      const tk = makeTank(looks[P.skin], [0], 24, "vanguard", P.skin);
      tk.position.set(-240, 0, -60);
      tk.rotation.y = -0.5;
      extra.add(tk);
      const cam2 = new THREE.PerspectiveCamera(42, 1.5, 1, 5000);
      cam2.position.set(-260, 520, 440);
      cam2.lookAt(-260, 0, -90);
      pr.setSize(360, 240);
      pr.render(ps, cam2);
      const url = pr.domElement.toDataURL();
      pr.setSize(240, 160);
      ps.remove(scene, extra);
      ps.background = null;
      ground = g0;
      curMap = m0;
      sc.background = bg;
      return url;
    })())
  );
}
function snap(t, k) {
  return (
    shots[t + k] ||
    (shots[t + k] = (() => {
      const tk = T.tanks.find((x) => x[0] == t),
        o = makeTank(looks[k], tk[3], 19, t, k);
      hat(o, k, 19);
      o.rotation.y = -0.35;
      ps.add(o);
      pr.render(ps, pc);
      const url = pr.domElement.toDataURL();
      ps.remove(o);
      return url;
    })())
  );
}
let ground,
  curMap,
  meshes = new Map();
function buildMap(id) {
  if (ground) sc.remove(ground);
  curMap = id;
  ground = new THREE.Group();
  sc.add(ground);
  const [base, line, edge, back] = {
    saison: [
      terrainJeu?.sol,
      terrainJeu?.arbre,
      SEASONS[saisonJeu].accent,
      SEASONS[saisonJeu].bg,
    ],
    noel: ["#e8f1f8", "#ffffff", "#d62839", "#101a38"],
    grid: ["#17172a", "#5b4bb5", "#8b5cf6", "#0c0b16"],
    ruins: ["#4a3f38", "#6b5b4d", "#c9a27a", "#1d1714"],
    ice: ["#b7d8ea", "#e8f7ff", "#64d8ef", "#0d1c2b"],
    forest: ["#2f6b3a", "#3f8a48", "#7a5232", "#0f2116"],
    lava: ["#241716", "#ff5a1f", "#ff7a2f", "#150807"],
  }[id];
  sc.background = new THREE.Color(back);
  const c = document.createElement("canvas");
  c.width = MW / 2;
  c.height = MH / 2;
  const x = c.getContext("2d");
  x.fillStyle = base;
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = x.fillStyle = line;
  if (id === "saison") paysageJeu(x, c.width, c.height, 0.7);
  else if (id == "grid")
    for (let i = 0; i < c.width; i += 32) {
      x.fillRect(i, 0, 2, c.height);
      x.fillRect(0, i, c.width, 2);
    }
  else if (id == "lava") {
    x.lineWidth = 3;
    for (let i = 0; i < 120; i++) {
      let a = R(0, c.width),
        b = R(0, c.height);
      x.beginPath();
      x.moveTo(a, b);
      for (let j = 0; j < 5; j++)
        x.lineTo((a += R(-40, 40)), (b += R(-40, 40)));
      x.stroke();
    }
  } else
    for (let i = 0; i < 3000; i++) {
      x.globalAlpha = R(0.15, 0.6);
      x.beginPath();
      x.arc(R(0, c.width), R(0, c.height), R(2, id == "ruins" ? 16 : 8), 0, 7);
      x.fill();
    }
  const f = new THREE.Mesh(
    new THREE.PlaneGeometry(MW, MH),
    new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(c),
      roughness: id == "ice" ? 0.25 : 0.9,
    }),
  );
  f.rotation.x = -1.5708;
  f.receiveShadow = true;
  ground.position.set(MW / 2 - 480, 0, MH / 2 - 270);
  ground.add(f);
  const em = mat(edge, 0.3, 0.4, 0.4);
  for (const z of [-1, 1])
    part(ground, "box", em, MW + 16, 18, 10, 0, 9, z * (MH / 2 + 6));
  for (const X of [-1, 1])
    part(ground, "box", em, 10, 18, MH + 22, X * (MW / 2 + 6), 9, 0);
  for (let i = 0; i < 260; i++) {
    const side = i % 4,
      X =
        side < 2
          ? (side ? 1 : -1) * R(MW / 2 + 30, MW / 2 + 260)
          : R(-MW / 2, MW / 2),
      Z =
        side < 2
          ? R(-MH / 2, MH / 2)
          : (side == 2 ? -1 : 1) * R(MH / 2 + 30, MH / 2 + 260),
      h = R(20, 55);
    if (id == "noel") {
      deco(i, X, Z, h);
    } else if (id == "forest") {
      part(ground, "cyl", mat("#6b4426"), 4, h, 4, X, h / 2, Z);
      part(
        ground,
        "cone",
        mat(i % 2 ? "#2e8b4a" : "#4fae5a"),
        h * 0.5,
        h,
        h * 0.5,
        X,
        h * 1.3,
        Z,
      );
    } else if (id == "ice")
      part(
        ground,
        "gem",
        mat("#a8ecff", 0.4, 0.1, 0.35),
        h * 0.3,
        h,
        h * 0.3,
        X,
        h * 0.6,
        Z,
      );
    else if (id == "grid")
      part(
        ground,
        "box",
        mat(i % 2 ? "#3b2a78" : "#1f6f8b", 0.5, 0.3, 0.5),
        18,
        h * 1.6,
        18,
        X,
        h * 0.8,
        Z,
      );
    else if (id == "lava") {
      part(
        ground,
        "cone",
        mat("#2b1a18"),
        h * 0.7,
        h * 1.4,
        h * 0.7,
        X,
        h * 0.7,
        Z,
      );
      if (i % 3 == 0)
        part(ground, "ball", mat("#ff6a1f", 0, 1, 1), 7, 7, 7, X, h * 1.4, Z);
    } else {
      part(ground, "cyl", mat("#b9a58c"), 11, h * 1.5, 11, X, h * 0.75, Z);
      part(ground, "rock", mat("#8d7b68"), 14, 10, 14, X + 22, 7, Z + 12);
    }
  }
}
function deco(i, X, Z, h) {
  if (i % 6 == 0) {
    part(ground, "ball", mat("#ffffff"), 18, 18, 18, X, 16, Z);
    part(ground, "ball", mat("#ffffff"), 12, 12, 12, X, 40, Z);
    part(ground, "cone", mat("#ff8c1a"), 3, 14, 3, X, 40, Z + 16).rotation.x =
      1.57;
    part(ground, "cyl", mat("#1b1b22"), 9, 14, 9, X, 56, Z);
  } else if (i % 6 == 1) {
    const c = ["#d62839", "#2a9d55", "#3567d6"][i % 3];
    part(ground, "box", mat(c), 26, 22, 26, X, 11, Z);
    part(ground, "box", mat("#ffd35e"), 28, 23, 6, X, 11, Z);
    part(ground, "box", mat("#ffd35e"), 6, 23, 28, X, 11, Z);
  } else {
    part(ground, "cyl", mat("#6b4426"), 5, 16, 5, X, 8, Z);
    for (let k = 0; k < 3; k++)
      part(
        ground,
        "cone",
        mat("#1f7a45"),
        h * (0.75 - k * 0.17),
        h * 0.7,
        h * (0.75 - k * 0.17),
        X,
        20 + h * (0.3 + k * 0.38),
        Z,
      );
    part(
      ground,
      "gem",
      mat("#ffd35e", 0.5, 0.3, 0.9),
      7,
      9,
      7,
      X,
      28 + h * 1.45,
      Z,
    );
    for (let k = 0; k < 4; k++)
      part(
        ground,
        "ball",
        mat(["#ff3b4e", "#ffd35e", "#4cc9ff", "#ff7bd5"][k], 0.3, 0.3, 0.8),
        4,
        4,
        4,
        X + Math.sin(k * 1.57) * h * 0.45,
        26 + h * 0.35 + k * 5,
        Z + Math.cos(k * 1.57) * h * 0.45,
      );
  }
}
const sg = new THREE.BufferGeometry(),
  pts = [];
for (let i = 0; i < 900; i++) pts.push(R(-600, 600), R(0, 500), R(-500, 400));
sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
const snow = new THREE.Points(
  sg,
  new THREE.PointsMaterial({ color: 0xffffff, size: 4 }),
);
sc.add(snow);
function make(e) {
  if (e.bot) {
    const o = makeTank(
      [e.col, e.boss ? "#ffd35e" : "#d5d8de", 0.45, 0.55, 0],
      e.boss ? [0, 2.09, 4.19] : [0],
      e.r,
    );
    return o;
  }
  const o = new THREE.Group();
  if (e.wall && curMap == "noel") {
    part(
      o,
      "box",
      mat(["#d62839", "#2a9d55", "#3567d6"][(e.r | 0) % 3]),
      e.r * 1.6,
      e.r * 1.4,
      e.r * 1.6,
      0,
      e.r * 0.7,
    );
    part(
      o,
      "box",
      mat("#ffd35e"),
      e.r * 1.7,
      e.r * 1.45,
      e.r * 0.35,
      0,
      e.r * 0.7,
    );
  } else if (e.wall) {
    const c =
      { ice: "#9fdcf5", forest: "#7d8a70", lava: "#3a2422", ruins: "#a08a74" }[
        curMap
      ] || "#57508a";
    part(o, "rock", mat(c, 0.2, 0.7), e.r, e.r * 1.1, e.r, 0, e.r * 0.7);
  } else part(o, e.n, mat(e.col, 0.35, 0.25, 0.3), e.r, e.r, e.r, 0, e.r * 0.8);
  return o;
}
const V = new THREE.Vector3(),
  proj = (x, y, h = 20) => {
    V.set(x - 480, h, y - 270).project(cam);
    return [(V.x + 1) * 480, (1 - V.y) * 270];
  };
function draw() {
  const p = G.p,
    look = P.skin;
  if (curMap != P.map) buildMap(P.map);
  const seen = new Set();
  const show = (key, build) => {
    let m = meshes.get(key);
    if (!m) {
      m = build();
      meshes.set(key, m);
      sc.add(m);
    }
    seen.add(key);
    return m;
  };
  const t = get("tank"),
    spin = t[0] == "rotor" ? G.t * 0.05 : 0;
  let old = meshes.get(p);
  if (old && old.userData.k != look + t[0]) {
    sc.remove(old);
    meshes.delete(p);
  }
  const me = show(p, () => {
    const o = makeTank(looks[look], t[3], 19, t[0], look);
    hat(o, look, 19);
    o.userData.k = look + t[0];
    return o;
  });
  me.position.set(p.x - 480, 0, p.y - 270);
  me.rotation.y = -(p.a + spin);
  me.visible = !(p.inv > 0 && p.inv < 150 && G.t % 10 < 5);
  if (look == "prism")
    me.traverse((o) => {
      if (o.material === mat("#ffffff", 0.5, 0.2, 0.3)) {
        o.material.color.setHSL((G.t % 300) / 300, 0.9, 0.6);
        o.material.emissive.copy(o.material.color);
      }
    });
  for (const e of G.e) {
    const m = show(e, () => make(e));
    m.position.set(e.x - 480, 0, e.y - 270);
    if (!e.wall) m.rotation.y = -e.a;
  }
  for (const q of G.s)
    show(q, () => {
      const o = new THREE.Group();
      part(
        o,
        "ball",
        mat(q.foe ? "#ff5c7a" : "#d9c9ff", 0, 0.4, 1),
        q.r,
        q.r,
        q.r,
      );
      return o;
    }).position.set(q.x - 480, 18, q.y - 270);
  for (const f of G.fx)
    if (f.heal) {
      const m = show(f, () => {
        const o = new THREE.Group();
        part(
          o,
          "gem",
          mat(["#65e3b2", "#64d8ef", "#fbbf24"][f.heal - 1], 0.3, 0.2, 0.8),
          10,
          15,
          10,
        );
        return o;
      });
      m.position.set(f.x - 480, 22 + Math.sin(G.t * 0.1) * 5, f.y - 270);
      m.rotation.y = G.t * 0.05;
    }
  for (const [k, m] of meshes)
    if (!seen.has(k)) {
      sc.remove(m);
      meshes.delete(k);
    }
  const k = G.shake;
  const cx = p.x - 480,
    cz = p.y - 270;
  cam.position.set(cx + R(-k, k), 690, cz + 450 + R(-k, k));
  sun.position.set(cx - 250, 600, cz + 200);
  sun.target.position.set(cx, 0, cz);
  sun.target.updateMatrixWorld();
  snow.visible = curMap == "noel";
  snow.position.set(cx, -(G.t % 250), cz);
  ren.render(sc, cam);
  ray.setFromCamera(nd, cam);
  if (ray.ray.intersectPlane(floor, hit)) {
    mouse.x = hit.x + 480;
    mouse.y = hit.z + 270;
  }
  g.clearRect(0, 0, W, H);
  g.textAlign = "center";
  g.font = "bold 16px system-ui";
  for (const e of G.e)
    if (e.hp < e.max) {
      const [x, y] = proj(e.x, e.y, e.r * 2 + 10);
      g.fillStyle = "#000a";
      g.fillRect(x - 18, y, 36, 5);
      g.fillStyle = "#f17b8e";
      g.fillRect(x - 18, y, 36 * Math.max(0, e.hp / e.max), 5);
    }
  for (const f of G.fx)
    if (!f.heal) {
      const [x, y] = proj(f.x, f.y);
      g.fillStyle = f.c;
      if (f.s) g.fillText(f.s, x, y);
      else g.fillRect(x, y, 4, 4);
    }
  const box = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(x, y, Math.max(0, w), h, Math.min(h / 2, 12));
      g.fill();
    },
    label = (t, x, y, c = "#fff", al = "center") => {
      g.fillStyle = c;
      g.textAlign = al;
      g.fillText(t, x, y);
    };
  box(12, 12, 250, 58, "#14131bcc");
  box(22, 20, 230, 18, "#333");
  box(
    22,
    20,
    (230 * p.hp) / p.max,
    18,
    p.hp / p.max > 0.35 ? "#3ecf8e" : "#ff4d6d",
  );
  label("♥ " + Math.ceil(p.hp) + " / " + p.max, 137, 34);
  box(22, 46, 230, 16, "#333");
  box(22, 46, (230 * G.xp) / (G.lv * 40), 16, "#8b5cf6");
  label("Niveau " + G.lv, 137, 59);
  box(W - 222, 12, 210, 58, "#14131bcc");
  label("Score " + G.score, W - 24, 34, "#fff", "right");
  label(
    ` ${G.coins}   Éliminations ${G.kills}`,
    W - 24,
    59,
    "#ffd56a",
    "right",
  );
  let by = 80;
  if (G.rage > 0) {
    box(12, by, 150, 24, "#fbbf24");
    label("Frénésie " + Math.ceil(G.rage / 60) + " s", 87, by + 17, "#222");
    by += 30;
  }
  if (p.inv > 30) {
    box(12, by, 150, 24, "#64d8ef");
    label("Bouclier " + Math.ceil(p.inv / 60) + " s", 87, by + 17, "#222");
  }
  const mx = W - 170,
    my = H - 126;
  g.fillStyle = "#000a";
  g.fillRect(mx, my, 156, 108);
  for (const e of G.e)
    if (e.bot) {
      g.fillStyle = e.boss ? "#ffd35e" : "#ff5c7a";
      g.fillRect(
        mx + e.x * 0.06 - 2,
        my + e.y * 0.06 - 2,
        e.boss ? 8 : 4,
        e.boss ? 8 : 4,
      );
    }
  g.fillStyle = "#fff";
  g.fillRect(mx + p.x * 0.06 - 3, my + p.y * 0.06 - 3, 7, 7);
  if (G.combo > 2) {
    box(W / 2 - 90, 12, 180, 30, "#14131bcc");
    label(
      `Combo ${G.combo} – x${Math.min(5, 1 + (0 | (G.combo / 5)))}`,
      W / 2,
      33,
      "#fbbf24",
    );
  }
}
const nd = { x: 0.4, y: 0 },
  ray = new THREE.Raycaster(),
  floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), -18),
  hit = new THREE.Vector3();
let last = 0,
  acc = 0;
confortJeu.animer(function loop(now) {
  acc += Math.min(100, now - last);
  last = now;
  for (; acc >= 16.6; acc -= 16.6) if (run && !paused) step();
  pauseMenu(run && paused && $("adm").hidden);
  if (run) draw();
  confortJeu.animer(loop);
});
const map = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "fire",
};
function toggleAuto() {
  auto = !auto;
  $("auto").className = auto ? "" : "off";
}
function panel() {
  return;
  /* Ancien panneau admin désactivé */ keys = {};
  paused = run || paused;
  confortJeu.etatPartie?.(paused);
  const a = $("adm");
  a.hidden = false;
  a.innerHTML = admin
    ? '<button data-a="god">Invincible : ' +
      (god ? "oui" : "non") +
      '</button><button data-a="coins">+1000 </button><button data-a="lv">+1 niveau</button><button data-a="boss">Boss</button><button data-a="x">Fermer</button>'
    : '<input id="code" type="password" placeholder="Code"><button data-a="ok">Entrer</button><button data-a="x">Fermer</button>';
}
$("adm").onclick = (e) => {
  return;
  /* Ancien panneau désactivé. */ const a = e.target.dataset.a;
  if (!a) return;
  if (a == "ok") {
    admin = $("code").value == "1234";
    panel();
  }
  if (a == "god") {
    god = !god;
    panel();
  }
  if (a == "coins") {
    P.coins += 1000;
    save();
    menu();
  }
  if (a == "lv" && run) xp(G.lv * 40 - G.xp);
  if (a == "boss" && run) G.next = 0;
  if (a == "x") {
    $("adm").hidden = true;
    paused = false;
    confortJeu.etatPartie?.(paused);
  }
};
addEventListener("keydown", (e) => {
  if (e.target.tagName == "INPUT") return;
  if (map[e.code]) {
    keys[map[e.code]] = true;
    if (run) e.preventDefault();
  }
  if (e.code == "KeyI") (panel(), e.preventDefault());
  if (e.code == "KeyP" || e.code == "Escape") {
    paused = !paused;
    confortJeu.etatPartie?.(paused);
  }
  if (e.code == "KeyE") toggleAuto();
  if (e.code.startsWith("Digit")) up((+e.code[5] + 9) % 10);
});
addEventListener("keyup", (e) => {
  if (map[e.code]) keys[map[e.code]] = false;
});
addEventListener("blur", () => {
  keys = {};
  mouse.down = false;
  if (run) {
    paused = true;
    confortJeu.etatPartie?.(paused);
  }
});
function aim(e) {
  const r = $("cv").getBoundingClientRect();
  if (e.pointerType == "touch") {
    if (touch) {
      touch.x = e.clientX;
      touch.y = e.clientY;
    }
  } else {
    nd.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    nd.y = 1 - ((e.clientY - r.top) / r.height) * 2;
  }
}
$("cv").onpointerdown = (e) => {
  if (e.pointerType == "touch")
    touch = { sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY };
  else {
    aim(e);
    mouse.down = true;
  }
};
addEventListener("pointermove", aim);
for (const n of ["pointerup", "pointercancel"])
  addEventListener(n, () => {
    mouse.down = false;
    touch = null;
  });
$("ups").onclick = (e) => {
  if (e.target.dataset.u) up(+e.target.dataset.u);
};
$("play").onclick = (e) => {
  e.target.blur();
  start();
};
$("pause").onclick = (e) => {
  e.target.blur();
  paused = !paused;
  confortJeu.etatPartie?.(paused);
};
$("auto").onclick = (e) => {
  e.target.blur();
  toggleAuto();
};
$("snd").onclick = (e) => {
  mute = !mute;
  e.target.textContent = "Son : " + (mute ? "non" : "oui");
  e.target.blur();
};
$("quit").onclick = () => end();
menu();

/* math. V7.1 — liaison au portail et progression */
MathV7.option("Terrain d’essai", () => {
  stockageJeux.isoler();
  start();
  xp(2400);
  MathV7.notice(
    "Points d’essai disponibles. Relance le jeu pour retrouver ton profil.",
  );
});
MathV7.register(
  {
    id: "diepio",
    ...objectifsJeux["diepio"],
    mesures: (valeur) => [valeur, G?.lv, P.kills, P.coins],
    defis: () => [G?.lv >= 2, G?.kills >= 1, G?.lv >= 5, G?.kills >= 5],
    actions: [
      {
        id: "coins",
        label: "Pièces du profil",
        default: 10000,
        min: 0,
        max: 1000000,
      },
      { id: "level", label: "Niveau en partie", default: 20, min: 1, max: 100 },
      { id: "god", label: "Basculer l’invincibilité" },
      { id: "unlock", label: "Débloquer tous les tanks, skins et cartes" },
    ],
  },
  () => Math.max(P.best || 0, G?.score || 0),
  {
    coins: (v) => {
      P.coins = v;
      save();
      if (!run) menu();
    },
    level: (v) => {
      if (!run) throw Error("Lance une partie");
      if (v < G.lv) throw Error("Choisis un niveau supérieur");
      while (G.lv < v) xp(G.lv * 40 - G.xp);
    },
    god: (v) => {
      god = !god;
    },
    unlock: (v) => {
      for (const k of ["tank", "skin", "map"]) {
        const a = own(k);
        for (const [id] of T[k + "s"]) if (!a.includes(id)) a.push(id);
      }
      save();
      if (!run) menu();
    },
  },
);
MathV7.option("Sauvegarder le profil", () => {
  save();
  MathV7.notice("Profil sauvegardé");
});
