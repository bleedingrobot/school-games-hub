import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Sim, makeLevel, autopilot, DEFAULT_PARAMS, PRESETS, EMPTY_INPUT, CAR, LEVEL_IDS } from './physics.js';
import { buildRoadster, applyPaint, PAINTS } from './car.js';
import { buildWorld } from './world.js';
import { Particles } from './fx.js';
import { Sound } from './audio.js';
import { askHub, inHub, onHub, sendHub } from './hub.js';

const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchFirst = matchMedia('(pointer: coarse)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};

// ─── renderer, scene, post ──────────────────────────────────────────────────
const canvas = $('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  const f = $('fatal');
  f.hidden = false;
  f.textContent = 'WebGL is not available in this browser, so the game cannot start.';
  throw err;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
// School Games Hub: a bright day (the original is a night scene); each world has its own sky and ground (WORLD_LOOK).
scene.background = new THREE.Color(0x8cc8f0);
scene.fog = new THREE.FogExp2(0xbfe0f5, 0.0032);

const pmrem = new THREE.PMREMGenerator(renderer);
const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envMap;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 1600);
camera.position.set(-20, 12, 60);

const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x4f7a3a, 0.9);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xfff4e0, 2.6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = key.shadow.camera.bottom = -34;
key.shadow.camera.right = key.shadow.camera.top = 34;
key.shadow.camera.near = 1;
key.shadow.camera.far = 160;
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.03;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0x9fb2ff, 0.7);
rim.position.set(30, 20, -40);
scene.add(rim);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.2, 0.4, 1.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const fx = new Particles(scene);
const sound = new Sound();
document.body.classList.toggle('muted', sound.muted);

// ─── levels + car ───────────────────────────────────────────────────────────
const levels = {};
for (const id of LEVEL_IDS) levels[id] = makeLevel(id);
const worlds = {};
for (const id in levels) {
  worlds[id] = buildWorld(scene, levels[id]);
  worlds[id].visible = false;
}

// ─── School Games Hub: unlocks (a right answer in the hub unlocks each challenge, world and paint) ──────────────
const FREE = { level: ['jramp', 'jump'], world: ['earth'], paint: ['white', 'red'] };
/** The hub's name for each kind of unlock (shared/roadster/config.ts ACTIVITIES). */
const MOMENT = { level: 'ramp', world: 'world', paint: 'paint' };
const KNOWN = { level: LEVEL_IDS, world: Object.keys(PRESETS), paint: Object.keys(PAINTS) };
const unlocked = { level: [], world: [], paint: [] };
{
  const kept = store.get('roadster.unlocked', {});
  for (const t in unlocked) if (Array.isArray(kept?.[t])) unlocked[t] = kept[t].filter((id) => KNOWN[t].includes(id));
}
const have = (type, id) => FREE[type].includes(id) || unlocked[type].includes(id);
/** True once it's theirs: free, unlocked before, or a right answer now. */
async function unlock(type, id) {
  if (have(type, id)) return true;
  if (!inHub()) return false;
  const right = await askHub(MOMENT[type]);
  if (right && !unlocked[type].includes(id)) {
    unlocked[type].push(id);
    store.set('roadster.unlocked', unlocked);
  }
  return right;
}

/** Each world's sky, haze and ground. */
const WORLD_LOOK = {
  earth: { sky: 0x8cc8f0, fog: 0xbfe0f5, ground: 0x5e9b48, hemiGround: 0x4f7a3a },
  moon: { sky: 0x05060d, fog: 0x10121c, ground: 0x8f8f94, hemiGround: 0x3a3a40 },
  mars: { sky: 0xe3a27a, fog: 0xe8b394, ground: 0xb4532a, hemiGround: 0x7a3a1e },
  arcade: { sky: 0x2a1250, fog: 0x3a1a6a, ground: 0x2b2f8a, hemiGround: 0x5a2a9a },
};
/** The speed window that lands on the landing ramp, for each jump in each world (m/s, worked out with the autopilot). */
const JUMP_WINDOWS = {
  jump: { earth: [19.6, 21.4], moon: null, mars: [12.6, 13.8], arcade: [22.2, 23.8] },
  long: { earth: [24.4, 25.4], moon: [10.4, 11], mars: [15.2, 16], arcade: [27, 28.2] },
};

let worldName = store.get('roadster.world', 'earth');
if (!KNOWN.world.includes(worldName) || !have('world', worldName)) worldName = 'earth';
let params = { ...DEFAULT_PARAMS, ...PRESETS[worldName] };
function applyWorldLook() {
  const look = WORLD_LOOK[worldName];
  scene.background.setHex(look.sky);
  scene.fog.color.setHex(look.fog);
  hemi.groundColor.setHex(look.hemiGround);
  for (const id in worlds) worlds[id].userData.ground?.material.color.setHex(look.ground);
  for (const id in JUMP_WINDOWS) levels[id].targetSpeed = JUMP_WINDOWS[id][worldName];
}
applyWorldLook();

let paintName = store.get('roadster.paint', 'red');
if (!PAINTS[paintName] || !have('paint', paintName)) paintName = 'red';
const car = buildRoadster(envMap, paintName);
scene.add(car.root);

let levelId = store.get('roadster.level', 'jramp');
if (!levels[levelId] || !have('level', levelId)) levelId = 'jramp';
let sim = new Sim(levels[levelId], params);

// app state: title | play | result | paused
let state = 'title';
let demoRun = 0;
let demoOpts = {};
let resultTimer = 0;
let slowmo = 1;
let shake = 0;
/** The hub has a question or a card up: everything waits. */
let hubHold = false;
/** This run's Super tank was offered (once a run). */
let tankAsked = false;
/** The landing bonus question is up: the results wait for it. */
let finishing = false;
const SUPER_TANK = 1.5;
const LANDING_BONUS = 0.2;

// visual-only springs on the car body
const vis = { pitch: 0, pitchV: 0, squash: 0, squashV: 0, wheelSpin: 0 };
const jetLevels = new Map();

// ─── input ──────────────────────────────────────────────────────────────────
const held = { up: false, down: false, left: false, right: false, boost: false, release: false };
let releasePressed = false;
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ShiftLeft: 'boost', ShiftRight: 'boost', Space: 'release',
};

function press(name, down) {
  if (name === 'release' && down && !held.release) releasePressed = true;
  held[name] = down;
}

function playerInput() {
  const inp = { ...EMPTY_INPUT };
  if (sim.mode === 'track') {
    inp.throttle = held.up;
    inp.brake = held.down;
  } else {
    inp.thrust = held.up;
  }
  inp.left = held.left;
  inp.right = held.right;
  inp.boost = held.boost;
  inp.release = releasePressed;
  return inp;
}

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement) return;
  const k = KEYMAP[e.code];
  if (k && state === 'play' && !hubHold) {
    e.preventDefault();
    if (!e.repeat) press(k, true);
    return;
  }
  if (e.repeat) return;
  switch (e.code) {
    case 'Enter':
      if (hubHold) break;
      if (state === 'title' || state === 'result') { e.preventDefault(); startRun(); }
      break;
    case 'Escape': case 'KeyP':
      if (state === 'play') pause();
      else if (state === 'paused') resume();
      else if (state === 'result') showTitle();
      break;
    case 'KeyR':
      if (!hubHold && !finishing && (state === 'play' || state === 'result' || state === 'paused')) startRun();
      break;
    case 'KeyM': toggleMute(); break;
  }
});
window.addEventListener('keyup', (e) => {
  const k = KEYMAP[e.code];
  if (k) press(k, false);
});
window.addEventListener('blur', () => { for (const k in held) held[k] = false; });

// touch pads
for (const b of document.querySelectorAll('.touch button')) {
  const k = b.dataset.key;
  const on = (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('held'); press(k, true); sound.unlock(); };
  const off = () => { b.classList.remove('held'); press(k, false); };
  b.addEventListener('pointerdown', on);
  b.addEventListener('pointerup', off);
  b.addEventListener('pointercancel', off);
  b.addEventListener('lostpointercapture', off);
}

// ─── UI wiring ──────────────────────────────────────────────────────────────
$('btn-start').addEventListener('click', startRun);
$('btn-retry').addEventListener('click', startRun);
$('btn-menu').addEventListener('click', showTitle);
$('btn-restart').addEventListener('click', () => { startRun(); $('btn-restart').blur(); });
$('btn-pause').addEventListener('click', () => (state === 'paused' ? resume() : pause()));
$('btn-resume').addEventListener('click', resume);
$('btn-pause-menu').addEventListener('click', showTitle);
$('btn-sound').addEventListener('click', toggleMute);
$('btn-hub').addEventListener('click', () => sendHub({ type: 'home' }));
$('btn-goals').addEventListener('click', () => sendHub({ type: 'goals' }));
if (!inHub()) document.querySelector('.hub-row').hidden = true;
for (const b of document.querySelectorAll('[data-level]')) {
  b.addEventListener('click', async () => {
    b.blur();
    if (hubHold) return;
    if (await unlock('level', b.dataset.level)) selectLevel(b.dataset.level, false);
    refreshPicks();
  });
}
$('btn-tank').addEventListener('click', async () => {
  if (tankAsked || hubHold) return;
  tankAsked = true;
  $('btn-tank').hidden = true;
  const right = await askHub('tank');
  if (right && state === 'play') {
    sim.fuel = params.fuel * SUPER_TANK;
    callout('Super tank!', '+50% thruster gas', true);
    sound.play('success');
  }
});
window.addEventListener('pointerdown', () => sound.unlock(), { once: false });
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play' && !hubHold && !finishing) pause(); });

function setState(s) {
  state = s;
  document.body.dataset.state = s;
  $('title').hidden = s !== 'title';
  $('result').hidden = s !== 'result';
  $('pause').hidden = s !== 'paused';
  sendHub({ type: 'phase', playing: s === 'play' || s === 'paused' });
}

function selectLevel(id, restart) {
  if (!levels[id]) return;
  levelId = id;
  store.set('roadster.level', id);
  for (const b of document.querySelectorAll('.mode')) b.setAttribute('aria-checked', String(b.dataset.level === id));
  for (const w in worlds) worlds[w].visible = w === id;
  sim = new Sim(levels[id], params);
  fx.clear();
  snapCamera = true;
  if (restart) startRun();
  else { demoRun = 0; newDemo(); }
  sound.play('tick');
}

function startRun() {
  sound.unlock();
  sim = new Sim(levels[levelId], params);
  tankAsked = !inHub();
  finishing = false;
  fx.clear();
  vis.pitch = vis.pitchV = vis.squash = vis.squashV = 0;
  resultTimer = 0;
  slowmo = 1;
  lastRotMark = 0;
  for (const k in held) held[k] = false;
  releasePressed = false;
  sendHub({ type: 'run' }); // a new run: the hub counts today's runs
  setState('play');
  callout('');
  $('btn-start').blur();
}

function showTitle() {
  setState('title');
  refreshPicks();
  sim = new Sim(levels[levelId], params);
  newDemo();
  renderBest();
  $('btn-start').focus({ preventScroll: true });
}

function pause() { if (state === 'play') { setState('paused'); $('btn-resume').focus(); } }
function resume() { if (state === 'paused') { setState('play'); $('btn-resume').blur(); } }

function toggleMute() {
  sound.unlock();
  sound.setMuted(!sound.muted);
  document.body.classList.toggle('muted', sound.muted);
  sendHub({ type: 'sound', on: !sound.muted });
}

// ─── School Games Hub: the menu's world and paint picks (the original's tuning panel is left out) ───────────────
for (const b of document.querySelectorAll('[data-preset]')) {
  b.addEventListener('click', async () => {
    b.blur();
    if (hubHold) return;
    const id = b.dataset.preset;
    if (await unlock('world', id)) {
      worldName = id;
      store.set('roadster.world', id);
      params = { ...DEFAULT_PARAMS, ...PRESETS[id] };
      applyWorldLook();
      sim.setParams(params);
      demoRun = 0;
      if (state === 'title') newDemo();
      sound.play('tick');
    }
    refreshPicks();
  });
}
for (const [id, p] of Object.entries(PAINTS)) {
  const b = document.createElement('button');
  b.dataset.paint = id;
  b.title = p.label;
  b.setAttribute('aria-label', p.label);
  b.innerHTML = `<i style="--c:#${p.color.toString(16).padStart(6, '0')}"></i>`;
  b.addEventListener('click', async () => {
    b.blur();
    if (hubHold) return;
    if (await unlock('paint', id)) {
      paintName = id;
      applyPaint(car.paint, id);
      store.set('roadster.paint', id);
      sound.play('tick');
    }
    refreshPicks();
  });
  $('paints').append(b);
}
/** Ticks, locks and the chosen ones on the menu. Without the hub, locked ones can't be picked. */
function refreshPicks() {
  const mark = (b, type, id, chosen) => {
    const open = have(type, id);
    b.classList.toggle('locked', !open);
    b.disabled = !open && !inHub();
    if (b.getAttribute('role') === 'radio') b.setAttribute('aria-checked', String(chosen));
    else b.setAttribute('aria-pressed', String(chosen));
  };
  for (const b of document.querySelectorAll('.mode')) mark(b, 'level', b.dataset.level, b.dataset.level === levelId);
  for (const b of document.querySelectorAll('[data-preset]')) mark(b, 'world', b.dataset.preset, b.dataset.preset === worldName);
  for (const b of document.querySelectorAll('[data-paint]')) mark(b, 'paint', b.dataset.paint, b.dataset.paint === paintName);
}
refreshPicks();

// ─── HUD ────────────────────────────────────────────────────────────────────
const hud = {
  speed: $('t-speed'), alt: $('t-alt'), air: $('t-air'), rot: $('t-rot'),
  fuel: $('t-fuel'), fuelFill: $('fuel-fill'), fuelBar: $('fuel-bar'),
  chip: $('chip-suction'), chipText: $('suction-text'), hint: $('hint'),
  target: $('t-target'), window: $('t-window'), windowState: $('t-window-state'),
};
let hudClock = 0;
let lastHint = '';
let lastRotMark = 0;

function updateHud(dt) {
  hudClock += dt;
  if (hudClock < 1 / 20) return;
  hudClock = 0;
  const kmh = sim.speed * 3.6;
  hud.speed.textContent = Math.round(kmh);
  hud.alt.textContent = Math.max(0, sim.altitude).toFixed(1);
  hud.air.textContent = sim.airTime.toFixed(2);
  hud.rot.textContent = Math.round(Math.abs(sim.rot) * 180 / Math.PI);
  const pct = Math.round((sim.fuel / params.fuel) * 100);
  hud.fuel.textContent = `${pct}%`;
  hud.fuelFill.style.transform = `scaleX(${Math.min(1, sim.fuel / params.fuel)})`;
  hud.fuelBar.setAttribute('aria-valuenow', pct);
  hud.fuelBar.classList.toggle('low', pct < 25);

  const L = sim.level;
  const suctionOn = sim.mode === 'track' && sim.suction;
  hud.chip.classList.toggle('on', suctionOn);
  hud.chip.hidden = !L.suction;
  hud.chipText.textContent = suctionOn ? 'Suction on' : 'Suction off';

  if (L.targetSpeed) {
    hud.target.hidden = false;
    const [a, b] = L.targetSpeed;
    hud.window.textContent = `${Math.round(a * 3.6)}–${Math.round(b * 3.6)}`;
    const inWin = sim.mode === 'track' && !sim.landed && sim.speed >= a && sim.speed <= b;
    hud.target.classList.toggle('in', inWin);
    hud.windowState.textContent = inWin ? 'km/h · in window' : 'km/h';
  } else hud.target.hidden = true;

  setHint(hintText());
  $('btn-tank').hidden = tankAsked || hubHold || sim.mode !== 'track' || sim.landed || sim.s - sim.level.startS > 4;
}

// School Games Hub: hints name the on-screen buttons on a tablet or phone, the keys on a computer.
const K = touchFirst
  ? { gas: 'Gas', brake: 'Brake', boost: 'Boost', spin: 'Spin with the turn buttons', go: 'Let go', retry: 'Restart' }
  : { gas: '<kbd>↑</kbd>', brake: '<kbd>↓</kbd>', boost: '<kbd>Shift</kbd>', spin: 'Spin with <kbd>←</kbd><kbd>→</kbd>', go: '<kbd>Space</kbd>', retry: '<kbd>R</kbd>' };
function hintText() {
  const L = sim.level;
  if (sim.mode === 'air') return `${K.spin} · hold ${K.gas} for thrusters · land wheels down`;
  if (sim.mode === 'crash' || sim.mode === 'done') return `${K.retry} to try again`;
  if (sim.landed) return 'Rolling out…';
  if (L.kind === 'ramp') {
    if (sim.surf === L.main && sim.s > L.ceilingS0 - 1) return `Tap ${K.go} now!`;
    if (sim.s > L.rampS0) return `Keep holding ${K.gas}: suction holds you on`;
    return `Hold ${K.gas} to drive up the ramp`;
  }
  if (sim.v < 2) return `Hold ${K.gas} to drive · ${K.boost} to go faster`;
  return L.targetSpeed ? `Hit the kicker inside the speed window · ${K.brake} to slow down` : `Fly over every car · ${K.brake} to slow down`;
}

function setHint(h) {
  if (h === lastHint) return;
  lastHint = h;
  hud.hint.innerHTML = h;
}

let calloutTimer = 0;
function callout(text, sub = '', accent = false) {
  const el = $('callout');
  clearTimeout(calloutTimer);
  if (!text) { el.innerHTML = ''; return; }
  el.innerHTML = `<span class="pop${accent ? ' accent' : ''}">${text}${sub ? `<small>${sub}</small>` : ''}</span>`;
  calloutTimer = setTimeout(() => { el.innerHTML = ''; }, 1500);
}

function renderBest() {
  for (const el of document.querySelectorAll('[data-best]')) {
    const b = store.get(`roadster.best.${el.dataset.best}`, 0);
    el.textContent = b ? b.toLocaleString() : '—';
  }
}
renderBest();

const GRADE_TITLE = { perfect: 'Perfect landing', clean: 'Clean landing', rough: 'Rough landing' };
const CRASH_TEXT = {
  roof: 'Landed on the roof', angle: 'Came down crooked', hard: 'Hit the ground too hard',
  spin: 'Still spinning at touchdown', car: 'Hit a parked car', lost: 'Flew off the course',
};

function showResult(r) {
  const L = sim.level;
  $('result-level').textContent = L.title;
  const h = $('result-h');
  let title, sub;
  if (r.crashed) {
    title = 'Crashed';
    sub = CRASH_TEXT[r.reason] || 'Wrecked';
  } else if (L.kind === 'jump' && !r.success) {
    title = 'Came up short';
    sub = `Cleared ${r.cleared} of ${L.obstacles.length} cars`;
  } else {
    title = GRADE_TITLE[r.grade];
    sub = L.kind === 'ramp'
      ? `${flipName(r.flips)} · ${r.airTime.toFixed(2)} s air · ${Math.round(r.maxAlt)} m drop`
      : `All ${L.obstacles.length} cars cleared · top speed ${Math.round(r.topSpeed * 3.6)} km/h`;
  }
  h.textContent = title;
  h.classList.toggle('crash', r.crashed);
  $('result-sub').textContent = sub;
  const scored = r.crashed || (L.kind === 'jump' && !r.success) ? 0 : r.score;
  $('result-score').textContent = scored.toLocaleString();
  const bestKey = `roadster.best.${L.id}`;
  const best = store.get(bestKey, 0);
  const best$ = $('result-best');
  if (scored > best) {
    store.set(bestKey, scored);
    best$.textContent = 'New best';
    best$.classList.add('new');
  } else {
    best$.textContent = `Best ${best.toLocaleString()}`;
    best$.classList.remove('new');
  }
  // School Games Hub: most flips landed (J-ramps) and longest jump in the air, for the leaderboard.
  if (scored > 0) {
    if (L.kind === 'ramp') store.set('roadster.most.flips', Math.max(store.get('roadster.most.flips', 0), Math.round(r.flips * 2) / 2));
    store.set('roadster.most.air', Math.max(store.get('roadster.most.air', 0), Math.round(r.airTime * 100) / 100));
  }
  const cap = (v) => String(v).charAt(0).toUpperCase() + String(v).slice(1);
  const rows = r.items.map(([k, v, pts]) => `<tr><td>${k}</td><td>${cap(v)}</td><td>+${pts.toLocaleString()}</td></tr>`).join('');
  $('result-rows').innerHTML = rows || '<tr><td>No score this run</td><td></td><td></td></tr>';
  setState('result');
  renderBest();
  $('btn-retry').focus({ preventScroll: true });
}

/** School Games Hub: after a good run, a Landing bonus question (+20% on a right answer), then the results. */
async function finishRun(r) {
  const L = sim.level;
  const good = !r.crashed && !(L.kind === 'jump' && !r.success) && r.score > 0;
  if (good && inHub()) {
    finishing = true;
    const right = await askHub('bonus');
    finishing = false;
    if (right) {
      const extra = Math.round(r.score * LANDING_BONUS);
      r.items = [...r.items, ['Maths bonus', '+20%', extra]];
      r.score += extra;
    }
  }
  if (state === 'play') showResult(r);
}

function flipName(f) {
  const halves = Math.round(f * 2) / 2;
  if (halves < 0.5) return 'No flip';
  if (halves === 0.5) return 'Half flip';
  if (halves === 1) return '1 flip';
  return `${halves} flips`;
}

// ─── events from the sim ────────────────────────────────────────────────────
function handleEvents(live) {
  for (const e of sim.drainEvents()) {
    switch (e.type) {
      case 'airborne':
        if (!live) break;
        if (e.reason === 'release') { callout('Let go'); sound.play('release'); if (!reduceMotion) slowmo = 0.4; }
        else if (e.reason === 'overpowered') callout('Suction lost', '', true);
        else if (e.reason === 'lip') sound.play('release');
        break;
      case 'land': {
        const s = Math.min(1.6, e.impact / 7 + 0.3);
        vis.pitch = e.angle;
        vis.squashV -= e.impact * 0.06;
        shake = Math.max(shake, e.impact * 0.05);
        const b = bottomCenter();
        fx.dust(b.x, b.y, 0, s);
        if (live) {
          sound.play('land', s);
          const flips = Math.abs(sim.rot) / (Math.PI * 2);
          callout(GRADE_TITLE[e.grade], sim.level.kind === 'ramp' ? flipName(flips) : `${sim.cleared.size}/${sim.level.obstacles.length} cars`, e.grade === 'perfect');
          if (e.grade !== 'rough') sound.play('success');
        }
        break;
      }
      case 'crash':
        shake = Math.max(shake, 0.9);
        fx.sparks(sim.x, sim.y - 0.3, 0, 1.4);
        fx.dust(sim.x, Math.max(0, sim.y - 0.5), 0, 1.2);
        if (live) { sound.play('crash'); callout('Crashed', CRASH_TEXT[e.reason] || '', true); }
        break;
      case 'impact':
        fx.sparks(e.x, e.y, 0, Math.min(1.2, e.strength / 6));
        if (live) sound.play('impact', e.strength / 5);
        break;
      case 'clear':
        if (live) { sound.play('clear', e.count); if (e.count === sim.level.obstacles.length) callout('All clear', `${e.count}/${e.count}`); }
        break;
      case 'done':
        if (live) resultTimer = 0.9;
        else demoEndTimer = 2.2;
        break;
    }
  }
}

function bottomCenter() {
  return { x: sim.x + Math.sin(sim.th) * CAR.comY, y: sim.y - Math.cos(sim.th) * CAR.comY };
}

// ─── title-screen demo (autopilot) ──────────────────────────────────────────
let demoEndTimer = 0;
function newDemo() {
  sim = new Sim(levels[levelId], params);
  fx.clear();
  demoRun++;
  // alternate a half flip and a 1.5 flip on the J-ramp, vary jump speed
  const L = levels[levelId];
  const win = L.targetSpeed;
  const mid = win ? (win[0] + win[1]) / 2 : 14;
  demoOpts = L.kind === 'ramp'
    ? { spin: demoRun % 2 === 0 ? 1 : 0, releaseAfter: L.dims.TOP / 2 }
    : { targetSpeed: [mid, mid + 1.5, mid + 5][demoRun % 3] };
  // start the demo close to the action
  sim.s = L.kind === 'ramp' ? L.rampS0 - 60 : L.rampS0 - 55;
  sim.v = L.kind === 'ramp' ? 26 : Math.min(20, mid);
  sim.syncFromTrack();
  demoEndTimer = 0;
}

// ─── camera ─────────────────────────────────────────────────────────────────
const camPos = new THREE.Vector3(-20, 12, 60);
const camLook = new THREE.Vector3();
const CAM_DIR = new THREE.Vector3(-0.3, 0.13, 1).normalize();
let focusBlend = 0;
let snapCamera = true;
let filmOffset = 0;

function updateCamera(dt) {
  const L = sim.level;
  const lead = THREE.MathUtils.clamp(sim.vx * 0.25, -8, 8);
  const box = { minX: sim.x - 7 + Math.min(0, lead), maxX: sim.x + 7 + Math.max(0, lead), minY: sim.y - 3, maxY: sim.y + 3.5 };
  // pull the whole ramp into frame while the stunt is happening
  const near = sim.x > L.focusFrom && sim.x < L.focus.maxX + 30;
  const want = (sim.mode === 'air' || (sim.mode === 'track' && !sim.landed && near) || (sim.mode !== 'track' && near)) ? 1 : sim.landed ? 0.35 : 0;
  focusBlend += (want - focusBlend) * (1 - Math.exp(-dt * 1.6));
  const f = L.focus, w = focusBlend;
  box.minX = Math.min(box.minX, box.minX + (f.minX - box.minX) * w);
  box.maxX = Math.max(box.maxX, box.maxX + (f.maxX - box.maxX) * w);
  box.minY = Math.min(box.minY, box.minY + (f.minY - box.minY) * w);
  box.maxY = Math.max(box.maxY, box.maxY + (f.maxY - box.maxY) * w);
  box.minY = Math.max(box.minY, -1);

  const cx = (box.minX + box.maxX) / 2, cy = (box.minY + box.maxY) / 2;
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const titleScale = state === 'title' && camera.aspect > 1 ? 1.45 : 1;
  const need = Math.max((box.maxY - box.minY) * 1.25, ((box.maxX - box.minX) * 1.18 * titleScale) / camera.aspect);
  const dist = Math.max(16, need / 2 / halfH);
  const goal = new THREE.Vector3(cx, cy, 0).addScaledVector(CAM_DIR, dist);
  goal.y = Math.max(goal.y, 1.5);
  const k = snapCamera ? 1 : 1 - Math.exp(-dt * 2.6);
  camPos.lerp(goal, k);
  camLook.lerp(new THREE.Vector3(cx, cy, 0), k);
  snapCamera = false;

  camera.position.copy(camPos);
  const ov = window.__camOverride;
  if (ov) { camera.position.set(...ov.pos); camLook.set(...ov.look); }
  if (shake > 0.001 && !reduceMotion) {
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
  }
  shake *= Math.exp(-dt * 5);
  camera.lookAt(camLook);

  // on the title screen, slide the picture right so the type has room
  const fo = state === 'title' && camera.aspect > 1.1 ? -9 : 0;
  filmOffset += (fo - filmOffset) * (1 - Math.exp(-dt * 3));
  if (Math.abs(camera.filmOffset - filmOffset) > 0.001) { camera.filmOffset = filmOffset; camera.updateProjectionMatrix(); }

  key.position.set(sim.x - 25, sim.y + 55, 40);
  key.target.position.set(sim.x, Math.max(0, sim.y - 5), 0);
}

// ─── car visuals ────────────────────────────────────────────────────────────
const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpD = new THREE.Vector3();
const JET_RATE = { lift: 170, boost: 130, noseUp: 70, noseDown: 70 };

function updateCar(dt) {
  car.root.position.set(sim.x, sim.y, 0);
  car.root.rotation.z = sim.th;
  // springs: landing pitch settles, suspension squash
  vis.pitchV += (-vis.pitch * 90 - vis.pitchV * 14) * dt;
  vis.pitch += vis.pitchV * dt;
  vis.squashV += (-vis.squash * 220 - vis.squashV * 16) * dt;
  vis.squash += vis.squashV * dt;
  vis.squash = Math.max(-0.22, Math.min(0.12, vis.squash));
  car.body.rotation.z = vis.pitch;
  car.body.position.y = -0.5 + vis.squash;

  const onGround = sim.mode === 'track';
  vis.wheelSpin = onGround ? sim.v / car.wheelRadius : vis.wheelSpin * Math.exp(-dt * 0.6);
  for (const w of car.wheels) w.rotation.z -= vis.wheelSpin * dt;

  car.root.updateMatrixWorld();
  car.body.getWorldQuaternion(tmpQ);
  let liftLevel = 0;
  for (const j of car.jets) {
    const target = sim.jets[j.channel] || 0;
    const lvl = (j.level += (target - j.level) * (1 - Math.exp(-dt * (target > j.level ? 30 : 14))));
    if (j.channel === 'lift') liftLevel = Math.max(liftLevel, lvl);
    j.mesh.visible = lvl > 0.02;
    if (!j.mesh.visible) continue;
    const flicker = 0.85 + Math.random() * 0.3;
    j.mesh.scale.set(j.width * (0.8 + 0.2 * lvl), j.length * lvl * flicker, j.width * (0.8 + 0.2 * lvl));
    j.mat.opacity = 0.65 * lvl;
    // smoke from the nozzle
    const rate = JET_RATE[j.channel] * lvl * dt;
    const n = Math.floor(rate) + (Math.random() < rate % 1 ? 1 : 0);
    if (n) {
      j.mesh.getWorldPosition(tmpV);
      tmpD.copy(j.dir).applyQuaternion(tmpQ);
      for (let i = 0; i < n; i++) {
        const sp = 12 + Math.random() * 8;
        fx.spawn(tmpV.x, tmpV.y, tmpV.z,
          tmpD.x * sp + sim.vx * 0.5 + (Math.random() - 0.5) * 2,
          tmpD.y * sp + sim.vy * 0.5 + (Math.random() - 0.5) * 2,
          tmpD.z * sp + (Math.random() - 0.5) * 3,
          { life: j.channel === 'lift' ? 2 : 1.3, size: 1.0, grow: j.channel === 'lift' ? 4.2 : 3, alpha: 0.2 });
      }
    }
  }
  car.jetLight.intensity = liftLevel * 45;
  // lift jets near the ground kick up dust
  if (liftLevel > 0.3 && sim.altitude < 7 && Math.random() < dt * 30) {
    const b = bottomCenter();
    fx.spawn(b.x + (Math.random() - 0.5) * 2, 0.3, (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 14, 0.6, (Math.random() - 0.5) * 14,
      { life: 1.6, size: 1.2, grow: 3, alpha: 0.28 * (1 - sim.altitude / 7), color: [0.6, 0.6, 0.6] });
  }
}

// ─── main loop ──────────────────────────────────────────────────────────────
const DT = 1 / 240;
let acc = 0;
let last = performance.now();

function frame(now) {
  // rAF timestamps can precede the last reading (first frame, tab wake-up), so
  // clamp both ways; a negative step would push the camera away and stall physics
  const real = Math.min(0.1, Math.max(0, (now - last) / 1000));
  last = now;
  const live = state === 'play';
  const running = !hubHold && (state === 'play' || state === 'title' || state === 'result');
  slowmo += (1 - slowmo) * (1 - Math.exp(-real * 1.8));
  const dt = running ? real * params.timeScale * (live ? slowmo : 1) : 0;
  acc += dt;
  let steps = 0;
  while (acc >= DT && steps < 60) {
    const inp = live ? (window.__game?.auto ? autopilot(sim, window.__game.auto) : playerInput()) : state === 'title' ? autopilot(sim, demoOpts) : EMPTY_INPUT;
    sim.step(DT, inp);
    if (live) releasePressed = false;
    handleEvents(live);
    acc -= DT;
    steps++;
  }
  if (steps === 60) acc = 0;

  // rotation milestones every half turn
  if (live && sim.mode === 'air') {
    const mark = Math.floor(Math.abs(sim.rot) / Math.PI + 0.1);
    if (mark > lastRotMark) { lastRotMark = mark; if (mark >= 2) { callout(`${mark * 180}°`); sound.play('flip'); } }
  }

  if (resultTimer > 0 && !hubHold) { resultTimer -= real; if (resultTimer <= 0 && state === 'play' && !finishing) void finishRun(sim.result); }
  if (state === 'title' && demoEndTimer > 0) { demoEndTimer -= real; if (demoEndTimer <= 0) newDemo(); }

  updateCar(dt);
  fx.update(dt, params.gravity);
  updateCamera(real);
  if (live) updateHud(real);
  sound.update({
    speed: sim.speed,
    throttle: live && sim.mode === 'track' && held.up ? 1 : 0,
    jets: Math.max(sim.jets.lift, sim.jets.boost * 0.8, Math.max(sim.jets.noseUp, sim.jets.noseDown) * 0.45),
    air: sim.mode === 'air',
    active: live || state === 'result',
  });
  composer.render();
  window.__roadster = { sim, state, camera };
}

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  fx.setViewport(h * renderer.getPixelRatio(), camera.fov);
}
window.addEventListener('resize', resize);
resize();

// boot
selectLevel(levelId, false);
setState('title');
refreshPicks();
renderer.setAnimationLoop(frame);

// School Games Hub: the hub's questions and cards hold the game; its sound switch is the game's too.
onHub({
  pause(on) {
    hubHold = on;
    for (const k in held) held[k] = false;
    releasePressed = false;
    document.body.classList.toggle('held', on);
  },
  sound(on) {
    sound.setMuted(!on);
    document.body.classList.toggle('muted', sound.muted);
  },
});
sendHub({ type: 'ready' });

// test / debug hooks
window.__game = {
  start: startRun, title: showTitle, selectLevel,
  press, get sim() { return sim; }, get state() { return state; },
  setTimeScale(v) { params.timeScale = v; },
  /** Tests: autopilot options to let the computer drive a run (null: the player drives). */
  auto: null,
};
