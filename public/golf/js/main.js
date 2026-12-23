import * as THREE from 'three';
import { HOLES, MAX_DRAG, terrainZ } from './course.js';
import { FIXED_DT } from './physics.js';
import { Game, relToPar } from './game.js';
import { Scene3D } from './scene.js';
import { CameraRig } from './camera.js';
import * as sfx from './audio.js';
import { launch, step } from './physics.js';
import { HUB, ask, onMute, ready } from './hub.js';
import { loadRecord, saveRecord } from './storage.js';

// Games Hub: the game starts once the hub has sent the pupil's save (on its own: straight away).
ready(() => {

const $ = (id) => document.getElementById(id);
const canvas = $('board');
const stage = $('stage');
const overlay = $('overlay');
const toastEl = $('toast');
const hintEl = $('hint');
const powerFill = $('power-fill');

const scene3d = new Scene3D(canvas);
const rig = new CameraRig(scene3d.camera);

// ---- view ------------------------------------------------------------------

function resize() {
  const rect = stage.getBoundingClientRect();
  // A hidden or not-yet-laid-out surface measures zero. Clamp to a floor: a
  // small sane viewport is recoverable, a zero-sized one is a division by none.
  const w = Math.max(320, Math.round(rect.width));
  const h = Math.max(200, Math.round(rect.height));
  scene3d.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
  rig.frameBoard();
}

// ---- UI adapter ------------------------------------------------------------

let overviewCue = 0;      // sim time at which the opening flyover hands over
let overviewLocked = false; // the player took the view over themselves

// Games Hub: the putt line question opens by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere, open) {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

const ui = {
  // A new round, before its first putt: offer the putt line.
  onRoundStart() {
    if (!HUB.on) return;
    autoOffer(() => !!game && game.index === 0 && game.strokes === 0 && game.phase === 'aim' && overlay.hidden && !dragging && !busy && !game.lineOn,
      () => $('btn-line').click());
  },
  onHoleStart() {
    rig.reset();
    overviewCue = 1.7;
    overviewLocked = false;
    syncOverviewButton();
  },
  setStats({ hole, par, strokes, total }) {
    $('stat-hole').textContent = hole;
    $('stat-par').textContent = par;
    $('stat-strokes').textContent = strokes;
    $('stat-total').textContent = total;
  },
  setHint(text) { hintEl.textContent = text || ''; },
  setToast(text) {
    if (!text) { toastEl.hidden = true; return; }
    toastEl.textContent = text;
    toastEl.hidden = false;
  },
  /** Games Hub: how many of today's rounds are left (a header box, hidden when there's no limit). */
  setRounds(left, of) {
    $('stat-today').hidden = of === null;
    if (of !== null) $('stat-left').textContent = `${left} of ${of}`;
  },
  showLocked(of) {
    overlay.innerHTML = `
      <div class="card">
        <h2>🌙 That’s ${of} rounds today!</h2>
        <p>Come back tomorrow for more Mini Golf.</p>
      </div>`;
    overlay.hidden = false;
  },
  closeOverlay() { overlay.hidden = true; overlay.innerHTML = ''; },
  showResult({ title, detail, last }) {
    overlay.innerHTML = `
      <div class="card">
        <h2>${title}</h2>
        <p>${detail}</p>
        <button class="primary" id="ov-next">${last ? 'See scorecard' : 'Next hole'}</button>
      </div>`;
    overlay.hidden = false;
    $('ov-next').addEventListener('click', () => game.advance());
    $('ov-next').focus({ preventScroll: true });
  },
  showSummary({ card, total, par, best, improved }) {
    // Laid out the way a real scorecard is: holes across, par and score under.
    const head = card.map((r) => `<th>${r.n}</th>`).join('');
    const pars = card.map((r) => `<td>${r.par}</td>`).join('');
    const yours = card.map((r) => {
      const d = r.strokes - r.par;
      return `<td class="${d < 0 ? 'under' : d > 0 ? 'over' : ''}">${r.strokes}</td>`;
    }).join('');
    overlay.innerHTML = `
      <div class="card wide">
        <h2>Round complete</h2>
        <p><b>${total}</b> strokes · <b>${relToPar(total - par)}</b> to par${improved ? ' · new personal best' : ''}</p>
        <div class="tablewrap">
          <table class="scorecard">
            <thead><tr><th class="nm">Hole</th>${head}<th class="tot">Tot</th></tr></thead>
            <tbody>
              <tr><th class="nm">Par</th>${pars}<td class="tot">${par}</td></tr>
              <tr class="you"><th class="nm">You</th>${yours}<td class="tot">${total}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="muted">Best round so far: ${best} strokes</p>
        <button class="primary" id="ov-again">Play again</button>
      </div>`;
    overlay.hidden = false;
    $('ov-again').addEventListener('click', () => game.startRound());
    $('ov-again').focus({ preventScroll: true });
  },
};

// ---- boot ------------------------------------------------------------------

resize();
const game = new Game(ui);
let builtFor = null;

if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', resize);

// ---- input -----------------------------------------------------------------

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const hitPoint = new THREE.Vector3();
let dragging = false;

/** Where a screen point lands on the horizontal plane through the ball. */
function groundAt(clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
  ndc.y = -(((clientY - r.top) / r.height) * 2 - 1);
  ray.setFromCamera(ndc, scene3d.camera);
  const b = game.world.ball;
  groundPlane.constant = -(terrainZ(game.hole, b.x, b.y) + 2);
  return ray.ray.intersectPlane(groundPlane, hitPoint) ? hitPoint : null;
}

// Games Hub: a catapult pull that starts anywhere. The direction comes from the pull on the turf; the
// power comes from how far the finger moved on the screen, so the same pull is always the same putt,
// whatever the camera angle. A tiny pull lets go without putting.
const PULL_DEAD = 14;    // screen pixels
let pullStart = null;     // { x, y } screen point where the pull began
const pullGround = new THREE.Vector3();

function fullPull() {
  const r = canvas.getBoundingClientRect();
  return Math.max(110, Math.min(r.width, r.height) * 0.42);
}

function aimAt(clientX, clientY) {
  if (!pullStart) return;
  const px = clientX - pullStart.x;
  const py = clientY - pullStart.y;
  const pix = Math.hypot(px, py);
  if (pix < PULL_DEAD) { game.pullTooSmall = true; return; }
  game.pullTooSmall = false;
  const p = groundAt(clientX, clientY);
  if (!p) return;
  const dx = pullGround.x - p.x;
  const dy = pullGround.y - p.y;
  if (Math.hypot(dx, dy) < 0.5) return;
  game.setAim(Math.atan2(dy, dx), Math.min(1, (pix - PULL_DEAD) / (fullPull() - PULL_DEAD)));
}

canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (game.phase === 'sunk') { game.advance(); return; }
  if (game.phase !== 'aim') return;
  const g = groundAt(e.clientX, e.clientY);
  if (!g) return;
  dragging = true;
  pullStart = { x: e.clientX, y: e.clientY };
  pullGround.copy(g);
  game.pullTooSmall = true;
  // Capture keeps a drag alive when the pointer leaves the board. It throws for
  // a pointer id the browser does not consider active, which is only ever a
  // synthetic event, so failing to capture must not abort the drag.
  try { canvas.setPointerCapture(e.pointerId); } catch { /* not capturable */ }
  e.preventDefault();
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  aimAt(e.clientX, e.clientY);
  e.preventDefault();
});

function endDrag(shoot) {
  if (!dragging) return;
  dragging = false;
  pullStart = null;
  const small = game.pullTooSmall;
  game.pullTooSmall = false;
  if (shoot && !small) game.shoot();
}
canvas.addEventListener('pointerup', () => endDrag(true));
canvas.addEventListener('pointercancel', () => endDrag(false));
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  // A focused control owns its own keys. Reading the target rather than the
  // game's phase is what keeps one press from both activating the button and
  // running the global shortcut.
  if (e.target.closest && e.target.closest('button, a, input, select, textarea')) return;
  sfx.unlock();
  const fine = e.shiftKey ? 0.28 : 1;
  switch (e.key) {
    case 'ArrowLeft': game.nudgeAngle(-0.05 * fine); break;
    case 'ArrowRight': game.nudgeAngle(0.05 * fine); break;
    case 'ArrowUp': game.nudgePower(0.04 * fine); break;
    case 'ArrowDown': game.nudgePower(-0.04 * fine); break;
    case ' ': case 'Enter':
      if (game.phase === 'aim') game.shoot(); else game.advance();
      break;
    case 'Tab': toggleOverview(); break;
    case 'r': case 'R': game.replayHole(); break;
    case 'm': case 'M': toggleSound(); break;
    default: return;
  }
  // Suppress page scrolling, tab traversal, and any native activation.
  e.preventDefault();
});

$('btn-retry').addEventListener('click', () => game.replayHole());
$('btn-next').addEventListener('click', () => game.pickUp());
$('btn-view').addEventListener('click', () => toggleOverview());

function toggleOverview() {
  overviewLocked = true;
  overviewCue = 0;
  rig.toggle();
  syncOverviewButton();
}
function syncOverviewButton() {
  const b = $('btn-view');
  b.setAttribute('aria-pressed', String(rig.wantOverview));
  b.textContent = rig.wantOverview ? 'Follow ball' : 'Whole hole';
}

function toggleSound() {
  const on = !sfx.isEnabled();
  sfx.setEnabled(on);
  const b = $('btn-sound');
  b.setAttribute('aria-pressed', String(on));
  b.textContent = on ? 'Sound on' : 'Sound off';
}
$('btn-sound').addEventListener('click', () => { sfx.unlock(); toggleSound(); });

// ---- Games Hub: the hub's sound switch, and the maths moments ----------------
// Each moment asks the hub for a maths question from the pupil's own ladder; only a right answer gives the reward.

if (HUB.on) {
  $('btn-sound').hidden = true; // the hub's bar has the sound switch
  sfx.setEnabled(!HUB.muted);
  onMute((m) => sfx.setEnabled(!m));
}

let busy = false;
function nope(text) { toastEl.textContent = text; toastEl.hidden = false; setTimeout(() => { if (toastEl.textContent === text) toastEl.hidden = true; }, 2600); }

$('btn-line').addEventListener('click', () => {
  if (busy || game.phase !== 'aim' || game.lineOn) return;
  busy = true;
  ask('line').then((ok) => {
    busy = false;
    if (ok && game.phase === 'aim') { game.lineOn = true; sfx.sink(); }
    else if (!ok && !HUB.closed) nope('No putt line this time. Tap Putt line to try another question.');
  });
});

$('btn-mull').addEventListener('click', () => {
  if (busy || !game.canMulligan()) return;
  busy = true;
  ask('mulligan').then((ok) => {
    busy = false;
    if (ok) game.mulligan();
    else nope('No mulligan this time. Tap Mulligan to try another question.');
  });
});

/** The golf balls: white is free; the first go with any other needs a right answer, then it's yours. */
const BALLS = [
  { id: 'white', name: 'Classic white', hex: '#ffffff' },
  { id: 'sunny', name: 'Sunny yellow', hex: '#ffe14d' },
  { id: 'tomato', name: 'Tomato red', hex: '#ff6b5e' },
  { id: 'sky', name: 'Sky blue', hex: '#6cc4ff' },
  { id: 'mint', name: 'Mint green', hex: '#7ff0a8' },
  { id: 'bubble', name: 'Bubblegum pink', hex: '#ff9ed2' },
  { id: 'orange', name: 'Tangerine', hex: '#ffa940' },
  { id: 'grape', name: 'Grape purple', hex: '#b98cff' },
];
const record = () => loadRecord();
function useBall(id) {
  const b = BALLS.find((x) => x.id === id) || BALLS[0];
  scene3d.setBallColor(b.hex);
  return b;
}
useBall(record().ball);

function showBalls() {
  if (game.phase !== 'aim' || !overlay.hidden) return;
  const have = new Set(record().balls);
  overlay.innerHTML = `
    <div class="card wide">
      <h2>Pick a golf ball</h2>
      <p class="muted">A new ball needs a right answer the first time. Then it's yours.</p>
      <div class="balls">${BALLS.map((b) => `
        <button type="button" class="ballpick${record().ball === b.id ? ' on' : ''}" data-ball="${b.id}">
          <span class="dot" style="background:${b.hex}"></span>
          <span>${b.name}</span>
          <small>${have.has(b.id) ? (record().ball === b.id ? 'Playing' : 'Yours') : 'New'}</small>
        </button>`).join('')}
      </div>
      <button class="primary" id="ov-close">Back to the hole</button>
    </div>`;
  overlay.hidden = false;
  $('ov-close').addEventListener('click', () => ui.closeOverlay());
  for (const el of overlay.querySelectorAll('[data-ball]')) {
    el.addEventListener('click', () => {
      if (busy) return;
      const id = el.dataset.ball;
      const pick = () => {
        const rec = record();
        if (!rec.balls.includes(id)) rec.balls.push(id);
        rec.ball = id;
        saveRecord(rec, true);
        useBall(id);
        ui.closeOverlay();
      };
      if (have.has(id)) { pick(); return; }
      busy = true;
      ask('ball', { name: (BALLS.find((b) => b.id === id) || BALLS[0]).name }).then((ok) => {
        busy = false;
        if (ok) { pick(); sfx.sink(); }
        else { const s = el.querySelector('small'); if (s) s.textContent = 'Try again'; }
      });
    });
  }
}
$('btn-ball').addEventListener('click', () => showBalls());

/** Where this putt will roll: the same simulation, run ahead on a copy of the world.
 *  Games Hub: without the maths putt line, only the start shows (up to the first wall, at most a third of the roll). */
let pathKey = '';
let pathPts = null;
function puttPath(full) {
  const b0 = game.world.ball;
  const key = `${full}|${game.index}|${b0.x.toFixed(1)},${b0.y.toFixed(1)}|${game.aim.angle.toFixed(4)}|${game.aim.power.toFixed(4)}`;
  if (key === pathKey) return pathPts;
  const w = { t: game.world.t, hole: game.world.hole, ball: { ...b0 }, particles: [] };
  launch(w, game.aim.angle, game.aim.power);
  const pts = [];
  let firstWall = -1;
  for (let i = 0; i < 1200; i++) {
    const ev = step(w, FIXED_DT);
    if (i % 5 === 0) pts.push({ x: w.ball.x, y: w.ball.y });
    if (firstWall < 0 && ev.some((e) => e.type === 'bounce')) firstWall = pts.length;
    if (ev.some((e) => e.type === 'water' || e.type === 'holed' || e.type === 'rest')) { pts.push({ x: w.ball.x, y: w.ball.y }); break; }
  }
  let out = pts;
  if (!full) {
    const cut = Math.max(2, Math.ceil(pts.length / 3));
    out = pts.slice(0, firstWall > 0 ? Math.min(firstWall, cut) : cut);
  } else if (pts.length > 120) {
    // Spread the dots over the whole roll.
    out = [];
    for (let i = 0; i < 120; i++) out.push(pts[Math.round((i * (pts.length - 1)) / 119)]);
  }
  pathKey = key;
  pathPts = out;
  return out;
}

// ---- loop ------------------------------------------------------------------

let last = 0;
let acc = 0;

function drawFrame(dt) {
  if (builtFor !== game.hole) {
    scene3d.build(game.hole);
    builtFor = game.hole;
  }
  // The camera sits behind the aim while lining up and behind the ball's travel
  // while it rolls; during a drag it is frozen, because a camera that chases
  // the aim the pointer is setting would move the ground under that pointer.
  const b = game.world.ball;
  const heading = game.phase === 'roll' && Math.hypot(b.vx, b.vy) > 40
    ? Math.atan2(b.vy, b.vx)
    : game.aim.angle;
  // Games Hub: the whole-hole view stays on (it no longer swoops behind the ball); Follow ball is a button.
  rig.update(dt, game.world, heading, dragging);
  scene3d.update(game.world, game.view());
  scene3d.render();

  scene3d.setPath(game.phase === 'aim' && !(dragging && game.pullTooSmall) ? puttPath(game.lineOn) : null);
  $('btn-line').disabled = game.phase !== 'aim' || game.lineOn;
  $('btn-line').textContent = game.lineOn ? 'Line on' : 'Putt line';
  $('btn-mull').disabled = !game.canMulligan();
  $('btn-next').hidden = !game.canPickUp();
  $('btn-ball').disabled = game.phase !== 'aim';

  const showPower = game.phase === 'aim';
  powerFill.parentElement.hidden = !showPower;
  if (showPower) {
    powerFill.style.width = `${(game.aim.power * 100).toFixed(1)}%`;
    powerFill.dataset.level = game.aim.power < 0.4 ? 'low' : game.aim.power < 0.75 ? 'mid' : 'high';
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  // The timestamp baseline and the accumulator are one piece of state: reset
  // them together, or the first frame after a pause carries the whole gap.
  if (!last) { last = now; acc = 0; }
  let dt = (now - last) / 1000;
  last = now;
  if (dt < 0) dt = 0;
  if (dt > 0.25) dt = 0.25;
  acc += dt;
  let guard = 0;
  while (acc >= FIXED_DT && guard++ < 240) {
    game.fixedStep(FIXED_DT);
    acc -= FIXED_DT;
  }
  drawFrame(dt);
}
requestAnimationFrame(frame);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { last = 0; acc = 0; }
});

// ---- automation harness ----------------------------------------------------
// Frames stop arriving on a hidden or throttled surface, so anything driving
// this game from outside needs a deterministic step rather than real frames.
// Explicitly opt in with ?harness=1.

if (new URLSearchParams(location.search).has('harness')) {
  window.__golf = {
    game,
    scene: scene3d,
    rig,
    FIXED_DT,
    holes: HOLES.length,
    step(n = 1) { for (let i = 0; i < n; i++) game.fixedStep(FIXED_DT); drawFrame(n * FIXED_DT); return game.snapshot(); },
    seconds(s) { return this.step(Math.round(s / FIXED_DT)); },
    state: () => game.snapshot(),
    aimDeg(deg, power) { game.setAim((deg * Math.PI) / 180, power); return game.snapshot(); },
    shoot() { game.shoot(); return game.snapshot(); },
    advance() { game.advance(); return game.snapshot(); },
    goto(i) { game.loadHole(i); return game.snapshot(); },
    overview(on) { overviewLocked = true; overviewCue = 0; rig.setOverview(on); syncOverviewButton(); },
    settle(maxSeconds = 12) {
      const limit = Math.round(maxSeconds / FIXED_DT);
      for (let i = 0; i < limit && game.phase === 'roll'; i++) game.fixedStep(FIXED_DT);
      drawFrame(1 / 60);
      return game.snapshot();
    },
  };
}

});
