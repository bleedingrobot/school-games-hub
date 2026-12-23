/* Snap Safari by Ansu Badjie (MIT licence, LICENSE.txt). Games Hub changes are marked "Games Hub": the save goes through
   the hub (hub.js), six painted New Zealand animals (nz.js) unlock with a maths answer, the Helper and the gold star each
   ask the hub for a maths question, and the hub's sound switch is the game's. */
(() => {

const $ = id => document.getElementById(id);
const app = $("app"), cv = $("cv"), ctx = cv.getContext("2d"), say = $("say");
const hitCtx = document.createElement("canvas").getContext("2d");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = getComputedStyle(document.documentElement);
const tok = n => css.getPropertyValue("--" + n).trim();
const COL = { cream: tok("cream"), card: tok("card"), ink: tok("ink"), ink3: tok("ink-3"), hair: tok("hair"), tray: tok("tray"), slot: tok("slot"), dust: tok("dust"), blue: tok("blue"), star: tok("star") };
const PARTY = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#007AFF", "#AF52DE", "#FF2D55"];
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.7l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z" fill="currentColor"/></svg>';
const LEVELS = [{ name: "Easy", n: 6, ghost: 0.3 }, { name: "Medium", n: 12, ghost: 0.15 }, { name: "Hard", n: 20, ghost: 0 }];
const easeOut = p => 1 - Math.pow(1 - p, 3);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Saved progress, in this browser only ---------- */
// Games Hub: kept through hub.js (the pupil's own save on the school's server inside the hub; this browser on its own).
// gold: the levels with a gold star, per animal; open: the New Zealand animals unlocked.
const KEY = "safari-save";
let saved = { stars: {}, gold: {}, open: [], level: 1, muted: false };
const readSaved = () => {
  try { const raw = hubLoad(KEY); if (raw) saved = Object.assign(saved, JSON.parse(raw)); } catch (e) { /* unreadable: start fresh */ }
  if (!saved.gold || typeof saved.gold !== "object") saved.gold = {};
  if (!Array.isArray(saved.open)) saved.open = [];
};
/* Games Hub (James, 21 Dec 2026): a pupil can finish 1 new animal a NZ day (more on a Double Turns Day, no limit on an Unlimited
   today day). An animal already finished at any level is free to build again, at any level. The school's server sends today's
   allowance and date; the count is kept in this save under its own key. */
const DAY_KEY = "safari-day";
const TODAY = HUB.on && HUB.today ? HUB.today : new Date().toISOString().slice(0, 10);
const NEW_A_DAY = HUB.on && typeof HUB.newAnimals === "number" ? HUB.newAnimals : null;
let day = { date: TODAY, won: [] };
function readDay() {
  try { const raw = hubLoad(DAY_KEY); if (raw) day = JSON.parse(raw); } catch (e) { /* unreadable: a fresh day */ }
  if (!day || day.date !== TODAY || !Array.isArray(day.won)) day = { date: TODAY, won: [] };
}
const keepDay = () => hubStore(DAY_KEY, JSON.stringify(day), true);
const newLeft = () => (NEW_A_DAY === null ? Infinity : Math.max(0, NEW_A_DAY - day.won.length));
/** Never finished at any level, and not finished earlier today: building it for the first time uses up a new animal. */
const isFresh = A => !starsOf(A).some(Boolean) && !day.won.includes(A.id);
const canStart = A => !isFresh(A) || newLeft() > 0;

const persist = (now) => hubStore(KEY, JSON.stringify(saved), now);
const isMuted = () => (HUB.on ? HUB.muted : saved.muted);
const starsOf = A => saved.stars[A.id] || [false, false, false];
const goldOf = A => saved.gold[A.id] || [false, false, false];
const isOpen = A => !A.nz || saved.open.includes(A.id);
const lower = A => A.low || A.name.toLowerCase();
const starTotal = () => ANIMALS.reduce((n, A) => n + starsOf(A).filter(Boolean).length, 0);
const goldTotal = () => ANIMALS.reduce((n, A) => n + goldOf(A).filter(Boolean).length, 0);
const starsHtml = (arr, fresh = -1, gold = [], freshGold = -1) => arr.map((on, i) => `<span class="${gold[i] ? "gold" : on ? "on" : "off"}${i === fresh || i === freshGold ? " new" : ""}">${STAR}</span>`).join("");

/* ---------- Sound: small synthesized notes and calls, started by the first tap ---------- */
let AC = null, master = null, noiseBuf = null;
function audio() {
  if (isMuted()) return null;
  if (!AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination); }
    catch (e) { AC = null; return null; }
  }
  if (AC.state === "suspended") AC.resume().catch(() => {});
  return AC;
}
function tone(freq, dur, { type = "triangle", vol = 0.16, at = 0, to = null, attack = 0.006, vib = 0 } = {}) {
  const ac = audio(); if (!ac) return;
  const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur * 0.8);
  if (vib) { const l = ac.createOscillator(), lg2 = ac.createGain(); l.frequency.value = 7; lg2.gain.value = vib; l.connect(lg2); lg2.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  let node = o;
  if (type === "sawtooth") { const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = 1.6; o.connect(f); node = f; }
  node.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function hiss(dur, { vol = 0.08, at = 0, f0 = 1200, f1 = null, q = 0.8, type = "bandpass" } = {}) {
  const ac = audio(); if (!ac) return;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t0 = ac.currentTime + at, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0);
  if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f); f.connect(g); g.connect(master); src.start(t0); src.stop(t0 + dur + 0.05);
}
const PENTA = [0, 2, 4, 7, 9];
const note = k => 261.63 * Math.pow(2, (Math.floor(k / 5) * 12 + PENTA[((k % 5) + 5) % 5]) / 12);
const SFX = {
  tap() { tone(note(9), 0.12, { type: "sine", vol: 0.08 }); },
  pick() { tone(note(7), 0.12, { type: "sine", vol: 0.08, to: note(9) }); },
  toss() { tone(note(7 + Math.floor(Math.random() * 3)), 0.1, { type: "sine", vol: 0.04 }); },
  snap(i, n) { const k = 5 + Math.round(i * 8 / Math.max(1, n - 1)); hiss(0.05, { vol: 0.08, f0: 3200 }); tone(note(k), 0.35, { vol: 0.14 }); tone(note(k) * 1.5, 0.2, { type: "sine", vol: 0.035 }); },
  back() { tone(note(6), 0.16, { type: "sine", vol: 0.05, to: note(3) }); },
  wrong() { tone(220, 0.2, { type: "sine", vol: 0.13, to: 150 }); },
  cheer() { [5, 7, 9, 10, 12].forEach((k, j) => tone(note(k), 0.6, { vol: 0.08, at: j * 0.08 })); hiss(0.5, { vol: 0.03, f0: 4000, type: "highpass", at: 0.1 }); },
  reward() { [7, 9, 12].forEach((k, j) => tone(note(k), 0.9, { type: "sine", vol: 0.07, at: j * 0.12 })); },
  trumpet() { tone(410, 0.95, { type: "sawtooth", vol: 0.13, to: 560, vib: 18, attack: 0.05 }); tone(820, 0.8, { type: "sawtooth", vol: 0.05, to: 1100, vib: 30, attack: 0.06 }); hiss(0.7, { vol: 0.03, f0: 1400 }); },
  chirp() { [0, 0.13, 0.32].forEach(at => tone(2700, 0.08, { type: "sine", vol: 0.06, at, to: 3600 })); },
  sniff() { [0, 0.12, 0.24].forEach(at => hiss(0.06, { vol: 0.04, f0: 2600, at })); },
  snort() { hiss(0.25, { vol: 0.06, f0: 500, f1: 260 }); },
  bubble() { tone(500 + Math.random() * 500, 0.08, { type: "sine", vol: 0.04, to: 900 + Math.random() * 500 }); },
  shimmer() { tone(note(14 + Math.floor(Math.random() * 4)), 0.25, { type: "sine", vol: 0.03 }); },
  thump() { tone(90, 0.24, { type: "sine", vol: 0.2, to: 50 }); hiss(0.12, { vol: 0.035, f0: 300 }); },
  clop() { tone(840, 0.05, { type: "sine", vol: 0.06 }); tone(620, 0.05, { type: "sine", vol: 0.05, at: 0.06 }); },
  pat() { tone(140, 0.1, { type: "sine", vol: 0.08, to: 90 }); },
  flap() { hiss(0.09, { vol: 0.03, f0: 900, f1: 500 }); },
  swish() { hiss(0.4, { vol: 0.04, f0: 500, f1: 1800 }); },
  // Games Hub: calls for the New Zealand animals
  whistle() { [0, 0.5].forEach(at => tone(1700, 0.38, { type: "sine", vol: 0.07, at, to: 2700 })); },
  kea() { tone(1300, 0.28, { type: "sawtooth", vol: 0.1, to: 1900 }); tone(1800, 0.4, { type: "sawtooth", vol: 0.1, at: 0.3, to: 1000 }); },
  tui() { [17, 14, 19].forEach((k, j) => tone(note(k), 0.28, { type: "sine", vol: 0.07, at: j * 0.16 })); hiss(0.05, { vol: 0.05, f0: 5200, at: 0.55 }); tone(note(21), 0.3, { type: "sine", vol: 0.05, at: 0.62 }); },
  squawk() { [0, 0.24].forEach(at => tone(640, 0.18, { type: "sawtooth", vol: 0.09, at, to: 420 })); },
  clicks() { [0, 0.06, 0.12, 0.18, 0.24].forEach(at => hiss(0.025, { vol: 0.06, f0: 5000, at })); tone(1500, 0.4, { type: "sine", vol: 0.05, at: 0.32, to: 2600 }); },
  flick() { tone(300, 0.12, { type: "sine", vol: 0.07, to: 520 }); hiss(0.08, { vol: 0.03, f0: 2400, at: 0.1 }); },
  gold() { [9, 12, 14, 17, 19].forEach((k, j) => tone(note(k), 0.7, { type: "sine", vol: 0.07, at: j * 0.09 })); },
};
const CALL = { elephant: "trumpet", bird: "chirp", rabbit: "sniff", giraffe: "snort", fish: "bubble", butterfly: "shimmer",
  kiwi: "whistle", kea: "kea", tui: "tui", tuatara: "flick", korora: "squawk", dolphin: "clicks" };

/* ---------- State ---------- */
let W = 0, H = 0, DPR = 1;
const S = { screen: "start", idx: -1, A: null, phase: "idle", t: 0, pieces: [], hand: [], queue: [], fx: [] };
if (/[?&]check=1/.test(location.search)) window.__safari = S;   // Games Hub: the screen checks read the state
const dust = Array.from({ length: 56 }, () => ({ x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, p: Math.random() * TAU }));

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = app.clientWidth; H = app.clientHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (S.screen === "play" && S.A && (S.phase === "intro" || S.phase === "build")) { layoutGame(); if (S.phase === "intro") endIntro(); }
  if (S.screen === "picker") renderPicker();
}

/* ---------- Layout: board, tray, the still picture and its puzzle ---------- */
function layoutGame() {
  const A = S.A, wide = W >= 900 && W > H * 1.15, top = 70, n = LEVELS[S.level].n;
  if (wide) {   // every piece is on show, so the tray grows with the piece count
    const tw = Math.round(clamp(W * (n > 12 ? 0.36 : n > 6 ? 0.31 : 0.27), 290, 480));
    S.tray = { x: W - tw - 16, y: top, w: tw, h: H - top - 16 };
    S.board = { x: 24, y: top, w: S.tray.x - 48, h: H - top - 24 };
  } else {
    const th = Math.round(clamp(H * (n > 12 ? 0.42 : n > 6 ? 0.36 : 0.3), 170, 390));
    S.tray = { x: 12, y: H - th - 12, w: W - 24, h: th };
    S.board = { x: 16, y: top, w: W - 32, h: S.tray.y - top - 10 };
  }
  const box = animalBox(A), B = S.board;
  const s = Math.min(B.w / (box.w * 1.18), B.h / (box.h * 1.18), 4.4);
  const ox = B.x + (B.w - box.w * s) / 2 - box.x0 * s, oy = B.y + (B.h - box.h * s) / 2 - box.y0 * s;
  S.view = { s, ox, oy };
  S.base = [s * DPR, 0, 0, s * DPR, ox * DPR, oy * DPR];
  const img = document.createElement("canvas");
  img.width = Math.ceil(box.w * s * DPR); img.height = Math.ceil(box.h * s * DPR);
  drawStill(img.getContext("2d", { willReadFrequently: true }), A, [s * DPR, 0, 0, s * DPR, -box.x0 * s * DPR, -box.y0 * s * DPR], s * DPR);
  S.still = { img, x: box.x0 * s + ox, y: box.y0 * s + oy, w: box.w * s, h: box.h * s };
  buildPuzzle();
  buildBoard();
  layoutTray();
  S.sprites = {};
  S.spriteJob = spriteJob(A, s * DPR, S.sprites);
}

/* The jigsaw: a grid over the animal, classic tabs on shared edges. Cells that hold
   almost none of the animal are left out, so the puzzle takes the animal's shape. */
const TAB = [[0.34, 0.02, 0.42, 0.05, 0.38, 0.12], [0.33, 0.2, 0.42, 0.27, 0.5, 0.27], [0.58, 0.27, 0.67, 0.2, 0.62, 0.12], [0.58, 0.05, 0.66, 0.02, 1, 0]];
function buildPuzzle() {
  const st = S.still, iw = st.img.width, ih = st.img.height;
  const data = st.img.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, iw, ih).data;
  const q = 3, mw = Math.ceil(iw / q), mh = Math.ceil(ih / q), sat = new Float32Array((mw + 1) * (mh + 1));
  let bx0 = mw, by0 = mh, bx1 = -1, by1 = -1;
  for (let y = 0; y < mh; y++) {
    let row = 0;
    for (let x = 0; x < mw; x++) {
      const a = data[((y * q) * iw + x * q) * 4 + 3] > 40 ? 1 : 0;
      if (a) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
      row += a;
      sat[(y + 1) * (mw + 1) + x + 1] = sat[y * (mw + 1) + x + 1] + row;
    }
  }
  const px = q / DPR;
  const cb = { x: st.x + bx0 * px, y: st.y + by0 * px, w: (bx1 - bx0 + 1) * px, h: (by1 - by0 + 1) * px };
  const cover = (x0, y0, x1, y1) => {   // CSS px rect -> fraction of the animal inside it
    const mx0 = clamp(Math.floor((x0 - st.x) / px), 0, mw), my0 = clamp(Math.floor((y0 - st.y) / px), 0, mh);
    const mx1 = clamp(Math.ceil((x1 - st.x) / px), 0, mw), my1 = clamp(Math.ceil((y1 - st.y) / px), 0, mh);
    const area = Math.max(1, (mx1 - mx0) * (my1 - my0));
    const sum = sat[my1 * (mw + 1) + mx1] - sat[my0 * (mw + 1) + mx1] - sat[my1 * (mw + 1) + mx0] + sat[my0 * (mw + 1) + mx0];
    return sum / area;
  };
  const target = LEVELS[saved.level].n, MIN = 0.05;
  let best = null;
  for (let cols = 2; cols <= 10; cols++) for (let rows = 2; rows <= 10; rows++) {
    const cw = cb.w / cols, ch = cb.h / rows;
    let n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (cover(cb.x + c * cw, cb.y + r * ch, cb.x + (c + 1) * cw, cb.y + (r + 1) * ch) >= MIN) n++;
    const score = Math.abs(n - target) + Math.abs(Math.log(cw / ch)) * 2.4;
    if (!best || score < best.score) best = { cols, rows, score };
  }
  const { cols, rows } = best, cw = cb.w / cols, ch = cb.h / rows;
  const on = [];
  for (let r = 0; r < rows; r++) { on.push([]); for (let c = 0; c < cols; c++) on[r].push(cover(cb.x + c * cw, cb.y + r * ch, cb.x + (c + 1) * cw, cb.y + (r + 1) * ch) >= MIN); }
  const isOn = (c, r) => c >= 0 && r >= 0 && c < cols && r < rows && on[r][c];
  const R = rng(S.seed);
  // every interior edge gets a tab, pointing one way or the other
  const edge = (x0, y0, x1, y1, tab) => {
    if (!tab) return [[x0, y0], [x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3], [x0 + (x1 - x0) * 2 / 3, y0 + (y1 - y0) * 2 / 3], [x1, y1]];
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * tab.d, ny = dx / L * tab.d;
    const pts = [[x0, y0]];
    for (const seg of TAB) for (let k = 0; k < 6; k += 2) {
      let u = seg[k], v = seg[k + 1] * tab.h;
      if (u > 0 && u < 1) u += tab.j;
      pts.push([x0 + dx * u + nx * v * L, y0 + dy * u + ny * v * L]);
    }
    return pts;
  };
  const tabFor = () => ({ d: R() < 0.5 ? 1 : -1, j: (R() - 0.5) * 0.08, h: 0.85 + R() * 0.2 });
  const V = [], Hz = [];
  for (let r = 0; r < rows; r++) { V.push([]); for (let c = 0; c <= cols; c++) { const x = cb.x + c * cw; V[r].push(edge(x, cb.y + r * ch, x, cb.y + (r + 1) * ch, isOn(c - 1, r) && isOn(c, r) ? tabFor() : null)); } }
  for (let r = 0; r <= rows; r++) { Hz.push([]); for (let c = 0; c < cols; c++) { const y = cb.y + r * ch; Hz[r].push(edge(cb.x + c * cw, y, cb.x + (c + 1) * cw, y, isOn(c, r - 1) && isOn(c, r) ? tabFor() : null)); } }
  const old = S.pieces;
  S.pieces = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!on[r][c]) continue;
    const pts = [...Hz[r][c], ...V[r][c + 1].slice(1), ...[...Hz[r + 1][c]].reverse().slice(1), ...[...V[r][c]].reverse().slice(1)];
    const path = new Path2D();
    path.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i + 2 < pts.length; i += 3) path.bezierCurveTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i + 2][0], pts[i + 2][1]);
    path.closePath();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    const piece = { id: S.pieces.length, path, cell: { x: cb.x + c * cw, y: cb.y + r * ch, w: cw, h: ch }, wob: 0, alpha: 1, anim: null };
    Object.assign(piece, renderPiece(path, x0, y0, x1, y1));
    const prev = old[piece.id];
    piece.placed = !!(prev && prev.placed);
    S.pieces.push(piece);
  }
}
function renderPiece(path, x0, y0, x1, y1) {
  const pad = 4, bx = Math.floor(x0) - pad, by = Math.floor(y0) - pad, bw = Math.ceil(x1) - bx + pad, bh = Math.ceil(y1) - by + pad;
  const c = document.createElement("canvas"); c.width = Math.ceil(bw * DPR); c.height = Math.ceil(bh * DPR);
  const g = c.getContext("2d");
  g.setTransform(DPR, 0, 0, DPR, -bx * DPR, -by * DPR);
  g.save(); g.clip(path);
  g.fillStyle = lg(g, 0, by, 0, by + bh, [[0, "#FFFEFA"], [1, "#F3ECDF"]]); g.fill(path);
  const st = S.still; g.drawImage(st.img, st.x, st.y, st.w, st.h);
  g.restore();
  innerShade(g, path, "rgba(110, 84, 50, 0.32)", 3 * DPR, -1.2 * DPR, -1.4 * DPR);
  innerShade(g, path, "rgba(255, 255, 255, 0.9)", 2 * DPR, 1 * DPR, 1.2 * DPR);
  g.lineJoin = "round"; g.lineWidth = 1; g.strokeStyle = "rgba(110, 84, 50, 0.5)"; g.stroke(path);
  return { img: c, home: { x: bx, y: by }, w: bw, h: bh };
}
/* The empty board: slots for every piece, a faint picture on easier levels, and the
   animal's outline drawn clearly on top. */
function buildBoard() {
  const b = document.createElement("canvas"); b.width = cv.width; b.height = cv.height;
  const g = b.getContext("2d"); g.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const p of S.pieces) { g.fillStyle = COL.slot; g.fill(p.path); }
  g.save(); g.setLineDash([5, 5]); g.lineWidth = 1.3; g.strokeStyle = "#CDBFA6";
  for (const p of S.pieces) g.stroke(p.path);
  g.restore();
  const st = S.still, ghost = LEVELS[saved.level].ghost;
  if (ghost) { g.globalAlpha = ghost; g.drawImage(st.img, st.x, st.y, st.w, st.h); g.globalAlpha = 1; }
  // outline: the silhouette, grown by 2px, minus the silhouette itself
  const sil = document.createElement("canvas"); sil.width = st.img.width; sil.height = st.img.height;
  const sg = sil.getContext("2d"); sg.drawImage(st.img, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = COL.ink; sg.fillRect(0, 0, sil.width, sil.height);
  const ring = document.createElement("canvas"); ring.width = sil.width + 8 * DPR; ring.height = sil.height + 8 * DPR;
  const rg2 = ring.getContext("2d"), o = 4 * DPR, d = 1.7 * DPR;
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; rg2.drawImage(sil, o + Math.cos(a) * d, o + Math.sin(a) * d); }
  rg2.globalCompositeOperation = "destination-out"; rg2.drawImage(sil, o, o);
  g.globalAlpha = 0.62; g.drawImage(ring, st.x - 4, st.y - 4, st.w + 8, st.h + 8); g.globalAlpha = 1;
  S.boardImg = b;
}
/* The tray shows every piece, in a grid chosen to make them as big as the space allows.
   A placed piece leaves its spot empty, so the others never move. */
function layoutTray() {
  const T = S.tray, n = S.pieces.length, pad = 10;
  let mw = 1, mh = 1;
  for (const p of S.pieces) { mw = Math.max(mw, p.w); mh = Math.max(mh, p.h); }
  let best = null;
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), cw = (T.w - pad * 2) / cols, ch = (T.h - pad * 2) / rows;
    const sc = Math.min(1, (cw * 0.9) / mw, (ch * 0.9) / mh);
    if (!best || sc > best.sc + 1e-6) best = { cols, rows, cw, ch, sc };
  }
  const { cols, rows, cw, ch } = best;
  T.cols = cols; T.rows = rows; T.scale = best.sc; T.slots = [];
  for (let k = 0; k < n; k++) {
    const c = k % cols, r = Math.floor(k / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols, off = (cols - inRow) * cw / 2;
    const x = T.x + pad + off + c * cw, y = T.y + pad + r * ch;
    T.slots.push({ x, y, w: cw, h: ch, cx: x + cw / 2, cy: y + ch / 2 });
  }
  if (!S.order || S.hand.length !== n) { S.order = shuffle(S.pieces.map(p => p.id)); S.hand = S.order.slice(); }
  S.queue = [];
  S.hand = S.hand.map(id => (id !== null && S.pieces[id] && !S.pieces[id].placed ? id : null));
  S.pieces.forEach(p => { p.anim = null; p.dragging = false; setRest(p); });
  S.drag = null; S.press = null;
}
const slotOf = p => S.hand.indexOf(p.id);
function trayPose(p) { const k = slotOf(p), sl = S.tray.slots[k], s = S.tray.scale; return { x: sl.cx - p.w * s / 2, y: sl.cy - p.h * s / 2, s }; }
function setRest(p) {
  if (p.placed) { p.x = p.home.x; p.y = p.home.y; p.s = 1; return; }
  if (slotOf(p) >= 0) Object.assign(p, trayPose(p));
}

/* ---------- Screens ---------- */
function setScreen(name) {
  S.screen = name;
  $("helpBtn").hidden = true;
  $("startLayer").hidden = name !== "start";
  $("pickerLayer").hidden = name !== "picker";
  $("backBtn").hidden = name !== "play";
  $("rewardLayer").hidden = true;
  if (name !== "play") setSay("");
}
function showStart() {
  S.A = null; S.fx.length = 0; setScreen("start");
  const n = starTotal(), el = $("startProgress");
  el.hidden = !n;
  const g = goldTotal();
  el.textContent = `${n} of ${ANIMALS.length * 3} stars earned` + (g ? ` · ${g} gold` : "");
}
function showPicker() {
  S.A = null; S.phase = "idle"; S.drag = null; S.sel = null; S.fx.length = 0;
  setScreen("picker"); renderPicker();
}
function buildPicker() {
  const lv = $("levels");
  LEVELS.forEach((L, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = `${L.name}<span>${L.n}</span>`; b.setAttribute("aria-label", `${L.name}, ${L.n} pieces`);
    b.addEventListener("click", () => { saved.level = i; persist(); SFX.tap(); renderPicker(); });
    lv.appendChild(b);
  });
  ANIMALS.forEach((A, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "animal"; b.id = "pick-" + A.id;
    b.innerHTML = `<canvas aria-hidden="true"></canvas><span class="lock" hidden>🔒 Unlock</span><span class="row"><span class="nm">${A.name}</span><span class="stars"></span></span>`;
    b.addEventListener("click", () => { audio(); SFX.tap(); if (!canStart(A)) { renderPicker(); } else if (isOpen(A)) startAnimal(i); else unlock(A, i); });
    $(A.nz ? "gridNz" : "grid").appendChild(b);
  });
}
function renderPicker() {
  [...$("levels").children].forEach((b, i) => b.setAttribute("aria-pressed", i === saved.level ? "true" : "false"));
  const note = $("todayNote");
  note.hidden = NEW_A_DAY === null;
  if (NEW_A_DAY !== null) {
    const left = newLeft();
    note.classList.toggle("done", left === 0);
    note.textContent = left === 0
      ? `🌙 That's ${NEW_A_DAY} new ${NEW_A_DAY === 1 ? "animal" : "animals"} today! Build any animal you've finished again, or come back tomorrow for a new one.`
      : `New animals today: ${left} of ${NEW_A_DAY} left`;
  }
  requestAnimationFrame(() => ANIMALS.forEach(A => {
    const card = $("pick-" + A.id), st = starsOf(A), open = isOpen(A);
    card.querySelector(".stars").innerHTML = open ? starsHtml(st, -1, goldOf(A)) : "";
    const later = !canStart(A);   // a new animal, and today's new animals are used up
    const lock = card.querySelector(".lock");
    lock.textContent = later ? "🌙 Tomorrow" : "🔒 Unlock";
    lock.hidden = open && !later;
    card.classList.toggle("locked", !open || later);
    card.setAttribute("aria-label", later ? `${A.name}, opens tomorrow` : open ? `${A.name}, ${st.filter(Boolean).length} of 3 stars` : `${A.name}, locked: answer a maths question to unlock`);
    paintThumb(card.querySelector("canvas"), A);
  }));
}
function paintThumb(canvas, A) {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  const c = canvas.getContext("2d"), box = animalBox(A);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height);
  const s = Math.min(w * 0.84 / box.w, h * 0.84 / box.h), ox = (w - box.w * s) / 2 - box.x0 * s, oy = (h - box.h * s) / 2 - box.y0 * s;
  drawStill(c, A, [s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr], s * dpr);
}

/* Games Hub: a New Zealand animal unlocks with one right maths answer (the hub asks it; on its own the game just opens it). */
let unlocking = false;
function unlock(A, i) {
  if (unlocking) return;
  unlocking = true;
  hubAsk("animal", { name: A.name }).then(right => {
    unlocking = false;
    if (!right || S.screen !== "picker") return;
    if (!saved.open.includes(A.id)) saved.open.push(A.id);
    persist(true);
    SFX.reward();
    renderPicker();
    setTimeout(() => { if (S.screen === "picker") startAnimal(i); }, 500);
  });
}

function startAnimal(i) {
  S.idx = i; S.A = ANIMALS[i];
  Object.assign(S, {
    phase: "intro", t: 0, seed: (Math.random() * 1e9) | 0, order: null, pieces: [], drag: null, press: null, sel: null,
    hint: 0, hintPiece: null, idle: 0, shake: 0, pose: null, prevT: 0, emitT: 0, flapN: -1, level: saved.level, helped: false, asking: false,
  });
  S.fx.length = 0;
  setScreen("play");
  layoutGame();
  // show the whole animal as a finished puzzle, then send pieces to the tray
  S.pieces.forEach(p => { p.x = p.home.x; p.y = p.home.y; p.s = 1; p.alpha = 1; });
  S.hand.forEach((id, k) => {
    if (id === null) return;
    const p = S.pieces[id], to = trayPose(p);
    p.anim = { t: -(reduceMotion ? 0.3 : 0.9 + k * 0.08), dur: 0.5, x0: p.x, y0: p.y, s0: 1, x1: to.x, y1: to.y, s1: to.s, arc: !reduceMotion, toss: true };
  });
  setSay(`Put the ${lower(S.A)} together`, "pop");
}
function endIntro() { S.phase = "build"; S.t = 0; S.builtAt = performance.now(); S.pieces.forEach(p => { p.alpha = 1; if (!p.dragging) { p.anim = null; setRest(p); } }); }

function setSay(html, cls = "") {
  say.className = "say"; say.innerHTML = html;
  const list = cls.split(" ").filter(Boolean).filter(c => !reduceMotion || c === "big");
  if (list.length) { void say.offsetWidth; say.classList.add(...list); }
}
const leftCount = () => S.pieces.filter(p => !p.placed).length;
function sayLeft() { const n = leftCount(); setSay(n === 1 ? "Last piece!" : `<b>${n}</b> pieces left`); }

/* ---------- Moving pieces: drag, or tap a piece and then tap its spot ---------- */
const pt = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const center = p => [p.x + p.w * p.s / 2, p.y + p.h * p.s / 2];
const homeCenter = p => [p.home.x + p.w / 2, p.home.y + p.h / 2];
const snapR = p => clamp(0.36 * Math.min(p.cell.w, p.cell.h), 22, 70);
const inRect = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function trayPieceAt(x, y) {
  for (let k = 0; k < S.hand.length; k++) {
    const id = S.hand[k]; if (id === null) continue;
    const p = S.pieces[id], sl = S.tray.slots[k];
    if (p.placed || p.dragging) continue;
    if (inRect(x, y, sl)) return p;
  }
  return null;
}
function select(p) {
  S.sel = p;
  if (p) { SFX.pick(); setSay("Now tap where it goes"); } else sayLeft();
}
cv.addEventListener("pointerdown", e => {
  if (S.screen !== "play" || S.phase !== "build" || S.press || S.drag) return;
  const [x, y] = pt(e), p = trayPieceAt(x, y);
  S.idle = 0;
  if (p) { S.press = { id: e.pointerId, p, x0: x, y0: y }; try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ } return; }
  if (S.sel && !inRect(x, y, S.tray)) { S.press = { id: e.pointerId, board: true, x0: x, y0: y }; return; }
  if (S.sel) select(null);
});
cv.addEventListener("pointermove", e => {
  const [x, y] = pt(e);
  if (S.drag && S.drag.id === e.pointerId) { S.drag.x = x; S.drag.y = y; return; }
  const pr = S.press;
  if (pr && pr.id === e.pointerId && pr.p && Math.hypot(x - pr.x0, y - pr.y0) > 8) {
    const p = pr.p;
    if (S.sel === p) S.sel = null;
    p.anim = null; p.dragging = true; p.wob = 0;
    S.drag = { id: e.pointerId, p, x, y, gx: clamp((pr.x0 - p.x) / (p.w * p.s)), gy: clamp((pr.y0 - p.y) / (p.h * p.s)) };
    S.press = null;
    SFX.pick();
  }
});
const pointerEnd = e => {
  const [x, y] = pt(e);
  if (S.drag && S.drag.id === e.pointerId) { drop(S.drag.p, x, y); return; }
  const pr = S.press;
  if (!pr || pr.id !== e.pointerId) return;
  S.press = null;
  if (pr.p) select(S.sel === pr.p ? null : pr.p);
  else if (pr.board && S.sel) tapBoard(S.sel, x, y);
};
cv.addEventListener("pointerup", pointerEnd);
cv.addEventListener("pointercancel", e => { if (S.drag && S.drag.id === e.pointerId) returnToTray(S.drag.p, false); S.drag = null; S.press = null; });

function isRightSpot(p, x, y) {
  const [hx, hy] = homeCenter(p);
  return hitCtx.isPointInPath(p.path, x, y) || Math.hypot(x - hx, y - hy) < snapR(p);
}
function tapBoard(p, x, y) {
  if (isRightSpot(p, x, y)) { S.sel = null; flyHome(p); }
  else { p.wob = 0.45; SFX.wrong(); setSay("Not there. Try another spot", "nudge"); }
}
function drop(p, x, y) {
  p.dragging = false; S.drag = null;
  const [cx, cy] = center(p), [hx, hy] = homeCenter(p);
  if (Math.hypot(cx - hx, cy - hy) < snapR(p) * 1.15 || hitCtx.isPointInPath(p.path, x, y) && Math.hypot(cx - hx, cy - hy) < snapR(p) * 2) { flyHome(p, 0.14); return; }
  const onBoard = !inRect(cx, cy, S.tray);
  if (onBoard) { p.wob = 0.4; SFX.wrong(); setSay("Not there. Try another spot", "nudge"); }
  else SFX.back();
  returnToTray(p, onBoard);
}
function returnToTray(p, wobble) {
  p.dragging = false;
  const to = trayPose(p);
  p.anim = { t: wobble ? -0.3 : 0, dur: 0.32, x0: p.x, y0: p.y, s0: p.s, x1: to.x, y1: to.y, s1: to.s };
}
function flyHome(p, dur = 0.34) {
  p.anim = { t: 0, dur, x0: p.x, y0: p.y, s0: p.s, x1: p.home.x, y1: p.home.y, s1: 1, arc: dur > 0.2, done: () => place(p) };
}
function place(p) {
  p.placed = true; p.x = p.home.x; p.y = p.home.y; p.s = 1;
  const k = slotOf(p);
  if (k >= 0) {
    S.hand[k] = S.queue.length ? S.queue.shift() : null;
    if (S.hand[k] !== null) {
      const q = S.pieces[S.hand[k]], to = trayPose(q);
      q.x = to.x; q.y = to.y + 30; q.s = to.s * 0.2; q.alpha = 1;
      q.anim = { t: -0.15, dur: 0.35, x0: to.x + q.w * to.s * 0.4, y0: to.y + q.h * to.s * 0.4, s0: to.s * 0.2, x1: to.x, y1: to.y, s1: to.s };
    }
  }
  const [cx, cy] = homeCenter(p), n = S.pieces.length, left = leftCount();
  SFX.snap(n - left - 1, n);
  ring(cx, cy, 10, Math.max(p.cell.w, p.cell.h) * 0.9, COL.blue, 0.5);
  for (let i = 0; i < (reduceMotion ? 3 : 10); i++) spark(cx + (Math.random() - 0.5) * p.cell.w, cy + (Math.random() - 0.5) * p.cell.h, i % 2 ? COL.star : "#FFFFFF", 3 + Math.random() * 3);
  S.idle = 0; S.hint = 0; S.hintPiece = null;
  if (left === 0) complete(); else sayLeft();
}

/* ---------- Finishing: pieces fade into the real animal, it comes alive and leaves ---------- */
/* Games Hub: for the leaderboard, every puzzle finished, and the fastest seconds at each level without the Helper. */
function keepRecords() {
  saved.done = (saved.done || 0) + 1;
  const secs = Math.round((performance.now() - S.builtAt) / 100) / 10;
  if (!S.helped) {
    const name = LEVELS[S.level].name.toLowerCase();
    if (!saved.fast || typeof saved.fast !== "object") saved.fast = {};
    if (!saved.fast[name] || secs < saved.fast[name]) saved.fast[name] = secs;
  }
  persist(true);
}
function complete() {
  S.phase = "assemble"; S.t = 0; S.sel = null;
  keepRecords();
  if (S.spriteJob) { for (const _ of S.spriteJob) { /* finish building sprites */ } S.spriteJob = null; }
}
function comeAlive() {
  S.phase = "alive"; S.t = 0;
  setSay(`You made ${S.A.a} ${lower(S.A)}!`, "big pop");
  SFX.cheer(); confetti();
  setTimeout(() => { if (S.phase === "alive") SFX[CALL[S.A.id]](); }, 350);
}
// Games Hub: the gold star question opens by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere, open) {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

function finish() {
  S.phase = "done";
  const A = S.A, st = starsOf(A).slice(), fresh = st[S.level] ? -1 : S.level;
  if (isFresh(A)) { day.won.push(A.id); keepDay(); }   // Games Hub: a new animal used up
  st[S.level] = true; saved.stars[A.id] = st; persist(true);
  const card = $("rewardCard");
  card.classList.remove("goldwin");
  $("rewardStars").innerHTML = starsHtml(st, fresh, goldOf(A));
  // Games Hub: the gold star offer (big, gold and glowing; the way past it is small), once a finished puzzle.
  const offer = !goldOf(A)[S.level];
  $("goldBtn").hidden = !offer; $("goldBtn").disabled = false;
  $("nextBtn").classList.toggle("skip", offer);
  $("nextBtn").textContent = offer ? "No thanks, next animal" : "Next animal";
  $("rewardTitle").textContent = starTotal() === ANIMALS.length * 3 ? "Every star earned!" : "Great job!";
  $("rewardText").textContent = `The ${lower(A)} ${A.went}.`;
  setSay("");
  $("rewardLayer").hidden = false;
  card.classList.remove("show");
  if (!reduceMotion) { void card.offsetWidth; card.classList.add("show"); }
  requestAnimationFrame(() => paintThumb($("stickerCv"), A));
  SFX.reward();
  (offer ? $("goldBtn") : $("nextBtn")).focus({ preventScroll: true });
  if (offer) {
    const level = S.level;
    autoOffer(() => S.A === A && S.level === level && S.phase === "done" && !$("rewardLayer").hidden && !$("goldBtn").hidden && !$("goldBtn").disabled, goGold);
  }
}
/* Games Hub: a right answer turns this level's star gold. */
function goGold() {
  const A = S.A, level = S.level;
  if (!A || S.phase !== "done") return;
  $("goldBtn").disabled = true;
  hubAsk("gold", { name: A.name }).then(right => {
    if (S.A !== A || S.phase !== "done") return;
    if (!right && HUB.closed) { $("goldBtn").disabled = false; return; } // "Not now": the gold button stays
    $("goldBtn").hidden = true;
    $("nextBtn").classList.remove("skip");
    $("nextBtn").textContent = "Next animal";
    if (right) {
      const g = goldOf(A).slice(); g[level] = true; saved.gold[A.id] = g; persist(true);
      $("rewardStars").innerHTML = starsHtml(starsOf(A), -1, g, level);
      $("rewardTitle").textContent = "A gold star!";
      $("rewardCard").classList.add("goldwin");
      SFX.gold(); confetti();
    }
    $("nextBtn").focus({ preventScroll: true });
  });
}
/* Games Hub: the Helper, once a puzzle: a right answer flies two pieces into place. */
function showHelper() {
  const on = S.screen === "play" && S.phase === "build" && !S.helped && leftCount() >= 3;
  if ($("helpBtn").hidden === on) $("helpBtn").hidden = !on;
}
function useHelper() {
  if (S.screen !== "play" || S.phase !== "build" || S.helped) return;
  S.helped = true; showHelper();
  if (S.sel) select(null);
  const A = S.A;
  hubAsk("peek", { name: A.name }).then(right => {
    if (!right || S.A !== A || S.phase !== "build") return;
    const ids = shuffle(S.hand.filter(id => id !== null && !S.pieces[id].placed && !S.pieces[id].dragging && !S.pieces[id].anim)).slice(0, 2);
    ids.forEach((id, k) => setTimeout(() => { const p = S.pieces[id]; if (S.A === A && S.phase === "build" && !p.placed && !p.dragging && !p.anim) flyHome(p, 0.5); }, k * 420));
    setSay("Helper! Two pieces fly in", "pop");
  });
}
/** The next animal that can be built now (a new one only while today's new animals last); -1 if none, so the picker shows. */
function nextIndex() {
  for (let k = 1; k <= ANIMALS.length; k++) {
    const i = (S.idx + k) % ANIMALS.length, A = ANIMALS[i];
    if (isOpen(A) && canStart(A)) return i;
  }
  return -1;
}

/* ---------- Effects ---------- */
const fx = S.fx;
function ring(x, y, r0, r1, c, life) { fx.push({ k: "ring", x, y, r0, r1, c, life, max: life }); }
function spark(x, y, c, size) { fx.push({ k: "spark", x, y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90 - 20, damp: 0.2, life: 0.75, max: 0.75, r: size, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 6, c }); }
function puff(x, y, n, big = 1) {
  if (reduceMotion) n = Math.min(n, 2);
  for (let i = 0; i < n; i++) fx.push({ k: "puff", x: x + (Math.random() - 0.5) * 26 * big, y: y - Math.random() * 4, vx: (Math.random() - 0.5) * 70 * big, vy: -Math.random() * 26, damp: 0.12, r: (4 + Math.random() * 6) * big, grow: 20 * big, life: 0.7, max: 0.7, c: COL.dust });
}
function bubble(x, y) { fx.push({ k: "bubble", x, y, vx: -20, vy: -50 - Math.random() * 50, damp: 0.6, r: 2 + Math.random() * 4, life: 1.2, max: 1.2, ph: Math.random() * TAU }); }
function confetti() {
  const n = reduceMotion ? 18 : 90;
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0;
    fx.push({ k: "conf", x: left ? -10 : W + 10, y: H * (0.5 + Math.random() * 0.25), vx: (left ? 1 : -1) * (220 + Math.random() * 360), vy: -(360 + Math.random() * 420), g: 640, damp: 0.5, w: 6 + Math.random() * 5, h: 10 + Math.random() * 6, rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12, life: 2.6, max: 2.6, c: PARTY[i % PARTY.length], ph: Math.random() * TAU });
  }
}
function stepFx(dt) {
  for (const p of fx) {
    p.life -= dt;
    if (p.vx === undefined) continue;
    const d = Math.pow(p.damp ?? 0.3, dt);
    p.vx *= d; p.vy = p.vy * d + (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.vr) p.rot += p.vr * dt;
  }
  for (let i = fx.length - 1; i >= 0; i--) if (fx[i].life <= 0) fx.splice(i, 1);
}
function drawFx(now) {
  for (const p of fx) {
    const a = clamp(p.life / p.max), t = 1 - a;
    ctx.save();
    switch (p.k) {
      case "ring": ctx.globalAlpha = a * 0.6; ctx.strokeStyle = p.c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * easeOut(t), 0, TAU); ctx.stroke(); break;
      case "spark": {
        ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = p.c; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        const R = p.r * (0.6 + 0.4 * a), r = R * 0.38;
        ctx.beginPath(); for (let i = 0; i < 8; i++) { const ang = i * Math.PI / 4, rr = i % 2 ? r : R; ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr); } ctx.closePath(); ctx.fill();
        if (p.c === "#FFFFFF") { ctx.strokeStyle = "rgba(200,170,90,0.6)"; ctx.lineWidth = 0.8; ctx.stroke(); }
        break;
      }
      case "puff": ctx.globalAlpha = a * 0.42; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + p.grow * t, 0, TAU); ctx.fill(); break;
      case "bubble": ctx.globalAlpha = a * 0.8; ctx.strokeStyle = "rgba(90,150,200,0.9)"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(p.x + Math.sin(now / 160 + p.ph) * 4, p.y, p.r, 0, TAU); ctx.stroke(); break;
      case "conf": ctx.globalAlpha = Math.min(1, a * 2.5); ctx.fillStyle = p.c; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(Math.cos(now / 140 + p.ph), 1); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); break;
    }
    ctx.restore();
  }
}

/* ---------- Simulation ---------- */
function update(dt) {
  stepFx(dt);
  if (S.screen !== "play" || !S.A || S.phase === "done") return;
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt * 30);
  if (S.spriteJob && (S.phase === "intro" || S.phase === "build")) { for (let i = 0; i < 2; i++) if (S.spriteJob.next().done) { S.spriteJob = null; break; } }
  if (S.phase === "intro" || S.phase === "build") stepPieces(dt);
  if (S.phase === "build") {
    S.hint = Math.max(0, S.hint - dt);
    if (!S.drag && !S.sel) S.idle += dt;
    if (S.idle > 9) {
      S.idle = 0; S.hint = 2;
      const ids = S.hand.filter(id => id !== null);
      S.hintPiece = ids.length ? S.pieces[ids[Math.floor(Math.random() * ids.length)]] : null;
    }
  }
  showHelper();
  if (S.phase === "assemble" && S.t > (reduceMotion ? 0.3 : 0.75)) comeAlive();
  if (S.phase === "alive" && S.t > 1.7) { S.phase = "leave"; S.t = 0; S.prevT = 0; SFX.swish(); }
  if (S.phase === "leave") leaveStep(dt);
}
function stepPieces(dt) {
  let moving = false;
  for (const p of S.pieces) {
    p.wob = Math.max(0, p.wob - dt);
    if (p.dragging) {
      p.s += (1 - p.s) * Math.min(1, dt * 14);
      p.x = S.drag.x - S.drag.gx * p.w * p.s; p.y = S.drag.y - S.drag.gy * p.h * p.s - 6;
    } else if (p.anim) {
      const a = p.anim;
      if (a.toss && a.t < 0 && a.t + dt >= 0) SFX.toss();
      a.t += dt;
      const k = easeOut(clamp(a.t / a.dur));
      p.x = a.x0 + (a.x1 - a.x0) * k;
      p.y = a.y0 + (a.y1 - a.y0) * k - (a.arc ? Math.sin(Math.PI * clamp(a.t / a.dur)) * 60 : 0);
      p.s = a.s0 + (a.s1 - a.s0) * k;
      if (a.t >= a.dur) { p.anim = null; if (a.done) a.done(); } else moving = true;
    } else if (S.phase === "intro" && slotOf(p) < 0 && !p.placed) {
      p.alpha = Math.max(0, p.alpha - dt * (S.t > 0.9 ? 3 : 0));
      if (p.alpha > 0) moving = true;
    }
  }
  if (S.phase === "intro" && !moving && S.t > 0.9) endIntro();
}
/* Games Hub: a painted animal leaving: a puff and a pat on each step, flaps for flyers, bubbles for swimmers. */
function leavePainted(dt) {
  const A = S.A, t = S.t, q = paintedPose(A, "go", t), v = S.view, beat = PAINTED_BEAT[A.move] || 0.3;
  if (Math.floor(t / beat) !== Math.floor(S.prevT / beat)) {
    const vw = A.view[2], vh = A.view[3], x = (vw / 2 + (q.x || 0)) * v.s + v.ox;
    if (A.move === "fly") SFX.flap();
    else if (A.move === "swim") { bubble(x - vw * 0.3 * v.s, (vh * 0.5 + (q.y || 0)) * v.s + v.oy); if (Math.random() < 0.4) SFX.bubble(); }
    else { puff(x, vh * v.s + v.oy, 3, 0.7); SFX.pat(); }
  }
  S.prevT = t;
  S.pose = q;
  const box = animalBox(A), left = (box.x0 + (q.x || 0)) * v.s + v.ox, bottom = (box.y1 + (q.y || 0)) * v.s + v.oy;
  if (left > W + 20 || bottom < -20 || t > 5) finish();
}
function leaveStep(dt) {
  if (S.A.painted) { leavePainted(dt); return; }
  const A = S.A, t = S.t, pose = A.pose("go", t), v = S.view;
  // footfalls: a puff of dust under the foot, and a sound
  for (const id of A.steps(S.prevT, t)) {
    const part = A.parts.find(q => q.id === id), W2 = worldMatrices(A, pose);
    const f = part && part.foot ? mApply(W2[id], part.foot[0], part.foot[1]) : [pose.root.x + A.rootPivot[0], A.ground];
    const x = f[0] * v.s + v.ox, y = (A.ground ?? f[1]) * v.s + v.oy;
    if (A.id === "elephant") { puff(x, y, 4, 1.3); SFX.thump(); if (!reduceMotion) S.shake = 4; }
    else if (A.id === "giraffe") { puff(x, y, 3, 0.9); SFX.clop(); }
    else { puff(x, y, 5, 0.8); SFX.pat(); }
  }
  if (A.id === "bird" && pose.p._flap !== S.flapN) { S.flapN = pose.p._flap; if (S.flapN >= 0) SFX.flap(); }
  S.emitT -= dt;
  if (S.emitT <= 0) {
    if (A.id === "fish") { S.emitT = 0.12; const m = worldMatrices(A, pose).root, q = mApply(m, 226, 74); bubble(q[0] * v.s + v.ox, q[1] * v.s + v.oy); if (Math.random() < 0.4) SFX.bubble(); }
    if (A.id === "butterfly") { S.emitT = 0.07; const q = mApply(worldMatrices(A, pose).body, 120, 128); spark(q[0] * v.s + v.ox, q[1] * v.s + v.oy, Math.random() < 0.5 ? COL.star : "#FFFFFF", 2.5 + Math.random() * 2); if (Math.random() < 0.15) SFX.shimmer(); }
  }
  S.prevT = t;
  S.pose = pose;
  const box = animalBox(A), r = pose.root;
  const left = (box.x0 + (r.x || 0)) * v.s + v.ox, bottom = (box.y1 + (r.y || 0)) * v.s + v.oy, right = (box.x1 + (r.x || 0)) * v.s + v.ox;
  if (left > W + 20 || bottom < -20 || right < -40 || t > 5) finish();
}

/* ---------- Drawing ---------- */
function drawDust(now) {
  ctx.fillStyle = COL.dust;
  for (const d of dust) {
    const y = reduceMotion ? d.y * H : (d.y * H + now * 0.01 * d.z) % H, x = d.x * W + (reduceMotion ? 0 : Math.sin(now * 0.0004 + d.p) * 6 * d.z);
    ctx.globalAlpha = 0.45 * d.z; ctx.beginPath(); ctx.arc(x, y, 1 + d.z * 0.9, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function roundRect(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function drawTray(alpha) {
  if (alpha <= 0) return;
  const T = S.tray;
  ctx.save(); ctx.globalAlpha = alpha;
  roundRect(T.x, T.y, T.w, T.h, 24); ctx.fillStyle = COL.tray; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = COL.hair; ctx.stroke();
  ctx.restore();
}
function drawPiece(p, now) {
  let s = p.s, x = p.x, y = p.y;
  const lifted = p.dragging, chosen = S.sel === p, hinted = S.hintPiece === p && S.hint > 0;
  if ((chosen || hinted) && !p.anim) {
    const [cx, cy] = center(p), k = chosen ? 1.08 + 0.02 * Math.sin(now / 160) : 1 + 0.07 * Math.abs(Math.sin(S.hint * 6));
    s *= k; x = cx - p.w * s / 2; y = cy - p.h * s / 2;
  }
  if (p.wob > 0) x += Math.sin(p.wob * 50) * 6 * (p.wob / 0.45);
  ctx.save();
  ctx.globalAlpha = p.alpha;
  ctx.shadowColor = chosen ? "rgba(0, 113, 227, 0.55)" : lifted ? "rgba(70, 52, 20, 0.3)" : "rgba(70, 52, 20, 0.16)";
  ctx.shadowBlur = (chosen ? 14 : lifted ? 18 : 5) * DPR;
  ctx.shadowOffsetY = (lifted ? 10 : chosen ? 0 : 2) * DPR;
  ctx.drawImage(p.img, x, y, p.w * s, p.h * s);
  ctx.restore();
}
function drawBuild(now) {
  const intro = S.phase === "intro", fade = intro ? clamp((S.t - 0.8) / 0.4) : 1;
  drawTray(intro ? fade : 1);
  if (S.boardImg) { ctx.save(); ctx.globalAlpha = fade; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(S.boardImg, 0, 0); ctx.restore(); }
  if (S.hintPiece && S.hint > 0) { ctx.save(); ctx.fillStyle = `rgba(0, 113, 227, ${0.1 + 0.12 * Math.abs(Math.sin(S.hint * 6))})`; ctx.fill(S.hintPiece.path); ctx.restore(); }
  for (const p of S.pieces) if (p.placed) ctx.drawImage(p.img, p.home.x, p.home.y, p.w, p.h);
  for (const p of S.pieces) if (!p.placed && !p.dragging && p !== S.sel && (slotOf(p) >= 0 || intro) && p.alpha > 0) drawPiece(p, now);
  if (S.sel) drawPiece(S.sel, now);
  if (S.drag) drawPiece(S.drag.p, now);
}
function drawShadow(A, pose) {
  if (!A.shadow) return;
  const [cx, cy, rx, ry] = A.shadow, r = pose.root || {}, lift = Math.min(0, r.y || 0), k = clamp(1 + lift / 140, 0.25, 1);
  const m = mMul(S.base, mMove(r.x || 0, 0));
  ctx.save(); ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
  ctx.globalAlpha = k;
  ctx.fillStyle = rg(ctx, cx, cy, 0, cx, cy, rx * k, [[0, "rgba(70, 52, 20, 0.28)"], [1, "rgba(70, 52, 20, 0)"]]);
  ctx.beginPath(); ctx.ellipse(cx, cy, rx * k, ry * k, 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function drawFinished(now) {
  const A = S.A, st = S.still;
  if (S.phase === "assemble") {
    const k = clamp(S.t / 0.6);
    drawShadow(A, { root: {} });
    ctx.drawImage(st.img, st.x, st.y, st.w, st.h);
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(S.boardImg, 0, 0); ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - k; for (const p of S.pieces) ctx.drawImage(p.img, p.home.x, p.home.y, p.w, p.h); ctx.restore();
    drawTray(1 - k);
    if (!reduceMotion) {   // a shine sweeps across the joined animal
      const sh = S.shineCv || (S.shineCv = document.createElement("canvas"));
      sh.width = st.img.width; sh.height = st.img.height;
      const g = sh.getContext("2d"); g.drawImage(st.img, 0, 0); g.globalCompositeOperation = "source-atop";
      const bw = sh.width * 0.3, bx = -bw + (sh.width + bw * 2) * clamp(S.t / 0.7);
      g.fillStyle = lg(g, bx - bw / 2, 0, bx + bw / 2, sh.height, [[0, "rgba(255,255,255,0)"], [0.5, "rgba(255,255,255,0.55)"], [1, "rgba(255,255,255,0)"]]);
      g.fillRect(0, 0, sh.width, sh.height);
      ctx.drawImage(sh, st.x, st.y, st.w, st.h);
    }
    return;
  }
  if (A.painted) {   // Games Hub: a painted animal moves as one picture
    const q = S.phase === "alive" ? paintedPose(A, "alive", S.t) : (S.pose || paintedPose(A, "go", S.t));
    let base = S.base;
    if (S.shake > 0) base = mMul(mMove((Math.random() - 0.5) * S.shake * DPR, (Math.random() - 0.5) * S.shake * DPR), base);
    drawShadow(A, { root: { x: q.x || 0, y: Math.min(0, q.y || 0) } });
    drawPainted(ctx, A, base, q);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return;
  }
  const pose = S.phase === "alive" ? A.pose("alive", S.t) : (S.pose || A.pose("go", S.t));
  let base = S.base;
  if (S.shake > 0) base = mMul(mMove((Math.random() - 0.5) * S.shake * DPR, (Math.random() - 0.5) * S.shake * DPR), base);
  drawShadow(A, pose);
  drawSprites(ctx, A, S.sprites, base, pose);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
function draw(now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = COL.cream; ctx.fillRect(0, 0, W, H);
  drawDust(now);
  if (S.screen === "play" && S.A) {
    if (S.phase === "intro" || S.phase === "build") drawBuild(now);
    else if (S.phase !== "done") drawFinished(now);
  }
  drawFx(now);
}

/* ---------- Controls ---------- */
function syncSound() { $("soundWaves").style.display = saved.muted ? "none" : ""; $("soundBtn").setAttribute("aria-label", saved.muted ? "Turn sound on" : "Turn sound off"); }
$("soundBtn").addEventListener("click", () => { saved.muted = !saved.muted; persist(); syncSound(); if (!saved.muted) { audio(); SFX.tap(); } });
$("soundBtn").hidden = HUB.on;   // Games Hub: the hub's own sound button is the switch
HUB.onMute = () => { if (!isMuted()) audio(); };
$("helpBtn").addEventListener("click", () => { audio(); SFX.tap(); useHelper(); });
$("goldBtn").addEventListener("click", () => { audio(); SFX.tap(); goGold(); });
window.addEventListener("nzpicture", () => { if (S.screen === "picker") renderPicker(); });
$("startBtn").addEventListener("click", () => { audio(); SFX.tap(); showPicker(); });
$("backBtn").addEventListener("click", () => { SFX.tap(); showPicker(); });
$("nextBtn").addEventListener("click", () => {
  SFX.tap();
  const i = nextIndex();
  if (i < 0) { $("rewardLayer").hidden = true; showPicker(); } else startAnimal(i);
});
$("pickBtn").addEventListener("click", () => { SFX.tap(); showPicker(); });
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && S.screen === "start" && !e.target.closest("button")) { e.preventDefault(); $("startBtn").click(); }
  if (e.key === "Escape" && S.screen === "play") { e.preventDefault(); if (S.sel) select(null); else if (S.phase === "build" || S.phase === "intro") showPicker(); }
});

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(now);
  requestAnimationFrame(loop);
}
hubReady(() => {   // Games Hub: wait for the pupil's save from the hub
  readSaved();
  readDay();
  buildPicker();
  syncSound();
  showStart();
  new ResizeObserver(resize).observe(app);
  resize();
  requestAnimationFrame(loop);
});
})();
