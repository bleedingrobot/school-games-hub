// ---------------------------------------------------------------------------
// Bootstrap and app flow:
//   title → (match | tutorial) ⇄ pause / settings → summary → title
// ---------------------------------------------------------------------------
import './fonts.css';
import { createRenderer } from './world/renderer.js';
import { createLighting } from './world/lighting.js';
import { createField } from './world/field.js';
import { createCornerFlags } from './world/flags.js';
import { createGoalposts } from './world/posts.js';
import { createStadium } from './world/stadium.js';
import { createSky } from './world/sky.js';
import { createCrowd } from './world/crowd.js';
import { createScenery } from './world/scenery.js';
import { createLookdev } from './world/lookdev.js';
import { createPost } from './world/post.js';
import { createTee, createBall, createTryMarker } from './world/props.js';
import { BALLS, ballSwatch, paintBall } from './world/ball.js';
import { askHub, inHub, onHub, sendHub, takeTurn, turnsAllowed, turnsLeft } from './hub.js';
import { createAimPreview } from './world/aimPreview.js';
import { createTeeGuide } from './world/teeGuide.js';
import { createCameraRig } from './world/cameraRig.js';
import { createInput } from './input/input.js';
import { keyLabel } from './input/bindings.js';
import { createLoop } from './core/loop.js';
import { createRng } from './core/rng.js';
import { settings } from './settings/settings.js';
import { scores } from './settings/scores.js';
import { createGame } from './game/game.js';
import * as hud from './ui/hud.js';
import * as screens from './ui/screens.js';
import { createTutorial } from './ui/tutorial.js';
import { createAudioEngine } from './audio/engine.js';
import { createSfx } from './audio/sfx.js';
import { createCrowdAudio } from './audio/crowd.js';
import { createMusic } from './audio/music.js';
import { createConfetti } from './world/fx.js';
import { createHeatmap } from './world/heatmap.js';
import { hashSeed } from './core/rng.js';
import { todayKey } from './modes/modes.js';
import { createHaptics } from './ui/haptics.js';
import { reducedMotion, onSystemMotionChange } from './ui/motion.js';

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
let rig;
let post;
let loopRef = null;
const { scene, camera, renderer, adapt, setAdaptive } = createRenderer(document.getElementById('stage'), () => {
  rig?.fitAspect();
  post?.resize(window.innerWidth, window.innerHeight);
  loopRef?.invalidate();
});
rig = createCameraRig(camera);
rig.fitAspect();
post = createPost(renderer, scene, camera);

const sceneryRng = createRng(1); // fixed seed: scenery looks the same every load
const sky = createSky(scene);
const lighting = createLighting(scene);
createField(scene);
const flags = createCornerFlags(scene);
createGoalposts(scene);
const stadium = createStadium(scene);
const crowd = createCrowd(scene, stadium.rows, sceneryRng);
const scenery = createScenery(scene, sceneryRng);
const mobile = matchMedia('(pointer: coarse)').matches;
const tee = createTee(scene);
const ball = createBall(scene);
const tryMarker = createTryMarker(scene);
const preview = createAimPreview(scene);
const teeGuide = createTeeGuide(scene);
const confetti = createConfetti(scene);
const heatmap = createHeatmap(scene);
const lookdev = createLookdev({
  renderer, scene, sky, lighting, crowd, scenery, post, mobile,
  ballMap: ball.userData.map,
  getBloomSetting: () => settings.get().glow,
});
// School Games Hub: the sunny Kiwi park (K) is the game's look; ?look=A|B|C keeps the original looks reachable
lookdev.apply(new URLSearchParams(location.search).get('look')?.toUpperCase() || 'K');

// Shadows only re-render when a shadow caster (the ball) has moved
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
const lastBall = { p: ball.position.clone(), q: ball.quaternion.clone(), v: ball.visible };
function updateShadowsIfMoved() {
  if (!ball.position.equals(lastBall.p) || !ball.quaternion.equals(lastBall.q) || ball.visible !== lastBall.v) {
    renderer.shadowMap.needsUpdate = true;
    lastBall.p.copy(ball.position);
    lastBall.q.copy(ball.quaternion);
    lastBall.v = ball.visible;
  }
}

// ---------------------------------------------------------------------------
// Input, settings, tutorial
// ---------------------------------------------------------------------------
const input = createInput({ surface: renderer.domElement, getBindings: () => settings.get().bindings });
hud.setDevice(input.lastDevice);
hud.setHandedness(settings.get().handedness);
// ---------------------------------------------------------------------------
// Audio, haptics, motion
// ---------------------------------------------------------------------------
const audio = createAudioEngine();
const sfx = createSfx(audio);
const crowdAudio = createCrowdAudio(audio);
const music = createMusic(audio);
const haptics = createHaptics(() => settings.get().haptics);
const reduced = () => reducedMotion(settings.get().reduceMotion);

function applyAudioSettings(s) {
  audio.setVolumes({ ...s.volumes, muted: s.muted });
}
function applyMotion() {
  document.body.classList.toggle('reduce-motion', reduced());
}
function applyA11y(s) {
  document.documentElement.style.setProperty('--ui-scale', String(s.textScale));
  document.body.classList.toggle('high-contrast', s.highContrast);
  preview.setBold(s.highContrast);
}
applyA11y(settings.get());
applyAudioSettings(settings.get());
applyMotion();
onSystemMotionChange(applyMotion);

let lastGlow = settings.get().glow;
settings.subscribe((s) => {
  hud.setHandedness(s.handedness);
  input.refreshBindings();
  applyAudioSettings(s);
  applyMotion();
  applyA11y(s);
  updateMusic();
  loopRef?.invalidate();
  if (s.glow !== lastGlow) {
    lastGlow = s.glow;
    lookdev.apply(lookdev.current);
  }
});

const tutorial = createTutorial({ keyLabelFor: (action) => keyLabel(settings.get().bindings[action]?.[0]) });
let lastPhase = 'idle';

input.on('device', (d) => {
  hud.setDevice(d);
  tutorial.phase(lastPhase, d); // re-word the coach mark for the new device
});

// ---------------------------------------------------------------------------
// Game
// ---------------------------------------------------------------------------
let rng = createRng((Math.random() * 2 ** 32) >>> 0);
const app = { mode: 'title' }; // title | playing | paused | summary

const game = createGame({
  world: { ball, tee, tryMarker, preview, teeGuide, flags },
  rig,
  camera,
  input,
  settings,
  rng: () => rng(),
  onPhase(phase) {
    lastPhase = phase;
    announcePhase(phase);
    tutorial.phase(phase, input.lastDevice);
    heatmap.visible = game.state.mode === 'practice' && ['tee', 'aim', 'flight', 'result', 'timeup'].includes(phase);
    refreshHubButtons(phase);
  },
  onMatchEnd(summary) {
    if (summary.mode === 'tutorial') {
      showTitle();
      return;
    }
    const record = summary.mode === 'pressure'
      ? scores.recordPressure(summary)
      : summary.mode === 'daily'
        ? scores.recordDaily({ points: summary.points, date: todayKey() })
        : scores.recordMatch(summary);
    screens.fillSummary({ ...summary, record });
    game.setActive(false);
    app.mode = 'summary';
    updateMusic();
    screens.open('screen-summary', { focus: 'btn-again' });
    hubPhase();
  },
});

// ---------------------------------------------------------------------------
// Feedback: every input and outcome gets sound, a visual and (on phones) a buzz
// ---------------------------------------------------------------------------
let cheer = 0; // crowd on its feet, decays after a goal
game.on('teeStep', () => {
  sfx.tick(0.9);
  haptics.tick();
});
game.on('aimTick', ({ deg }) => {
  sfx.tick(1.25);
  if (deg % 5 === 0) haptics.tick();
});
game.on('elevTick', () => sfx.tick(1.05));
game.on('meterStart', () => {
  sfx.blip(true);
  haptics.tick();
});
game.on('kick', ({ power, result }) => {
  sfx.kick(power);
  sfx.whoosh(Math.min(result.crossing?.t ?? result.landing?.t ?? 1.5, 2) + 0.3);
  haptics.kick(power);
  if (!reduced()) rig.shake(0.025 + power * 0.03);
});
game.on('post', (hit) => {
  sfx.doink();
  crowdAudio.gasp();
  haptics.doink();
  hud.doink();
  if (!reduced()) rig.shake(0.05);
});
game.on('land', () => sfx.thud());
game.on('clockTick', ({ left }) => sfx.tick(left <= 3 ? 0.6 : 0.8));
game.on('result', ({ scored, focus }) => {
  if (game.state.mode === 'practice') {
    heatmap.update(game.state.log);
    scores.update('practice', { kicks: scores.get().practice.kicks + 1, goals: scores.get().practice.goals + (scored ? 1 : 0) });
  }
  if (scored && game.state.mode !== 'practice' && game.state.mode !== 'tutorial') scores.recordGoal(game.state.teeDist);
  if (scored) {
    crowdAudio.cheer(true);
    haptics.goal();
    hud.floatPoints(2);
    confetti.burst({ x: focus.x, y: Math.max(focus.y, 4), z: focus.z }, { calm: reduced() });
    cheer = 1;
    goalBonus();
  } else {
    crowdAudio.groan();
    haptics.miss();
  }
});

// Crowd tension follows the kick: settling in, the run-up, the flight
let lastTension = -1;
function crowdTension() {
  const s = game.state;
  if (app.mode !== 'playing') return 0.1;
  if (s.state === 'aim') return s.meter.running || s.drag ? 0.65 : 0.35;
  if (s.state === 'flight' && s.flight && !s.flight.revealed) {
    const toGo = s.flight.revealT - s.flight.t;
    return Math.min(1, 0.6 + 0.4 * (1 - Math.min(toGo, 2) / 2));
  }
  return 0.2;
}

function updateMusic() {
  const wanted = settings.get().menuMusic && (app.mode === 'title' || app.mode === 'summary');
  if (wanted && !music.playing) music.start();
  else if (!wanted && music.playing) music.stop();
}
audio.onReady(updateMusic);

// UI click sound on every button press
document.addEventListener('click', (e) => {
  if (e.target instanceof HTMLElement && e.target.closest('button')) sfx.uiClick();
});

// Screen readers hear what each phase needs, in the same words as the HUD
function announcePhase(phase) {
  const text = (id) => document.getElementById(id)?.textContent ?? '';
  requestAnimationFrame(() => {
    if (phase === 'establish') hud.announce(`${text('caption-text')}. ${text('wind-label')}.`);
    else if (phase === 'tee') hud.announce(`Place the tee. ${text('tee-info')}. ${text('tee-hint')}.`);
    else if (phase === 'aim') hud.announce(`Aim. ${text('aim-info')}. ${text('aim-hint')}.`);
    else if (phase === 'result') hud.announce(`${text('result-title')}. ${text('result-why')}. Score ${text('hud-points')}.`);
  });
}

const loop = createLoop({
  step(dt) {
    game.update(dt);
    cheer = Math.max(0, cheer - dt / 3.5);
    crowd.update(game.state.time, reduced() ? cheer * 0.3 : cheer);
    confetti.update(dt);
    const tension = crowdTension();
    if (Math.abs(tension - lastTension) > 0.04) {
      crowdAudio.setTension(tension);
      lastTension = tension;
    }
  },
  render(now) {
    if (now) adapt(now);
    updateShadowsIfMoved();
    post.render();
  },
});
loopRef = loop;

// ---------------------------------------------------------------------------
// Flow
// ---------------------------------------------------------------------------
function showTitle() {
  tutorial.finish();
  screens.closeAll();
  loop.resume();
  audio.resume();
  game.idle();
  app.mode = 'title';
  updateMusic();
  screens.setTitleBest(scores.get(), todayKey());
  paintTurns();
  screens.open('screen-title', { focus: turnsLeft() > 0 ? 'btn-play' : 'btn-howto' });
  hubPhase();
}

/** The matches-left line on the title screen; the mode buttons wait for tomorrow when none are left. */
function paintTurns() {
  const note = document.getElementById('title-turns');
  const n = turnsAllowed();
  const left = turnsLeft();
  note.hidden = n === null;
  note.classList.toggle('is-done', left === 0);
  note.textContent = left === 0 ? `🌙 That's ${n} matches today! Come back tomorrow for more.` : `Matches today: ${left} of ${n} left`;
  for (const id of ['btn-play', 'btn-practice', 'btn-pressure', 'btn-daily']) document.getElementById(id).disabled = left === 0;
}

let lastMode = 'match';
let matchRng = rng;

/** Start any mode. Daily uses a date seed so everyone gets the same ten kicks. */
function startMode(mode) {
  if (!takeTurn()) return showTitle(); // today's matches are used up
  screens.closeAll();
  loop.resume();
  audio.resume();
  app.mode = 'playing';
  lastMode = mode;
  updateMusic();
  if (mode === 'daily') rng = createRng(hashSeed(`daily:${todayKey()}`));
  else rng = matchRng;
  heatmap.update([]);
  game.start(mode, { practice: settings.get().practice });
  document.getElementById('btn-practice-options').hidden = mode !== 'practice';
  if (!settings.get().tutorialDone && mode !== 'practice') tutorial.start(() => settings.set({ tutorialDone: true }));
  tutorial.phase(lastPhase, input.lastDevice);
  retryUsed = false;
  hubPhase();
}

function startMatch() {
  startMode('match');
}

const syncPractice = screens.bindPractice(settings);
function openPractice() {
  syncPractice();
  screens.open('screen-practice', { focus: 'btn-practice-start' });
}

function startTutorial() {
  screens.closeAll();
  loop.resume();
  audio.resume();
  app.mode = 'playing';
  updateMusic();
  game.start('tutorial');
  tutorial.start(() => settings.set({ tutorialDone: true }));
  tutorial.phase(lastPhase, input.lastDevice);
}

function pause() {
  if (app.mode !== 'playing') return;
  app.mode = 'paused';
  loop.pause();
  audio.suspend();
  game.setActive(false);
  screens.open('screen-pause', { focus: 'btn-resume' });
  hubPhase();
}

function resume() {
  if (app.mode !== 'paused') return;
  screens.closeAll();
  app.mode = 'playing';
  loop.resume();
  audio.resume();
  game.setActive(true);
  hubPhase();
}

function openSettings() {
  screens.open('screen-settings', { focus: 'btn-settings-done' });
}

/** Esc / gamepad B / pause key: step back one level. */
function back() {
  if (screens.top() === 'screen-settings' || screens.top() === 'screen-practice') screens.close();
  else if (app.mode === 'paused') resume();
  else if (app.mode === 'playing') pause();
}

const on = (id, fn) => document.getElementById(id).addEventListener('click', fn);
on('btn-play', startMatch);
on('btn-howto', startTutorial);
on('btn-settings', openSettings);
on('btn-resume', resume);
on('btn-restart', () => startMode(lastMode));
on('btn-practice', openPractice);
on('btn-pressure', () => startMode('pressure'));
on('btn-daily', () => startMode('daily'));
on('btn-practice-start', () => startMode('practice'));
on('btn-practice-back', () => screens.close());
on('btn-practice-options', openPractice);
on('btn-pause-howto', startTutorial);
on('btn-pause-settings', openSettings);
on('btn-quit', showTitle);
on('btn-settings-done', () => screens.close());
on('btn-again', () => startMode(lastMode));
on('btn-summary-title', showTitle);
hud.onPause(pause);

screens.bindSettings(settings, {
  glowDefault: () => post.bloom,
  reducedDefault: () => reduced(),
  hapticsSupported: haptics.supported,
});

input.on('press', ({ action }) => {
  if (action === 'mute') {
    settings.set({ muted: !settings.get().muted });
    return;
  }
  if (action === 'pause' || action === 'back') {
    back();
    return;
  }
  if (!screens.isOpen()) return;
  // Gamepad menu navigation (keyboard uses Tab / arrows natively)
  if (action === 'navUp' || action === 'navLeft') screens.moveFocus(-1);
  else if (action === 'navDown' || action === 'navRight') screens.moveFocus(1);
  else if (action === 'confirm') screens.activateFocused();
});

// Auto-pause (and silence) when the tab is hidden
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
    audio.suspend();
  } else if (app.mode !== 'paused') {
    audio.resume();
  }
});

// ---------------------------------------------------------------------------
// School Games Hub (src/hub.js): the hub's buttons, maths moments, ball designs, pause and sound
//   Coach's tip (tip):     tee or aim, once a kick in Match, Daily and Pressure while the aim line is short: full line
//   Second chance (retry): after a missed kick, once a game in Match, Daily and Pressure: take that kick again
//   New ball (ball):       the first pick of each ball design in the ball picker
// ---------------------------------------------------------------------------
const SCORED_MODES = ['match', 'daily', 'pressure'];
const BALLS_KEY = 'rgk.balls';
let retryUsed = false;
let hubAsking = false;
let hubPaused = false;
const tipBtn = document.getElementById('btn-tip');
const retryBtn = document.getElementById('btn-retry');

function readBalls() {
  try {
    const v = JSON.parse(localStorage.getItem(BALLS_KEY) ?? '{}');
    const unlocked = Array.isArray(v.unlocked) ? v.unlocked.filter((id) => BALLS.some((b) => b.id === id)) : [];
    const worn = BALLS.some((b) => b.id === v.worn) ? v.worn : 'classic';
    return { unlocked, worn };
  } catch {
    return { unlocked: [], worn: 'classic' };
  }
}
function writeBalls(v) {
  try {
    localStorage.setItem(BALLS_KEY, JSON.stringify(v));
  } catch {
    /* storage off: the ball still changes for now */
  }
}
const ballOpen = (id, v = readBalls()) => id === 'classic' || v.unlocked.includes(id);
paintBall(ball, readBalls().worn);

function hubPhase() {
  sendHub({ type: 'phase', playing: app.mode === 'playing' });
}

function refreshHubButtons(phase = lastPhase) {
  const scoredMode = SCORED_MODES.includes(game.state.mode);
  tipBtn.hidden = !inHub() || !scoredMode || !(phase === 'tee' || phase === 'aim') || !game.tipHelps();
  tipBtn.disabled = hubAsking;
  retryBtn.hidden = !inHub() || !scoredMode || retryUsed || phase !== 'result' || !game.canRetake();
  retryBtn.disabled = hubAsking;
  game.setResultWait(!retryBtn.hidden || hubAsking); // and while its question is fetched and answered
}

async function hubMoment(kind) {
  if (hubAsking) return false;
  hubAsking = true;
  refreshHubButtons();
  const right = await askHub(kind);
  hubAsking = false;
  return right;
}

// Goal bonus: every goal in Match or Daily asks one ladder question; right = +1 point.
const BONUS_MODES = ['match', 'daily'];
async function goalBonus() {
  if (!inHub() || !BONUS_MODES.includes(game.state.mode)) return;
  await new Promise((r) => setTimeout(r, 900)); // let the cheer land first
  if (await hubMoment('bonus')) game.addBonus(1);
  refreshHubButtons();
}

tipBtn.addEventListener('click', async () => {
  if (!game.tipHelps()) return;
  if (await hubMoment('tip')) game.giveTip();
  refreshHubButtons();
});

retryBtn.addEventListener('click', async () => {
  if (retryUsed || !game.canRetake()) return;
  retryUsed = true; // once a game, right or wrong
  if (await hubMoment('retry')) game.retake();
  refreshHubButtons();
});

function fillBalls() {
  const grid = document.getElementById('ball-grid');
  const v = readBalls();
  grid.replaceChildren(
    ...BALLS.map((b) => {
      const open = ballOpen(b.id, v);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn ball-pick${open ? '' : ' locked'}${v.worn === b.id ? ' worn' : ''}`;
      btn.setAttribute('aria-pressed', String(v.worn === b.id));
      btn.append(ballSwatch(b.id));
      const name = document.createElement('span');
      name.textContent = b.name;
      const note = document.createElement('small');
      note.textContent = v.worn === b.id ? 'Kicking with it' : open ? 'Tap to use' : '🔒 Answer to unlock';
      btn.append(name, note);
      btn.disabled = hubAsking;
      btn.addEventListener('click', () => void pickBall(b.id));
      return btn;
    }),
  );
}

async function pickBall(id) {
  if (hubAsking) return;
  let v = readBalls();
  if (!ballOpen(id, v)) {
    fillBalls();
    const right = await hubMoment('ball');
    if (!right) return fillBalls();
    v = readBalls();
    v.unlocked = [...new Set([...v.unlocked, id])];
  }
  v.worn = id;
  writeBalls(v);
  paintBall(ball, id);
  loop.invalidate();
  fillBalls();
}

if (inHub()) {
  document.querySelector('.hub-row').hidden = false;
  document.getElementById('btn-pause-hub').hidden = false;
}
on('btn-hub', () => sendHub({ type: 'home' }));
on('btn-pause-hub', () => sendHub({ type: 'home' }));
on('btn-goals', () => sendHub({ type: 'goals' }));
on('btn-balls', () => {
  fillBalls();
  screens.open('screen-balls', { focus: 'btn-balls-done' });
});
on('btn-balls-done', () => screens.close());

// A question or a hub card is up: the game waits (the shot clock too), and carries on after.
onHub({
  turns() {
    if (app.mode === 'title') paintTurns();
  },
  pause(on) {
    if (on && app.mode === 'playing' && !hubPaused) {
      hubPaused = true;
      loop.pause();
      game.setActive(false);
    } else if (!on && hubPaused) {
      hubPaused = false;
      if (app.mode === 'playing') {
        loop.resume();
        game.setActive(true);
      }
    }
  },
  sound(on) {
    if (settings.get().muted === !on) return;
    settings.set({ muted: !on });
  },
});
let lastMuted = settings.get().muted;
settings.subscribe((s) => {
  if (s.muted !== lastMuted) {
    lastMuted = s.muted;
    sendHub({ type: 'sound', on: !s.muted });
  }
});

showTitle();
loop.start();
sendHub({ type: 'ready' });

