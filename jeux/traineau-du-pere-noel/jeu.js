const $ = (id) => document.getElementById(id),
  T = THREE,
  rnd = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[(Math.random() * a.length) | 0];

/* sauvegarde */
const today = new Date().toDateString();
let S = {
  w: 0,
  own: ["s0", "r0", "h0", "a0"],
  eq: { s: "s0", r: "r0", h: "h0", a: "a0" },
  col: 0xc8283c,
  best: 0,
  ach: [],
  st: {},
  day: "",
  d: {},
  done: [],
};
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("noel3d-v2")));
  S.best = S.best || +stockageJeux.getItem("noel3d") || 0;
} catch (problem) {
  MathV7.storageError(problem, "read");
}
if (S.day !== today) {
  S.day = today;
  S.d = {};
  S.done = [];
}
const save = () => {
  try {
    stockageJeux.setItem("noel3d-v2", JSON.stringify(S));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};

/* boutique, succès, missions : [id, nom, prix] ; prix -1 = récompense */
const items = {
  s: [
    ["s0", "Normal", 0],
    ["s1", "Biscuit", 25],
    ["s2", "Train", 60],
    ["s3", "Dragon", 100],
    ["s4", "Arc-en-ciel", -1],
    ["s5", "Bonbon", 30],
    ["s6", "Maison", 75],
  ],
  r: [
    ["r0", "Marron", 0],
    ["r1", "Blanc", 15],
    ["r2", "Nuit", 45],
    ["r3", "Glace", 80],
    ["r4", "Doré", 120],
    ["r5", "Panda", 35],
    ["r6", "Lave", 150],
  ],
  h: [
    ["h0", "Bonnet rouge", 0],
    ["h1", "Bonnet vert", 10],
    ["h2", "Chapeau noir", 20],
    ["h3", "Sapin", 30],
    ["h4", "Couronne", 50],
    ["h5", "Feuille", 5],
    ["h6", "Cache-oreilles", 8],
  ],
  a: [
    ["a0", "Aucun", 0],
    ["a1", "Guirlande", 15],
    ["a2", "Cadeaux", 20],
    ["a3", "Lampes", 30],
    ["a4", "Étoiles", 70],
    ["a5", "Nœud", 5],
    ["a6", "Cloches", 8],
    ["a7", "Écharpe", 12],
  ],
};
/* [nom, prix, couleur, patins, forme] */
const SK = [
  ["Vert", 10, 0x15803d, 0xfbbf24],
  ["Bleu", 10, 0x1d4ed8, 0xe2e8f0],
  ["Rose", 15, 0xdb2777, 0xfbcfe8],
  ["Noir", 20, 0x111827, 0xef4444],
  ["Argent", 35, 0x94a3b8, 0xf8fafc],
  ["Or", 90, 0xd99a06, 0xfff1b8],
  ["Train vert", 65, 0x166534, 0xfbbf24, "s2"],
  ["Train bleu", 70, 0x1e40af, 0xe2e8f0, "s2"],
  ["Dragon rouge", 110, 0xb91c1c, 0xfbbf24, "s3"],
  ["Dragon noir", 130, 0x18181b, 0xa855f7, "s3"],
  ["Maison bleue", 80, 0x1e3a8a, 0xfbbf24, "s6"],
  ["Bonbon bleu", 45, 0x0891b2, 0x22d3ee, "s5"],
];
SK.forEach((v, i) => items.s.push(["s" + (i + 7), v[0], v[1]]));
/* [nom, prix, pelage, détails, matière] */
const RE = [
  ["Gris", 10, 0x6b7280, 0xe5e7eb, ""],
  ["Noir", 15, 0x18181b, 0xa1a1aa, ""],
  ["Roux", 15, 0xc2410c, 0xfed7aa, ""],
  ["Rose", 20, 0xf472b6, 0xfce7f3, ""],
  ["Bleu", 25, 0x2563eb, 0xbfdbfe, ""],
  ["Vert", 25, 0x16a34a, 0xbbf7d0, ""],
  ["Violet", 30, 0x7e22ce, 0xe9d5ff, ""],
  ["Argent", 60, 0x9ca3af, 0xffffff, "m"],
  ["Rubis", 90, 0xbe123c, 0xfda4af, "m"],
  ["Fantôme", 100, 0xccfbf1, 0x2dd4bf, "t"],
];
RE.forEach((v, i) => items.r.push(["r" + (i + 7), v[0], v[1]]));
const ach = [
  ["Premier colis", "g", 1, 5],
  ["Collectionneur : 50 cadeaux", "g", 50, 20],
  ["Marathon : 1000 m en une course", "run", 1000, 25],
  ["Acrobate : 30 sauts", "j", 30, 10],
  ["Maître du gel : 5 congélations", "f", 5, 15],
  ["Chasseur de géants : 10 esquivés", "gi", 10, 30],
  ["Explorateur : niveau 5", "lv", 5, 30],
  ["Vaincre un boss", "ye", 1, 25],
];
const pool = [
  ["Ramasser 15 cadeaux", "g", 15],
  ["Parcourir 1500 m", "m", 1500],
  ["Sauter 15 fois", "j", 15],
  ["Esquiver 3 géants", "gi", 3],
  ["Prendre 2 congélations", "f", 2],
];
let seed = [...today].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const missions = [0, 1, 2].map((i) => pool[((seed % 5) + i) % 5]);
function bump(k, n) {
  S.st[k] = (S.st[k] || 0) + n;
  S.d[k] = (S.d[k] || 0) + n;
  check();
}
function check() {
  ach.forEach(([n, k, v, p], i) => {
    if (!S.ach.includes(i) && (S.st[k] || 0) >= v) {
      S.ach.push(i);
      S.w += p;
      say("🏆 " + n + " : +" + p + " 🎁");
      save();
    }
  });
  missions.forEach(([n, k, v], i) => {
    if (!S.done.includes(i) && (S.d[k] || 0) >= v) {
      S.done.push(i);
      S.w += 15;
      say("✅ Mission réussie : +15 🎁");
      if (S.done.length == 3 && !S.own.includes("s4")) {
        S.own.push("s4");
        say(" Traîneau Arc-en-ciel débloqué !");
      }
      save();
    }
  });
}

/* scène */
const scene = new T.Scene();
scene.background = new T.Color(0x0b1030);
scene.fog = new T.Fog(0x0b1030, 45, 175);
const cam = new T.PerspectiveCamera(65, 1, 0.1, 500),
  ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
document.body.prepend(ren.domElement);
const resize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize = resize;
resize();
scene.add(new T.HemisphereLight(0xbbccff, 0x445577, 0.95));
const sun = new T.DirectionalLight(0xffffff, 0.55);
sun.position.set(5, 10, 7);
scene.add(sun);
const geo = {
  b: new T.BoxGeometry(1, 1, 1),
  s: new T.SphereGeometry(1, 12, 10),
  c: new T.ConeGeometry(1, 1, 8),
  y: new T.CylinderGeometry(1, 1, 1, 10),
  t: new T.TorusGeometry(1, 0.16, 6, 16, 4.2),
};
const mats = {};
function mat(c, t = "") {
  return (mats[c + t] =
    mats[c + t] ||
    (t == "g"
      ? new T.MeshBasicMaterial({ color: c })
      : t == "t"
        ? new T.MeshPhongMaterial({
            color: c,
            transparent: true,
            opacity: 0.75,
            shininess: 90,
            emissive: 0x114466,
          })
        : t == "m"
          ? new T.MeshPhongMaterial({
              color: c,
              shininess: 80,
              specular: 0xffffcc,
            })
          : new T.MeshLambertMaterial({ color: c })));
}
function P(p, k, c, x, y, z, a, b = a, d = a, t) {
  const m = new T.Mesh(geo[k], mat(c, t));
  m.position.set(x, y, z);
  m.scale.set(a, b, d);
  p.add(m);
  return m;
}
const ground = P(scene, "b", 0xdde6ff, 0, -1, -90, 220, 2, 280);
ground.material = ground.material.clone();
P(scene, "s", 0xfff6c8, 40, 45, -200, 8, 8, 8, "g").material =
  new T.MeshBasicMaterial({ color: 0xfff6c8, fog: false });

/* aurores boréales */
const auroraU = { t: { value: 0 } };
[
  [0x33ffaa, 45, 0],
  [0x55aaff, 58, 2],
  [0xbb66ff, 70, 4],
].forEach(([c, y, o]) => {
  const m = new T.Mesh(
    new T.PlaneGeometry(420, 40, 60, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      uniforms: {
        t: auroraU.t,
        c: { value: new T.Color(c) },
        o: { value: o },
      },
      vertexShader:
        "uniform float t,o;varying vec2 v;void main(){v=uv;vec3 p=position;p.y+=sin(p.x*.03+t*.4+o)*9.;p.z+=sin(p.x*.05+t*.3)*8.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
      fragmentShader:
        "uniform float t,o;uniform vec3 c;varying vec2 v;void main(){float r=.55+.45*sin(v.x*90.+sin(v.x*17.+t)*4.+o);float a=smoothstep(0.,.15,v.y)*(1.-v.y)*sin(v.x*3.1416)*r;gl_FragColor=vec4(c,a*.75);}",
    }),
  );
  m.position.set(0, y, -220);
  scene.add(m);
});

/* traîneau et rennes */
const sled = new T.Group();
scene.add(sled);
let legs = [],
  glows = [],
  trail = false;
function hat(g, id, x, y, z) {
  const h = new T.Group();
  h.position.set(x, y, z);
  g.add(h);
  if (id == "h5") {
    [-1, 1].forEach((k) =>
      P(h, "s", 0x16a34a, k * 0.17, 0.04, 0, 0.2, 0.05, 0.11),
    );
    [-0.06, 0.06].forEach((a) =>
      P(h, "s", 0xef4444, a, 0.11, 0, 0.07, 0.07, 0.07, "m"),
    );
  }
  if (id == "h6") {
    P(h, "t", 0x1f2937, 0, -0.18, 0, 0.31, 0.31, 0.31).rotation.z = -0.5;
    [-1, 1].forEach((k) =>
      P(h, "s", 0xf472b6, k * 0.3, -0.2, 0, 0.11, 0.17, 0.17),
    );
  }
  if (id == "h0" || id == "h1") {
    const c = id == "h0" ? 0xc8283c : 0x15803d;
    P(h, "y", 0xffffff, 0, 0, 0, 0.32, 0.12, 0.32);
    P(h, "c", c, 0, 0.38, 0, 0.29, 0.65, 0.29).rotation.z = -0.25;
    P(h, "s", id == "h0" ? 0xffffff : 0xfbbf24, 0.15, 0.72, 0, 0.11);
  }
  if (id == "h2") {
    P(h, "y", 0x171724, 0, 0, 0, 0.45, 0.07, 0.45);
    P(h, "y", 0x171724, 0, 0.33, 0, 0.28, 0.6, 0.28);
    P(h, "y", 0xc8283c, 0, 0.12, 0, 0.29, 0.14, 0.29);
  }
  if (id == "h3") {
    [0, 1, 2].forEach((i) =>
      P(
        h,
        "c",
        0x15803d,
        0,
        0.15 + i * 0.25,
        0,
        0.42 - i * 0.1,
        0.4,
        0.42 - i * 0.1,
      ),
    );
    P(h, "s", 0xfde047, 0, 0.95, 0, 0.12, 0.12, 0.12, "g");
  }
  if (id == "h4") {
    P(h, "y", 0xfbbf24, 0, 0.06, 0, 0.31, 0.2, 0.31, "m");
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      P(
        h,
        "c",
        0xfbbf24,
        Math.cos(a) * 0.27,
        0.3,
        Math.sin(a) * 0.27,
        0.07,
        0.3,
        0.07,
        "m",
      );
      P(
        h,
        "s",
        0xf43f5e,
        Math.cos(a) * 0.31,
        0.08,
        Math.sin(a) * 0.31,
        0.05,
        0.05,
        0.05,
        "g",
      );
    }
  }
}
function deer(x, z, id) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  sled.add(g);
  const [c, c2, t] =
    {
      r0: [0x8d5524, 0xe7c9a0, ""],
      r1: [0xf1f5f9, 0x93c5fd, ""],
      r2: [0x1e1b4b, 0xfde68a, ""],
      r3: [0x9be8ff, 0xffffff, "t"],
      r4: [0xe8a80c, 0xfff1b8, "m"],
      r5: [0xf8fafc, 0x111827, ""],
      r6: [0x2b1010, 0xff6a00, ""],
    }[id] || RE[id.slice(1) - 7].slice(2);
  if (id == "r6")
    [-0.45, -0.1, 0.25, 0.6].forEach((zz) =>
      P(g, "c", 0xff7a18, 0, 1.5, zz, 0.12, 0.42, 0.12, "g"),
    );
  P(g, "s", c, 0, 1, 0, 0.42, 0.45, 0.8, t);
  P(g, "s", c2, 0, 0.95, -0.55, 0.3, 0.35, 0.25, t);
  P(g, "y", c, 0, 1.45, -0.7, 0.17, 0.7, 0.17, t).rotation.x = -0.6;
  P(g, "s", c, 0, 1.82, -0.95, 0.27, 0.27, 0.38, t);
  P(g, "s", 0xff2a2a, 0, 1.78, -1.32, 0.11, 0.11, 0.11, "g");
  P(g, "s", c2, 0, 1.12, 0.78, 0.14, 0.14, 0.14, t);
  [-1, 1].forEach((k) => {
    P(g, "s", 0x111111, k * 0.2, 1.92, -1.2, 0.05);
    [
      [0.25, 2.3, 0.6, -0.5],
      [0.45, 2.5, 0.4, -1.2],
      [0.22, 2.58, 0.35, 0.2],
    ].forEach(
      ([a, y, l, r]) =>
        (P(
          g,
          "y",
          id == "r0" ? 0x5b3a1a : c2,
          k * a,
          y,
          -0.85,
          0.04,
          l,
          0.04,
          t,
        ).rotation.z = r * k),
    );
    [-0.4, 0.45].forEach((lz) => {
      const L = new T.Group();
      L.position.set(k * 0.25, 0.8, lz);
      g.add(L);
      P(L, "y", c, 0, -0.35, 0, 0.09, 0.7, 0.09, t);
      P(L, "b", 0x222222, 0, -0.72, 0, 0.17, 0.14, 0.2);
      L.ph = (lz < 0 ? 0 : 2) + (k < 0 ? 0 : 0.6);
      legs.push(L);
    });
  });
  if (id == "r2")
    for (let i = 0; i < 9; i++)
      P(
        g,
        "s",
        0xfde047,
        pick([-0.4, 0.4]),
        rnd(0.8, 1.3),
        rnd(-0.5, 0.5),
        0.05,
        0.05,
        0.05,
        "g",
      );
  if (id == "r3")
    [-0.3, 0, 0.35].forEach((zz) =>
      P(g, "c", 0xdffaff, 0, 1.55, zz, 0.13, 0.5, 0.13, "t"),
    );
  hat(g, S.eq.h, 0, 2.08, -0.9);
}
function build() {
  sled.clear();
  legs = [];
  glows = [];
  let { s, r, h, a } = S.eq,
    col = 0xc8283c;
  const x = SK[s.slice(1) - 7];
  if (x) {
    col = x[2];
    s = x[4] || "s0";
  }
  trail = a == "a4";
  const run = x
      ? x[3]
      : s == "s1"
        ? 0xffffff
        : s == "s3"
          ? 0xbff3ff
          : s == "s4"
            ? 0x5eead4
            : 0xfbbf24,
    glow = s == "s4" ? "g" : "m";
  const body =
    s == "s1" ? 0xa85f24 : s == "s5" ? 0xfff1f2 : s == "s6" ? 0x7c4a21 : col;
  [-0.85, 0.85].forEach((x) => {
    P(sled, "b", run, x, 0.12, 0.1, 0.12, 0.12, 2.8, glow);
    P(sled, "t", run, x, 0.52, -1.28, 0.4, 0.4, 0.4, glow).rotation.set(
      0,
      -Math.PI / 2,
      0.2,
    );
    [-0.6, 0.7].forEach((z) =>
      P(sled, "b", run, x * 0.9, 0.4, z, 0.1, 0.55, 0.1, glow),
    );
  });
  P(sled, "b", body, 0, 0.75, 0.15, 1.7, 0.25, 2.1);
  [-0.85, 0.85].forEach((x) => {
    P(sled, "b", body, x, 1.05, 0.35, 0.16, 0.65, 1.6);
    P(sled, "y", run, x, 1.4, 0.35, 0.09, 1.65, 0.09, glow).rotation.x = 1.5708;
  });
  P(sled, "b", body, 0, 1.35, 1.2, 1.85, 1.3, 0.22);
  P(sled, "y", run, 0, 2, 1.2, 0.15, 1.9, 0.15, glow).rotation.z = 1.5708;
  P(sled, "b", body, 0, 1.15, -0.9, 1.7, 0.7, 0.18);
  if (s == "s1") {
    for (let i = -3; i < 4; i++)
      P(sled, "s", 0xffffff, i * 0.25, 1.82 + (i & 1) * 0.08, 1.34, 0.11);
    [-0.55, 0, 0.55].forEach((x, i) =>
      P(
        sled,
        "s",
        [0x22c55e, 0xf43f5e, 0x3b82f6][i],
        x,
        1.3,
        1.34,
        0.18,
        0.18,
        0.1,
        "m",
      ),
    );
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 6; i++)
        P(
          sled,
          "y",
          i % 2 ? 0xffffff : 0xe11d48,
          k * 0.95,
          0.5 + i * 0.25,
          1.25,
          0.11,
          0.25,
          0.11,
        );
    });
  }
  if (s == "s5")
    [-1, 1].forEach((k) => {
      for (let i = 0; i < 5; i++)
        P(sled, "b", col, k * 0.95, 1.05, -0.3 + i * 0.34, 0.03, 0.66, 0.15);
      P(sled, "y", 0xffffff, k * 0.8, 1.9, 1.3, 0.06, 1, 0.06);
      P(sled, "s", col, k * 0.8, 2.5, 1.3, 0.34, 0.34, 0.12, "m");
      P(sled, "s", 0xffffff, k * 0.8, 2.5, 1.38, 0.15, 0.15, 0.08);
    });
  if (s == "s6") {
    P(sled, "c", col, 0, 2.45, 1.35, 1.4, 0.8, 0.7).rotation.y = 0.785;
    P(sled, "c", 0xffffff, 0, 2.75, 1.35, 0.7, 0.4, 0.4).rotation.y = 0.785;
    P(sled, "b", 0x7f1d1d, 0.6, 2.6, 1.35, 0.25, 0.7, 0.25);
    [-0.5, 0.5].forEach((x) =>
      P(sled, "b", 0xffd166, x, 1.45, 1.33, 0.4, 0.4, 0.05, "g"),
    );
  }
  if (s == "s2") {
    P(sled, "y", 0x1f2937, 0, 1.2, -1.35, 0.55, 1.1, 0.55, "m").rotation.x =
      1.5708;
    P(sled, "y", run, 0, 1.85, -1.55, 0.17, 0.7, 0.17, "m");
    P(sled, "c", 0x1f2937, 0, 2.3, -1.55, 0.32, 0.3, 0.32).rotation.x = Math.PI;
    P(sled, "s", 0xfff3b0, 0, 1.2, -1.93, 0.2, 0.2, 0.12, "g");
    [-1, 1].forEach((k) =>
      [-0.6, 0.3, 1].forEach((z) => {
        P(
          sled,
          "y",
          0x9f1239,
          k * 1,
          0.45,
          z,
          0.33,
          0.12,
          0.33,
          "m",
        ).rotation.z = 1.5708;
        P(sled, "s", run, k * 1.08, 0.45, z, 0.1);
      }),
    );
  }
  if (s == "s3") {
    P(sled, "s", col, 0, 1.7, -1.35, 0.4, 0.35, 0.55, "m");
    [-1, 1].forEach((k) => {
      P(sled, "s", 0x00ffff, k * 0.22, 1.82, -1.82, 0.08, 0.08, 0.08, "g");
      P(
        sled,
        "c",
        0xdffaff,
        k * 0.25,
        2.15,
        -1.1,
        0.1,
        0.7,
        0.1,
        "t",
      ).rotation.x = 0.8;
      for (let i = 0; i < 4; i++)
        P(
          sled,
          "c",
          0x9be8ff,
          k * (1.15 + i * 0.33),
          1.3 + i * 0.22,
          0.2 + i * 0.3,
          0.14,
          1.4 - i * 0.2,
          0.4,
          "t",
        ).rotation.z = -k * (0.7 + i * 0.15);
    });
  }
  if (s == "s4")
    [0x34d399, 0x60a5fa, 0xc084fc].forEach((c, i) => {
      [-1, 1].forEach((k) =>
        glows.push(
          P(
            sled,
            "b",
            c,
            k * 0.97,
            0.95 + i * 0.18,
            0.55 + i * 0.25,
            0.07,
            0.09,
            1.6,
            "g",
          ),
        ),
      );
      glows.push(
        P(
          sled,
          "s",
          c,
          (i - 1) * 0.55,
          2.3 + (i == 1 ? 0.25 : 0),
          1.2,
          0.2,
          0.3,
          0.2,
          "g",
        ),
      );
    });
  P(sled, "s", 0xc8283c, 0, 1.3, 0.35, 0.45, 0.55, 0.4);
  P(sled, "s", 0xffd9c0, 0, 2, 0.3, 0.28);
  P(sled, "s", 0xffffff, 0, 1.82, 0.08, 0.25, 0.28, 0.15);
  P(sled, "b", 0x111111, 0, 1.2, 0.35, 0.9, 0.12, 0.82);
  hat(sled, h, 0, 2.24, 0.3);
  if (a == "a1")
    for (let i = 0; i < 14; i++) {
      const c = [0xff4444, 0x44ff66, 0xffdd33, 0x44aaff][i % 4],
        k = i < 7 ? -1 : 1;
      glows.push(
        P(
          sled,
          "s",
          c,
          k * 0.98,
          1.38 - Math.abs(Math.sin(i * 1.6)) * 0.18,
          -0.4 + (i % 7) * 0.26,
          0.09,
          0.09,
          0.09,
          "g",
        ),
      );
    }
  if (a == "a2") {
    P(sled, "s", 0x7c4a1e, 0.3, 1.4, 0.85, 0.5, 0.6, 0.4);
    [
      [-0.45, 0x22c55e],
      [-0.15, 0x3b82f6],
    ].forEach(([x, c]) => {
      P(sled, "b", c, x, 1.45, 0.85, 0.36, 0.5, 0.36);
      P(sled, "b", 0xfbbf24, x, 1.45, 0.85, 0.38, 0.52, 0.08);
    });
  }
  if (a == "a3")
    [-1, 1].forEach((k) => {
      P(sled, "y", 0x222222, k * 0.98, 1.7, 1.2, 0.04, 0.7, 0.04);
      glows.push(
        P(sled, "s", 0xffc36b, k * 0.98, 2.15, 1.2, 0.2, 0.26, 0.2, "g"),
      );
      P(sled, "c", 0x222222, k * 0.98, 2.45, 1.2, 0.25, 0.2, 0.25);
    });
  if (a == "a5")
    [-1, 1].forEach((k) => {
      P(sled, "c", 0xef4444, k * 0.32, 1.55, 1.36, 0.27, 0.6, 0.12).rotation.z =
        k * 1.5708;
      P(sled, "b", 0xef4444, k * 0.15, 1.2, 1.36, 0.14, 0.5, 0.05).rotation.z =
        k * 0.4;
      P(sled, "s", 0xfbbf24, 0, 1.55, 1.4, 0.13, 0.13, 0.1, "m");
    });
  if (a == "a6")
    [-0.75, 0.75].forEach((x) => {
      P(sled, "y", 0xc8283c, x, 1.3, -4.05, 0.24, 0.1, 0.24).rotation.x = -0.6;
      glows.push(P(sled, "s", 0xfbbf24, x, 1.12, -4.3, 0.12, 0.12, 0.12, "m"));
    });
  if (a == "a7")
    [
      [-0.75, 1.45, -4.1],
      [0.75, 1.45, -4.1],
      [0, 1.75, 0.3],
    ].forEach(([x, y0, z]) => {
      P(sled, "y", 0xc8283c, x, y0, z, 0.25, 0.14, 0.25);
      P(sled, "y", 0xffffff, x, y0 + 0.02, z, 0.26, 0.04, 0.26);
      P(sled, "b", 0xc8283c, x + 0.24, y0 - 0.25, z + 0.1, 0.12, 0.45, 0.05);
    });
  deer(-0.75, -3.4, r);
  deer(0.75, -3.4, r);
  [-0.75, 0.75].forEach((x) =>
    P(sled, "b", 0x7c2d12, x * 0.8, 1, -2, 0.05, 0.05, 2),
  );
}

/* décor et biomes */
const biomes = [
  {
    n: "🏘️ Village enneigé",
    sky: 0x0b1030,
    g: 0xdde6ff,
    o: ["wreck", "log", "snowman", "chimney"],
  },
  {
    n: "🌲 Forêt givrée",
    sky: 0x08241f,
    g: 0xcfe8df,
    o: ["pine", "pine", "pine", "log"],
  },
  {
    n: "🧊 Banquise",
    sky: 0x15486e,
    g: 0xa9e0f5,
    o: ["spikes", "log", "spikes", "snowman"],
  },
  {
    n: "🏔️ Montagnes",
    sky: 0x2c1c52,
    g: 0xf4f0ff,
    o: ["rock", "log", "rock", "wreck"],
  },
  {
    n: "🍭 Pays des bonbons",
    sky: 0x5b2157,
    g: 0xffd9ec,
    o: ["candy", "gum", "candy", "gum"],
  },
  {
    n: "💎 Grotte de cristal",
    sky: 0x140d33,
    g: 0x8f8fd6,
    o: ["crystal", "spikes", "log", "crystal"],
  },
  {
    n: "🛠️ Atelier du père Noël",
    sky: 0x3a130f,
    g: 0xc99a6b,
    o: ["barrel", "chimney", "barrel", "wreck"],
  },
];
let biome = 0;
[
  [
    "Désert de neige",
    0x7a4a2b,
    0xf5dfb8,
    ["rock", "log", "snowman"],
    "rock",
    0xb7791f,
  ],
  [
    "Forêt d’automne",
    0x3b1d0f,
    0xe7b27a,
    ["pine", "log", "barrel"],
    "tree",
    0xea580c,
  ],
  ["Forêt rose", 0x4a1d3f, 0xffe4ef, ["pine", "gum", "log"], "tree", 0xf472b6],
  [
    "Lagon gelé",
    0x064e5b,
    0x8ff0e6,
    ["spikes", "crystal", "log"],
    "crystal",
    0x2dd4bf,
  ],
  ["Volcan", 0x3f0a0a, 0x7a5a55, ["rock", "barrel", "log"], "rock", 0x3b1a14],
  [
    "Ville de nuit",
    0x050816,
    0x9aa4c4,
    ["chimney", "wreck", "barrel"],
    "house",
    0x334155,
  ],
  [
    "Jardin de sucettes",
    0x1d4e89,
    0xd9f99d,
    ["candy", "gum", "snowman"],
    "lolly",
    0xfacc15,
  ],
  [
    "Espace",
    0x020208,
    0x6d5fa8,
    ["crystal", "gum", "rock"],
    "crystal",
    0xfde047,
  ],
].forEach(([n, sky, g, o, d, c]) => biomes.push({ n, sky, g, o, d, c }));
const DEC = {
  tree: (g, c) => {
    P(g, "y", 0x4a2f1b, 0, 1, 0, 0.4, 2, 0.4);
    [0, 1, 2].forEach((j) =>
      P(g, "c", c, 0, 2.6 + j * 1.2, 0, 2 - j * 0.45, 2, 2 - j * 0.45),
    );
  },
  rock: (g, c) => {
    const h = rnd(4, 11);
    P(g, "c", c, 0, h / 2, 0, h * 0.6, h, h * 0.6);
  },
  crystal: (g, c) =>
    [-1, 1].forEach((a) => {
      const h = rnd(3, 8);
      P(g, "c", c, a, h / 2, 0, 1, h, 1, "t").rotation.z = -a * 0.25;
    }),
  lolly: (g, c) => {
    P(g, "y", 0xffffff, 0, 2, 0, 0.3, 4, 0.3);
    P(g, "s", c, 0, 4.5, 0, 1.6, 1.6, 0.5, "m");
  },
  house: (g, c) => {
    const h = rnd(5, 12);
    P(g, "b", c, 0, h / 2, 0, 4, h, 4);
    for (let j = 2; j < h; j += 2.4)
      [-1, 1].forEach((k) =>
        P(g, "b", 0xffd166, k, j, 2.05, 0.8, 0.9, 0.1, "g"),
      );
  },
};
function pine(g, x, z, s) {
  P(g, "y", 0x4a2f1b, x, s * 0.6, z, 0.3 * s, 1.2 * s, 0.3 * s);
  [0, 1, 2].forEach((j) => {
    const r = (1.7 - j * 0.4) * s,
      y = (1.8 + j * 1.1) * s;
    P(g, "c", 0x14532d, x, y, z, r, 1.9 * s, r);
    P(g, "c", 0xeef6ff, x, y + 0.55 * s, z, r * 0.5, 0.8 * s, r * 0.5);
  });
}
function house(g) {
  const h = rnd(3, 6);
  P(
    g,
    "b",
    pick([0x7c3aed, 0xb45309, 0x0f766e, 0x9f1239]),
    0,
    h / 2,
    0,
    4,
    h,
    4,
  );
  P(g, "c", 0xffffff, 0, h + 1, 0, 3.4, 2, 3.4).rotation.y = Math.PI / 4;
  P(g, "b", 0x7f1d1d, 1, h + 1.4, 0, 0.5, 1.4, 0.5);
  [-1, 1].forEach((k) =>
    P(g, "b", 0xffd166, k, h * 0.55, 2.02, 0.8, 0.9, 0.1, "g"),
  );
}
function decorate(g) {
  g.clear();
  const B = biomes[biome];
  if (B.d) return DEC[B.d](g, B.c);
  if (biome == 0) {
    Math.random() < 0.65 ? house(g) : pine(g, 0, 0, rnd(0.8, 1.3));
  } else if (biome == 1) {
    pine(g, 0, 0, rnd(1, 1.7));
    pine(g, rnd(-4, 4), rnd(-3, 3), rnd(0.7, 1.2));
  } else if (biome == 2) {
    const h = rnd(2, 7);
    P(g, "c", 0x7dd3fc, 0, h / 2, 0, rnd(1, 3), h, 2, "t");
  } else if (biome == 3) {
    const s = rnd(6, 14);
    P(g, "c", 0x6b7280, 0, s / 2, 0, s * 0.7, s, s * 0.7);
    P(g, "c", 0xffffff, 0, s * 0.82, 0, s * 0.27, s * 0.37, s * 0.27);
  } else if (biome == 4) {
    const h = rnd(3, 6);
    P(g, "y", 0xffffff, 0, h / 2, 0, 0.3, h, 0.3);
    P(
      g,
      "s",
      pick([0xf43f5e, 0x22d3ee, 0xa3e635]),
      0,
      h,
      0,
      1.6,
      1.6,
      0.5,
      "m",
    );
    P(g, "t", 0xffffff, 0, h, 0.55, 0.9, 0.9, 0.9);
  } else if (biome == 5) {
    [-1, 0, 1].forEach((a) => {
      const h = rnd(2, 8);
      P(
        g,
        "c",
        pick([0xc084fc, 0x67e8f9, 0xf0abfc]),
        a * 1.4,
        h / 2,
        0,
        1,
        h,
        1,
        "t",
      ).rotation.z = -a * 0.3;
    });
  } else house(g);
}
const scenery = [];
for (let i = 0; i < 80; i++) {
  const g = new T.Group();
  g.position.set((i % 2 ? 1 : -1) * rnd(12, 34), 0, 10 - i * 2.3);
  scene.add(g);
  decorate(g);
  scenery.push(g);
}

/* limites de la piste */
const posts = [];
for (let i = 0; i < 60; i++) {
  const g = new T.Group();
  g.position.set(i % 2 ? 9.9 : -9.9, 0, 12 - (i >> 1) * 6);
  scene.add(g);
  [0, 1, 2, 3].forEach((j) =>
    P(
      g,
      "y",
      j % 2 ? 0xffffff : 0xe11d48,
      0,
      0.2 + j * 0.4,
      0,
      0.17,
      0.4,
      0.17,
    ),
  );
  P(g, "s", i % 2 ? 0x4ade80 : 0xfde047, 0, 1.85, 0, 0.25, 0.25, 0.25, "g");
  posts.push(g);
}
[-9.9, 9.9].forEach((x) =>
  P(scene, "b", 0xe11d48, x, 0.02, -90, 0.2, 0.05, 280, "g"),
);
/* neige */
const cv = document.createElement("canvas");
cv.width = cv.height = 32;
const cx = cv.getContext("2d");
cx.fillStyle = "#fff";
cx.beginPath();
cx.arc(16, 16, 14, 0, 7);
cx.fill();
const flake = new T.CanvasTexture(cv);
function cloud(n, size, color, init) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(init(), i * 3);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  const p = new T.Points(
    g,
    new T.PointsMaterial({
      color,
      size,
      map: flake,
      transparent: true,
      depthWrite: false,
    }),
  );
  p.frustumCulled = false;
  scene.add(p);
  return { a, g, p, n };
}
const snow = cloud(2500, 0.25, 0xffffff, () => [
  rnd(-40, 40),
  rnd(0, 30),
  rnd(-90, 12),
]);
const spray = cloud(140, 0.3, 0xffffff, () => [0, -9, 0]),
  stars = cloud(60, 0.35, 0xfde047, () => [0, -9, 0]);
const weathers = [
  ["Ciel calme", 300, 3, 175, 0],
  ["Chute de neige", 1200, 7, 145, 1],
  ["❄️ Tempête de neige", 2500, 13, 105, 4],
];
let weather = 0,
  wTime = 20,
  count = 300,
  fall = 3,
  far = 175;

/* jeu */
let things = [],
  playing = false,
  paused = false,
  god = false,
  admin = false,
  score = 0,
  lives = 3,
  speed = 26,
  safe = 0,
  wait = 0,
  tx = 0,
  vx = 0,
  y = 0,
  vy = 0,
  keys = {},
  shield = 0,
  magnet = 0,
  freeze = 0,
  combo = 0,
  note = 0,
  run = 0,
  free = 2,
  rows = 0,
  gTime = 1,
  bTime = 10,
  shake = 0,
  time = 0,
  acc = 0,
  level = 1,
  boss = 0,
  bossT = 0,
  bossNext = 600,
  shot = 0,
  atk = 0,
  bk = 0,
  forced = 0,
  turbo = false;
function say(t) {
  $("banner").textContent = t;
  note = 2;
}
/* mouvement des obstacles, un par biome */
const MVN = [
  "ils glissent",
  "ils tombent du ciel",
  "ils foncent sur toi",
  "ils sortent du sol",
  "ils sautillent",
  "ils zigzaguent",
  "ils tournoient",
  "ils clignotent",
  "ils gonflent",
  "ils vacillent",
];
if (terrainJeu) {
  const motifs = biomes[ordreUnivers.indexOf(saisonJeu)].o;
  biomes[0] = {
    n: terrainJeu.lieu,
    sky: terrainJeu.ciel,
    g: terrainJeu.sol,
    o: motifs,
  };
}
const MV = [0, 1, 2, 9, 4, 6, 3, 5, 7, 1, 8, 2, 4, 9, 7];
const lanes = [-7, -3.5, 0, 3.5, 7];
function add(type, x, y0, z, o = {}) {
  const g = new T.Group();
  g.position.set(x, y0, z);
  scene.add(g);
  const t = { g, type, x, ...o };
  things.push(t);
  return t;
}
function obstacle(k, x) {
  const t = add("obs", x, 0, -170, { w: 1.2, h: 9, k }),
    g = t.g;
  if (k == "log") {
    P(g, "y", 0x6b4226, 0, 0.5, 0, 0.5, 2.8, 0.5).rotation.z = 1.5708;
    P(g, "b", 0xffffff, 0, 1, 0, 2.6, 0.15, 0.5);
    [-1.4, 1.4].forEach(
      (a) =>
        (P(g, "y", 0xd6a66b, a, 0.5, 0, 0.4, 0.05, 0.4).rotation.z = 1.5708),
    );
    t.h = 0.9;
    t.w = 1.4;
  }
  if (k == "wreck") {
    P(g, "b", 0x7f1d1d, -0.4, 0.55, 0, 1.5, 0.6, 1.6).rotation.z = 0.35;
    P(g, "b", 0x9f1239, 0.9, 0.35, 0.3, 0.9, 0.5, 1).rotation.z = -0.5;
    P(g, "b", 0xfbbf24, 0, 1, 0, 0.1, 1.3, 0.1).rotation.z = 0.9;
    P(g, "b", 0x22c55e, 0.6, 0.9, -0.6, 0.5, 0.5, 0.5);
    t.h = 1.4;
    t.w = 1.3;
  }
  if (k == "pine") pine(g, 0, 0, rnd(1, 1.25));
  if (k == "snowman") {
    [
      [0.9, 1],
      [2.3, 0.7],
      [3.3, 0.48],
    ].forEach(([a, r]) => P(g, "s", 0xf8fbff, 0, a, 0, r));
    P(g, "c", 0xf97316, 0, 3.3, 0.7, 0.12, 0.6, 0.12).rotation.x = 1.5708;
    [-0.17, 0.17].forEach((a) => P(g, "s", 0x111111, a, 3.45, 0.43, 0.07));
    P(g, "y", 0x171724, 0, 3.9, 0, 0.35, 0.6, 0.35);
    P(g, "y", 0xc8283c, 0, 2.85, 0, 0.55, 0.18, 0.55);
    t.w = 0.9;
  }
  if (k == "chimney") {
    P(g, "b", 0x9a3412, 0, 1.6, 0, 2, 3.2, 2);
    P(g, "b", 0xffffff, 0, 3.3, 0, 2.4, 0.4, 2.4);
    [0.4, 1.2, 2, 2.8].forEach((a) =>
      P(g, "b", 0xfed7aa, 0, a, 1.02, 2, 0.07, 0.02),
    );
  }
  if (k == "spikes")
    [-0.7, 0, 0.7].forEach((a) =>
      P(g, "c", 0x8be9ff, a, a ? 1.2 : 2.4, 0, 0.55, a ? 2.4 : 4.8, 0.55, "t"),
    );
  if (k == "rock") {
    P(g, "s", 0x57534e, 0, 1.1, 0, 1.3, 1.7, 1.2);
    P(g, "s", 0xf8fafc, 0, 2.4, 0, 0.95, 0.55, 0.9);
  }
  if (k == "candy") {
    for (let j = 0; j < 7; j++)
      P(
        g,
        "y",
        j % 2 ? 0xffffff : 0xe11d48,
        0,
        0.3 + j * 0.6,
        0,
        0.45,
        0.6,
        0.45,
      );
    P(g, "t", 0xe11d48, -0.7, 4.3, 0, 0.7, 0.7, 2.5);
    t.w = 0.8;
  }
  if (k == "gum") {
    P(
      g,
      "s",
      pick([0xa3e635, 0xf97316, 0x8b5cf6]),
      0,
      0.3,
      0,
      1.3,
      1.1,
      1.1,
      "m",
    );
    t.h = 1.3;
  }
  if (k == "crystal") {
    P(g, "c", 0xe879f9, 0, 2.5, 0, 1, 5, 1, "g");
    P(g, "c", 0x67e8f9, 0.8, 1.2, 0.3, 0.55, 2.4, 0.55, "t").rotation.z = -0.4;
  }
  if (k == "barrel") {
    P(g, "y", 0x92400e, 0, 0.75, 0, 0.9, 1.5, 0.9);
    [0.3, 1.2].forEach((a) => P(g, "y", 0x1f2937, 0, a, 0, 0.95, 0.15, 0.95));
    t.h = 1.5;
    t.w = 0.9;
  }
  if (k == "ball") {
    P(g, "s", 0xffffff, 0, 0.8, 0, 0.85, 0.85, 0.85, "g");
    t.h = 1.6;
    t.w = 0.8;
    t.vz = 14;
  }
  if (k == "wave") {
    P(g, "b", 0xff7a18, 0, 0.3, 0, 19.4, 0.6, 0.6, "g");
    for (let a = -9; a <= 9; a += 1.5)
      P(g, "c", 0xfde047, a, 0.75, 0, 0.3, 0.6, 0.3, "g");
    t.h = 0.9;
    t.w = 10;
    t.vz = 14;
  }
  if (k == "giant") {
    [
      [2.2, 2.4],
      [5.4, 1.7],
      [7.8, 1.15],
    ].forEach(([a, r]) => P(g, "s", 0xf8fbff, 0, a, 0, r));
    P(g, "c", 0xf97316, 0, 7.8, 1.7, 0.3, 1.5, 0.3).rotation.x = 1.5708;
    [-1, 1].forEach((a) => {
      P(g, "s", 0xff3333, a * 0.4, 8.2, 1, 0.17, 0.17, 0.17, "g");
      P(g, "y", 0x5b3a1a, a * 2.6, 6, 0, 0.15, 2.8, 0.15).rotation.z = a * -1;
    });
    P(g, "y", 0x171724, 0, 9.3, 0, 0.9, 1.3, 0.9);
    P(g, "y", 0x171724, 0, 8.75, 0, 1.5, 0.2, 1.5);
    t.w = 2.4;
  }
}
function row() {
  free = Math.max(0, Math.min(4, free + pick([-1, 0, 1])));
  rows++;
  if (rows % 6 == 0) {
    obstacle("giant", pick(lanes.filter((_, i) => Math.abs(i - free) > 1)));
    return;
  }
  const rest = lanes
    .filter((_, i) => i != free)
    .sort(() => Math.random() - 0.5);
  rest
    .slice(
      0,
      Math.min(
        4,
        (biome == 1 ? 2 : 1) + (((level - 1) / 2) | 0) + (Math.random() < 0.5),
      ),
    )
    .forEach((x) => {
      obstacle(pick(biomes[biome].o), x);
      things[things.length - 1].mv = MV[biome];
    });
}
function pickup(type) {
  const t = add(type, lanes[free], 1.3, -170),
    g = t.g;
  if (type == "gift") {
    const c = pick([0x8b5cf6, 0x22c55e, 0x3b82f6, 0xc8283c]);
    P(g, "b", c, 0, 0, 0, 1.2, 1.2, 1.2, "m");
    P(g, "b", 0xfbbf24, 0, 0, 0, 1.26, 1.26, 0.24, "g");
    P(g, "b", 0xfbbf24, 0, 0, 0, 0.24, 1.26, 1.26, "g");
    [-0.25, 0.25].forEach((a) =>
      P(g, "s", 0xfbbf24, a, 0.75, 0, 0.25, 0.16, 0.16, "g"),
    );
  } else {
    const c = { shield: 0x38bdf8, magnet: 0xfacc15, freeze: 0xbff3ff }[type];
    P(g, "s", c, 0, 0, 0, 0.75, 0.75, 0.75, "t");
    if (type == "freeze")
      [0, 1.047, 2.094].forEach(
        (a) =>
          (P(g, "b", 0xffffff, 0, 0, 0.3, 2, 0.14, 0.14, "g").rotation.z = a),
      );
    else P(g, "b", 0xffffff, 0, 0, 0, 2, 0.14, 0.14, "g");
  }
}
const bubble = new T.Mesh(
  geo.s,
  new T.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.22,
  }),
);
bubble.scale.set(2.2, 2.4, 3.8);
scene.add(bubble);
const yeti = new T.Group();
yeti.position.set(0, 0, -55);
yeti.scale.setScalar(1.7);
yeti.visible = false;
scene.add(yeti);
/* un boss par biome : [nom, corps, détails, attaque] */
const BOSS = [
  ["Le Bonhomme fou", 0xf1f5f9, 0xf97316, 0xffffff],
  ["Le Yeti", 0x1e3a8a, 0x67e8f9, 0x9be8ff],
  ["Le Morse géant", 0x6b4f3a, 0xf5e6c8, 0x38bdf8],
  ["Le Golem", 0x57534e, 0xf8fafc, 0xa8a29e],
  ["Le Roi Bonbon", 0xdb2777, 0xfde047, 0xf472b6],
  ["Le Géant de cristal", 0x7e22ce, 0x67e8f9, 0xe879f9],
  ["Le Robot jouet", 0xb91c1c, 0x22c55e, 0xfbbf24],
  ["La Momie des neiges", 0xd6c29a, 0x22d3ee, 0xfde68a],
  ["L’Arbre vivant", 0x7c2d12, 0xea580c, 0xfb923c],
  ["Le Papillon rose", 0xf9a8d4, 0xa855f7, 0xf0abfc],
  ["Le Serpent gelé", 0x0f766e, 0x99f6e4, 0x2dd4bf],
  ["Le Monstre de lave", 0x27100c, 0xff6a00, 0xff3d00],
  ["Le Gardien de nuit", 0x111827, 0xfacc15, 0x60a5fa],
  ["La Sucette folle", 0x65a30d, 0xfef08a, 0xa3e635],
  ["L’Alien", 0x16a34a, 0x0f172a, 0xfde047],
];
let arms = [];
function makeBoss(i) {
  yeti.clear();
  const [, c, d] = BOSS[i],
    k0 = ["s", "b", "c", "y"][i % 4],
    f = i % 5;
  P(yeti, k0, c, 0, 3.6, 0, 2.8, i % 4 > 1 ? 6 : 3.2, 2.2);
  P(yeti, "s", d, 0, 3.4, 1.9, 1.5, 1.8, 0.6);
  P(
    yeti,
    i % 3 == 1 ? "b" : "s",
    c,
    0,
    7.6,
    0,
    i % 3 == 1 ? 3 : 1.8,
    i % 3 == 1 ? 2.6 : 1.7,
    1.6,
  );
  P(yeti, "b", 0x190308, 0, 6.9, 1.75, 1.3, 0.35, 0.2, "g");
  [-1, 1].forEach((k) => {
    P(yeti, "s", 0xff1111, k * 0.6, 7.8, 1.7, 0.3, 0.22, 0.2, "g");
    P(yeti, "s", c, k * 1.4, 0.7, 0.5, 1.1, 0.8, 1.4);
    if (f == 0)
      P(yeti, "c", d, k * 1.6, 9.3, 0, 0.5, 2.2, 0.5, "m").rotation.z =
        -k * 0.7;
    if (f == 3)
      P(yeti, "s", d, k * 4, 6, -1.2, 2.4, 3, 0.2, "t").rotation.z = -k * 0.5;
    if (f == 4) {
      P(yeti, "y", d, k * 0.8, 9.7, 0, 0.1, 2, 0.1).rotation.z = -k * 0.4;
      P(yeti, "s", d, k * 1.2, 10.7, 0, 0.4, 0.4, 0.4, "g");
    }
  });
  if (f == 1) {
    P(yeti, "y", d, 0, 9.2, 0, 2, 0.3, 2);
    P(yeti, "y", d, 0, 10.3, 0, 1.2, 2, 1.2);
  }
  if (f == 2)
    [-1.2, -0.6, 0, 0.6, 1.2].forEach((a) =>
      P(yeti, "c", d, a, 9.7 - Math.abs(a) * 0.3, 0, 0.35, 1.6, 0.35, "g"),
    );
  arms = [-1, 1].map((k) => {
    const A = new T.Group();
    A.position.set(k * 2.8, 5.4, 0);
    yeti.add(A);
    P(A, "y", c, k * 0.4, -1.6, 0, 0.95, 3.4, 0.95).rotation.z = k * 0.25;
    P(
      A,
      i % 2 ? "b" : "s",
      d,
      k * 0.9,
      -3.5,
      0,
      i % 2 ? 2 : 1.3,
      i % 2 ? 2 : 1.3,
      1.3,
    );
    return A;
  });
}
const track = P(scene, "b", 0xaabbdd, 0, 0, -90, 19.6, 0.04, 280);
track.material = track.material.clone();
function hud() {
  $("score").textContent = playing
    ? `${
        boss ? "👹 " + Math.ceil(bossT) + " s  " : ""
      }Niv. ${level}  🎁 ${score}  ❄️ ${run | 0} m  ⚡${
        (speed * (turbo ? 2.5 : 1)) | 0
      }${combo > 4 ? "  🔥 x2" : ""}`
    : "";
  $("lives").textContent = playing
    ? (freeze > 0 ? "🧊" : "") +
      (shield > 0 ? "🛡️" : "") +
      (magnet > 0 ? "🧲" : "") +
      "❤️".repeat(lives)
    : "";
}
function clearThings() {
  things.forEach((t) => scene.remove(t.g));
  things = [];
}
let livraison;
MathV7.option("Tournée de livraison", () => {
  if (playing) return MathV7.notice("Termine la descente avant la tournée.");
  const droite = confirm("Commencer à droite ? Annuler pour partir à gauche.");
  start();
  livraison = { droite, prochain: 150, colis: 0 };
});
function start() {
  livraison = null;
  clearThings();
  score =
    safe =
    shield =
    magnet =
    freeze =
    combo =
    run =
    rows =
    biome =
    weather =
    vx =
    y =
    vy =
    tx =
    acc =
      0;
  lives = 3;
  speed = 26;
  wait = 20;
  gTime = 1;
  bTime = 10;
  wTime = 20;
  free = 2;
  keys = {};
  level = 1;
  boss = 0;
  bossNext = 600;
  forced = 0;
  yeti.visible = false;
  playing = true;
  $("menu").style.display = "none";
  $("jump").style.display = "block";
  scenery.forEach(decorate);
  say(biomes[0].n);
}
function end() {
  playing = false;
  S.best = Math.max(S.best, score);
  save();
  $("jump").style.display = "none";
  clearThings();
  boss = 0;
  yeti.visible = false;
  tab = "play";
  menu(`Fin de la tournée : ${score} cadeaux, ${run | 0} m.`);
  $("menu").style.display = "flex";
  hud();
}
function jump() {
  if (playing && !paused && y == 0) {
    vy = 13;
    bump("j", 1);
  }
}

/* menus */
let tab = "play";
const colors = [
  0xc8283c, 0x15803d, 0x1d4ed8, 0x7c3aed, 0x0f172a, 0xdb2777, 0x0891b2,
  0xf8fafc,
];
function menu(msg) {
  $("tabs").innerHTML = [
    ["play", "Jouer"],
    ["shop", "Boutique"],
    ["mis", "Missions"],
    ["ach", "Succès"],
  ]
    .map(
      ([k, n]) =>
        `<button data-a="tab:${k}" class="${
          tab == k ? "on" : ""
        }">${n}</button>`,
    )
    .join("");
  let h = `<p>🎁 ${S.w} en réserve. Record : ${S.best}</p>`;
  if (tab == "play")
    h += `<button id="go" data-a="go">Décoller sur la neige</button><p>${
      msg ||
      "Gauche/droite : flèches, Q/D, souris ou doigt.<br>Saut : Espace, Z, clic ou bouton."
    }</p>`;
  if (tab == "shop")
    h += Object.entries({
      s: "Traîneaux",
      r: "Rennes",
      h: "Chapeaux",
      a: "Accessoires",
    })
      .map(
        ([k, n]) =>
          `<h3>${n}</h3>` +
          items[k]
            .map(([id, name, p]) => {
              const own = S.own.includes(id),
                on = S.eq[k] == id;
              return `<div class="r"><span>${name}</span><button class="${
                on ? "on" : ""
              }" data-a="item:${k}:${id}:${p}">${
                on
                  ? "Équipé"
                  : own
                    ? "Équiper"
                    : p < 0
                      ? "3 missions du jour"
                      : p + " 🎁"
              }</button></div>`;
            })
            .join(""),
      )
      .join("");
  if (tab == "mis")
    h +=
      missions
        .map(
          ([n, k, v], i) =>
            `<div class="r"><span>${n} (+15 🎁)</span><b>${
              S.done.includes(i) ? "✅" : Math.min(v, S.d[k] || 0) + "/" + v
            }</b></div>`,
        )
        .join("") + "<p>Réussis les 3 pour gagner le traîneau Arc-en-ciel.</p>";
  if (tab == "ach")
    h += ach
      .map(
        ([n, k, v, p], i) =>
          `<div class="r"><span>${
            S.ach.includes(i) ? "🏆" : "🔒"
          } ${n}</span><b>+${p} 🎁</b></div>`,
      )
      .join("");
  $("page").innerHTML = h;
}
$("menu").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  b.blur();
  const [a, k, id, p] = b.dataset.a.split(":"),
    top = $("page").scrollTop;
  if (a == "go") return start();
  if (a == "tab") tab = k;
  if (a == "col") {
    S.col = +k;
    build();
  }
  if (a == "item") {
    if (!S.own.includes(id)) {
      if (+p < 0 || S.w < +p) {
        say(+p < 0 ? "Termine les 3 missions du jour" : "Pas assez de cadeaux");
        return;
      }
      S.w -= +p;
      S.own.push(id);
    }
    S.eq[k] = id;
    build();
  }
  save();
  menu();
  $("page").scrollTop = a == "tab" ? 0 : top;
};

/* menu admin : touche I, code 1701 */
function panel() {
  $("adm").innerHTML = admin
    ? `<b>Mode admin</b><br>` +
      [
        ["god", "Invincible : " + (god ? "oui" : "non")],
        ["money", "+500 cadeaux"],
        ["all", "Tout débloquer"],
        ["biome", "Biome suivant"],
        ["meteo", "Changer la météo"],
        ["frz", "Congélation"],
        ["yeti", "Appeler le boss"],
        ["turbo", "Super vitesse : " + (turbo ? "oui" : "non")],
        ["close", "Fermer"],
      ]
        .map(([k, n]) => `<button data-a="${k}">${n}</button>`)
        .join("")
    : '<b>Code admin</b><br><input id="code" type="password" inputmode="numeric" maxlength="4"><br><button data-a="ok">Valider</button><button data-a="close">Fermer</button>';
}
function toggleAdmin(on) {
  return; /* Ancien panneau admin désactivé */
  paused = on;
  confortJeu.etatPartie?.(paused);
  keys = {};
  $("adm").style.display = on ? "block" : "none";
  if (on) {
    panel();
    if (!admin) setTimeout(() => $("code").focus());
  }
}
function tryCode() {
  return; /* Accès depuis math. uniquement. */
  if ($("code").value == "1701") {
    admin = true;
    panel();
  } else {
    $("code").value = "";
    say("Code incorrect");
  }
}
$("adm").onclick = (e) => {
  const a = e.target.dataset.a;
  if (!a) return;
  e.target.blur();
  if (a == "close") return toggleAdmin(false);
  if (a == "ok") return tryCode();
  if (a == "god") god = !god;
  if (a == "money") S.w += 500;
  if (a == "all")
    S.own = Object.values(items)
      .flat()
      .map((i) => i[0]);
  if (a == "biome") {
    const N = biomes.length;
    biome = (biome + 1) % N;
    run = Math.ceil(run / 400) * 400;
    run += ((biome - ((run / 400) % N) + N) % N) * 400;
    level = 1 + ((run / 400) | 0);
    bossNext = run + 800;
    scenery.forEach(decorate);
    clearThings();
    say(biomes[biome].n);
  }
  if (a == "meteo") {
    weather = (weather + 1) % 3;
    wTime = 20;
    say(weathers[weather][0]);
  }
  if (a == "frz") freeze = 8;
  if (a == "yeti") {
    toggleAdmin(false);
    if (!playing) start();
    boss = 0;
    yeti.visible = false;
    bossNext = run - 1;
    forced = 1;
    return;
  }
  if (a == "turbo") turbo = !turbo;
  save();
  panel();
  if (!playing) menu();
};
onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (k == "i") return toggleAdmin($("adm").style.display != "block");
  if (e.target.tagName == "INPUT") {
    if (k == "enter") tryCode();
    return;
  }
  keys[k] = true;
  if (playing && [" ", "arrowup", "z", "w"].includes(k)) {
    e.preventDefault();
    if (!e.repeat) jump();
  }
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = () => (keys = {});
let sy = 0;
const el = ren.domElement,
  aim = (e) => {
    if (playing) tx = ((e.clientX / innerWidth) * 2 - 1) * 10;
  };
el.onpointerdown = (e) => {
  sy = e.clientY;
  aim(e);
  if (e.pointerType == "mouse") jump();
};
el.onpointermove = aim;
el.onpointerup = (e) => {
  if (e.pointerType != "mouse" && sy - e.clientY > 40) jump();
};
$("jump").onpointerdown = (e) => {
  e.preventDefault();
  jump();
};

const clock = new T.Clock(),
  col = new T.Color();
build();
menu();
(function loop() {
  confortJeu.animer(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (paused) {
    ren.render(scene, cam);
    return;
  }
  time += dt;
  auroraU.t.value = time;
  const slow = freeze > 0 ? 0.45 : 1,
    move = (playing ? speed * slow * (turbo ? 2.5 : 1) : 6) * dt,
    s = sled.position;
  /* météo */
  if ((wTime -= dt) < 0) {
    wTime = 20;
    weather = (weather + 1) % 3;
    if (playing) say(weathers[weather][0]);
  }
  const [, wc, wf, wfar, wind] = weathers[weather],
    l = Math.min(1, dt * 0.7);
  count += (wc - count) * l;
  fall += (wf - fall) * l;
  far += (wfar - far) * l;
  scene.fog.far = far;
  snow.g.setDrawRange(0, count | 0);
  for (let i = 0; i < snow.n * 3; i += 3) {
    const a = snow.a;
    a[i] += (wind * 1.5 + Math.sin(time + i)) * dt;
    a[i + 1] -= fall * slow * dt;
    a[i + 2] += move * 0.6;
    if (a[i + 1] < 0) a[i + 1] = 30;
    if (a[i + 2] > 12) a[i + 2] -= 100;
    if (a[i] > 40) a[i] -= 80;
  }
  snow.g.attributes.position.needsUpdate = true;
  /* pilotage avec inertie */
  const dir =
    (keys.arrowright || keys.d ? 1 : 0) -
    (keys.arrowleft || keys.q || keys.a ? 1 : 0);
  if (dir) tx = null;
  const force = !playing
    ? -s.x * 40
    : dir
      ? dir * 120
      : tx === null
        ? 0
        : Math.max(-130, Math.min(130, (tx - s.x) * 45));
  vx += (force + (playing ? Math.sin(time * 1.7) * wind : 0)) * dt;
  vx *= Math.exp(-(y > 0 ? 5 : 9) * dt);
  s.x += vx * dt;
  if (Math.abs(s.x) > 8.5) {
    s.x = Math.sign(s.x) * 8.5;
    vx = 0;
  }
  vy -= 32 * dt;
  y += vy * dt;
  if (y <= 0) {
    if (vy < -8) shake = 0.15;
    y = 0;
    vy = 0;
  }
  s.y = y + (y ? 0 : Math.sin(time * 22) * 0.02);
  sled.rotation.set(vy * 0.012, -vx * 0.018, -vx * 0.012);
  legs.forEach(
    (L) =>
      (L.rotation.x =
        y > 0
          ? L.position.z < 0
            ? 0.9
            : -0.9
          : Math.sin(time * (8 + speed * 0.2) + L.ph) * 0.75),
  );
  legs.forEach(
    (L) =>
      (L.parent.position.y =
        Math.abs(Math.sin(time * 9 + (L.parent.position.x > 0 ? 1 : 0))) *
        0.14),
  );
  glows.forEach((m, i) => (m.visible = Math.sin(time * 4 + i * 2) > -0.7));
  /* gerbes de neige et étoiles */
  [
    [spray, y == 0, 0],
    [stars, trail, 1],
  ].forEach(([c, on, star]) => {
    const a = c.a;
    for (let i = 0; i < c.n * 3; i += 3) {
      a[i + 2] += move * 0.8;
      a[i + 1] += (star ? 0 : 2 - a[i + 2] * 0.5) * dt;
      if (a[i + 2] > 9 || a[i + 1] < 0) {
        if (on && Math.random() < 0.15) {
          a[i] = s.x + rnd(-1, 1);
          a[i + 1] = star ? s.y + rnd(0.3, 1.6) : 0.2;
          a[i + 2] = 1.4;
        } else ((a[i + 1] = -9), (a[i + 2] = 0));
      }
    }
    c.g.attributes.position.needsUpdate = true;
  });
  posts.forEach((p) => {
    p.position.z += move;
    if (p.position.z > 14) p.position.z -= 180;
  });
  scenery.forEach((g) => {
    g.position.z += move;
    if (g.position.z > 14) {
      g.position.z -= 184;
      decorate(g);
    }
  });
  scene.background.lerp(
    col.set(freeze > 0 ? 0x3d7fa6 : boss ? 0x6b0f1a : biomes[biome].sky),
    dt * 2,
  );
  scene.fog.color.copy(scene.background);
  ground.material.color.lerp(col.set(biomes[biome].g), dt);
  track.material.color.copy(ground.material.color).multiplyScalar(0.7);
  if ((note -= dt) < 0) $("banner").textContent = "";
  if (playing) {
    speed += (Math.min(90, 28 + run * 0.02) - speed) * Math.min(1, dt * 0.8);
    safe -= dt;
    shield -= dt;
    magnet -= dt;
    freeze -= dt;
    wait -= move;
    gTime -= dt;
    bTime -= dt;
    run += move / 3;
    if (livraison) {
      const l = livraison;
      if (run >= l.prochain) {
        const livre = l.droite ? s.x > 2 : s.x < -2;
        if (livre) {
          S.w += l.colis * 3;
          score += l.colis * 3;
          l.colis = 0;
        }
        say(livre ? "Dépôt atteint" : "Dépôt manqué");
        l.droite = !l.droite;
        l.prochain += 150;
      } else if (l.prochain - run < 60)
        say(
          (l.droite ? "Droite" : "Gauche") +
            " dans " +
            Math.ceil(l.prochain - run) +
            " m / " +
            l.colis +
            " colis",
          0.2,
        );
    }
    acc += move / 3;
    if (acc >= 10) {
      S.st.run = Math.max(S.st.run || 0, run | 0);
      bump("m", 10);
      acc -= 10;
    }
    const lv = 1 + ((run / 400) | 0);
    if (lv != level) {
      level = lv;
      biome = (lv - 1) % biomes.length;
      say("Niveau " + lv + " : " + biomes[biome].n + ", " + MVN[MV[biome]]);
      S.st.lv = Math.max(S.st.lv || 0, lv);
      check();
      save();
    }
    if (run > bossNext && !boss) {
      const go = forced || Math.random() < 0.4;
      forced = 0;
      bossNext = (((run / 400) | 0) + 1) * 400 + 200;
      if (go) {
        bk = biome;
        makeBoss(bk);
        boss = 1;
        bossT = 15;
        shot = 2.2;
        atk = 0;
        clearThings();
        yeti.visible = true;
        yeti.position.y = -20;
        say("👹 " + BOSS[bk][0] + " arrive !");
      }
    }
    if (boss) {
      bossT -= dt * slow;
      shot -= dt * slow;
      yeti.position.y *= Math.exp(-2 * dt);
      if (yeti.position.y < -1) shake = 0.3;
      yeti.position.x = Math.sin(time * 1.1) * 5;
      const slam = atk % (bk % 3 == 2 ? 2 : 3) == (bk % 3 == 2 ? 1 : 2);
      arms.forEach(
        (A, i) =>
          (A.rotation.x =
            slam && shot < 0.7 ? -2.6 : Math.sin(time * 5 + i * 3) * 1.1),
      );
      if (shot < 0) {
        obstacle(
          slam ? "wave" : "ball",
          slam ? 0 : Math.max(-8, Math.min(8, s.x + rnd(-1, 1))),
        );
        things[things.length - 1].g.position.z = -48;
        if (!slam) {
          const paint = () =>
              (things[things.length - 1].g.children[0].material = mat(
                BOSS[bk][3],
                "g",
              )),
            x1 = things[things.length - 1].x;
          paint();
          if (bk % 3 == 1) {
            obstacle("ball", x1 > 0 ? x1 - 6.5 : x1 + 6.5);
            things[things.length - 1].g.position.z = -48;
            paint();
          }
        }
        atk++;
        if (slam) {
          shake = 0.5;
          say("Saute !");
        }
        shot = atk % 3 == 2 ? 1.5 : 0.9;
      }
      if (bossT < 0) {
        boss = 0;
        yeti.visible = false;
        score += 10;
        S.w += 10;
        say(BOSS[bk][0] + " vaincu : +10 🎁");
        bump("ye", 1);
        save();
      }
    } else if (wait < 0) {
      row();
      wait = Math.max(30, speed * Math.max(0.8, 1.6 - level * 0.1));
    }
    if (wait > 18 && wait < 28) {
      if (bTime < 0) {
        pickup(pick(["shield", "magnet", "freeze"]));
        bTime = rnd(13, 18);
        gTime = Math.max(gTime, 1);
      } else if (gTime < 0 && !things.some((t) => t.type == "gift")) {
        pickup("gift");
        gTime = 2.5;
      }
    }
    things = things.filter((t) => {
      const p = t.g.position;
      p.z += move + (t.vz || 0) * dt * slow;
      if (t.type != "obs") {
        t.g.rotation.y += dt * 2;
        if (magnet > 0 && p.z > -35) {
          p.x += (s.x - p.x) * dt * 6;
          p.y += (s.y + 1 - p.y) * dt * 6;
        }
      } else if (t.k == "giant") {
        p.x = t.x + Math.sin(time * 1.6 * slow) * 1.2;
        t.g.rotation.z = Math.sin(time * 3.2 * slow) * 0.08;
      } else if (t.mv !== undefined) {
        const m = t.mv,
          g = t.g,
          w = time * slow + t.x;
        if (m == 0) p.x = t.x + Math.sin(w * 2) * 1.1;
        if (m == 1) p.y = Math.max(0, Math.min(16, (-p.z - 45) * 0.2));
        if (m == 2) p.z += 9 * dt * slow;
        if (m == 3) p.y = -Math.max(0, Math.min(7, (-p.z - 45) * 0.15));
        if (m == 4) p.y = Math.abs(Math.sin(w * 5)) * 1.3;
        if (m == 5) p.x = t.x + Math.asin(Math.sin(w * 4)) * 0.7;
        if (m == 6) g.rotation.y = w * 4;
        if (m == 7) g.visible = p.z > -20 || Math.sin(w * 9) > 0;
        if (m == 8) g.scale.setScalar(1 + Math.sin(w * 5) * 0.18);
        if (m == 9) g.rotation.z = Math.sin(w * 4) * 0.3;
      }
      const dx = Math.abs(p.x - s.x);
      if (p.z > -3.5 && p.z < 1.4) {
        if (t.type == "obs") {
          if (dx < t.w + 0.8 && y < t.h && safe <= 0) {
            if (shield > 0) {
              scene.remove(t.g);
              return false;
            }
            t.hit = 1;
            if (!god && !turbo) {
              lives--;
              combo = 0;
              safe = 1.8;
              shake = 0.5;
              speed = Math.max(26, speed - 6);
              say("💥 Aïe !");
            }
          }
        } else if (dx < 1.8 && Math.abs(p.y - s.y - 1) < 2.2) {
          if (t.type == "gift") {
            if (livraison) livraison.colis = Math.min(3, livraison.colis + 1);
            const n = ++combo > 4 ? 2 : 1;
            score += n;
            S.w += n;
            bump("g", n);
          }
          if (t.type == "shield") {
            shield = 7;
            say(" Bouclier !");
          }
          if (t.type == "magnet") {
            magnet = 8;
            say(" Aimant !");
          }
          if (t.type == "freeze") {
            freeze = 6;
            say(" Congélation !");
            bump("f", 1);
          }
          save();
          scene.remove(t.g);
          return false;
        }
      }
      if (p.z > 12) {
        if (t.type == "gift") combo = 0;
        if (t.k == "giant" && !t.hit) bump("gi", 1);
        scene.remove(t.g);
        return false;
      }
      return true;
    });
    hud();
    if (lives <= 0) end();
  }
  sled.visible = safe <= 0 || ((safe * 10) | 0) % 2 == 0;
  bubble.visible = playing && shield > 0;
  bubble.position.set(s.x, s.y + 1, -1);
  shake = document.documentElement.classList.contains("repos")
    ? 0
    : Math.max(0, shake - dt);
  if (playing) {
    cam.clearViewOffset();
    cam.position.set(
      s.x * 0.65 + rnd(-shake, shake),
      6 + y * 0.4 + rnd(-shake, shake),
      11,
    );
    cam.lookAt(s.x * 0.75, 2, -10);
  } else {
    const a = 0.75 + Math.sin(time * 0.4) * 0.6;
    cam.setViewOffset(
      innerWidth,
      innerHeight,
      0,
      innerHeight * 0.27,
      innerWidth,
      innerHeight,
    );
    cam.position.set(Math.sin(a) * 10, 4.5, Math.cos(a) * 10 - 1);
    cam.lookAt(0, 1.2, -1);
  }
  ren.render(scene, cam);
})();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "traineau-du-pere-noel",
    ...objectifsJeux["traineau-du-pere-noel"],
    modeBilan: () => (livraison ? "Tournée" : "Course"),
    mesures: (valeur) => [valeur, S.st.g, S.st.j, S.st.gi],
    defis: () => [S.st.g >= 1, S.st.j >= 10, S.st.f >= 2, S.st.g >= 50],
    actions: [
      { id: "gifts", label: "Cadeaux", default: 10000, min: 0, max: 1000000 },
      { id: "god", label: "Basculer l’invincibilité" },
      { id: "unlock", label: "Débloquer les équipements" },
    ],
  },
  () => Math.max(S.best || 0, run || 0),
  {
    gifts: (v) => {
      S.w = v;
      save();
      hud();
    },
    god: (v) => {
      god = !god;
    },
    unlock: (v) => {
      if (stockageJeux.libre) S.ach = ach.map((_,i)=>i);
      S.own = Object.values(items)
        .flat()
        .map((i) => i[0]);
      save();
    },
  },
);
MathV7.option("Sauvegarder la collection", () => {
  save();
  MathV7.notice("Profil sauvegardé");
});
