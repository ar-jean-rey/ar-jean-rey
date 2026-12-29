const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const menuEl = document.getElementById("menu");
const hudEl = document.getElementById("hud");
const massHudEl = document.getElementById("massHud");
const lbEl = document.getElementById("leaderboard");

const WORLD_SIZE = 2400;
const PELLET_COUNT = 260;
const BOT_COUNT = 12;

const DEFAULT_BOT_NAMES = [
  "Atlas",
  "Vega",
  "Orion",
  "Nova",
  "Lyre",
  "Mars",
  "Neptune",
  "Pluton",
  "Triton",
  "Titan",
  "Callisto",
  "Phobos",
  "Io",
  "Europe",
  "Lune",
  "Cérès",
];

function loadSavedNames() {
  try {
    const raw = stockageJeux.getItem("agarCustomBotNames");
    if (!raw) return DEFAULT_BOT_NAMES.slice();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((s) => String(s).trim()).filter(Boolean);
    }
  } catch (problem) {
    MathV7.storageError(problem, "read");
  }
  return DEFAULT_BOT_NAMES.slice();
}

let botNames = loadSavedNames();

const PALETTE = [
  "#8b5cf6",
  "#ec4899",
  "#38bdf8",
  "#22c55e",
  "#f97316",
  "#facc15",
  "#a855f7",
];

let playing = false;
const playerName = stockageJeux.pseudo;
let playerColor = "#8b5cf6";
let playerCells = [];
let bots = [];
let pellets = [];
let mouseScreen = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
let cam = { x: WORLD_SIZE / 2, y: WORLD_SIZE / 2, zoom: 1 };

let adminUnlocked = false;
let adminOpen = false;
let speedBoost = false;

function massToRadius(mass) {
  return Math.sqrt(Math.max(10, mass)) * 3.4;
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

window.addEventListener("mousemove", (e) => {
  mouseScreen.x = e.clientX;
  mouseScreen.y = e.clientY;
});

function spawnPellet() {
  return {
    x: 40 + Math.random() * (WORLD_SIZE - 80),
    y: 40 + Math.random() * (WORLD_SIZE - 80),
    r: 4 + Math.random() * 2.5,
    mass: 2,
    color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
  };
}

function createBot(index) {
  const list = botNames.length ? botNames : DEFAULT_BOT_NAMES;
  const startMass = 18 + Math.random() * 45;
  return {
    name: list[index % list.length],
    color: PALETTE[(index + 1) % PALETTE.length],
    x: 160 + Math.random() * (WORLD_SIZE - 320),
    y: 160 + Math.random() * (WORLD_SIZE - 320),
    vx: 0,
    vy: 0,
    mass: startMass,
    targetTimer: 0,
    angle: Math.random() * Math.PI * 2,
  };
}

function applyBotNamesToActiveBots() {
  const list = botNames.length ? botNames : DEFAULT_BOT_NAMES;
  bots.forEach((b, idx) => {
    b.name = list[idx % list.length];
  });
}

let entrainementDivision = false;
MathV7.option("Atelier de division", () => {
  entrainementDivision = true;
  stockageJeux.isoler();
  startGame();
  playerCells[0].mass = 180;
  bots.forEach((b, i) => {
    b.mass = 15;
    b.x = cam.x + 200 * Math.cos(i);
    b.y = cam.y + 200 * Math.sin(i);
  });
});
function startGame() {
  playerColor = terrainJeu ? SEASONS[saisonJeu].accent : document.getElementById("colorInput").value || "#8b5cf6";

  playerCells = [
    {
      x: WORLD_SIZE / 2 + (Math.random() - 0.5) * 300,
      y: WORLD_SIZE / 2 + (Math.random() - 0.5) * 300,
      vx: 0,
      vy: 0,
      mass: 24,
      mergeTimer: 0,
    },
  ];

  pellets = Array.from({ length: PELLET_COUNT }, spawnPellet);
  bots = Array.from({ length: BOT_COUNT }, (_, i) => createBot(i));

  cam.x = playerCells[0].x;
  cam.y = playerCells[0].y;
  cam.zoom = 1;

  playing = true;
  menuEl.style.display = "none";
  hudEl.style.display = "flex";
  lbEl.style.display = "block";
}

function backToMenu() {
  playing = false;
  hudEl.style.display = "none";
  lbEl.style.display = "none";
  menuEl.style.display = "flex";
}

function ejectMass() {
  if (!playing) return;
  for (const cell of playerCells) {
    if (cell.mass < 30) continue;
    const mx = cam.x + (mouseScreen.x - canvas.width / 2) / cam.zoom,
      my = cam.y + (mouseScreen.y - canvas.height / 2) / cam.zoom,
      dx = mx - cell.x,
      dy = my - cell.y,
      l = Math.hypot(dx, dy) || 1;
    cell.mass -= 6;
    const d = massToRadius(cell.mass) + 25;
    pellets.push({
      x: Math.max(5, Math.min(WORLD_SIZE - 5, cell.x + (dx / l) * d)),
      y: Math.max(5, Math.min(WORLD_SIZE - 5, cell.y + (dy / l) * d)),
      r: 6,
      mass: 6,
      color: playerColor,
    });
  }
}
function splitPlayer() {
  if (!playing || adminOpen || !playerCells.length) return;
  const additions = [];
  for (const cell of playerCells) {
    if (cell.mass >= 36 && playerCells.length + additions.length < 8) {
      const halfMass = cell.mass / 2;
      cell.mass = halfMass;
      cell.mergeTimer = 10;

      const worldMouseX = cam.x + (mouseScreen.x - canvas.width / 2) / cam.zoom;
      const worldMouseY =
        cam.y + (mouseScreen.y - canvas.height / 2) / cam.zoom;
      const dx = worldMouseX - cell.x;
      const dy = worldMouseY - cell.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const ny = dy / len;
      const r = massToRadius(halfMass);

      additions.push({
        x: cell.x + nx * (r + 6),
        y: cell.y + ny * (r + 6),
        vx: nx * 9.5,
        vy: ny * 9.5,
        mass: halfMass,
        mergeTimer: 10,
      });
    }
  }
  playerCells.push(...additions);
}

function openAdminModal() {
  return; /* Ancien panneau admin désactivé */
  adminOpen = true;
  renderAdminModal();
}

function closeAdminModal() {
  adminOpen = false;
  const modal = document.getElementById("adminModal");
  modal.style.display = "none";
  modal.innerHTML = "";
}

function renderAdminModal() {
  const modal = document.getElementById("adminModal");
  if (!adminOpen) {
    modal.style.display = "none";
    return;
  }
  modal.style.display = "flex";
  if (!adminUnlocked) {
    modal.innerHTML = `
            <div class="modal-card">
              <h3>Accès</h3>
              <input id="adminCodeInput" type="password" placeholder="Code" autocomplete="off" />
              <div>
                <button class="on" onclick="submitAdminCode()">OK</button>
                <button onclick="closeAdminModal()">Fermer</button>
              </div>
            </div>
          `;
    setTimeout(() => {
      const inp = document.getElementById("adminCodeInput");
      if (inp) inp.focus();
    }, 10);
  } else {
    const escaped = botNames.join(", ").replace(/"/g, "&quot;");
    modal.innerHTML = `
            <div class="modal-card">
              <h3>Options</h3>
              <div>
                <button onclick="adminAddMass(120)">+120</button>
                <button onclick="adminMerge()">Fusion</button>
                <button class="${
                  speedBoost ? "on" : ""
                }" onclick="adminToggleBoost()">Boost : ${
                  speedBoost ? "ON" : "OFF"
                }</button>
                <button onclick="adminLock()">Reset</button>
              </div>
              <div style="margin-top:12px">
                <input id="customNamesInput" type="text" value="${escaped}" placeholder="Pseudo 1, Pseudo 2..." />
                <div>
                  <button class="on" onclick="adminSaveNames()">Sauver pseudos</button>
                  <button onclick="closeAdminModal()">Fermer</button>
                </div>
              </div>
            </div>
          `;
  }
}

function adminSaveNames() {
  const inp = document.getElementById("customNamesInput");
  if (!inp) return;
  const list = inp.value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (list.length > 0) {
    botNames = list;
    stockageJeux.setItem("agarCustomBotNames", JSON.stringify(botNames));
    applyBotNamesToActiveBots();
  }
}

function submitAdminCode() {
  return; /* Le portail vérifie désormais les droits. */
  const inp = document.getElementById("adminCodeInput");
  const code = (inp ? inp.value : "").trim();
  if (code === "1234") {
    adminUnlocked = true;
    renderAdminModal();
  } else {
    closeAdminModal();
  }
}

function adminLock() {
  adminUnlocked = false;
  speedBoost = false;
  renderAdminModal();
}

function adminAddMass(amt) {
  if (!playerCells.length) return;
  playerCells[0].mass += amt;
}

function adminMerge() {
  if (playerCells.length <= 1) return;
  const totalMass = playerCells.reduce((acc, c) => acc + c.mass, 0);
  const avgX =
    playerCells.reduce((acc, c) => acc + c.x, 0) / playerCells.length;
  const avgY =
    playerCells.reduce((acc, c) => acc + c.y, 0) / playerCells.length;
  playerCells = [
    { x: avgX, y: avgY, vx: 0, vy: 0, mass: totalMass, mergeTimer: 0 },
  ];
}

function adminToggleBoost() {
  speedBoost = !speedBoost;
  renderAdminModal();
}

document.addEventListener("keydown", (e) => {
  if (
    e.target &&
    (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
  ) {
    if (e.key === "Enter" && e.target.id === "adminCodeInput") {
      submitAdminCode();
    } else if (e.key === "Enter" && e.target.id === "customNamesInput") {
      adminSaveNames();
    } else if (e.key === "Escape" && adminOpen) {
      closeAdminModal();
    }
    return;
  }

  if (e.key === "i" || e.key === "I") {
    e.preventDefault();
    if (adminOpen) closeAdminModal();
    else openAdminModal();
    return;
  }

  if (e.key === "Escape" && adminOpen) {
    closeAdminModal();
    return;
  }

  if (e.key.toLowerCase() === "w") {
    ejectMass();
    return;
  }
  if (e.code === "Space") {
    e.preventDefault();
    splitPlayer();
  }
});

function update(dt) {
  if (!playing || adminOpen) return;

  while (pellets.length < PELLET_COUNT) {
    pellets.push(spawnPellet());
  }

  const worldMouseX = cam.x + (mouseScreen.x - canvas.width / 2) / cam.zoom;
  const worldMouseY = cam.y + (mouseScreen.y - canvas.height / 2) / cam.zoom;

  for (const cell of playerCells) {
    if (cell.mergeTimer > 0) {
      cell.mergeTimer = Math.max(0, cell.mergeTimer - dt);
    }
    const r = massToRadius(cell.mass);
    const baseSpeed = Math.max(2.1, 6.2 - r * 0.045) * (speedBoost ? 1.55 : 1);
    const dx = worldMouseX - cell.x;
    const dy = worldMouseY - cell.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4) {
      cell.vx += ((dx / dist) * baseSpeed - cell.vx) * Math.min(1, dt * 8);
      cell.vy += ((dy / dist) * baseSpeed - cell.vy) * Math.min(1, dt * 8);
    } else {
      cell.vx *= 0.85;
      cell.vy *= 0.85;
    }
    cell.x += cell.vx * dt * 60;
    cell.y += cell.vy * dt * 60;
    cell.vx *= 0.92;
    cell.vy *= 0.92;

    cell.x = Math.max(r, Math.min(WORLD_SIZE - r, cell.x));
    cell.y = Math.max(r, Math.min(WORLD_SIZE - r, cell.y));
  }

  for (let i = 0; i < playerCells.length; i++) {
    for (let j = i + 1; j < playerCells.length; j++) {
      const a = playerCells[i];
      const b = playerCells[j];
      if (a.mergeTimer <= 0 && b.mergeTimer <= 0) {
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < (massToRadius(a.mass) + massToRadius(b.mass)) * 0.65) {
          a.mass += b.mass;
          playerCells.splice(j, 1);
          j--;
        }
      }
    }
  }

  for (const bot of bots) {
    if (entrainementDivision) {
      bot.x += Math.sin(performance.now() / 900 + bot.y) * dt * 45;
      continue;
    }
    bot.targetTimer -= dt;
    if (bot.targetTimer <= 0) {
      bot.targetTimer = 0.8 + Math.random() * 1.4;
      let bestPellet = null;
      let bestScore = Infinity;
      for (let k = 0; k < 25; k++) {
        const p = pellets[Math.floor(Math.random() * pellets.length)];
        if (!p) continue;
        const d = Math.hypot(p.x - bot.x, p.y - bot.y);
        if (d < bestScore) {
          bestScore = d;
          bestPellet = p;
        }
      }
      if (bestPellet) {
        bot.angle = Math.atan2(bestPellet.y - bot.y, bestPellet.x - bot.x);
      } else {
        bot.angle += (Math.random() - 0.5) * 1.6;
      }
    }

    const r = massToRadius(bot.mass);
    const spd = Math.max(1.8, 5.2 - r * 0.04);
    bot.x += Math.cos(bot.angle) * spd * dt * 60;
    bot.y += Math.sin(bot.angle) * spd * dt * 60;

    if (
      bot.x < r ||
      bot.x > WORLD_SIZE - r ||
      bot.y < r ||
      bot.y > WORLD_SIZE - r
    ) {
      bot.x = Math.max(r, Math.min(WORLD_SIZE - r, bot.x));
      bot.y = Math.max(r, Math.min(WORLD_SIZE - r, bot.y));
      bot.angle += Math.PI * 0.6;
    }
  }

  pellets = pellets.filter((p) => {
    for (const cell of playerCells) {
      const cr = massToRadius(cell.mass);
      if (Math.hypot(cell.x - p.x, cell.y - p.y) < cr + p.r) {
        cell.mass += p.mass;
        return false;
      }
    }
    for (const bot of bots) {
      const br = massToRadius(bot.mass);
      if (Math.hypot(bot.x - p.x, bot.y - p.y) < br + p.r) {
        bot.mass += p.mass;
        return false;
      }
    }
    return true;
  });

  for (let bIdx = bots.length - 1; bIdx >= 0; bIdx--) {
    const bot = bots[bIdx];
    const br = massToRadius(bot.mass);
    for (let pIdx = playerCells.length - 1; pIdx >= 0; pIdx--) {
      const cell = playerCells[pIdx];
      const cr = massToRadius(cell.mass);
      const dist = Math.hypot(cell.x - bot.x, cell.y - bot.y);
      if (cell.mass > bot.mass * 1.18 && dist < cr - br * 0.25) {
        cell.mass += bot.mass * 0.85;
        bots.splice(bIdx, 1);
        bots.push(createBot(Math.floor(Math.random() * 50)));
        break;
      } else if (bot.mass > cell.mass * 1.18 && dist < br - cr * 0.25) {
        bot.mass += cell.mass * 0.85;
        playerCells.splice(pIdx, 1);
        if (playerCells.length === 0) {
          backToMenu();
          return;
        }
      }
    }
  }

  if (playerCells.length > 0) {
    const cx = playerCells.reduce((s, c) => s + c.x, 0) / playerCells.length;
    const cy = playerCells.reduce((s, c) => s + c.y, 0) / playerCells.length;
    const totalMass = playerCells.reduce((s, c) => s + c.mass, 0);
    cam.x += (cx - cam.x) * Math.min(1, dt * 8);
    cam.y += (cy - cam.y) * Math.min(1, dt * 8);
    const targetZoom = Math.max(
      0.45,
      Math.min(1.15, 26 / Math.sqrt(totalMass)),
    );
    cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 4);
    massHudEl.textContent = "Masse: " + Math.floor(totalMass);
  }

  const entries = [
    {
      name: playerName,
      mass: Math.floor(playerCells.reduce((s, c) => s + c.mass, 0)),
      isPlayer: true,
    },
    ...bots.map((b) => ({
      name: b.name,
      mass: Math.floor(b.mass),
      isPlayer: false,
    })),
  ]
    .sort((a, b) => b.mass - a.mass)
    .slice(0, 6);

  lbEl.innerHTML =
    "<h4>Classement</h4>" +
    entries
      .map(
        (e, idx) =>
          `<div class="lb-row" style="${
            e.isPlayer ? "color:#facc15;font-weight:800" : ""
          }"><span>#${idx + 1} ${String(e.name).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c])}</span><span>${
            e.mass
          }</span></div>`,
      )
      .join("");
}

function draw() {
  ctx.fillStyle = "#0b0d10";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paysageJeu(ctx, canvas.width, canvas.height);
  if (!playing) return;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  const step = 60;
  ctx.strokeStyle = "rgba(139, 92, 246, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= WORLD_SIZE; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, WORLD_SIZE);
    ctx.stroke();
  }
  for (let y = 0; y <= WORLD_SIZE; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WORLD_SIZE, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, WORLD_SIZE, WORLD_SIZE);

  for (const p of pellets) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const bot of bots) {
    const r = massToRadius(bot.mass);
    const bg = ctx.createRadialGradient(
      bot.x - r * 0.3,
      bot.y - r * 0.35,
      0,
      bot.x,
      bot.y,
      r,
    );
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.35, bot.color);
    bg.addColorStop(1, "#171525");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(bot.x, bot.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold " + Math.max(11, Math.round(r * 0.36)) + "px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(bot.name, bot.x, bot.y);
  }

  for (const cell of playerCells) {
    const r = massToRadius(cell.mass);
    const pg = ctx.createRadialGradient(
      cell.x - r * 0.32,
      cell.y - r * 0.3,
      0,
      cell.x,
      cell.y,
      r,
    );
    pg.addColorStop(0, "#ffffff");
    pg.addColorStop(0.26, MathV7.color(playerColor));
    pg.addColorStop(1, "#242035");
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(cell.x, cell.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "bold " + Math.max(12, Math.round(r * 0.36)) + "px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(playerName, cell.x, cell.y);
  }

  ctx.restore();
}

let prevTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  update(dt);
  draw();
  confortJeu.animer(loop);
}
confortJeu.animer(loop);

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "agario",
    ...objectifsJeux["agario"],
    mesures: (valeur) => [
      valeur,
      Math.max(0, ...playerCells.map((c) => c.mass)),
      playerCells.length > 1 ? valeur : 0,
    ],
    defis: () => [
      playerCells.length >= 2,
      playerCells.some((c) => c.mass >= 75),
      playerCells.length >= 4,
      playerCells.some((c) => c.mass >= 350),
    ],
    actions: [
      {
        id: "mass",
        label: "Masse de la première cellule",
        default: 500,
        min: 10,
        max: 5000,
      },
      { id: "merge", label: "Fusionner les cellules" },
      { id: "boost", label: "Basculer le boost" },
    ],
  },
  () => playerCells.reduce((a, c) => a + c.mass, 0),
  {
    mass: (v) => {
      if (!playerCells.length) throw Error("Lance une partie");
      playerCells[0].mass = v;
    },
    merge: (v) => {
      adminMerge();
    },
    boost: (v) => {
      speedBoost = !speedBoost;
    },
  },
);
canvas.style.touchAction = "none";
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") {
    mouseScreen.x = e.clientX;
    mouseScreen.y = e.clientY;
  }
});
MathV7.option("Diviser les cellules", splitPlayer);
MathV7.option("Éjecter de la masse (W)", ejectMass);
MathV7.option("Centrer la direction", () => {
  mouseScreen = { x: canvas.width / 2, y: canvas.height / 2 };
});

// Les touches orientent la trajectoire, la souris reprend la main dès qu’elle bouge.
{
 const pressed=new Set();
 const axes={z:0,arrowup:0,q:1,arrowleft:1,s:2,arrowdown:2,d:3,arrowright:3};
 function direction(e){
  const k=axes[e.key.toLowerCase()];
  if(typeof k!=='number'||e.target.closest?.("input,textarea,select")||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();
  if(e.type==="keydown")pressed.add(k);else pressed.delete(k);
  if(!pressed.size)return;
  mouseScreen.x=innerWidth*(.5+.45*(pressed.has(3)-pressed.has(1)));
  mouseScreen.y=innerHeight*(.5+.45*(pressed.has(2)-pressed.has(0)));
 }
 addEventListener("keydown",direction);addEventListener("keyup",direction);
 addEventListener("blur",()=>pressed.clear())
}
