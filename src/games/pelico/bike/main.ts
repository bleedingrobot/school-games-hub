/**
 * Pelico Mania's screens and rides: the map of six worlds, Fish Rush and the garage, then what you see round a ride. The
 * physics is Bukati's (phys.ts), the drawing is in scene.ts. The four maths moments are asked of the hub from here (hub.ts
 * askHub): super wings, two more helmets, the gold star and each new bike.
 */
import './bike.css';
import { rideCanvas } from './bird';
import { readGhost, Recorder } from './ghost';
import { askHub, onHub, sendHub, type Moment, closed } from './hub';
import { HELMETS, noKeys, STEP, Track, World, type Ev, type Keys } from './phys';
import { Pilot, SKILLS } from './pilot';
import { RIDES, rideById, type Ride } from './rides';
import { allStars, cleared, endGo, keepSave, nextStage, save, stageState, starsOn, type Stars } from './save';
import { Scene } from './scene';
import { Sound } from './sound';
import { rushStage, STAGES, WORLDS, type Pt, type Stage } from './stages';
import { goalMet, GOALS, goalText, Rush } from './tour';

type Screen = 'tour' | 'rush' | 'garage';
interface Go {
  stage: Stage;
  w: World;
  rush: Rush | null;
  wings: 'ready' | 'asking' | 'on' | 'used';
  rescue: boolean;
  goldAsked: boolean;
  tape: Recorder;
  ghost: ReturnType<typeof readGhost>;
  /** The first key hasn't been pressed yet: nothing moves and no time passes. */
  waiting: boolean;
}

/** A crash helmet: the only one emoji has is a soldier's. */
const HELMET = '<svg class="helm" viewBox="0 0 32 28" role="img" aria-label="helmets"><path d="M3 19C2 8 9 2 17 2s13 6 12 15l-1 4H16l-2 5H7c-3 0-4-3-4-7Z" fill="#2f9bff" stroke="#fff" stroke-width="2"/><path d="M17 11h12v6H18c-2 0-3-6-1-6Z" fill="#17202e"/><path d="M6 9c2-3 5-5 9-5" stroke="#bfe2ff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const $ = (id: string) => document.getElementById(id) as HTMLElement;
const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const sound = new Sound();
sound.musicOn = save.music;
const touch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', touch);
const scene = new Scene($('stage') as HTMLCanvasElement, rideById(save.ride));
const TOTAL = STAGES.length * 3;
const firstOf = (world: number) => STAGES.find((s) => s.world === world)!;

let today = '';
/** New stages allowed today (null: no limit). Without a hub, no limit. */
let allowed: number | null = null;
let hubPause = false;
let soundOn = true;
let screen: Screen = 'tour';
let world = (nextStage(save) ?? STAGES[0]).world;
let go: Go | null = null;
/** Behind the menu a practice rider rides the world you are looking at. */
let demo: { w: World; pilot: Pilot } | null = null;
let auto: Pilot | null = null;

// ---------------------------------------------------------------- keys

const down = noKeys();
const KEYS: Record<string, keyof Keys> = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'wing', ' ': 'wing', w: 'wing', a: 'leanL', d: 'leanR', ',': 'leanL', '.': 'leanR',
};
const letGo = () => { Object.assign(down, noKeys()); document.querySelectorAll('.key.on').forEach((k) => k.classList.remove('on')); fingers.clear(); };
const fingers = new Map<number, HTMLElement>();
function setKey(k: keyof Keys, on: boolean): void {
  down[k] = on;
  document.querySelector(`[data-key="${k}"]`)?.classList.toggle('on', on);
  if (on && go?.waiting && !paused()) { go.waiting = false; sound.unlock(); }
}
/** Fingers can slide from one button to the next without lifting. */
function finger(id: number, x: number, y: number, on: boolean): void {
  const at = on ? (document.elementFromPoint(x, y)?.closest('.key') as HTMLElement | null) : null, was = fingers.get(id) ?? null;
  if (at === was) return;
  if (at) fingers.set(id, at); else fingers.delete(id);
  if (was && ![...fingers.values()].includes(was)) setKey(was.dataset.key as keyof Keys, false);
  if (at) setKey(at.dataset.key as keyof Keys, true);
}
for (const pad of document.querySelectorAll<HTMLElement>('.pad')) {
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); finger(e.pointerId, e.clientX, e.clientY, true); });
  pad.addEventListener('contextmenu', (e) => e.preventDefault());
}
window.addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId) || (e.pointerType === 'touch' && go && !$('hud').hidden && (e.target as HTMLElement).closest?.('.pad'))) finger(e.pointerId, e.clientX, e.clientY, true); });
for (const t of ['pointerup', 'pointercancel'] as const) window.addEventListener(t, (e) => finger(e.pointerId, 0, 0, false));
window.addEventListener('blur', letGo);
window.addEventListener('pointerdown', () => sound.unlock());
window.addEventListener('keydown', (e) => {
  const k = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
  if (!go || !$('card').hidden) { if (e.key === 'Escape' && stopped) shut(); return; }
  if (k) { e.preventDefault(); if (!e.repeat) setKey(k, true); return; }
  if (e.repeat) return;
  if (e.key === 'Escape' || e.key === 'p') pauseCard(); else if (e.key === '1') void wantWings(); else if (e.key === 'r' && !paused()) { go.w.back(); }
});
window.addEventListener('keyup', (e) => { const k = KEYS[e.key] ?? KEYS[e.key.toLowerCase()]; if (k) setKey(k, false); });

// ---------------------------------------------------------------- waiting and cards

let stopped = false;
const paused = () => hubPause || document.hidden || stopped || !$('card').hidden;
function settle(): void {
  sound.asleep = document.hidden;
  if (paused()) { sound.ride(0, false, false, false); letGo(); }
  sound.music(go?.rush ? 'rush' : 'ride', go ? 0.17 : 0.3);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && go && !go.waiting && $('card').hidden) pauseCard(); settle(); });

function card(html: string): HTMLElement {
  const box = el(`<div class="box" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  $('hud').hidden = true;
  settle();
  box.querySelector<HTMLElement>('.btn--main, .gold')?.focus({ preventScroll: true });
  return box;
}
function shut(): void {
  $('card').hidden = true;
  $('card').replaceChildren();
  $('hud').hidden = !go;
  stopped = false;
  settle();
}
const on = (box: HTMLElement, sel: string, fn: (b: HTMLButtonElement) => void) => box.querySelectorAll<HTMLButtonElement>(sel).forEach((b) => b.addEventListener('click', () => { sound.unlock(); fn(b); }));

// Games Hub: the gold star question opens by itself about a second after its card shows, at most once every two minutes.
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
function autoOffer(stillThere: () => boolean, open: () => void): void {
  setTimeout(() => {
    if (!stillThere() || Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = Date.now();
    open();
  }, 1000);
}

async function moment(kind: Moment): Promise<boolean> {
  const right = await askHub(kind);
  if (right) sound.chime(true);
  return right;
}

// ---------------------------------------------------------------- the menu

function menu(next: Screen = screen): void {
  screen = next;
  go = null;
  shut();
  sendHub({ type: 'phase', playing: false });
  showDemo();
  drawMenu();
}
function showDemo(): void {
  const s = firstOf(world), w = new World(s, new Track(s), 99);
  w.on = (e) => { if (e.t === 'fish') scene.gulp(); };
  demo = { w, pilot: new Pilot(SKILLS.star, 5 + world) };
  scene.bottom = 0;
  scene.wear(rideById(save.ride));
  scene.show(w);
}

function drawMenu(): void {
  const m = $('menu');
  m.hidden = false;
  m.replaceChildren(el(`<div class="bar">
      <h1>Pelico Mania</h1><span class="stars" aria-label="${allStars(save)} of ${TOTAL} stars">⭐ ${allStars(save)}/${TOTAL}</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ tour, rush, garage })[screen](mid);
  const names: [Screen, string][] = [['tour', '🗺️ Stages'], ['rush', '🐟 Fish Rush'], ['garage', `🚲 Garage${RIDES.some(ready) ? ' ✨' : ''}`]];
  m.append(el(`<div class="modes">${names.map(([id, name]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}">${name}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => { screen = b.dataset.go as Screen; drawMenu(); });
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; sound.musicOn = save.music; keepSave(); settle(); drawMenu(); });
}

const starRow = (st: Stars) => `<span class="st" aria-label="${st[0] + st[1] + st[2]} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>`;

function tour(mid: HTMLElement): void {
  mid.append(el(`<div class="places">${WORLDS.map((p, i) => {
    const locked = i > 0 && !cleared(save, firstOf(i).i - 1);
    return `<button type="button" class="place ${i === world ? 'on' : ''} ${locked ? 'locked' : ''}" data-world="${i}" aria-label="${p.name}${locked ? ', locked' : ''}"><i>${locked ? '🔒' : p.emoji}</i><em>${p.name}</em></button>`;
  }).join('')}</div>`));
  const next = nextStage(save), state = next && stageState(save, next.i, today, allowed);
  mid.append(el(`<div class="hills">${STAGES.filter((s) => s.world === world).map((s, n) => {
    const st = stageState(save, s.i, today, allowed), isNext = s === next && st === 'open';
    return `<button type="button" class="hill ${st} ${isNext ? 'next' : ''}" data-stage="${s.i}">
      <span class="pic">${st === 'locked' ? '🔒' : shapeOf(s)}</span><span class="nm">${n + 1}. ${s.name}</span>
      ${cleared(save, s.i) ? starRow(starsOn(save, s.i)) : `<span class="why">${isNext ? 'Ride next!' : st === 'tomorrow' ? 'Tomorrow' : st === 'locked' ? 'Locked' : ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Every stage finished! Now collect every star.</p>'));
  else if (state === 'tomorrow') mid.append(el('<p class="note">Your next stage opens tomorrow. Go for more stars, or try Fish Rush!</p>'));
  on(mid, '[data-world]', (b) => { world = Number(b.dataset.world); showDemo(); drawMenu(); });
  on(mid, '[data-stage]', (b) => stageCard(STAGES[Number(b.dataset.stage)]));
}

/** A stage's own shape, small: its ground and decks. */
function shapeOf(s: Stage): string {
  const [x0, x1] = [Math.max(s.minX + 12, s.ground[0][0]), s.maxX - 10], W = 120, H = 44, k = W / (x1 - x0), tall = Math.min(H / 34, k * 3.4);
  const line = (pts: readonly Pt[]) => pts.filter((p, i) => p[0] >= x0 && p[0] <= x1 && (i % 3 === 0 || i === pts.length - 1)).map(([x, y]) => `${((x - x0) * k).toFixed(1)} ${Math.max(2, Math.min(H + 6, H - 8 + y * tall)).toFixed(1)}`).join('L');
  const t = WORLDS[s.world].theme;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${line(s.ground)}L${W} ${H + 4}L0 ${H + 4}Z" fill="${t.soil}"/><path d="M${line(s.ground)}" fill="none" stroke="${t.turf}" stroke-width="3" stroke-linejoin="round"/>${s.decks.map((d) => `<path d="M${line(d)}" fill="none" stroke="${t.deck}" stroke-width="3" stroke-linecap="round"/>`).join('')}${s.loops.map(([cx, cy, r]) => `<circle cx="${((cx - x0) * k).toFixed(1)}" cy="${(H - 14 + (cy + r) * tall).toFixed(1)}" r="7" fill="none" stroke="${t.turf}" stroke-width="2.5"/>`).join('')}</svg>`;
}

const secs = (n: number) => (n >= 60 ? `${Math.floor(n / 60)}:${(n % 60).toFixed(1).padStart(4, '0')}` : `${n.toFixed(1)} s`);
const starList = (s: Stage, st: Stars) => `<ul class="stars3">${['Catch 7 fish and reach the nest', goalText(GOALS[s.i]), 'Gold star: answer right after you finish']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function stageCard(s: Stage): void {
  const state = stageState(save, s.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<div class="cupwon">🔒</div><h2>${s.name}</h2><p class="say">Finish ${STAGES[s.i - 1].name} first.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const best = save.best[s.i];
  const box = card(`<h2>${s.name}</h2><p class="say">${WORLDS[s.world].emoji} ${WORLDS[s.world].tip}</p>${starList(s, starsOn(save, s.i))}
    ${best ? `<p class="say">Your best time: <b>${secs(best)}</b></p>` : ''}${state === 'tomorrow' ? '<p class="note">This stage opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Ride!</button>' : ''}</div>`);
  on(box, '.back', shut);
  on(box, '.go', () => start(s));
}

function rush(mid: HTMLElement): void {
  const pane = el(`<div class="pane"><h2>Fish Rush</h2><p>Ride as far as you can before the clock runs out. Every fish gives you more time!</p>
    <p>Your furthest: <span class="big">${save.rush}</span> m</p><button type="button" class="btn btn--main go">Ride!</button></div>`);
  mid.append(pane);
  on(pane, '.go', () => startRush());
}

const ready = (r: Ride) => !save.rides.includes(r.id) && allStars(save) >= r.stars;

function garage(mid: HTMLElement): void {
  const rack = el('<div class="rack"></div>');
  for (const r of RIDES) {
    const mine = save.rides.includes(r.id), now = ready(r);
    const c = el(`<button type="button" class="ski ${mine ? 'mine' : now ? 'ready' : 'locked'}">${r.name}<span>${r.id === save.ride ? 'Riding now' : mine ? 'Ride this' : now ? 'Answer to win!' : `Needs ${r.stars} ⭐`}</span></button>`);
    c.prepend(rideCanvas(r));
    c.addEventListener('click', async () => {
      sound.unlock();
      if (now && !(await moment('ride'))) return;
      if (now && !save.rides.includes(r.id)) save.rides.push(r.id);
      if (!save.rides.includes(r.id)) return;
      save.ride = r.id;
      scene.wear(r);
      keepSave();
      if (screen === 'garage' && !go) drawMenu();
    });
    rack.append(c);
  }
  mid.append(rack);
}

// ---------------------------------------------------------------- a ride

function begin(stage: Stage, helmets: number, ghost: string): void {
  const w = new World(stage, new Track(stage), helmets);
  go = { stage, w, rush: null, wings: 'ready', rescue: true, goldAsked: false, tape: new Recorder(), ghost: readGhost(ghost), waiting: true };
  w.on = happened;
  demo = null;
  $('menu').hidden = true;
  sendHub({ type: 'phase', playing: true });
  letGo();
  shut();
  scene.wear(rideById(save.ride));
  scene.show(w);
  pads();
  lastHint = null;
}
function start(stage: Stage): void {
  // A stage that keeps beating you gives you more helmets.
  begin(stage, HELMETS + Math.min(2, save.misses[stage.i] ?? 0), save.ghosts[stage.i] ?? '');
  call(stage.name);
  drawTop();
  drawWings();
}
function startRush(seed = 1 + Math.floor(Math.random() * 1e6)): void {
  const open = WORLDS.map((_, i) => i).filter((i) => i === 0 || cleared(save, firstOf(i).i - 1));
  begin(rushStage(seed, open[seed % open.length]), HELMETS, '');
  go!.rush = new Rush(go!.w);
  settle();
  call('Fish Rush!', 'good');
  drawTop();
  drawWings();
}

/** Where the touch buttons sit, so the ride is drawn above them on a tall screen. */
function pads(): void {
  scene.bottom = touch && innerHeight > innerWidth ? $('drive').getBoundingClientRect().height + 24 : 0;
  scene.size();
}
window.addEventListener('resize', () => { if (go) pads(); });

function call(text: string, mood = ''): void {
  const c = $('call');
  c.className = '';
  c.textContent = text;
  if (!text) return;
  void c.offsetWidth; // So the same call-out can pop again.
  c.className = `on ${mood}`;
}

function drawTop(): void {
  const { w, rush: r, stage } = go!;
  $('fish').innerHTML = r ? `🐟 ${w.caught}` : `<span aria-label="${w.caught} of ${stage.fish.length} fish">🐟 ${w.caught}<small>/${stage.fish.length}</small></span>`;
  $('helmets').innerHTML = r ? '' : `<span aria-label="${w.helmets} helmets left">${HELMET} ${w.helmets}</span>`;
  const goal = GOALS[stage.i];
  const done = goal && (starsOn(save, stage.i)[1] === 1 || ((goal[0] === 'flips' || goal[0] === 'high') && goalMet(goal, w)));
  $('goal').textContent = r ? '' : done ? '⭐ Star goal done!' : `⭐ ${goalText(goal)}`;
}
function drawClock(): void {
  const g = go!, m = $('mid'), text = g.rush ? `${g.rush.far} m` : secs(g.w.time);
  if (m.dataset.t !== text) { m.dataset.t = text; m.innerHTML = g.rush ? `<b class="${g.rush.left < 6 ? 'low' : ''}">⏱ ${Math.ceil(g.rush.left)}</b> ${text}` : text; }
  $('wingBar').style.height = `${Math.round(g.w.wings * 100)}%`;
}

function drawWings(): void {
  const g = go!;
  $('wingsBtn').hidden = !(g.wings === 'ready' && g.w.time < 12);
  $('wingsOn').hidden = g.wings !== 'on';
}
async function wantWings(): Promise<void> {
  const g = go;
  if (!g || g.wings !== 'ready' || paused() || $('wingsBtn').hidden) return;
  g.wings = 'asking';
  drawWings();
  const right = await moment('wings');
  if (go !== g) return;
  g.wings = right ? 'on' : 'used';
  g.w.superWings = right;
  if (right) { g.w.wings = 1; call('Super wings!', 'good'); }
  drawWings();
}

let lastHint: string | null = null;
function hint(html: string): void { if (html !== lastHint) { lastHint = html; $('hint').innerHTML = html; } }
const key = (name: string, k: string) => (touch ? name : `${name} <kbd>${k}</kbd>`);
/** The first rides say what to do, one thing at a time. */
function teach(g: Go): void {
  const { w } = g;
  if (g.waiting) return hint(`<b>Hold ${key('▶', '→')} to ride!</b>${g.rush ? 'Fish give you more time' : 'Catch 7 golden fish, then find the nest'}`);
  if (save.goes > 2 || g.rush) return hint('');
  if (w.time < 4) hint(`<b>Tap ${key('🪽', '↑')} to hop</b>Hold it to fly`);
  else if (w.time < 11 && save.goes < 2) hint(`<b>In the air, lean ${key('↺ ↻', 'A')}${touch ? '' : ' <kbd>D</kbd>'}</b>Land on your wheels`);
  else if (w.caught >= g.stage.fish.length) hint('<b>To the nest!</b>Follow the green arrow');
  else if (w.time < 18) hint('<b>Follow the arrow</b>It points to the next fish');
  else hint('');
}

function happened(e: Ev): void {
  const g = go;
  if (!g) return;
  const { w } = g;
  if (e.t === 'fish') {
    save.fish++;
    sound.fish(g.rush ? w.caught % 8 : e.n);
    scene.gulp();
    scene.burst(e.x, e.y, 12, '#ffd23f');
    if (g.rush) call(`+${g.rush.fish().toFixed(1)} s`, 'small good');
    drawTop();
  } else if (e.t === 'crash') {
    sound.squawk();
    scene.burst(e.x, e.y, 16, '#ffffff', 6, true);
    scene.bump(9);
    g.rush?.oops();
    if (w.helmets > 0) call(e.why === 'urchin' ? 'Ouch! Hop over urchins' : 'Bonk! Land on your wheels', 'bad');
    drawTop();
  } else if (e.t === 'hop') { sound.hop(); scene.burst(w.rear.x, w.rear.y + 0.4, 5, '#ffffff', 2.4); } else if (e.t === 'land') { sound.land(e.hard); scene.bump(e.hard); if (e.hard > 6) scene.burst(w.rear.x, w.rear.y + 0.5, 6, '#e9d8b8', 3); drawTop(); } else if (e.t === 'splash') { sound.splash(); scene.burst(w.x, w.y + 0.8, 16, '#d6f6ff', 6); } else if (e.t === 'lift') { g.rush?.oops(); call('Splash! Back you go'); } else if (e.t === 'jelly') { sound.boing(); scene.bounce(w.x); } else if (e.t === 'strip') { sound.whoosh(); call('Zoom!', 'good'); } else if (e.t === 'flip') {
    save.flips++;
    sound.flip();
    call(e.back ? 'Backflip!' : 'Front flip!', 'good');
    scene.burst(w.x, w.y, 14, '#ffe066', 6);
    drawTop();
  } else if (e.t === 'allfish') { sound.chime(true); call('All fish! To the nest!', 'good'); } else if (e.t === 'needfish') call(`${g.stage.fish.length - w.caught} more fish first!`);
}

// ---------------------------------------------------------------- the clock

let last = 0, spare = 0, frozen = false;
function step(): void {
  const g = go;
  if (!g) { if (demo) { scene.before(); demo.w.step(demo.pilot.keys(demo.w)); if (demo.w.status !== 'riding') showDemo(); } return; }
  if (g.waiting) return;
  scene.before();
  g.w.step(auto ? auto.keys(g.w) : down);
  if (!g.rush) g.tape.add(g.w.time, g.w);
  if (g.w.status === 'won') return result(true);
  if (g.w.status === 'out') return out();
  if (g.rush?.tick(STEP)) return timeUp();
}
function tick(now: number): void {
  if (!frozen) requestAnimationFrame(tick);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const still = paused() && !!go;
  if (!still) {
    spare = Math.min(0.1, spare + dt);
    while (spare >= STEP) { spare -= STEP; step(); if (go && !$('card').hidden) break; }
  }
  draw(still ? 0 : dt);
}
function draw(dt: number): void {
  const g = go;
  if (g) {
    const { w } = g, busy = !paused() && !g.waiting;
    scene.frame(dt, spare / STEP, { ghost: g.ghost && !g.waiting ? g.ghost(w.time) : null, aim: g.rush ? null : aim(w), still: g.waiting });
    if (!$('hud').hidden) { drawClock(); teach(g); if (!$('wingsBtn').hidden && w.time >= 12) drawWings(); }
    sound.ride(Math.min(1, w.speed / 20), w.throttle, w.flapping, busy);
  } else if (demo) scene.frame(dt, spare / STEP, { ghost: null, aim: null, still: false });
}
/** The nearest fish you still need, or the nest. */
function aim(w: World): Pt {
  let best: Pt = w.stage.goal, far = Infinity;
  w.stage.fish.forEach((f, i) => { const d = Math.hypot(f[0] - w.x, f[1] - w.y); if (!w.fish[i] && d < far) { far = d; best = f; } });
  return best;
}

// ---------------------------------------------------------------- the end of a ride

function askRescue(title: string, say: string, offer: string, no: () => void, yes: () => void): void {
  const g = go!;
  const box = card(`<h2>${title}</h2><p class="say">${say}</p><button type="button" class="gold yes">${offer}<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  on(box, '.no', no);
  on(box, '.yes', async (b) => {
    b.disabled = true;
    g.rescue = false;
    const right = await moment('rescue');
    if (go !== g) return;
    if (!right) return no();
    shut();
    yes();
    g.waiting = true;
    drawTop();
  });
}

function out(): void {
  const g = go!, left = g.stage.fish.length - g.w.caught;
  if (!g.rescue) return result(false);
  askRescue('Out of helmets!', left ? `${left} more fish to go.` : 'You have every fish. The nest is waiting!', `${HELMET}${HELMET} Two more helmets!`, () => result(false), () => { g.w.revive(); scene.before(); });
}
function timeUp(): void {
  const g = go!;
  if (!g.rescue) return rushOver();
  askRescue('Time’s up!', `You are ${g.rush!.far} metres along.`, '⏱ 10 more seconds!', rushOver, () => { g.rush!.left = 10; });
}

function rushOver(): void {
  const g = go!, far = g.rush!.far, best = far > save.rush;
  sendHub({ type: 'finish' });
  if (best) save.rush = far;
  save.goes++;
  keepSave();
  sound.chime(best);
  const box = card(`<h2>${best ? 'New best!' : 'Good ride!'}</h2><div class="big">${far} m</div><p class="say">${g.w.caught} fish caught${best ? '' : `. Your furthest is ${save.rush} m`}</p>
    <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
  on(box, '.menu', () => menu());
  on(box, '.again', () => startRush());
}

function result(won: boolean): void {
  const g = go!, i = g.stage.i;
  sendHub({ type: 'finish' });
  const bikes = RIDES.filter(ready).length;
  save.goes++;
  const { record } = endGo(save, i, won, goalMet(GOALS[i], g.w), g.w.time, g.tape.text(), today);
  keepSave();
  sound.chime(won);
  resultCard(won, record, bikes);
}

function resultCard(won: boolean, record: boolean, bikes: number): void {
  const g = go!, s = g.stage, st = starsOn(save, s.i), { w } = g;
  const gold = won && !st[2] && !g.goldAsked, next = nextStage(save), state = next ? stageState(save, next.i, today, allowed) : null;
  const after = won && !gold, newBike = RIDES.filter(ready).length > bikes, open = after && state === 'open';
  const box = card(`<h2>${won ? `${s.name} finished!` : 'So close!'}</h2>
    ${won ? `<div class="big">${secs(w.time)}</div>${record ? '<p class="note">Your best time on this stage!</p>' : ''}${starList(s, st)}` : `<p class="say">You caught <b>${w.caught}</b> of ${s.fish.length} fish. ${(save.misses[s.i] ?? 0) > 0 && (save.misses[s.i] ?? 0) < 3 ? 'You get an extra helmet next time!' : 'Hop over the urchins, and land on your wheels.'}</p>`}
    ${gold ? '<button type="button" class="gold star">Win the gold star!<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>' : ''}
    ${after && newBike ? '<button type="button" class="gold bikes">🚲 New bike ready!<small>See it in the garage</small></button>' : ''}
    ${after && state === 'tomorrow' ? `<p class="note">${next!.name} opens tomorrow. Go for more stars, or try Fish Rush!</p>` : ''}
    ${after && !next && s.i === STAGES.length - 1 ? '<p class="note">You finished every stage. Champion!</p>' : ''}
    ${gold ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn ${open ? '' : 'btn--main'} again">${won ? 'Ride again' : 'Try again!'}</button>${open ? '<button type="button" class="btn btn--main next">Next stage!</button>' : ''}</div>`}`);
  on(box, '.menu', () => { if (won && next && state !== 'locked') world = next.world; menu('tour'); });
  on(box, '.again', () => start(s));
  on(box, '.next', () => { world = next!.world; menu('tour'); stageCard(next!); });
  on(box, '.bikes', () => menu('garage'));
  on(box, '.skip', () => { g.goldAsked = true; resultCard(won, record, bikes); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const right = await moment('star');
    if (!right && closed) { b.disabled = false; return; } // "Not now": the gold button stays
    g.goldAsked = true;
    if (right) { save.stars[s.i] = [starsOn(save, s.i)[0], starsOn(save, s.i)[1], 1]; keepSave(); }
    if (go === g) resultCard(won, record, bikes);
  });
  if (gold) {
    const star = box.querySelector<HTMLButtonElement>('.star')!;
    autoOffer(() => go === g && star.isConnected && !$('card').hidden && !star.disabled && !hubPause, () => star.click());
  }
}

function pauseCard(): void {
  const g = go;
  if (!g || !$('card').hidden) return;
  stopped = true;
  const box = card('<h2>Paused</h2><button type="button" class="btn btn--main go">Keep riding</button><div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave</button></div>');
  on(box, '.go', shut);
  on(box, '.again', () => (g.rush ? startRush() : start(g.stage)));
  on(box, '.quit', () => menu(g.rush ? 'rush' : 'tour'));
}

// ---------------------------------------------------------------- buttons and the hub

function setSound(v: boolean): void {
  soundOn = v;
  sound.mute(!v);
  if (!$('menu').hidden) drawMenu();
}
$('pauseBtn').addEventListener('click', pauseCard);
$('wingsBtn').addEventListener('click', () => { sound.unlock(); void wantWings(); });
onHub({
  pause: (v) => { hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});

menu('tour');
sendHub({ type: 'ready' });
requestAnimationFrame((t) => { last = t; tick(t); });
if (new URLSearchParams(location.search).has('debug')) {
  Object.assign(window, {
    __pelico: {
      save, start, startRush, menu, STAGES, down, scene, get go() { return go; },
      /** A practice rider takes the keys. */
      ride: (skill: keyof typeof SKILLS | null, seed = 3) => { auto = skill ? new Pilot(SKILLS[skill], seed) : null; if (go) go.waiting = false; },
      freeze: () => { frozen = true; },
      /** With the clock frozen: `n` steps on, then one picture. */
      run: (n: number) => { for (let i = 0; i < n && (!go || $('card').hidden); i++) step(); for (let i = 0; i < 40; i++) draw(1 / 30); },
    },
  });
}
