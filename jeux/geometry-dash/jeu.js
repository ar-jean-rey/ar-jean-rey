const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const menu = document.getElementById("menu");
const hud = document.getElementById("hud");
const progFill = document.getElementById("progFill");
const lvlBadge = document.getElementById("lvlBadge");
const levelButtons = document.getElementById("levelButtons");
const scoreDisplay = document.getElementById("score");
const levelCompleteDiv = document.getElementById("levelComplete");
const pseudoInput = document.getElementById("pseudo");
const startButton = document.getElementById("startButton");

const FLOOR_Y = 330;
const TILE = 34;

let ac = null;
function audio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (A) {
    ac = ac || new A();
    ac.resume();
  }
}
function tone(f, d, to = f, type = "triangle", vol = 0.04) {
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  const t = ac.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(confortJeu.audio(ac));
  o.start(t);
  o.stop(t + d);
}

let gravity = 0.78;
const jumpForce = -13.2;
let speed = 5.4;
let gameRunning = false;
let holdingJump = false;
let obstacles = [];
let particles = [];
let bgOffset = 0;
let currentLevel = 1;
let score = 0;
let mathCube = 0;
let lastScoreTime = Date.now();
let levelProgress = 0;
let levelLength = 4200;
let returnTimer;
let layoutState = 1;
function layoutRandom() {
  layoutState = (Math.imul(1664525, layoutState) + 1013904223) >>> 0;
  return layoutState / 4294967296;
}
const personalBests = Array(26).fill(0);
try {
  const saved = JSON.parse(
    stockageJeux.getItem("jeux.geometry.records") || "[]",
  );
  for (let i = 1; i <= 25; i++)
    if (Number.isInteger(saved[i]) && saved[i] >= 0 && saved[i] <= 100)
      personalBests[i] = saved[i];
} catch {
  MathV7.notice("Les records de niveaux sont illisibles.");
}
function saveDistance(percent) {
  if (MathV7.isTest() || percent <= personalBests[currentLevel]) return;
  personalBests[currentLevel] = percent;
  try {
    stockageJeux.setItem(
      "jeux.geometry.records",
      JSON.stringify(personalBests),
    );
  } catch {
    MathV7.notice("Record conservé pour cette session seulement.");
  }
}
let playerName = "";

let adminUnlocked = false;
let adminOpen = false;
let godMode = false;

let cube = {
  x: 110,
  y: FLOOR_Y - TILE,
  size: TILE,
  dy: 0,
  grounded: true,
  angle: 0,
};

function addBlock(arr, x, y, w = TILE, h = TILE) {
  arr.push({ kind: "block", x, y, w, h });
}

function addSpike(arr, x, y, w = TILE, h = TILE) {
  arr.push({ kind: "spike", x, y, w, h });
}

function addPad(arr, x, y, boost = -17.5, col = "#facc15") {
  arr.push({ kind: "pad", x, y, w: TILE, h: 9, boost, col });
}

function addPortal(arr, x, y, gravDir) {
  arr.push({ kind: "portal", x, y, w: 24, h: 76, gravDir });
}

function addSaw(arr, x, y, r = 18) {
  arr.push({ kind: "saw", x, y, r, rot: 0 });
}

function addMover(arr, x, y, w, h, rangeY, spd) {
  arr.push({
    kind: "mover",
    x,
    y,
    baseY: y,
    w,
    h,
    rangeY,
    spd,
    phase: layoutRandom() * Math.PI * 2,
  });
}

function buildPattern(arr, x, level) {
  const roll = Math.floor(layoutRandom() * (level >= 4 ? 7 : 5));

  if (roll === 0) {
    // Pic simple ou double pic rapproché
    addSpike(arr, x, FLOOR_Y - TILE, TILE, TILE);
    if (level >= 2 && layoutRandom() < 0.55) {
      addSpike(arr, x + TILE, FLOOR_Y - TILE, TILE, TILE);
    }
  } else if (roll === 1) {
    // Bloc avec pic posé dessus
    addBlock(arr, x, FLOOR_Y - TILE, TILE * 2, TILE);
    addSpike(arr, x + TILE * 0.5, FLOOR_Y - TILE * 2, TILE, TILE);
  } else if (roll === 2) {
    // Escalier de blocs à franchir puis redescendre
    addBlock(arr, x, FLOOR_Y - TILE, TILE, TILE);
    addBlock(arr, x + TILE * 2.3, FLOOR_Y - TILE * 2, TILE, TILE * 2);
    if (level >= 3) {
      addBlock(arr, x + TILE * 4.6, FLOOR_Y - TILE * 3, TILE, TILE * 3);
      addSpike(arr, x + TILE * 6.8, FLOOR_Y - TILE, TILE, TILE);
    } else {
      addSpike(arr, x + TILE * 4.6, FLOOR_Y - TILE, TILE, TILE);
    }
  } else if (roll === 3) {
    // Pad jaune au sol au-dessus d'un mur haut
    addPad(arr, x, FLOOR_Y - 9, -17.8, "#facc15");
    addBlock(arr, x + TILE * 2.8, FLOOR_Y - TILE * 3.2, TILE * 1.4, TILE * 3.2);
  } else if (roll === 4) {
    // Scie rotative à hauteur de saut
    addSaw(arr, x + 20, FLOOR_Y - 52, 18);
    if (level >= 4) {
      addSaw(arr, x + 135, FLOOR_Y - 88, 18);
    }
  } else if (roll === 5) {
    // Portail gravité inversée + passage plafond + retour normal
    addPortal(arr, x, FLOOR_Y - 82, -1);
    addBlock(arr, x + 95, 36, TILE * 2, 22);
    addSpike(arr, x + 175, 58, TILE, 24);
    addPortal(arr, x + 280, FLOOR_Y - 82, 1);
  } else {
    // Bloc montant/descendant + pic devant
    addMover(arr, x, FLOOR_Y - TILE * 2.2, TILE * 1.6, 18, 36, 0.045);
    addSpike(arr, x + TILE * 3.2, FLOOR_Y - TILE, TILE, TILE);
  }
}

function generateLevel(level) {
  layoutState = level * 997;
  const arr = [];
  let cursorX = 560;
  const segments = 10 + level * 2;
  for (let i = 0; i < segments; i++) {
    buildPattern(arr, cursorX, level);
    const gap = Math.max(210, 320 - level * 3.5) + layoutRandom() * 75;
    cursorX += gap;
  }
  return arr;
}

const totalLevels = 25;
const levels = [];
for (let lvl = 1; lvl <= totalLevels; lvl++) {
  levels.push(generateLevel(lvl));
}

startButton.addEventListener("click", () => {
  audio();
  const pseudo = pseudoInput.value.trim();
  if (pseudo === "") {
    alert("Veuillez entrer un pseudo !");
    return;
  }
  playerName = pseudo;
  pseudoInput.style.display = "none";
  startButton.style.display = "none";
  createLevelButtons();
});

function createLevelButtons() {
  levelButtons.innerHTML = "";
  for (let i = 1; i <= totalLevels; i++) {
    const btn = document.createElement("button");
    btn.innerText = personalBests[i]
      ? i + " (" + personalBests[i] + " %)"
      : String(i);
    btn.title = "Niveau " + i;
    if (i === currentLevel) btn.classList.add("on");
    btn.onclick = () => startLevel(i);
    levelButtons.appendChild(btn);
  }
}

function returnToMenu() {
  gameRunning = false;
  holdingJump = false;
  hud.style.display = "none";
  menu.style.display = "flex";
  if (playerName) {
    pseudoInput.style.display = "none";
    startButton.style.display = "none";
    createLevelButtons();
  } else {
    pseudoInput.style.display = "block";
    startButton.style.display = "block";
  }
}

function spawnBurst(x, y, col, count = 10) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.7) * 6,
      life: 24,
      col,
    });
  }
}

let zoneEssai = null,
  finEssai = 1;
MathV7.option("Entraîner une portion du niveau", () => {
  const niveau = Number(prompt("Niveau de 1 à 25", currentLevel || 1));
  if (!Number.isInteger(niveau) || niveau < 1 || niveau > 25) return;
  const portion = Number(prompt("Départ en pourcentage de 0 à 90", 30));
  if (!Number.isFinite(portion) || portion < 0 || portion > 90) return;
  const fin = Number(
    prompt(
      "Fin en pourcentage, après le départ et jusqu’à 100",
      Math.min(portion + 20, 100),
    ),
  );
  if (!Number.isFinite(fin) || fin <= portion || fin > 100)
    return MathV7.notice("La fin doit être après le départ, jusqu’à 100 %.");
  finEssai = fin / 100;
  zoneEssai = portion / 100;
  stockageJeux.isoler();
  startLevel(niveau);
});
function startLevel(level) {
  audio();
  clearTimeout(returnTimer);
  currentLevel = level;
  levelLength = Math.ceil(
    Math.max(
      ...levels[level - 1].map((item) => item.x + (item.w || item.r || 0)),
    ) + 160,
  );
  obstacles = JSON.parse(JSON.stringify(levels[level - 1]));
  particles = [];
  cube.y = FLOOR_Y - cube.size;
  cube.dy = 0;
  cube.grounded = true;
  cube.angle = 0;
  bgOffset = 0;
  score = 0;
  levelProgress = 0;
  if (zoneEssai !== null) {
    const avance = levelLength * zoneEssai;
    obstacles = obstacles
      .map((o) => ({ ...o, x: o.x - avance }))
      .filter((o) => o.x > cube.x + 100);
    levelProgress = avance;
    levelLength *= finEssai;
  }
  lastScoreTime = Date.now();
  gravity = 0.78;
  speed = 5.2 + level * 0.16;
  gameRunning = true;
  holdingJump = false;
  menu.style.display = "none";
  hud.style.display = "flex";
  lvlBadge.textContent = "Niv. " + level;
  progFill.style.width = "0%";
  scoreDisplay.innerText = (playerName ? playerName + " – " : "") + "Score: 0";
  levelCompleteDiv.style.display = "none";
  tone(440, 0.14, 660, "triangle", 0.05);
}

function tryJump() {
  if (!gameRunning || adminOpen) return;
  audio();
  if (cube.grounded) {
    cube.dy = gravity > 0 ? jumpForce : -jumpForce;
    cube.grounded = false;
    spawnBurst(cube.x + cube.size / 2, cube.y + cube.size, "#8b5cf6", 6);
    tone(360, 0.11, 720, "triangle", 0.045);
  }
}

function openAdminModal() {
  return; /* Ancien panneau admin désactivé */
  adminOpen = true;
  holdingJump = false;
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
    modal.innerHTML = `
            <div class="modal-card">
              <h3>Options</h3>
              <div>
                <button class="${
                  godMode ? "on" : ""
                }" onclick="adminToggleGod()">God : ${
                  godMode ? "ON" : "OFF"
                }</button>
                <button onclick="adminAddScore(250)">+250</button>
                <button onclick="adminWinLevel()">Finir Niv.</button>
                <button onclick="adminLock()">Reset</button>
              </div>
              <div style="margin-top:10px">
                <button onclick="closeAdminModal()">Fermer</button>
              </div>
            </div>
          `;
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
  godMode = false;
  renderAdminModal();
}

function adminToggleGod() {
  godMode = !godMode;
  renderAdminModal();
}

function adminAddScore(pts) {
  score += pts;
  scoreDisplay.innerText =
    (playerName ? playerName + " – " : "") + "Score: " + score;
}

function adminWinLevel() {
  if (!gameRunning) return;
  levelProgress = levelLength;
  closeAdminModal();
}

document.addEventListener("keydown", (e) => {
  if (
    e.target &&
    (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
  ) {
    if (e.key === "Enter" && e.target.id === "adminCodeInput") {
      submitAdminCode();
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

  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    e.preventDefault();
    holdingJump = true;
    tryJump();
  }
});

document.addEventListener("keyup", (e) => {
  if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
    holdingJump = false;
  }
});

canvas.addEventListener("mousedown", (e) => {
  if (e.button !== 0) return;
  holdingJump = true;
  tryJump();
});

window.addEventListener("mouseup", () => {
  holdingJump = false;
});

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function die() {
  if (godMode) return;
  tone(140, 0.28, 45, "sawtooth", 0.07);
  spawnBurst(cube.x + cube.size / 2, cube.y + cube.size / 2, "#ef4444", 16);
  gameRunning = false;
  holdingJump = false;
  saveDistance(Math.floor((100 * levelProgress) / levelLength));
  returnTimer = setTimeout(() => {
    returnToMenu();
  }, 420);
}

function update() {
  if (!gameRunning || adminOpen) return;

  if (holdingJump && cube.grounded) {
    tryJump();
  }

  const prevBottom = cube.y + cube.size;
  const prevTop = cube.y;

  cube.dy += gravity;
  cube.y += cube.dy;
  cube.grounded = false;

  if (!cube.grounded) {
    cube.angle += (gravity > 0 ? 1 : -1) * 0.14;
  }

  const ceilY = 24;
  if (gravity > 0 && cube.y + cube.size >= FLOOR_Y) {
    cube.y = FLOOR_Y - cube.size;
    cube.dy = 0;
    cube.grounded = true;
    cube.angle = Math.round(cube.angle / (Math.PI / 2)) * (Math.PI / 2);
  } else if (gravity < 0 && cube.y <= ceilY) {
    cube.y = ceilY;
    cube.dy = 0;
    cube.grounded = true;
    cube.angle = Math.round(cube.angle / (Math.PI / 2)) * (Math.PI / 2);
  }

  for (const o of obstacles) {
    o.x -= speed;

    if (o.kind === "mover") {
      o.phase += o.spd;
      o.y = o.baseY + Math.sin(o.phase) * o.rangeY;
    } else if (o.kind === "saw") {
      o.rot += 0.18;
    }

    if (o.kind === "block" || o.kind === "mover") {
      const horizOverlap =
        cube.x + cube.size - 3 > o.x && cube.x + 3 < o.x + o.w;
      if (horizOverlap) {
        // Atterrissage sur le dessus du bloc
        if (
          gravity > 0 &&
          cube.dy >= 0 &&
          prevBottom <= o.y + 14 &&
          cube.y + cube.size >= o.y
        ) {
          cube.y = o.y - cube.size;
          cube.dy = 0;
          cube.grounded = true;
          cube.angle = Math.round(cube.angle / (Math.PI / 2)) * (Math.PI / 2);
        } else if (
          gravity < 0 &&
          cube.dy <= 0 &&
          prevTop >= o.y + o.h - 14 &&
          cube.y <= o.y + o.h
        ) {
          cube.y = o.y + o.h;
          cube.dy = 0;
          cube.grounded = true;
          cube.angle = Math.round(cube.angle / (Math.PI / 2)) * (Math.PI / 2);
        } else if (
          rectsOverlap(
            cube.x + 4,
            cube.y + 5,
            cube.size - 8,
            cube.size - 10,
            o.x,
            o.y + 4,
            o.w,
            o.h - 8,
          )
        ) {
          die();
          return;
        }
      }
    } else if (o.kind === "spike") {
      // Hitbox légèrement réduite au centre du triangle (style Geometry Dash)
      const sx = o.x + o.w * 0.24;
      const sy = o.y + o.h * 0.25;
      const sw = o.w * 0.52;
      const sh = o.h * 0.72;
      if (
        rectsOverlap(
          cube.x + 3,
          cube.y + 3,
          cube.size - 6,
          cube.size - 6,
          sx,
          sy,
          sw,
          sh,
        )
      ) {
        die();
        return;
      }
    } else if (o.kind === "saw") {
      const cx = cube.x + cube.size / 2;
      const cy = cube.y + cube.size / 2;
      const dx = cx - o.x;
      const dy = cy - o.y;
      if (Math.hypot(dx, dy) < o.r * 0.78 + cube.size * 0.36) {
        die();
        return;
      }
    } else if (o.kind === "pad") {
      if (
        rectsOverlap(cube.x, cube.y, cube.size, cube.size, o.x, o.y, o.w, o.h)
      ) {
        cube.dy = o.boost;
        cube.grounded = false;
        spawnBurst(o.x + o.w / 2, o.y, o.col, 8);
        tone(520, 0.14, 980, "sine", 0.05);
      }
    } else if (o.kind === "portal") {
      if (
        !o.triggered &&
        rectsOverlap(cube.x, cube.y, cube.size, cube.size, o.x, o.y, o.w, o.h)
      ) {
        o.triggered = true;
        gravity = o.gravDir * 0.78;
        cube.dy *= -0.4;
        cube.grounded = false;
        spawnBurst(o.x + o.w / 2, o.y + o.h / 2, "#38bdf8", 12);
        tone(640, 0.16, 320, "triangle", 0.05);
      }
    }
  }

  obstacles = obstacles.filter((o) => o.x + (o.w || o.r * 2 || 40) > -80);

  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.life--;
  });
  particles = particles.filter((p) => p.life > 0);

  bgOffset -= speed * 0.16;
  levelProgress += speed;
  progFill.style.width =
    Math.min(100, (levelProgress / levelLength) * 100) + "%";

  const now = Date.now();
  if (now - lastScoreTime >= 200) {
    score += 1;
    lastScoreTime = now;
    scoreDisplay.innerText =
      (playerName ? playerName + " – " : "") + "Score: " + score;
  }

  if (levelProgress >= levelLength) {
    gameRunning = false;
    holdingJump = false;
    saveDistance(100);
    MathV7.verifier();
    levelCompleteDiv.style.display = "block";
    tone(523, 0.2, 1046, "triangle", 0.06);
    returnTimer = setTimeout(() => {
      levelCompleteDiv.style.display = "none";
      returnToMenu();
    }, 1500);
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#141822");
  gradient.addColorStop(1, "#0b0d10");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paysageJeu(ctx, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(139, 92, 246, 0.12)";
  ctx.lineWidth = 1.5;
  for (let i = -canvas.width; i < canvas.width * 2; i += 60) {
    ctx.beginPath();
    ctx.moveTo(i + (bgOffset % 60), 0);
    ctx.lineTo(i - canvas.height + (bgOffset % 60), canvas.height);
    ctx.stroke();
  }
}

function draw() {
  if (!gameRunning) return;
  drawBackground();

  // Sol et plafond
  ctx.fillStyle = "#1b2030";
  ctx.fillRect(0, FLOOR_Y, canvas.width, canvas.height - FLOOR_Y);
  ctx.fillRect(0, 0, canvas.width, 24);

  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(canvas.width, FLOOR_Y);
  ctx.stroke();

  // Obstacles
  for (const o of obstacles) {
    if (o.kind === "block" || o.kind === "mover") {
      ctx.fillStyle = o.kind === "mover" ? "#262d42" : "#1b2030";
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.strokeStyle = o.kind === "mover" ? "#facc15" : "#8b5cf6";
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x + 1, o.y + 1, o.w - 2, o.h - 2);
    } else if (o.kind === "spike") {
      ctx.fillStyle = "#ef4444";
      ctx.strokeStyle = "#fca5a5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y + o.h);
      ctx.lineTo(o.x + o.w / 2, o.y);
      ctx.lineTo(o.x + o.w, o.y + o.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (o.kind === "saw") {
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.rotate(o.rot);
      const teeth = 8;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const rad = i % 2 === 0 ? o.r : o.r * 0.62;
        const ang = (i * Math.PI) / teeth;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#141822";
      ctx.beginPath();
      ctx.arc(0, 0, o.r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (o.kind === "pad") {
      ctx.fillStyle = o.col;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 5);
      ctx.fill();
    } else if (o.kind === "portal") {
      ctx.strokeStyle = o.gravDir < 0 ? "#38bdf8" : "#a855f7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, 11, o.h / 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Particules
  for (const p of particles) {
    ctx.fillStyle = p.col;
    ctx.globalAlpha = Math.max(0, p.life / 24);
    ctx.fillRect(p.x, p.y, 5, 5);
  }
  ctx.globalAlpha = 1;

  // Cube joueur
  ctx.save();
  ctx.translate(cube.x + cube.size / 2, cube.y + cube.size / 2);
  ctx.rotate(cube.angle);
  ctx.fillStyle = godMode ? "#facc15" : MathV7.color("#8b5cf6");
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (mathCube === 1) {
    ctx.moveTo(0, -cube.size / 2);
    ctx.lineTo(cube.size / 2, 0);
    ctx.lineTo(0, cube.size / 2);
    ctx.lineTo(-cube.size / 2, 0);
    ctx.closePath();
  } else if (mathCube === 2) {
    ctx.arc(0, 0, cube.size / 2, 0, Math.PI * 2);
  } else ctx.roundRect(-cube.size / 2, -cube.size / 2, cube.size, cube.size, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0b0d10";
  ctx.fillRect(-7, -6, 5, 5);
  ctx.fillRect(3, -6, 5, 5);
  ctx.fillRect(-5, 3, 11, 3);
  ctx.restore();
}

function gameLoop() {
  update();
  draw();
  confortJeu.animer(gameLoop);
}
gameLoop();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "geometry-dash",
    ...objectifsJeux["geometry-dash"],
    modeBilan: () => "Niveau " + currentLevel,
    mesures: (valeur) => [
      (100 * levelProgress) / levelLength,
      mathCube === 1 ? (100 * levelProgress) / levelLength : 0,
      mathCube === 2 ? (100 * levelProgress) / levelLength : 0,
      levelProgress >= levelLength ? currentLevel : 0,
    ],
    defis: () => [
      levelProgress >= levelLength * 0.5,
      levelProgress >= levelLength * 0.25 && mathCube === 1,
      levelProgress >= levelLength * 0.5 && mathCube === 2,
      currentLevel >= 3 && levelProgress >= levelLength,
    ],
    actions: [
      { id: "god", label: "Basculer l’invincibilité" },
      {
        id: "score",
        label: "Fixer le score",
        default: 100,
        min: 0,
        max: 100000,
      },
      { id: "level", label: "Choisir le niveau", default: 5, min: 1, max: 25 },
    ],
  },
  () =>
    Math.max(0, currentLevel - 1) * 100 +
    Math.min(100, Math.floor((100 * (levelProgress || 0)) / levelLength)),
  {
    god: (v) => {
      godMode = !godMode;
    },
    score: (v) => {
      score = v;
      adminAddScore(0);
    },
    level: (v) => {
      startLevel(v);
    },
  },
);
MathV7.choice(
  "Forme du personnage",
  ["Cube", "Cristal", "Orbe"],
  0,
  (v) => (mathCube = v),
);
MathV7.option("Rejouer le niveau", () => startLevel(currentLevel));
