const $ = (id) => document.getElementById(id),
  T = THREE,
  rnd = (a, b) => a + Math.random() * (b - a),
  W = 16,
  H = 10;

/* cartes : points du chemin en cases */
const MAPS = [
  {
    n: "Prairie",
    g: [0x22c55e, 0x16a34a],
    p: 0xd6b37a,
    path: [
      [0, 2],
      [4, 2],
      [4, 7],
      [9, 7],
      [9, 2],
      [13, 2],
      [13, 7],
      [15, 7],
    ],
  },
  {
    n: "Désert",
    g: [0xeab308, 0xca8a04],
    p: 0xa16207,
    path: [
      [0, 5],
      [2, 5],
      [2, 1],
      [7, 1],
      [7, 8],
      [11, 8],
      [11, 4],
      [15, 4],
    ],
  },
  {
    n: "Neige",
    g: [0xcbd5e1, 0x94a3b8],
    p: 0x475569,
    path: [
      [0, 8],
      [12, 8],
      [12, 5],
      [3, 5],
      [3, 1],
      [15, 1],
    ],
  },
  {
    n: "Volcan",
    g: [0x3f2326, 0x2c1619],
    p: 0x9a5b3c,
    path: [
      [0, 1],
      [13, 1],
      [13, 4],
      [2, 4],
      [2, 7],
      [15, 7],
    ],
  },
  {
    n: "Forêt enchantée",
    g: [0x3b2f7a, 0x2e2363],
    p: 0xa855f7,
    path: [
      [0, 4],
      [3, 4],
      [3, 8],
      [6, 8],
      [6, 1],
      [10, 1],
      [10, 8],
      [13, 8],
      [13, 4],
      [15, 4],
    ],
  },
  {
    n: "Les deux portes",
    g: [0x4d7c0f, 0x3f6212],
    p: 0xc2a278,
    paths: [
      [
        [0, 1],
        [6, 1],
        [6, 4],
        [15, 4],
      ],
      [
        [0, 8],
        [9, 8],
        [9, 4],
        [15, 4],
      ],
    ],
  },
  {
    n: "Grand croisement",
    g: [0x9a3412, 0x7c2d12],
    p: 0x6b4a3a,
    paths: [
      [
        [0, 2],
        [11, 2],
        [11, 7],
        [14, 7],
        [14, 4],
        [15, 4],
      ],
      [
        [0, 7],
        [4, 7],
        [4, 4],
        [8, 4],
        [8, 8],
        [12, 8],
        [12, 4],
        [15, 4],
      ],
    ],
  },
  {
    n: "Le trident",
    g: [0x1e1b4b, 0x312e81],
    p: 0x8b5cf6,
    paths: [
      [
        [0, 0],
        [5, 0],
        [5, 4],
        [15, 4],
      ],
      [
        [0, 5],
        [2, 5],
        [2, 3],
        [8, 3],
        [8, 4],
        [15, 4],
      ],
      [
        [0, 9],
        [11, 9],
        [11, 4],
        [15, 4],
      ],
    ],
  },
];

/* tours : nom, prix, portée, cadence, dégâts, couleur, effets */
const parcoursSaison = {
  nicolas: [2, 6, 4, 8],
  carnival: [6, 1, 8, 3],
  belgium: [3, 8, 2, 6],
  april: [8, 4, 1, 7],
  christmas: [1, 8, 3, 6],
  halloween: [7, 2, 8, 1],
  newyear: [4, 1, 7, 4],
  valentine: [2, 7, 2, 5],
  easter: [5, 8, 1, 4],
};
const premiereCarteSaison = MAPS.length;
for (const id of ordreUnivers) {
  const [a, b, c, d] = parcoursSaison[id];
  const theme = universJeux[id];
  MAPS.push({
    n: theme.lieu,
    g: [theme.sol, new T.Color(theme.sol).multiplyScalar(0.82).getHex()],
    p: SEASONS[id].bg,
    path: [
      [0, a],
      [3, a],
      [3, b],
      [7, b],
      [7, c],
      [12, c],
      [12, d],
      [15, d],
    ],
  });
}
const TOWERS = [
  ["Archer", 60, 3, 0.5, 14, 0x92400e, {}],
  ["Canon", 110, 2.8, 1.2, 32, 0x374151, { splash: 1.2 }],
  ["Glace", 90, 2.6, 0.8, 7, 0x38bdf8, { slow: 2 }],
  ["Tesla", 160, 2.6, 0.9, 22, 0x8b5cf6, { chain: 4 }],
  ["Flammes", 140, 2, 0.12, 4, 0xdc2626, { area: 1, burn: 1 }],
  ["Sniper", 180, 6, 1.8, 110, 0x14532d, { pierceArmor: 1 }],
  ["Mortier", 220, 5, 2.6, 90, 0x78716c, { splash: 2.2 }],
  ["Mine d’or", 130, 0, 6, 25, 0xfacc15, { bank: 1 }],
  ["Poison", 170, 2.8, 1, 9, 0x65a30d, { poison: 1 }],
  ["Laser", 260, 3.4, 0.1, 6, 0xec4899, { beam: 1 }],
  ["Baliste", 210, 4.5, 1.3, 55, 0xa16207, { line: 1 }],
  ["Tambour", 150, 2.2, 1, 0, 0xf97316, { buff: 1 }],
];

/* monstres : vie, vitesse, or, couleur, taille, effets */
const MOBS = {
  soldat: [55, 1.4, 7, 0x84cc16, 0.32, {}],
  rapide: [35, 2.6, 7, 0xf97316, 0.26, {}],
  blinde: [190, 0.9, 16, 0x64748b, 0.44, { armor: 0.5 }],
  volant: [60, 1.8, 11, 0xc084fc, 0.3, { fly: 1 }],
  soigneur: [110, 1.2, 15, 0xf472b6, 0.34, { heal: 1 }],
  gelee: [120, 1.1, 9, 0x22d3ee, 0.45, { split: 1 }],
  petit: [30, 1.9, 2, 0x22d3ee, 0.24, {}],
  fantome: [75, 1.7, 14, 0xe0f2fe, 0.33, { dodge: 0.35 }],
  golem: [420, 0.65, 35, 0x78716c, 0.6, { split: 1, armor: 0.7 }],
  ninja: [70, 2.2, 13, 0x1f2937, 0.3, { dash: 1, dodge: 0.15 }],
  bouclier: [130, 1, 18, 0x3b82f6, 0.4, { shield: 1 }],
  sorcier: [150, 1, 22, 0x9333ea, 0.38, { stun: 1 }],
  bombe: [90, 1.5, 12, 0x111827, 0.38, { boom: 1 }],
  boss: [900, 0.75, 120, 0xb91c1c, 0.75, {}],
};

let S = { best: [], gems: 0, perk: {} };
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("forteresse_violet")));
} catch (problem) {
  MathV7.storageError(problem, "read");
}
const save = () => {
  try {
    stockageJeux.setItem("forteresse_violet", JSON.stringify(S));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};

let ac = null,
  mute = false;
function audio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (A) {
    ac = ac || new A();
    ac.resume();
  }
}
function tone(f, d, to = f, type = "square", vol = 0.04) {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(confortJeu.audio(ac));
  o.start(t);
  o.stop(t + d);
}

const scene = new T.Scene();
scene.background = new T.Color(0x0b0d10);
const cam = new T.PerspectiveCamera(45, 1, 0.1, 200),
  ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
ren.shadowMap.enabled = true;
document.body.prepend(ren.domElement);

(onresize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  const d = Math.max(15, 19 / cam.aspect);
  cam.base = [0, d * 0.92, d * 0.62];
  cam.position.set(...cam.base);
  cam.lookAt(0, 0, 0.3);
  cam.updateProjectionMatrix();
})();

scene.add(new T.HemisphereLight(0xffffff, 0x3b2f7a, 0.85));
const sun = new T.DirectionalLight(0xffffff, 0.65);
sun.position.set(6, 14, 4);
scene.add(sun);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -12,
  right: 12,
  top: 12,
  bottom: -12,
});

const geo = {
    b: new T.BoxGeometry(1, 1, 1),
    s: new T.SphereGeometry(1, 12, 10),
    c: new T.ConeGeometry(1, 1, 10),
    y: new T.CylinderGeometry(1, 1, 1, 14),
  },
  mats = {};

function P(p, k, c, x, y, z, a, b = a, d = a) {
  const m = new T.Mesh(
    geo[k],
    (mats[c] = mats[c] || new T.MeshToonMaterial({ color: c })),
  );
  m.position.set(x, y, z);
  m.scale.set(a, b, d);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
function group(p, x, y, z) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}

const wx = (c) => c - (W - 1) / 2,
  wz = (r) => r - (H - 1) / 2;

let world,
  map = terrainJeu ? premiereCarteSaison + ordreUnivers.indexOf(saisonJeu) : 0,
  cells,
  route,
  routes,
  crystals,
  allies = [],
  towers = [],
  mobs = [],
  shots = [],
  fx = [],
  queue = [],
  gold,
  lives,
  wave,
  spawnT = 0,
  running = false,
  playing = false,
  paused = false,
  speed = 1,
  pick = 0,
  sel = null,
  note = 0,
  time = 0,
  cd = [0, 0, 0],
  adminUnlocked = false,
  admin = false,
  god = false,
  adminOpen = false,
  clouds = [],
  mill,
  flags = [],
  portal,
  motes,
  hero,
  shake = 0,
  mods,
  combo = 0,
  comboT = 0,
  offer = [];

function say(t, d = 1.6) {
  $("msg").textContent = t;
  note = d;
}

function renderAdminModal() {
  const el = $("adminModal");
  if (!adminOpen) {
    el.style.display = "none";
    return;
  }
  el.style.display = "flex";
  if (!adminUnlocked) {
    el.innerHTML = `
            <div class="modal-box">
              <span class="badge-new">Accès Admin</span>
              <h3>Code Admin</h3>
              <p class="sub">Entre le code pour ouvrir les options admin.</p>
              <input id="adminCodeField" type="password" placeholder="Code..." autocomplete="off" />
              <div class="grid-btns" style="margin-top:14px">
                <button class="on" data-a="adm_auth">Valider</button>
                <button data-a="adm_close">Fermer</button>
              </div>
            </div>
          `;
    setTimeout(() => {
      const inp = $("adminCodeField");
      if (inp) inp.focus();
    }, 10);
  } else {
    el.innerHTML = `
            <div class="modal-box">
              <span class="badge-new">Admin Actif</span>
              <h3>Panneau Admin</h3>
              <p class="sub">Raccourci : touche <b>I</b></p>
              <div class="grid-btns">
                <button class="admin-btn ${
                  admin ? "on" : ""
                }" data-a="adm_infgold">Or infini : ${
                  admin ? "ON" : "OFF"
                }</button>
                <button class="admin-btn ${
                  god ? "on" : ""
                }" data-a="adm_god">God : ${god ? "ON" : "OFF"}</button>
                <button class="admin-btn" data-a="adm_gems">+10 Gemmes</button>
                <button class="admin-btn" data-a="adm_lock">Verrouiller</button>
              </div>
              <div style="margin-top:14px">
                <button data-a="adm_close">Fermer</button>
              </div>
            </div>
          `;
  }
}

function openAdminPrompt() {
  return; /* Ancien panneau admin désactivé */
  adminOpen = !adminOpen;
  renderAdminModal();
}

document.addEventListener("keydown", (e) => {
  if (
    e.target &&
    (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
  ) {
    if (e.key === "Enter" && e.target.id === "adminCodeField") {
      const btn = $("adminModal").querySelector('[data-a="adm_auth"]');
      if (btn) btn.click();
    } else if (e.key === "Escape" && adminOpen) {
      adminOpen = false;
      renderAdminModal();
    }
    return;
  }
  if (e.key === "i" || e.key === "I") {
    e.preventDefault();
    openAdminPrompt();
  } else if (e.key === "Escape" && adminOpen) {
    adminOpen = false;
    renderAdminModal();
  }
});

function load() {
  if (world) scene.remove(world);
  world = group(scene, 0, 0, 0);
  const M = MAPS[map];
  cells = new Set();
  routes = (M.paths || [M.path]).map((list) => {
    const r2 = [];
    list.forEach(([c, r], i) => {
      r2.push({ x: wx(c), z: wz(r) });
      if (!i) return;
      let [a, b] = list[i - 1];
      cells.add(a + "," + b);
      while (a != c || b != r) {
        a += Math.sign(c - a);
        b += Math.sign(r - b);
        cells.add(a + "," + b);
      }
    });
    return r2;
  });
  route = routes[0];
  for (let c = 0; c < W; c++) {
    for (let r = 0; r < H; r++) {
      const on = cells.has(c + "," + r);
      P(
        world,
        "b",
        on ? M.p : M.g[(c + r) % 2],
        wx(c),
        on ? -0.3 : -0.25,
        wz(r),
        0.98,
        0.5,
        0.98,
      );
    }
  }
  P(world, "b", 0x181826, 0, -0.8, 0, W + 0.6, 0.6, H + 0.6);
  for (let i = 0; i < 60; i++) {
    const side = i % 2 ? 1 : -1,
      x = i < 30 ? rnd(-11, 11) : side * rnd(9, 12),
      z = i < 30 ? side * rnd(6, 8) : rnd(-7, 7),
      h = rnd(0.5, 1);
    P(world, "y", 0x5b3a1a, x, h * 0.3, z, 0.12, h * 0.6, 0.12);
    P(
      world,
      "c",
      universJeux[ordreUnivers[map - premiereCarteSaison]]?.arbre ??
        (map == 1 ? 0x4d7c0f : map == 2 ? 0x0f766e : 0x6d28d9),
      x,
      h,
      z,
      0.45 * h + 0.2,
      1.2 * h,
      0.45 * h + 0.2,
    );
  }
  const e = route[route.length - 1],
    k = group(world, e.x + 0.4, 0, e.z);
  P(k, "b", 0x9ca3af, 0, 0.6, 0, 1.1, 1.2, 1.3);
  [-0.5, 0.5].forEach((z) => {
    P(k, "y", 0x6b7280, 0, 1, z, 0.35, 2, 0.35);
    P(k, "c", 0x8b5cf6, 0, 2.4, z, 0.45, 0.8, 0.45);
  });
  P(k, "b", 0x3f2a14, -0.57, 0.35, 0, 0.05, 0.7, 0.5);
  decor(M, e);
  routes.slice(1).forEach((r) => {
    P(world, "y", 0x1f0a2e, r[0].x - 0.4, 0.02, r[0].z, 0.6, 0.05, 0.6);
    P(world, "s", 0x8b5cf6, r[0].x - 0.6, 0.7, r[0].z, 0.3, 0.6, 0.45);
  });
  crystals = new Set();
  while (crystals.size < 6) {
    const c = (2 + Math.random() * 12) | 0,
      r = (Math.random() * H) | 0;
    if (cells.has(c + "," + r) || crystals.has(c + "," + r)) continue;
    crystals.add(c + "," + r);
    P(world, "b", 0x6d28d9, wx(c), 0.02, wz(r), 0.8, 0.06, 0.8);
    P(world, "c", 0xc4b5fd, wx(c) + 0.3, 0.22, wz(r) - 0.3, 0.1, 0.4, 0.1);
  }
  const s = route[0];
  P(world, "y", 0x1f0a2e, s.x - 0.4, 0.02, s.z, 0.6, 0.05, 0.6);
  P(world, "s", 0x8b5cf6, s.x - 0.6, 0.7, s.z, 0.3, 0.6, 0.45);
}

function decor(M, e) {
  clouds = [0, 1, 2, 3, 4].map((i) => {
    const g = group(
      world,
      rnd(-12, 12),
      rnd(4.5, 6),
      i < 3 ? rnd(-8, -6) : rnd(6, 8),
    );
    [0, 1, 2].forEach((j) => {
      P(
        g,
        "s",
        0xe2e8f0,
        j * 0.7,
        j == 1 ? 0.2 : 0,
        0,
        0.6,
        0.4,
        0.5,
      ).castShadow = false;
    });
    return g;
  });
  const m = group(world, -9.6, 0, -4.5);
  P(m, "c", 0xfef3c7, 0, 1.2, 0, 0.9, 2.4, 0.9);
  mill = group(m, 0, 2, 0.75);
  for (let i = 0; i < 4; i++) {
    const a = group(mill, 0, 0, 0);
    a.rotation.z = i * 1.5708;
    P(a, "b", 0x92400e, 0, 0.8, 0, 0.12, 1.6, 0.06);
    P(a, "b", 0xf8fafc, 0.22, 0.95, 0, 0.35, 1.1, 0.04);
  }
  P(world, "y", map == 3 ? 0xff5a00 : 0x8b5cf6, 9.8, -0.45, 3.5, 1.6, 0.1, 1.6);
  for (let i = 0; i < 90; i++) {
    const c = (Math.random() * W) | 0,
      r = (Math.random() * H) | 0;
    if (!cells.has(c + "," + r)) {
      P(
        world,
        "s",
        [0xa855f7, 0xfacc15, 0xffffff, 0x7c3aed][i % 4],
        wx(c) + rnd(-0.4, 0.4),
        0.05,
        wz(r) + rnd(-0.4, 0.4),
        0.05,
      );
    }
  }
  flags = [-0.5, 0.5].map((z) => {
    P(world, "y", 0x111111, e.x + 0.4, 3.1, e.z + z, 0.03, 0.8, 0.03);
    return P(world, "b", 0x8b5cf6, e.x + 0.7, 3.35, e.z + z, 0.6, 0.3, 0.03);
  });
  portal = group(world, route[0].x - 0.6, 0.8, route[0].z);
  for (let i = 0; i < 10; i++) {
    P(
      portal,
      "s",
      0xc084fc,
      0,
      Math.sin(i * 0.628) * 0.8,
      Math.cos(i * 0.628) * 0.8,
      0.12,
    );
  }
  const a = new Float32Array(600);
  for (let i = 0; i < 600; i += 3)
    a.set([rnd(-10, 10), rnd(0, 6), rnd(-7, 7)], i);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  motes = new T.Points(
    g,
    new T.PointsMaterial({
      color: [0xc4b5fd, 0xfacc15, 0xffffff, 0xff6a00, 0xa855f7][map % 5],
      size: 0.09,
    }),
  );
  world.add(motes);
  const hg = group(world, e.x - 1, 0, e.z);
  P(hg, "y", 0x7c3aed, 0, 0.45, 0, 0.25, 0.6, 0.25);
  P(hg, "s", 0xffd3b0, 0, 0.95, 0, 0.22);
  P(hg, "s", 0x9ca3af, 0, 1.08, 0, 0.25, 0.16, 0.25);
  P(hg, "c", 0xfacc15, 0, 1.35, 0, 0.08, 0.3, 0.08);
  const sword = group(hg, 0.33, 0.6, 0);
  P(sword, "b", 0xe5e7eb, 0, 0.35, 0, 0.07, 0.7, 0.05);
  P(sword, "b", 0xfacc15, 0, 0, 0, 0.25, 0.07, 0.08);
  P(hg, "b", 0xfacc15, -0.3, 0.55, 0.1, 0.08, 0.45, 0.35);
  hero = {
    g: hg,
    sword,
    x: e.x - 1,
    z: e.z,
    tx: e.x - 1,
    tz: e.z,
    cool: 0,
  };
}

function pop(x, z, t) {
  if (!document.body.appendChild) return;
  const v = new T.Vector3(x, 1, z).project(cam),
    d = document.createElement("div");
  d.className = "pop";
  d.textContent = t;
  d.style.left = ((v.x + 1) / 2) * innerWidth + "px";
  d.style.top = ((1 - v.y) / 2) * innerHeight + "px";
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 800);
}

function burst(x, y, z, col, count = 8) {
  for (let i = 0; i < count; i++) {
    const m = P(world, "s", col, x, y, z, 0.08);
    m.castShadow = false;
    fx.push({
      m,
      life: 0.45,
      vx: rnd(-2.5, 2.5),
      vy: rnd(1, 3.5),
      vz: rnd(-2.5, 2.5),
      g: 8,
    });
  }
}

function beamFx(x1, z1, x2, z2, col, w) {
  const m = P(
    world,
    "b",
    col,
    (x1 + x2) / 2,
    0.9,
    (z1 + z2) / 2,
    w,
    w,
    Math.max(0.05, Math.hypot(x2 - x1, z2 - z1)),
  );
  m.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  m.castShadow = false;
  fx.push({ m, life: 0.12, vx: 0, vy: 0, vz: 0, g: 0 });
}

const sky = new T.Color();
function ambient(dt) {
  if (!playing) return;
  const night = wave % 10 > 6 || map == 4;
  scene.background.lerp(
    sky.set(night ? 0x090a14 : map == 3 ? 0x241014 : 0x111524),
    dt,
  );
  sun.intensity += ((night ? 0.35 : 0.7) - sun.intensity) * dt;
  clouds.forEach((c, i) => {
    c.position.x += dt * (0.3 + i * 0.1);
    if (c.position.x > 14) c.position.x = -14;
  });
  mill.rotation.z += dt * (running ? 2.5 : 0.8);
  portal.rotation.x += dt * (running ? 5 : 1.5);
  flags.forEach((f, i) => (f.rotation.y = Math.sin(time * 5 + i) * 0.35));
  const a = motes.geometry.attributes.position.array;
  for (let i = 0; i < a.length; i += 3) {
    a[i] += Math.sin(time + i) * dt * 0.3;
    a[i + 1] += (map == 3 ? 0.8 : -0.5) * dt;
    if (a[i + 1] < 0) a[i + 1] = 6;
    if (a[i + 1] > 6) a[i + 1] = 0;
  }
  motes.geometry.attributes.position.needsUpdate = true;
  towers.forEach((t, i) => {
    t.kick = Math.max(0, (t.kick || 0) - dt * 4);
    t.head.scale.setScalar(1 + t.kick * 0.25);
    if (TOWERS[t.k][6].bank || TOWERS[t.k][6].buff) {
      t.head.position.y = 0.45 + Math.abs(Math.sin(time * 4 + i)) * 0.12;
    }
  });
  shake = document.documentElement.classList.contains("repos")
    ? 0
    : Math.max(0, shake - dt);
  cam.position.set(
    cam.base[0] + rnd(-shake, shake),
    cam.base[1],
    cam.base[2] + rnd(-shake, shake),
  );
}

function heroUpdate(dt) {
  const h = hero,
    dx = h.tx - h.x,
    dz = h.tz - h.z,
    d = Math.hypot(dx, dz),
    v = 3.2 * dt;
  h.cool -= dt;
  if (d > v) {
    h.x += (dx / d) * v;
    h.z += (dz / d) * v;
    h.g.rotation.y = Math.atan2(dx, dz);
  } else {
    h.x = h.tx;
    h.z = h.tz;
  }
  const o = mobs.find(
    (o) => !o.dead && !o.ex.fly && Math.hypot(o.x - h.x, o.z - h.z) < 1.6,
  );
  if (o) {
    o.slow = Math.max(o.slow, 0.3);
    h.g.rotation.y = Math.atan2(o.x - h.x, o.z - h.z);
    if (h.cool <= 0) {
      h.cool = 0.45;
      hurt(o, (22 + wave * 4) * mods.hero);
      burst(o.x, 0.6, o.z, 0xffffff, 3);
      tone(1800, 0.05, 500, "square", 0.03);
    }
  }
  h.g.position.set(h.x, d > v ? Math.abs(Math.sin(time * 12)) * 0.12 : 0, h.z);
  h.sword.rotation.x = o ? Math.sin(time * 18) * 1.4 : 0;
}

const ALLIES = {
  drone: ["Drone allié", 250],
  golem: ["Golem allié", 350],
};
function buyAlly(k) {
  const [, c] = ALLIES[k];
  if (allies.filter((a) => a.k == k).length >= 3) return say("3 maximum", 1);
  if (!admin && gold < c) return say("Pas assez d’or", 1);
  if (!admin) gold -= c;
  const e = route[route.length - 1],
    g = group(world, e.x - 2, 0, e.z);
  if (k == "drone") {
    P(g, "b", 0x8b5cf6, 0, 0, 0, 0.45, 0.2, 0.45);
    [-0.35, 0.35].forEach((a) =>
      [-0.35, 0.35].forEach((b) =>
        P(g, "y", 0xe2e8f0, a, 0.12, b, 0.2, 0.03, 0.2),
      ),
    );
  } else {
    P(g, "b", 0x78716c, 0, 0.6, 0, 0.7, 0.8, 0.5);
    P(g, "b", 0xa8a29e, 0, 1.2, 0, 0.45, 0.4, 0.4);
    P(g, "b", 0xc084fc, 0, 1.22, 0.22, 0.3, 0.08, 0.02);
    [-0.5, 0.5].forEach((a) => P(g, "b", 0x57534e, a, 0.6, 0, 0.25, 0.8, 0.3));
  }
  allies.push({ k, g, x: e.x - 2, z: e.z, cool: 0 });
  tone(400, 0.4, 900, "triangle", 0.08);
}

function allyUpdate(dt) {
  allies.forEach((a, i) => {
    const fly = a.k == "drone";
    let t = null;
    mobs.forEach((o) => {
      if (!o.dead && (fly || !o.ex.fly) && (!t || o.dist > t.dist)) t = o;
    });
    const e = route[route.length - 1];
    const tx = (t ? t.x : e.x - 2) + ((i % 3) - 1) * 0.5,
      tz = t ? t.z : e.z + ((i % 3) - 1) * 0.6,
      dx = tx - a.x,
      dz = tz - a.z,
      d = Math.hypot(dx, dz),
      v = Math.min(d, (fly ? 3 : 1.5) * dt);
    if (d > 0.1) {
      a.x += (dx / d) * v;
      a.z += (dz / d) * v;
      a.g.rotation.y = Math.atan2(dx, dz);
    }
    a.g.position.set(
      a.x,
      fly
        ? 1.8 + Math.sin(time * 5 + i) * 0.1
        : Math.abs(Math.sin(time * 6)) * 0.06,
      a.z,
    );
    a.cool -= dt;
    if (
      t &&
      a.cool <= 0 &&
      Math.hypot(t.x - a.x, t.z - a.z) < (fly ? 2.5 : 1.3)
    ) {
      if (fly) {
        a.cool = 0.5;
        beamFx(a.x, a.z, t.x, t.z, 0xa855f7, 0.05);
        hurt(t, (10 + wave * 2) * mods.dmg);
      } else {
        a.cool = 1.2;
        burst(t.x, 0.3, t.z, 0xa8a29e, 10);
        shake = Math.max(shake, 0.12);
        tone(90, 0.2, 40, "sawtooth", 0.06);
        mobs.forEach((o) => {
          if (!o.ex.fly && Math.hypot(o.x - t.x, o.z - t.z) < 1.1) {
            o.slow = 1;
            hurt(o, (30 + wave * 6) * mods.hero);
          }
        });
      }
    }
  });
}

/* atouts permanents : nom, effet, application */
const PERKS = [
  ["Trésor", "+60 or au départ", (n) => (gold += 60 * n)],
  ["Murailles", "+4 vies", (n) => (lives += 4 * n)],
  ["Forge", "dégâts +6 %", (n) => (mods.dmg *= 1 + 0.06 * n)],
  ["Longue-vue", "portée +4 %", (n) => (mods.range *= 1 + 0.04 * n)],
  ["Mécanique", "cadence +5 %", (n) => (mods.rate *= 1 - 0.05 * n)],
  ["Butin", "or +8 %", (n) => (mods.coin *= 1 + 0.08 * n)],
  ["Champion", "héros +30 %", (n) => (mods.hero *= 1 + 0.3 * n)],
  ["Magie", "recharge +10 %", (n) => (mods.cd *= 1 + 0.1 * n)],
  ["Marchand", "revente +5 %", (n) => (mods.sell += 0.05 * n)],
  ["Banquier", "intérêts 2 % par vague", (n) => (mods.bank += 0.02 * n)],
];
const sellv = (t) => (t.spent * mods.sell) | 0;

/* cartes bonus */
const CARDS = [
  ["Dégâts des tours +15 %", () => (mods.dmg *= 1.15)],
  ["Portée +10 %", () => (mods.range *= 1.1)],
  ["Cadence +12 %", () => (mods.rate *= 0.88)],
  ["Or immédiat : +200", () => (gold += 200)],
  ["Vies +5", () => (lives += 5)],
  ["Héros deux fois plus fort", () => (mods.hero *= 2)],
  ["Or par monstre +25 %", () => (mods.coin *= 1.25)],
  [
    "Pouvoirs prêts et plus rapides",
    () => {
      cd = [0, 0, 0];
      mods.cd *= 1.3;
    },
  ],
];

function cards() {
  paused = true;
  confortJeu.etatPartie?.(paused);
  offer = [...CARDS.keys()].sort(() => Math.random() - 0.5).slice(0, 3);
  $("menu").style.display = "block";
  $("menu").innerHTML =
    '<div class="panel"><span class="badge-new">Nouveau</span><h2>Choisis un bonus</h2><div class="grid-btns">' +
    offer
      .map(
        (i) => `<button class="big" data-a="card:${i}">${CARDS[i][0]}</button>`,
      )
      .join("") +
    "</div></div>";
}

/* musique */
let beat = 0;
if (window.setInterval) {
  confortJeu.intervalle(() => {
    if (!playing || paused) return;
    const i = beat++,
      f =
        220 *
        2 **
          ([0, 4, 7, 12, 9, 7, 4, 2][i % 8] / 12 + ((i / 16) & 1 ? -0.25 : 0));
    tone(f, 0.2, f, "triangle", running ? 0.035 : 0.02);
    if (running && i % 2 == 0) tone(110, 0.12, 40, "sine", 0.1);
  }, 260);
}

/* tours */
function towerModel(t) {
  const g = t.g,
    [, , , , , col] = TOWERS[t.k],
    L = t.lv;
  g.children.slice().forEach((c) => g.remove(c));
  P(g, "y", 0x9ca3af, 0, 0.15, 0, 0.45, 0.3, 0.45);
  P(g, "y", [0x6b7280, 0x8b5cf6, 0xfacc15][L - 1], 0, 0.34, 0, 0.4, 0.1, 0.4);
  const h = group(g, 0, 0.45, 0);
  t.head = h;
  if (saisonJeu === "halloween" && t.k % 2 === 0) {
    const lampe = new T.Mesh(
      new T.SphereGeometry(0.15, 8, 6),
      new T.MeshBasicMaterial({ color: 0xffbe55 }),
    );
    lampe.position.y = 1.7;
    g.add(lampe);
    const lueur = new T.Mesh(
      new T.CircleGeometry(1.7, 24),
      new T.MeshBasicMaterial({
        color: 0xffbd55,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
      }),
    );
    lueur.rotation.x = -Math.PI / 2;
    lueur.position.y = 0.12;
    g.add(lueur);
  }
  const up = L * 0.12;
  if (t.k == 0) {
    P(h, "y", col, 0, 0.2 + up, 0, 0.2, 0.6 + L * 0.2, 0.2);
    P(h, "c", 0x8b5cf6, 0, 0.75 + up * 2, 0, 0.34, 0.35, 0.34);
    P(h, "b", 0xfde68a, 0, 0.45 + up, 0.25, 0.5, 0.06, 0.08);
  } else if (t.k == 1) {
    P(h, "s", col, 0, 0.2, 0, 0.34);
    for (let i = 0; i < L; i++) {
      P(
        h,
        "y",
        0x111827,
        (i - (L - 1) / 2) * 0.2,
        0.3,
        0.35,
        0.11,
        0.7,
        0.11,
      ).rotation.x = 1.5708;
    }
  } else if (t.k == 2) {
    P(h, "c", col, 0, 0.45 + up, 0, 0.28, 0.9 + up * 2, 0.28);
    for (let i = 0; i < L + 2; i++) {
      const a = (i * 6.283) / (L + 2);
      P(
        h,
        "c",
        0xe0f2fe,
        Math.cos(a) * 0.3,
        0.2,
        Math.sin(a) * 0.3,
        0.08,
        0.4,
        0.08,
      );
    }
  } else if (t.k == 3) {
    P(h, "y", 0x4b5563, 0, 0.3 + up, 0, 0.1, 0.7 + L * 0.2, 0.1);
    for (let i = 0; i < L; i++) {
      P(
        h,
        "y",
        col,
        0,
        0.2 + i * 0.22,
        0,
        0.3 - i * 0.05,
        0.07,
        0.3 - i * 0.05,
      );
    }
    P(h, "s", 0xc4b5fd, 0, 0.8 + up * 2, 0, 0.2 + L * 0.03);
  } else if (t.k == 4) {
    P(h, "y", col, 0, 0.2, 0, 0.3, 0.4, 0.3);
    for (let i = 0; i < L + 1; i++) {
      const a = (i * 6.283) / (L + 1);
      P(
        h,
        "y",
        0x111827,
        Math.cos(a) * 0.25,
        0.4,
        Math.sin(a) * 0.25,
        0.08,
        0.35,
        0.08,
      );
    }
    P(h, "c", 0xff8c00, 0, 0.65, 0, 0.18 + L * 0.04, 0.5, 0.18 + L * 0.04);
  } else if (t.k == 5) {
    P(h, "b", col, 0, 0.5 + up, 0, 0.32, 0.3, 0.4);
    P(
      h,
      "y",
      0x111827,
      0,
      0.55 + up,
      0.55,
      0.05,
      0.9 + L * 0.2,
      0.05,
    ).rotation.x = 1.5708;
    P(h, "y", 0x4b5563, 0, 0.2, 0, 0.08, 0.6, 0.08);
  } else if (t.k == 6) {
    const b = P(
      h,
      "y",
      col,
      0,
      0.35,
      0,
      0.22 + L * 0.05,
      0.75,
      0.22 + L * 0.05,
    );
    b.rotation.x = 0.6;
    P(
      h,
      "y",
      0x111827,
      0,
      0.65,
      0.22,
      0.16 + L * 0.04,
      0.1,
      0.16 + L * 0.04,
    ).rotation.x = 0.6;
  } else if (t.k == 8) {
    P(h, "y", 0x4b5563, 0, 0.2, 0, 0.3, 0.4, 0.3);
    P(h, "s", col, 0, 0.55, 0, 0.3 + L * 0.04);
  } else if (t.k == 9) {
    P(h, "b", 0x1e1b4b, 0, 0.25 + up, 0, 0.34, 0.35, 0.34);
    P(h, "y", col, 0, 0.55 + up, 0.25, 0.1, 0.6, 0.1).rotation.x = 1.5708;
  } else if (t.k == 10) {
    P(h, "b", col, 0, 0.3 + up, 0, 0.36, 0.22, 0.36);
    P(h, "b", 0xfacc15, 0, 0.45 + up, 0.2, 0.08, 0.08, 0.7 + L * 0.1);
  } else {
    P(h, "y", col, 0, 0.25 + up, 0, 0.28, 0.5 + up, 0.28);
    P(h, "s", 0xfacc15, 0, 0.65 + up * 1.5, 0, 0.16);
  }
}

function upCost(t) {
  return Math.round(TOWERS[t.k][1] * (0.75 + t.lv * 0.65));
}

function place(c, r) {
  if (c < 0 || c >= W || r < 0 || r >= H) return;
  const k = c + "," + r,
    x = wx(c),
    z = wz(r);
  const existing = towers.find((t) => t.c == c && t.r == r);
  if (existing) {
    sel = existing;
    ui();
    return;
  }
  if (cells.has(k)) {
    say("Sur le chemin !", 1);
    return;
  }
  const [, cost] = TOWERS[pick];
  if (!admin && gold < cost) {
    say("Pas assez d’or !", 1);
    return;
  }
  if (!admin) gold -= cost;
  const boost = crystals.has(k) ? 1.35 : 1;
  const g = group(world, x, 0, z);
  const t = {
    c,
    r,
    x,
    z,
    k: pick,
    lv: 1,
    spent: cost,
    boost,
    cool: 0,
    g,
    kick: 0.4,
  };
  towerModel(t);
  towers.push(t);
  sel = t;
  burst(x, 0.4, z, 0x8b5cf6, 8);
  tone(520, 0.12, 780, "triangle", 0.06);
  ui();
}

function upSel() {
  if (!sel || sel.lv >= 3) return;
  const cost = upCost(sel);
  if (!admin && gold < cost) return say("Pas assez d’or", 1);
  if (!admin) gold -= cost;
  sel.spent += cost;
  sel.lv++;
  sel.kick = 0.6;
  towerModel(sel);
  burst(sel.x, 0.6, sel.z, 0xfacc15, 10);
  tone(600, 0.16, 1100, "triangle", 0.07);
  ui();
}

function sellSel() {
  if (!sel) return;
  gold += sellv(sel);
  burst(sel.x, 0.4, sel.z, 0x94a3b8, 6);
  world.remove(sel.g);
  towers = towers.filter((t) => t !== sel);
  sel = null;
  tone(340, 0.12, 180, "sine", 0.05);
  ui();
}

function waveList(w) {
  const list = [];
  const keys = Object.keys(MOBS).filter((k) => k != "boss");
  const count = 6 + w * 3;
  for (let i = 0; i < count; i++) {
    const pool = keys.slice(0, Math.min(keys.length, 2 + Math.floor(w * 0.8)));
    list.push(
      pool[(i + Math.floor(Math.random() * pool.length)) % pool.length],
    );
  }
  if (w % 5 == 0) list.push("boss");
  return list;
}

function spawnMob(kind) {
  const [hpBase, spd, reward, col, sz, ex] = MOBS[kind];
  const scale = 1 + (wave - 1) * 0.16;
  const hp = hpBase * scale;
  const rPath = routes[Math.floor(Math.random() * routes.length)];
  const g = group(world, rPath[0].x, ex.fly ? 0.75 : 0.25, rPath[0].z);
  P(g, "s", col, 0, 0, 0, sz);
  if (ex.shield) P(g, "b", 0x38bdf8, 0, 0, sz * 0.9, sz * 1.1, sz * 1.1, 0.12);
  mobs.push({
    kind,
    hp,
    maxHp: hp,
    spd,
    reward,
    col,
    sz,
    ex: { ...ex },
    path: rPath,
    seg: 0,
    dist: 0,
    x: rPath[0].x,
    z: rPath[0].z,
    g,
    dead: false,
    slow: 0,
    burn: 0,
    poison: 0,
    stun: 0,
  });
}

function hurt(o, dmg) {
  if (o.dead) return;
  if (o.ex.dodge && Math.random() < o.ex.dodge) {
    pop(o.x, o.z, "ESQUIVE");
    return;
  }
  let mult = 1;
  if (o.ex.armor) mult *= 1 - o.ex.armor;
  if (o.ex.shield) mult *= 0.65;
  o.hp -= dmg * mult;
  if (o.hp <= 0) {
    o.dead = true;
    const gain = Math.max(1, Math.round(o.reward * mods.coin));
    gold += gain;
    combo++;
    comboT = 2.5;
    pop(o.x, o.z, "+" + gain);
    burst(o.x, 0.4, o.z, o.col, o.kind == "boss" ? 24 : 8);
    if (o.kind == "boss") {
      shake = 0.45;
      S.gems += 2;
      save();
      tone(160, 0.4, 60, "sawtooth", 0.08);
    } else {
      tone(440 + Math.min(400, combo * 25), 0.08, 700, "triangle", 0.03);
    }
    if (o.ex.split && o.kind != "petit") {
      for (let i = 0; i < 2; i++) spawnMob("petit");
    }
    world.remove(o.g);
  }
}

let vagueTest = null;
function startWave() {
  if (running || paused || !playing) return;
  running = true;
  queue = vagueTest?.slice() || waveList(wave);
  vagueTest = null;
  spawnT = 0.2;
  say("Vague " + wave, 1.3);
  tone(330, 0.18, 660, "triangle", 0.06);
  ui();
}

function usePower(idx) {
  if (cd[idx] > 0) return say("En recharge", 0.8);
  if (idx == 0) {
    cd[0] = Math.max(4, 14 / mods.cd);
    shake = 0.35;
    say("Météores !", 1.1);
    tone(140, 0.35, 45, "sawtooth", 0.08);
    mobs.forEach((o) => {
      if (!o.dead) {
        burst(o.x, 0.5, o.z, 0x8b5cf6, 8);
        hurt(o, 65 * mods.dmg);
      }
    });
  } else if (idx == 1) {
    cd[1] = Math.max(4, 16 / mods.cd);
    say("Gel temporel !", 1.1);
    tone(880, 0.25, 260, "sine", 0.06);
    mobs.forEach((o) => {
      if (!o.dead) o.slow = Math.max(o.slow, 4);
    });
  } else {
    cd[2] = Math.max(5, 18 / mods.cd);
    const bonus = Math.round(60 * mods.coin);
    gold += bonus;
    say("Coffre violet +" + bonus, 1.1);
    tone(587, 0.2, 1174, "triangle", 0.07);
  }
}

function newGame(m) {
  audio();
  vagueTest = null;
  map = m;
  mods = {
    dmg: 1,
    range: 1,
    rate: 1,
    coin: 1,
    hero: 1,
    cd: 1,
    sell: 0.65,
    bank: 0,
  };
  gold = 220;
  lives = 20;
  wave = 1;
  towers = [];
  mobs = [];
  shots = [];
  fx = [];
  allies = [];
  queue = [];
  running = false;
  playing = true;
  paused = false;
  confortJeu.etatPartie?.(paused);
  speed = 1;
  sel = null;
  cd = [0, 0, 0];
  combo = 0;
  PERKS.forEach(([, , fn], i) => {
    const lvl = S.perk[i] || 0;
    if (lvl > 0) fn(lvl);
  });
  load();
  $("menu").style.display = "none";
  $("top").style.display = "flex";
  $("bar").style.display = "block";
  say(MAPS[map].n, 1.5);
  ui();
}

function menu() {
  playing = false;
  running = false;
  paused = false;
  confortJeu.etatPartie?.(paused);
  $("top").style.display = "none";
  $("bar").style.display = "none";
  $("menu").style.display = "block";
  const bestMap = S.best[map] || 0;
  $("menu").innerHTML = `
          <div class="panel">
            
            <h1>Tower Defense 3D</h1>
            <p class="sub">Place tes tours avant la première vague. Améliore-les entre les vagues. </p>
            <div class="chip" style="margin-bottom:14px"><span class="gem"></span> ${
              S.gems || 0
            } Gemmes, Meilleure vague (${MAPS[map].n}) : ${bestMap}</div>
            <h3>Choisir une carte</h3>
            <div class="grid-btns" style="margin-bottom:16px">
              ${MAPS.map((M, i) =>
                i >= premiereCarteSaison &&
                ordreUnivers[i - premiereCarteSaison] !== saisonJeu
                  ? ""
                  : `<button class="${i == map ? "on" : ""}" data-a="map:${i}">${
                      M.n
                    }${S.best[i] ? " (V" + S.best[i] + ")" : ""}</button>`,
              ).join("")}
            </div>
            <button class="big" data-a="play">Lancer la partie</button>
          </div>
          <div class="panel">
            <h3>Atouts permanents</h3>
            <div class="grid-btns">
              ${PERKS.map(
                ([n, desc], i) =>
                  `<button data-a="perk:${i}">${n} (${
                    S.perk[i] || 0
                  }) — ${desc}</button>`,
              ).join("")}
            </div>
          </div>
        `;
}

// Préserver le focus et le défilement horizontal pendant le jeu.
function panneauTour(id,html){
  const node=$(id);
  if(node.contenuTour===html)return;
  node.contenuTour=html;
  node.innerHTML=html;
}
function ui() {
  if (!playing) return;
  const boss = mobs.find((o) => !o.dead && o.kind == "boss");
  const totalMobs = Math.max(
    1,
    queue.length + mobs.filter((o) => !o.dead).length,
  );
  const rem = queue.length + mobs.filter((o) => !o.dead).length;
  const pct = running
    ? Math.max(
        0,
        Math.min(100, (1 - rem / Math.max(totalMobs, 6 + wave * 3)) * 100),
      )
    : 0;

  const barre=$("top");
  if (!barre.childElementCount) {
    barre.innerHTML=`
      <span class="chip"><span class="coin"></span><span id="soldeTour"></span></span>
      <span class="chip"><span class="heart"></span><span id="viesTour"></span></span>
      <span class="chip" id="numeroVague"></span>
      <div class="prog" id="etatVague"><i></i></div>
      <button data-a="wave"></button><button data-a="spd"></button>
      <button data-a="pause"></button><button data-a="menu">Menu</button>`;
  }
  const texte=(node,valeur)=>{
    if(node.textContent!==String(valeur))node.textContent=valeur;
  };
  texte($("soldeTour"),admin?"∞":Math.floor(gold));
  texte($("viesTour"),god?"∞":Math.max(0,lives));
  texte($("numeroVague"),"Vague "+wave);
  const jauge=$("etatVague");
  jauge.classList.toggle("boss",!!boss);
  jauge.firstElementChild.style.width=(boss?Math.max(0,100*boss.hp/boss.maxHp):pct)+"%";
  const lancer=barre.querySelector('[data-a="wave"]');
  const vitesse=barre.querySelector('[data-a="spd"]');
  const pause=barre.querySelector('[data-a="pause"]');
  lancer.disabled=paused||running;
  lancer.classList.toggle("no",lancer.disabled);
  lancer.classList.toggle("on",!lancer.disabled);
  texte(lancer,running?"En cours":"Lancer la vague");
  vitesse.classList.toggle("on",speed>1);
  texte(vitesse,speed+"x");
  pause.classList.toggle("on",paused);
  texte(pause,paused?"Reprendre":"Pause");

  if (sel) {
    const [tName] = TOWERS[sel.k];
    const cost = upCost(sel);
    panneauTour("sel",`
            <span class="chip">${tName}, Niv.${sel.lv}/3</span>
            <button data-a="up" class="${
              sel.lv >= 3 || (!admin && gold < cost) ? "no" : "on"
            }">${sel.lv >= 3 ? "Max" : "Améliorer (" + cost + ")"}</button>
            <button data-a="cible">Cible : ${["Premier", "Proche", "Résistant"][sel.priorite || 0]}</button>
            <button data-a="sell">Vendre (+${sellv(sel)})</button>
            <button data-a="desel">Fermer</button>
          `);
  } else {
    panneauTour("sel",`
            <button data-a="pow:0" class="${cd[0] > 0 ? "no" : ""}">Météores ${
              cd[0] > 0 ? Math.ceil(cd[0]) + "s" : ""
            }</button>
            <button data-a="pow:1" class="${cd[1] > 0 ? "no" : ""}">Gel ${
              cd[1] > 0 ? Math.ceil(cd[1]) + "s" : ""
            }</button>
            <button data-a="pow:2" class="${cd[2] > 0 ? "no" : ""}">Coffre ${
              cd[2] > 0 ? Math.ceil(cd[2]) + "s" : ""
            }</button>
            <button data-a="ally:drone">Drone (250)</button>
            <button data-a="ally:golem">Golem (350)</button>
          `);
  }

  panneauTour("shop",TOWERS.map(([n, c, , , , col], i) => {
    const hex = "#" + col.toString(16).padStart(6, "0");
    const cant = !admin && gold < c;
    return `<button data-a="pick:${i}" class="${pick == i ? "on" : ""} ${
      cant ? "no" : ""
    }"><span class="sw" style="background:${hex}"></span>${n}<br><small>${c}</small></button>`;
  }).join(""));
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn || !btn.dataset.a) return;
  audio();
  const [act, arg] = btn.dataset.a.split(":");
  if (act == "map") {
    map = +arg;
    load();
    menu();
  } else if (act == "play") {
    newGame(map);
  } else if (act == "perk") {
    const idx = +arg,
      cost = 1 + (S.perk[idx] || 0);
    if ((S.gems || 0) < cost) return say("Pas assez de gemmes", 1);
    S.gems -= cost;
    S.perk[idx] = (S.perk[idx] || 0) + 1;
    save();
    menu();
  } else if (act == "adm_auth") {
    const val = (
      ($("adminCodeField") && $("adminCodeField").value) ||
      ""
    ).trim();
    if (val === "1234") {
      adminUnlocked = true;
      admin = true;
      say("Admin débloqué !", 1.2);
      renderAdminModal();
      if (playing) ui();
    } else {
      say("Code incorrect", 1);
    }
  } else if (act == "adm_close") {
    adminOpen = false;
    renderAdminModal();
  } else if (act == "adm_lock") {
    adminUnlocked = false;
    admin = false;
    god = false;
    say("Admin verrouillé", 1.1);
    renderAdminModal();
    if (playing) ui();
  } else if (act == "adm_infgold") {
    admin = !admin;
    say(admin ? "Or infini ON" : "Or infini OFF", 1.1);
    renderAdminModal();
    if (playing) ui();
  } else if (act == "adm_god") {
    god = !god;
    say(god ? "God Mode ON" : "God Mode OFF", 1.1);
    renderAdminModal();
    if (playing) ui();
  } else if (act == "adm_gems") {
    S.gems = (S.gems || 0) + 10;
    save();
    say("+10 Gemmes !", 1.2);
    renderAdminModal();
  } else if (act == "wave") {
    startWave();
  } else if (act === "cible" && sel) {
    sel.priorite = ((sel.priorite || 0) + 1) % 3;
    ui();
  } else if (act == "spd") {
    speed = speed == 1 ? 2 : speed == 2 ? 3 : 1;
    ui();
  } else if (act == "pause") {
    paused = !paused;
    confortJeu.etatPartie?.(paused);
    ui();
  } else if (act == "menu") {
    menu();
  } else if (act == "pick") {
    pick = +arg;
    sel = null;
    ui();
  } else if (act == "up") {
    upSel();
  } else if (act == "sell") {
    sellSel();
  } else if (act == "desel") {
    sel = null;
    ui();
  } else if (act == "pow") {
    usePower(+arg);
  } else if (act == "ally") {
    buyAlly(arg);
  } else if (act == "card") {
    CARDS[+arg][1]();
    paused = false;
    confortJeu.etatPartie?.(paused);
    $("menu").style.display = "none";
    ui();
  }
});

const viseur = new T.Mesh(
  new T.RingGeometry(0.977, 1, 80),
  new T.MeshBasicMaterial({
    color: 0x83efda,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.85,
  }),
);
viseur.rotation.x = -Math.PI / 2;
const couverture = new T.Group();
const surfaceCase = new T.PlaneGeometry(0.82, 0.82);
const couleurCase = new T.MeshBasicMaterial({
  color: 0x70ffe4,
  transparent: true,
  opacity: 0.58,
  depthWrite: false,
});
function signalerChemin(x, z, rayon) {
  if (couverture.parent !== world) world.add(couverture);
  couverture.visible = true;
  let index = 0;
  for (const cle of cells) {
    const [colonne, ligne] = cle.split(",").map(Number);
    const a = wx(colonne),
      b = wz(ligne);
    if (Math.hypot(a - x, b - z) > rayon) continue;
    if (!couverture.children[index]) {
      const caseCouverte = new T.Mesh(surfaceCase, couleurCase);
      caseCouverte.rotation.x = -Math.PI / 2;
      couverture.add(caseCouverte);
    }
    const caseCouverte = couverture.children[index++];
    caseCouverte.position.set(a, 0.15, b);
    caseCouverte.visible = true;
  }
  for (; index < couverture.children.length; index++)
    couverture.children[index].visible = false;
}
function masquerPortee() {
  couverture.visible = false;
  viseur.visible = false;
}
ren.domElement.addEventListener("pointerleave", masquerPortee);
ren.domElement.addEventListener("pointermove", (e) => {
  masquerPortee();
  if (!playing || paused || adminOpen) return;
  const r = ren.domElement.getBoundingClientRect();
  ray.setFromCamera(
    new T.Vector2(
      ((e.clientX - r.left) * 2) / r.width - 1,
      1 - ((e.clientY - r.top) * 2) / r.height,
    ),
    cam,
  );
  const sol = new T.Vector3();
  if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), sol))
    return;
  const c = Math.round(sol.x + (W - 1) / 2),
    z = Math.round(sol.z + (H - 1) / 2);
  if (c < 0 || c >= W || z < 0 || z >= H || cells.has(c + "," + z)) return;
  const tour = towers.find((o) => o.c === c && o.r === z);
  const rayon =
    TOWERS[tour?.k ?? pick][2] *
    mods.range *
    (tour?.boost || (crystals.has(c + "," + z) ? 1.35 : 1));
  if (viseur.parent !== world) world.add(viseur);
  viseur.position.set(wx(c), 0.13, wz(z));
  viseur.scale.setScalar(rayon);
  viseur.visible = true;
  signalerChemin(wx(c), wz(z), rayon);
});
const ray = new T.Raycaster(),
  ptr = new T.Vector2();
ren.domElement.addEventListener("pointerdown", (e) => {
  if (!playing || paused || adminOpen) return;
  audio();
  const rect = ren.domElement.getBoundingClientRect();
  ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  cam.updateMatrixWorld();
  world.updateMatrixWorld(true);
  ray.setFromCamera(ptr, cam);
  const groupes = new Map(towers.map((t) => [t.g, t]));
  const impacts = ray.intersectObjects([...groupes.keys()], true);
  for (const impact of impacts) {
    let objet = impact.object;
    while (objet && !groupes.has(objet)) objet = objet.parent;
    if (objet) {
      sel = groupes.get(objet);
      ui();
      return;
    }
  }
  const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const hit = new T.Vector3();
  if (ray.ray.intersectPlane(plane, hit)) {
    const c = Math.round(hit.x + (W - 1) / 2);
    const r = Math.round(hit.z + (H - 1) / 2);
    place(c, r);
  }
});

function step(dt) {
  time += dt;
  if (note > 0) {
    note -= dt;
    if (note <= 0) $("msg").textContent = "";
  }
  ambient(dt);
  if (!playing || paused) return;

  for (let i = 0; i < cd.length; i++) cd[i] = Math.max(0, cd[i] - dt);
  if (comboT > 0) {
    comboT -= dt;
    if (comboT <= 0) combo = 0;
  }

  if (running) {
    if (queue.length > 0) {
      spawnT -= dt;
      if (spawnT <= 0) {
        spawnMob(queue.shift());
        spawnT = Math.max(0.28, 0.85 - wave * 0.025);
      }
    } else if (mobs.every((o) => o.dead)) {
      running = false;
      gold += Math.round((45 + wave * 12 + gold * mods.bank) * mods.coin);
      S.best[map] = Math.max(S.best[map] || 0, wave);
      save();
      wave++;
      ui();
      if ((wave - 1) % 3 == 0) cards();
      else say("Vague terminée !", 1.4);
    }
  }

  mobs.forEach((o) => {
    if (o.dead) return;
    if (o.stun > 0) {
      o.stun -= dt;
      return;
    }
    if (o.burn > 0) {
      o.burn -= dt;
      hurt(o, 6 * dt);
    }
    if (o.poison > 0) {
      o.poison -= dt;
      hurt(o, 8 * dt);
    }
    if (o.slow > 0) o.slow -= dt;
    const sp =
      o.spd *
      (o.slow > 0 ? 0.55 : 1) *
      (o.ex.dash && Math.sin(time * 6) > 0.7 ? 1.5 : 1);
    const target = o.path[o.seg + 1];
    if (!target) {
      o.dead = true;
      world.remove(o.g);
      if (!god) lives -= o.kind == "boss" ? 5 : 1;
      shake = 0.25;
      tone(120, 0.25, 50, "sawtooth", 0.07);
      if (lives <= 0) {
        playing = false;
        say("Défaite !", 2);
        setTimeout(menu, 1200);
      }
      return;
    }
    const dx = target.x - o.x,
      dz = target.z - o.z,
      d = Math.hypot(dx, dz),
      move = sp * dt;
    if (d <= move) {
      o.x = target.x;
      o.z = target.z;
      o.seg++;
    } else {
      o.x += (dx / d) * move;
      o.z += (dz / d) * move;
    }
    o.dist += move;
    o.g.position.set(
      o.x,
      (o.ex.fly ? 0.75 : 0.25) + Math.abs(Math.sin(time * 8)) * 0.05,
      o.z,
    );
  });
  mobs = mobs.filter((o) => !o.dead);

  towers.forEach((t) => {
    const [, , rngBase, rateBase, dmgBase, col, ex] = TOWERS[t.k];
    t.cool -= dt;
    const buff = towers.some(
      (b) =>
        TOWERS[b.k][6].buff &&
        Math.hypot(b.x - t.x, b.z - t.z) <= TOWERS[b.k][2] * mods.range,
    )
      ? 1.25
      : 1;
    if (ex.bank) {
      if (t.cool <= 0) {
        t.cool = Math.max(2, rateBase * mods.rate);
        const inc = Math.round((dmgBase + t.lv * 12) * mods.coin);
        gold += inc;
        t.kick = 0.35;
        pop(t.x, t.z, "+" + inc);
      }
      return;
    }
    if (ex.buff || t.cool > 0) return;
    const rng = rngBase * mods.range * t.boost;
    let cible = null,
      maximum = -Infinity;
    for (const o of mobs) {
      const distance = Math.hypot(o.x - t.x, o.z - t.z);
      if (o.dead || distance > rng) continue;
      const valeur =
        t.priorite === 1 ? -distance : t.priorite === 2 ? o.hp : o.dist;
      if (valeur > maximum) {
        maximum = valeur;
        cible = o;
      }
    }
    const target = cible;
    if (!target) return;
    t.cool = Math.max(0.08, (rateBase * mods.rate) / buff);
    t.kick = 0.35;
    t.head.rotation.y = Math.atan2(target.x - t.x, target.z - t.z);
    const dmg = dmgBase * (1 + (t.lv - 1) * 0.45) * mods.dmg * t.boost * buff;

    if (ex.beam || ex.chain) {
      beamFx(t.x, t.z, target.x, target.z, col, ex.beam ? 0.06 : 0.04);
      hurt(target, dmg);
      if (ex.chain) {
        let prev = target,
          jumps = ex.chain + t.lv;
        mobs.forEach((other) => {
          if (
            !other.dead &&
            other !== prev &&
            jumps > 0 &&
            Math.hypot(other.x - prev.x, other.z - prev.z) < 2.2
          ) {
            beamFx(prev.x, prev.z, other.x, other.z, 0xc4b5fd, 0.035);
            hurt(other, dmg * 0.65);
            prev = other;
            jumps--;
          }
        });
      }
    } else {
      const m = P(world, "s", col, t.x, 0.6, t.z, 0.14);
      m.castShadow = false;
      shots.push({
        m,
        x: t.x,
        z: t.z,
        target,
        spd: 11,
        dmg,
        col,
        ex,
        lv: t.lv,
      });
    }
    tone(680 + t.k * 40, 0.06, 420, "triangle", 0.025);
  });

  shots.forEach((s) => {
    if (s.done) return;
    const tx = s.target && !s.target.dead ? s.target.x : s.x,
      tz = s.target && !s.target.dead ? s.target.z : s.z;
    const dx = tx - s.x,
      dz = tz - s.z,
      d = Math.hypot(dx, dz),
      stepD = s.spd * dt;
    if (d <= stepD || d < 0.05) {
      s.done = true;
      world.remove(s.m);
      const hitX = tx,
        hitZ = tz;
      if (s.ex.splash) {
        burst(hitX, 0.4, hitZ, s.col, 10);
        mobs.forEach((o) => {
          if (!o.dead && Math.hypot(o.x - hitX, o.z - hitZ) <= s.ex.splash) {
            hurt(o, s.dmg);
          }
        });
      } else if (s.target && !s.target.dead) {
        hurt(s.target, s.dmg);
        if (s.ex.slow) s.target.slow = Math.max(s.target.slow, s.ex.slow);
        if (s.ex.burn) s.target.burn = Math.max(s.target.burn, 3);
        if (s.ex.poison) s.target.poison = Math.max(s.target.poison, 4);
      }
    } else {
      s.x += (dx / d) * stepD;
      s.z += (dz / d) * stepD;
      s.m.position.set(s.x, 0.6, s.z);
    }
  });
  shots = shots.filter((s) => !s.done);

  fx.forEach((f) => {
    f.life -= dt;
    f.vy -= f.g * dt;
    f.m.position.x += f.vx * dt;
    f.m.position.y += f.vy * dt;
    f.m.position.z += f.vz * dt;
    if (f.life <= 0) world.remove(f.m);
  });
  fx = fx.filter((f) => f.life > 0);

  if (hero) heroUpdate(dt);
  allyUpdate(dt);
  ui();
}

let last = performance.now();
(function loop(now) {
  confortJeu.animer(loop);
  const raw = Math.min(0.05, (now - last) / 1000);
  last = now;
  const loops = playing && !paused ? speed : 1;
  for (let i = 0; i < loops; i++) step(raw);
  ren.render(scene, cam);
})(last);

load();
menu();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "tower-defence",
    ...objectifsJeux["tower-defence"],
    modeBilan: () => MAPS[map]?.n,
    mesures: (valeur) => [
      towers.length,
      wave,
      playing ? gold : 0,
      new Set(towers.map((t) => t.k)).size,
      towers.filter((t) => t.lv >= 2).length,
    ],
    defis: () => [
      towers.length >= 2,
      towers.some((t) => t.lv >= 2),
      new Set(towers.map((t) => t.k)).size >= 3,
      towers.filter((t) => t.lv === 3).length >= 2,
    ],
    actions: [
      { id: "vague-test", label: "Éditer la prochaine vague" },
      {
        id: "gold",
        label: "Or en partie",
        default: 10000,
        min: 0,
        max: 1000000,
      },
      { id: "lives", label: "Vies", default: 100, min: 1, max: 999 },
      {
        id: "gems",
        label: "Gemmes du profil",
        default: 10000,
        min: 0,
        max: 1000000,
      },
      { id: "god", label: "Basculer l’invincibilité" },
    ],
  },
  () => Math.max(0, ...S.best, typeof wave === "number" ? wave : 0),
  {
    "vague-test": () => {
      if (!playing || running)
        throw Error("Entre sur une carte entre deux vagues.");
      const saisie = prompt(
        "Ennemis dans l’ordre, séparés par des espaces. Types disponibles : " +
          Object.keys(MOBS).join(", "),
        waveList(wave).join(" "),
      );
      if (!saisie) return "Aucune modification";
      const noms = saisie.trim().split(/\s+/);
      if (noms.length > 60 || noms.some((n) => !Object.hasOwn(MOBS, n)))
        throw Error("Utilise de 1 à 60 types connus.");
      vagueTest = noms;
      signalerChemin(0, 0, Infinity);
      setTimeout(masquerPortee, 4500);
      return (
        noms.length +
        " ennemis. Dernière apparition prévue après " +
        ((noms.length - 1) * Math.max(0.28, 0.85 - wave * 0.025) + 0.2).toFixed(
          1,
        ) +
        " s."
      );
    },
    gold: (v) => {
      if (!playing) throw Error("Lance une partie");
      gold = v;
      ui();
    },
    lives: (v) => {
      if (!playing) throw Error("Lance une partie");
      lives = v;
      ui();
    },
    gems: (v) => {
      if (stockageJeux.libre) PERKS.forEach((_,i)=>S.perk[i]=Math.max(10,S.perk[i]||0));
      S.gems = v;
      save();
      if (!playing) menu();
    },
    god: (v) => {
      god = !god;
      ui();
    },
  },
);
MathV7.option("Sauvegarder les améliorations", () => {
  save();
  MathV7.notice("Profil sauvegardé");
});
