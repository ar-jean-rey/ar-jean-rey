const SIZE = 8;
const BLOCK_COLORS = [
  "#8b5cf6",
  "#a855f7",
  "#ec4899",
  "#38bdf8",
  "#facc15",
  "#22c55e",
];

const SHAPES = [
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [1, 1, 1],
    [0, 1, 0],
  ],
  [
    [1, 0],
    [1, 0],
    [1, 1],
  ],
  [
    [0, 1],
    [0, 1],
    [1, 1],
  ],
  [
    [1, 1, 0],
    [0, 1, 1],
  ],
  [
    [0, 1, 1],
    [1, 1, 0],
  ],
];

const menuEl = document.getElementById("menu");
const gameEl = document.getElementById("game");
const playBtn = document.getElementById("playBtn");
const rotateBtn = document.getElementById("rotateBtn");
const restartBtn = document.getElementById("restart");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("bestScore");
const gridEl = document.getElementById("grid");
const piecesEl = document.getElementById("pieces");
const gameOverMsgEl = document.getElementById("gameOverMsg");

let board = [];
let dockPieces = [];
let selectedPieceIdx = null;
let hoverCell = null;
let score = 0;
let bestScore = 0;
try {
  bestScore = Number(stockageJeux.getItem("blockBlastVioletBest")) || 0;
} catch (error) {
  MathV7.storageError(error, "read");
}
let isGameOver = false;
let cellElements = [];

let mathHistory = [],
  mathCombo = 0;
let adminUnlocked = false;
let adminOpen = false;

function syncScoresUI() {
  scoreEl.textContent = "Score : " + score;
  if (score > bestScore) {
    bestScore = score;
    try {
      if (!MathV7.isTest())
        stockageJeux.setItem("blockBlastVioletBest", String(bestScore));
    } catch (error) {
      MathV7.storageError(error, "write");
    }
  }
  bestScoreEl.textContent = "Record : " + bestScore;
}

function rotateMatrixCW(mat) {
  const rows = mat.length;
  const cols = mat[0].length;
  const out = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out[c][rows - 1 - r] = mat[r][c];
    }
  }
  return out;
}

function createPiece() {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)].map((r) =>
    r.slice(),
  );
  const color = BLOCK_COLORS[Math.floor(Math.random() * BLOCK_COLORS.length)];
  return { shape, color, used: false };
}

function refillDockIfNeeded() {
  if (dockPieces.length === 0 || dockPieces.every((p) => p.used)) {
    dockPieces = [createPiece(), createPiece(), createPiece()];
    const firstUnused = dockPieces.findIndex((p) => !p.used);
    selectedPieceIdx = firstUnused >= 0 ? firstUnused : null;
  }
}

function canPlaceAt(shape, startR, startC) {
  const rows = shape.length;
  const cols = shape[0].length;
  if (
    startR < 0 ||
    startC < 0 ||
    startR + rows > SIZE ||
    startC + cols > SIZE
  ) {
    return false;
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (shape[r][c] && board[startR + r][startC + c]) {
        return false;
      }
    }
  }
  return true;
}

function findSnapPlacement(shape, targetR, targetC) {
  if (!targetR && targetR !== 0) return null;
  if (!targetC && targetC !== 0) return null;

  const offsets = [
    [0, 0],
    [-Math.floor(shape.length / 2), -Math.floor(shape[0].length / 2)],
  ];
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      offsets.push([dr, dc]);
    }
  }

  let best = null;
  let bestDist = Infinity;
  for (const [dr, dc] of offsets) {
    const r = targetR + dr;
    const c = targetC + dc;
    if (canPlaceAt(shape, r, c)) {
      const d = Math.hypot(dr, dc);
      if (d < bestDist) {
        bestDist = d;
        best = { r, c };
      }
    }
  }
  return best;
}

function hasAnyValidMove() {
  for (const p of dockPieces) {
    if (p.used) continue;
    let testShape = p.shape.map((row) => row.slice());
    for (let rot = 0; rot < 4; rot++) {
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (canPlaceAt(testShape, r, c)) return true;
        }
      }
      testShape = rotateMatrixCW(testShape);
    }
  }
  return false;
}

function clearCompletedLines() {
  const fullRows = [];
  const fullCols = [];

  for (let r = 0; r < SIZE; r++) {
    if (board[r].every((cell) => Boolean(cell))) {
      fullRows.push(r);
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let full = true;
    for (let r = 0; r < SIZE; r++) {
      if (!board[r][c]) {
        full = false;
        break;
      }
    }
    if (full) fullCols.push(c);
  }

  let clearedCells = 0;
  for (const r of fullRows) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c]) clearedCells++;
      board[r][c] = null;
    }
  }
  for (const c of fullCols) {
    for (let r = 0; r < SIZE; r++) {
      if (board[r][c]) clearedCells++;
      board[r][c] = null;
    }
  }

  const linesCount = fullRows.length + fullCols.length;
  if (linesCount > 0) {
    mathCombo++;
    MathV7.verifier();
    score +=
      linesCount * 50 + clearedCells * 5 + Math.max(0, mathCombo - 1) * 25;
    MathV7.notice("Combo ×" + mathCombo);
    syncScoresUI();
  } else mathCombo = 0;
}

function placePieceAt(r, c) {
  if (isGameOver || adminOpen) return;
  if (selectedPieceIdx === null) {
    const first = dockPieces.findIndex((p) => !p.used);
    if (first >= 0) selectedPieceIdx = first;
  }
  if (selectedPieceIdx === null) return;
  const piece = dockPieces[selectedPieceIdx];
  if (!piece || piece.used) return;

  const snap = findSnapPlacement(piece.shape, r, c);
  if (!snap) return;
  mathHistory.push({
    board: board.map((r) => r.slice()),
    dock: JSON.parse(JSON.stringify(dockPieces)),
    score,
    selectedPieceIdx,
    mathCombo,
  });
  if (mathHistory.length > 20) mathHistory.shift();
  let placedCount = 0;
  for (let sr = 0; sr < piece.shape.length; sr++) {
    for (let sc = 0; sc < piece.shape[0].length; sc++) {
      if (piece.shape[sr][sc]) {
        board[snap.r + sr][snap.c + sc] = piece.color;
        placedCount++;
      }
    }
  }

  piece.used = true;
  score += placedCount * 10;
  syncScoresUI();
  clearCompletedLines();
  refillDockIfNeeded();

  const nextIdx = dockPieces.findIndex((p) => !p.used);
  selectedPieceIdx = nextIdx >= 0 ? nextIdx : null;

  if (!hasAnyValidMove()) {
    isGameOver = true;
    gameOverMsgEl.textContent = "Aucune pièce ne peut être placée.";
  }

  paintGridCells();
  renderDock();
}

function initGridDom() {
  gridEl.innerHTML = "";
  cellElements = [];

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const div = document.createElement("div");
      div.className = "cell";
      div.addEventListener("mouseenter", () => {
        hoverCell = { r, c };
        paintGridCells();
      });
      div.addEventListener("mouseleave", () => {
        hoverCell = null;
        paintGridCells();
      });
      div.addEventListener("click", () => {
        placePieceAt(r, c);
      });
      gridEl.appendChild(div);
      cellElements.push(div);
    }
  }
}

function paintGridCells() {
  if (cellElements.length !== SIZE * SIZE) {
    initGridDom();
  }

  const previewMap = new Map();
  if (!isGameOver && selectedPieceIdx !== null && hoverCell) {
    const piece = dockPieces[selectedPieceIdx];
    if (piece && !piece.used) {
      const snap = findSnapPlacement(piece.shape, hoverCell.r, hoverCell.c);
      if (snap) {
        for (let sr = 0; sr < piece.shape.length; sr++) {
          for (let sc = 0; sc < piece.shape[0].length; sc++) {
            if (piece.shape[sr][sc]) {
              previewMap.set(snap.r + sr + "," + (snap.c + sc), {
                cls: "preview",
                color: piece.color,
              });
            }
          }
        }
      } else {
        const baseR = hoverCell.r - Math.floor(piece.shape.length / 2);
        const baseC = hoverCell.c - Math.floor(piece.shape[0].length / 2);
        for (let sr = 0; sr < piece.shape.length; sr++) {
          for (let sc = 0; sc < piece.shape[0].length; sc++) {
            if (piece.shape[sr][sc]) {
              const tr = baseR + sr;
              const tc = baseC + sc;
              if (tr >= 0 && tr < SIZE && tc >= 0 && tc < SIZE) {
                previewMap.set(tr + "," + tc, {
                  cls: "preview-invalid",
                  color: null,
                });
              }
            }
          }
        }
      }
    }
  }

  const occupe = (r, c) =>
    board[r][c] || previewMap.get(r + "," + c)?.cls === "preview";
  const rangs = board.map((ligne, r) => ligne.every((_, c) => occupe(r, c)));
  const colonnes = board.map((_, c) => board.every((_, r) => occupe(r, c)));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const idx = r * SIZE + c;
      const el = cellElements[idx];
      el.style.outline =
        previewMap.size && (rangs[r] || colonnes[c]) ? "2px solid white" : "";
      el.style.outlineOffset = "-3px";
      el.className = "cell";
      const col = board[r][c];
      el.dataset.marque = col ? String(BLOCK_COLORS.indexOf(col) + 1) : "";
      if (col) {
        el.style.background = col;
        el.style.borderColor = "rgba(255,255,255,0.22)";
      } else {
        el.style.background = "";
        el.style.borderColor = "";
      }

      const pv = previewMap.get(r + "," + c);
      if (pv) {
        el.classList.add(pv.cls);
        if (pv.color && !col) {
          el.style.background = pv.color;
        }
      }
    }
  }
}

function renderDock() {
  piecesEl.innerHTML = "";
  dockPieces.forEach((p, idx) => {
    const slot = document.createElement("div");
    slot.className = "piece-slot";
    if (p.used) slot.classList.add("used");
    if (selectedPieceIdx === idx && !p.used) slot.classList.add("selected");

    const pGrid = document.createElement("div");
    pGrid.className = "piece-grid";
    pGrid.style.gridTemplateColumns = `repeat(${p.shape[0].length}, 15px)`;

    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[0].length; c++) {
        const pc = document.createElement("div");
        pc.className = "p-cell";
        if (p.shape[r][c]) {
          pc.style.background = p.color;
        } else {
          pc.classList.add("empty");
        }
        pGrid.appendChild(pc);
      }
    }

    slot.appendChild(pGrid);
    slot.addEventListener("click", () => {
      if (p.used || adminOpen) return;
      selectedPieceIdx = idx;
      renderDock();
      paintGridCells();
    });
    piecesEl.appendChild(slot);
  });
}

rotateBtn.addEventListener("click", () => {
  if (selectedPieceIdx === null || isGameOver || adminOpen) return;
  const piece = dockPieces[selectedPieceIdx];
  if (!piece || piece.used) return;
  piece.shape = rotateMatrixCW(piece.shape);
  renderDock();
  paintGridCells();
});

function startNewGame() {
  mathHistory = [];
  mathCombo = 0;
  board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  if (terrainJeu) {
    const index = ordreUnivers.indexOf(saisonJeu);
    const ligne = Math.floor(index / 3);
    const colonne = index % 3;
    for (const r of [ligne, SIZE - 1 - ligne]) {
      for (const c of [colonne, SIZE - 1 - colonne])
        board[r][c] = SEASONS[saisonJeu].accent;
    }
  }
  score = 0;
  isGameOver = false;
  hoverCell = null;
  gameOverMsgEl.textContent = "";
  dockPieces = [createPiece(), createPiece(), createPiece()];
  selectedPieceIdx = 0;
  syncScoresUI();
  initGridDom();
  paintGridCells();
  renderDock();
}

playBtn.addEventListener("click", () => {
  menuEl.classList.add("hidden");
  gameEl.classList.remove("hidden");
  startNewGame();
});

restartBtn.addEventListener("click", startNewGame);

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
                <button onclick="adminAddScore(250)">+250</button>
                <button onclick="adminClearBoard()">Vider</button>
                <button onclick="adminNewPieces()">Pièces</button>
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

function adminAddScore(pts) {
  score += pts;
  syncScoresUI();
}

function adminClearBoard() {
  board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  isGameOver = false;
  gameOverMsgEl.textContent = "";
  paintGridCells();
}

function adminNewPieces() {
  dockPieces = [createPiece(), createPiece(), createPiece()];
  selectedPieceIdx = 0;
  isGameOver = false;
  gameOverMsgEl.textContent = "";
  renderDock();
  paintGridCells();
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

syncScoresUI();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "block-blast",
    ...objectifsJeux["block-blast"],
    mesures: (valeur) => [
      valeur,
      board.flat().filter(Boolean).length,
      mathCombo > 0 ? score : 0,
    ],
    defis: () => [
      board.flat().filter(Boolean).length >= 12,
      mathCombo >= 1,
      mathCombo >= 2,
      mathCombo >= 3,
    ],
    actions: [
      {
        id: "score",
        label: "Fixer le score",
        default: 1000,
        min: 0,
        max: 1000000,
      },
      { id: "clear", label: "Vider le plateau" },
      { id: "pieces", label: "Nouvelles pièces" },
    ],
  },
  () => score,
  {
    score: (v) => {
      score = v;
      syncScoresUI();
    },
    clear: (v) => {
      if (!board.length) throw Error("Lance une partie");
      adminClearBoard();
    },
    pieces: (v) => {
      adminNewPieces();
    },
  },
);
MathV7.option("Annuler le dernier bloc", () => {
  const p = mathHistory.pop();
  if (!p) return;
  board = p.board;
  dockPieces = p.dock;
  score = p.score;
  selectedPieceIdx = p.selectedPieceIdx;
  mathCombo = p.mathCombo;
  isGameOver = false;
  gameOverMsgEl.textContent = "";
  paintGridCells();
  renderDock();
  syncScoresUI();
});
let mathReroll = false;
MathV7.option("Changer les pièces (1 fois par page)", () => {
  if (mathReroll || !board.length || isGameOver)
    throw Error("Option indisponible");
  adminNewPieces();
  mathReroll = true;
});
