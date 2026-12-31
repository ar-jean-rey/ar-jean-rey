const $ = (id) => document.getElementById(id),
  T = THREE,
  rnd = (a, b) => a + Math.random() * (b - a),
  N = 8;
/* cultures : nom, graine, vente, secondes, xp, couleur, niveau, forme */
const CROPS = [
  ["Blé", 2, 5, 15, 2, 0xfacc15, 1, 0],
  ["Carotte", 5, 12, 30, 4, 0xf97316, 1, 1],
  ["Tomate", 10, 26, 50, 7, 0xef4444, 2, 2],
  ["Maïs", 18, 45, 75, 11, 0xfde047, 3, 0],
  ["Fraise", 30, 80, 100, 17, 0xf43f5e, 4, 2],
  ["Aubergine", 45, 120, 140, 24, 0x7e22ce, 5, 2],
  ["Citrouille", 80, 230, 220, 42, 0xfb923c, 6, 3],
  ["Tournesol", 120, 340, 300, 60, 0xfbbf24, 8, 4],
  ["Melon", 200, 600, 420, 100, 0x84cc16, 10, 3],
  ["Rose de cristal", 500, 1800, 600, 260, 0x67e8f9, 13, 4],
];
/* produits : nom, prix */
const EXTRA = {
  Jus: 116,
  Confiture: 345,
  Laine: 85,
  Tissu: 225,
  Pomme: 45,
  Oeuf: 30,
  Lait: 70,
  Farine: 22,
  Pain: 110,
  Miel: 160,
  Fromage: 260,
};
/* bâtiments : nom, prix, niveau, effet, position */
const BUILD = [
  ["Maison", 120, 1, "loyer : 3 pièces par maison et par niveau", [-7, -4]],
  ["Puits", 200, 2, "arrose tout seul", [-7, 0]],
  ["Poulailler", 350, 2, "produit des oeufs", [-7, 4]],
  ["Moulin", 700, 3, "change le blé en farine", [7, -4]],
  ["Étable", 1200, 4, "produit du lait", [7, 0]],
  ["Boulangerie", 2500, 5, "farine + oeuf = pain", [7, 4]],
  ["Rucher", 4000, 7, "produit du miel", [-3.5, -7]],
  ["Fromagerie", 7000, 9, "change le lait en fromage", [0, -7]],
  ["Fontaine", 15000, 11, "cultures 20 % plus rapides par niveau", [3.5, -7]],
  ["Verger", 280, 2, "produit des pommes", [-4, 7]],
  ["Entrepôt", 900, 3, "augmente les ventes de 10 % par niveau", [0, 7]],
  ["Allées fleuries", 160, 1, "décore les chemins du village", [4, 7]],
  ["Bergerie", 520, 3, "les moutons produisent de la laine", [-7, 7]],
  ["Atelier de tissage", 1350, 4, "2 laines donnent 1 tissu", [7, 7]],
  ["Pressoir", 850, 3, "2 pommes donnent 1 jus", [-7,-7]],
  ["Confiturerie", 2400, 7, "1 jus et 1 miel donnent 1 confiture", [7,-7]],
];
const today = new Date().toDateString();
const nouveauVillage = () => ({
  coins: 60,
  xp: 0,
  size: 3,
  plots: {},
  inv: {},
  b: {},
  seed: 0,
  day: "",
  d: {},
  done: [],
  orders: [],
  prod: {},
  total: 0,
});
let S=nouveauVillage();
try {
  Object.assign(S, JSON.parse(stockageJeux.getItem("ferme1")));
} catch (problem) {
  MathV7.storageError(problem, "read");
}
if (S.day !== today) {
  S.day = today;
  S.d = {};
  S.done = [];
}
const pluie = new Date().getDay()%3===1;
const vent=!pluie&&new Date().getDay()%3===2;
if(pluie) for(const plante of Object.values(S.plots)) plante.w=true;
const save = () => {
  try {
    stockageJeux.setItem("ferme1", JSON.stringify(S));
  } catch (problem) {
    MathV7.storageError(problem, "write");
  }
};
const level = () => 1 + Math.floor(Math.sqrt(S.xp / 40));
const price = (n) => EXTRA[n] || CROPS.find((c) => c[0] == n)[2];
let ac = null;
function tone(f, d, to = f, type = "sine", vol = 0.07) {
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
/* scène */
const scene = new T.Scene();
scene.background = new T.Color(0x8fd3ff);
scene.fog = new T.Fog(0x8fd3ff, 45, 90);
const cam = new T.PerspectiveCamera(45, 1, 0.1, 200),
  ren = (() => {
    try {return new T.WebGLRenderer({antialias:true});}
    catch {
      const domElement=document.createElement("canvas"),ctx=domElement.getContext("2d");
      let x=0,y=0,pas=1,dernier=-Infinity;
      const symboles=["🌾","🥕","🍅","🌽","🍓","🍆","🎃","🌻","🍉","🌹"];
      return {
        domElement,shadowMap:{},setPixelRatio(){},
        setSize(w,h){domElement.width=w;domElement.height=h;dernier=-Infinity;},
        case(xp,yp){return [Math.floor((xp-x)/pas),Math.floor((yp-y)/pas)]},
        render(){
          if(time-dernier<0.1) return;
          dernier=time;
          const w=domElement.width,h=domElement.height;
          const haut=$("top").getBoundingClientRect().bottom+8;
          const bas=$("bar").getBoundingClientRect().top-8;
          pas=Math.max(1,Math.min((w-16)/8,(bas-haut)/8));
          x=w/2-4*pas;y=haut+(bas-haut)/2-4*pas;
          ctx.fillStyle="#285e46";ctx.fillRect(0,0,w,h);
          ctx.textAlign="center";ctx.textBaseline="middle";
          for(const t of tiles){
            const a=x+t.c*pas,b=y+t.r*pas,p=S.plots[t.id],ouvert=open_(t.c,t.r);
            ctx.fillStyle=ouvert?p?.w?"#76472c":"#a56438":(t.c+t.r)%2?"#438158":"#3f7954";
            ctx.fillRect(a+1,b+1,pas-2,pas-2);
            ctx.font=pas*.5+"px system-ui";
            ctx.fillStyle="#f6da99";
            ctx.fillText(p?symboles[p.c]:ouvert?"+":S.b[t.r]&&t.c===0?"🏠":"",a+pas/2,b+pas*.46);
            if(p){
              ctx.fillStyle=prog(p)>=1?"#bbff7a":"#9ce4ff";
              ctx.fillRect(a+3,b+pas-6,Math.max(1,(pas-6)*prog(p)),3);
            }
          }
        }
      };
    }
  })();
ren.setPixelRatio(Math.min(devicePixelRatio, confortJeu.reg.pixels));
ren.shadowMap.enabled = true;
document.body.prepend(ren.domElement);
(onresize = () => {
  ren.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  const d = Math.max(17, 19 / cam.aspect);
  cam.position.set(0, d * 0.82, d * 0.78);
  cam.lookAt(0, 0, 0);
  cam.updateProjectionMatrix();
})();
const hemi = new T.HemisphereLight(0xffffff, 0x557755, 0.8);
scene.add(hemi);
const sun = new T.DirectionalLight(0xfff2d5, 0.7);
sun.position.set(8, 16, 6);
scene.add(sun);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.001;
Object.assign(sun.shadow.camera, {
  left: -13,
  right: 13,
  top: 13,
  bottom: -13,
});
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
/* paysage */
P(scene, "b", terrainJeu?.sol ?? 0x6abf4b, 0, -1, 0, 90, 2, 90);
P(scene, "b", 0xd9b77e, 0, 0, 0, 11, 0.05, 11);
P(scene, "b", 0x38bdf8, 0, 0.02, 9.2, 40, 0.04, 2);
P(scene, "b", 0x92400e, 0, 0.1, 9.2, 2, 0.12, 2.8);
const feuillage = new T.MeshToonMaterial();
function automne() {
  feuillage.color.set(
    [0xc99338, 0xce652c, 0xa03e26, 0x823831][
      Math.min(3, Math.floor((S.total || 0) / 20))
    ],
  );
}
automne();
function tree(x, z, h) {
  P(scene, "y", 0x7c4a1e, x, h * 0.6, z, 0.2 * h, 1.2 * h, 0.2 * h);
  const c =
    terrainJeu?.arbre ??
    [0x2f9e44, 0x40c057, 0xf783ac][(Math.random() * 3) | 0];
  const sommet = P(scene, "s", c, x, 1.7 * h, z, 0.9 * h);
  const branche = P(scene, "s", c, x + 0.4 * h, 1.3 * h, z + 0.2, 0.6 * h);
  if (saisonJeu === "nicolas") sommet.material = branche.material = feuillage;
}
for (let i = 0; i < 70; i++) {
  const a = rnd(0, 6.28),
    r = terrainJeu
      ? 18 + Math.sin(a * (3 + ordreUnivers.indexOf(saisonJeu))) * 6
      : rnd(11, 26),
    x = Math.cos(a) * r,
    z = Math.sin(a) * r;
  if (Math.abs(z - 9.2) > 1.8) tree(x, z, rnd(0.7, 1.4));
}
for (let i = 0; i < 160; i++) {
  const x = rnd(-14, 14),
    z = rnd(-14, 14);
  if (Math.max(Math.abs(x), Math.abs(z)) > 5.8 && Math.abs(z - 9.2) > 1.3)
    P(
      scene,
      "s",
      [0xffffff, 0xfde047, 0xf472b6, 0xa78bfa][i % 4],
      x,
      0.08,
      z,
      0.09,
    );
}
for (let i = -5.5; i <= 5.5; i += 1.1) {
  [
    [i, -5.6],
    [-5.6, i],
    [5.6, i],
  ].forEach(([x, z]) => P(scene, "b", 0xf8fafc, x, 0.35, z, 0.15, 0.7, 0.15));
  P(scene, "b", 0xf8fafc, i, 0.5, -5.6, 1.1, 0.1, 0.08);
}
const clouds = [0, 1, 2, 3].map((i) => {
  const g = group(scene, rnd(-20, 20), 9, rnd(-18, -10));
  [0, 1, 2].forEach((j) => {
    P(
      g,
      "s",
      0xffffff,
      j * 1.1,
      j == 1 ? 0.4 : 0,
      0,
      1.2,
      0.7,
      0.9,
    ).castShadow = false;
  });
  return g;
});
const flies = [0, 1, 2, 3, 4, 5].map((i) => {
  const g = group(scene, 0, 0, 0);
  [-1, 1].forEach((k) =>
    P(
      g,
      "b",
      [0xf472b6, 0xfbbf24, 0x60a5fa][i % 3],
      k * 0.12,
      0,
      0,
      0.22,
      0.03,
      0.18,
    ),
  );
  return g;
});
function person(c) {
  const g = group(scene, rnd(-7, 7), 0, rnd(6, 8));
  P(g, "y", c, 0, 0.5, 0, 0.22, 0.6, 0.22);
  P(g, "s", 0xffd3b0, 0, 1, 0, 0.22);
  P(g, "c", 0xd9a441, 0, 1.25, 0, 0.38, 0.22, 0.38);
  g.tx = g.position.x;
  g.tz = g.position.z;
  return g;
}
function animal(kind, x, z) {
  const g = group(scene, x, 0, z),
    cow = kind == "cow";
  P(
    g,
    "b",
    cow ? 0xf8fafc : 0xfff7e6,
    0,
    cow ? 0.55 : 0.25,
    0,
    cow ? 0.9 : 0.3,
    cow ? 0.5 : 0.3,
    cow ? 0.5 : 0.3,
  );
  P(
    g,
    "b",
    cow ? 0xf8fafc : 0xfff7e6,
    cow ? 0.6 : 0.2,
    cow ? 0.85 : 0.48,
    0,
    cow ? 0.35 : 0.2,
    cow ? 0.35 : 0.2,
    cow ? 0.35 : 0.2,
  );
  if(kind==="sheep"){
    P(g,"s",0xfff8ef,0,.4,0,.5,.4,.36);
    P(g,"s",0x584140,.38,.55,0,.21);
    for(const z of [-.15,.15]){
      P(g,"s",0xffe6c1,.42,.71,z,.085);
      for(const x of [-.24,.24])P(g,"b",0x493739,x,.16,z,.1,.32,.1)
    }
  }else if (cow) {
    P(g, "b", 0x1f2937, -0.1, 0.7, 0.02, 0.35, 0.22, 0.52);
    [-0.3, 0.3].forEach((a) =>
      [-0.15, 0.15].forEach((b) =>
        P(g, "y", 0x1f2937, a, 0.15, b, 0.07, 0.3, 0.07),
      ),
    );
  } else
    P(g, "c", 0xf97316, 0.36, 0.48, 0, 0.06, 0.14, 0.06).rotation.z = -1.57;
  g.hx = x;
  g.hz = z;
  g.tx = x;
  g.tz = z;
  return g;
}
/* bâtiments */
let village = [],
  folk = [],
  beasts = [],
  mill = null;
function house(g, wall, roof, h = 1.3) {
  P(g, "b", wall, 0, h / 2, 0, 1.7, h, 1.5);
  P(g, "c", roof, 0, h + 0.5, 0, 1.5, 1, 1.35).rotation.y = 0.785;
  P(g, "b", 0x5b3a1a, 0, 0.4, 0.76, 0.4, 0.8, 0.05);
  [-0.55, 0.55].forEach((x) =>
    P(g, "b", 0xfff3b0, x, 0.75, 0.76, 0.3, 0.3, 0.05),
  );
}
function rebuild() {
  village.concat(folk, beasts).forEach((g) => scene.remove(g));
  village = [];
  folk = [];
  beasts = [];
  mill = null;
  BUILD.forEach(([n, , , , [x, z]], i) => {
    const l = S.b[i];
    const g = group(scene, x, 0, z);
    village.push(g);
    if (!l) {
      P(g, "b", 0xb08968, 0, 0.04, 0, 1.8, 0.08, 1.8);
      P(g, "y", 0x7c4a1e, 0, 0.5, 0, 0.06, 1, 0.06);
      P(g, "b", 0xfef3c7, 0, 1, 0, 0.7, 0.4, 0.06);
      return;
    }
    if (i == 0) {
      house(g, 0xfef3c7, 0xdc2626);
      if (l > 1) P(g, "b", 0x78350f, 0.45, 2.2, 0, 0.25, 0.7, 0.25);
    }
    if (i == 1) {
      P(g, "y", 0x9ca3af, 0, 0.35, 0, 0.7, 0.7, 0.7);
      P(g, "y", 0x38bdf8, 0, 0.72, 0, 0.55, 0.04, 0.55);
      [-0.6, 0.6].forEach((a) => P(g, "b", 0x7c4a1e, a, 1.1, 0, 0.1, 1.6, 0.1));
      P(g, "c", 0x991b1b, 0, 2.1, 0, 1, 0.5, 1);
    }
    if (i == 2) {
      house(g, 0xd97706, 0x7c2d12, 0.8);
      [0, 1, 2].forEach((j) =>
        beasts.push(animal("hen", x + 1.5, z - 0.8 + j * 0.8)),
      );
    }
    if (i == 3) {
      P(g, "c", 0xf5f5f4, 0, 1.4, 0, 1, 2.8, 1);
      mill = group(g, 0, 2.3, 0.85);
      for (let j = 0; j < 4; j++) {
        const a = group(mill, 0, 0, 0);
        a.rotation.z = j * 1.571;
        P(a, "b", 0x92400e, 0, 0.8, 0, 0.1, 1.6, 0.05);
        P(a, "b", 0xfef9c3, 0.2, 0.95, 0, 0.3, 1.1, 0.03);
      }
    }
    if (i == 4) {
      house(g, 0xb91c1c, 0x374151, 1.4);
      [0, 1].forEach((j) =>
        beasts.push(animal("cow", x - 1.7, z - 0.6 + j * 1.2)),
      );
    }
    if (i == 5) {
      house(g, 0xfbcfe8, 0x9d174d);
      P(g, "s", 0xd97706, 0, 2.6, 0, 0.45, 0.3, 0.3);
    }
    if (i == 6)
      [-0.5, 0.5].forEach((a) => {
        [0.3, 0.65, 1].forEach((y, j) =>
          P(g, "b", j % 2 ? 0xfbbf24 : 0xf59e0b, a, y, 0, 0.7, 0.3, 0.7),
        );
        P(g, "c", 0x7c2d12, a, 1.4, 0, 0.55, 0.4, 0.55);
      });
    if (i == 7) {
      house(g, 0xfde68a, 0x0f766e);
      P(g, "y", 0xfacc15, 1, 0.25, 0.6, 0.35, 0.4, 0.35);
    }
    if (i == 8) {
      P(g, "y", 0xd6d3d1, 0, 0.25, 0, 1.3, 0.5, 1.3);
      P(g, "y", 0x38bdf8, 0, 0.52, 0, 1.1, 0.05, 1.1);
      P(g, "y", 0xd6d3d1, 0, 0.9, 0, 0.2, 1, 0.2);
      P(g, "s", 0x7dd3fc, 0, 1.6, 0, 0.35);
    }
    if(i===9) for(let j=0;j<l;j++){
      const u=(j-1)*1.3;
      P(g,"y",0x87411d,u,.65,0,.16,1.3,.16);
      P(g,"s",0x50983b,u,1.6,0,.83);
      for(let f=-1;f<=1;f++)P(g,"s",0xe23a45,u+f*.42,1.5+f*.17,.65,.16);
    }
    if(i===12){
      house(g,0xffe0b3,0x765643);
      for(let j=0;j<l;j++)beasts.push(animal("sheep",x+1.6,z-1+j))
    }
    if(i===14||i===15){
      house(g,i===14?0xffcf83:0xffe6dc,i===14?0x487246:0xb02f54);
      for(let j=-1;j<2;j++){
        P(g,"y",i===14?0xf9b144:0xde4263,j*.52,.8,1.12,.19,.45,.19);
        P(g,"y",0xffedc4,j*.52,1.06,1.12,.2,.08,.2)
      }
    }
    if(i===13){house(g,0xffead5,0xa65847);for(let a=-1;a<=1;a++)P(g,"b",0x258894,a*.55,1,1.1,.35,1,.1)}
    if(i===10)house(g,0xb77343,0x405e75,1.6);
    if(i===11)for(let k=0;k<32;k++){
      const X=k%16*.72-9.4,Z=k<16?-12.45:-1.55;
      P(g,"b",0xe9c38b,X,.04,Z,.68,.06,.65);
      P(g,"s",[0xfdcc52,0xfb7185,0xa78bfa][(k+l)%3],X,.19,Z+.42,.12);
    }
    for (let j = 1; j < l; j++)
      P(g, "s", 0xfacc15, -0.8 + j * 0.35, 0.2, 1.05, 0.13);
  });
  const n = Math.min(8, 1 + (S.b[0] || 0) * 2);
  for (let i = 0; i < n; i++)
    folk.push(person([0x2563eb, 0xdc2626, 0x7c3aed, 0x0891b2][i % 4]));
}
/* champs */
const field = group(scene, 0, 0, 0);
let tiles = [];
const open_ = (c, r) => {
  const o = ((N - S.size) / 2) | 0;
  return c >= o && r >= o && c < o + S.size && r < o + S.size;
};
const wp = (i) => (i - (N - 1) / 2) * 1.2;
function drawField() {
  tiles.forEach((t) => field.remove(t.g));
  tiles = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) {
      const g = group(field, wp(c), 0, wp(r)),
        op = open_(c, r);
      P(g, "b", op ? 0x8b5a2b : 0x7cb65a, 0, 0.1, 0, 1.08, 0.16, 1.08);
      const t = { g, c, r, id: c + "," + r, plant: null, stage: -1 };
      if (op)
        for (let i = -1; i < 2; i++)
          P(g, "b", 0x6f4420, i * 0.32, 0.2, 0, 0.14, 0.05, 0.95);
      tiles.push(t);
    }
}
function plantModel(t, ci, st) {
  if (t.plant) t.g.remove(t.plant);
  const g = (t.plant = group(t.g, 0, 0.18, 0)),
    [, , , , , col, , form] = CROPS[ci],
    k = [0.3, 0.6, 1][st];
  [
    [-0.27, -0.27],
    [0.27, -0.22],
    [-0.2, 0.28],
    [0.25, 0.25],
  ].forEach(([x, z]) => {
    const q = group(g, x, 0, z);
    q.scale.setScalar(k);
    if (form == 0) {
      P(q, "y", 0x65a30d, 0, 0.3, 0, 0.035, 0.6, 0.035);
      if (st == 2) P(q, "s", col, 0, 0.68, 0, 0.09, 0.2, 0.09);
    }
    if (form == 1) {
      [-0.08, 0, 0.08].forEach(
        (a) =>
          (P(q, "c", 0x22c55e, a, 0.25, 0, 0.05, 0.4, 0.05).rotation.z =
            -a * 3),
      );
      if (st == 2)
        P(q, "c", col, 0, 0.08, 0, 0.14, 0.24, 0.14).rotation.x = Math.PI;
    }
    if (form == 2) {
      P(q, "s", 0x2f9e44, 0, 0.22, 0, 0.2, 0.25, 0.2);
      if (st == 2)
        [0, 1, 2].forEach((j) =>
          P(
            q,
            "s",
            col,
            Math.cos(j * 2.1) * 0.17,
            0.2 + j * 0.08,
            Math.sin(j * 2.1) * 0.17,
            0.085,
          ),
        );
    }
    if (form == 3) {
      P(q, "s", 0x2f9e44, 0, 0.08, 0, 0.28, 0.07, 0.28);
      if (st == 2) {
        P(q, "s", col, 0, 0.2, 0, 0.23, 0.18, 0.23);
        P(q, "y", 0x166534, 0, 0.4, 0, 0.03, 0.1, 0.03);
      }
    }
    if (form == 4) {
      P(q, "y", 0x2f9e44, 0, 0.35, 0, 0.04, 0.7, 0.04);
      if (st == 2) {
        for (let j = 0; j < 7; j++)
          P(
            q,
            "s",
            col,
            Math.cos(j * 0.9) * 0.14,
            0.75 + Math.sin(j * 0.9) * 0.14,
            0,
            0.09,
          );
        P(q, "s", 0x5b3a1a, 0, 0.75, 0.04, 0.09);
      }
    }
  });
}
const grow = (ci) =>
  CROPS[ci][3] * 1000 * (1 - Math.min(0.6, (S.b[8] || 0) * 0.2));
const prog = (p) =>
  Math.min(1, (Date.now() - p.t) / (grow(p.c) * (p.w ? 0.6 : 1)));
/* effets */
let parts = [],
  note = 0,
  time = 0,
  mode = "";
function say(t, d = 2) {
  $("msg").textContent = t;
  note = d;
}
function burst(x, z, col, n) {
  if(ren.case) return;
  for (let i = 0; i < n; i++) {
    const m = P(scene, "s", col, x, 0.6, z, rnd(0.05, 0.12));
    parts.push({
      m,
      vx: rnd(-2, 2),
      vy: rnd(2, 5),
      vz: rnd(-2, 2),
      life: rnd(0.4, 0.8),
    });
  }
}
function pop(x, z, t) {
  if(ren.case) return say(t);
  const v = new T.Vector3(x, 0.8, z).project(cam),
    d = document.createElement("div");
  d.className = "pop";
  d.textContent = t;
  d.style.left = ((v.x + 1) / 2) * innerWidth + "px";
  d.style.top = ((1 - v.y) / 2) * innerHeight + "px";
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 1000);
}
function party() {
  for (let i = 0; i < 70; i++) {
    const d = document.createElement("i");
    d.className = "conf";
    d.style.left = rnd(0, 100) + "%";
    d.style.background = ["#f472b6", "#fde047", "#4ade80", "#60a5fa"][i % 4];
    d.style.animationDelay = rnd(0, 0.7) + "s";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3600);
  }
  [523, 659, 784, 1046].forEach((f, i) =>
    setTimeout(() => tone(f, 0.3, f, "triangle"), i * 110),
  );
}
/* progression, missions, commandes */
const MIS = [
  ["Récolter 20 cultures", "h", 20, 150],
  ["Planter 25 graines", "p", 25, 120],
  ["Arroser 10 parcelles", "w", 10, 100],
  ["Vendre pour 500 pièces", "v", 500, 200],
  ["Livrer 2 commandes", "o", 2, 250],
];
const seedDay = [...today].reduce((a, c) => a + c.charCodeAt(0), 0),
  daily = [0, 1, 2].map((i) => MIS[(seedDay + i) % 5]);
function gainXp(n) {
  const a = level();
  S.xp += n;
  if (level() > a) {
    party();
    say("Niveau " + level() + " !", 3);
    S.coins += level() * 25;
    S.seedDirty = 1;
  }
}
function bump(k, n = 1) {
  S.d[k] = (S.d[k] || 0) + n;
  daily.forEach(([t, key, goal, pay], i) => {
    if (!S.done.includes(i) && (S.d[key] || 0) >= goal) {
      S.done.push(i);
      S.coins += pay * level();
      party();
      say("Mission réussie : +" + pay * level() + " pièces", 3);
    }
  });
}
function newOrders() {
  const L = level(),
    pool = CROPS.filter((c) => c[6] <= L).map((c) => c[0]);
  if(S.b[9]&&S.b[14])pool.push("Jus");
  if(S.b[9]&&S.b[14]&&S.b[6]&&S.b[15])pool.push("Confiture");
  if(S.b[12])pool.push("Laine");
  if(S.b[12]&&S.b[13])pool.push("Tissu");
  if (S.b[9]) pool.push("Pomme");
  if (S.b[2]) pool.push("Oeuf");
  if (S.b[4]) pool.push("Lait");
  if (S.b[5]) pool.push("Pain");
  while (S.orders.length < 3) {
    const item = pool[(Math.random() * pool.length) | 0],
      n = 3 + ((Math.random() * 8) | 0);
    S.orders.push({
      item,
      n,
      pay: Math.round(price(item) * n * 1.6),
      who: ["Mamie Rose", "Le boulanger", "Léo", "Le maire", "Nina"][
        (Math.random() * 5) | 0
      ],
    });
  }
}
const add = (n, q = 1) => (S.inv[n] = (S.inv[n] || 0) + q);
/* actions sur le champ */
function touch(t) {
  if (!open_(t.c, t.r)) return;
  const p = S.plots[t.id],
    x = wp(t.c),
    z = wp(t.r);
  if (!p) {
    if (mode && mode != "plant") return;
    const c = CROPS[S.seed];
    if (S.coins < c[1]) return say("Pas assez de pièces", 1);
    mode = "plant";
    S.coins -= c[1];
    S.plots[t.id] = { c: S.seed, t: Date.now(), w: pluie || !!S.b[1] };
    bump("p");
    burst(x, z, 0x8b5a2b, 5);
    tone(220, 0.1, 120);
  } else if (prog(p) >= 1) {
    if (mode && mode != "cut") return;
    mode = "cut";
    const c = CROPS[p.c],
      n = Math.random() < 0.08 ? 3 : 1;
    add(c[0], n);
    delete S.plots[t.id];
    S.total += n;
    automne();
    burst(x, z, c[5], 10);
    pop(x, z, "+" + n + " " + c[0]);
    bump("h", n);
    gainXp(c[4]);
    tone(500, 0.15, 1000);
  } else {
    if (mode && mode != "water") return;
    if (p.w) return;
    mode = "water";
    p.w = true;
    bump("w");
    burst(x, z, 0x7dd3fc, 12);
    tone(900, 0.2, 300);
  }
  save();
  hud();
}
/* production des bâtiments */
function produce() {
  const now = Date.now(),
    every = (k, sec, fn) => {
      if (!S.prod[k]) S.prod[k] = now;
      let n = Math.min(30, Math.floor((now - S.prod[k]) / (sec * 1000)));
      if (n > 0) {
        S.prod[k] = now;
        while (n--) fn();
      }
    },
    L = (i) => S.b[i] || 0;
  if(L(14))every("jus",34/L(14),()=>{if(S.inv.Pomme>=2){S.inv.Pomme-=2;add("Jus")}});
  if(L(15))every("confiture",39/L(15),()=>{if(S.inv.Jus&&S.inv.Miel){S.inv.Jus--;S.inv.Miel--;add("Confiture")}});
  if(L(12))every("laine",55/L(12),()=>add("Laine"));
  if(L(13))every("tissu",45/L(13),()=>{if(S.inv.Laine>=2){S.inv.Laine-=2;add("Tissu")}});
  if (L(0)) every("h", 20, () => (S.coins += 3 * L(0)));
  if(L(9)) every("pommes",55/L(9),()=>add("Pomme"));
  if (L(2)) every("e", 45 / L(2), () => add("Oeuf"));
  if (L(4)) every("m", 70 / L(4), () => add("Lait"));
  if (L(6)) every("r", 120 / L(6), () => add("Miel"));
  if (L(3))
    every("f", (vent?13:20) / L(3), () => {
      if (S.inv["Blé"] >= 2) {
        S.inv["Blé"] -= 2;
        add("Farine");
      }
    });
  if (L(5))
    every("b", 40 / L(5), () => {
      if (S.inv.Farine && S.inv.Oeuf) {
        S.inv.Farine--;
        S.inv.Oeuf--;
        add("Pain");
      }
    });
  if (L(7))
    every("c", 60 / L(7), () => {
      if (S.inv.Lait >= 2) {
        S.inv.Lait -= 2;
        add("Fromage");
      }
    });
}
/* interface */
const set = (id, h) => {
  const e = $(id);
  if (e.last !== h) {
    e.last = h;
    e.innerHTML = h;
  }
};
const stock = () => Object.entries(S.inv).filter((e) => e[1] > 0);
const demande128=()=>CROPS[Math.floor(Date.now()/86400000)%Math.min(4,CROPS.length)][0];
const vente=(n,q)=>Math.floor(price(n)*q*(n===demande128()?1.25:1)*(1+(S.b[10]||0)/10));
const value = () => stock().reduce((a,[n,q])=>a+vente(n,q),0);
function hud() {
  const l = level(),
    lo = 40 * (l - 1) ** 2,
    hi = 40 * l * l;
  set(
    "top",
    `<span class="chip" data-secret="1">${
      S.coins
    } pièces</span><span class="chip">Niveau ${l}<span class="xp"><b style="width:${
      (((S.xp - lo) / (hi - lo)) * 100) | 0
    }%"></b></span></span><span class="chip">${pluie?"Pluie · Arrosage automatique":vent?"Vent · Moulin rapide":"Soleil"}</span><span class="chip">${folk.length} habitant${folk.length===1?"":"s"}</span>`,
  );
  set(
    "seeds",
    CROPS.map((c, i) =>
      c[6] > l
        ? `<button class="no">Niv. ${c[6]}<br>???</button>`
        : `<button data-a="seed:${i}" class="${
            S.seed == i ? "on" : ""
          }"><span class="sw" style="background:#${c[5]
            .toString(16)
            .padStart(6, "0")}"></span>${c[0]}<br>${c[1]} p.</button>`,
    ).join(""),
  );
  const size = [0, 0, 0, 0, 200, 0, 1500, 0, 8000][
    S.size + (S.size < 7 ? 1 : 0)
  ];
  set(
    "acts",
    `<button data-a="market">Marché (${value()})</button><button data-a="village">Village</button><button data-a="orders">Commandes</button><button data-a="mis">Missions ${
      S.done.length
    }/3</button>${
      S.size < N ? `<button data-a="land">Agrandir ${landCost()}</button>` : ""
    }`,
  );
}
const landCost = () => [150, 400, 1200, 3500, 10000][S.size - 3];
function panel(title, body, key) {
  mode = "";
  $("menu").innerHTML =
    `<h2>${title}</h2>${body}<p><button class="on" data-a="close">Fermer</button></p>`;
  $("menu").style.display = "block";
  $("menu").key = key;
}
const row = (l, b) => `<div class="r"><span>${l}</span><span>${b}</span></div>`;
const views = {
  market: () =>
    panel(
      "Marché",
      "<p>Bonus du jour · "+demande128()+" +25 %</p>"+
      (stock()
        .map(([n, q]) =>
          row(
            `${n} x${q} (${price(n)} p.)`,
            `<button data-a="sell:${n}">Vendre ${vente(n,q)}</button>`,
          ),
        )
        .join("") || "<p>Ta grange est vide. Récolte d’abord !</p>") +
        (value()
          ? `<button data-a="all">Tout vendre : ${value()} pièces</button>`
          : ""),
      "market",
    ),
  village: () =>
    panel(
      "Village (" + S.coins + " pièces)",
      "<p>Mes villages</p>"+["Prairie","Vallée","Côte"].map((nom,i)=>'<button data-a="slot:'+i+'" '+(i===(S.slot||0)?'disabled class="on"':'')+'>'+nom+'</button>').join(" ")+
      BUILD.map(([n, c, l, d], i) => {
        const v = S.b[i] || 0,
          cost = c * (v + 1) ** 2;
        return row(
          `<b>${n}</b> ${v ? "niv. " + v : ""}<br><small>${d}</small>`,
          level() < l
            ? "Niveau " + l
            : v >= 3
              ? "Max"
              : `<button data-a="build:${i}" class="${
                  S.coins < cost ? "no" : ""
                }">${cost} p.</button>`,
        );
      }).join(""),
      "village",
    ),
  orders: () => {
    newOrders();
    panel(
      "Commandes",
      S.orders
        .map((o, i) =>
          row(
            `<b>${o.who}</b> veut ${o.n} ${o.item}<br><small>en stock : ${
              S.inv[o.item] || 0
            }</small>`,
            `<button data-a="give:${i}" class="${
              (S.inv[o.item] || 0) < o.n ? "no" : ""
            }">Livrer +${
              o.pay
            }</button><button data-a="skip:${i}">Refuser</button>`,
          ),
        )
        .join(""),
      "orders",
    );
  },
  mis: () =>
    panel(
      "Missions du jour",
      daily
        .map(([t, k, g, p], i) =>
          row(
            t + " : " + Math.min(g, S.d[k] || 0) + "/" + g,
            S.done.includes(i) ? "Fait" : "+" + p * level() + " p.",
          ),
        )
        .join(""),
      "mis",
    ),
};
/* admin caché : 5 touches sur les pièces, ou touche I ; code 1234 */
let admin = false,
  taps = [];
function adminMenu() {
  return; /* Ancien panneau admin désactivé */
  panel(
    "Mode admin",
    admin
      ? [
          ["money", "+10000 pièces"],
          ["lvl", "Niveau +3"],
          ["ripe", "Tout faire pousser"],
          ["fill", "Remplir la grange"],
          ["vil", "Village au maximum"],
          ["grow", "Terrain maximum"],
          ["mis", "Finir les missions"],
        ]
          .map(([a, n]) => `<button data-a="${a}">${n}</button>`)
          .join("")
      : '<input id="code" type="password" maxlength="4" inputmode="numeric"> <button data-a="ok">Valider</button>',
    "admin",
  );
}
function act(d) {
  const [a, v] = d.split(":"),
    i = +v;
  if (a == "close") {
    $("menu").style.display = "none";
    return hud();
  }
  if(a==="slot" && [0,1,2].includes(i) && i!==(S.slot||0)){
    const {villages={},slot=0,...actuel}=S;
    const suivant=villages[i]||nouveauVillage();
    const autres={...villages,[slot]:actuel};delete autres[i];
    try{
      stockageJeux.setItem("ferme1",JSON.stringify({...suivant,slot:i,villages:autres}));
      location.reload();
    }catch(e){MathV7.storageError(e,"write")}
    return;
  }
  if (a == "seed") {
    S.seed = i;
    return hud();
  }
  if (views[a]) return views[a]();
  if (a == "land") {
    const c = landCost();
    if (S.coins < c) return say("Pas assez de pièces", 1);
    S.coins -= c;
    S.size++;
    drawField();
    party();
  }
  if (a == "sell" || a == "all") {
    stock().forEach(([n, q]) => {
      if (a == "all" || n == v) {
        const g = vente(n,q);
        S.coins += g;
        S.inv[n] = 0;
        bump("v", g);
      }
    });
    tone(900, 0.2, 1500);
    views.market();
  }
  if (a == "build") {
    const l = S.b[i] || 0,
      c = BUILD[i][1] * (l + 1) ** 2;
    if (S.coins < c) return say("Pas assez de pièces", 1);
    S.coins -= c;
    S.b[i] = l + 1;
    rebuild();
    party();
    gainXp(30);
    $("menu").style.display = "none";
    say(BUILD[i][0] + (l ? " amélioré !" : " construit !"));
  }
  if (a == "give") {
    const o = S.orders[i];
    if ((S.inv[o.item] || 0) < o.n) return say("Il t’en manque", 1);
    S.inv[o.item] -= o.n;
    S.coins += o.pay;
    S.orders.splice(i, 1);
    gainXp(o.n * 5);
    bump("o");
    party();
    views.orders();
  }
  if (a == "skip") {
    S.orders.splice(i, 1);
    views.orders();
  }
  if (a == "ok") {
    return; /* Ancien code désactivé. */
    if ($("code").value == "1234") {
      admin = true;
      return adminMenu();
    }
    return say("Code incorrect");
  }
  if (a == "money") S.coins += 10000;
  if (a == "lvl") S.xp = 40 * (level() + 2) ** 2;
  if (a == "ripe") Object.values(S.plots).forEach((p) => (p.t = 0));
  if (a == "fill") CROPS.forEach((c) => add(c[0], 20));
  if (a == "vil") {
    BUILD.forEach((b, i) => (S.b[i] = 3));
    rebuild();
  }
  if (a == "grow") {
    S.size = N;
    drawField();
  }
  if (a == "mis")
    daily.forEach(([t, k, g]) => {
      bump(k, g);
    });
  save();
  hud();
  if ($("menu").key == "admin" && admin) say("Fait !", 1);
}
["menu", "acts", "seeds"].forEach(
  (id) =>
    ($(id).onclick = (e) => {
      const b = e.target.closest("button");
      if (b && b.dataset.a) {
        b.blur();
        act(b.dataset.a);
      }
    }),
);
$("top").onpointerdown = (e) => {
  if (!e.target.dataset.secret) return;
  const n = Date.now();
  taps = [...taps.filter((t) => n - t < 6000), n];
  if (taps.length >= 5) {
    taps = [];
    adminMenu();
  }
};
onkeydown = (e) => {
  if (false) return;
  if (e.key == "Enter" && $("menu").key == "admin" && !admin) act("ok");
};
const ray = new T.Raycaster(),
  plane = new T.Plane(new T.Vector3(0, 1, 0), -0.2),
  hit = new T.Vector3();
let down = false;
function point(e) {
  if(ren.case){
    const [c,r]=ren.case(e.clientX,e.clientY);
    if(c>=0 && c<N && r>=0 && r<N) touch(tiles[r*N+c]);
    return;
  }
  ray.setFromCamera(
    {
      x: (e.clientX / innerWidth) * 2 - 1,
      y: 1 - (e.clientY / innerHeight) * 2,
    },
    cam,
  );
  if (!ray.ray.intersectPlane(plane, hit)) return;
  const c = Math.round(hit.x / 1.2 + (N - 1) / 2),
    r = Math.round(hit.z / 1.2 + (N - 1) / 2);
  if (c >= 0 && r >= 0 && c < N && r < N) touch(tiles[r * N + c]);
}
ren.domElement.onpointerdown = (e) => {
  const A = window.AudioContext || window.webkitAudioContext;
  if (A) {
    ac = ac || new A();
    ac.resume();
  }
  down = true;
  mode = "";
  point(e);
};
ren.domElement.onpointermove = (e) => {
  if (down) point(e);
};
onpointerup = onpointercancel = () => {
  down = false;
  mode = "";
};
drawField();
rebuild();
newOrders();
hud();
say("Touche la terre pour planter. Glisse pour aller plus vite.", 5);
const clock = new T.Clock(),
  sky = new T.Color();
let tick = 0;
(function loop() {
  confortJeu.animer(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  time += dt;
  if ((note -= dt) < 0) $("msg").textContent = "";
  if ((tick -= dt) < 0) {
    tick = 0.5;
    produce();
    save();
    hud();
  }
  if(ren.case){ ren.render(); return; }
  tiles.forEach((t) => {
    const p = S.plots[t.id];
    if (!p) {
      if (t.plant) {
        t.g.remove(t.plant);
        t.plant = null;
        t.stage = -1;
      }
      return;
    }
    const k = prog(p),
      st = k >= 1 ? 2 : k > 0.45 ? 1 : 0,
      key = p.c * 3 + st;
    if (t.stage !== key || !t.plant) {
      t.stage = key;
      plantModel(t, p.c, st);
    }
    t.plant.position.y =
      st == 2 ? 0.18 + Math.abs(Math.sin(time * 3 + t.c + t.r)) * 0.07 : 0.18;
    t.plant.rotation.y = st == 2 ? Math.sin(time * 2 + t.c) * 0.15 : 0;
  });
  const day = (Math.sin(time * 0.04 + 1) + 1) / 2;
  sky.set(day < 0.2 ? 0x1e2a5a : day < 0.45 ? 0xffb27a : 0x8fd3ff);
  scene.background.lerp(sky, dt * 0.5);
  scene.fog.color.copy(scene.background);
  sun.intensity = 0.3 + day * 0.5;
  hemi.intensity = 0.55 + day * 0.3;
  clouds.forEach((c, i) => {
    c.position.x += dt * (0.3 + i * 0.15);
    if (c.position.x > 24) c.position.x = -24;
  });
  flies.forEach((f, i) => {
    f.position.set(
      Math.sin(time * 0.3 + i * 2) * 8,
      1.2 + Math.sin(time * 2 + i) * 0.4,
      Math.cos(time * 0.23 + i * 1.4) * 7,
    );
    f.children.forEach(
      (w, j) => (w.rotation.z = (j ? 1 : -1) * Math.sin(time * 14) * 0.8),
    );
  });
  folk.concat(beasts).forEach((g, i) => {
    const dx = g.tx - g.position.x,
      dz = g.tz - g.position.z,
      d = Math.hypot(dx, dz);
    if (d < 0.1) {
      if (Math.random() < dt * 0.6) {
        const h = i >= folk.length;
        g.tx = h ? g.hx + rnd(-0.5, 0.5) : rnd(-8, 8);
        g.tz = h
          ? g.hz + rnd(-0.5, 0.5)
          : rnd(6, 8) * (Math.random() < 0.5 ? 1 : 1);
      }
      g.position.y = 0;
    } else {
      g.position.x += (dx / d) * dt * 0.9;
      g.position.z += (dz / d) * dt * 0.9;
      g.position.y = Math.abs(Math.sin(time * 9 + i)) * 0.08;
      g.rotation.y =
        i >= folk.length ? Math.atan2(-dz, dx) : Math.atan2(dx, dz);
    }
  });
  if (mill) mill.rotation.z += dt * 1.2;
  parts = parts.filter((o) => {
    o.life -= dt;
    o.vy -= 12 * dt;
    const q = o.m.position;
    q.x += o.vx * dt;
    q.y += o.vy * dt;
    q.z += o.vz * dt;
    if (o.life > 0) return true;
    scene.remove(o.m);
    return false;
  });
  ren.render(scene, cam);
})();

/* math. V7.1 — liaison au portail et progression */
MathV7.option("Calendrier des récoltes", () => {
  const d = fenetreJeu("Récoltes prévues");
  const liste = Object.entries(S.plots).sort((a, b) => prog(b[1]) - prog(a[1]));
  if (!liste.length) d.append("Aucune culture en cours.");
  for (const [id, p] of liste) {
    const ligne = document.createElement("p");
    const fruit = CROPS[p.c][0];
    ligne.textContent =
      "Parcelle " +
      id +
      " — " +
      fruit +
      " — " +
      (prog(p) >= 1
        ? "Prête"
        : new Date(p.t + grow(p.c) * (p.w ? 0.6 : 1)).toLocaleTimeString(
            "fr-BE",
          ));
    const choix = document.createElement("select");
    choix.add(new Option("Sans réservation", ""));
    for (const commande of S.orders.filter((o) => o.item === fruit))
      choix.add(new Option(commande.who + " — " + commande.n, commande.who));
    choix.value = p.reservation || "";
    choix.onchange = () => {
      p.reservation = choix.value;
      save();
    };
    ligne.append(choix);
    d.append(ligne);
  }
});
MathV7.register(
  {
    id: "gere-ton-village",
    ...objectifsJeux["gere-ton-village"],
    mesures: (valeur) => [
      S.total,
      Object.keys(S.plots).length,
      valeur,
      S.coins,
      Object.values(S.inv).reduce((a, b) => a + b, 0),
    ],
    defis: () => [
      Object.keys(S.plots).length >= 3,
      S.total >= 5,
      S.size >= 4,
      S.total >= 60,
    ],
    actions: [
      { id: "coins", label: "Pièces", default: 10000, min: 0, max: 1000000 },
      { id: "xp", label: "Expérience", default: 1000, min: 0, max: 1000000 },
      { id: "ripe", label: "Récoltes mûres" },
      { id: "expand", label: "Débloquer le terrain" },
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
    ripe: (v) => {
      Object.values(S.plots).forEach((p) => (p.t = 0));
      drawField();
      save();
      hud();
    },
    expand: (v) => {
      if (stockageJeux.libre) { BUILD.forEach((_,i)=>S.b[i]=3); rebuild(); }
      S.size = N;
      drawField();
      save();
      hud();
    },
  },
);
MathV7.option("Enregistrer le village", () => {
  save();
  MathV7.notice("Village sauvegardé sur cet appareil");
});
