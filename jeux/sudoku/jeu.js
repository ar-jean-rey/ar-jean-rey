const menuEl = document.getElementById("menu");
const gameEl = document.getElementById("game");
const pseudoInput = document.getElementById("pseudo-input");
const pseudoBtn = document.getElementById("pseudo-btn");
const startBtn = document.getElementById("start-btn");
const pseudoNameEl = document.getElementById("pseudo-name");
const levelEl = document.getElementById("level");
const livesEl = document.getElementById("lives");
const statusMsgEl = document.getElementById("status-msg");
const gridEl = document.getElementById("sudoku-grid");
const numpadEl = document.getElementById("numpad");
const checkBtn = document.getElementById("check-btn");
const nextBtn = document.getElementById("next-btn");
const menuBtn = document.getElementById("menu-btn");

let playerPseudo = "";
let level = 1;
let lives = 3;
let solution = [];
let puzzle = [];
let current = [];
let selectedIdx = null;
let levelSolved = false;

let adminUnlocked = false;
let adminOpen = false;

function setStatus(msg) {
  statusMsgEl.textContent = msg || "";
}

function shuffle(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSolvedBoard() {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0));
  const nums = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  function isSafe(r, c, val) {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === val || board[i][c] === val) return false;
    }
    const br = Math.floor(r / 3) * 3;
    const bc = Math.floor(c / 3) * 3;
    for (let r2 = br; r2 < br + 3; r2++) {
      for (let c2 = bc; c2 < bc + 3; c2++) {
        if (board[r2][c2] === val) return false;
      }
    }
    return true;
  }

  function fill(pos) {
    if (pos === 81) return true;
    const r = Math.floor(pos / 9);
    const c = pos % 9;
    const candidates = shuffle(nums);
    for (const val of candidates) {
      if (isSafe(r, c, val)) {
        board[r][c] = val;
        if (fill(pos + 1)) return true;
        board[r][c] = 0;
      }
    }
    return false;
  }

  fill(0);
  return board;
}

let candidats,
  crayon = false;
const crayonBtn = document.createElement("button");
crayonBtn.textContent = "Notes au crayon";
crayonBtn.onclick = () => {
  crayon = !crayon;
  crayonBtn.textContent = crayon ? "Revenir aux réponses" : "Notes au crayon";
  crayonBtn.setAttribute("aria-pressed", crayon);
};
gridEl.before(crayonBtn);
function buildLevel(lvl) {
  candidats = Array.from({ length: 81 }, () => new Set());
  level = lvl;
  levelSolved = false;
  solution = generateSolvedBoard();
  const holes = Math.min(56, 30 + (lvl - 1) * 3);
  puzzle = solution.map((row) => row.slice());
  const positions = shuffle(Array.from({ length: 81 }, (_, i) => i));

  for (let i = 0; i < holes; i++) {
    const idx = positions[i];
    const r = Math.floor(idx / 9);
    const c = idx % 9;
    puzzle[r][c] = 0;
  }

  current = puzzle.map((row) => row.slice());
  selectedIdx = null;
  setStatus("");
  updateHud();
  renderGrid();
}

function updateHud() {
  pseudoNameEl.textContent = playerPseudo || "Joueur";
  levelEl.textContent = "Niveau: " + level;
  livesEl.textContent = "Vies: " + lives;
}

function renderGrid() {
  gridEl.innerHTML = "";
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const idx = r * 9 + c;
      const cell = document.createElement("div");
      cell.classList.add("cell");
      const isFixed = puzzle[r][c] !== 0;
      const val = current[r][c];
      if (isFixed) {
        cell.classList.add("fixed");
        cell.textContent = String(puzzle[r][c]);
      } else if (val !== 0) {
        cell.textContent = String(val);
      }
      if (!val && candidats[idx].size) {
        cell.textContent = [...candidats[idx]].sort().join(" ");
        cell.style.cssText =
          "font-size:10px;overflow-wrap:anywhere;line-height:1";
      }
      cell.tabIndex = 0;
      cell.setAttribute(
        "aria-label",
        "Ligne " +
          (r + 1) +
          ", colonne " +
          (c + 1) +
          ", " +
          (cell.textContent || "vide"),
      );
      cell.onkeydown = (e) => {
        if (e.key === "Enter") cell.click();
      };
      if (selectedIdx === idx) {
        cell.classList.add("selected");
      }
      cell.addEventListener("click", () => {
        if (adminOpen) return;
        selectedIdx = idx;
        renderGrid();
      });
      gridEl.appendChild(cell);
    }
  }
}

function renderNumpad() {
  numpadEl.innerHTML = "";
  for (let n = 1; n <= 9; n++) {
    const b = document.createElement("button");
    b.textContent = String(n);
    b.onclick = () => placeNumber(n);
    numpadEl.appendChild(b);
  }
  const clr = document.createElement("button");
  clr.textContent = "Effacer";
  clr.onclick = () => placeNumber(0);
  numpadEl.appendChild(clr);
}

function placeNumber(num) {
  if (selectedIdx === null || levelSolved || adminOpen) return;
  const r = Math.floor(selectedIdx / 9);
  const c = selectedIdx % 9;
  if (puzzle[r][c] !== 0) return;
  const liste = candidats[selectedIdx];
  if (crayon && num && !current[r][c]) {
    if (liste.has(num)) liste.delete(num);
    else liste.add(num);
    renderGrid();
    return;
  }
  liste.clear();
  current[r][c] = num;
  if (num === solution[r][c])
    candidats.forEach((s, i) => {
      const y = Math.floor(i / 9),
        x = i % 9;
      if (
        r === y ||
        c === x ||
        (Math.floor(r / 3) === Math.floor(y / 3) &&
          Math.floor(c / 3) === Math.floor(x / 3))
      )
        s.delete(num);
    });
  setStatus("");
  renderGrid();
}

function checkBoard() {
  if (levelSolved || adminOpen) return;
  const cells = gridEl.querySelectorAll(".cell");
  let errors = 0;
  let incomplete = 0;

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const idx = r * 9 + c;
      const el = cells[idx];
      el.classList.remove("wrong", "ok");
      if (puzzle[r][c] !== 0) continue;
      const val = current[r][c];
      if (val === 0) {
        incomplete++;
      } else if (val !== solution[r][c]) {
        errors++;
        el.classList.add("wrong");
      } else {
        el.classList.add("ok");
      }
    }
  }

  if (errors > 0) {
    lives = Math.max(0, lives - 1);
    updateHud();
    setStatus(errors + " case(s) incorrecte(s).");
    if (lives <= 0) {
      lives = 3;
      updateHud();
      setStatus("Plus de vies — nouvelle grille.");
      buildLevel(level);
    }
    return;
  }

  if (incomplete > 0) {
    setStatus("Aucune erreur, il reste " + incomplete + " case(s) vide(s).");
    return;
  }

  levelSolved = true;
  setStatus("Niveau " + level + " réussi !");
}

pseudoBtn.addEventListener("click", () => {
  const val = pseudoInput.value.trim();
  if (!val) {
    pseudoInput.focus();
    return;
  }
  playerPseudo = val;
  startBtn.classList.remove("hidden");
});

pseudoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    pseudoBtn.click();
  }
});

startBtn.addEventListener("click", () => {
  lives = 3;
  menuEl.classList.add("hidden");
  gameEl.classList.remove("hidden");
  buildLevel(1);
});

checkBtn.addEventListener("click", checkBoard);

nextBtn.addEventListener("click", () => {
  buildLevel(level + 1);
});

menuBtn.addEventListener("click", () => {
  gameEl.classList.add("hidden");
  menuEl.classList.remove("hidden");
});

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
    modal.innerHTML = `
            <div class="modal-card">
              <h3>Options</h3>
              <div>
                <button onclick="adminRevealCell()">1 Case</button>
                <button onclick="adminSolveAll()">Résoudre</button>
                <button onclick="adminAddLife()">+1 Vie</button>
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
  renderAdminModal();
}

function adminRevealCell() {
  if (!solution.length) return;
  if (selectedIdx !== null) {
    const r = Math.floor(selectedIdx / 9);
    const c = selectedIdx % 9;
    current[r][c] = solution[r][c];
    renderGrid();
    return;
  }
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (current[r][c] !== solution[r][c]) {
        current[r][c] = solution[r][c];
        renderGrid();
        return;
      }
    }
  }
}

function adminSolveAll() {
  if (!solution.length) return;
  current = solution.map((row) => row.slice());
  levelSolved = true;
  setStatus("Niveau " + level + " réussi !");
  renderGrid();
  closeAdminModal();
}

function adminAddLife() {
  lives++;
  updateHud();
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

  if (gameEl.classList.contains("hidden") || adminOpen) return;

  if (e.key >= "1" && e.key <= "9") {
    placeNumber(Number(e.key));
  } else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") {
    placeNumber(0);
  } else if (selectedIdx !== null) {
    let r = Math.floor(selectedIdx / 9);
    let c = selectedIdx % 9;
    if (e.key === "ArrowUp") r = (r + 8) % 9;
    else if (e.key === "ArrowDown") r = (r + 1) % 9;
    else if (e.key === "ArrowLeft") c = (c + 8) % 9;
    else if (e.key === "ArrowRight") c = (c + 1) % 9;
    else return;
    e.preventDefault();
    selectedIdx = r * 9 + c;
    renderGrid();
  }
});

renderNumpad();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "sudoku",
    ...objectifsJeux["sudoku"],
    modeBilan: () => "Niveau " + level,
    mesures: (valeur) => [
      current
        .flat()
        .filter((v, i) => v && !puzzle.flat()[i] && v === solution.flat()[i])
        .length,
      current.filter((r, i) => r.every((v, j) => v === solution[i][j])).length,
      current.filter((_, i) => current.every((r, j) => r[i] === solution[j][i]))
        .length,
    ],
    defis: () => [
      current.some((r, i) =>
        r.some((v, j) => !puzzle[i][j] && v === solution[i][j]),
      ),
      current.some(
        (r, i) =>
          r.every((v, j) => v === solution[i][j]) && puzzle[i].includes(0),
      ),
      levelSolved && lives >= 2,
      levelSolved && lives === 3,
    ],
    actions: [
      { id: "lives", label: "Vies", default: 10, min: 1, max: 99 },
      { id: "reveal", label: "Révéler une case sélectionnée" },
      { id: "solve", label: "Résoudre la grille" },
    ],
  },
  () => {
    const libres = puzzle.flat().filter((v) => !v).length;
    const corrects = current.reduce(
      (n, r, i) =>
        n + r.filter((v, j) => !puzzle[i][j] && v === solution[i][j]).length,
      0,
    );
    return (
      (level - 1) * 100 +
      (levelSolved
        ? 100
        : libres
          ? Math.min(99, Math.floor((100 * corrects) / libres))
          : 0)
    );
  },
  {
    lives: (v) => {
      lives = v;
      updateHud();
    },
    reveal: (v) => {
      adminRevealCell();
    },
    solve: (v) => {
      adminSolveAll();
    },
  },
);
let mathHintLevel = 0;
MathV7.option("Indice (1 par niveau)", () => {
  if (!solution.length || levelSolved || mathHintLevel === level)
    throw Error("Indice indisponible");
  if (
    selectedIdx === null ||
    puzzle[Math.floor(selectedIdx / 9)]?.[selectedIdx % 9]
  )
    throw Error("Sélectionne une case vide");
  adminRevealCell();
  mathHintLevel = level;
});
