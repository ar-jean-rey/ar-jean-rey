const collectionsJeu = {
  Fruits: ["🍓", "🍎", "🍌", "🍇", "🍊", "🍒"],
  Gemmes: ["💎", "🔶", "🟣", "🔷", "🟡", "🟢"],
  Espace: ["⭐", "🌙", "🪐", "☄️", "🌎", "🚀"],
};
for (const id of saisonsDisponibles)
  collectionsJeu[SEASONS[id].name] = Array.from(symbolesSaison[id]).slice(0, 6);
const choixJeu = Object.keys(collectionsJeu);
const collectionInitiale = terrainJeu ? SEASONS[saisonJeu].name : "Fruits";
let fruits = collectionsJeu[collectionInitiale];
const width = 8;
const targetScores = [
  100, 220, 380, 560, 780, 1050, 1350, 1700, 2100, 2550, 3050, 3600, 4200, 4850,
  5550, 6300, 7100, 7950, 8850, 9800, 10800, 11850, 13000, 14250, 16000,
];
const MAX_LEVEL = targetScores.length;

let board = [];
let firstCandy = null;
let score = 0;
let level = 1;
let isBusy = false;
let adminUnlocked = false;
let adminOpen = false;
let doublePoints = false;
let mathBoosters = 0,
  mathMoves = 0,
  mathCascade = 0;

function setBanner(msg) {
  document.getElementById("status-banner").textContent = msg || "";
}

function getTargetForLevel(lvl) {
  return targetScores[Math.max(0, Math.min(MAX_LEVEL - 1, lvl - 1))];
}

function startGame() {
  mathBoosters = 0;
  mathMoves = 0;
  mathCascade = 0;
  const pseudo = document.getElementById("pseudo").value.trim();
  if (!pseudo) {
    alert("Entrez un pseudo !");
    return;
  }
  document.getElementById("player-name").textContent = pseudo;
  document.getElementById("welcome").style.display = "none";
  document.getElementById("leaderboard").style.display = "none";
  document.getElementById("game").style.display = "flex";
  score = 0;
  level = 1;
  isBusy = false;
  firstCandy = null;
  setBanner("");
  updateInfo();
  createBoard();
}

function updateInfo() {
  document.getElementById("score").textContent = "Score: " + score;
  document.getElementById("level").textContent =
    "Niveau: " + level + " / " + MAX_LEVEL;
  document.getElementById("target").textContent =
    "Objectif: " + getTargetForLevel(level);
}

function randomFruit() {
  return fruits[Math.floor(Math.random() * fruits.length)];
}

function createBoard() {
  const boardDiv = document.getElementById("board");
  boardDiv.innerHTML = "";
  board = [];
  firstCandy = null;
  for (let i = 0; i < width * width; i++) {
    const candy = document.createElement("div");
    const fruit = randomFruit();
    candy.classList.add("candy");
    const marquer = () => {
      candy.dataset.marque = candy.dataset.fruit
        ? String(fruits.indexOf(candy.dataset.fruit) + 1)
        : "";
    };
    new MutationObserver(marquer).observe(candy, {
      attributes: true,
      attributeFilter: ["data-fruit"],
    });
    candy.setAttribute("data-id", i);
    candy.dataset.fruit = fruit;
    candy.textContent = fruit;
    candy.addEventListener("click", selectCandy);
    boardDiv.appendChild(candy);
    board.push(candy);
  }
}

function selectCandy(e) {
  if (isBusy || adminOpen) return;
  const candy = e.currentTarget;
  if (!firstCandy) {
    firstCandy = candy;
    candy.classList.add("selected");
    return;
  }
  if (firstCandy === candy) {
    firstCandy.classList.remove("selected");
    firstCandy = null;
    return;
  }
  if (isAdjacent(firstCandy, candy)) {
    const c1 = firstCandy;
    const c2 = candy;
    firstCandy.classList.remove("selected");
    firstCandy = null;
    isBusy = true;
    mathCascade = 0;
    swapCandies(c1, c2);
    setTimeout(() => {
      const matched = checkMatches(false);
      if (matched) {
        mathMoves++;
        MathV7.notice(mathMoves + " coups – " + mathBoosters + " boosters");
      }
      if (!matched) {
        swapCandies(c1, c2);
        isBusy = false;
      }
    }, 180);
  } else {
    firstCandy.classList.remove("selected");
    firstCandy = candy;
    candy.classList.add("selected");
  }
}

function isAdjacent(c1, c2) {
  const id1 = parseInt(c1.getAttribute("data-id"), 10);
  const id2 = parseInt(c2.getAttribute("data-id"), 10);
  const r1 = Math.floor(id1 / width);
  const cPos1 = id1 % width;
  const r2 = Math.floor(id2 / width);
  const cPos2 = id2 % width;
  return Math.abs(r1 - r2) + Math.abs(cPos1 - cPos2) === 1;
}

function swapCandies(c1, c2) {
  const fruit1 = c1.dataset.fruit;
  const fruit2 = c2.dataset.fruit;
  c1.dataset.fruit = fruit2;
  c2.dataset.fruit = fruit1;
  c1.textContent = fruit2;
  c2.textContent = fruit1;
}

function advanceLevelIfNeeded() {
  const goal = getTargetForLevel(level);
  if (score >= goal) {
    if (level < MAX_LEVEL) {
      setBanner(
        "Niveau " + level + " réussi ! Passage au niveau " + (level + 1) + ".",
      );
      level++;
      updateInfo();
      createBoard();
    } else {
      alert("Bravo ! Vous avez terminé les " + MAX_LEVEL + " niveaux !");
      saveScore();
      resetGame();
      return true;
    }
  }
  return false;
}

function checkMatches(fromCascade = true) {
  let anyMatch = false;
  const toClear = new Set();

  for (let row = 0; row < width; row++) {
    for (let col = 0; col < width - 2; col++) {
      const idx = row * width + col;
      const f1 = board[idx].dataset.fruit;
      const f2 = board[idx + 1].dataset.fruit;
      const f3 = board[idx + 2].dataset.fruit;
      if (f1 && f1 === f2 && f2 === f3) {
        toClear.add(idx);
        toClear.add(idx + 1);
        toClear.add(idx + 2);
        anyMatch = true;
      }
    }
  }

  for (let col = 0; col < width; col++) {
    for (let row = 0; row < width - 2; row++) {
      const idx = row * width + col;
      const f1 = board[idx].dataset.fruit;
      const f2 = board[idx + width].dataset.fruit;
      const f3 = board[idx + 2 * width].dataset.fruit;
      if (f1 && f1 === f2 && f2 === f3) {
        toClear.add(idx);
        toClear.add(idx + width);
        toClear.add(idx + 2 * width);
        anyMatch = true;
      }
    }
  }

  if (anyMatch) {
    mathCascade++;
    MathV7.verifier();
    if (toClear.size >= 4 && !fromCascade) mathBoosters++;
    const pts =
      toClear.size * 5 * Math.min(4, mathCascade) * (doublePoints ? 2 : 1);
    score += pts;
    toClear.forEach((i) => {
      board[i].dataset.fruit = "";
      board[i].textContent = "";
    });
    updateInfo();
    const finishedAll = advanceLevelIfNeeded();
    if (finishedAll) {
      isBusy = false;
      return true;
    }
    dropCandies();
    return true;
  }

  if (fromCascade) {
    isBusy = false;
  }
  return false;
}

let embranchements = false;
MathV7.option("Gravité alternée", () => {
  embranchements = !embranchements;
  MathV7.notice(
    embranchements ? "Les fruits bifurquent au centre" : "Chute verticale",
  );
});
function dropCandies() {
  if (embranchements) {
    for (let ligne = width - 1; ligne > 0; ligne--) {
      const sens = ligne % 2 ? 1 : -1;
      for (let col = 0; col < width; col++) {
        const cible = board[ligne * width + col];
        if (cible.dataset.fruit || col + sens < 0 || col + sens >= width)
          continue;
        const source = board[(ligne - 1) * width + col + sens];
        if (!source.dataset.fruit) continue;
        cible.textContent = cible.dataset.fruit = source.dataset.fruit;
        source.textContent = source.dataset.fruit = "";
      }
    }
  }
  for (let col = 0; col < width; col++) {
    for (let row = width - 1; row >= 0; row--) {
      const idx = row * width + col;
      if (!board[idx].dataset.fruit) {
        let found = false;
        for (let k = row - 1; k >= 0; k--) {
          const idxAbove = k * width + col;
          if (board[idxAbove].dataset.fruit) {
            board[idx].dataset.fruit = board[idxAbove].dataset.fruit;
            board[idx].textContent = board[idxAbove].textContent;
            board[idxAbove].dataset.fruit = "";
            board[idxAbove].textContent = "";
            found = true;
            break;
          }
        }
        if (!found) {
          const fruit = randomFruit();
          board[idx].dataset.fruit = fruit;
          board[idx].textContent = fruit;
        }
      }
    }
  }
  setTimeout(() => {
    checkMatches(true);
  }, 180);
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
              <span class="badge">Accès Admin</span>
              <h3>Code Admin</h3>
              <p class="hint">Entre le code pour ouvrir les options admin.</p>
              <input id="adminCodeInput" type="password" placeholder="Code..." autocomplete="off" />
              <div>
                <button class="on" onclick="submitAdminCode()">Valider</button>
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
              <span class="badge">Admin Actif</span>
              <h3>Panneau Admin</h3>
              <p class="hint">Raccourci : touche <b>I</b></p>
              <div>
                <button class="admin-btn" onclick="adminAddScore(500)">+500 Score</button>
                <button class="admin-btn" onclick="adminNextLevel()">Niveau suivant</button>
                <button class="admin-btn ${
                  doublePoints ? "on" : ""
                }" onclick="adminToggleDouble()">x2 Points : ${
                  doublePoints ? "ON" : "OFF"
                }</button>
                <button class="admin-btn" onclick="adminLock()">Verrouiller</button>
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
    setBanner("Mode Admin débloqué.");
    renderAdminModal();
  } else {
    alert("Code incorrect.");
  }
}

function adminLock() {
  adminUnlocked = false;
  doublePoints = false;
  setBanner("Mode Admin verrouillé.");
  renderAdminModal();
}

function adminAddScore(pts) {
  score += pts;
  updateInfo();
  setBanner("Admin : +" + pts + " points.");
  advanceLevelIfNeeded();
}

function adminNextLevel() {
  if (level < MAX_LEVEL) {
    level++;
    score = Math.max(score, getTargetForLevel(level - 1));
    updateInfo();
    createBoard();
    setBanner("Admin : passage direct au niveau " + level + ".");
    renderAdminModal();
  } else {
    setBanner("Déjà au niveau maximum (" + MAX_LEVEL + ").");
  }
}

function adminToggleDouble() {
  doublePoints = !doublePoints;
  setBanner(
    "Admin : x2 points " + (doublePoints ? "activé" : "désactivé") + ".",
  );
  renderAdminModal();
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
  } else if (e.key === "Escape" && adminOpen) {
    closeAdminModal();
  }
});

function saveScore() {
  const pseudo = document.getElementById("player-name").textContent || "Joueur";
  const scores = JSON.parse(stockageJeux.getItem("candyScores")) || [];
  scores.push({ name: pseudo, score: score });
  scores.sort((a, b) => b.score - a.score);
  stockageJeux.setItem("candyScores", JSON.stringify(scores.slice(0, 10)));
}

function showLeaderboard() {
  document.getElementById("game").style.display = "none";
  document.getElementById("welcome").style.display = "none";
  document.getElementById("leaderboard").style.display = "flex";
  const scoresList = document.getElementById("scores-list");
  scoresList.innerHTML = "";
  const scores = JSON.parse(stockageJeux.getItem("candyScores")) || [];
  if (scores.length === 0) {
    const li = document.createElement("li");
    li.innerHTML = "<span>Aucun score enregistré</span><span>—</span>";
    scoresList.appendChild(li);
    return;
  }
  scores.forEach((s, index) => {
    const li = document.createElement("li");
    const player = document.createElement("span");
    const points = document.createElement("span");
    player.textContent = "#" + (index + 1) + " " + s.name;
    points.textContent = s.score;
    li.append(player, points);
    scoresList.appendChild(li);
  });
}

function backToGame() {
  document.getElementById("leaderboard").style.display = "none";
  if (document.getElementById("player-name").textContent) {
    document.getElementById("game").style.display = "flex";
  } else {
    document.getElementById("welcome").style.display = "flex";
  }
}

function resetGame() {
  document.getElementById("game").style.display = "none";
  document.getElementById("leaderboard").style.display = "none";
  document.getElementById("welcome").style.display = "flex";
  document.getElementById("pseudo").value = "";
  setBanner("");
}

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "candy-crush",
    ...objectifsJeux["candy-crush"],
    modeBilan: () => (embranchements ? "Bifurcations" : "Vertical"),
    mesures: (valeur) => [valeur, mathMoves, mathCascade >= 2 ? score : 0],
    defis: () => [
      mathMoves >= 4,
      mathCascade >= 2,
      level >= 2,
      mathCascade >= 3,
    ],
    actions: [
      {
        id: "score",
        label: "Fixer le score",
        default: 1000,
        min: 0,
        max: 1000000,
      },
      { id: "next", label: "Niveau suivant" },
      { id: "double", label: "Points doubles" },
    ],
  },
  () => score,
  {
    score: (v) => {
      score = v;
      updateInfo();
      advanceLevelIfNeeded();
    },
    next: (v) => {
      if (isBusy) throw Error("Attends la fin du mouvement");
      adminNextLevel();
    },
    double: (v) => {
      doublePoints = !doublePoints;
    },
  },
);
MathV7.option("Booster : effacer la ligne sélectionnée", () => {
  if (isBusy || !firstCandy || mathBoosters < 1)
    throw Error(
      "Aligne au moins 4 bonbons pour gagner un booster, puis sélectionne une case.",
    );
  const row = Math.floor(Number(firstCandy.dataset.id) / width);
  firstCandy.classList.remove("selected");
  firstCandy = null;
  mathBoosters--;
  mathCascade = 0;
  isBusy = true;
  for (let i = row * width; i < (row + 1) * width; i++) {
    board[i].dataset.fruit = "";
    board[i].textContent = "";
  }
  score += 40;
  updateInfo();
  dropCandies();
  MathV7.notice(mathBoosters + " boosters restants");
});
MathV7.option("Nouvelle grille (sans changer le score)", () => {
  if (isBusy || !board.length) throw Error("Attends la fin du mouvement");
  createBoard();
});
MathV7.choice(
  "Formes des bonbons",
  choixJeu,
  choixJeu.indexOf(collectionInitiale),
  (v) => {
    if (isBusy) throw Error("Attends la fin du mouvement");
    fruits = collectionsJeu[choixJeu[v]];
    if (board.length) createBoard();
  },
);
