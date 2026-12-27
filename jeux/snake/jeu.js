let mathSpeed = 0,
  mathProgressive = false,
  mathStage = 0;

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const gridSize = 20;
const tileCount = canvas.width / gridSize;

const SPEEDS = {
  classic: 125,
  fast: 82,
  insane: 54,
};

const MODE_LABELS = {
  classic: "Classique",
  fast: "Rapide",
  insane: "Insane",
};

let selectedMode = "classic";
let selectedColor = "#22c55e";
let selectedSkin = "normal";

let snake = [];
let dir = { x: 1, y: 0 };
let nextDir = { x: 1, y: 0 };
let food = { x: 10, y: 10 };
let score = 0;
let highscore = 0;
try {
  highscore = Number(localStorage.getItem("snakeDeluxeHighscore")) || 0;
} catch {
  MathV7.notice("Lecture du record impossible.");
}
let loopId = null;
let isGameOver = false;
let inGame = false;

let adminUnlocked = false;
let adminOpen = false;
let godMode = false;

function syncHighscoreUI() {
  document.getElementById("highscore").textContent = highscore;
  document.getElementById("bestHud").textContent = highscore;
}

function updateScoreUI() {
  document.getElementById("score").textContent = "Score : " + score;
  if (!MathV7.isTest() && score > highscore) {
    highscore = score;
    try {
      localStorage.setItem("snakeDeluxeHighscore", String(highscore));
    } catch {
      MathV7.notice("Le record reste en mémoire pour cette session.");
    }
  }
  syncHighscoreUI();
}

document.querySelectorAll(".modeBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".modeBtn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedMode = btn.dataset.mode;
  });
});

document.querySelectorAll(".colorBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".colorBtn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedColor = btn.dataset.color;
  });
});

const listeSkins = document.querySelector(".skinBtn").parentElement;
for (const id of saisonsDisponibles) {
  const bouton = document.createElement("button");
  bouton.className = "skinBtn";
  bouton.dataset.skin = id;
  bouton.textContent = universJeux[id].skin;
  listeSkins.append(bouton);
}
document.querySelectorAll(".skinBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".skinBtn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedSkin = btn.dataset.skin;
  });
});

const arena = document.getElementById("arena");
if (saisonJeu === "christmas") arena.add(new Option("Flocons", "snow"));
if (saisonJeu === "halloween")
  arena.add(new Option("Ailes de chauve-souris", "bat"));
const formes = {
  winter: [
    [4, 3],
    [5, 4],
    [6, 5],
    [7, 4],
    [8, 3],
    [6, 6],
  ],
  spring: [
    [4, 5],
    [5, 4],
    [6, 5],
    [5, 6],
    [5, 5],
    [5, 7],
    [6, 7],
  ],
  summer: [
    [2, 6],
    [3, 5],
    [4, 4],
    [5, 4],
    [6, 5],
    [7, 6],
    [8, 6],
    [9, 5],
  ],
  autumn: [
    [4, 7],
    [5, 6],
    [6, 5],
    [7, 4],
    [8, 3],
    [7, 5],
    [6, 6],
    [5, 7],
  ],
  newyear: [
    [4, 4],
    [4, 5],
    [4, 6],
    [6, 6],
    [8, 4],
    [8, 5],
    [8, 6],
    [8, 7],
    [8, 8],
  ],
  valentine: [
    [3, 5],
    [4, 4],
    [5, 5],
    [6, 4],
    [7, 5],
    [6, 6],
    [5, 7],
    [4, 6],
    [5, 6],
    [4, 5],
    [6, 5],
  ],
  easter: [
    [4, 6],
    [5, 4],
    [6, 4],
    [7, 6],
    [5, 7],
    [6, 7],
    [5, 6],
    [6, 6],
    [5, 5],
    [6, 5],
  ],
};
for (const id of saisonsDisponibles.filter((id) => formes[id]))
  arena.add(new Option(universJeux[id].lieu, id));
if (terrainJeu)
  arena.value = { christmas: "snow", halloween: "bat" }[saisonJeu] || saisonJeu;
const walls = new Set();
let paused = false;
const cellId = (x, y) => y * tileCount + x;
function buildArena() {
  walls.clear();
  for (const [x, y] of formes[arena.value] || []) {
    for (const col of [x, 24 - x]) {
      walls.add(cellId(col, y));
      walls.add(cellId(col, 24 - y));
    }
  }
  if (arena.value === "snow") {
    for (const x of [6, 18]) {
      for (const y of [5, 18]) {
        for (let k = -2; k <= 2; k++) {
          walls.add(cellId(x + k, y + k));
          walls.add(cellId(x + k, y - k));
        }
      }
    }
  }
  if (arena.value === "bat") {
    const wing = [
      [2, 4],
      [3, 5],
      [4, 6],
      [5, 6],
      [6, 5],
      [7, 5],
      [8, 6],
      [9, 7],
      [10, 7],
    ];
    for (const [x, y] of wing) {
      for (const col of [x, 24 - x]) {
        walls.add(cellId(col, y));
        walls.add(cellId(col, 24 - y));
      }
    }
  }
  for (let i = 4; i <= 20; i++) {
    if (arena.value === "bridges" && (i < 10 || i > 14)) {
      walls.add(cellId(i, 6));
      walls.add(cellId(i, 18));
    }
    if (arena.value === "gates" && Math.abs(i - 12) > 3) {
      walls.add(cellId(5, i));
      walls.add(cellId(19, i));
      walls.add(cellId(i, 5));
      walls.add(cellId(i, 19));
    }
  }
}
function spawnFood() {
  const taken = new Set([...walls, ...snake.map((s) => cellId(s.x, s.y))]);
  const free = [];
  for (let id = 0; id < tileCount * tileCount; id++)
    if (!taken.has(id)) free.push(id);
  if (!free.length) {
    triggerGameOver();
    document.getElementById("gameOver").textContent = "Bravo, arène complète !";
    return;
  }
  const id = free[Math.floor(Math.random() * free.length)];
  food = { x: id % tileCount, y: Math.floor(id / tileCount) };
}
function pauseGame(value) {
  if (!inGame || isGameOver) return;
  paused = value;
  document.getElementById("pause").textContent = paused ? "Reprendre" : "Pause";
}
document.getElementById("pause").onclick = () => pauseGame(!paused);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseGame(true);
});
let origin;
canvas.addEventListener("pointerdown", (e) => {
  origin = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointerup", (e) => {
  if (!origin || paused || isGameOver || !inGame) return;
  const x = e.clientX - origin.x,
    y = e.clientY - origin.y;
  origin = null;
  if (Math.max(Math.abs(x), Math.abs(y)) < 12) return;
  if (Math.abs(x) > Math.abs(y)) {
    if (!dir.x) nextDir = { x: Math.sign(x), y: 0 };
  } else if (!dir.y) nextDir = { x: 0, y: Math.sign(y) };
});
canvas.addEventListener("pointercancel", () => (origin = null));
function startLoop() {
  if (loopId) clearInterval(loopId);
  loopId = setInterval(
    tick,
    Math.max(
      50,
      (mathSpeed || SPEEDS[selectedMode] || 125) -
        (mathProgressive ? mathStage * 8 : 0),
    ),
  );
}

function initGame() {
  buildArena();
  paused = false;
  document.getElementById("pause").textContent = "Pause";
  document.getElementById("gameOver").textContent = "Partie terminée";
  snake = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 },
  ];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  score = 0;
  mathStage = 0;
  isGameOver = false;
  inGame = true;
  document.getElementById("gameOver").style.display = "none";
  document.getElementById("modeHud").textContent =
    MODE_LABELS[selectedMode] || "Classique";
  updateScoreUI();
  spawnFood();
  draw();
  startLoop();
}

function openMenu() {
  inGame = false;
  if (loopId) {
    clearInterval(loopId);
    loopId = null;
  }
  document.getElementById("gameUI").style.display = "none";
  document.getElementById("menu").style.display = "block";
  syncHighscoreUI();
}

document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("menu").style.display = "none";
  document.getElementById("gameUI").style.display = "flex";
  initGame();
});

document.getElementById("restart").addEventListener("click", initGame);
document.getElementById("backMenuBtn").addEventListener("click", openMenu);

function segmentColor(index, total) {
  if (universJeux[selectedSkin]) {
    const theme = SEASONS[selectedSkin];
    return index % 3 === 0 ? theme.accent : universJeux[selectedSkin].arbre;
  }
  if (selectedSkin === "bee") return index % 2 ? "#f59e0b" : "#fff2bb";
  if (selectedSkin === "ice")
    return ["#ecfeff", "#22d3ee", "#0891b2"][index % 3];
  if (selectedSkin === "rainbow") {
    const hue = (index * 28) % 360;
    return `hsl(${hue}, 85%, 58%)`;
  }
  if (selectedSkin === "gradient") {
    const factor = Math.max(0.45, 1 - index / Math.max(total + 2, 1));
    ctx.save();
    ctx.globalAlpha = factor;
  }
  return selectedColor;
}

function draw() {
  const ice = arena.value === "snow";
  const bat = arena.value === "bat";
  ctx.fillStyle =
    SEASONS[arena.value]?.bg || (ice ? "#11304a" : bat ? "#241530" : "#0b0d10");
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  paysageJeu(ctx, canvas.width, canvas.height, 0.14);
  ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * gridSize, 0);
    ctx.lineTo(i * gridSize, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * gridSize);
    ctx.lineTo(canvas.width, i * gridSize);
    ctx.stroke();
  }

  for (const id of walls) {
    const x = (id % tileCount) * gridSize,
      y = Math.floor(id / tileCount) * gridSize;
    ctx.fillStyle =
      universJeux[arena.value]?.arbre ||
      (ice ? "#9ccfe7" : bat ? "#a85324" : "#426784");
    ctx.fillRect(x + 1, y + 1, 18, 18);
    ctx.fillStyle = ice ? "#ffffff" : bat ? "#ffae55" : "#9fcef5";
    ctx.fillRect(x + 2, y + 2, 16, 3);
  }
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(
    food.x * gridSize + gridSize / 2,
    food.y * gridSize + gridSize / 2,
    gridSize * 0.4,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  snake.forEach((seg, idx) => {
    const col = segmentColor(idx, snake.length);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(
      seg.x * gridSize + 1.5,
      seg.y * gridSize + 1.5,
      gridSize - 3,
      gridSize - 3,
      idx === 0 ? 7 : 5,
    );
    ctx.fill();
    if (selectedSkin === "gradient") {
      ctx.restore();
    }
  });
}

function triggerGameOver() {
  isGameOver = true;
  if (loopId) {
    clearInterval(loopId);
    loopId = null;
  }
  document.getElementById("gameOver").style.display = "block";
}

function tick() {
  if (paused || !inGame || isGameOver) return;
  if (mathProgressive && Math.floor(score / 5) !== mathStage) {
    mathStage = Math.floor(score / 5);
    startLoop();
  }
  if (!inGame || isGameOver || adminOpen) return;

  dir = { ...nextDir };
  let nx = snake[0].x + dir.x;
  let ny = snake[0].y + dir.y;

  if (nx < 0 || nx >= tileCount || ny < 0 || ny >= tileCount) {
    if (godMode || arena.value === "loop") {
      nx = (nx + tileCount) % tileCount;
      ny = (ny + tileCount) % tileCount;
    } else {
      triggerGameOver();
      return;
    }
  }

  if (walls.has(cellId(nx, ny)) && !godMode) return triggerGameOver();
  const hitSelf = snake
    .slice(0, -1)
    .some((seg, idx) => idx > 0 && seg.x === nx && seg.y === ny);
  if (hitSelf && !godMode) {
    triggerGameOver();
    return;
  }

  const newHead = { x: nx, y: ny };
  snake.unshift(newHead);

  if (nx === food.x && ny === food.y) {
    score += selectedMode === "insane" ? 20 : selectedMode === "fast" ? 15 : 10;
    updateScoreUI();
    spawnFood();
  } else {
    snake.pop();
  }

  draw();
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
              <div class="controls-row">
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
              <div class="controls-row">
                <button class="${
                  godMode ? "on" : ""
                }" onclick="adminToggleGod()">God : ${
                  godMode ? "ON" : "OFF"
                }</button>
                <button onclick="adminAddScore(100)">+100</button>
                <button onclick="adminGrow()">+3</button>
                <button onclick="adminLock()">Reset</button>
              </div>
              <div class="controls-row" style="margin-top:10px">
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
  updateScoreUI();
}

function adminGrow() {
  if (!snake.length) return;
  const tail = snake[snake.length - 1];
  for (let i = 0; i < 3; i++) {
    snake.push({ x: tail.x, y: tail.y });
  }
  draw();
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

  if (!inGame || isGameOver || adminOpen) return;

  const key = e.key.toLowerCase();
  if (key === "p" && !e.repeat) {
    pauseGame(!paused);
    return;
  }
  if (key.startsWith("arrow")) e.preventDefault();
  if (paused) return;
  if ((key === "arrowup" || key === "z" || key === "w") && dir.y !== 1) {
    nextDir = { x: 0, y: -1 };
  } else if ((key === "arrowdown" || key === "s") && dir.y !== -1) {
    nextDir = { x: 0, y: 1 };
  } else if (
    (key === "arrowleft" || key === "q" || key === "a") &&
    dir.x !== 1
  ) {
    nextDir = { x: -1, y: 0 };
  } else if ((key === "arrowright" || key === "d") && dir.x !== -1) {
    nextDir = { x: 1, y: 0 };
  }
});

syncHighscoreUI();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "snake",
    metric: "Points",
    step: 5,
    actions: [
      {
        id: "score",
        label: "Fixer le score",
        default: 20,
        min: 0,
        max: 100000,
      },
      { id: "god", label: "Basculer l’invincibilité" },
      { id: "grow", label: "Agrandir le serpent" },
      {
        id: "speed",
        label: "Intervalle de déplacement (ms)",
        default: 75,
        min: 40,
        max: 300,
      },
    ],
  },
  () => score,
  {
    score: (v) => {
      score = v;
      updateScoreUI();
    },
    god: (v) => {
      godMode = !godMode;
    },
    grow: (v) => {
      adminGrow();
    },
    speed: (v) => {
      mathSpeed = v;
      if (inGame) startLoop();
    },
  },
);
MathV7.choice(
  "Progression de vitesse",
  ["Fixe", "Accélère tous les 5 points"],
  0,
  (v) => {
    mathProgressive = !!v;
    mathStage = Math.floor(score / 5);
    if (inGame) startLoop();
  },
);
MathV7.choice("Rythme de partie", ["Original", "Détente", "Rapide"], 0, (v) => {
  mathSpeed = [0, 180, 75][v];
  if (inGame) startLoop();
});
