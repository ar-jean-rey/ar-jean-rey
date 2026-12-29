let mathGod = false;
// =====================
// SETUP
// =====================
const menu = document.getElementById("menu");
const startBtn = document.getElementById("startBtn");
document.getElementById("playerName").textContent = stockageJeux.pseudo;
const skinSelect = document.getElementById("skinSelect");
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// =====================
// CONFIG
// =====================
const mapWidth = 5000;
const mapHeight = 5000;

let snake = [];
let snakeSize = 18;
let speed = 5;
let boost = false;
let sprint = false;
let mousePos = { x: 0, y: 0 };
let food = [];
let bots = [];
let camera = { x: 0, y: 0 };
let gameOver = false;

// =====================
// SKINS
// =====================
const skins = {
  lime: ["#00ff88", "#00cc66"],
  blue: ["#00ccff", "#0066ff"],
  yellow: ["#ffee00", "#ffaa00"],
  purple: ["#bb00ff", "#6600cc"],
  orange: ["#ff6600", "#cc3300"],
  rainbow: ["red", "orange", "yellow", "green", "cyan", "blue", "violet"],
  striped: ["#ffffff", "#ff0000"],
};

// =====================
// INIT
// =====================
function initSnake() {
  snake = [];
  for (let i = 0; i < 15; i++) {
    snake.push({
      x: mapWidth / 2 - i * snakeSize,
      y: mapHeight / 2,
    });
  }
}

function createBot() {
  const angle = Math.random() * Math.PI * 2;
  const dir = { x: Math.cos(angle), y: Math.sin(angle) };
  const x = 70 + Math.random() * (mapWidth - 140);
  const y = 70 + Math.random() * (mapHeight - 140);
  return {
    snake: Array.from({ length: 12 }, (_, i) => ({
      x: x - i * dir.x * 4,
      y: y - i * dir.y * 4,
    })),
    dir,
    speed: 3 + Math.random() * 2,
    skin: Object.values(skins)[Math.floor(Math.random() * 6)],
  };
}

function initBots() {
  bots = [];
  for (let i = 0; i < 25; i++) {
    // 25 bots par défaut
    bots.push(createBot());
  }
}

function spawnFood() {
  while (food.filter((f) => !f.isBotFood).length < 300) {
    food.push({
      x: Math.random() * mapWidth,
      y: Math.random() * mapHeight,
      isBotFood: false, // nourriture normale
    });
  }
}

// =====================
// DRAW
// =====================
function drawBackground() {
  ctx.fillStyle = "#0f0f0f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paysageJeu(ctx, canvas.width, canvas.height);
}

function drawSnake(arr, skin) {
  ctx.lineWidth = snakeSize;
  ctx.lineCap = "round";

  const grad = ctx.createLinearGradient(
    arr[0].x,
    arr[0].y,
    arr[arr.length - 1].x,
    arr[arr.length - 1].y,
  );

  skin.forEach((c, i) => grad.addColorStop(i / (skin.length - 1), c));

  ctx.strokeStyle = grad;
  ctx.shadowBlur = 20;
  ctx.shadowColor = skin[0];

  ctx.beginPath();
  ctx.moveTo(arr[0].x - camera.x, arr[0].y - camera.y);

  for (let i = 1; i < arr.length; i++) {
    ctx.lineTo(arr[i].x - camera.x, arr[i].y - camera.y);
  }

  ctx.stroke();
  ctx.shadowBlur = 0;
  if (arr.length > 1) {
    const a = arr[0],
      b = arr[1],
      angle = Math.atan2(a.y - b.y, a.x - b.x);
    ctx.save();
    ctx.translate(a.x - camera.x, a.y - camera.y);
    ctx.rotate(angle);
    ctx.fillStyle = "#fff";
    for (const sy of [-5, 5]) {
      ctx.beginPath();
      ctx.arc(4, sy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#171525";
      ctx.beginPath();
      ctx.arc(5.5, sy, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
    }
    ctx.restore();
  }
}

let porte = null,
  passages = 0,
  dernierePorte = 0,
  seriePortes = 0;
MathV7.option("Slalom", () => {
  if (porte) {
    porte = null;
    return;
  }
  passages = 0;
  seriePortes = dernierePorte = 0;
  porte = { x: mapWidth / 2 + 130, y: mapHeight / 2 };
});
function drawFood() {
  if (porte && snake.length) {
    const dx = porte.x - camera.x,
      dy = porte.y - camera.y;
    ctx.fillStyle = "#ffd47a";
    for (const y of [-45, 45]) ctx.fillRect(dx - 6, dy + y - 7, 12, 14);
    ctx.font = "16px system-ui";
    ctx.fillText(
      "Portes " + passages + " — bonus de longueur +" + seriePortes,
      52,
      55,
    );
    ctx.beginPath();
    ctx.arc(
      Math.max(14, Math.min(canvas.width - 14, dx)),
      Math.max(14, Math.min(canvas.height - 14, dy)),
      6,
      0,
      Math.PI * 2,
    );
    ctx.strokeStyle = "#ffe090";
    ctx.stroke();
    if (
      Math.abs(snake[0].x - porte.x) < 10 &&
      Math.abs(snake[0].y - porte.y) < 40
    ) {
      passages++;
      const maintenant = performance.now();
      seriePortes =
        maintenant - dernierePorte < 8000 ? Math.min(5, seriePortes + 1) : 1;
      dernierePorte = maintenant;
      porte.x = Math.max(
        90,
        Math.min(mapWidth - 90, porte.x + Math.cos(passages * 1.1) * 210),
      );
      porte.y = Math.max(
        90,
        Math.min(mapHeight - 90, porte.y + Math.sin(passages * 1.1) * 210),
      );
      for (let ajout = 0; ajout < seriePortes; ajout++)
        snake.push({ ...snake.at(-1) });
    }
  }
  food.forEach((f) => {
    ctx.beginPath();
    ctx.fillStyle = "#ff4444";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff0000";
    ctx.arc(f.x - camera.x, f.y - camera.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function drawScore() {
  ctx.fillStyle = "white";
  ctx.font = "20px Arial";
  ctx.fillText("Score: " + snake.length, 20, 30);
}

// =====================
// COLLISION
// =====================
function checkCollision(head, body) {
  for (let i = 5; i < body.length; i++) {
    const part = body[i];
    if (
      Math.abs(head.x - part.x) < snakeSize / 1.5 &&
      Math.abs(head.y - part.y) < snakeSize / 1.5
    ) {
      return true;
    }
  }
  return false;
}

// =====================
// UPDATE PLAYER
// =====================
function updateSnake() {
  const head = snake[0];

  const dx = mousePos.x + camera.x - head.x;
  const dy = mousePos.y + camera.y - head.y;
  const dist = Math.hypot(dx, dy) || 1;

  const speedNow = speed * (boost ? 2 : 1) * (sprint ? 1.5 : 1);

  const newHead = {
    x: head.x + (dx / dist) * speedNow,
    y: head.y + (dy / dist) * speedNow,
  };

  // ❌ PAS DE COLLISION AVEC SOI

  // ✅ COLLISION AVEC BOTS
  bots.forEach((bot) => {
    if (!mathGod && checkCollision(newHead, bot.snake)) {
      gameOver = true;
    }
  });

  snake.unshift(newHead);

  // FOOD
  for (let i = food.length - 1; i >= 0; i--) {
    const f = food[i];
    if (Math.hypot(newHead.x - f.x, newHead.y - f.y) < 10) {
      food.splice(i, 1);
      snake.push({ ...snake[snake.length - 1] });
    }
  }

  snake.pop();
}

// =====================
// UPDATE BOTS
// =====================
function updateBots() {
  for (let i = bots.length - 1; i >= 0; i--) {
    const bot = bots[i];
    const head = bot.snake[0];

    // cible = joueur ou nourriture normale uniquement
    let target = snake[0];

    const normalFood = food.filter((f) => !f.isBotFood);
    normalFood.forEach((f) => {
      if (
        Math.hypot(f.x - head.x, f.y - head.y) <
        Math.hypot(target.x - head.x, target.y - head.y)
      ) {
        target = f;
      }
    });

    let dx = target.x - head.x;
    let dy = target.y - head.y;
    const dist = Math.hypot(dx, dy) || 1;
    dx /= dist;
    dy /= dist;

    bot.dir.x += dx * 0.02;
    bot.dir.y += dy * 0.02;

    const mag = Math.hypot(bot.dir.x, bot.dir.y) || 1;
    bot.dir.x /= mag;
    bot.dir.y /= mag;

    const newHead = {
      x: head.x + bot.dir.x * bot.speed,
      y: head.y + bot.dir.y * bot.speed,
    };

    if (checkCollision(newHead, snake)) {
      const foodCount = Math.min(5, bot.snake.length);
      for (let j = 0; j < foodCount; j++) {
        const part = bot.snake[Math.floor(Math.random() * bot.snake.length)];
        food.push({ x: part.x, y: part.y, isBotFood: true });
      }

      bots.splice(i, 1);
      bots.push(createBot()); // respawn bot
      continue;
    }

    bot.snake.unshift(newHead);
    if (bot.snake.length > 30) bot.snake.pop();
  }
}

// =====================
// LOOP
// =====================
function gameLoop(skin) {
  if (gameOver) {
    alert("💀 Game Over - Score: " + snake.length);
    location.reload();
    return;
  }

  drawBackground();
  updateSnake();
  updateBots();
  drawFood();

  drawSnake(
    snake,
    document.documentElement.dataset.mathSkin === "original"
      ? skin
      : [MathV7.color(skin[0]), skin[1]],
  );
  bots.forEach((b) => drawSnake(b.snake, b.skin));

  drawScore();

  camera.x = snake[0].x - canvas.width / 2;
  camera.y = snake[0].y - canvas.height / 2;

  spawnFood();

  confortJeu.animer(() => gameLoop(skin));
}

// =====================
// EVENTS
// =====================
window.addEventListener("mousemove", (e) => {
  mousePos.x = e.clientX;
  mousePos.y = e.clientY;
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Shift") {
    boost = true;
    MathV7.verifier();
  }
  if (e.code === "Space") {
    if (snake.length >= 15) {
      sprint = true;
      MathV7.verifier();
    }
  }
});

window.addEventListener("keyup", (e) => {
  if (e.key === "Shift") boost = false;
  if (e.code === "Space") sprint = false;
});

// =====================
// START
// =====================
startBtn.addEventListener("click", () => {
  const skin = skins[skinSelect.value];

  menu.style.display = "none";
  canvas.style.display = "block";

  initSnake();
  initBots();
  spawnFood();

  gameLoop(skin);
});

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "slitherio",
    ...objectifsJeux["slitherio"],
    modeBilan: () => (porte ? "Slalom" : "Classique"),
    mesures: (valeur) => [
      valeur,
      boost ? snake.length : 0,
      sprint ? snake.length : 0,
    ],
    defis: () => [
      boost && snake.length >= 15,
      sprint && snake.length >= 20,
      boost && snake.length >= 50,
      sprint && snake.length >= 100,
    ],
    actions: [
      {
        id: "length",
        label: "Longueur du serpent",
        default: 100,
        min: 5,
        max: 500,
      },
      { id: "speed", label: "Vitesse", default: 8, min: 2, max: 15 },
      { id: "god", label: "Basculer l’invincibilité" },
    ],
  },
  () => snake.length,
  {
    length: (v) => {
      if (!snake.length) throw Error("Lance une partie");
      while (snake.length < v) snake.push({ ...snake[snake.length - 1] });
      snake.length = v;
    },
    speed: (v) => {
      speed = v;
    },
    god: (v) => {
      mathGod = !mathGod;
    },
  },
);
canvas.style.touchAction = "none";
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch") {
    mousePos.x = e.clientX;
    mousePos.y = e.clientY;
  }
});
MathV7.choice(
  "Vitesse de base",
  ["Relax", "Normal", "Rapide"],
  1,
  (v) => (speed = [3, 5, 7][v]),
);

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
  mousePos.x=innerWidth*(.5+.45*(pressed.has(3)-pressed.has(1)));
  mousePos.y=innerHeight*(.5+.45*(pressed.has(2)-pressed.has(0)));
 }
 addEventListener("keydown",direction);addEventListener("keyup",direction);
 addEventListener("blur",()=>pressed.clear())
}
