/* math. Chess engine, original implementation, board index 0=a8, 63=h1. */
((root) => {
  "use strict";
  const opp = (c) => (c === "w" ? "b" : "w"),
    row = (i) => Math.floor(i / 8),
    col = (i) => i % 8,
    at = (r, c) => (r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1);
  const K = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, -1],
      [1, -1],
      [-1, 1],
    ],
    N = [
      [1, 2],
      [2, 1],
      [-1, 2],
      [-2, 1],
      [1, -2],
      [2, -1],
      [-1, -2],
      [-2, -1],
    ],
    value = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  function initial() {
    const board = Array(64).fill(null),
      back = "rnbqkbnr";
    for (let i = 0; i < 8; i++) {
      board[i] = "b" + back[i];
      board[i + 8] = "bp";
      board[i + 48] = "wp";
      board[i + 56] = "w" + back[i];
    }
    return { board, turn: "w", rights: "KQkq", ep: -1, half: 0, full: 1 };
  }
  function attacked(s, i, by) {
    if (i < 0) return false;
    const b = s.board,
      r = row(i),
      c = col(i),
      pawn = by === "w" ? 1 : -1;
    for (const dc of [-1, 1])
      if (b[at(r + pawn, c + dc)] === by + "p") return true;
    for (const [dr, dc] of N)
      if (b[at(r + dr, c + dc)] === by + "n") return true;
    for (const [dr, dc] of K) {
      for (let n = 1; n < 8; n++) {
        const q = at(r + dr * n, c + dc * n);
        if (q < 0) break;
        const p = b[q];
        if (!p) continue;
        if (
          p[0] === by &&
          (p[1] === "q" ||
            (dr && dc ? p[1] === "b" : p[1] === "r") ||
            (n === 1 && p[1] === "k"))
        )
          return true;
        break;
      }
    }
    return false;
  }
  function check(s, c = s.turn) {
    return attacked(s, s.board.indexOf(c + "k"), opp(c));
  }
  function pseudo(s, i) {
    const b = s.board,
      p = b[i];
    if (!p) return [];
    const c = p[0],
      t = p[1],
      r = row(i),
      f = col(i),
      out = [];
    const add = (to, extra = {}) => {
      if (to < 0 || b[to]?.[0] === c || b[to]?.[1] === "k") return;
      if (t === "p" && (row(to) === 0 || row(to) === 7))
        for (const promotion of "qrbn")
          out.push({ from: i, to, promotion, ...extra });
      else out.push({ from: i, to, ...extra });
    };
    if (t === "p") {
      const d = c === "w" ? -1 : 1,
        one = at(r + d, f);
      if (one >= 0 && !b[one]) {
        add(one);
        const two = at(r + 2 * d, f);
        if (r === (c === "w" ? 6 : 1) && !b[two]) add(two);
      }
      for (const dc of [-1, 1]) {
        const to = at(r + d, f + dc);
        if (to < 0) continue;
        if (b[to] && b[to][0] !== c) add(to);
        else if (to === s.ep && b[at(r, f + dc)] === opp(c) + "p")
          add(to, { ep: at(r, f + dc) });
      }
      return out;
    }
    const dirs =
      t === "n" ? N : t === "b" ? K.slice(4) : t === "r" ? K.slice(0, 4) : K;
    for (const [dr, dc] of dirs) {
      for (let n = 1; n < 8; n++) {
        const to = at(r + dr * n, f + dc * n);
        if (to < 0) break;
        add(to);
        if (b[to] || t === "n" || t === "k") break;
      }
    }
    if (t === "k" && i === (c === "w" ? 60 : 4) && !check(s, c)) {
      const enemy = opp(c);
      for (const d of [1, -1]) {
        const flag = c === "w" ? (d === 1 ? "K" : "Q") : d === 1 ? "k" : "q",
          rook = i + (d === 1 ? 3 : -4),
          through = i + d,
          to = i + 2 * d;
        if (
          !s.rights.includes(flag) ||
          b[rook] !== c + "r" ||
          b[through] ||
          b[to] ||
          (d === -1 && b[i - 3])
        )
          continue;
        if (!attacked(s, through, enemy) && !attacked(s, to, enemy))
          add(to, { castle: [rook, through] });
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.board.slice(),
      p = b[m.from],
      c = p[0],
      capture = b[m.to] || (m.ep !== undefined && b[m.ep]);
    b[m.from] = null;
    b[m.to] = m.promotion ? c + m.promotion : p;
    if (m.ep !== undefined) b[m.ep] = null;
    if (m.castle) {
      b[m.castle[1]] = b[m.castle[0]];
      b[m.castle[0]] = null;
    }
    let rights = s.rights;
    if (p[1] === "k")
      rights = rights.replace(c === "w" ? /[KQ]/g : /[kq]/g, "");
    for (const [i, flag] of [
      [63, "K"],
      [56, "Q"],
      [7, "k"],
      [0, "q"],
    ])
      if (m.from === i || m.to === i) rights = rights.replace(flag, "");
    return {
      board: b,
      turn: opp(c),
      rights,
      ep:
        p[1] === "p" && Math.abs(m.from - m.to) === 16
          ? (m.from + m.to) / 2
          : -1,
      half: p[1] === "p" || capture ? 0 : s.half + 1,
      full: s.full + (c === "b" ? 1 : 0),
    };
  }
  function legal(s, from) {
    const out = [];
    for (let i = 0; i < 64; i++) {
      if ((from === undefined || i === from) && s.board[i]?.[0] === s.turn)
        for (const m of pseudo(s, i))
          if (!check(make(s, m), s.turn)) out.push(m);
    }
    return out;
  }
  function key(s) {
    return (
      s.board.map((p) => p || "--").join("") +
      " " +
      s.turn +
      " " +
      s.rights +
      " " +
      s.ep
    );
  }
  function outcome(s, history = []) {
    const m = legal(s);
    if (!m.length)
      return check(s)
        ? { winner: opp(s.turn), reason: "Échec et mat" }
        : { winner: null, reason: "Pat" };
    if (s.half >= 100) return { winner: null, reason: "Règle des 50 coups" };
    if (history.filter((k) => k === key(s)).length >= 3)
      return { winner: null, reason: "Répétition (3 positions)" };
    const pieces = s.board.filter((p) => p && p[1] !== "k");
    if (!pieces.length || (pieces.length === 1 && "bn".includes(pieces[0][1])))
      return { winner: null, reason: "Matériel insuffisant" };
    return null;
  }
  function evaluate(s) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = s.board[i];
      if (!p) continue;
      const center = 7 - Math.abs(3.5 - row(i)) - Math.abs(3.5 - col(i));
      v +=
        (p[0] === "b" ? 1 : -1) *
        (value[p[1]] + ("pn b".includes(p[1]) ? center * 4 : 0));
    }
    return v;
  }
  function pick(s, d = 2) {
    let moves = legal(s);
    if (!moves.length) return null;
    if (d === 1) return moves[Math.floor(Math.random() * moves.length)];
    const score = (p, depth, alpha, beta) => {
      const a = legal(p);
      if (!a.length) return check(p) ? (p.turn === "b" ? -100000 : 100000) : 0;
      if (depth === 0) return evaluate(p);
      let best = p.turn === "b" ? -Infinity : Infinity;
      for (const m of a) {
        const v = score(make(p, m), depth - 1, alpha, beta);
        if (p.turn === "b") {
          best = Math.max(best, v);
          alpha = Math.max(alpha, best);
        } else {
          best = Math.min(best, v);
          beta = Math.min(beta, best);
        }
        if (beta <= alpha) break;
      }
      return best;
    };
    let best = null,
      high = s.turn === "b" ? -Infinity : Infinity;
    for (const m of moves) {
      const v = score(make(s, m), Math.min(2, d - 2), -Infinity, Infinity);
      if (best === null || (s.turn === "b" ? v > high : v < high)) {
        best = m;
        high = v;
      }
    }
    return best;
  }
  const api = { initial, attacked, check, legal, make, key, outcome, pick };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MathChess = api;
})(typeof window !== "undefined" ? window : globalThis);
