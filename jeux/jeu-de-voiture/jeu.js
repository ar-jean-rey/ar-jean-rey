const $ = (id) => document.getElementById(id),
  T = THREE,
  N = 400,
  LAPS = 3,
  rnd = (a, b) => a + Math.random() * (b - a);
const CIRCUITS = [
  {
    n: "Prairie",
    sky: 0x7dd3fc,
    g: 0x3f9b4f,
    t: 0x166534,
    p: [
      [0, 0],
      [0, 90],
      [60, 130],
      [120, 90],
      [100, 20],
      [130, -50],
      [60, -80],
      [10, -60],
    ],
  },
  {
    n: "Désert",
    sky: 0xfdba74,
    g: 0xd9a55b,
    t: 0x4d7c0f,
    p: [
      [0, 0],
      [0, 100],
      [50, 110],
      [60, 50],
      [110, 40],
      [140, 100],
      [180, 60],
      [150, -60],
      [70, -40],
      [30, -90],
    ],
  },
  {
    n: "Neige de nuit",
    sky: 0x172554,
    g: 0xdbeafe,
    t: 0x0f766e,
    p: [
      [0, 0],
      [0, 80],
      [-50, 130],
      [20, 170],
      [90, 120],
      [60, 70],
      [130, 40],
      [120, -40],
      [50, -20],
      [30, -70],
    ],
  },
];
/* cartes : rayons autour du centre */
[
  [
    "Volcan",
    0x3b0a0a,
    0x44302b,
    0x1c1917,
    "rock",
    [90, 130, 80, 120, 140, 85, 110, 75, 125, 95],
  ],
  [
    "Plage",
    0x38bdf8,
    0xfde68a,
    0x15803d,
    "palm",
    [120, 110, 140, 100, 70, 115, 145, 120, 80, 100],
  ],
  [
    "Ville néon",
    0x0b0620,
    0x1f2937,
    0x334155,
    "city",
    [100, 100, 140, 75, 75, 135, 135, 80, 120, 120],
  ],
  [
    "Forêt d’automne",
    0xfcd34d,
    0x92602a,
    0xea580c,
    "tree",
    [80, 120, 140, 90, 130, 70, 120, 150, 100, 70],
  ],
  [
    "Espace",
    0x020208,
    0x312e81,
    0xc084fc,
    "gem",
    [130, 80, 150, 85, 140, 75, 150, 90, 120, 70],
  ],
  [
    "Lagune de jade",
    0x8fe4fd,
    0x228d87,
    0x99f6a8,
    "palm",
    [125, 145, 86, 105, 155, 128, 95, 134, 96, 74],
  ],
  [
    "Canyon cuivre",
    0xffad81,
    0xae5032,
    0x633541,
    "rock",
    [145, 108, 76, 148, 128, 92, 140, 96, 82, 147],
  ],
  [
    "Minuit polaire",
    0x142452,
    0x628aa7,
    0x86efd4,
    "gem",
    [115, 85, 138, 118, 88, 149, 106, 82, 135, 130],
  ],
  [
    "Col des sapins",
    0x739ab9,
    0xe3f4ff,
    0x115452,
    "snow",
    [148, 127, 85, 122, 156, 100, 91, 150, 114, 94],
  ],
  [
    "Vallée des citrouilles",
    0x382344,
    0x442d49,
    0x251936,
    "pumpkin",
    [96, 142, 113, 78, 140, 148, 96, 112, 160, 122],
  ],
  ...Object.entries({
    nicolas: [110, 135, 150, 84, 116, 132, 90, 90, 140, 109],
    carnival: [125, 102, 88, 109, 155, 122, 142, 124, 80, 85],
    belgium: [153, 90, 88, 136, 140, 102, 133, 81, 106, 144],
    april: [90, 120, 139, 112, 83, 147, 130, 116, 154, 127],
    newyear: [132, 100, 145, 92, 139, 108, 151, 87, 135, 106],
    valentine: [148, 124, 119, 155, 136, 100, 118, 140, 107, 82],
    easter: [111, 148, 136, 110, 84, 118, 153, 108, 98, 137],
  }).map(([id, rayons]) => {
    const { lieu, ciel, sol, arbre } = universJeux[id];
    return [lieu, ciel, sol, arbre, id, rayons];
  }),
].forEach(([n, sky, g, t, d, r]) =>
  CIRCUITS.push({
    n,
    sky,
    g,
    t,
    d,
    p: r.map((v, i) => [Math.cos(i * 0.6283) * v, Math.sin(i * 0.6283) * v]),
  }),
);
CIRCUITS.push(
  {n:"Le port",sky:0x9fe5fa,g:0x4ea2a7,t:0x245869,p:[[0,0],[0,134],[85,182],[165,144],[188,45],[117,68],[80,11],[89,-74],[22,-93]]},
  {n:"Les dunes",sky:0xffdcc2,g:0xe6b873,t:0x9c6636,p:[[0,0],[0,112],[58,161],[118,104],[203,148],[241,65],[188,0],[145,38],[77,-44]]}
);
['Les remparts','La faille','Le cap','L’anse','La vallée','Le col','Les docks','La côte','Le lac','Le cratère'].forEach((n,j)=>{
 const modele=CIRCUITS[j%5];
 CIRCUITS.push({n,sky:modele.sky,g:modele.g,t:modele.t,p:Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/6,r=126+29*Math.sin(a*(2+j%3)+j)+15*Math.cos(a*5+j);
  return [r*Math.cos(a)*(1+j*.035),r*Math.sin(a)]
 })})
});
/* voitures : nom, vitesse, accélération, volant ; skins : nom, prix, carrosserie, déco, motif */
const KARTS = [
  { n: "Formule", v: 39, acc: 16, turn: 1.95 },
  { n: "Buggy", v: 34, acc: 23, turn: 2.4 },
  { n: "Bolide", v: 36, acc: 20, turn: 2.15 },
];
const SKINS = [
  [
    ["Rouge course", 0, 0xdc2626, 0xffffff, 1],
    ["Éclair bleu", 120, 0x1d4ed8, 0xfacc15, 2],
    ["Damier", 180, 0xf8fafc, 0x111111, 3],
    ["Nuit néon", 260, 0x111827, 0x22d3ee, 2],
    ["Or massif", 500, 0xeab308, 0xfff7c2, 1],
  ],
  [
    ["Sable", 0, 0xd97706, 0x3f2d1d, 1],
    ["Jungle", 120, 0x15803d, 0xa3e635, 4],
    ["Flammes", 180, 0x18181b, 0xf97316, 2],
    ["Arctique", 260, 0xe0f2fe, 0x0284c7, 4],
    ["Lave", 450, 0x450a0a, 0xff5a00, 2],
  ],
  [
    ["Violet", 0, 0x7e22ce, 0xf0abfc, 1],
    ["Bonbon", 120, 0xf472b6, 0xffffff, 4],
    ["Police", 200, 0x0f172a, 0xf8fafc, 3],
    ["Galaxie", 300, 0x312e81, 0xfde047, 4],
    ["Chrome", 500, 0xcbd5e1, 0x38bdf8, 1],
  ],
];
[
  [
    ["Comète", 350, 0x0f172a, 0x38bdf8, 5],
    ["Champion", 600, 0xffffff, 0xdc2626, 6],
    ["Dragon", 800, 0x14532d, 0xfacc15, 5],
  ],
  [
    ["Toxique", 350, 0x111827, 0x84cc16, 5],
    ["Pirate", 550, 0x292524, 0xf5f5f4, 6],
    ["Soleil", 800, 0xfbbf24, 0xea580c, 5],
  ],
  [
    ["Laser", 350, 0x18181b, 0xf43f5e, 5],
    ["Royal", 650, 0x1e1b4b, 0xfbbf24, 6],
    ["Fantôme", 900, 0xe5e7eb, 0x2dd4bf, 5],
  ],
].forEach((l, k) => SKINS[k].push(...l));
for (const liste of SKINS) {
  ordreUnivers.forEach((id, i) =>
    liste.push([
      universJeux[id].skin,
      0,
      SEASONS[id].accent,
      universJeux[id].arbre,
      1 + (i % 4),
    ]),
  );
}
const UPS = ["Moteur", "Accélération", "Volant", "Turbo"];
let plen = 0,
  pads = [],
  ramps = [],
  haz = [],
  elimT = 20,
  S = {
    m: 0,
    best: [],
    d: 1,
    c: 0,
    k: 0,
    coins: 0,
    up: [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    skin: [0, 0, 0],
    own: ["0-0", "1-0", "2-0"],
    wins: [0, 0, 0],
  };
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("kart3d-v2")));
} catch (problem) {
  MathV7.storageError(problem, "read");
}
const pisteFete =
  { christmas: "snow", halloween: "pumpkin" }[saisonJeu] || saisonJeu;
for (const [k, liste] of SKINS.entries()) {
  const debut = liste.length - ordreUnivers.length;
  liste.forEach((skin, index) => {
    if (index >= debut) skin.saison = ordreUnivers[index - debut];
    if (!skinDisponible(liste, index)) return;
    const code = k + "-" + index;
    if (!skin[1] && !S.own.includes(code)) S.own.push(code);
  });
}
function pisteDisponible(index) {
  const piste = CIRCUITS[index];
  if (!piste) return false;
  const saison =
    { snow: "christmas", pumpkin: "halloween" }[piste.d] || piste.d;
  return !universJeux[saison] || saison === saisonJeu;
}
S.skin = SKINS.map((liste, k) =>
  skinDisponible(liste, S.skin[k]) ? S.skin[k] : 0,
);
const pisteNormale = pisteDisponible(S.c) ? S.c : 0;
S.c = pisteNormale;
if (terrainJeu) S.c = CIRCUITS.findIndex((circuit) => circuit.d === pisteFete);
let choixCircuit = pisteNormale;
const save = () => {
  try {
    stockageJeux.setItem(
      "kart3d-v2",
      JSON.stringify({ ...S, c: choixCircuit }),
    );
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, 1, 0.1, 600),
  ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
document.body.prepend(ren.domElement);
(onresize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
})();
const geo = {
    b: new T.BoxGeometry(1, 1, 1),
    s: new T.SphereGeometry(1, 12, 10),
    c: new T.ConeGeometry(1, 1, 8),
    y: new T.CylinderGeometry(1, 1, 1, 16),
    t: new T.TorusGeometry(1, 0.34, 10, 18),
    n: new T.TorusGeometry(1, 0.27, 8, 14, 2.3),
  },
  mats = {};
function P(p, k, c, x, y, z, a, b = a, d = a) {
  const m = new T.Mesh(
    geo[k],
    (mats[c] =
      mats[c] ||
      new T.MeshPhongMaterial({
        color: c,
        shininess: 70,
        specular: 0x555555,
      })),
  );
  m.position.set(x, y, z);
  m.scale.set(a, b, d);
  p.add(m);
  return m;
}
let world,
  pts,
  tan,
  karts = [],
  boxes = [],
  traps = [],
  racing = false,
  count = 0,
  time = 0,
  keys = {},
  note = 0,
  parts = [],
  earned = 0,
  admin = false,
  paused = false,
  infinite = false,
  roll = 0,
  msgTop = "";
/* boîte mystère */
const qc = document.createElement("canvas");
qc.width = qc.height = 64;
const q2 = qc.getContext("2d");
q2.fillStyle = "#fff";
q2.fillRect(0, 0, 64, 64);
q2.fillStyle = "#7c3aed";
q2.fillRect(5, 5, 54, 54);
q2.fillStyle = "#fde047";
q2.font = "bold 48px Arial";
q2.textAlign = "center";
q2.fillText("?", 32, 49);
const boxMat = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(qc),
  transparent: true,
  opacity: 0.92,
});
function mystery(x, z) {
  const m = new T.Mesh(geo.b, boxMat);
  m.scale.setScalar(1.7);
  m.position.set(x, 1.5, z);
  world.add(m);
  P(m, "s", 0xffffff, 0, 0.75, 0, 0.1);
  const r = P(world, "t", 0xfde047, x, 0.15, z, 1.3, 1.3, 0.15);
  r.rotation.x = 1.5708;
  return { m, off: 0 };
}
function banana(x, z) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  world.add(g);
  [0, 1, 2].forEach((i) => {
    const h = new T.Group();
    h.rotation.y = i * 2.1;
    g.add(h);
    const a = P(h, "n", 0xfde047, 0.55, 0.15, 0, 0.8, 0.8, 1);
    a.rotation.z = 0.45;
    P(h, "s", 0x713f12, 1.0, 0.95, 0, 0.14);
  });
  P(g, "y", 0xfef3c7, 0, 0.6, 0, 0.28, 0.8, 0.28);
  P(g, "s", 0x713f12, 0, 1.05, 0, 0.16);
  return g;
}
function bomb(x, z) {
  const g = new T.Group();
  g.position.set(x, 1, z);
  world.add(g);
  P(g, "s", 0x111827, 0, 0, 0, 0.9);
  P(g, "y", 0x6b7280, 0, 0.9, 0, 0.32, 0.3, 0.32);
  P(g, "y", 0xd6a66b, 0.15, 1.25, 0, 0.07, 0.5, 0.07).rotation.z = -0.5;
  g.spark = P(g, "s", 0xff8800, 0.3, 1.55, 0, 0.22);
  [-0.3, 0.3].forEach((a) => {
    P(g, "s", 0xffffff, a, 0.15, 0.8, 0.2);
    P(g, "s", 0x000000, a, 0.15, 0.98, 0.09);
  });
  return g;
}
function burst(x, y, z, colors, n, pow) {
  for (let i = 0; i < n; i++) {
    const m = P(
      world,
      i % 2 ? "b" : "s",
      colors[i % colors.length],
      x,
      y,
      z,
      rnd(0.15, 0.45),
    );
    parts.push({
      m,
      vx: rnd(-pow, pow),
      vy: rnd(2, pow * 1.3),
      vz: rnd(-pow, pow),
      life: rnd(0.5, 1.1),
    });
  }
}

function say(t, d = 1.5) {
  $("msg").textContent = t;
  note = d;
}
function at(i, off) {
  i = ((i % N) + N) % N;
  return { x: pts[i].x + tan[i].z * off, z: pts[i].z - tan[i].x * off };
}
let pontEte;
function load() {
  scene.clear();
  world = new T.Group();
  scene.add(world, new T.HemisphereLight(0xffffff, 0x556677, 1));
  const C = CIRCUITS[S.c];
  scene.background = new T.Color(C.sky);
  scene.fog = new T.Fog(C.sky, 90, 320);
  const curve = new T.CatmullRomCurve3(
    C.p.map(([x, z]) => new T.Vector3(x, 0, z)),
    true,
  );
  pontEte = null;
  plen = curve.getLength();
  ghosts.clear();
  pts = curve.getSpacedPoints(N).slice(0, N);
  if (C.d === "belgium") {
    const debut = pts[95],
      fin = pts[121];
    pontEte = new T.Group();
    pontEte.position.copy(debut);
    pontEte.lookAt(fin);
    world.add(pontEte);
    const longueur = debut.distanceTo(fin);
    P(pontEte, "b", 0xb37a46, 0, 0.12, longueur / 2, 4, 0.2, longueur);
    for (const bord of [-2, 2])
      P(pontEte, "b", 0xffde89, bord, 0.4, longueur / 2, 0.12, 0.4, longueur);
  }
  tan = pts.map((p, i) =>
    pts[(i + 1) % N]
      .clone()
      .sub(pts[(i + N - 1) % N])
      .normalize(),
  );
  P(world, "b", C.g, 50, -1, 30, 800, 1.9, 800);
  const v = [],
    ix = [];
  for (let i = 0; i <= N; i++) {
    [-9, 9].forEach((o) => {
      const q = at(i, o);
      v.push(q.x, elev(i) + 0.02, q.z);
    });
    if (i < N) {
      const a = i * 2;
      ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(ix);
  world.add(
    new T.Mesh(
      g,
      new T.MeshBasicMaterial({ color: 0x374151, side: T.DoubleSide }),
    ),
  );
  for (let i = 0; i < N; i += 4)
    [-9.4, 9.4].forEach((o) => {
      const q = at(i, o);
      P(
        world,
        "b",
        i % 8 ? 0xffffff : 0xdc2626,
        q.x,
        0.15 + elev(i),
        q.z,
        0.9,
        0.3,
        0.9,
      );
    });
  scenery();
  for (let i = -4; i < 5; i++) {
    const q = at(0, i * 2);
    P(world, "b", i & 1 ? 0x000000 : 0xffffff, q.x, 0.05, q.z, 2, 0.05, 2);
  }
  for (let n = 0; n < 230;) {
    const x = rnd(-200, 230),
      z = rnd(-190, 220);
    if (
      pts.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 220) ||
      segd(x, z) < 9
    )
      continue;
    n++;
    const h = rnd(1, 2),
      d = C.d;
    if (["belgium", "carnival", "april", "valentine", "easter"].includes(d)) {
      P(world, "y", 0x684227, x, 2 * h, z, 0.4, 4 * h, 0.4);
      P(world, "s", C.t, x, 4 * h, z, 2 * h, d === "belgium" ? h : 2 * h, 2 * h);
    } else if (d === "newyear") {
      P(world, "b", 0x182744, x, h * 5, z, 5, h * 10, 5);
      P(world, "b", C.t, x, h * 9, z, 5.2, 0.6, 5.2);
    } else if (d === "snow" || d === "nicolas") {
      P(world, "y", 0x56372e, x, h, z, 0.35, 2 * h, 0.35);
      P(world, "c", C.t, x, 3 * h, z, 2 * h, 4 * h, 2 * h);
      P(world, "c", 0xf6fdff, x, 4.3 * h, z, 1.5 * h, 3.2 * h, 1.5 * h);
    } else if (d === "pumpkin") {
      if (n % 3 === 0) {
        P(world, "s", 0xff7518, x, h, z, 1.5 * h, h, 1.5 * h);
        P(world, "y", 0x63814d, x, 2 * h, z, 0.23, h, 0.23);
      } else {
        P(world, "y", C.t, x, 3 * h, z, 0.5, 6 * h, 0.5);
        P(world, "b", C.t, x, 4 * h, z, 5, 0.5, 0.5).rotation.z = 0.5;
      }
    } else if (d == "rock") {
      P(world, "c", C.t, x, 3 * h, z, 3 * h, 6 * h, 3 * h);
      if (n % 5 == 0) P(world, "s", 0xff5a00, x, 0.3, z, 4, 0.4, 4);
    } else if (d == "palm") {
      P(world, "y", 0x92400e, x, 3 * h, z, 0.35, 6 * h, 0.35);
      for (let j = 0; j < 5; j++) {
        const l = P(
          world,
          "s",
          C.t,
          x + Math.cos(j * 1.26) * 1.8,
          6 * h,
          z + Math.sin(j * 1.26) * 1.8,
          2.2,
          0.2,
          0.6,
        );
        l.rotation.y = -j * 1.26;
      }
    } else if (d == "city") {
      P(world, "b", C.t, x, 7 * h, z, 7, 14 * h, 7);
      for (let j = 1; j < 4; j++)
        P(
          world,
          "b",
          [0xf472b6, 0x22d3ee, 0xfde047][n % 3],
          x,
          j * 3.4 * h,
          z,
          7.2,
          0.5,
          7.2,
        );
    } else if (d == "gem") {
      P(world, "c", C.t, x, 4 * h, z, 1.6, 8 * h, 1.6);
      P(world, "s", 0xffffff, x, 14 + h * 8, z, 0.4);
    } else {
      P(world, "y", 0x5b3a1a, x, h, z, 0.4 * h, 2 * h, 0.4 * h);
      P(world, "c", C.t, x, 3.5 * h, z, 2 * h, 4 * h, 2 * h);
    }
  }
  pads = [30, 190, 300].map((i, n) => {
    const q = at(i, (n - 1) * 4),
      m = new T.Group();
    m.position.set(q.x, 0.08, q.z);
    m.rotation.y = Math.atan2(tan[i].x, tan[i].z);
    world.add(m);
    P(m, "b", 0xf97316, 0, 0, 0, 5, 0.06, 5);
    [-1.4, 0.2, 1.8].forEach((z) =>
      [-1, 1].forEach(
        (x) =>
          (P(m, "b", 0xfde047, x, 0.06, z - 0.5, 2.4, 0.05, 0.6).rotation.y =
            x * 0.6),
      ),
    );
    return m;
  });
  ramps = [110, 370].map((i) => {
    const q = at(i, 0),
      m = new T.Group();
    m.position.set(q.x, 0, q.z);
    m.rotation.y = Math.atan2(tan[i].x, tan[i].z);
    world.add(m);
    P(m, "b", 0x38bdf8, 0, 0.5, 0, 9, 0.3, 4).rotation.x = -0.25;
    P(m, "b", 0xffffff, 0, 1, 1.9, 9, 0.12, 0.3);
    return m;
  });
  haz = (S.c ? [135, 235, 325] : []).map((i) => {
    const m = new T.Group();
    world.add(m);
    P(m, "s", 0x6b7280, 0, 0, 0, 1.6);
    [0, 1, 2, 3, 4, 5].forEach(
      (j) =>
        (P(
          m,
          "c",
          0xef4444,
          Math.cos(j * 1.05) * 1.6,
          Math.sin(j * 1.05) * 1.6,
          0,
          0.3,
          0.8,
          0.3,
        ).rotation.z = j * 1.05 - 1.5708),
    );
    return { m, i };
  });
  boxes = [];
  traps = [];
  parts = [];
  [60, 160, 260, 340].forEach((i) =>
    [-5, 0, 5].forEach((o) => {
      const q = at(i, o);
      boxes.push(mystery(q.x, q.z));
    }),
  );
  karts = (S.m == 2 ? [0] : [0, 1, 2, 3, 4, 5]).map((n) => kart(n));
}
/* modèles de voitures */
function car(g, type, sk) {
  const [, , c, d, pat] = SKINS[type][sk],
    w = type == 1 ? 1.45 : 1.2,
    r = type == 1 ? 0.75 : type == 0 ? 0.55 : 0.6,
    spin = [];
  [-1, 1].forEach((x) =>
    [-1.25, 1.25].forEach((z) => {
      const h = new T.Group();
      h.position.set(x * w, r, z);
      g.add(h);
      spin.push(h);
      P(
        h,
        "t",
        0x111111,
        0,
        0,
        0,
        r * 0.72,
        r * 0.72,
        type == 0 ? 1.3 : 1,
      ).rotation.y = 1.5708;
      P(h, "y", 0xcbd5e1, 0, 0, 0, r * 0.5, 0.3, r * 0.5).rotation.z = 1.5708;
      [0, 1.05, 2.1].forEach(
        (a) =>
          (P(h, "b", 0x475569, x * 0.17, 0, 0, 0.05, r * 0.9, 0.12).rotation.x =
            a),
      );
    }),
  );
  if (type == 0) {
    P(g, "b", c, 0, 0.7, -0.2, 1.3, 0.5, 2.6);
    P(g, "c", c, 0, 0.68, 2, 0.55, 1.8, 0.3).rotation.x = 1.5708;
    P(g, "b", d, 0, 0.45, 2.7, 2.5, 0.1, 0.5);
    [-1, 1].forEach((x) => {
      P(g, "s", c, x * 0.75, 0.7, -0.3, 0.4, 0.33, 1.1);
      P(g, "b", d, x * 1.25, 0.55, 2.7, 0.1, 0.4, 0.6);
      P(g, "b", 0x111111, x * 0.6, 1.2, -1.7, 0.1, 0.8, 0.2);
    });
    P(g, "b", d, 0, 1.65, -1.75, 2.4, 0.12, 0.7);
  }
  if (type == 1) {
    P(g, "b", c, 0, 1, 0, 1.7, 0.55, 2.7);
    P(g, "s", c, 0, 1.05, 1.35, 0.85, 0.45, 0.7);
    [-0.75, 0.75].forEach((x) => {
      [-0.9, 0.5].forEach((z) => P(g, "y", d, x, 1.8, z, 0.08, 1.2, 0.08));
      P(g, "y", d, x, 2.4, -0.2, 0.08, 1.5, 0.08).rotation.x = 1.5708;
      P(g, "s", 0xfff3b0, x * 0.6, 2.55, 0.55, 0.18);
    });
    P(g, "y", d, 0, 2.4, 0.5, 0.08, 1.5, 0.08).rotation.z = 1.5708;
    P(g, "t", 0x111111, 0, 1.4, -1.65, 0.45, 0.45, 0.8);
  }
  if (type == 2) {
    P(g, "b", c, 0, 0.75, 0, 2, 0.5, 3.4);
    P(g, "s", c, 0, 0.85, 1.2, 1, 0.4, 1);
    P(g, "s", c, 0, 0.9, -1.2, 1.05, 0.45, 0.9);
    P(g, "s", 0x7dd3fc, 0, 1.2, 0.35, 0.7, 0.45, 0.25);
    [-0.7, 0.7].forEach((x) => P(g, "b", c, x, 1.35, -1.65, 0.12, 0.45, 0.3));
    P(g, "b", d, 0, 1.6, -1.7, 2.1, 0.1, 0.6);
  }
  const top = type == 1 ? 1.3 : 1.03,
    len = type == 0 ? 2.4 : 3;
  if (pat == 1)
    [-0.22, 0.22].forEach((x) => P(g, "b", d, x, top, 0.3, 0.18, 0.04, len));
  if (pat == 2)
    [-1, 1].forEach((x) =>
      [0, 1, 2].forEach(
        (i) =>
          (P(
            g,
            "c",
            d,
            x * (type == 2 ? 1.02 : w * 0.62),
            top - 0.3 + i * 0.12,
            0.6 - i * 0.5,
            0.06,
            1.4 - i * 0.3,
            0.16,
          ).rotation.x = -1.5708),
      ),
    );
  if (pat == 3)
    for (let i = 0; i < 12; i++)
      P(
        g,
        "b",
        d,
        ((i % 3) - 1) * 0.44 + (((i / 3) | 0) % 2) * 0.22 - 0.11,
        top,
        -0.3 + ((i / 3) | 0) * 0.42,
        0.22,
        0.04,
        0.42,
      );
  if (pat == 4)
    for (let i = 0; i < 9; i++)
      P(
        g,
        "s",
        d,
        Math.sin(i * 2.4) * 0.6,
        top,
        -0.9 + i * 0.3,
        0.13,
        0.05,
        0.13,
      );
  [-0.55, 0.55].forEach((x) => {
    P(g, "s", 0xfff7cc, x, 0.85, type == 0 ? 1.4 : 1.75, 0.18);
    P(g, "s", 0xff2222, x, 0.85, type == 0 ? -1.5 : -1.75, 0.14);
    P(g, "y", 0x9ca3af, x * 0.7, 0.65, -1.75, 0.16, 0.5, 0.16).rotation.x =
      1.5708;
  });
  P(g, "s", c, 0, top + 0.35, -0.4, 0.45, 0.5, 0.35);
  P(g, "s", 0xffd9c0, 0, top + 1, -0.4, 0.36);
  P(g, "s", d, 0, top + 1.17, -0.45, 0.45, 0.38, 0.46);
  P(g, "b", 0x0f172a, 0, top + 1.08, -0.04, 0.55, 0.18, 0.1);
  P(g, "t", 0x111111, 0, top + 0.4, 0.2, 0.26, 0.26, 0.3).rotation.x = -0.5;
  if (pat == 5) {
    [-1, 1].forEach((x) => P(g, "b", d, x * 0.8, 0.3, 0, 0.14, 0.12, 3.2));
    P(g, "b", d, 0, 0.3, -1.7, 1.7, 0.12, 0.14);
    P(g, "c", d, 0, top + 0.25, 0.9, 0.14, 0.7, 0.14).rotation.x = 1.5708;
  }
  if (pat == 6) {
    P(g, "b", d, 0, top, 0.3, 0.6, 0.04, len);
    P(g, "b", d, 0, 2.05, -1.75, 2.6, 0.1, 0.55);
    [-1, 1].forEach((x) => P(g, "b", c, x * 0.9, 1.55, -1.75, 0.1, 1, 0.3));
    P(g, "s", 0xffffff, 0, top + 0.05, 1.1, 0.35, 0.06, 0.35);
  }
  const flames = [-0.4, 0.4].map((x) => {
    const f = P(g, "c", 0xff8c1a, x, 0.65, -2.45, 0.22, 1, 0.22);
    f.rotation.x = -1.5708;
    f.visible = false;
    return f;
  });
  return { spin, flames };
}
function kart(n) {
  const me = n == 0,
    type = me ? S.k : n % 3,
    g = new T.Group();
  world.add(g);
  const model = car(g, type, me ? S.skin[type] : (n * 2) % 4),
    i = -3 - (5 - n) * 2,
    q = at(i, n % 2 ? 3.5 : -3.5),
    t = tan[(i + N) % N];
  const b = KARTS[type],
    u = S.up[type],
    s = me
      ? {
          v: b.v + u[0] * 1.6,
          acc: b.acc + u[1] * 2.5,
          turn: b.turn + u[2] * 0.13,
          boost: 1.8 + u[3] * 0.3,
        }
      : {
          v: (33.5 + n * 0.8) * [0.94, 1.04, 1.1, 1.17][S.d],
          acc: 20,
          turn: 2.6,
          boost: 1.8,
        };
  return {
    g,
    me,
    s,
    ...model,
    x: q.x,
    z: q.z,
    a: Math.atan2(t.x, t.z),
    v: 0,
    i: (i + N) % N,
    prog: i,
    off: (n - 3) * 2.2,
    stun: 0,
    boost: 0,
    item: null,
    wait: 0,
    done: 0,
    y: 0,
    vy: 0,
    drift: 0,
    inv: 0,
  };
}
function menu(res) {
  if (res !== undefined) msgTop = res;
  const k = S.k,
    btn = (d, txt, on) =>
      `<button class="${on ? "on" : ""}" data-s="${d}">${txt}</button>`;
  $("menu").innerHTML =
    `<h2>${msgTop || "Garage"}</h2><b>🪙 ${S.coins} pièces</b><h3>Karts</h3><div>${KARTS.map(
      (v, i) => btn("k:" + i, v.n, k == i),
    ).join("")}</div>` +
    `<h3>Améliorations</h3>` +
    UPS.map((n, i) => {
      const l = S.up[k][i];
      return `<div class="r"><span>${n} ${"●".repeat(l)}${"○".repeat(
        5 - l,
      )}</span>${btn("up:" + i, l < 5 ? (l + 1) * 60 + " 🪙" : "Max")}</div>`;
    }).join("") +
    `<h3>Skins ${KARTS[k].n}</h3>` +
    SKINS[k]
      .map((v, i) => {
        if (!skinDisponible(SKINS[k], i)) return "";
        const own = S.own.includes(k + "-" + i),
          on = S.skin[k] == i;
        return `<div class="r"><span>${v[0]}</span>${btn(
          "sk:" + i,
          on ? "Équipé" : own ? "Équiper" : v[1] + " 🪙",
          on,
        )}</div>`;
      })
      .join("") +
    `<h3>Circuit</h3><div class="pistes135">${CIRCUITS.map((v, i) =>
      !pisteDisponible(i)
        ? ""
        : btn("c:" + i, v.n + (S.wins[i] ? " 🏆" : ""), S.c == i),
    ).join("")}</div><h3>Mode</h3>${["Course", "Élimination", "Contre-la-montre"]
      .map((n, i) => btn("m:" + i, n, S.m == i))
      .join("")}${
      S.m == 2 && S.best[S.c] ? `<p>Record : ${S.best[S.c]} s</p>` : ""
    }<h3>Difficulté</h3>${["Facile", "Normal", "Dur", "Expert"]
      .map((n, i) => btn("d:" + i, n, S.d == i))
      .join("")}<h3>Multijoueur</h3><p>${
      room
        ? friends().length + " pote(s) sur la page"
        : "Connexion indisponible : partage la page avec tes potes."
    }</p>${btn(
      "ready",
      ready ? "Je suis prêt ✔" : "Me mettre prêt",
      ready,
    )}${btn("multi", "Lancer pour les prêts")}<p>${btn(
      "go",
      "Course solo",
      1,
    )}</p><small>Flèches ou ZQSD pour conduire, Espace pour l’objet.</small>`;
  const garage = $("menu");
  const depart = garage.querySelector('[data-s="go"]').parentElement;
  const aide = garage.querySelector("small");
  depart.remove();
  aide.remove();
  organiserMenu(garage);
  garage.append(depart, aide);
}
$("menu").onclick = (e) => {
  const d = e.target.dataset.s;
  if (!d) return;
  e.target.blur();
  if (d == "go") {
    race = "";
    return go();
  }
  if (d == "ready") {
    ready = !ready;
    return menu();
  }
  if (d == "multi") {
    race = Math.random().toString(36).slice(2, 8);
    if (S.m == 2) S.m = 0;
    send({ go: race, c: S.c, m: S.m });
    return go();
  }
  const [a, v] = d.split(":"),
    i = +v,
    k = S.k,
    top = $("menu").scrollTop;
  if (a === "c" && !pisteDisponible(i)) return;
  if (a === "sk" && !skinDisponible(SKINS[k], i)) return;
  if (a == "k" || a == "c" || a == "d" || a == "m") S[a] = i;
  if (a === "c") choixCircuit = i;
  if (a == "up") {
    const l = S.up[k][i],
      cost = (l + 1) * 60;
    if (l > 4) return;
    if (S.coins < cost) return say("Pas assez de pièces");
    S.coins -= cost;
    S.up[k][i]++;
  }
  if (a == "sk") {
    const id = k + "-" + i;
    if (!S.own.includes(id)) {
      if (S.coins < SKINS[k][i][1]) return say("Pas assez de pièces");
      S.coins -= SKINS[k][i][1];
      S.own.push(id);
    }
    S.skin[k] = i;
  }
  save();
  load();
  menu();
  $("menu").scrollTop = top;
};
/* course et potes */
let room = null,
  ready = false,
  race = "",
  seen = null,
  ghosts = new Map(),
  sent = 0;
const send = (o) => {
  if (room)
    room
      .presence(o)
      .catch(() =>
        MathV7.notice("Position non transmise. Vérifie la connexion au salon."),
      );
};
const friends = () =>
  room ? room.peers().filter((p) => !p.sameTab && p.kind == "viewer") : [];
let chronoTour;
function demarrerChrono() {
  const cle = "fantome." + S.c;
  const record = JSON.parse(stockageJeux.getItem(cle) || "null");
  const copie = new T.Group();
  world.add(copie);
  if (record) {
    car(copie, S.k, S.skin[S.k]);
    copie.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.transparent = true;
        o.material.opacity = 0.32;
        o.material.depthWrite = false;
      }
    });
  }
  copie.visible = false;
  let depart = 0,
    tour = -1,
    trace = [],
    partiels = [],
    prochaine = 0;
  const neige = CIRCUITS[S.c].d === "snow" || saisonJeu === "nicolas";
  const pistes = [];
  return (me) => {
    if (neige && !confortJeu.reg.repos && me.v > 8) {
      if (!pistes.length || time - pistes.at(-1).temps > 0.085) {
        const trait =
          pistes.length >= 45
            ? pistes.shift()
            : {
                objet: new T.Mesh(
                  new T.PlaneGeometry(1.7, 2.4),
                  new T.MeshBasicMaterial({
                    color: 0x7291ac,
                    transparent: true,
                    depthWrite: false,
                  }),
                ),
              };
        trait.objet.position.set(me.x, 0.08, me.z);
        trait.objet.rotation.order = "YXZ";
        trait.objet.rotation.set(-Math.PI / 2, me.a, 0);
        trait.temps = time;
        world.add(trait.objet);
        pistes.push(trait);
      }
    }
    for (const p of pistes)
      p.objet.material.opacity = Math.max(0, 0.27 - (time - p.temps) * 0.08);
    if (S.m !== 2 || me.prog < 0) return;
    if (tour < 0) {
      tour = 0;
      depart = time;
    }
    const ecoule = time - depart,
      portion = me.prog / N - tour;
    if (time >= prochaine && trace.length < 6000) {
      trace.push([ecoule, me.x, me.z, me.a]);
      prochaine = time + 0.08;
    }
    if (record && record.trace.length) {
      let i = record.trace.findIndex((p) => p[0] >= ecoule);
      copie.visible = i >= 0;
      if (i >= 0) {
        const b = record.trace[i],
          a = record.trace[Math.max(0, i - 1)],
          f = Math.max(0, (ecoule - a[0]) / (b[0] - a[0] || 1));
        copie.position.set(
          a[1] + (b[1] - a[1]) * f,
          0,
          a[2] + (b[2] - a[2]) * f,
        );
        copie.rotation.y = b[3];
      }
    }
    if (portion >= (partiels.length + 1) / 3) {
      const diff = record ? ecoule - record.partiels[partiels.length] : null;
      partiels.push(ecoule);
      say(
        "Secteur " +
          partiels.length +
          " — " +
          ecoule.toFixed(2) +
          " s" +
          (diff === null
            ? ""
            : " (" + (diff > 0 ? "+" : "") + diff.toFixed(2) + " s)"),
        1.7,
      );
    }
    if (portion >= 1 && partiels.length === 3) {
      const avant = JSON.parse(stockageJeux.getItem(cle) || "null");
      if (
        !MathV7.isTest() &&
        trace.length < 6000 &&
        (!avant || avant.duree > ecoule)
      ) {
        try {
          stockageJeux.setItem(
            cle,
            JSON.stringify({ duree: ecoule, partiels, trace }),
          );
          say("Meilleur tour — " + ecoule.toFixed(2) + " s", 2);
        } catch (e) {
          MathV7.storageError(e, "write");
        }
      }
      depart = time;
      tour++;
      partiels = [];
      trace = [];
      copie.visible = false;
    }
  };
}
function go() {
  audio();
  mine = [];
  load();
  chronoTour = demarrerChrono();
  racing = true;
  elimT = 20;
  count = 3.5;
  time = 0;
  keys = {};
  earned = 0;
  roll = 0;
  msgTop = "";
  $("menu").style.display = "none";
  document.querySelectorAll(".h").forEach((e) => (e.style.display = "block"));
  if ("ontouchstart" in window) $("pad").style.display = "flex";
}
(async () => {
  try {
    room = window.claude && (await window.claude.use("room"));
    if (!room) return;
    room.onPeers(() => {
      const list = friends(),
        first = !seen;
      seen = seen || new Set();
      list.forEach((p) => {
        const q = p.presence;
        if (typeof q.go != "string" || seen.has(q.go)) return;
        seen.add(q.go);
        if (!first && ready && !racing) {
          if (!pisteDisponible(q.c)) return;
          S.c = q.c | 0;
          S.m = q.m == 1 ? 1 : 0;
          race = q.go;
          go();
        }
      });
      if (!racing) menu();
    });
  } catch (e) {
    room = null;
  }
})();
function sync() {
  const me = karts[0];
  if (racing && performance.now() - sent > 80) {
    sent = performance.now();
    send({
      r: race,
      x: +me.x.toFixed(1),
      z: +me.z.toFixed(1),
      a: +me.a.toFixed(2),
      p: me.prog,
      t: S.k,
      s: S.skin[S.k],
      ev: mine,
    });
  }
  const live = new Set();
  if (racing && race)
    friends().forEach((p) => {
      const q = p.presence;
      if (q.r !== race || ![q.x, q.z, q.a, q.p].every(Number.isFinite)) return;
      live.add(p.peer);
      receive(q);
      let o = ghosts.get(p.peer);
      if (!o) {
        const g = new T.Group();
        world.add(g);
        car(
          g,
          [0, 1, 2].includes(q.t) ? q.t : 0,
          skinDisponible(SKINS[q.t] || SKINS[0], q.s) ? q.s | 0 : 0,
        );
        g.position.set(q.x, 0, q.z);
        o = { g };
        ghosts.set(p.peer, o);
      }
      o.p = q.p;
      o.g.position.x += (q.x - o.g.position.x) * 0.3;
      o.g.position.z += (q.z - o.g.position.z) * 0.3;
      o.g.rotation.y = q.a;
    });
  ghosts.forEach((o, k) => {
    if (!live.has(k)) {
      world.remove(o.g);
      ghosts.delete(k);
    }
  });
}
const par = () => Math.round((plen * 3) / 31);
const defis = (me, rank) => [
  ["Finir 1er", rank == 1],
  ["Aucun choc", !me.hit],
  ["6 boîtes", (me.nb || 0) >= 6],
  ["Moins de " + par() + " s", (me.done || time) < par()],
];
function hud(me, rank) {
  $("a").innerHTML = `<big>${rank}</big>/${
    karts.filter((k) => !k.out).length + ghosts.size
  }${S.m == 1 ? " 💀" + Math.ceil(elimT) : ""}<br>Tour ${Math.max(
    1,
    Math.min(LAPS, ((me.prog / N) | 0) + 1),
  )}/${LAPS}<br>⏱ ${time.toFixed(1)} s`;
  $("item").textContent = me.item
    ? { Turbo: "🚀", Banane: "🍌", Bombe: "💣" }[
        roll > 0 ? ["Turbo", "Banane", "Bombe"][((time * 14) | 0) % 3] : me.item
      ]
    : "❔";
  $("kmh").textContent = `${(me.v * 4) | 0} km/h  🪙 ${earned}`;
  $("bar").style.width = Math.min(100, (me.v / 72) * 100) + "%";
  $("defis").innerHTML = defis(me, rank)
    .map(([n, ok]) => (ok ? "✅ " : "⬜ ") + n)
    .join("<br>");
  const c = $("mini").getContext("2d"),
    xs = pts.map((p) => p.x),
    zs = pts.map((p) => p.z),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    k = 104 / Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0),
    X = (x) => 112 - (x - x0) * k,
    Z = (z) => 112 - (z - z0) * k;
  c.clearRect(0, 0, 120, 120);
  c.strokeStyle = "#94a3b8";
  c.lineWidth = 5;
  c.beginPath();
  pts.forEach((p) => c.lineTo(X(p.x), Z(p.z)));
  c.closePath();
  c.stroke();
  const dot = (x, z, col, r) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(X(x), Z(z), r, 0, 7);
    c.fill();
  };
  karts.slice(1).forEach((o) => dot(o.x, o.z, "#ef4444", 3));
  ghosts.forEach((o) => dot(o.g.position.x, o.g.position.z, "#22d3ee", 4));
  dot(me.x, me.z, "#facc15", 5);
}
/* sons et musique */
let ac = null,
  eng,
  engG,
  mute = false,
  beat = 0,
  cut = null,
  mine = [],
  gotEv = new Set();
function audio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  if (!ac) {
    ac = new A();
    eng = ac.createOscillator();
    engG = ac.createGain();
    eng.type = "sawtooth";
    engG.gain.value = 0;
    eng.connect(engG);
    engG.connect(confortJeu.audio(ac, "ambiance"));
    eng.start();
    confortJeu.intervalle(music, 210);
  }
  ac.resume();
}
function tone(f, d, type = "square", vol = 0.07, to = f) {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(confortJeu.audio(ac));
  o.start(t);
  o.stop(t + d);
}
function music() {
  if (!racing || paused || count > 0) return;
  const i = beat++,
    n = [0, 7, 12, 7, 3, 10, 15, 10, 5, 12, 17, 12, 7, 10, 14, 10][i % 16];
  tone(220 * 2 ** (n / 12), 0.18, "triangle", 0.05);
  if (i % 4 == 0)
    tone(110 * 2 ** ([0, 3, 5, 7][((i / 4) | 0) % 4] / 12), 0.5, "sine", 0.1);
}
$("snd").onclick = (e) => {
  e.target.blur();
  audio();
  mute = !mute;
  e.target.textContent = mute ? "🔇" : "🔊";
};
/* relief, raccourci, barrières */
const elev = (i) =>
  i > 68 && i < 104 ? Math.sin(((i - 68) / 36) * Math.PI) * 5 : 0;
let walls = [];
function segd(x, z) {
  if (!cut) return 99;
  const [a, b] = cut,
    dx = b.x - a.x,
    dz = b.z - a.z,
    u = Math.max(
      0,
      Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)),
    );
  return Math.hypot(x - a.x - dx * u, z - a.z - dz * u);
}
function scenery() {
  let best = 0,
    from = 180;
  for (let i = 170; i < 300; i += 5) {
    const gain = (34 * plen) / N - pts[i].distanceTo(pts[i + 34]);
    if (gain > best) {
      best = gain;
      from = i;
    }
  }
  const a = pts[from],
    b = pts[from + 34],
    len = a.distanceTo(b);
  cut = [a, b];
  const dirt = P(
    world,
    "b",
    0xa16207,
    (a.x + b.x) / 2,
    0.03,
    (a.z + b.z) / 2,
    7,
    0.05,
    len,
  );
  dirt.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
  walls = pts.map((p, i) => {
    const d = tan[(i + 6) % N].clone().sub(tan[(i + N - 6) % N]),
      t = tan[i];
    return d.length() > 0.3 ? -Math.sign(d.x * t.z - d.z * t.x) : 0;
  });
  walls.forEach((w, i) => {
    if (w && i % 3 == 0) {
      const q = at(i, w * 10.4);
      [0, 1, 2].forEach((j) =>
        P(
          world,
          "y",
          (i / 3 + j) & 1 ? 0xdc2626 : 0xf8fafc,
          q.x,
          elev(i) + 0.3 + j * 0.5,
          q.z,
          0.8,
          0.5,
          0.8,
        ),
      );
    }
  });
  const water = P(world, "b", 0x0ea5e9, pts[86].x, 0, pts[86].z, 44, 0.02, 26);
  water.rotation.y = Math.atan2(tan[86].x, tan[86].z) + 1.5708;
  water.position.y = -0.02;
  for (let i = 70; i < 104; i += 4) {
    [-10, 10].forEach((o) => {
      const q = at(i, o),
        h = elev(i);
      P(world, "y", 0x78716c, q.x, h / 2, q.z, 0.5, h + 0.2, 0.5);
      P(world, "b", 0x92400e, q.x, h + 1, q.z, 0.5, 0.3, 4.5).rotation.y =
        Math.atan2(tan[i].x, tan[i].z);
    });
  }
  for (let i = 205; i <= 235; i += 3) {
    const g = new T.Group();
    g.position.set(pts[i].x, 0, pts[i].z);
    g.rotation.y = Math.atan2(tan[i].x, tan[i].z);
    world.add(g);
    [-11, 11].forEach((x) => P(g, "b", 0x57534e, x, 4, 0, 1.5, 8, 4));
    P(g, "b", 0x44403c, 0, 8.6, 0, 24, 1.4, 4);
    P(g, "b", 0xfde047, 0, 7.8, 0, 3, 0.2, 0.6);
  }
}
function collide() {
  const live = karts.filter((k) => !k.out);
  live.forEach((a, i) => {
    live.slice(i + 1).forEach((b) => {
      const dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz);
      if (d >= 2.7 || Math.abs(a.y - b.y) > 1.2) return;
      const nx = d ? dx / d : 1,
        nz = d ? dz / d : 0,
        o = (2.7 - d) / 2;
      a.x -= nx * o;
      a.z -= nz * o;
      b.x += nx * o;
      b.z += nz * o;
      const v = (a.v + b.v) / 2;
      a.v += (v - a.v) * 0.3;
      b.v += (v - b.v) * 0.3;
      if ((a.me || b.me) && o > 0.15) tone(120, 0.1, "square", 0.08, 60);
    });
    if (a.me)
      ghosts.forEach((g) => {
        const p = g.g.position,
          dx = a.x - p.x,
          dz = a.z - p.z,
          d = Math.hypot(dx, dz);
        if (d < 2.7 && d > 0) {
          a.x += (dx / d) * (2.7 - d);
          a.z += (dz / d) * (2.7 - d);
        }
      });
  });
}
/* objets partagés entre potes */
function receive(q) {
  if (!Array.isArray(q.ev)) return;
  q.ev.slice(-4).forEach((e) => {
    if (!e || gotEv.has(e.id) || ![e.x, e.z, e.vx, e.vz].every(Number.isFinite))
      return;
    gotEv.add(e.id);
    if (e.it == "Banane") traps.push({ type: "ban", m: banana(e.x, e.z) });
    if (e.it == "Bombe")
      traps.push({
        type: "bomb",
        m: bomb(e.x, e.z),
        vx: e.vx,
        vz: e.vz,
        t: 1.1,
      });
  });
}
function use(k) {
  const it = k.item;
  if (!it || (k.me && roll > 0)) return;
  k.item = null;
  const sx = Math.sin(k.a),
    sz = Math.cos(k.a);
  if (it == "Turbo") {
    k.boost = k.s.boost;
    if (k.me) tone(200, 0.6, "sawtooth", 0.1, 900);
  }
  if (it == "Banane")
    traps.push({
      type: "ban",
      m: banana(k.x - sx * 3.5, k.z - sz * 3.5),
    });
  if (it == "Bombe")
    traps.push({
      type: "bomb",
      m: bomb(k.x + sx * 3, k.z + sz * 3),
      vx: sx * (k.v + 22),
      vz: sz * (k.v + 22),
      t: 1.1,
      owner: k,
    });
  if (k.me) {
    const t = it == "Turbo" ? null : traps[traps.length - 1];
    if (t)
      mine = [
        ...mine.slice(-3),
        {
          id: Math.random().toString(36).slice(2, 9),
          it,
          x: t.m.position.x,
          z: t.m.position.z,
          vx: t.vx || 0,
          vz: t.vz || 0,
        },
      ];
    if (it != "Turbo") tone(500, 0.2, "square", 0.07, 150);
    if (infinite) k.item = it;
  }
}
function boom(o) {
  const p = o.m.position;
  tone(90, 0.8, "sawtooth", 0.2, 25);
  burst(p.x, 1, p.z, [0xff5a00, 0xfde047, 0xef4444, 0x374151], 40, 14);
  karts.forEach((k) => {
    if (Math.hypot(k.x - p.x, k.z - p.z) < 8) {
      k.stun = 1.6;
      k.v *= 0.2;
    }
  });
  world.remove(o.m);
}

function panel() {
  $("adm").innerHTML = admin
    ? "<b>Mode admin</b><br>" +
      [
        ["coins", "+1000 pièces"],
        ["all", "Tout débloquer"],
        ["max", "Améliorations max"],
        ["bomb", "Donner une bombe"],
        ["inf", "Objets infinis : " + (infinite ? "oui" : "non")],
        ["win", "Gagner la course"],
        ["close", "Fermer"],
      ]
        .map(([a, n]) => `<button data-a="${a}">${n}</button>`)
        .join("")
    : '<b>Code admin</b><p><input id="code" type="password" maxlength="4" inputmode="numeric"></p><button data-a="ok">Valider</button><button data-a="close">Fermer</button>';
}
function toggle(on) {
  if (on) return;
  paused = on;
  confortJeu.etatPartie?.(paused);
  keys = {};
  $("adm").style.display = on ? "block" : "none";
  if (on) {
    panel();
    if (!admin) setTimeout(() => $("code").focus && $("code").focus());
  }
}
function login() { return; }
$("adm").onclick = (e) => {
  return; /* Ancien panneau désactivé. */
  const a = e.target.dataset.a;
  if (!a) return;
  e.target.blur();
  if (a == "close") return toggle(false);
  if (a == "ok") return login();
  if (a == "coins") S.coins += 1000;
  if (a == "all")
    SKINS.forEach((l, k) =>
      l.forEach((v, i) => {
        if (!S.own.includes(k + "-" + i)) S.own.push(k + "-" + i);
      }),
    );
  if (a == "max") S.up = S.up.map(() => [5, 5, 5, 5]);
  if (a == "bomb" && karts[0]) {
    karts[0].item = "Bombe";
    roll = 0;
  }
  if (a == "inf") infinite = !infinite;
  if (a == "win" && racing) {
    karts[0].prog = N * LAPS;
    toggle(false);
    count = 0;
    return;
  }
  save();
  panel();
  if (!racing) {
    load();
    menu();
  }
};
function step(k, dt) {
  k.stun -= dt;
  k.boost -= dt;
  k.spin.forEach((h) => (h.rotation.x += k.v * dt * 1.6));
  k.flames.forEach((f) => {
    f.visible = k.boost > 0;
    f.scale.y = rnd(0.7, 1.8);
  });
  let turn = 0,
    brake = false;
  if (k.me && !k.done) {
    turn =
      (keys.arrowleft || keys.q || keys.a ? 1 : 0) -
      (keys.arrowright || keys.d ? 1 : 0);
    brake = keys.arrowdown || keys.s;
  } else {
    let off = k.off * (S.d > 1 ? 0.4 : 1);
    if (S.d)
      [...traps, ...haz].forEach(({ m }) => {
        const n = (k.i + 12) % N,
          c = pts[n],
          t = tan[n],
          mx = m.position.x - c.x,
          mz = m.position.z - c.z;
        if (Math.abs(mx * t.x + mz * t.z) < 14) {
          const lo = mx * t.z - mz * t.x;
          if (Math.abs(lo - off) < 4) off = lo > 0 ? lo - 5 : lo + 5;
        }
      });
    const q = at(k.i + (S.d > 1 ? 8 : 10), off);
    let d = Math.atan2(q.x - k.x, q.z - k.z) - k.a;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    turn = Math.max(-1, Math.min(1, d * 3));
    if (k.item && (k.wait -= dt) < 0) use(k);
  }
  const p = pts[k.i],
    grass = Math.hypot(k.x - p.x, k.z - p.z) > 10.5 && segd(k.x, k.z) > 4.5;
  if (k.me && k.stun > 0) k.hit = 1;
  let max =
    k.s.v *
    (!k.me && karts[0].prog - k.prog > 40 ? 1.08 : 1) *
    (k.boost > 0 ? 1.5 : 1) *
    (grass && k.boost <= 0 ? 0.5 : 1) *
    (brake ? 0.35 : 1) *
    (k.stun > 0 ? 0.15 : 1);
  k.v += Math.max(
    -40 * dt,
    Math.min((k.boost > 0 ? 50 : k.s.acc) * dt, max - k.v),
  );
  k.a += turn * k.s.turn * dt * Math.min(1, k.v / 10);
  k.x += Math.sin(k.a) * k.v * dt;
  k.z += Math.cos(k.a) * k.v * dt;
  let best = k.i,
    bd = 1e9;
  for (let j = -15; j <= 40; j++) {
    const i = (k.i + j + N) % N,
      d = (pts[i].x - k.x) ** 2 + (pts[i].z - k.z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  let dlt = best - k.i;
  if (dlt > N / 2) dlt -= N;
  if (dlt < -N / 2) dlt += N;
  k.i = best;
  k.prog += dlt;
  if (pontEte) {
    pontEte.rotation.order = "YXZ";
    pontEte.rotation.x = -Math.max(0, Math.sin(time * 0.7)) * 1.15;
    if (
      k.me &&
      k.i >= 94 &&
      k.i <= 97 &&
      Math.hypot(k.x - pts[95].x, k.z - pts[95].z) < 2.2 &&
      pontEte.rotation.x === 0 &&
      dlt > 0
    ) {
      k.prog += 121 - k.i;
      k.i = 121;
      k.x = pts[121].x;
      k.z = pts[121].z;
      k.a = Math.atan2(tan[121].x, tan[121].z);
      k.boost = 1;
      say("Raccourci du pont");
    }
  }
  const w = walls[k.i];
  if (w && segd(k.x, k.z) > 4.5) {
    const c = pts[k.i],
      t = tan[k.i],
      o = (k.x - c.x) * t.z - (k.z - c.z) * t.x,
      over = o * w - 8.8;
    if (over > 0 && over < 6) {
      k.x -= t.z * w * over;
      k.z += t.x * w * over;
      k.v *= 0.985;
    }
  }
  if (bd > 900) {
    const q = at(k.i, 0),
      t = tan[k.i];
    k.x = q.x;
    k.z = q.z;
    k.a = Math.atan2(t.x, t.z);
    k.v = 8;
  }
  boxes.forEach((b) => {
    const p = b.m.position;
    if (b.off <= 0 && Math.hypot(p.x - k.x, p.z - k.z) < 2.4) {
      b.off = 4;
      burst(p.x, 1.5, p.z, [0xf472b6, 0x22d3ee, 0xfde047, 0xa3e635], 18, 8);
      if (k.me) {
        tone(660, 0.25, "square", 0.08, 1320);
        earned += 2;
        k.nb = (k.nb || 0) + 1;
      }
      if (!k.item) {
        k.item = ["Turbo", "Banane", "Bombe"][(Math.random() * 3) | 0];
        k.wait = rnd(1, 4);
        if (k.me) roll = 1;
      }
    }
  });
  /* dérapage, tremplins, accélérateurs, obstacles */
  if (turn && k.v > 24 && k.me) k.drift += dt * Math.abs(turn);
  else {
    if (k.drift > 1.1) {
      k.boost = Math.max(k.boost,k.drift>2?1.55:.9);
      if (k.me) say(k.drift>2?"Super turbo !":"Mini-turbo !", 0.7);
    }
    k.drift = 0;
  }
  if (k.drift > 1.1 && Math.random() < 0.5)
    burst(
      k.x - Math.sin(k.a) * 2,
      0.3,
      k.z - Math.cos(k.a) * 2,
      [0x22d3ee, 0xfde047],
      1,
      4,
    );
  const near = (m, r) => Math.hypot(m.position.x - k.x, m.position.z - k.z) < r;
  k.inv -= dt;
  if (k.me && k.boost > 0.95 && k.boost < 1.01 && k.y == 0)
    tone(300, 0.3, "sawtooth", 0.06, 800);
  if (k.y == 0) {
    if (pads.some((m) => near(m, 3.2))) k.boost = Math.max(k.boost, 1);
    if (k.v > 15 && ramps.some((m) => near(m, 3.5))) k.vy = 11;
  }
  k.vy -= 28 * dt;
  k.y += k.vy * dt;
  if (k.y <= 0) {
    k.y = 0;
    k.vy = 0;
  }
  if (k.y < 1.5 && k.inv <= 0 && haz.some((h) => near(h.m, 2.6))) {
    k.stun = 0.9;
    k.v *= 0.4;
    k.inv = 2;
  }
  k.g.position.set(k.x, k.y + elev(k.i), k.z);
  k.g.rotation.set(
    -k.vy * 0.02,
    k.a + (k.stun > 0 ? k.stun * 12 : turn * (k.drift > 0.4 ? 0.35 : 0.12)),
    0,
    "YXZ",
  );
}
onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (k == "i") return toggle($("adm").style.display != "block");
  if (e.target.tagName == "INPUT") {
    if (k == "enter") login();
    return;
  }
  if (k == " " || k.startsWith("arrow")) e.preventDefault();
  keys[k] = true;
  if (k == " " && racing && count <= 0) use(karts[0]);
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => (keys = {});
document.querySelectorAll("#pad button").forEach((b) => {
  const k = b.dataset.k;
  b.onpointerdown = (e) => {
    e.preventDefault();
    keys[k] = true;
    if (k == " " && racing && count <= 0) use(karts[0]);
  };
  b.onpointerup =
    b.onpointerleave =
    b.onpointercancel =
      () => (keys[k] = false);
});
const clock = new T.Clock();
load();
menu();
(function loop() {
  confortJeu.animer(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if ((note -= dt) < 0) $("msg").textContent = "";
  if (paused) {
    ren.render(scene, cam);
    return;
  }
  const me = karts[0];
  if (racing) {
    if (count > 0) {
      count -= dt;
      say(count > 0.5 ? String(Math.ceil(count - 0.5)) : "Partez !", 0.6);
      karts.forEach((k) => {
        k.g.position.set(k.x, 0, k.z);
        k.g.rotation.y = k.a;
      });
    } else {
      time += dt;
      karts.forEach((k) => {
        if (k.out) return;
        step(k, dt);
        if (!k.done && k.prog >= N * LAPS) k.done = time;
      });
      chronoTour(me);
      collide();
      haz.forEach((h) => {
        const q = at(h.i, Math.sin(time * 1.3 + h.i) * 7.5);
        h.m.position.set(q.x, 1.6, q.z);
        h.m.rotation.z = time * 3;
      });
      if (S.m == 1 && (elimT -= dt) < 0 && !me.done) {
        elimT = 16;
        const alive = karts.filter((k) => !k.out),
          last = alive.reduce((a, b) => (a.prog < b.prog ? a : b));
        if (last == me) {
          me.place = alive.length + ghosts.size;
          me.done = time;
        } else {
          last.out = true;
          last.g.visible = false;
          last.x = last.z = 1e5;
          last.prog = -1e6;
          say("💀 Un pilote éliminé");
          if (alive.length == 2) me.done = time;
        }
      }
      roll -= dt;
      boxes.forEach((b) => {
        b.off -= dt;
        b.m.visible = b.off <= 0;
        b.m.rotation.y += dt * 2;
        b.m.rotation.x = Math.sin(time * 2) * 0.25;
        b.m.position.y = 1.5 + Math.sin(time * 3 + b.m.position.x) * 0.25;
        b.m.scale.setScalar(Math.min(1.7, Math.max(0, -b.off * 5)));
      });
      traps = traps.filter((o) => {
        const m = o.m.position;
        if (o.type == "bomb") {
          o.t -= dt;
          m.x += o.vx * dt;
          m.z += o.vz * dt;
          m.y = 1 + Math.sin((Math.max(0, o.t) / 1.1) * Math.PI) * 4;
          o.m.rotation.y = Math.atan2(o.vx, o.vz);
          o.m.spark.scale.setScalar(rnd(0.12, 0.4));
          if (
            o.t < 0 ||
            karts.some(
              (k) => k != o.owner && Math.hypot(k.x - m.x, k.z - m.z) < 2.5,
            )
          ) {
            boom(o);
            return false;
          }
          return true;
        }
        o.m.rotation.y += dt;
        const k = karts.find((k) => Math.hypot(k.x - m.x, k.z - m.z) < 2);
        if (k) {
          k.stun = 1.2;
          burst(m.x, 0.5, m.z, [0xfde047], 10, 6);
          world.remove(o.m);
          return false;
        }
        return true;
      });
    }
    parts = parts.filter((o) => {
      o.life -= dt;
      o.vy -= 20 * dt;
      const p = o.m.position;
      p.x += o.vx * dt;
      p.y += o.vy * dt;
      p.z += o.vz * dt;
      if (o.life < 0) {
        world.remove(o.m);
        return false;
      }
      return true;
    });
    const rank =
      me.place ||
      1 +
        karts.filter(
          (k) =>
            k != me &&
            (me.done ? k.done && k.done < me.done : k.done || k.prog > me.prog),
        ).length;
    const ahead = [...ghosts.values()].filter((o) => o.p > me.prog).length;
    hud(me, rank + ahead);
    if (me.done) MathV7.verifier();
    if (me.done) {
      racing = false;
      if (rank == 1 && S.m != 2) S.wins[S.c] = 1;
      const rec = S.m == 2 && (!S.best[S.c] || me.done < S.best[S.c]);
      if (rec) S.best[S.c] = +me.done.toFixed(1);
      const place =
          me.place ||
          rank + [...ghosts.values()].filter((o) => o.p > me.prog).length,
        won = defis(me, place).filter((d) => d[1]).length,
        gain =
          Math.round(
            ((S.m == 2
              ? rec
                ? 90
                : 30
              : [100, 70, 50, 35, 25, 15][rank - 1]) +
              won * 40) *
              [1, 1.5, 2, 3][S.d],
          ) + earned;
      document
        .querySelectorAll(".h")
        .forEach((e) => (e.style.display = "none"));
      S.coins += gain;
      save();
      load();
      menu(
        (rank == 1 ? "🏆 Victoire ! " : `Tu finis ${place}ᵉ. `) +
          `${rec ? "Nouveau record ! " : ""}${won}/4 défis, +${gain} 🪙`,
      );
      $("menu").style.display = "block";
      if (saisonJeu === "newyear") {
        const feu = document.createElement("div");
        feu.style.cssText =
          "position:fixed;inset:0;pointer-events:none;z-index:500;overflow:hidden";
        document.body.append(feu);
        for (let i = 0; i < 60; i++) {
          const point = document.createElement("i"),
            a = (i * Math.PI) / 10,
            x = Math.cos(a) * 86,
            y = Math.sin(a) * 86;
          point.style.cssText =
            "position:absolute;width:6px;height:6px;border-radius:50%;background:" +
            ["#ffaf62", "#bfffea", "#fb82ad"][i % 3] +
            ";top:" +
            (20 + (Math.floor(i / 20) % 2) * 30) +
            "%;left:" +
            (22 + Math.floor(i / 20) * 28) +
            "%;transform:translate(" +
            x +
            "px," +
            y +
            "px)";
          feu.append(point);
          if (
            !document.documentElement.classList.contains("repos") &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            point.animate(
              [
                { transform: "translate(0,0)" },
                { transform: point.style.transform, opacity: 0 },
              ],
              { duration: 1200, delay: Math.floor(i / 20) * 270, fill: "both" },
            );
        }
        setTimeout(() => feu.remove(), 2200);
      }
      $("menu").scrollTop = 0;
      $("pad").style.display = "none";
    }
  }
  const car0 = karts[0],
    dx = Math.sin(car0.a),
    dz = Math.cos(car0.a);
  if (racing) {
    cam.clearViewOffset();
    cam.fov += ((car0.boost > 0 ? 84 : 68) - cam.fov) * 0.1;
    cam.updateProjectionMatrix();
    const h = elev(car0.i);
    cam.position.set(car0.x - dx * 10, 5.5 + h, car0.z - dz * 10);
    cam.lookAt(car0.x + dx * 6, 1 + h, car0.z + dz * 6);
  } else {
    const a = car0.a + performance.now() / 2500;
    car0.g.position.set(car0.x, 0, car0.z);
    car0.g.rotation.y = car0.a;
    karts.forEach((k, i) => (k.g.visible = i == 0));
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      innerHeight * 0.3,
      innerWidth,
      innerHeight,
    );
    cam.position.set(car0.x + Math.sin(a) * 8, 3.8, car0.z + Math.cos(a) * 8);
    cam.lookAt(car0.x, 1, car0.z);
  }
  if (engG) {
    engG.gain.value = racing && !mute && !paused ? 0.035 : 0;
    eng.frequency.value = 45 + karts[0].v * 3.5;
  }
  sync();
  ren.render(scene, cam);
})();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "jeu-de-voiture",
    ...objectifsJeux["jeu-de-voiture"],
    modeBilan: () => [CIRCUITS[S.c].n, S.m, S.d].join(" / "),
    mesures: (valeur) => [
      karts[0]?.v * 4,
      earned,
      S.up.flat().reduce((a, b) => a + b, 0),
      S.m === 2 ? (100 * karts[0]?.prog) / (N * LAPS) : 0,
      S.d === 3 ? (100 * karts[0]?.prog) / (N * LAPS) : 0,
    ],
    defis: () => [
      S.up.flat().some((v) => v > 0),
      S.best.some((v) => v > 0),
      S.up.some((l) => l.every((v) => v > 0)),
      S.best.filter((v) => v > 0).length >= 3,
    ],
    actions: [
      {id:"niveau129",label:"Circuit",default:1,min:1,max:CIRCUITS.length},
      { id: "coins", label: "Pièces", default: 10000, min: 0, max: 1000000 },
      { id: "max", label: "Améliorations maximales" },
      { id: "unlock", label: "Tous les skins" },
      { id: "boost", label: "Basculer les bonus illimités" },
    ],
  },
  () => S.wins.reduce((a, b) => a + b, 0),
  {
    niveau129: (v) => { if(racing)throw Error("Retourne au garage.");choixCircuit=S.c=v-1;menu();return CIRCUITS[S.c].n },
    coins: (v) => {
      S.coins = v;
      save();
      if (!racing) menu();
    },
    max: (v) => {
      S.up = S.up.map(() => [5, 5, 5, 5]);
      save();
      if (!racing) menu();
    },
    unlock: (v) => {
      SKINS.forEach((l, k) =>
        l.forEach((_, i) => {
          if (!S.own.includes(k + "-" + i)) S.own.push(k + "-" + i);
        }),
      );
      save();
      if (!racing) menu();
    },
    boost: (v) => {
      infinite = !infinite;
    },
  },
);
MathV7.option("Retour au garage", () => {
  if (racing) throw Error("Termine la course avant de changer de kart");
  menu();
});
