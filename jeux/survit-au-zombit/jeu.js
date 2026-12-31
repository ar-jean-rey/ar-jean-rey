const $ = (id) => document.getElementById(id),
  T = THREE,
  rnd = (a, b) => a + Math.random() * (b - a),
  R = 26;
/* sauvegarde et boutique */
const WEAPONS = [
  ["Pistolet", 0, 0.42, 20, 1, 0],
  ["Fusil à pompe", 120, 0.8, 14, 6, 0.5],
  ["Mitraillette", 250, 0.12, 9, 1, 0.14],
  ["Rayon laser", 500, 0.3, 34, 1, 0],
  ["Kalach", 350, 0.1, 16, 1, 0.12],
  ["Bazooka", 800, 1.05, 90, 1, 0],
];
const SKINS = [
  ["Survivant", 0, 0x2563eb, 0x7c2d12],
  ["Ninja", 80, 0x111827, 0xdc2626],
  ["Cuisinier", 150, 0xf8fafc, 0xf8fafc],
  ["Astronaute", 300, 0xe2e8f0, 0xf97316],
  ["Roi", 600, 0x7e22ce, 0xfacc15],
];
let S = { coins: 0, w: 0, s: 0, ow: [0], os: [0], best: 0 };
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("zombie1")));
} catch (problem) {
  MathV7.storageError(problem, "read");
}
const save = () => {
  try {
    stockageJeux.setItem("zombie1", JSON.stringify(S));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};
/* [nom, prix, cadence, dégâts, balles, dispersion, couleur, balle, longueur, son, effets] */
WEAPONS.push(
  ["Double Uzi", 200, 0.09, 8, 2, 0.22, 0x52525b, 0xfde047, 1.2, 2, {}],
  ["Sniper", 450, 1, 150, 1, 0, 0x14532d, 0xffffff, 2.8, 4, { pierce: 6 }],
  ["Double canon", 300, 0.5, 32, 2, 0.09, 0x78350f, 0xfb923c, 2, 4, {}],
  [
    "Lance-flammes",
    550,
    0.07,
    6,
    3,
    0.55,
    0xb91c1c,
    0xff6a00,
    1.8,
    1,
    { life: 0.32, burn: 1, pierce: 2 },
  ],
  [
    "Canon à glace",
    400,
    0.24,
    17,
    1,
    0.06,
    0x0ea5e9,
    0xbae6fd,
    1.7,
    3,
    { slow: 1 },
  ],
  ["Arbalète", 250, 0.6, 65, 1, 0, 0x92400e, 0xe5e7eb, 1.6, 3, { pierce: 3 }],
  [
    "Lance-grenades",
    700,
    0.8,
    70,
    1,
    0.05,
    0x3f6212,
    0x84cc16,
    1.6,
    5,
    { rocket: true, life: 0.55 },
  ],
  ["Minigun", 900, 0.055, 9, 1, 0.2, 0x27272a, 0xfacc15, 2.3, 2, {}],
  [
    "Fusil plasma",
    1000,
    0.34,
    55,
    1,
    0.04,
    0x7e22ce,
    0xe879f9,
    1.9,
    3,
    { rocket: true },
  ],
  [
    "Tromblon royal",
    1200,
    0.9,
    19,
    12,
    0.9,
    0xca8a04,
    0xfef08a,
    1.5,
    1,
    { life: 0.45 },
  ],
);
SKINS.push(
  ["Vampire", 100, 0x18181b, 0xdc2626, 1],
  ["EL Diablo", 140, 0xb91c1c, 0x450a0a, 2],
  ["Extraterrestre", 180, 0x16a34a, 0xa3e635, 3],
  ["Chevalier", 240, 0x94a3b8, 0x64748b, 4],
  ["Magicien", 280, 0x4338ca, 0x312e81, 5],
  ["Bandit", 320, 0x78350f, 0x111827, 6],
  ["Punk", 350, 0x111827, 0xec4899, 7],
  ["Panda", 400, 0xf8fafc, 0x111111, 8],
  ["Ange", 500, 0xfef9c3, 0xfacc15, 9],
  ["Héros volant", 700, 0x1d4ed8, 0xef4444, 10],
);
ordreUnivers.forEach((id, i) => {
  const index = SKINS.length;
  SKINS.push([
    universJeux[id].skin,
    0,
    SEASONS[id].accent,
    universJeux[id].arbre,
    i + 1,
  ]);
  SKINS[index].saison = id;
  if (id === saisonJeu && !S.os.includes(index)) S.os.push(index);
});
if (!skinDisponible(SKINS, S.s)) S.s = 0;
let ac = null,
  mute = false,
  out,
  buf,
  beat = 0;
function audio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  if (!ac) {
    ac = new A();
    out = ac.createDynamicsCompressor();
    out.connect(confortJeu.audio(ac));
    buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    confortJeu.intervalle(music, 230);
  }
  ac.resume();
}
function env(src, d, vol) {
  const g = ac.createGain(),
    t = ac.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  src.connect(g);
  g.connect(out);
  src.start(t);
  src.stop(t + d);
}
function tone(f, d, to = f, type = "square", vol = 0.05) {
  if (!ac || mute) return;
  const o = ac.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(to, ac.currentTime + d);
  env(o, d, vol);
}
function noise(d, f, vol) {
  if (!ac || mute) return;
  const n = ac.createBufferSource(),
    l = ac.createBiquadFilter();
  n.buffer = buf;
  l.type = "lowpass";
  l.frequency.value = f;
  n.connect(l);
  const g = ac.createGain(),
    t = ac.currentTime;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  l.connect(g);
  g.connect(out);
  n.start(t, Math.random() * 0.3);
  n.stop(t + d);
}
function gunSound(w) {
  if (w == 3) return tone(1400, 0.15, 200, "sawtooth", 0.05);
  noise(
    [0.09, 0.25, 0.06, 0, 0.07, 0.4][w],
    [2500, 1200, 3500, 0, 1800, 500][w],
    [0.18, 0.35, 0.12, 0, 0.2, 0.4][w],
  );
  tone([220, 110, 300, 0, 150, 70][w], 0.09, 40, "triangle", 0.15);
}
function music() {
  if (!playing || paused || choosing) return;
  const i = beat++;
  if (i % 2 == 0) tone(120, 0.15, 35, "sine", 0.22);
  else noise(0.05, 6000, 0.04);
  tone(
    [55, 55, 65, 55, 73, 55, 82, 65][((i / 2) | 0) % 8],
    0.2,
    null || [55, 55, 65, 55, 73, 55, 82, 65][((i / 2) | 0) % 8],
    "sawtooth",
    0.035,
  );
  if (wave % 5 == 0 && i % 4 == 2) tone(440, 0.3, 415, "square", 0.025);
}
/* scène */
const scene = new T.Scene();
scene.background = new T.Color(0x2a1a52);
scene.fog = new T.Fog(0x2a1a52, 45, 90);
const cam = new T.PerspectiveCamera(55, 1, 0.1, 200),
  ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
document.body.prepend(ren.domElement);
(onresize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
})();
scene.add(new T.HemisphereLight(0xd8ccff, 0x33553a, 0.8));
const sun = new T.DirectionalLight(0xffffff, 0.65);
sun.position.set(8, 20, 6);
scene.add(sun);
const geo = {
    b: new T.BoxGeometry(1, 1, 1),
    s: new T.SphereGeometry(1, 14, 12),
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
  p.add(m);
  return m;
}
function group(x, z) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}
/* décor */
const floor = P(scene, "y", 0x3f7d45, 0, -1, 0, R + 1, 2, R + 1);
floor.material = floor.material.clone();
if (terrainJeu) {
  floor.material.color.set(terrainJeu.sol);
  scene.background.set(terrainJeu.ciel);
  scene.fog.color.set(terrainJeu.ciel);
  const relief = ordreUnivers.indexOf(saisonJeu) + 3;
  for (let i = 0; i < 44; i++) {
    const angle = (i * Math.PI) / 22;
    const hauteur = 4 + 2 * Math.cos(angle * relief);
    P(
      scene,
      "b",
      terrainJeu.arbre,
      32 * Math.sin(angle),
      hauteur / 2,
      32 * Math.cos(angle),
      3,
      hauteur,
      3,
    );
  }
}
P(scene, "y", 0x22432c, 0, -1.2, 0, R + 40, 2, R + 40);
for (let i = 0; i < 90; i++) {
  const a = (i / 90) * 6.283;
  const g = group(Math.cos(a) * (R + 0.6), Math.sin(a) * (R + 0.6));
  P(g, "b", 0x8b5a2b, 0, 0.9, 0, 0.35, 1.8, 0.35);
  P(g, "c", 0x8b5a2b, 0, 2, 0, 0.3, 0.5, 0.3);
  g.rotation.y = -a;
  P(g, "b", 0xa16207, 0, 1.2, 0.9, 0.15, 0.2, 1.8);
}
for (let i = 0; i < 40; i++) {
  const a = rnd(0, 6.28),
    r = rnd(R + 5, R + 22),
    g = group(Math.cos(a) * r, Math.sin(a) * r),
    h = rnd(1, 1.8);
  P(g, "y", 0x3b2412, 0, h, 0, 0.4, 2 * h, 0.4);
  P(
    g,
    "s",
    i % 4 ? 0x1f5b3a : 0x6b3fa0,
    0,
    3 * h,
    0,
    1.7 * h,
    1.6 * h,
    1.7 * h,
  );
}
for (let i = 0; i < 120; i++) {
  const a = rnd(0, 6.28),
    r = rnd(2, R - 2),
    g = group(Math.cos(a) * r, Math.sin(a) * r);
  P(
    g,
    i % 5 ? "c" : "s",
    i % 5 ? 0x57a85a : [0xfde047, 0xf472b6][i % 2],
    0,
    0.15,
    0,
    0.15,
    i % 5 ? 0.45 : 0.15,
    0.15,
  );
}
const solids = [
  [-10, -8, "tomb"],
  [11, -6, "crate"],
  [-8, 11, "crate"],
  [9, 10, "tomb"],
  [0, -15, "car"],
  [-17, 2, "tomb"],
  [17, 4, "crate"],
].map(([x, z, k]) => {
  const g = group(x, z);
  if (k == "tomb") {
    P(g, "b", 0x9ca3af, 0, 1.1, 0, 2, 2.2, 0.6);
    P(g, "y", 0x9ca3af, 0, 2.2, 0, 1, 0.6, 1).rotation.x = 1.5708;
    P(g, "b", 0x4b5563, 0, 1.7, 0.32, 0.9, 0.18, 0.05);
    P(g, "b", 0x4b5563, 0, 1.6, 0.32, 0.18, 0.8, 0.05);
  }
  if (k == "crate") {
    P(g, "b", 0xb7791f, 0, 1, 0, 2.4, 2, 2.4);
    [0.15, 1.85].forEach((y) => P(g, "b", 0x78350f, 0, y, 0, 2.5, 0.2, 2.5));
  }
  if (k == "car") {
    P(g, "b", 0xdc2626, 0, 0.9, 0, 4.2, 1, 2.2);
    P(g, "b", 0x93c5fd, -0.3, 1.8, 0, 2, 0.9, 2);
    [-1.4, 1.4].forEach((a) =>
      [-1.1, 1.1].forEach(
        (b) =>
          (P(g, "y", 0x111111, a, 0.5, b, 0.55, 0.4, 0.55).rotation.x = 1.5708),
      ),
    );
  }
  return { x, z, r: k == "car" ? 2.3 : 1.5 };
});
function blocked(o, r) {
  let hit = null;
  solids.forEach((s) => {
    const dx = o.x - s.x,
      dz = o.z - s.z,
      d = Math.hypot(dx, dz) || 1,
      m = s.r + r;
    if (d < m) {
      hit = s;
      o.x = s.x + (dx / d) * m;
      o.z = s.z + (dz / d) * m;
    }
  });
  const d = Math.hypot(o.x, o.z),
    m = R - r;
  if (d > m) {
    o.x *= m / d;
    o.z *= m / d;
  }
  return hit;
}
/* personnages */
function hero() {
  const g = group(0, 0),
    [, , body, hat] = SKINS[S.s];
  const legs = [-0.35, 0.35].map((x) =>
    P(g, "y", 0x1f2937, x, 0.45, 0, 0.22, 0.9, 0.22),
  );
  P(g, "s", body, 0, 1.45, 0, 0.75, 0.85, 0.6);
  P(g, "s", 0xffd3b0, 0, 2.75, 0, 0.72);
  [-0.27, 0.27].forEach((x) => {
    P(g, "s", 0xffffff, x, 2.82, 0.6, 0.22);
    P(g, "s", 0x111111, x, 2.82, 0.8, 0.1);
  });
  P(g, "b", 0x7f1d1d, 0, 2.45, 0.68, 0.35, 0.08, 0.05);
  if (S.s == 2) {
    P(g, "y", hat, 0, 3.6, 0, 0.5, 0.7, 0.5);
    P(g, "s", hat, 0, 4, 0, 0.7, 0.4, 0.7);
  } else if (S.s == 3) {
    P(g, "s", 0x7dd3fc, 0, 2.8, 0.25, 0.68, 0.55, 0.6);
    P(g, "y", hat, 0, 3.7, 0, 0.05, 0.5, 0.05);
  } else if (S.s == 4) {
    P(g, "y", hat, 0, 3.4, 0, 0.5, 0.35, 0.5);
    [0, 1, 2, 3, 4].forEach((i) =>
      P(
        g,
        "c",
        hat,
        Math.cos(i * 1.256) * 0.42,
        3.75,
        Math.sin(i * 1.256) * 0.42,
        0.12,
        0.4,
        0.12,
      ),
    );
  } else if (S.s > 4) {
    const t = SKINS[S.s][4],
      two = (f) => [-1, 1].forEach(f);
    if (t == 1 || t == 10) {
      P(g, "b", hat, 0, 1.6, -0.65, 1.3, 2, 0.1).rotation.x = 0.25;
      two((k) => P(g, "c", hat, k * 0.5, 3.35, 0, 0.2, 0.6, 0.2));
    }
    if (t == 2)
      two(
        (k) =>
          (P(g, "c", hat, k * 0.45, 3.45, 0, 0.17, 0.7, 0.17).rotation.z =
            -k * 0.5),
      );
    if (t == 3)
      two((k) => {
        P(g, "y", body, k * 0.3, 3.65, 0, 0.05, 0.7, 0.05).rotation.z =
          -k * 0.4;
        P(g, "s", hat, k * 0.45, 4.05, 0, 0.17);
      });
    if (t == 4) {
      P(g, "s", hat, 0, 3.05, -0.05, 0.82, 0.55, 0.82);
      P(g, "b", 0xdc2626, 0, 3.65, -0.1, 0.14, 0.5, 0.7);
    }
    if (t == 5) {
      P(g, "y", hat, 0, 3.3, 0, 0.9, 0.1, 0.9);
      P(g, "c", hat, 0, 4, 0, 0.55, 1.4, 0.55);
      P(g, "s", 0xfde047, 0, 3.8, 0.45, 0.13);
    }
    if (t == 6) {
      P(g, "b", hat, 0, 2.82, 0.68, 1.1, 0.28, 0.1);
      P(g, "y", body, 0, 3.35, 0, 0.9, 0.15, 0.9);
      P(g, "y", body, 0, 3.6, 0, 0.45, 0.45, 0.45);
    }
    if (t == 7)
      [-2, -1, 0, 1, 2].forEach((i) =>
        P(g, "c", hat, 0, 3.6 - Math.abs(i) * 0.1, i * 0.25, 0.12, 0.8, 0.12),
      );
    if (t == 8)
      two((k) => {
        P(g, "s", hat, k * 0.5, 3.35, 0, 0.28);
        P(g, "s", hat, k * 0.27, 2.82, 0.55, 0.3, 0.35, 0.2);
      });
    if (t == 9) {
      P(g, "y", hat, 0, 3.75, 0, 0.55, 0.07, 0.55);
      two(
        (k) =>
          (P(
            g,
            "s",
            0xffffff,
            k * 0.9,
            1.9,
            -0.55,
            0.7,
            0.95,
            0.12,
          ).rotation.z = -k * 0.5),
      );
    }
  } else {
    P(g, "s", hat, 0, 3.2, -0.05, 0.75, 0.4, 0.75);
    P(g, "b", hat, 0, 3.05, 0.65, 0.8, 0.1, 0.5);
  }
  const gun = new T.Group();
  gun.position.set(0.75, 1.55, 0.3);
  g.add(gun);
  const w = playing ? st.w : S.w,
    col =
      WEAPONS[w][6] ??
      [0x374151, 0x92400e, 0x111827, 0x22d3ee, 0x78350f, 0x3f6212][w];
  P(
    gun,
    "b",
    col,
    0,
    0,
    0.55,
    0.25,
    0.3,
    WEAPONS[w][8] ?? [1, 1.7, 1.4, 1.5, 2.1, 2.4][w],
  );
  if (w > 5) P(gun, "s", WEAPONS[w][7], 0, 0.05, WEAPONS[w][8] * 0.9, 0.16);
  if (w == 4) {
    P(gun, "b", 0x111827, 0, -0.45, 0.75, 0.18, 0.6, 0.3).rotation.x = -0.4;
    P(gun, "b", 0x92400e, 0, 0, -0.35, 0.22, 0.35, 0.6);
  }
  if (w == 5) {
    P(gun, "y", 0x3f6212, 0, 0.05, 0.55, 0.34, 2.3, 0.34).rotation.x = 1.5708;
    P(gun, "c", 0xdc2626, 0, 0.05, 1.9, 0.28, 0.55, 0.28).rotation.x = 1.5708;
  }
  P(gun, "b", 0x111111, 0, -0.25, 0.2, 0.2, 0.35, 0.2);
  if (w == 1)
    P(gun, "y", 0x111111, 0, 0.05, 1.4, 0.14, 0.6, 0.14).rotation.x = 1.5708;
  if (w == 2) P(gun, "b", 0x4b5563, 0, -0.4, 0.7, 0.18, 0.5, 0.25);
  if (w == 3) P(gun, "s", 0x67e8f9, 0, 0, 1.4, 0.2);
  return { g, legs, x: 0, z: 0 };
}
/* [vie, vitesse, taille, peau, habit, dégâts, pièces] */
const TYPES = {
  norm: [40, 3.6, 1, 0x84cc16, 0x7c3aed, 10, 1],
  run: [24, 6.8, 0.8, 0xa3e635, 0xdc2626, 8, 1],
  big: [170, 2.4, 1.7, 0x4d7c0f, 0x1e3a8a, 22, 4],
  spit: [45, 3, 1, 0x2dd4bf, 0x854d0e, 9, 2],
  boom: [30, 5, 1.05, 0xfb923c, 0x431407, 28, 2],
  tank: [320, 2, 1.55, 0x64748b, 0x1f2937, 28, 6],
  ghost: [50, 4.2, 1.1, 0xe0f2fe, 0x93c5fd, 12, 3],
  split: [90, 3, 1.35, 0xc084fc, 0x581c87, 14, 3],
  mini: [15, 6, 0.55, 0xc084fc, 0x581c87, 6, 0],
};
const BOSSES = [
  ["sir el fani", 0x65a30d, 0x991b1b],
  ["bouché", 0x5eead4, 0xdb2777],
  ["ermano", 0xc4b5fd, 0xf8fafc],
  ["lheureux", 0xb91c1c, 0x1c1917],
  ["tasin", 0x6d28d9, 0x111827],
];
const lit = (m, c) => {
  m.material = new T.MeshBasicMaterial({ color: c });
  return m;
};
function zombieModel(x, z, size, skin, cloth, type, bi) {
  const g = group(x, z);
  g.scale.setScalar(size);
  const legs = [-0.3, 0.3].map((a) =>
    P(g, "y", 0x3f3f46, a, 0.4, 0, 0.2, 0.8, 0.2),
  );
  P(g, "s", cloth, 0, 1.35, 0, 0.65, 0.75, 0.5);
  P(g, "s", skin, 0, 2.45, 0.1, 0.72, 0.65, 0.68);
  P(g, "s", 0xfef9c3, -0.27, 2.6, 0.68, 0.25);
  P(g, "s", 0xfef9c3, 0.28, 2.52, 0.7, 0.17);
  P(g, "s", 0x111111, -0.27, 2.6, 0.91, 0.08);
  P(g, "s", 0x111111, 0.28, 2.52, 0.86, 0.07);
  P(g, "b", 0x3b0764, 0, 2.12, 0.7, 0.5, 0.2, 0.1);
  [-0.14, 0.12].forEach((a) =>
    P(g, "b", 0xffffff, a, 2.19, 0.76, 0.11, 0.12, 0.05),
  );
  [-0.7, 0.7].forEach((a) => {
    P(g, "y", skin, a, 1.65, 0.55, 0.16, 1.1, 0.16).rotation.x = 1.4;
    P(g, "s", skin, a, 1.75, 1.15, 0.22);
  });
  if (type == "spit") P(g, "s", 0x22d3ee, 0, 3.05, 0, 0.35);
  if (type == "boom") {
    P(g, "s", 0xef4444, 0, 1.4, 0.45, 0.4);
    P(g, "y", 0x111111, 0, 3.2, 0, 0.06, 0.5, 0.06);
  }
  if (type == "big") P(g, "y", 0x9ca3af, 0, 3, 0, 0.5, 0.35, 0.5);
  if (type == "run") P(g, "c", 0xdc2626, 0, 3.15, 0, 0.25, 0.6, 0.25);
  if (bi === 0) {
    P(g, "y", 0xfacc15, 0, 3.2, 0, 0.45, 0.4, 0.45);
    P(g, "s", 0xf9a8d4, 0, 2, 0.85, 0.2);
  }
  if (bi === 1) {
    P(g, "s", 0xe5e7eb, 0, 3.05, -0.1, 0.75, 0.45, 0.75);
    P(g, "s", 0xe5e7eb, 0, 3.55, -0.2, 0.35);
    [-0.27, 0.27].forEach((a) =>
      P(g, "b", 0x111111, a, 2.75, 0.93, 0.4, 0.06, 0.04),
    );
  }
  if (bi === 2) {
    P(g, "s", 0xf472b6, 0, 3.15, 0, 0.6, 0.45, 0.6);
    [-0.3, 0, 0.3].forEach((a) => P(g, "s", 0xec4899, a, 3.4, 0.1, 0.22));
  }
  if (type == "tank") {
    [-0.75, 0.75].forEach((a) => {
      P(g, "s", 0x9ca3af, a, 1.9, 0, 0.45);
      P(g, "c", 0xe5e7eb, a, 2.45, 0, 0.18, 0.7, 0.18);
    });
    P(g, "b", 0x374151, 0, 1.35, 0.45, 1, 0.9, 0.2);
  }
  if (type == "split")
    [-0.45, 0.45].forEach((a) => P(g, "s", skin, a, 2.9, -0.1, 0.35));
  if (type == "ghost")
    g.traverse((m) => {
      if (m.material) {
        m.material = m.material.clone();
        m.material.transparent = true;
        m.material.opacity = 0.5;
      }
    });
  if (type == "boss") {
    [-0.45, 0.45].forEach((a) => {
      P(g, "c", 0x1c1917, a * 1.3, 3.35, 0, 0.2, 1, 0.2).rotation.z = -a;
      lit(P(g, "s", 0, a * 0.6, 2.58, 0.98, 0.12), 0xff1111);
    });
    [-1, 1].forEach((a) => {
      P(g, "s", 0x374151, a * 0.75, 1.95, 0, 0.45);
      [0, 1, 2].forEach(
        (i) =>
          (P(
            g,
            "c",
            0xd1d5db,
            a * (0.7 + i * 0.15),
            2.45 - i * 0.2,
            -0.2 + i * 0.1,
            0.1,
            0.6,
            0.1,
          ).rotation.z = -a * (0.3 + i * 0.35)),
      );
    });
    const ring = lit(P(g, "y", 0, 0, 0.05, 0, 1.5, 0.03, 1.5), skin);
    ring.material.transparent = true;
    ring.material.opacity = 0.3;
    if (bi == 4)
      for (let i = 0; i < 8; i++) {
        const d = i < 4 ? -1 : 1,
          l = P(
            g,
            "y",
            0x111827,
            d * 1.15,
            1,
            (i % 4) * 0.4 - 0.6,
            0.09,
            1.9,
            0.09,
          );
        l.rotation.z = d * 1;
      }
  }
  return { g, legs };
}
/* état */
let pl = null,
  zombies = [],
  shots = [],
  bad = [],
  parts = [],
  drops = [],
  queue = [],
  playing = false,
  paused = false,
  choosing = false,
  admin = false,
  god = false;
let st,
  wave = 0,
  kills = 0,
  earned = 0,
  spawnT = 0,
  fireT = 0,
  dashT = 0,
  dashCd = 0,
  inv = 0,
  note = 0,
  time = 0,
  shake = 0,
  freeze = 0,
  keys = {},
  joy = null,
  aim = 0;
function say(t, d = 1.6) {
  $("msg").textContent = t;
  note = d;
}
function burst(x, y, z, c, n, v = 7) {
  for (let i = 0; i < n; i++) {
    const m = P(scene, "s", c, x, y, z, rnd(0.12, 0.38));
    parts.push({
      m,
      vx: rnd(-v, v),
      vy: rnd(2, v + 3),
      vz: rnd(-v, v),
      life: rnd(0.4, 0.9),
    });
  }
}
function clearAll() {
  timers = {};
  [
    zombies,
    shots,
    bad,
    parts,
    drops,
    gear,
    turrets,
    mines,
    falls,
    fx,
    barrels,
    pools,
  ].forEach((l) => {
    l.forEach((o) => scene.remove(o.g || o.m));
    l.length = 0;
  });
  queue = [];
}
function newWave() {
  wave++;
  floor.material.color.set(
    terrainJeu?.sol ??
      [0x3f7d45, 0x9a7b4f, 0xcbd5e1, 0x5b4b6e, 0x7f3b2f][
        (((wave - 1) / 5) | 0) % 5
      ],
  );
  const n = 6 + wave * 3;
  queue = [];
  for (let i = 0; i < n; i++) {
    const r = Math.random();
    queue.push(
      wave > 6 && r < 0.07
        ? "tank"
        : wave > 4 && r < 0.13
          ? "ghost"
          : wave > 3 && r < 0.19
            ? "split"
            : wave > 5 && r < 0.25
              ? "boom"
              : wave > 3 && r < 0.22
                ? "big"
                : wave > 2 && r < 0.36
                  ? "spit"
                  : wave > 1 && r < 0.6
                    ? "run"
                    : "norm",
    );
  }
  if (wave % 5 == 0) queue.push("boss");
  spawnBarrels();
  say(wave % 5 == 0 ? "BOSS, vague " + wave + " !" : "Vague " + wave);
  tone(150, 0.5, 450, "sawtooth");
  spawnT = 1.2;
}
function spawn(type) {
  let a, x, z;
  do {
    a = rnd(0, 6.28);
    x = Math.cos(a) * (R - 1.5);
    z = Math.sin(a) * (R - 1.5);
  } while (Math.hypot(x - pl.x, z - pl.z) < 14);
  let o;
  if (type == "boss") {
    const bi = (wave / 5 - 1) % 5,
      [name, skin, cloth] = BOSSES[bi],
      hp = ((600 * wave) / 5) * (1 + wave / 20);
    o = {
      ...zombieModel(x, z, 4, skin, cloth, type, bi),
      size: 4,
      type,
      bi,
      name,
      hp,
      max: hp,
      sp: 2.8,
      r: 2.6,
      dmg: 25,
      coin: 50 + wave * 4,
      skin,
      atk: 3,
    };
  } else {
    const elite = wave > 2 && type != "mini" && Math.random() < 0.07,
      [hp, sp, sz, skin, cloth, dmg, coin] = TYPES[type],
      size = sz * (elite ? 1.35 : 1),
      h = hp * (1 + wave * 0.12) * (elite ? 3 : 1);
    o = {
      ...zombieModel(x, z, size, skin, cloth, type),
      size,
      elite,
      type,
      hp: h,
      max: h,
      sp: sp * (1 + Math.min(0.4, wave * 0.02)) * rnd(0.9, 1.1),
      r: 0.65 * size,
      dmg,
      coin,
      skin,
      atk: rnd(1, 3),
    };
  }
  o.x = x;
  o.z = z;
  o.hit = 0;
  o.slow = 0;
  o.saw = 0;
  if (o.elite) lit(P(o.g, "y", 0, 0, 3.55, 0, 0.45, 0.18, 0.45), 0xfacc15);
  zombies.push(o);
  burst(x, 0.3, z, 0x5b3a1a, 8, 4);
  tone(rnd(70, 130), 0.35, 50, "sawtooth", 0.05);
  return o;
}
function hurt(d) {
  if (inv > 0 || god || dashT > 0) return;
  if (st.g.shield && st.shieldT <= 0) {
    st.shieldT = 11 - st.g.shield * 1.5;
    inv = 0.8;
    burst(pl.x, 1.5, pl.z, 0x38bdf8, 20, 8);
    tone(700, 0.3, 1400, "sine", 0.1);
    return;
  }
  st.hp -= d;
  inv = 0.7;
  shake = 0.35;
  tone(200, 0.25, 70, "sawtooth", 0.1);
}
function enemyShot(x, z, a, v, dmg) {
  const m = P(scene, "s", 0xbef264, x, 1.6, z, 0.4);
  bad.push({ m, vx: Math.sin(a) * v, vz: Math.cos(a) * v, life: 4, dmg });
}
function damage(o, d) {
  o.hp -= d;
  o.hit = 0.12;
  if (o.hp > 0 || o.dead) return;
  o.dead = true;
  kills++;
  combo++;
  comboT = 2.5;
  earned += Math.round(o.coin * (1 + ((combo / 10) | 0) * 0.5) * st.greed);
  st.ult = Math.min(100, st.ult + 2.5 * st.ultk);
  if (o.elite) {
    drop(o.x, o.z, "chest");
  }
  if (o.type == "split")
    for (let i = 0; i < 3; i++) {
      const m = spawn("mini");
      m.x = o.x + rnd(-1, 1);
      m.z = o.z + rnd(-1, 1);
    }
  scene.remove(o.g);
  burst(o.x, 1.5, o.z, o.skin, o.type == "boss" ? 60 : 14);
  tone(
    o.type == "boss" ? 80 : 320,
    o.type == "boss" ? 1 : 0.12,
    o.type == "boss" ? 30 : 120,
  );
  if (st.vamp) st.hp = Math.min(st.max, st.hp + st.vamp);
  if (o.type == "boom") explode(o.x, o.z, 5, 60, true);
  if (o.type == "boss") {
    say("Boss vaincu ! +" + o.coin + " pièces");
    for (let i = 0; i < 4; i++)
      drop(o.x + rnd(-3, 3), o.z + rnd(-3, 3), "heart");
  } else if (Math.random() < 0.07)
    drop(o.x, o.z, ["heart", "heart", "bomb", "ice"][(Math.random() * 4) | 0]);
}
function explode(x, z, r, d, foe) {
    window.MathV7?.effet?.("explosion");
  noise(0.7, 700, 0.5);
  burst(x, 1, z, 0xff7a18, 24, 10);
  burst(x, 1, z, 0xfde047, 12, 8);
  tone(90, 0.6, 25, "sawtooth", 0.14);
  shake = 0.4;
  zombies.forEach((o) => {
    if (!o.dead && Math.hypot(o.x - x, o.z - z) < r) damage(o, d);
  });
  if (foe && Math.hypot(pl.x - x, pl.z - z) < r * 0.8) hurt(18);
}
function drop(x, z, kind) {
  const g = group(x, z);
  if (kind == "heart") {
    [-0.25, 0.25].forEach((a) => P(g, "s", 0xf43f5e, a, 1.2, 0, 0.35));
    P(g, "c", 0xf43f5e, 0, 0.75, 0, 0.56, 0.7, 0.4).rotation.x = Math.PI;
  }
  if (kind == "chest") {
    P(g, "b", 0xb45309, 0, 0.7, 0, 1.2, 0.9, 0.8);
    P(g, "b", 0xfacc15, 0, 1.15, 0, 1.3, 0.2, 0.9);
    P(g, "b", 0xfacc15, 0, 0.7, 0.42, 0.25, 0.35, 0.1);
  }
  if (kind == "bomb") {
    P(g, "s", 0x111827, 0, 1, 0, 0.55);
    P(g, "s", 0xff8800, 0.2, 1.65, 0, 0.15);
  }
  if (kind == "ice") {
    P(g, "b", 0x67e8f9, 0, 1, 0, 0.8).rotation.set(0.7, 0.7, 0);
  }
  drops.push({ g, kind, x, z, life: 14 });
}
/* améliorations entre les vagues */
const GN = {
  saw: "Scies tournantes",
  drone: "Drones tueurs",
  rocket: "Lance-missiles",
  bolt: "Foudre en chaîne",
  mine: "Mines",
  fire: "Cercle de feu",
  frost: "Onde de givre",
  meteor: "Pluie de météores",
  turret: "Tourelle",
  rang: "Boomerangs",
  poison: "Flaques toxiques",
  laser: "Laser tournant",
  robot: "Robot compagnon",
  shield: "Bouclier d’énergie",
};
const UPS = [
  ...Object.keys(GN).map((k) => [GN[k], () => st.g[k]++, k]),
  [
    "Kalach pour cette partie",
    () => {
      st.w = 4;
      reset();
    },
  ],
  [
    "Bazooka pour cette partie",
    () => {
      st.w = 5;
      reset();
    },
  ],
  ["Dégâts +25 %", () => (st.dmg *= 1.25)],
  ["Tir plus rapide", () => (st.rate *= 0.82)],
  [
    "Vie max +30 et soin",
    () => {
      st.max += 30;
      st.hp = st.max;
    },
  ],
  ["Vitesse +12 %", () => (st.speed *= 1.12)],
  ["Une balle de plus", () => st.multi++],
  ["Balles perçantes", () => st.pierce++],
  ["Soin à chaque zombie", () => (st.vamp += 1.5)],
  ["dash plus souvent", () => (st.dash *= 0.7)],
  ["Balles explosives", () => st.boom++],
  ["Coups critiques", () => (st.crit += 0.12)],
  ["Régénération", () => (st.regen += 1.2)],
  ["Pièces +50 %", () => (st.greed += 0.5)],
  ["Frappe orbitale plus vite", () => (st.ultk += 0.6)],
  ["Seconde vie", () => st.revive++],
  ["Balles géantes", () => st.big++],
];
function choose() {
  choosing = true;
  keys = {};
  joy = null;
  const list = [...UPS.keys()]
    .filter((i) => !UPS[i][2] || st.g[UPS[i][2]] < 5)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  $("menu").innerHTML =
    `<div class="box"><h2>Vague ${wave} terminée !</h2><p>Choisis une amélioration</p>${list
      .map(
        (i) =>
          `<button class="card" data-a="up:${i}">${UPS[i][0]}${
            UPS[i][2] ? " (niveau " + (st.g[UPS[i][2]] + 1) + ")" : ""
          }</button>`,
      )
      .join("")}</div>`;
  $("menu").style.display = "block";
}
/* gadgets */
let pools = [],
  gear = [],
  timers = {},
  turrets = [],
  mines = [],
  falls = [],
  fx = [],
  barrels = [],
  combo = 0,
  comboT = 0;
const nearest = (x, z, max = 26) => {
  let b = null,
    d = max;
  zombies.forEach((o) => {
    const q = Math.hypot(o.x - x, o.z - z);
    if (!o.dead && q < d) {
      d = q;
      b = o;
    }
  });
  return b;
};
const any = () => {
  const l = zombies.filter((o) => !o.dead);
  return l[(Math.random() * l.length) | 0];
};
function fire(x, z, a, dmg, o = {}) {
  const m = P(
    scene,
    "s",
    o.rocket ? 0xef4444 : 0xfde047,
    x,
    1.6,
    z,
    o.rocket ? 0.35 : 0.18,
    o.rocket ? 0.35 : 0.18,
    o.rocket ? 1 : 0.45,
  );
  m.rotation.y = a;
  shots.push({
    m,
    vx: Math.sin(a) * 34,
    vz: Math.cos(a) * 34,
    life: 0.9,
    dmg,
    pierce: 0,
    seen: new Set(),
    ...o,
  });
}
function every(k, t, dt) {
  timers[k] = (timers[k] ?? 1) - dt;
  if (timers[k] < 0) {
    timers[k] = t;
    return true;
  }
  return false;
}
function beam(x1, z1, x2, z2, c) {
  const m = lit(
    P(
      scene,
      "b",
      0,
      (x1 + x2) / 2,
      1.8,
      (z1 + z2) / 2,
      0.18,
      0.18,
      Math.hypot(x2 - x1, z2 - z1),
    ),
    c,
  );
  m.rotation.y = Math.atan2(x2 - x1, z2 - z1);
  fx.push({ m, life: 0.12 });
}
function meteor(x, z) {
  const m = lit(P(scene, "s", 0, x, 18, z, 0.9), 0xff6a00);
  falls.push({ m, x, z, y: 18 });
}
function orbit(kind, n) {
  while (gear.filter((g) => g.kind == kind).length < n) {
    const g = group(0, 0);
    if (kind == "saw") {
      P(g, "y", 0xd1d5db, 0, 0, 0, 0.9, 0.14, 0.9);
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        P(
          g,
          "c",
          0xf8fafc,
          Math.cos(a),
          0,
          Math.sin(a),
          0.18,
          0.45,
          0.18,
        ).rotation.set(0, -a, -1.5708);
      }
      P(g, "y", 0xdc2626, 0, 0.02, 0, 0.25, 0.2, 0.25);
    } else if (kind == "drone") {
      P(g, "b", 0x334155, 0, 0, 0, 0.8, 0.3, 0.8);
      lit(P(g, "s", 0, 0, -0.1, 0.4, 0.16), 0xff2222);
      [-0.6, 0.6].forEach((a) =>
        [-0.6, 0.6].forEach((b) =>
          P(g, "y", 0x94a3b8, a, 0.2, b, 0.35, 0.04, 0.35),
        ),
      );
    } else {
      P(g, "s", 0xff6a00, 0, 0, 0, 0.35);
    }
    gear.push({ g, kind });
  }
  return gear.filter((g) => g.kind == kind);
}
function gadgets(dt) {
  const G = st.g,
    D = st.dmg;
  if (G.saw)
    orbit("saw", G.saw + 1).forEach((s, i, l) => {
      const a = time * 3.2 + (i * 6.283) / l.length,
        x = pl.x + Math.cos(a) * 3.6,
        z = pl.z + Math.sin(a) * 3.6;
      s.g.position.set(x, 1.3, z);
      s.g.rotation.y = time * 20;
      zombies.forEach((o) => {
        if (!o.dead && o.saw <= 0 && Math.hypot(o.x - x, o.z - z) < o.r + 1) {
          o.saw = 0.35;
          noise(0.08, 5000, 0.1);
          burst(o.x, 1.5, o.z, o.skin, 3, 5);
          damage(o, (18 + G.saw * 6) * D);
        }
      });
    });
  if (G.drone) {
    orbit("drone", G.drone).forEach((s, i, l) => {
      const a = -time + (i * 6.283) / l.length;
      s.g.position.set(
        pl.x + Math.cos(a) * 2.4,
        4 + Math.sin(time * 4 + i) * 0.3,
        pl.z + Math.sin(a) * 2.4,
      );
    });
    if (every("drone", 0.55, dt))
      gear
        .filter((g) => g.kind == "drone")
        .forEach((s) => {
          const p = s.g.position,
            o = nearest(p.x, p.z, 18);
          if (o) {
            beam(p.x, p.z, o.x, o.z, 0xff3333);
            tone(1200, 0.06, 400, "square", 0.02);
            damage(o, 14 * D);
          }
        });
  }
  if (G.fire)
    orbit("fire", 14).forEach((s, i) => {
      const a = time + i * 0.449,
        r = 2.6 + G.fire * 0.4;
      s.g.position.set(pl.x + Math.cos(a) * r, 0.4, pl.z + Math.sin(a) * r);
      s.g.scale.setScalar(rnd(0.6, 1.5));
      if (!i && every("fire", 0.3, dt))
        zombies.forEach((o) => {
          if (Math.hypot(o.x - pl.x, o.z - pl.z) < r + o.r)
            damage(o, 6 * G.fire * D);
        });
    });
  if (G.rocket && every("rocket", 3.4 - G.rocket * 0.45, dt)) {
    const o = any();
    if (o) {
      fire(pl.x, pl.z, Math.atan2(o.x - pl.x, o.z - pl.z), 55 * D, {
        rocket: true,
      });
      gunSound(5);
    }
  }
  if (G.bolt && every("bolt", 2.4, dt)) {
    let x = pl.x,
      z = pl.z;
    const done = new Set();
    for (let i = 0; i < G.bolt + 2; i++) {
      let b = null,
        d = 12;
      zombies.forEach((o) => {
        const q = Math.hypot(o.x - x, o.z - z);
        if (!o.dead && !done.has(o) && q < d) {
          d = q;
          b = o;
        }
      });
      if (!b) break;
      done.add(b);
      beam(x, z, b.x, b.z, 0x67e8f9);
      x = b.x;
      z = b.z;
      damage(b, 35 * D);
    }
    if (done.size) tone(2000, 0.2, 80, "sawtooth", 0.08);
  }
  if (G.mine && every("mine", 3.2 - G.mine * 0.4, dt)) {
    const g = group(pl.x, pl.z);
    P(g, "y", 0x1f2937, 0, 0.2, 0, 0.7, 0.35, 0.7);
    lit(P(g, "s", 0, 0, 0.45, 0, 0.18), 0xff2222);
    mines.push({ g });
  }
  mines = mines.filter((m) => {
    const p = m.g.position;
    if (
      !zombies.some(
        (o) => !o.dead && Math.hypot(o.x - p.x, o.z - p.z) < o.r + 0.8,
      )
    )
      return true;
    scene.remove(m.g);
    explode(p.x, p.z, 4, 70 * D);
    return false;
  });
  if (G.frost && every("frost", 9 - G.frost, dt)) {
    burst(pl.x, 0.5, pl.z, 0x9be8ff, 40, 16);
    tone(900, 0.6, 200, "sine", 0.12);
    zombies.forEach((o) => {
      if (Math.hypot(o.x - pl.x, o.z - pl.z) < 12) {
        o.slow = 2 + G.frost * 0.5;
        damage(o, 8 * D);
      }
    });
  }
  if (G.meteor && every("meteor", 4.5 - G.meteor * 0.6, dt)) {
    const o = any();
    if (o) meteor(o.x, o.z);
  }
  if (G.turret && every("turret", 11, dt)) {
    const g = group(pl.x, pl.z);
    P(g, "y", 0x475569, 0, 0.6, 0, 0.7, 1.2, 0.7);
    const h = new T.Group();
    h.position.y = 1.5;
    g.add(h);
    P(h, "b", 0x16a34a, 0, 0, 0, 1, 0.6, 1);
    P(h, "y", 0x111111, 0, 0, 0.9, 0.15, 1.2, 0.15).rotation.x = 1.5708;
    turrets.push({ g, h, life: 5 + G.turret * 2, t: 0 });
  }
  turrets = turrets.filter((u) => {
    const p = u.g.position,
      o = nearest(p.x, p.z, 20);
    u.life -= dt;
    u.t -= dt;
    if (o) {
      const a = Math.atan2(o.x - p.x, o.z - p.z);
      u.h.rotation.y = a;
      if (u.t < 0) {
        u.t = 0.22;
        fire(p.x, p.z, a, 12 * D);
        gunSound(2);
      }
    }
    if (u.life < 0) {
      scene.remove(u.g);
      return false;
    }
    return true;
  });
  falls = falls.filter((f) => {
    f.y -= 30 * dt;
    f.m.position.y = f.y;
    if (f.y > 0) return true;
    scene.remove(f.m);
    explode(f.x, f.z, 4.5, 90 * D);
    return false;
  });
}
function more(dt) {
  const G = st.g,
    D = st.dmg,
    hit = (x, z, r, d) =>
      zombies.forEach((o) => {
        if (!o.dead && Math.hypot(o.x - x, o.z - z) < o.r + r) damage(o, d);
      });
  st.hp = Math.min(st.max, st.hp + st.regen * dt);
  st.shieldT -= dt;
  if (G.rang)
    orbit("rang", G.rang).forEach((s, i, l) => {
      if (!s.g.children.length) {
        P(s.g, "b", 0xf59e0b, 0.35, 0, 0, 1.1, 0.15, 0.3);
        P(s.g, "b", 0xf59e0b, 0, 0, 0.35, 0.3, 0.15, 1.1);
      }
      const a = time * 2 + (i * 6.283) / l.length,
        r = 2 + Math.abs(Math.sin(time * 2.2 + i)) * 8,
        x = pl.x + Math.cos(a) * r,
        z = pl.z + Math.sin(a) * r;
      s.g.position.set(x, 1.5, z);
      s.g.rotation.y = time * 18;
      hit(x, z, 0.8, 45 * D * dt * 3);
    });
  if (G.poison) {
    if (every("poison", 2.2, dt)) {
      const g = group(pl.x, pl.z);
      lit(
        P(g, "y", 0, 0, 0.08, 0, 2 + G.poison * 0.3, 0.08, 2 + G.poison * 0.3),
        0x65a30d,
      );
      turrets.length;
      pools.push({ g, life: 4 });
    }
  }
  pools = pools.filter((q) => {
    q.life -= dt;
    const p = q.g.position;
    hit(p.x, p.z, 2 + G.poison * 0.3, (10 + G.poison * 8) * D * dt);
    if (q.life < 0) {
      scene.remove(q.g);
      return false;
    }
    return true;
  });
  if (G.laser)
    orbit("laser", 1).forEach((s) => {
      const len = 5 + G.laser * 1.5;
      if (!s.beam) {
        s.beam = lit(P(s.g, "b", 0, 0, 0, 0.5, 0.18, 0.18, 1), 0xff0055);
      }
      s.beam.scale.z = len;
      s.beam.position.z = len / 2;
      const a = time * 1.8;
      s.g.position.set(pl.x, 1.4, pl.z);
      s.g.rotation.y = a;
      for (let r = 1; r < len; r += 1.2)
        hit(
          pl.x + Math.sin(a) * r,
          pl.z + Math.cos(a) * r,
          0.2,
          (8 + G.laser * 5) * D * dt,
        );
    });
  if (G.robot)
    orbit("robot", 1).forEach((s) => {
      const g = s.g;
      if (!g.children.length) {
        P(g, "b", 0x60a5fa, 0, 1, 0, 0.9, 1, 0.7);
        P(g, "b", 0x93c5fd, 0, 1.9, 0, 0.7, 0.6, 0.6);
        lit(P(g, "b", 0, 0, 1.95, 0.32, 0.5, 0.14, 0.05), 0xfde047);
        g.position.set(pl.x, 0, pl.z);
      }
      g.position.x += (pl.x - 2.5 - g.position.x) * dt * 4;
      g.position.z += (pl.z + 1.5 - g.position.z) * dt * 4;
      const o = nearest(g.position.x, g.position.z, 20);
      if (o) {
        const a = Math.atan2(o.x - g.position.x, o.z - g.position.z);
        g.rotation.y = a;
        if (every("robot", 0.7 - G.robot * 0.1, dt))
          fire(g.position.x, g.position.z, a, (10 + G.robot * 6) * D);
      }
    });
}
function ultimate() {
  if (!playing || paused || choosing || st.ult < 100) return;
  st.ult = 0;
  shake = 0.8;
  say("FRAPPE ORBITALE !");
  tone(60, 1.4, 600, "sawtooth", 0.2);
  for (let i = 0; i < 16; i++) {
    const o = i < 10 && any();
    meteor(o ? o.x : rnd(-18, 18), o ? o.z : rnd(-18, 18));
  }
}
function spawnBarrels() {
  while (barrels.length < 5) {
    const a = rnd(0, 6.28),
      r = rnd(6, R - 4),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      g = group(x, z);
    P(g, "y", 0xdc2626, 0, 0.9, 0, 0.8, 1.8, 0.8);
    [0.4, 1.4].forEach((y) => P(g, "y", 0xfacc15, 0, y, 0, 0.85, 0.15, 0.85));
    barrels.push({ g, x, z });
  }
}
function menu(title) {
  const list = (arr, own, cur, k) =>
    arr
      .map((v, i) =>
        k === "s" && !skinDisponible(arr, i)
          ? ""
          : `<div class="r"><span>${v[0]}</span><button class="${
              cur == i ? "on" : ""
            }" data-a="${k}:${i}">${
              cur == i
                ? "Équipé"
                : own.includes(i)
                  ? "Équiper"
                  : v[1] + " pièces"
            }</button></div>`,
      )
      .join("");
  $("menu").innerHTML = `<div class="box"><h1>${
    title || "Survie aux zombies"
  }</h1><p>${S.coins} pièces. Record : vague ${
    S.best
  }</p><button class="on" data-a="play">Jouer</button><p>Flèches ou ZQSD pour bouger, Espace pour la dash. Sur téléphone, glisse le doigt.<br>Le tir est automatique.</p><h3>Armes</h3>${list(
    WEAPONS,
    S.ow,
    S.w,
    "w",
  )}<h3>Personnages</h3>${list(
    SKINS,
    S.os,
    S.s,
    "s",
  )}<p><button data-a="mute">${
    mute ? "Son coupé" : "Son activé"
  }</button></p></div>`;
  const boite = $("menu").querySelector(".box");
  const son = boite.lastElementChild;
  son.remove();
  organiserMenu(boite);
  boite.append(son);
  $("menu").style.display = "block";
}
function reset() {
  if (pl) scene.remove(pl.g);
  pl = hero();
}
let convoi;
MathV7.option("Escorter le convoi", () => {
  if (playing)
    return MathV7.notice("Termine la manche avant de lancer une escorte.");
  start();
  const camion = P(scene, "b", 0xf4af42, pl.x, 0.7, pl.z, 1.8, 1.3, 2.4);
  P(camion, "b", 0x335273, 0, 0.6, -0.17, 0.8, 0.45, 0.45);
  convoi = { camion, hp: 100, temps: 60 };
  MathV7.notice("Protège le camion pendant une minute.");
});
function start() {
  audio();
  clearAll();
  st = {
    w: S.w,
    ult: 0,
    crit: 0.08,
    g: Object.fromEntries(Object.keys(GN).map((k) => [k, 0])),
    hp: 100,
    max: 100,
    dmg: 1,
    rate: 1,
    speed: 8.5,
    multi: 0,
    pierce: 0,
    vamp: 0,
    dash: 2.5,
    boom: 0,
    regen: 0,
    greed: 1,
    ultk: 1,
    revive: 0,
    big: 0,
    shieldT: 0,
  };
  playing = true;
  reset();
  combo = 0;
  wave = kills = earned = inv = dashT = dashCd = freeze = 0;
  playing = true;
  choosing = false;
  keys = {};
  joy = null;
  $("menu").style.display = "none";
  $("hud").style.display = "block";
  $("ult").style.display = "block";
  $("dash").style.display = "ontouchstart" in window ? "block" : "none";
  newWave();
}
function over() {
  if (convoi) {
    scene.remove(convoi.camion);
    convoi = null;
  }
  playing = false;
  S.coins += earned;
  S.best = Math.max(S.best, wave);
  save();
  $("hud").style.display =
    $("dash").style.display =
    $("ult").style.display =
      "none";
  menu(`Tu as tenu ${wave} vague(s) : ${kills} zombies, +${earned} pièces`);
  $("menu").scrollTop = 0;
}
function adminMenu() {
  return; /* Ancien panneau admin désactivé */
  paused = true;
  keys = {};
  $("menu").style.display = "block";
  $("menu").innerHTML =
    '<div class="box"><h2>Mode admin</h2>' +
    (admin
      ? [
          ["god", "Invincible : " + (god ? "oui" : "non")],
          ["money", "+1000 pièces"],
          ["next", "Vague suivante"],
          ["all", "Toutes les inventions"],
          ["bossw", "Aller au boss"],
          ["close", "Fermer"],
        ]
          .map(([a, n]) => `<button data-a="${a}">${n}</button>`)
          .join("")
      : '<input id="code" type="password" maxlength="4" inputmode="numeric"><button data-a="ok">Valider</button><button data-a="close">Fermer</button>') +
    "</div>";
}
function closeAdmin() {
  paused = false;
  if (choosing) choose();
  else if (playing) $("menu").style.display = "none";
  else menu();
}
function login() { return; }
$("menu").onclick = (e) => {
  const d = e.target.dataset.a;
  if (!d) return;
  e.target.blur();
  const [a, v] = d.split(":"),
    i = +v;
  if (a == "play") return start();
  if (a == "mute") {
    mute = !mute;
    return menu();
  }
  if (a == "up") {
    UPS[i][1]();
    choosing = false;
    $("menu").style.display = "none";
    return newWave();
  }
  if (a === "s" && !skinDisponible(SKINS, i)) return;
  if (a == "w" || a == "s") {
    const own = a == "w" ? S.ow : S.os,
      cost = (a == "w" ? WEAPONS : SKINS)[i][1];
    if (!own.includes(i)) {
      if (S.coins < cost) return say("Pas assez de pièces");
      S.coins -= cost;
      own.push(i);
    }
    S[a] = i;
    save();
    reset();
    const top = $("menu").scrollTop;
    menu();
    $("menu").scrollTop = top;
  }
  if (a == "ok") return login();
  if (a == "close") return closeAdmin();
  if (a == "god") {
    god = !god;
    adminMenu();
  }
  if (a == "all" && playing) {
    for (const k in st.g) st.g[k] = 3;
    st.ult = 100;
    say("Inventions activées");
  }
  if (a == "money") {
    S.coins += 1000;
    save();
    say("+1000 pièces");
  }
  if ((a == "next" || a == "bossw") && playing) {
    clearAll();
    if (a == "bossw") wave = Math.ceil((wave + 1) / 5) * 5 - 1;
    choosing = false;
    paused = false;
    $("menu").style.display = "none";
    newWave();
  }
};
$("ult").onclick = (e) => {
  e.target.blur();
  ultimate();
};
function dash() {
  if (playing && !paused && !choosing && dashCd <= 0) {
    dashT = 0.2;
    dashCd = st.dash;
    tone(500, 0.2, 900, "sine");
  }
}
onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (false) return;
  if (e.target.tagName == "INPUT") {
    if (k == "enter") login();
    return;
  }
  if (k == " " || k.startsWith("arrow")) e.preventDefault();
  keys[k] = true;
  if (k == " ") dash();
  if (k == "e") ultimate();
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => (keys = {});
const el = ren.domElement;
el.onpointerdown = (e) => (joy = { x: e.clientX, y: e.clientY, dx: 0, dz: 0 });
el.onpointermove = (e) => {
  if (joy) {
    const dx = e.clientX - joy.x,
      dz = e.clientY - joy.y,
      d = Math.max(40, Math.hypot(dx, dz));
    joy.dx = dx / d;
    joy.dz = dz / d;
  }
};
el.onpointerup = el.onpointercancel = el.onpointerleave = () => (joy = null);
$("dash").onpointerdown = (e) => {
  e.preventDefault();
  dash();
};
function update(dt) {
  /* joueur */
  let dx =
      (keys.arrowright || keys.d ? 1 : 0) -
      (keys.arrowleft || keys.q || keys.a ? 1 : 0),
    dz =
      (keys.arrowdown || keys.s ? 1 : 0) -
      (keys.arrowup || keys.z || keys.w ? 1 : 0);
  if (joy && !dx && !dz) {
    dx = joy.dx;
    dz = joy.dz;
  }
  const len = Math.max(1, Math.hypot(dx, dz)),
    v = st.speed * (dashT > 0 ? 3.5 : 1);
  pl.x += (dx / len) * v * dt;
  pl.z += (dz / len) * v * dt;
  blocked(pl, 0.8);
  dashT -= dt;
  dashCd -= dt;
  inv -= dt;
  freeze -= dt;
  fireT -= dt;
  let near = null,
    nd = 26;
  zombies.forEach((o) => {
    const d = Math.hypot(o.x - pl.x, o.z - pl.z);
    if (d < nd) {
      nd = d;
      near = o;
    }
  });
  if (near) aim = Math.atan2(near.x - pl.x, near.z - pl.z);
  else if (dx || dz) aim = Math.atan2(dx, dz);
  pl.g.position.set(pl.x, 0, pl.z);
  pl.g.rotation.y = aim;
  pl.legs.forEach(
    (l, i) =>
      (l.rotation.x = dx || dz ? Math.sin(time * 14 + i * 3.14) * 0.7 : 0),
  );
  pl.g.visible = inv <= 0 || ((time * 16) | 0) % 2 == 0;
  if (near && fireT <= 0) {
    const [, , rate, dmg, count, spread, , bc, , , ex = {}] = WEAPONS[st.w],
      n = count + st.multi;
    fireT = rate * st.rate;
    for (let i = 0; i < n; i++) {
      const a =
        aim +
        (n > 1
          ? (i / (n - 1) - 0.5) * Math.max(spread, 0.07 * (n - 1))
          : rnd(-spread, spread) / 2);
      const m = P(
        scene,
        "s",
        bc ?? (st.w == 3 ? 0x67e8f9 : st.w == 5 ? 0xef4444 : 0xfde047),
        pl.x + Math.sin(a),
        1.6,
        pl.z + Math.cos(a),
        st.w == 5 ? 0.35 : 0.18,
        st.w == 5 ? 0.35 : 0.18,
        st.w == 3 ? 1.4 : 0.45,
      );
      m.rotation.y = a;
      shots.push({
        m,
        vx: Math.sin(a) * 34,
        vz: Math.cos(a) * 34,
        life: st.w == 1 ? 0.45 : 0.9,
        dmg: dmg * st.dmg,
        pierce: st.pierce + (st.w == 3 ? 3 : 0),
        rocket: st.w == 5,
        seen: new Set(),
        ...ex,
        pierce: st.pierce + (st.w == 3 ? 3 : 0) + (ex.pierce || 0),
      });
      if (st.big) m.scale.multiplyScalar(1 + st.big * 0.5);
    }
    gunSound(WEAPONS[st.w][9] ?? st.w);
  }
  /* balles */
  shots = shots.filter((b) => {
    const p = b.m.position;
    p.x += b.vx * dt;
    p.z += b.vz * dt;
    b.life -= dt;
    let u,
      gone =
        b.life < 0 ||
        solids.some((s) => Math.hypot(p.x - s.x, p.z - s.z) < s.r);
    for (const o of zombies) {
      if (gone) break;
      if (
        o.dead ||
        b.seen.has(o) ||
        Math.hypot(
          p.x -
            o.x -
            b.vx *
              dt *
              (u = Math.max(
                0,
                Math.min(
                  1,
                  (((p.x - o.x) * b.vx + (p.z - o.z) * b.vz) * dt) /
                    ((b.vx * b.vx + b.vz * b.vz) * dt * dt || 1),
                ),
              )),
          p.z - o.z - b.vz * dt * u,
        ) >
          o.r + 0.35 + st.big * 0.3
      )
        continue;
      b.seen.add(o);
      if (b.slow) o.slow = 2;
      if (b.burn) o.burn = 2;
      const c = Math.random() < st.crit;
      damage(o, b.dmg * (c ? 2.5 : 1));
      burst(p.x, 1.6, p.z, c ? 0xfde047 : o.skin, c ? 7 : 2, c ? 8 : 4);
      if (o.type != "boss") {
        o.x += b.vx * 0.012;
        o.z += b.vz * 0.012;
      }
      if (st.boom && Math.random() < 0.18 * st.boom)
        explode(p.x, p.z, 3.5, b.dmg);
      if (b.pierce-- <= 0) gone = true;
    }
    barrels = barrels.filter((r) => {
      if (gone || Math.hypot(p.x - r.x, p.z - r.z) > 1.3) return true;
      gone = true;
      scene.remove(r.g);
      explode(r.x, r.z, 6, 120);
      return false;
    });
    if (gone) {
      scene.remove(b.m);
      if (b.rocket) explode(p.x, p.z, 4.5, b.dmg);
    }
    return !gone;
  });
  gadgets(dt);
  more(dt);
  comboT -= dt;
  if (comboT < 0) combo = 0;
  fx = fx.filter((f) => {
    f.life -= dt;
    if (f.grow) {
      const r = (1.2 - f.life) * f.grow;
      f.m.scale.set(r, 0.1, r);
      if (Math.abs(Math.hypot(pl.x - f.x, pl.z - f.z) - r) < 0.8) hurt(20);
    }
    if (f.life < 0) {
      scene.remove(f.m);
      return false;
    }
    return true;
  });
  /* apparitions */
  if (queue.length && (spawnT -= dt) < 0 && zombies.length < 45) {
    spawn(queue.shift());
    spawnT = Math.max(0.25, 1.1 - wave * 0.06);
  }
  if (convoi) {
    const c = convoi.camion.position;
    convoi.temps -= dt;
    c.x += (pl.x - c.x) * dt * 0.8;
    c.z += (pl.z + 2.5 - c.z) * dt * 0.8;
    for (const z of zombies)
      if (!z.dead && Math.hypot(z.x - c.x, z.z - c.z) < 2) convoi.hp -= dt * 12;
    if (convoi.hp <= 0 || convoi.temps <= 0) {
      const gagne = convoi.hp > 0;
      if (gagne) earned += 50;
      over();
      MathV7.notice(
        gagne
          ? "Convoi à l’abri, 50 pièces gagnées"
          : "Le convoi a été détruit",
      );
      return;
    }
    say(
      "Convoi " +
        Math.ceil(convoi.hp) +
        " % / " +
        Math.ceil(convoi.temps) +
        " s",
      0.15,
    );
  }
  /* zombies */
  let boss = null;
  zombies.forEach((o) => {
    if (o.dead) return;
    const cible = convoi && o.type === "mini" ? convoi.camion.position : pl;
    const ex = cible.x - o.x,
      ez = cible.z - o.z,
      d = Math.hypot(ex, ez) || 1;
    let sp = o.sp * (freeze > 0 ? 0.25 : o.slow > 0 ? 0.45 : 1),
      dir = Math.atan2(ex, ez);
    if (o.burn > 0) {
      o.burn -= dt;
      damage(o, 14 * st.dmg * dt);
      if (o.dead) return;
    }
    o.atk -= dt * (freeze > 0 ? 0.25 : 1);
    o.hit -= dt;
    o.slow -= dt;
    o.saw -= dt;
    if (o.type == "spit") {
      const seen = !solids.some((s) => {
        const u = Math.max(
          0,
          Math.min(1, ((s.x - o.x) * ex + (s.z - o.z) * ez) / (d * d)),
        );
        return Math.hypot(o.x + ex * u - s.x, o.z + ez * u - s.z) < s.r;
      });
      if (d < 12 && seen) sp = d < 8 ? -sp * 0.6 : 0;
      if (o.atk < 0 && d < 18) {
        o.atk = 2.6;
        enemyShot(o.x, o.z, dir, 11, o.dmg);
      }
    }
    if (o.type == "boss") {
      boss = o;
      if (o.bi == 0) {
        if (o.atk < 0) {
          o.charge = 1;
          o.atk = 5;
          say("Attention, il charge !", 0.8);
        }
        if (o.charge > 0) {
          o.charge -= dt;
          sp *= o.charge > 0.6 ? 0 : 4;
        }
      }
      if (o.bi == 1 && o.atk < 0) {
        o.atk = 5;
        for (let i = 0; i < 4; i++) queue.unshift("run");
        spawnT = 0;
        say("Mémé appelle ses petits !", 1);
      }
      if (o.bi == 2 && o.atk < 0) {
        o.atk = 3;
        for (let i = 0; i < 14; i++)
          enemyShot(o.x, o.z, i * 0.449 + time, 9, 14);
      }
      if (o.bi == 3) {
        if (o.atk < 0) {
          o.atk = 4.5;
          o.wave = 0;
          shake = 0.5;
          noise(1, 300, 0.6);
          say("Saute avec le dash !", 0.8);
          const m = lit(P(scene, "y", 0, o.x, 0.15, o.z, 1, 0.1, 1), 0xff6a00);
          m.material.transparent = true;
          m.material.opacity = 0.4;
          fx.push({ m, life: 1.2, grow: 14, x: o.x, z: o.z });
        }
      }
      if (o.bi == 4 && o.atk < 0) {
        o.atk = 3.5;
        for (let i = -2; i < 3; i++)
          enemyShot(o.x, o.z, dir + i * 0.25, 13, 12);
        for (let i = 0; i < 3; i++) queue.unshift("mini");
        spawnT = 0;
      }
    }
    o.x += (ex / d) * sp * dt;
    o.z += (ez / d) * sp * dt;
    const s = o.type == "ghost" ? null : blocked(o, o.r * 0.8);
    if (s) {
      const tx = s.z - o.z,
        tz = o.x - s.x,
        l = Math.hypot(tx, tz) || 1,
        k = tx * ex + tz * ez < 0 ? -1 : 1;
      o.x += (tx / l) * k * sp * dt;
      o.z += (tz / l) * k * sp * dt;
    }
    zombies.forEach((q) => {
      if (q === o || q.dead || o.type == "boss") return;
      const qx = o.x - q.x,
        qz = o.z - q.z,
        qd = Math.hypot(qx, qz),
        m = (o.r + q.r) * 0.8;
      if (qd < m && qd > 0) {
        o.x += (qx / qd) * (m - qd) * 0.5;
        o.z += (qz / qd) * (m - qd) * 0.5;
      }
    });
    if (cible === pl && d < o.r + 0.8) {
      if (o.type == "boom") {
        o.dmg = 0;
        damage(o, 9999);
      } else hurt(o.dmg);
    }
    o.g.position.set(
      o.x,
      Math.abs(Math.sin(time * sp * 1.6 + o.r * 9)) * 0.18,
      o.z,
    );
    o.g.rotation.set(0, dir, Math.sin(time * sp * 1.6) * 0.12, "YXZ");
    o.g.scale.setScalar(o.size * (o.hit > 0 ? 1.15 : 1));
    o.legs.forEach(
      (l, i) => (l.rotation.x = Math.sin(time * sp * 2.4 + i * 3.14) * 0.6),
    );
  });
  zombies = zombies.filter((o) => !o.dead);
  bad = bad.filter((b) => {
    const p = b.m.position;
    p.x += b.vx * dt;
    p.z += b.vz * dt;
    b.life -= dt;
    const touch = Math.hypot(p.x - pl.x, p.z - pl.z) < 1.1;
    if (touch) hurt(b.dmg);
    if (
      touch ||
      b.life < 0 ||
      solids.some((s) => Math.hypot(p.x - s.x, p.z - s.z) < s.r)
    ) {
      scene.remove(b.m);
      return false;
    }
    return true;
  });
  drops = drops.filter((o) => {
    o.life -= dt;
    o.g.rotation.y += dt * 3;
    const got = Math.hypot(o.x - pl.x, o.z - pl.z) < 1.8;
    if (got) {
      tone(600, 0.3, 1200, "sine", 0.1);
      if (o.kind == "chest") {
        const k = Object.keys(st.g),
          w = k[(Math.random() * k.length) | 0];
        st.g[w] = Math.min(5, st.g[w] + 1);
        earned += 20;
        say("Coffre : " + GN[w] + " niveau " + st.g[w]);
      }
      if (o.kind == "heart") {
        st.hp = Math.min(st.max, st.hp + 25);
        say("+25", 0.7);
      }
      if (o.kind == "ice") {
        freeze = 6;
        say("Zombies gelés !");
      }
      if (o.kind == "bomb") {
        say("BOUM !");
        burst(pl.x, 1, pl.z, 0xff7a18, 40, 16);
        zombies.forEach((z) => damage(z, z.type == "boss" ? 150 : 400));
      }
    }
    if (got || o.life < 0) {
      scene.remove(o.g);
      return false;
    }
    return true;
  });
  $("hp").style.width = Math.max(0, (st.hp / st.max) * 100) + "%";
  $("info").textContent = `Vague ${wave} | Zombies ${
    zombies.filter((o) => !o.dead).length + queue.length
  } | Pièces ${earned} | dash ${
    dashCd > 0 ? Math.ceil(dashCd) + " s" : "prête"
  }${combo > 4 ? " | Combo " + combo : ""}`;
  $("ult").textContent =
    st.ult >= 100 ? "ULTIME (E)" : "Ultime " + (st.ult | 0) + " %";
  $("ult").className = st.ult >= 100 ? "on" : "";
  $("boss").style.display = boss && !boss.dead ? "block" : "none";
  if (boss) {
    $("bname").textContent = boss.name;
    $("bhp").style.width = Math.max(0, (boss.hp / boss.max) * 100) + "%";
  }
  if (st.hp <= 0 && st.revive > 0) {
    st.revive--;
    st.hp = st.max / 2;
    inv = 3;
    say("Seconde vie !");
    explode(pl.x, pl.z, 8, 300);
  }
  if (st.hp <= 0) over();
  else if (!queue.length && !zombies.some((o) => !o.dead)) {
    earned += 5 + wave;
    st.hp = Math.min(st.max, st.hp + 10);
    choose();
  }
}
const clock = new T.Clock();
reset();
menu();
(function loop() {
  confortJeu.animer(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if ((note -= dt) < 0) $("msg").textContent = "";
  if (!paused && !choosing) {
    time += dt;
    if (playing) update(dt);
    parts = parts.filter((o) => {
      o.life -= dt;
      o.vy -= 22 * dt;
      const p = o.m.position;
      p.x += o.vx * dt;
      p.y = Math.max(0.1, p.y + o.vy * dt);
      p.z += o.vz * dt;
      if (o.life < 0) {
        scene.remove(o.m);
        return false;
      }
      return true;
    });
  }
  shake = document.documentElement.classList.contains("repos")
    ? 0
    : Math.max(0, shake - dt);
  if (playing)
    (cam.position.set(
      pl.x + rnd(-shake, shake),
      23,
      pl.z + 17 + rnd(-shake, shake),
    ),
      cam.lookAt(pl.x, 0, pl.z));
  else {
    pl.g.rotation.y = Math.sin(time) * 0.6;
    cam.position.set(0, 6, 12);
    cam.lookAt(0, 2, 0);
  }
  ren.render(scene, cam);
})();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "survit-au-zombit",
    ...objectifsJeux["survit-au-zombit"],
    modeBilan: () => (convoi ? "Escorte" : "Survie"),
    mesures: (valeur) => [kills, earned, wave, combo],
    defis: () => [kills >= 1, kills >= 10, S.ow.length >= 2, kills >= 100],
    actions: [
      {id:"niveau129",label:"Vague",default:1,min:1,max:100},
      { id: "coins", label: "Pièces", default: 10000, min: 0, max: 1000000 },
      { id: "god", label: "Basculer l’invincibilité" },
      { id: "next", label: "Vague suivante" },
    ],
  },
  () => Math.max(S.best || 0, wave || 0),
  {
    coins: (v) => {
      if (stockageJeux.libre) {
        S.ow = WEAPONS.map((_,i)=>i);
        S.os = SKINS.map((_,i)=>i);
      }
      S.coins = v;
      save();
      if (!playing) menu();
    },
    god: (v) => {
      god = !god;
    },
    niveau129: (v) => { if(!playing)throw Error("Lance une partie.");clearAll();choosing=false;paused=false;$("menu").style.display="none";wave=v-1;newWave() },
    next: (v) => {
      if (!playing) throw Error("Lance une partie");
      clearAll();
      choosing = false;
      paused = false;
      $("menu").style.display = "none";
      newWave();
    },
  },
);
MathV7.option("Sauvegarder les déblocages", () => {
  save();
  MathV7.notice("Profil sauvegardé");
});
