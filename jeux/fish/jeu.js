const $ = (id) => document.getElementById(id),
  T = THREE,
  rnd = (a, b) => a + Math.random() * (b - a);
/* poissons : nom, prix de base, poids max, couleur, rareté (0 à 3), force */
const RAR = ["Commun", "Rare", "Épique", "Légendaire"],
  CH = [60, 27, 10, 3];
const LAKES = [
  {
    n: "Étang du village",
    p: 0,
    water: 0x2a9d8f,
    sky: 0x9bd8ff,
    land: 0x4caf50,
    fish: [
      ["Gardon", 6, 1, 0xc0c7d0, 0, 0.7],
      ["Perche", 14, 2, 0x8aa83c, 0, 0.9],
      ["Carpe miroir", 45, 12, 0xc98a3d, 1, 1.2],
      ["Carpe koï dorée", 220, 9, 0xffb000, 3, 1.7],
    ],
  },
  {
    n: "Lac de montagne",
    p: 250,
    water: 0x1d6fb8,
    sky: 0xcfe8ff,
    land: 0x8a9a86,
    fish: [
      ["Truite", 20, 4, 0xd98c8c, 0, 1],
      ["Omble rouge", 50, 6, 0xe2533a, 1, 1.3],
      ["Saumon royal", 120, 18, 0xff8a70, 2, 1.6],
      ["Poisson de cristal", 450, 5, 0x9ff3ff, 3, 2],
    ],
  },
  {
    n: "Marais brumeux",
    p: 800,
    water: 0x3f5f3a,
    sky: 0x7d8c78,
    land: 0x3b4a2a,
    fish: [
      ["Poisson-chat", 40, 20, 0x5a5348, 0, 1.2],
      ["Anguille", 85, 6, 0x6b7d2a, 1, 1.5],
      ["Brochet géant", 210, 25, 0x3c6e47, 2, 1.9],
      ["Monstre du marais", 800, 60, 0x8b5cf6, 3, 2.4],
    ],
  },
  {
    n: "Mer de nuit",
    p: 2500,
    water: 0x10245a,
    sky: 0x0a0f2c,
    land: 0xc2a878,
    fish: [
      ["Maquereau", 80, 3, 0x3b82f6, 0, 1.3],
      ["Thon", 180, 60, 0x475569, 1, 1.8],
      ["Espadon", 420, 90, 0x6366f1, 2, 2.2],
      ["Baleine miniature", 2000, 150, 0xf472b6, 3, 2.8],
    ],
  },
];
[
  ["Gardon argenté", 10, 2, 0xe2e8f0, 0, 0.8],
  ["Ombre commun", 28, 3, 0x94a3b8, 0, 1],
  ["Tanche", 60, 6, 0x4d7c0f, 1, 1.3],
  ["Daurade", 130, 8, 0xfbcfe8, 0, 1.4],
].forEach((f, i) => LAKES[i].fish.push(f));
/* lacs : nom, prix, eau, ciel, terre, arbres, nuit, poissons (nom, prix, poids, couleur, rareté, force) */
[
  [
    "Lagon tropical",
    5000,
    0x06c6c6,
    0x8fe3ff,
    0xf2dca0,
    0x16a34a,
    0,
    [
      ["Poisson clown", 150, 1, 0xff7a18, 0, 1.2],
      ["Barracuda", 380, 30, 0x94a3b8, 1, 2],
      ["Raie dorée", 800, 80, 0xeab308, 2, 2.4],
      ["Requin baleine", 4200, 400, 0x38bdf8, 3, 3],
      ["Poisson perroquet", 200, 6, 0x22c55e, 0, 1.4],
    ],
  ],
  [
    "Banquise",
    9000,
    0x3b82c4,
    0xe0f2fe,
    0xf8fafc,
    0x99d6e8,
    0,
    [
      ["Capelan", 260, 1, 0xbae6fd, 0, 1.3],
      ["Morue polaire", 600, 20, 0x64748b, 1, 2],
      ["Narval", 1400, 120, 0x818cf8, 2, 2.6],
      ["Léviathan de glace", 7500, 500, 0xa5f3fc, 3, 3.2],
      ["Flétan", 350, 60, 0x78716c, 0, 1.8],
    ],
  ],
  [
    "Lac de lave",
    16000,
    0xd9480f,
    0x3b0d0d,
    0x292524,
    0x57210f,
    1,
    [
      ["Braisillon", 450, 3, 0xfbbf24, 0, 1.5],
      ["Salamandre nageuse", 1000, 15, 0xdc2626, 1, 2.2],
      ["Anguille de magma", 2600, 40, 0xff5a00, 2, 2.8],
      ["Phénix des abysses", 13000, 200, 0xfde047, 3, 3.4],
      ["Poisson obsidienne", 600, 9, 0x1f2937, 0, 1.7],
    ],
  ],
  [
    "Lac cosmique",
    30000,
    0x3b1a8f,
    0x05030f,
    0x6d28d9,
    0xc084fc,
    1,
    [
      ["Étoile filante", 900, 2, 0xfef08a, 0, 1.7],
      ["Poisson nébuleuse", 2100, 25, 0xe879f9, 1, 2.4],
      ["Comète à écailles", 5200, 70, 0x22d3ee, 2, 3],
      ["Dragon céleste", 30000, 999, 0xffffff, 3, 3.6],
      ["Lune flottante", 1200, 40, 0xe5e7eb, 0, 2],
    ],
  ],
].forEach(([n, p, water, sky, land, tree, night, fish]) =>
  LAKES.push({ n, p, water, sky, land, tree, night, fish }),
);
/* cannes : nom, prix, zone, puissance, chance */
const RODS = [
  ["Bambou", 0, 0.22, 1, 1],
  ["Fibre", 150, 0.27, 1.25, 1.3],
  ["Carbone", 600, 0.32, 1.55, 1.8],
  ["Titane", 1800, 0.37, 1.9, 2.5],
  ["Légende", 5000, 0.45, 2.5, 4],
  ["Cristal", 12000, 0.5, 3, 5],
  ["Cosmique", 30000, 0.56, 3.8, 7],
];
const BAITS = [
  ["Ver", 0, "normal"],
  ["Appât brillant", 15, "rares x2"],
  ["Appât express", 10, "mord vite"],
];
let S = {
  coins: 0,
  lake: 0,
  rod: 0,
  rods: [0],
  lakes: [0],
  xp: 0,
  streak: 0,
  quests: [],
  done: 0,
  bait: 0,
  stock: [0, 0, 0],
  album: {},
};
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("peche1")));
} catch (problem) {
  MathV7.storageError(problem, "read");
}
const save = () => {
  try {
    stockageJeux.setItem("peche1", JSON.stringify(S));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};
let ac = null;
function tone(f, d, to = f, type = "sine", vol = 0.08) {
  if (!ac) return;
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
const scene = new T.Scene();
scene.background = new T.Color();
scene.fog = new T.Fog(0, 35, 90);
const cam = new T.PerspectiveCamera(55, 1, 0.1, 200),
  ren = new T.WebGLRenderer({ antialias: true });
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
document.body.prepend(ren.domElement);
(onresize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 1 ? 72 : 55;
  cam.updateProjectionMatrix();
})();
cam.position.set(3.5, 5.5, 9);
cam.lookAt(0, 1.5, -6);
scene.add(new T.HemisphereLight(0xffffff, 0x446655, 0.9));
const sun = new T.DirectionalLight(0xffffff, 0.6);
sun.position.set(6, 12, 4);
scene.add(sun);
sun.castShadow = true;
sun.shadow.bias = -0.002;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, {
  left: -20,
  right: 20,
  top: 20,
  bottom: -20,
});
/* ciel en dégradé, halo, reflets, lucioles */
const skyU = {
  top: { value: new T.Color() },
  bot: { value: new T.Color() },
  dir: { value: new T.Vector3(-0.3, 0.16, -1).normalize() },
  glow: { value: new T.Color(0xffd27a) },
};
const dome = new T.Mesh(
  new T.SphereGeometry(150, 32, 16),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: skyU,
    vertexShader:
      "varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "uniform vec3 top,bot,dir,glow;varying vec3 v;void main(){vec3 c=mix(bot,top,pow(clamp(v.y*2.6,0.,1.),.7));float d=max(dot(normalize(v),dir),0.);c+=glow*(pow(d,600.)*1.2+pow(d,30.)*.45);gl_FragColor=vec4(c,1.);}",
  }),
);
scene.add(dome);
function dots(n, col, size, init) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) a.set(init(), i * 3);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(a, 3));
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const x = c.getContext("2d"),
    r = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "#fff");
  r.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = r;
  x.fillRect(0, 0, 32, 32);
  const m = new T.Points(
    g,
    new T.PointsMaterial({
      color: col,
      size,
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      fog: false,
    }),
  );
  m.frustumCulled = false;
  scene.add(m);
  return m;
}
let glitter, flies;
const lamp = new T.PointLight(0xffb347, 0, 14);
lamp.position.set(0, 2.2, 3.2);
scene.add(lamp);
const geo = {
    b: new T.BoxGeometry(1, 1, 1),
    s: new T.SphereGeometry(1, 14, 12),
    c: new T.ConeGeometry(1, 1, 10),
    y: new T.CylinderGeometry(1, 1, 1, 12),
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
const ball = new T.SphereGeometry(1, 28, 20),
  shade = {};
function bodyMesh(p, col, sx, sy, sz) {
  if (!shade[col]) {
    const g = ball.clone(),
      q = g.attributes.position,
      c = [],
      base = new T.Color(col),
      back = base.clone().multiplyScalar(0.55),
      belly = base.clone().lerp(new T.Color(0xffffff), 0.7);
    for (let i = 0; i < q.count; i++) {
      const y = q.getY(i),
        v =
          y > 0
            ? base.clone().lerp(back, y)
            : base.clone().lerp(belly, Math.min(1, -y * 1.6));
      c.push(v.r, v.g, v.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    shade[col] = g;
  }
  const m = new T.Mesh(
    shade[col],
    new T.MeshPhongMaterial({
      vertexColors: true,
      shininess: 110,
      specular: 0x99bbcc,
    }),
  );
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  p.add(m);
  return m;
}
function fin(p, col, pts, x, y, z, k) {
  const sh = new T.Shape(pts.map(([a, b]) => new T.Vector2(a * k, b * k))),
    m = new T.Mesh(
      new T.ShapeGeometry(sh),
      new T.MeshPhongMaterial({
        color: col,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.88,
        shininess: 60,
      }),
    );
  m.position.set(x, y, z);
  p.add(m);
  return m;
}
function fishModel(p, col, size, name = "") {
  const g = group(p, 0, 0, 0),
    is = (r) => r.test(name),
    long = is(/Anguille|Serpent|Barracuda|Dragon|Brochet|Léviathan/),
    flat = is(/Raie|Lune|Flétan|Daurade/),
    k = size,
    L = long ? 1.5 : flat ? 0.9 : 1.1,
    H = long ? 0.32 : flat ? 0.8 : 0.52,
    W = long ? 0.26 : 0.34,
    dark = new T.Color(col).multiplyScalar(0.7).getHex();
  bodyMesh(g, col, L * k, H * k, W * k);
  const tail = group(g, -L * k * 0.92, 0, 0);
  fin(
    tail,
    dark,
    [
      [0, 0],
      [-0.75, 0.6],
      [-0.5, 0],
      [-0.75, -0.6],
    ],
    0,
    0,
    0,
    k,
  );
  g.userData.tail = tail;
  fin(
    g,
    dark,
    [
      [-0.6, 0],
      [-0.25, 0.55],
      [0.45, 0],
    ],
    0,
    H * k * 0.85,
    0,
    k,
  );
  fin(
    g,
    dark,
    [
      [-0.4, 0],
      [-0.45, -0.32],
      [0.15, 0],
    ],
    -0.1 * k,
    -H * k * 0.85,
    0,
    k,
  );
  [-1, 1].forEach((z) => {
    fin(
      g,
      dark,
      [
        [0, 0],
        [-0.55, -0.3],
        [-0.35, 0.1],
      ],
      L * k * 0.2,
      -H * k * 0.2,
      z * W * k * 1.02,
      k,
    ).rotation.y = z * 0.5;
    const ex = L * k * 0.66,
      ey = H * k * 0.25,
      ez = z * W * k * 0.74;
    P(g, "s", 0xffffff, ex, ey, ez, k * 0.13);
    P(g, "s", 0x111111, ex + k * 0.03, ey, ez + z * k * 0.09, k * 0.075);
    P(
      g,
      "s",
      0xffffff,
      ex + k * 0.07,
      ey + k * 0.05,
      ez + z * k * 0.15,
      k * 0.025,
    );
    P(
      g,
      "b",
      dark,
      L * k * 0.42,
      0,
      z * W * k * 0.92,
      k * 0.03,
      H * k * 0.9,
      k * 0.02,
    );
  });
  P(
    g,
    "s",
    0x7f1d1d,
    L * k * 0.98,
    -H * k * 0.12,
    0,
    k * 0.07,
    k * 0.05,
    k * 0.1,
  );
  const band = (x, c, w) => {
    const t = Math.sqrt(1 - x * x);
    P(g, "s", c, x * L * k, 0, 0, w * k, H * k * t * 1.02, W * k * t * 1.04);
  };
  if (is(/clown/)) {
    band(0.3, 0xffffff, 0.09);
    band(-0.25, 0xffffff, 0.09);
  }
  if (is(/Perche|Sandre|Brochet|Maquereau/))
    [-0.45, -0.15, 0.15].forEach((x) => band(x, 0x1f3b1f, 0.04));
  if (is(/koï|Truite|Saumon|Phénix|Comète|nébuleuse|Carpe/))
    for (let i = 0; i < 14; i++) {
      const x = Math.sin(i * 7.3) * 0.6,
        a = ((i * 1.9) % 3) - 1.5,
        t = Math.sqrt(1 - x * x);
      P(
        g,
        "s",
        is(/koï/)
          ? [0xffffff, 0xdc2626][i % 2]
          : is(/Truite/)
            ? 0x3f1d1d
            : 0xfef08a,
        x * L * k,
        Math.sin(a) * H * k * t,
        (i % 2 ? 1 : -1) * Math.cos(a) * W * k * t,
        k * (is(/koï/) ? 0.14 : 0.06),
        k * (is(/koï/) ? 0.1 : 0.05),
        k * 0.04,
      );
    }
  if (is(/Espadon|Narval/))
    P(
      g,
      "c",
      is(/Narval/) ? 0xfef3c7 : 0x475569,
      (L + 0.6) * k,
      0.08 * k,
      0,
      0.08 * k,
      1.4 * k,
      0.08 * k,
    ).rotation.z = -1.5708;
  if (is(/chat|Monstre|Salamandre|Dragon/))
    [-1, 1].forEach((z) =>
      [0, 1].forEach(
        (j) =>
          (P(
            g,
            "y",
            dark,
            L * 0.9 * k,
            (-0.25 - j * 0.1) * k,
            z * (0.2 + j * 0.15) * k,
            0.018 * k,
            0.75 * k,
            0.018 * k,
          ).rotation.x = z * 1.2),
      ),
    );
  if (is(/Dragon|Léviathan|Monstre|magma|obsidienne/))
    for (let i = 0; i < 7; i++) {
      const x = (0.55 - i * 0.18) * L;
      P(
        g,
        "c",
        is(/magma/) ? 0xffd000 : 0xf8fafc,
        x * k,
        H * k * Math.sqrt(1 - (x / L) ** 2) + 0.12 * k,
        0,
        0.09 * k,
        0.32 * k,
        0.05 * k,
      ).rotation.z = 0.35;
    }
  if (is(/Dragon|Phénix|Raie/))
    [-1, 1].forEach(
      (z) =>
        (fin(
          g,
          col,
          [
            [0.4, 0],
            [-0.9, 1.1],
            [-0.5, 0.45],
            [-0.95, 0.3],
            [-0.35, 0],
          ],
          0,
          0,
          z * W * k * 0.9,
          k,
        ).rotation.x = z * 1.2),
    );
  return g;
}
/* décor */
const waterGeo = new T.PlaneGeometry(90, 90, 40, 40);
waterGeo.rotateX(-1.5708);
const water = new T.Mesh(
  waterGeo,
  new T.MeshPhongMaterial({
    shininess: 90,
    flatShading: true,
    transparent: true,
    opacity: 0.9,
  }),
);
scene.add(water);
if (saisonJeu === "spring")
  for (let i = 0; i < 32; i++) {
    const x = (i % 2 ? 1 : -1) * (4 + Math.sin(i) * 1.5),
      z = 2 - (i % 16) * 0.85;
    P(scene, "s", i % 3 ? 0x459655 : 0x7dc86a, x, 0.13, z, 0.54, 0.045, 0.43);
    if (i % 4 < 2) P(scene, "s", 0xffa4c4, x, 0.22, z, 0.15, 0.1, 0.15);
  }
water.receiveShadow = true;
water.material.vertexColors = true;
{
  const q = waterGeo.attributes.position,
    c = [];
  for (let i = 0; i < q.count; i++) {
    const d = Math.min(1, Math.hypot(q.getX(i), q.getZ(i) + 4) / 32),
      k =
        1.15 -
        d * 0.45 +
        Math.sin(q.getX(i) * 0.35) * Math.cos(q.getZ(i) * 0.3) * 0.08;
    c.push(k, k, k);
  }
  waterGeo.setAttribute("color", new T.Float32BufferAttribute(c, 3));
}
glitter = dots(260, 0xfff2c0, 0.45, () => {
  const k = Math.random();
  return [-10 * k + rnd(-2, 2) * (1 + k * 2), 0.16, -4 - k * 34];
});
flies = dots(70, 0xd9ff66, 0.35, () => [
  rnd(-14, 14),
  rnd(0.4, 4),
  rnd(-18, 8),
]);
let world,
  shadows = [],
  clouds = [],
  birds = [],
  jumper,
  jt = 3,
  jx = 0,
  jz = -9,
  rain = 0,
  weatherT = 40;
const rg = new T.BufferGeometry(),
  ra = new Float32Array(1800);
for (let i = 0; i < 1800; i += 3)
  ra.set([rnd(-20, 20), rnd(0, 16), rnd(-30, 10)], i);
rg.setAttribute("position", new T.BufferAttribute(ra, 3));
const drizzle = new T.Points(
  rg,
  new T.PointsMaterial({ color: 0xbfdbfe, size: 0.08 }),
);
scene.add(drizzle);
const skyC = new T.Color();
function living(dt) {
  const L = LAKES[S.lake];
  if ((weatherT -= dt) < 0) {
    rain = rain > 0 ? 0 : 1;
    weatherT = rain ? 25 : rnd(40, 70);
    say(
      rain
        ? "Il pleut : les poissons rares sortent !"
        : "Le beau temps revient",
      3,
    );
  }
  const day = (Math.sin(time * 0.05) + 1) / 2;
  skyC.set(L.sky);
  if (!L.night)
    skyC.lerp(
      new T.Color(day < 0.25 ? 0x1e2a5a : 0xff9e64),
      day < 0.25 ? 0.75 : day < 0.5 ? 0.45 : 0,
    );
  if (rain) skyC.lerp(new T.Color(0x4b5563), 0.55);
  scene.background.lerp(skyC, dt);
  scene.fog.color.copy(scene.background);
  sun.intensity = 0.25 + day * 0.45 - rain * 0.15;
  const dusk = day >= 0.25 && day < 0.5,
    dark = L.night || day < 0.25;
  skyU.bot.value.copy(scene.background);
  skyU.top.value.copy(scene.background).multiplyScalar(dark ? 0.35 : 0.55);
  if (!dark && !rain) skyU.top.value.lerp(new T.Color(0x1565d8), 0.45);
  skyU.glow.value.set(
    rain ? 0x000000 : dark ? 0x8899cc : dusk ? 0xff7a30 : 0xffd27a,
  );
  glitter.visible = !rain;
  glitter.material.color.set(dark ? 0x9fc4ff : dusk ? 0xffa04d : 0xfff2c0);
  glitter.material.opacity = 0.45 + 0.4 * Math.sin(time * 5);
  glitter.position.x = Math.sin(time * 2.3) * 0.25;
  flies.visible = dark && !rain;
  {
    const f = flies.geometry.attributes.position.array;
    for (let i = 0; i < f.length; i += 3) {
      f[i] += Math.sin(time + i) * dt * 0.6;
      f[i + 1] += Math.cos(time * 1.3 + i) * dt * 0.4;
    }
    flies.geometry.attributes.position.needsUpdate = true;
  }
  lamp.intensity += ((dark ? 1.4 : 0) - lamp.intensity) * dt;
  drizzle.visible = rain > 0;
  if (rain) {
    for (let i = 1; i < 1800; i += 3) {
      ra[i] -= 18 * dt;
      if (ra[i] < 0) ra[i] = 16;
    }
    rg.attributes.position.needsUpdate = true;
  }
  clouds.forEach((c, i) => {
    c.position.x += dt * (0.5 + i * 0.1);
    if (c.position.x > 45) c.position.x = -45;
  });
  birds.forEach((b, i) => {
    const a = time * 0.25 + i * 0.4;
    b.position.set(Math.cos(a) * 14, 8 + i * 0.5, -18 + Math.sin(a) * 8);
    b.rotation.y = -a;
    b.children.forEach(
      (w, j) => (w.rotation.z = (j ? 1 : -1) * Math.sin(time * 7 + i) * 0.5),
    );
  });
  if ((jt -= dt) < 0) {
    jt = rnd(2.5, 6);
    jx = rnd(-9, 9);
    jz = rnd(-18, -5);
    jumper.visible = true;
    jumper.u = 0;
    splash(jx, jz, 6);
  }
  if (jumper.visible) {
    jumper.u += dt;
    const k = jumper.u;
    jumper.position.set(jx + k * 2, Math.sin(k * 3.14) * 2, jz);
    jumper.rotation.z = 1 - k * 2;
    if (k > 1) {
      jumper.visible = false;
      splash(jx + 2, jz, 6);
    }
  }
}
/* niveaux et missions */
const level = () => 1 + Math.floor(Math.sqrt(S.xp / 60));
function quests() {
  while (S.quests.length < 3) {
    const t = (Math.random() * 3) | 0,
      goal = [
        3 + ((Math.random() * 4) | 0),
        1 + ((Math.random() * 2) | 0),
        10 * level(),
      ][t];
    S.quests.push({ t, goal, v: 0, pay: [80, 200, 120][t] * level() });
  }
}
const qText = (q) =>
  [
    `Attraper ${q.goal} poissons`,
    `Attraper ${q.goal} poissons rares ou mieux`,
    `Pêcher ${q.goal} kg au total`,
  ][q.t];
function progress(f) {
  S.quests.forEach(
    (q) => (q.v += q.t == 0 ? 1 : q.t == 1 ? (f.rar > 0 ? 1 : 0) : f.kg),
  );
  let msg = "";
  S.quests = S.quests.filter((q) => {
    if (q.v < q.goal) return true;
    S.coins += q.pay;
    S.done++;
    msg += "\nMission réussie : +" + q.pay;
    return false;
  });
  quests();
  return msg;
}
quests();
function load() {
  const L = LAKES[S.lake];
  if (world) scene.remove(world);
  world = group(scene, 0, 0, 0);
  scene.background.set(L.sky);
  scene.fog.color.set(L.sky);
  water.material.color.set(L.water);
  P(world, "b", 0x8b5a2b, 0, 0.25, 5.5, 3, 0.3, 5);
  [-1.3, 1.3].forEach((x) =>
    [3.2, 5, 7].forEach((z) =>
      P(world, "y", 0x5b3a1a, x, 0, z, 0.15, 1.2, 0.15),
    ),
  );
  for (let i = 0; i < 70; i++) {
    const a = 2.6 + i * 0.06,
      r = terrainJeu
        ? 36 + 6 * Math.sin(a * (4 + ordreUnivers.indexOf(saisonJeu)))
        : rnd(30, 42),
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = rnd(1, 2.5);
    P(world, "s", terrainJeu?.sol ?? L.land, x, -0.5, z, 4, 1.6, 4);
    P(world, "y", 0x4a2f1b, x, h, z, 0.3, 2 * h, 0.3);
    {
      const tc =
        terrainJeu?.arbre ??
        L.tree ??
        (S.lake == 2 ? 0x4d5d2a : S.lake == 3 ? 0x0f5132 : 0x1f7a3d);
      [0, 1, 2].forEach((j) =>
        P(
          world,
          "c",
          tc,
          x,
          (2.3 + j * 0.95) * h,
          z,
          (1.6 - j * 0.38) * h,
          1.8 * h,
          (1.6 - j * 0.38) * h,
        ),
      );
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = -64 + i * 16 + rnd(-5, 5),
      h = rnd(9, 20);
    P(
      world,
      "c",
      L.land,
      x,
      h / 2 - 1,
      -68 - rnd(0, 8),
      rnd(10, 16),
      h,
      8,
    ).castShadow = false;
  }
  if (S.lake == 1)
    [-30, -8, 18].forEach((x) => {
      P(world, "c", 0x6b7280, x, 8, -50, 14, 18, 14);
      P(world, "c", 0xffffff, x, 14, -50, 5, 6.4, 5);
    });
  if (S.lake == 3 || L.night) {
    for (let i = 0; i < 80; i++)
      P(world, "s", 0xffffff, rnd(-50, 50), rnd(10, 30), -55, 0.1);
    P(world, "s", 0xfef9c3, 15, 18, -55, 3);
  } else P(world, "s", 0xfde047, -18, 16, -55, 3);
  for (let i = 0; i < 14; i++) {
    const x = rnd(-12, 12),
      z = rnd(-18, 0);
    if (Math.abs(x) > 3)
      P(world, "y", 0x3f9142, x, 0.08, z, rnd(0.3, 0.7), 0.05, rnd(0.3, 0.7));
  }
  P(world, "s", 0x2563eb, 0, 1.35, 5, 0.45, 0.65, 0.35);
  P(world, "s", 0xffd3b0, 0, 2.3, 5, 0.38);
  P(world, "y", 0xb45309, 0, 2.62, 5, 0.6, 0.08, 0.6);
  P(world, "y", 0xb45309, 0, 2.8, 5, 0.33, 0.3, 0.33);

  for (let i = 0; i < 60; i++) {
    const side = i % 2 ? 1 : -1,
      x = side * rnd(9, 16),
      z = rnd(-16, 7);
    P(world, "c", 0x65a30d, x, 0.6, z, 0.08, rnd(1, 2), 0.08);
    if (i % 5 == 0)
      P(
        world,
        "s",
        [0xf472b6, 0xffffff, 0xfde047][i % 3],
        x * 0.8,
        0.15,
        z,
        0.2,
        0.12,
        0.2,
      );
  }
  [-1.3, 1.3].forEach((x) => {
    P(world, "y", 0x3f2a14, x, 1, 3.2, 0.07, 1.4, 0.07);
    P(world, "s", 0xffc857, x, 1.8, 3.2, 0.2, 0.25, 0.2);
  });
  P(world, "y", 0x92400e, 2.3, 0.6, 5.8, 0.45, 0.6, 0.45);
  [-0.55, 0.55].forEach(
    (x) =>
      (P(world, "y", 0x1d4ed8, x, 1.45, 4.8, 0.1, 0.8, 0.1).rotation.x = -0.9),
  );
  clouds = [0, 1, 2, 3, 4, 5].map((i) => {
    const g = group(world, rnd(-40, 40), rnd(12, 20), rnd(-50, -35));
    [0, 1, 2].forEach((j) =>
      P(g, "s", 0xf1f5f9, j * 2, j == 1 ? 0.7 : 0, 0, 2, 1.2, 1),
    );
    return g;
  });
  birds = [0, 1, 2, 3].map((i) => {
    const g = group(world, 0, 0, 0);
    [-1, 1].forEach((k) => P(g, "b", 0x1f2937, k * 0.3, 0, 0, 0.6, 0.05, 0.18));
    return g;
  });
  jumper = fishModel(world, L.fish[0][3], 0.4, L.fish[0][0]);
  jumper.visible = false;
  shadows = [0, 1, 2, 3, 4, 5, 6, 7].map(() => {
    const m = P(
      world,
      "s",
      0x0b2a3a,
      rnd(-8, 8),
      -0.02,
      rnd(-16, -2),
      0.5,
      0.02,
      0.18,
    );
    m.dir = rnd(0, 6.28);
    return m;
  });
}
const rod = group(scene, 0.5, 1.6, 4.8);
const stick = P(rod, "y", 0x78350f, 0, 1, -0.8, 0.05, 2.6, 0.05);
stick.rotation.x = -0.7;
const tip = new T.Vector3(0.5, 3.6, 3.15),
  bob = group(scene, 0, 0, 0);
P(bob, "s", 0xef4444, 0, 0.15, 0, 0.2);
P(bob, "s", 0xffffff, 0, 0.33, 0, 0.12);
const lineGeo = new T.BufferGeometry().setFromPoints([tip, tip]),
  line = new T.Line(lineGeo, new T.LineBasicMaterial({ color: 0xffffff }));
scene.add(line);
const rings = [0, 1, 2].map((i) => {
  const m = new T.Mesh(
    new T.RingGeometry(0.9, 1, 32),
    new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
    }),
  );
  m.rotation.x = -1.5708;
  scene.add(m);
  return m;
});
/* état */
let state = "idle",
  t = 0,
  hold = false,
  power = 0,
  target = new T.Vector3(),
  fish = null,
  used = 0,
  cur = 0.5,
  vel = 0,
  zone = 0.5,
  zv = 0,
  prog = 0.3,
  time = 0,
  note = 0,
  show = null,
  drops = [],
  auto = false,
  fast = false;
function say(s, d = 2) {
  $("msg").textContent = s;
  note = d;
}
function hud() {
  const l = level(),
    lo = 60 * (l - 1) ** 2,
    hi = 60 * l * l;
  $("top").innerHTML = `<span class="chip">${
    S.coins
  } pièces</span><span class="chip">Niv. ${l}<span class="xp"><b style="width:${
    ((S.xp - lo) / (hi - lo)) * 100
  }%"></b></span></span><span class="chip">${
    LAKES[S.lake].n
  }</span><button data-a="bait">${BAITS[S.bait][0]}${
    S.bait ? " (" + S.stock[S.bait] + ")" : ""
  }</button><button data-a="accueil">Menu</button>`;
}
function periodePeche(poisson) {
  const debut = (poisson[0].length % 4) * 6;
  return { debut, active: Math.floor(new Date().getHours() / 6) * 6 === debut };
}
function pickFish() {
  const luck = RODS[S.rod][4] * (used == 1 ? 2 : 1) * (rain > 0 ? 1.5 : 1),
    w = CH.map((c, i) => (i ? c * luck : c));
  let r = Math.random() * w.reduce((a, b) => a + b),
    i = 0;
  while (r > w[i]) r -= w[i++];
  let pool;
  while (
    i >= 0 &&
    !(pool = LAKES[S.lake].fish.filter((f) => f[4] === i)).length
  )
    i--;
  if (!pool?.length) pool = LAKES[S.lake].fish;
  pool = pool.concat(pool.filter((f) => periodePeche(f).active));
  const f = pool[(Math.random() * pool.length) | 0],
    shiny = Math.random() < (rain > 0 ? 0.08 : 0.04),
    k = Math.pow(Math.random(), 1.6);
  return {
    shiny,
    n: f[0],
    col: shiny ? 0xffd700 : f[3],
    rar: f[4],
    force: f[5] * (shiny ? 1.1 : 1),
    kg: +(f[2] * (0.15 + 0.85 * k)).toFixed(2),
    value: Math.round(f[1] * (0.6 + k * 1.2) * (shiny ? 5 : 1)),
  };
}
function splash(x, z, n) {
  for (let i = 0; i < n; i++) {
    const m = P(scene, "s", 0xdff6ff, x, 0.1, z, rnd(0.05, 0.14));
    drops.push({ m, vx: rnd(-2, 2), vy: rnd(2, 6), vz: rnd(-2, 2) });
  }
  tone(300, 0.2, 80, "triangle");
}
function press() {
  if ($("menu").style.display == "block") return;
  const A = window.AudioContext || window.webkitAudioContext;
  if (A) {
    ac = ac || new A();
    ac.resume();
  }
  hold = true;
  if (state == "idle" || state == "done") {
    state = "charge";
    power = 0;
    t = 0;
    if (show) {
      scene.remove(show);
      show = null;
    }
  } else if (state == "wait") {
    state = "idle";
    say("Ligne ramenée. Attends la touche avant de ferrer.");
  } else if (state == "bite") {
    state = "fight";
    fish = pickFish();
    cur = zone = 0.5;
    vel = zv = 0;
    prog = 0.3;
    $("game").style.display = "block";
    say(
      "Maintiens pour aller à droite, relâche pour aller à gauche.\nGarde le curseur dans le vert !",
      2.5,
    );
    tone(500, 0.2, 1000, "square", 0.06);
  }
}
function release() {
  hold = false;
  if (state == "charge") {
    state = "fly";
    t = 0;
    target.set(rnd(-3, 3), 0, -2 - power * 14);
    say("");
    tone(700, 0.4, 250, "sine");
  }
}
function endFight(won) {
  $("game").style.display = "none";
  state = "done";
  if (!won) {
    S.streak = 0;
    save();
    say("Le " + (fish.rar > 1 ? "gros " : "") + "poisson s’est échappé…");
    tone(200, 0.5, 80, "sawtooth", 0.05);
    return;
  }
  const a = S.album[fish.n] || { n: 0, kg: 0 },
    fresh = !a.n;
  a.n++;
  a.kg = Math.max(a.kg, fish.kg);
  S.album[fish.n] = a;
  S.streak++;
  const before = level(),
    bonus = Math.round(fish.value * Math.min(1, (S.streak - 1) * 0.1));
  S.coins += fish.value + bonus;
  S.xp += 8 + fish.rar * 20 + (fish.shiny ? 40 : 0);
  let extra =
    (bonus ? "\nSérie de " + S.streak + " : +" + bonus : "") + progress(fish);
  if (Math.random() < 0.08) {
    const loot = Math.round((50 + S.lake * 150) * rnd(1, 4));
    S.coins += loot;
    extra += "\nTrésor repêché : +" + loot;
  }
  if (level() > before) extra += "\nNIVEAU " + level() + " !";
  save();
  hud();
  show = group(scene, 0, 0, 0);
  const m = fishModel(show, fish.col, 0.75 + fish.rar * 0.2, fish.n);
  m.rotation.y = 0.25;
  celebrate(fish);
  splash(target.x, target.z, 30);
  say(
    `${fresh ? "NOUVEAU ! " : ""}${fish.shiny ? "DORÉ ! " : ""}${
      fish.n
    } (${RAR[fish.rar]})\n${fish.kg} kg | +${fish.value} pièces${extra}`,
    5,
  );
  [523, 659, 784, 1046]
    .slice(0, 2 + fish.rar)
    .forEach((f, i) => setTimeout(() => tone(f, 0.3), i * 120));
}
let party = 0,
  burstC = [];
function celebrate(f) {
  const lvl = Math.max(f.rar, f.shiny ? 3 : 0);
  splash(target.x, target.z, 20 + lvl * 25);
  if (!lvl) return;
  party = 4.5;
  const c = f.shiny ? "#ffd700" : ["", "#38bdf8", "#d946ef", "#ffb000"][lvl],
    box = document.createElement("div");
  box.className = "fx";
  box.style.setProperty("--c", c);
  let h = `<div class="title">${
    f.shiny ? "DORÉ !" : RAR[f.rar].toUpperCase() + " !"
  }</div>`;
  if (lvl > 1) h = '<div class="rays"></div><div class="fx flash"></div>' + h;
  for (let i = 0; i < lvl * 30; i++)
    h += `<i class="star" style="left:${rnd(
      0,
      100,
    )}%;top:0;animation-delay:${rnd(0, 1.6)}s;--c:${
      i % 3 ? c : "#fff"
    };border-radius:${i % 2 ? "50%" : "2px"}"></i>`;
  box.innerHTML = h;
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 5000);
  const col = new T.Color(c);
  for (let i = 0; i < lvl * 35; i++) {
    const m = new T.Mesh(
      geo.s,
      new T.MeshBasicMaterial({ color: i % 3 ? col : 0xffffff }),
    );
    m.position.set(0, 3, 1.5);
    m.scale.setScalar(rnd(0.04, 0.12));
    scene.add(m);
    burstC.push({
      m,
      vx: rnd(-6, 6),
      vy: rnd(-2, 9),
      vz: rnd(-4, 4),
      life: rnd(1, 2.2),
    });
  }
  [392, 523, 659, 784, 1046, 1318]
    .slice(0, 2 + lvl + (lvl > 2))
    .forEach((n, i) =>
      setTimeout(() => tone(n, 0.5, n, "triangle", 0.12), i * 90),
    );
}
/* menus */
function open(html) {
  $("menu").innerHTML = html + '<p><button data-a="close">Fermer</button></p>';
  $("menu").style.display = "block";
  hold = false;
}
const row = (label, key, text, on) =>
  `<div class="r"><span>${label}</span><button class="${
    on ? "on" : ""
  }" data-a="${key}">${text}</button></div>`;
function accueilPeche() {
  open(`<h1>Pêche</h1><p>${LAKES[S.lake].n}</p>
    <div class="rubriques"><button data-a="close">Pêcher</button>
    <button data-a="shop">Équipement et lacs</button>
    <button data-a="quests">Missions</button>
    <button data-a="album">Album</button></div>
    <p>Maintiens le doigt ou le clic pour préparer le lancer, puis relâche.</p>`);
  $("menu").lastElementChild.remove();
}
function shop() {
  open(
    `<h2>Boutique (${S.coins} pièces)</h2><h3>Lacs</h3>` +
      LAKES.map((l, i) =>
        row(
          l.n,
          "lake:" + i,
          S.lake == i
            ? "Ici"
            : S.lakes.includes(i)
              ? "Y aller"
              : l.p + " pièces",
          S.lake == i,
        ),
      ).join("") +
      "<h3>Cannes</h3>" +
      RODS.map((r, i) =>
        row(
          r[0],
          "rod:" + i,
          S.rod == i
            ? "Équipée"
            : S.rods.includes(i)
              ? "Équiper"
              : r[1] + " pièces",
          S.rod == i,
        ),
      ).join("") +
      "<h3>Appâts (lot de 5)</h3>" +
      [1, 2]
        .map((i) =>
          row(
            `${BAITS[i][0]} : ${BAITS[i][2]} (tu en as ${S.stock[i]})`,
            "buy:" + i,
            BAITS[i][1] * 5 + " pièces",
          ),
        )
        .join(""),
  );
  const retour = $("menu").lastElementChild;
  retour.remove();
  organiserMenu($("menu"));
  $("menu").append(retour);
}
function album() {
  const all = LAKES.flatMap((l) => l.fish);
  open(
    `<h2>Album : ${Object.keys(S.album).length}/${all.length}</h2>` +
      LAKES.map(
        (l) =>
          `<h3>${l.n}</h3>` +
          l.fish
            .map((f) => {
              const a = S.album[f[0]];
              return `<div class="r"><span style="color:#${
                a ? f[3].toString(16).padStart(6, "0") : "64748b"
              }">${a ? f[0] : "???"} (${RAR[f[4]]})</span><span>${
                a ? a.n + " pris, record " + a.kg + " kg" : ""
              }</span></div>`;
            })
            .join(""),
      ).join(""),
  );
}
function act(d) {
  const [a, v] = d.split(":"),
    i = +v;
  if (a == "close") {
    $("menu").style.display = "none";
    return hud();
  }
  if (a === "accueil") return accueilPeche();
  if (a == "shop") return shop();
  if (a == "quests")
    return open(
      `<h2>Missions (${S.done} réussies)</h2>` +
        S.quests
          .map((q) =>
            row(
              `${qText(q)} : ${Math.min(q.goal, q.v) | 0}/${q.goal}`,
              "quests",
              "+" + q.pay + " pièces",
            ),
          )
          .join(""),
    );
  if (a == "album") return album();
  if (a == "bait") {
    do S.bait = (S.bait + 1) % 3;
    while (S.bait && !S.stock[S.bait]);
    return hud();
  }
  if (a == "lake" || a == "rod") {
    const own = a == "lake" ? S.lakes : S.rods,
      cost = a == "lake" ? LAKES[i].p : RODS[i][1];
    if (!own.includes(i)) {
      if (S.coins < cost) return say("Pas assez de pièces");
      S.coins -= cost;
      own.push(i);
    }
    S[a] = i;
    if (a == "lake") {
      state = "idle";
      $("game").style.display = "none";
      load();
    }
    save();
    hud();
    return shop();
  }
  if (a == "buy") {
    const c = BAITS[i][1] * 5;
    if (S.coins < c) return say("Pas assez de pièces");
    S.coins -= c;
    S.stock[i] += 5;
    S.bait = i;
    save();
    hud();
    return shop();
  }
}
["top", "menu"].forEach(
  (id) =>
    ($(id).onclick = (e) => {
      const b = e.target.closest ? e.target.closest("button") : e.target;
      if (b && b.dataset.a) {
        b.blur();
        act(b.dataset.a);
      }
    }),
);
ren.domElement.onpointerdown = press;
onpointerup = release;
onpointercancel = release;
onkeydown = (e) => {
  const k = e.key.toLowerCase();
  if (k == " ") {
    e.preventDefault();
    if (!e.repeat) press();
  }
};
onkeyup = (e) => {
  if (e.key == " ") release();
};
const clock = new T.Clock();
load();
hud();
accueilPeche();
say("Maintiens pour charger, relâche pour lancer.", 5);
(function loop() {
  confortJeu.animer(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;
  t += dt;
  if ((note -= dt) < 0) $("msg").textContent = "";
  const p = waterGeo.attributes.position;
  for (let i = 0; i < p.count; i++)
    p.setY(
      i,
      Math.sin(p.getX(i) * 0.6 + time * 1.6) * 0.07 +
        Math.cos(p.getZ(i) * 0.8 + time) * 0.07,
    );
  p.needsUpdate = true;
  living(dt);
  shadows.forEach((m) => {
    m.dir += rnd(-1, 1) * dt;
    m.position.x += Math.cos(m.dir) * dt * 0.8;
    m.position.z -= Math.sin(m.dir) * dt * 0.8;
    m.rotation.y = m.dir;
    if (Math.abs(m.position.x) > 10 || m.position.z > 1 || m.position.z < -18)
      m.dir += 3.14 * dt * 4;
  });
  bob.visible = line.visible =
    state != "idle" && state != "charge" && state != "done";
  if (state == "charge") {
    power = (1 - Math.cos(t * 2.6)) / 2;
    say("Puissance " + ((power * 100) | 0) + " %", 0.2);
  }
  if (state == "fly") {
    const k = Math.min(1, t / 0.8);
    bob.position.lerpVectors(tip, target, k);
    bob.position.y += Math.sin(k * 3.14) * 3;
    if (k == 1) {
      state = "wait";
      t = 0;
      splash(target.x, target.z, 8);
      used = S.bait;
      if (used && --S.stock[used] <= 0) S.bait = 0;
      fish = {
        delay:
          (fast ? 0.2 : rnd(2, 6)) *
          (used == 2 ? 0.35 : 1) *
          (1.3 - power * 0.5),
      };
      save();
      hud();
    }
  }
  if (state == "wait") {
    bob.position.y = Math.sin(time * 3) * 0.05;
    if (t > fish.delay) {
      state = "bite";
      t = 0;
      say("ÇA MORD ! Touche vite !", 1.2);
      splash(target.x, target.z, 14);
      tone(880, 0.15, 880, "square", 0.1);
    }
  }
  if (state == "bite") {
    bob.position.y = -0.2 + Math.sin(time * 30) * 0.15;
    if (t > 1.1) {
      state = "idle";
      say("Trop tard, il est parti.");
    }
  }
  if (auto && !($("menu").style.display == "block")) {
    if (state == "bite") {
      press();
      hold = false;
    }
    if (state == "fight") hold = cur + vel * 0.3 < zone;
  }
  if (state == "fight") {
    const R = RODS[S.rod],
      w = R[2];
    vel += (hold ? 2.4 : -2.4) * dt;
    vel *= Math.exp(-2.5 * dt);
    cur += vel * dt;
    if (cur < 0 || cur > 1) {
      cur = Math.max(0, Math.min(1, cur));
      vel = 0;
    }
    zv += rnd(-1, 1) * fish.force * 5 * dt + (0.5 - zone) * dt;
    zv *= Math.exp(-1.6 * dt);
    zone += zv * dt * fish.force * 0.6;
    if (zone < w / 2 || zone > 1 - w / 2) {
      zone = Math.max(w / 2, Math.min(1 - w / 2, zone));
      zv *= -1;
    }
    prog +=
      (Math.abs(cur - zone) < w / 2 ? 0.2 * R[3] : -0.13 * fish.force) * dt;
    $("zone").style.left = (zone - w / 2) * 100 + "%";
    $("zone").style.width = w * 100 + "%";
    $("cur").style.left = cur * 98 + "%";
    $("prog").style.width = Math.max(0, prog) * 100 + "%";
    bob.position.set(
      target.x + (zone - 0.5) * 5,
      -0.1 + Math.sin(time * 20) * 0.1,
      target.z + prog * (4 - target.z),
    );
    if (Math.random() < dt * 5) splash(bob.position.x, bob.position.z, 3);
    if (prog >= 1) endFight(true);
    else if (prog <= 0) endFight(false);
  }
  if (jumper.userData.tail)
    jumper.userData.tail.rotation.y = Math.sin(time * 14) * 0.5;
  if (show) {
    party = Math.max(0, party - dt);
    const m = show.children[0],
      age = (show.userData.age = (show.userData.age || 0) + dt);
    show.position.set(0, 3 + Math.sin(time * 2) * 0.2, 1.5);
    show.scale.setScalar(
      age < 0.6
        ? Math.max(
            0.01,
            1 + 2.7 * (age / 0.6 - 1) ** 3 + 1.7 * (age / 0.6 - 1) ** 2,
          )
        : 1,
    );
    show.rotation.y =
      age < 1.2
        ? (1 - (1 - age / 1.2) ** 3) * 6.283
        : Math.sin(time * 0.9) * 0.7;
    m.userData.tail.rotation.y = Math.sin(time * 7) * 0.45;
    m.rotation.z = Math.sin(time * 2) * 0.08;
  }
  {
    const zoom = show && party > 0.6 ? 1 : 0;
    cam.position.x += ((zoom ? 1.6 : 3.5) - cam.position.x) * dt * 3;
    cam.position.y += ((zoom ? 4.3 : 5.5) - cam.position.y) * dt * 3;
    cam.position.z += ((zoom ? 7 : 9) - cam.position.z) * dt * 3;
    cam.lookAt(0, zoom ? 2.6 : 1.5, zoom ? 0 : -6);
  }
  burstC = burstC.filter((o) => {
    o.life -= dt;
    o.vy -= 8 * dt;
    const q = o.m.position;
    q.x += o.vx * dt;
    q.y += o.vy * dt;
    q.z += o.vz * dt;
    if (o.life > 0) return true;
    scene.remove(o.m);
    return false;
  });
  rod.rotation.x =
    state == "charge"
      ? power * 0.7
      : state == "fight"
        ? -0.15 + Math.sin(time * 18) * 0.05
        : 0;
  const e = line.geometry.attributes.position;
  e.setXYZ(1, bob.position.x, bob.position.y + 0.3, bob.position.z);
  e.needsUpdate = true;
  rings.forEach((r, i) => {
    const k = (time * 0.7 + i / 3) % 1;
    r.position.set(bob.position.x, 0.12, bob.position.z);
    r.scale.setScalar(0.2 + k * 1.5);
    r.material.opacity = bob.visible && state != "fly" ? (1 - k) * 0.6 : 0;
  });
  drops = drops.filter((d) => {
    d.vy -= 15 * dt;
    const q = d.m.position;
    q.x += d.vx * dt;
    q.y += d.vy * dt;
    q.z += d.vz * dt;
    if (q.y > 0) return true;
    scene.remove(d.m);
    return false;
  });
  ren.render(scene, cam);
})();

/* math. V7.1 — liaison au portail et progression */
MathV7.option("Carnet des lacs", () => {
  const d = fenetreJeu("Carnet des lacs");
  d.style.cssText = "width:min(94vw,540px);max-height:88dvh;overflow:auto;box-sizing:border-box;text-align:left;background:#102625;color:#e3fff6;border:1px solid #4d8079;border-radius:20px;padding:18px";
  function ajouter(parent, tag, texte, style="") {
    const node = document.createElement(tag);
    node.textContent = texte;
    node.style.cssText = style;
    parent.append(node);
    return node;
  }
  const tous = LAKES.flatMap(l => l.fish);
  const nombre = liste => liste.filter(f => S.album[f[0]]?.n).length;
  ajouter(d,"p",nombre(tous)+" / "+tous.length+" espèces découvertes · "+
    Object.values(S.album).reduce((sum,a)=>sum+a.n,0)+" prises");
  const lac = ajouter(d,"select","","width:100%;padding:10px;background:#1a3937;color:white;border-radius:9px");
  lac.setAttribute("aria-label","Choisir un lac");
  LAKES.forEach((l,i)=>lac.add(new Option(l.n+" · "+nombre(l.fish)+"/"+l.fish.length+
    (S.lakes.includes(i)?"":" · verrouillé"),i,false,i===S.lake)));
  const filtres = ajouter(d,"div","","display:flex;flex-wrap:wrap;gap:6px;margin:12px 0");
  const liste = ajouter(d,"div","","display:grid;gap:8px");
  let filtre=0;
  function afficher(){
    const l=LAKES[Number(lac.value)];
    liste.replaceChildren();
    [...filtres.children].forEach((b,i)=>{
      b.setAttribute("aria-pressed",String(i===filtre));
      b.style.background=i===filtre?"#96ebc8":"#234844";
      b.style.color=i===filtre?"#092e29":"white";
    });
    for(const f of l.fish){
      const a=S.album[f[0]], {debut,active}=periodePeche(f);
      if((filtre===1 && a?.n)||(filtre===2 && !active)) continue;
      const card=ajouter(liste,"article","","padding:12px;background:#1a3634;border-radius:12px;border-left:5px solid #"+f[3].toString(16).padStart(6,"0"));
      ajouter(card,"strong",f[0]+" · "+["Commun","Rare","Épique","Légendaire"][f[4]]);
      ajouter(card,"div",a?.n ? a.n+" prise"+(a.n>1?"s":"")+" · Record "+Number(a.kg).toFixed(2)+" kg":"À découvrir","margin:5px 0");
      ajouter(card,"small",(active?"En ce moment · ":"Meilleur créneau · ")+debut+" h – "+(debut+6)+" h",active?"color:#96ebc8":"color:#bad4ce");
    }
    if(!liste.children.length) ajouter(liste,"p",filtre===1?"Toutes les espèces de ce lac sont découvertes !":"Aucune espèce favorisée à cette heure.");
  }
  ["Toutes","À découvrir","En ce moment"].forEach((nom,i)=>{
    ajouter(filtres,"button",nom,"padding:8px;border-radius:12px;width:auto;font-size:14px").onclick=()=>{filtre=i;afficher()};
  });
  lac.onchange=afficher;
  afficher();
});
MathV7.register(
  {
    id: "fish",
    ...objectifsJeux["fish"],
    modeBilan: () => LAKES[S.lake]?.n,
    mesures: (valeur) => [
      valeur,
      Object.values(S.album).reduce((n, f) => n + f.n, 0),
      S.streak,
      S.done,
      Object.keys(S.album).length,
    ],
    defis: () => [
      Object.keys(S.album).length >= 1,
      S.done >= 1,
      S.rods.length >= 2,
      Object.keys(S.album).length >= 6,
    ],
    actions: [
      { id: "coins", label: "Pièces", default: 10000, min: 0, max: 1000000 },
      { id: "xp", label: "Expérience", default: 1000, min: 0, max: 1000000 },
      { id: "unlock", label: "Débloquer toutes les cannes et lacs" },
      { id: "pluie", label: "Changer la météo pendant une minute" },
      { id: "rapide", label: "Basculer les touches rapides" },
      { id: "auto", label: "Basculer la pêche automatique" },
    ],
  },
  () => S.xp,
  {
    coins: (v) => {
      S.coins = v;
      save();
      hud();
    },
    xp: (v) => {
      S.xp = v;
      save();
      hud();
    },
    unlock: (v) => {
      S.rods = RODS.map((_, i) => i);
      S.lakes = LAKES.map((_, i) => i);
      save();
      hud();
    },
    pluie: () => {
      rain = rain ? 0 : 1;
      weatherT = 60;
    },
    rapide: () => {
      fast = !fast;
    },
    auto: () => {
      auto = !auto;
    },
  },
);
