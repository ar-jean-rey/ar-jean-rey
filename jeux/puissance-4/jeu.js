const $ = (id) => document.getElementById(id);
let bot = true,
  depth = 4,
  v,
  hist,
  turn,
  over,
  starter = 1,
  score = [0, 0, 0],
  timer;
// toutes les lignes de 4 possibles
const L = [];
for (let y = 0; y < 6; y++)
  for (let x = 0; x < 7; x++)
    for (const [a, b] of [
      [1, 0],
      [0, 1],
      [1, 1],
      [-1, 1],
    ]) {
      const X = x + 3 * a,
        Y = y + 3 * b;
      if (X >= 0 && X < 7 && Y < 6)
        L.push([0, 1, 2, 3].map((n) => (y + b * n) * 7 + x + a * n));
    }
const spot = (c) => {
  for (let y = 5; y >= 0; y--) if (!v[y * 7 + c]) return y * 7 + c;
  return -1;
};
const winner = (p) => L.find((l) => l.every((k) => v[k] == p));
const order = [3, 2, 4, 1, 5, 0, 6];

function value() {
  // note la position pour le bot (joueur 2)
  let s = 0;
  for (const l of L) {
    let a = 0,
      b = 0;
    for (const k of l) {
      if (v[k] == 2) a++;
      else if (v[k] == 1) b++;
    }
    if (!b) s += [0, 1, 6, 40, 0][a];
    if (!a) s -= [0, 1, 6, 50, 0][b];
  }
  for (let y = 0; y < 6; y++)
    s += v[y * 7 + 3] == 2 ? 4 : v[y * 7 + 3] == 1 ? -4 : 0;
  return s;
}
function search(d, al, be, p) {
  // minimax avec élagage alpha-bêta
  if (winner(3 - p)) return p == 2 ? -1e5 - d : 1e5 + d;
  const moves = order.filter((c) => spot(c) >= 0);
  if (!moves.length) return 0;
  if (!d) return value();
  let best = p == 2 ? -1e9 : 1e9;
  for (const c of moves) {
    const k = spot(c);
    v[k] = p;
    const s = search(d - 1, al, be, 3 - p);
    v[k] = 0;
    if (p == 2) {
      best = Math.max(best, s);
      al = Math.max(al, s);
    } else {
      best = Math.min(best, s);
      be = Math.min(be, s);
    }
    if (al >= be) break;
  }
  return best;
}
function botMove() {
  let best = -1e9,
    pick = [];
  for (const c of order) {
    const k = spot(c);
    if (k < 0) continue;
    v[k] = 2;
    let s = search(depth - 1, -1e9, 1e9, 1);
    v[k] = 0;
    if (depth == 2) s += Math.random() * 30; // facile : se trompe parfois
    if (s > best) {
      best = s;
      pick = [c];
    } else if (s == best) pick.push(c);
  }
  play(pick[(Math.random() * pick.length) | 0]);
}
const name = (p) =>
  bot ? (p == 1 ? "Toi" : "Bot") : p == 1 ? "Rouge" : "Jaune";
function info() {
  $("score").textContent = `${name(1)} ${score[1]} – ${score[2]} ${name(
    2,
  )} | Nuls ${score[0]}`;
}
function play(c) {
  const k = spot(c);
  if (over || k < 0) return;
  v[k] = turn;
  hist.push(k);
  draw(k);
  const w = winner(turn);
  if (w || hist.length == 42) {
    over = true;
    score[w ? turn : 0]++;
    if(w&&(!bot||turn===1))window.MathV7?.celebrer?.();
    if(bot)MathV7.resultat?.(!w?"Nul":turn===1?"Victoire":"Défaite");
    if (w) w.forEach((i) => cells[i].classList.add("win"));
    $("msg").textContent = w
      ? bot
        ? turn == 1
          ? "🎉 Tu as gagné !"
          : "🤖 Le bot gagne"
        : `🎉 ${name(turn)} gagne !`
      : "Égalité !";
    info();
    return;
  }
  turn = 3 - turn;
  next();
}
function next() {
  $("msg").textContent = bot
    ? turn == 1
      ? " À toi de jouer"
      : " Le bot réfléchit…"
    : turn == 1
      ? " Au tour de Rouge"
      : " Au tour de Jaune";
  if (bot && turn == 2) timer = confortJeu.delai(botMove, 500);
}
function draw(last) {
  cells.forEach((e, i) => {
    e.className = "c" + (v[i] ? " p" + v[i] : "") + (i == last ? " new" : "");
    e.innerHTML = v[i] ? "<i></i>" : "";
    e.style.setProperty("--d", `-${(((i / 7) | 0) + 1) * 115}%`);
  });
}
MathV7.option("Analyser les trois derniers coups", () => {
  if (!over) throw Error("Termine la manche pour voir la rediffusion.");
  const d = fenetreJeu("Les trois derniers coups");
  const grille = document.createElement("div");
  grille.className = "atelierGrille";
  grille.style.gridTemplateColumns = "repeat(7,1fr)";
  d.append(grille);
  const curseur = document.createElement("input");
  curseur.type = "range";
  curseur.min = Math.max(0, hist.length - 3);
  curseur.max = hist.length;
  curseur.value = hist.length;
  d.append(curseur);
  const texte = document.createElement("p");
  d.append(texte);
  curseur.oninput = () => {
    const coups = hist.slice(0, +curseur.value);
    grille.replaceChildren();
    const ligne = winner(1) || winner(2) || [];
    v.forEach((p, i) => {
      const b = document.createElement("button");
      b.textContent = coups.includes(i) ? (p === 1 ? "×" : "○") : "";
      b.style.background = ligne.includes(i) ? "#22674b" : "#293047";
      grille.append(b);
    });
    texte.textContent =
      "Coup " +
      coups.length +
      (ligne.length ? " — alignement décisif en vert" : " — égalité");
  };
  curseur.oninput();
});
function reset() {
  timer?.annuler();
  v = Array(42).fill(0);
  hist = [];
  over = false;
  turn = starter;
  starter = 3 - starter;
  draw();
  info();
  next();
}
const cells = [];
for (let x = 0; x < 7; x++) {
  const col = document.createElement("button");
  col.className = "col";
  col.ariaLabel = "Colonne " + (x + 1);
  col.onclick = () => {
    if (!(bot && turn == 2)) play(x);
  };
  for (let y = 0; y < 6; y++) {
    const e = document.createElement("span");
    e.className = "c";
    col.append(e);
    cells[y * 7 + x] = e;
  }
  $("board").append(col);
}
function choices(box, list, current, set) {
  box.textContent = "";
  for (const [label, val] of list) {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = val === current() ? "on" : "";
    b.onclick = () => {
      set(val);
      score = [0, 0, 0];
      starter = 1;
      menu();
      reset();
    };
    box.append(b);
  }
}
function menu() {
  choices(
    $("modes"),
    [
      ["Contre le bot", true],
      ["2 joueurs", false],
    ],
    () => bot,
    (x) => (bot = x),
  );
  choices(
    $("levels"),
    [
      ["Facile", 2],
      ["Moyen", 4],
      ["Difficile", 6],
    ],
    () => depth,
    (x) => (depth = x),
  );
  $("levels").hidden = !bot;
}
$("undo").onclick = () => {
  if (over || !hist.length || (bot && turn == 2)) return;
  let n = bot ? 2 : 1;
  if (hist.length < n) return;
  while (n--) {
    v[hist.pop()] = 0;
    if (!bot) turn = 3 - turn;
  }
  draw();
  next();
};
$("again").onclick = reset;
onkeydown = (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (bot && turn === 2))
    return;
  if (/^[1-7]$/.test(e.key)) play(Number(e.key) - 1);
};
menu();
reset();

/* math. V7.1 — liaison au portail et progression */
MathV7.register(
  {
    id: "puissance-4",
    ...objectifsJeux["puissance-4"],
    modeBilan: () => (bot ? "Robot " + depth : "Duel"),
    mesures: (valeur) => [score[1], score[2], hist?.length],
    defis: () => [
      score[1] >= 1,
      score[2] >= 1,
      hist?.length >= 18,
      score[1] >= 4,
    ],
    actions: [
      { id: "undo", label: "Annuler le dernier tour" },
      {
        id: "wins",
        label: "Victoires joueur 1",
        default: 10,
        min: 0,
        max: 1000,
      },
    ],
  },
  () => score[1] + score[2] + score[0],
  {
    undo: (v) => {
      mathUndo();
    },
    wins: (v) => {
      score[1] = v;
      info();
    },
  },
);
function mathUndo() {
  if (over || !hist.length) return;
  timer?.annuler();
  const count = bot && turn === 1 ? 2 : 1;
  for (let i = 0; i < count && hist.length; i++) {
    v[hist.pop()] = 0;
    turn = 3 - turn;
  }
  draw();
  next();
}
MathV7.option("Annuler le dernier tour", mathUndo);
