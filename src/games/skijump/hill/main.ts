/**
 * Extreme Ski Jumping's screens (the hub's; the flying is djancz's): the tour map, Endless Hills and the ski rack, then what
 * you see round a jump. The four maths moments are asked of the hub from here (hub.ts askHub): rocket wax, saving a fall, the
 * gold star and each new pair of skis.
 */
import './hill.css';
import { JUMPS, RIVALS, cupPlace, cupTotal, goalMet, goodEdge, passedGo, passes, rivalJumps } from './go';
import { packGhost } from './ghost';
import { askHub, onHub, sendHub, type Moment } from './hub';
import { Jump, TILT_MAX, TILT_MIN, ZONE_HALF, type JumpResult } from './jump';
import { SKIS, skiById, skiCanvas, type Ski } from './skis';
import { allStars, cleared, endGo, hillState, keepSave, nextHill, save, starsOn, type Stars } from './save';
import { Sound } from './sound';
import { Stage } from './stage';
import { HILLS, PLACES, endlessHill, type Hill } from './tour';

type Screen = 'tour' | 'endless' | 'skis';
interface Go {
  kind: 'tour' | 'endless';
  hill: Hill;
  seed: number;
  misses: number;
  rivals: number[][];
  jumps: JumpResult[];
  jump: Jump;
  wax: 'ready' | 'asking' | 'on' | 'used';
  rescue: boolean;
  /** Endless Hills: hills cleared and lives left. */
  won: number;
  lives: number;
  pastLine: boolean;
  zoneWas: number;
  gustIn: number;
  goldAsked: boolean;
  best: boolean;
}

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const sound = new Sound();
sound.musicOn = save.music;
const touch = matchMedia('(pointer: coarse)').matches;
const stage = new Stage($('stage'), sound, { edge: offEdge, landed, over, frame });

let today = '';
/** New hills allowed today (null: no limit). Without a hub, no limit. */
let allowed: number | null = null;
let hubPause = false;
let soundOn = true;
let screen: Screen = 'tour';
let place = (nextHill(save) ?? HILLS[0]).place;
let go: Go | null = null;

const metres = (n: number) => `${n % 1 ? n.toFixed(1) : n} m`;

// ---------------------------------------------------------------- waiting

let stopped = false;
const settle = () => {
  stage.paused = hubPause || document.hidden || stopped;
  sound.asleep = document.hidden;
  if (stage.paused) sound.rush(0, 0);
  sound.music(go ? 0.16 : 0.3);
};
document.addEventListener('visibilitychange', () => { if (document.hidden && go && $('card').hidden) pauseCard(); settle(); });

function card(html: string): HTMLElement {
  const box = el(`<div class="box" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  $('hud').hidden = true;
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

async function moment(kind: Moment): Promise<boolean | null> {
  const right = await askHub(kind);
  if (right) sound.chime(true, true);
  return right;
}

// ---------------------------------------------------------------- the menu

function menu(next: Screen = screen): void {
  screen = next;
  go = null;
  shut();
  sendHub({ type: 'phase', playing: false });
  stage.show(HILLS[place * 4 + 1], 0, true);
  drawMenu();
}

function drawMenu(): void {
  const m = $('menu');
  m.hidden = false;
  m.replaceChildren(el(`<div class="bar">
      <h1>Extreme Ski Jumping</h1><span class="stars" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ tour, endless, skis })[screen](mid);
  const names: [Screen, string][] = [['tour', '🗺️ Tour'], ['endless', '♾️ Endless Hills'], ['skis', `🎿 Skis${SKIS.some(skiReady) ? ' ✨' : ''}`]];
  m.append(el(`<div class="modes">${names.map(([id, name]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}">${name}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => { screen = b.dataset.go as Screen; drawMenu(); });
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; sound.musicOn = save.music; keepSave(); settle(); drawMenu(); });
}

const starRow = (st: Stars) => `<span class="st" aria-label="${st[0] + st[1] + st[2]} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>`;

function tour(mid: HTMLElement): void {
  mid.append(el(`<div class="places">${PLACES.map((p, i) => {
    const locked = i > 0 && !cleared(save, i * 4 - 1);
    return `<button type="button" class="place ${i === place ? 'on' : ''} ${locked ? 'locked' : ''}" data-place="${i}" aria-label="${p.name}${locked ? ', locked' : ''}"><i>${locked ? '🔒' : p.emoji}</i><em>${p.name}</em></button>`;
  }).join('')}</div>`));
  const next = nextHill(save);
  mid.append(el(`<div class="hills">${HILLS.filter((h) => h.place === place).map((h) => {
    const state = hillState(save, h.i, today, allowed), isNext = h === next && state === 'open';
    return `<button type="button" class="hill ${state} ${isNext ? 'next' : ''} ${h.cup ? 'cup' : ''}" data-hill="${h.i}">
      <span class="pic">${state === 'locked' ? '🔒' : h.cup ? '🏆' : slope(h.i % 4)}</span><span class="nm">${h.name}</span><span class="m">${h.line} m</span>
      ${cleared(save, h.i) ? starRow(starsOn(save, h.i)) : `<span class="why">${isNext ? 'Jump next!' : state === 'tomorrow' ? 'Tomorrow' : state === 'locked' ? 'Locked' : ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">Tour champion! Now collect every star.</p>'));
  else if (hillState(save, next.i, today, allowed) === 'tomorrow' && next.place === place) mid.append(el('<p class="note">Your next hill opens tomorrow. Go for more stars, or try Endless Hills!</p>'));
  on(mid, '[data-place]', (b) => { place = Number(b.dataset.place); stage.show(HILLS[place * 4 + 1], 0, true); drawMenu(); });
  on(mid, '[data-hill]', (b) => hillCard(HILLS[Number(b.dataset.hill)]));
}
/** A little picture of a ski jump; `n` 0 to 2 makes it steeper. */
const slope = (n: number) => `<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M2 ${16 - n * 6}Q18 ${26 - n * 2} 30 26L30 32Q44 45 78 46L78 50L2 50Z" fill="#fff"/><path d="M2 ${16 - n * 6}Q18 ${26 - n * 2} 30 26" fill="none" stroke="#ff7a3d" stroke-width="3.5" stroke-linecap="round"/><path d="M31 24Q46 ${14 - n * 3} 62 38" fill="none" stroke="#ffd23f" stroke-width="2.5" stroke-dasharray="4 4" stroke-linecap="round"/></svg>`;

function goalText(h: Hill): string {
  const [kind, n] = h.goal;
  if (kind === 'cup') return 'Come 1st';
  if (kind === 'metres') return `Land at ${n} m or more`;
  if (kind === 'perfect') return n === 1 ? 'Make a perfect landing' : `Make ${n} perfect landings`;
  if (kind === 'steady') return `Stay steady for ${n}% of a jump`;
  return n === 1 ? 'Get a “Great jump!” off the edge' : `Get ${n} “Great jump!”s off the edge`;
}
const starList = (h: Hill, st: Stars) => `<ul class="stars3">${[h.cup ? 'Come 1st, 2nd or 3rd' : `Land past the gold line (${h.line} m)`, goalText(h), 'Gold star: answer right after you do it']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function hillCard(h: Hill): void {
  const state = hillState(save, h.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<div class="cupwon">🔒</div><h2>${h.name}</h2><p class="say">Clear ${HILLS[h.i - 1].name} first.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const best = save.best[h.i];
  const box = card(`<h2>${h.cup ? '🏆 ' : ''}${h.name}</h2><p class="say">${h.cup ? `Three jumps, added up. Beat the others to win the ${h.name}!` : `Three jumps. Your best one counts.`}</p>${starList(h, starsOn(save, h.i))}
    ${best ? `<p class="say">Your longest: <b>${metres(best)}</b></p>` : ''}${state === 'tomorrow' ? '<p class="note">This hill opens tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Jump!</button>' : ''}</div>`);
  on(box, '.back', shut);
  on(box, '.go', () => start('tour', h));
}

function endless(mid: HTMLElement): void {
  const pane = el(`<div class="pane"><h2>Endless Hills</h2><p>Each hill is longer than the last. Land past the gold line to go on. Miss three times and it’s over!</p>
    <p>Best: <span class="big">${save.endless}</span> ${save.endless === 1 ? 'hill' : 'hills'}</p><button type="button" class="btn btn--main go">Jump!</button></div>`);
  mid.append(pane);
  on(pane, '.go', () => start('endless', endlessHill(0)));
}

const skiReady = (s: Ski) => !save.skis.includes(s.id) && allStars(save) >= s.stars;

function skis(mid: HTMLElement): void {
  const rack = el('<div class="rack"></div>');
  for (const s of SKIS) {
    const mine = save.skis.includes(s.id), ready = skiReady(s);
    const c = el(`<button type="button" class="ski ${mine ? 'mine' : ready ? 'ready' : 'locked'}">${s.name}<span>${s.id === save.ski ? 'On your feet' : mine ? 'Wear them' : ready ? 'Answer to win!' : `Needs ${s.stars} ⭐`}</span></button>`);
    c.prepend(skiCanvas(s));
    c.addEventListener('click', async () => {
      sound.unlock();
      if (ready && !(await moment('skis'))) return;
      if (ready && !save.skis.includes(s.id)) save.skis.push(s.id);
      if (!save.skis.includes(s.id)) return;
      save.ski = s.id;
      stage.dress(s);
      keepSave();
      if (screen === 'skis' && !go) drawMenu();
    });
    rack.append(c);
  }
  mid.append(rack);
}

// ---------------------------------------------------------------- a go

function start(kind: Go['kind'], hill: Hill): void {
  $('menu').hidden = true;
  const seed = 1 + Math.floor(Math.random() * 1e6), misses = kind === 'tour' ? save.misses[hill.i] ?? 0 : 0;
  go = {
    kind, hill, seed, misses, rivals: hill.cup ? rivalJumps(hill, seed, misses) : [], jumps: [], jump: null as unknown as Jump,
    wax: 'ready', rescue: true, won: 0, lives: 3, pastLine: false, zoneWas: 0, gustIn: 0, goldAsked: false, best: false,
  };
  sendHub({ type: 'phase', playing: true });
  stage.dress(skiById(save.ski));
  toGate();
}

/** Up to the top for the next jump. */
function toGate(): void {
  const g = go!;
  g.jump = new Jump(g.hill, g.seed + g.jumps.length * 7 + g.won * 101 + g.lives, { wax: g.wax === 'on', misses: g.misses });
  g.pastLine = false;
  g.gustIn = 1.2;
  const best = g.kind === 'tour' ? save.best[g.hill.i] ?? 0 : 0;
  stage.show(g.hill, best, false);
  stage.ready(g.jump, g.kind === 'tour' ? save.ghosts[g.hill.i] ?? '' : '');
  shut();
  call(g.kind === 'endless' ? `Hill ${g.won + 1}: ${g.hill.line} m` : g.jumps.length ? `Jump ${g.jumps.length + 1}` : g.hill.name);
  drawTop();
  drawWax();
  lastHint = null;
  frame(g.jump);
}

function call(text: string, mood = ''): void {
  const c = $('call');
  c.className = '';
  c.textContent = text;
  if (!text) return;
  void c.offsetWidth; // So the same call-out can pop again.
  c.className = `on ${mood}`;
}

function drawTop(): void {
  const g = go!;
  $('dots').innerHTML = g.kind === 'endless'
    ? `<span aria-label="${g.lives} misses left">${'❤️'.repeat(g.lives)}${'🤍'.repeat(3 - Math.min(3, g.lives))}</span>`
    : Array.from({ length: JUMPS }, (_, n) => { const j = g.jumps[n]; return `<i class="${j ? (g.hill.cup ? j.outcome !== 'fall' : passes(g.hill, j)) ? 'yes' : 'no' : n === g.jumps.length ? 'now' : ''}">${j ? Math.round(j.metres) : n + 1}</i>`; }).join('');
  const had = g.kind === 'tour' && starsOn(save, g.hill.i)[1] === 1;
  $('goal').textContent = g.kind === 'endless' ? `${g.won} ${g.won === 1 ? 'hill' : 'hills'} cleared` : had ? '' : goalMet(g.hill, g.jumps, g.rivals) ? '⭐ Star goal done!' : `⭐ ${goalText(g.hill)}`;
}

function drawWax(): void {
  const g = go!, b = $('waxBtn');
  b.hidden = !(stage.waiting && g.wax === 'ready');
  $('waxOn').hidden = g.wax !== 'on';
}
async function wantWax(): Promise<void> {
  const g = go;
  if (!g || g.wax !== 'ready' || !stage.waiting || stage.paused) return;
  g.wax = 'asking';
  drawWax();
  const right = await moment('wax');
  if (go !== g) return;
  g.wax = right ? 'on' : 'used';
  if (right) { toGate(); call('Rocket wax!', 'good'); } else drawWax();
}

let lastHint: string | null = null;
function hint(html: string): void { if (html !== lastHint) { lastHint = html; $('hint').innerHTML = html; } }

/** The first jumps say what to do; after that only the button does. */
const learning = () => save.jumps < 4;
const FLY = touch ? 'Slide your finger up or down' : 'Move the mouse up or down';

function frame(j: Jump): void {
  const s = j.state, g = go;
  if (!g || g.jump !== j) return;
  const b = $('bigBtn'), flying = s.phase === 'flight', ramp = s.phase === 'inrun';
  $('metres').textContent = ramp ? `${g.hill.line} m` : j.result ? metres(j.result.metres) : `${Math.round(j.metresNow)} m`;
  $('metresOf').textContent = ramp ? 'to the gold line' : `gold line ${g.hill.line} m`;
  $('bigBtn').hidden = !(ramp || flying) || !!j.result;
  // The start: a marker runs along to the gold part, where you let go.
  $('run').hidden = !ramp || stage.waiting;
  if (ramp) {
    const t = (j.perfectS - s.trackS) / Math.max(4, s.speed), at = Math.min(1, Math.max(0, 1 - t / 1.8));
    $('runDot').style.left = `${at * 88}%`;
    const near = t < 0.1;
    b.className = `big-btn ${stage.waiting ? 'wait' : j.holding ? (near ? 'gold-now' : 'down') : 'again'}`;
    b.firstElementChild!.textContent = stage.waiting ? 'HOLD' : j.holding ? (near ? 'LET GO!' : 'Hold…') : 'HOLD';
    hint(stage.waiting ? `<b>${touch ? 'Hold the button' : 'Hold the mouse button or Space'}</b>Let go at the edge!` : learning() ? (j.holding ? '<b>Keep holding…</b>Let go when the dot is in the gold' : '<b>Hold to go faster!</b>') : '');
  }
  $('ring').hidden = true;
  $('tilt').hidden = !flying;
  if (flying) {
    const t = j.toGround(), pct = (d: number) => ((d - TILT_MIN) / (TILT_MAX - TILT_MIN)) * 100, steady = Math.abs(j.tilt - j.zone) <= ZONE_HALF;
    $('zone').style.bottom = `${pct(j.zone - ZONE_HALF)}%`;
    $('zone').style.height = `${(ZONE_HALF * 200) / (TILT_MAX - TILT_MIN)}%`;
    $('needle').style.bottom = `${Math.min(100, Math.max(0, pct(j.tilt)))}%`;
    $('tilt').className = steady ? 'steady' : j.tilt > j.zone ? 'high' : 'low';
    const soon = t !== null && t < 1.5 && stage.canLand;
    b.className = `big-btn land ${stage.landed ? 'down' : soon ? (t < 0.44 ? 'gold-now' : 'near') : 'far'}`;
    b.firstElementChild!.textContent = 'LAND';
    if (soon && !stage.landed) { $('ring').hidden = false; $('ring').style.transform = `scale(${1 + t * 1.15})`; }
    hint(!learning() ? '' : stage.landed ? '' : soon ? `<b>${touch ? 'Tap LAND' : 'Click or press Space'} when the ring closes!</b>` : steady ? '<b>Lovely! Stay in the green</b>' : `<b>${FLY}</b>Keep your skis in the green`);
    if (!g.pastLine && j.metresNow >= g.hill.line) { g.pastLine = true; call('Past the line!', 'good'); sound.tick(true); }
    g.gustIn -= 1 / 60;
    if (Math.abs(j.zone - g.zoneWas) > 4.5) { if (g.gustIn <= 0) { sound.gust(); g.gustIn = 1.6; $('tilt').classList.add('gust'); } g.zoneWas = j.zone; }
  } else if (!ramp) hint('');
  if (!stage.waiting && !$('waxBtn').hidden) drawWax();
}

function offEdge(late: number | null, good: boolean): void {
  if (!go) return;
  sound.jump(good);
  go.zoneWas = go.jump.zone;
  call(good ? 'Great jump!' : late === null ? 'Let go at the edge!' : late < 0 ? 'A bit early!' : 'A bit late!', good ? 'good' : '');
}

function landed(r: JumpResult): void {
  const g = go;
  if (!g) return;
  if (r.outcome === 'fall') { sound.crash(); call('Oops!', 'bad'); return; }
  sound.land(r.outcome === 'perfect');
  call(r.outcome === 'perfect' ? 'PERFECT!' : 'Landed!', 'good');
  if (passes(g.hill, r)) { sound.cheer(r.outcome === 'perfect' ? 1 : 0.7); stage.setMood('cheer'); }
}

/** The skier has stopped: save a fall, or count the jump. */
function over(r: JumpResult): void {
  const g = go;
  if (!g || g.jump.result !== r) return;
  const matters = g.hill.cup || r.metres >= g.hill.line;
  if (r.outcome === 'fall' && g.rescue && matters && g.kind === 'tour') {
    const box = card(`<h2>What a flight!</h2><div class="big">${metres(r.metres)}</div><p class="say">Shall we save that landing?</p><button type="button" class="gold yes">Save the landing!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
    on(box, '.no', () => count(r));
    on(box, '.yes', async (b) => {
      b.disabled = true;
      g.rescue = false;
      const right = await moment('rescue');
      if (go !== g) return;
      if (right) { r.outcome = 'landed'; stage.setMood('cheer'); }
      count(r);
    });
    return;
  }
  count(r);
}

function count(r: JumpResult): void {
  const g = go!;
  save.jumps++;
  g.best = false;
  if (r.outcome !== 'fall') {
    if (r.outcome === 'perfect') save.perfect++;
    save.longest = Math.max(save.longest, r.metres);
    if (g.kind === 'tour' && r.metres > (save.best[g.hill.i] ?? 0)) {
      g.best = (save.best[g.hill.i] ?? 0) > 0;
      save.best[g.hill.i] = r.metres;
      save.ghosts[g.hill.i] = packGhost(stage.flown);
    }
  }
  if (!passes(g.hill, r) && !stage.moody) stage.setMood(r.outcome === 'fall' ? 'sad' : null);
  g.jumps.push(r);
  keepSave();
  if (g.kind === 'endless') return endlessNext(r);
  jumpCard();
}

const said = (r: JumpResult) => (r.outcome === 'perfect' ? 'Perfect landing!' : r.outcome === 'landed' ? 'Good landing!' : 'You fell over');
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];

function table(g: Go): string {
  const n = g.jumps.length;
  const rows = [{ name: 'You', emoji: '⛷️', total: cupTotal(g.jumps), me: true }, ...RIVALS.map((r, i) => ({ name: r.name, emoji: r.emoji, total: g.rivals[i].slice(0, n).reduce((a, b) => a + b, 0), me: false }))]
    .sort((a, b) => b.total - a.total || Number(b.me) - Number(a.me));
  return `<ol class="table">${rows.map((r, i) => `<li class="${r.me ? 'me' : ''} ${i === 2 ? 'cut' : ''}"><b>${['🥇', '🥈', '🥉'][i] ?? i + 1}</b><span>${r.emoji} ${r.name}</span><em>${r.total} m</em></li>`).join('')}</ol>`;
}

function watch(back: () => void): void {
  if (!stage.canReplay) return;
  $('card').hidden = true;
  $('film').hidden = false;
  stage.replay(() => { $('film').hidden = true; $('card').hidden = false; back(); });
}

function jumpCard(): void {
  const g = go!, r = g.jumps[g.jumps.length - 1], past = passes(g.hill, r);
  if (g.jumps.length === JUMPS) return result();
  const doneAll = !g.hill.cup && passedGo(g.hill, g.jumps, g.rivals) && (starsOn(save, g.hill.i)[1] === 1 || goalMet(g.hill, g.jumps, g.rivals));
  const short = Math.ceil((g.hill.line - r.metres) * 10) / 10;
  const box = card(`<h2>${said(r)}</h2><div class="big">${metres(r.metres)}</div>
    ${g.best ? '<p class="note">Your longest on this hill!</p>' : ''}
    ${g.hill.cup ? table(g) : `<p class="say">${past ? 'Past the gold line! ⭐' : r.outcome === 'fall' ? tip(r) : `${metres(short)} short of the gold line. ${tip(r)}`}</p>`}
    <div class="row"><button type="button" class="btn film">🎬 Replay</button>${doneAll ? '<button type="button" class="btn next">Jump again</button><button type="button" class="btn btn--main end">Finish!</button>' : `<button type="button" class="btn btn--main next">Jump ${g.jumps.length + 1} of ${JUMPS}</button>`}</div>`);
  on(box, '.film', () => watch(jumpCard));
  on(box, '.next', toGate);
  on(box, '.end', result);
}

/** One thing to try next time: whatever cost the most. */
function tip(r: JumpResult): string {
  if (r.outcome === 'fall') return r.steady < 45 ? 'Keep your skis in the green.' : `${touch ? 'Tap' : 'Click'} LAND when the ring closes.`;
  if (r.edge === null) return 'Let go of the button at the edge.';
  if (r.steady < 60) return 'Keep your skis in the green to fly further.';
  if (!goodEdge(r)) return r.edge < 0 ? 'Let go a tiny bit later.' : 'Let go a tiny bit sooner.';
  return 'So close!';
}

function endlessNext(r: JumpResult): void {
  const g = go!;
  if (passes(g.hill, r)) {
    g.won++;
    const h = endlessHill(g.won);
    const box = card(`<h2>${said(r)}</h2><div class="big">${metres(r.metres)}</div><p class="say">${g.won} ${g.won === 1 ? 'hill' : 'hills'} cleared! Next: <b>${h.line} m</b></p><button type="button" class="btn btn--main next">Next hill!</button>`);
    on(box, '.next', () => { g.hill = h; toGate(); });
    return;
  }
  g.lives--;
  if (g.lives > 0) {
    const box = card(`<h2>${r.outcome === 'fall' ? 'You fell over' : 'Just short!'}</h2><div class="big">${metres(r.metres)}</div><p class="say">${tip(r)} ${g.lives === 1 ? 'Last chance!' : `${g.lives} chances left.`}</p><button type="button" class="btn btn--main next">Try again!</button>`);
    on(box, '.next', toGate);
    return;
  }
  if (!g.rescue) return endlessOver();
  const box = card(`<h2>One more chance?</h2><p class="say">You have cleared ${g.won} ${g.won === 1 ? 'hill' : 'hills'} so far.</p><button type="button" class="gold yes">Keep going!<small>1 maths question</small></button><button type="button" class="btn btn--small no">No thanks</button>`);
  on(box, '.no', endlessOver);
  on(box, '.yes', async (b) => {
    b.disabled = true;
    g.rescue = false;
    const right = await moment('rescue');
    if (go !== g) return;
    if (right) { g.lives = 1; toGate(); } else endlessOver();
  });
}

function endlessOver(): void {
  const g = go!, best = g.won > save.endless;
  sendHub({ type: 'finish' });
  if (best) save.endless = g.won;
  keepSave();
  sound.chime(best, true);
  const box = card(`<h2>${best ? 'New best!' : 'Good run!'}</h2><div class="big">${g.won}</div><p class="say">${g.won === 1 ? 'hill' : 'hills'} cleared${best ? '' : `. Your best is ${save.endless}`}</p>
    <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
  on(box, '.menu', () => menu());
  on(box, '.again', () => start('endless', endlessHill(0)));
}

function result(): void {
  const g = go!;
  sendHub({ type: 'finish' });
  const passed = passedGo(g.hill, g.jumps, g.rivals), readyBefore = SKIS.filter(skiReady).length;
  endGo(save, g.hill.i, passed, goalMet(g.hill, g.jumps, g.rivals), today);
  keepSave();
  stage.setMood(passed ? 'cheer' : null);
  sound.chime(passed, true);
  if (passed) sound.cheer(1);
  resultCard(passed, readyBefore);
  if (passed) autoOffer(() => (go === g && !hubPause && !$('card').hidden ? $('card').querySelector<HTMLButtonElement>('.star:enabled') : null));
}

// After a win the gold reward's question opens by itself, at most one every 2 minutes (James, 23 Dec 2026).
const AUTO_OFFER_GAP_MS = 120_000;
let offeredAt = -Infinity;
/** `pick` gives the gold button, or nothing if the pupil has left the card, used it, or something else is up. */
function autoOffer(pick: () => HTMLElement | null | undefined) {
  setTimeout(() => {
    const b = pick();
    if (!b || document.hidden || Date.now() - offeredAt < AUTO_OFFER_GAP_MS) return;
    offeredAt = Date.now();
    b.click();
  }, 1000);
}

function resultCard(passed: boolean, readyBefore: number): void {
  const g = go!, h = g.hill, st = starsOn(save, h.i);
  const gold = passed && !st[2] && !g.goldAsked;
  const next = nextHill(save), nextState = next ? hillState(save, next.i, today, allowed) : null;
  const after = passed && !gold, newSkis = SKIS.filter(skiReady).length > readyBefore;
  const best = Math.max(0, ...g.jumps.filter((j) => j.outcome !== 'fall').map((j) => j.metres));
  const at = h.cup ? cupPlace(g.jumps, g.rivals) : 0;
  const box = card(`<h2>${h.cup ? (at === 1 ? `🏆 You won the ${h.name}!` : `You came ${ORD[at]}${passed ? '!' : ''}`) : passed ? `${h.name} cleared!` : 'So close!'}</h2>
    ${h.cup ? table(g) : `<div class="big">${best ? metres(best) : 'No landing yet'}</div>`}
    ${passed ? starList(h, st) : `<p class="say">${h.cup ? 'The first three go through.' : `The gold line is at ${h.line} m.`} The wind will help a bit more next time!</p>`}
    ${gold ? '<button type="button" class="gold star">Win the gold star!<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>' : ''}
    ${after && newSkis ? '<button type="button" class="gold skis">🎿 New skis ready!<small>See them in your rack</small></button>' : ''}
    ${after && nextState === 'tomorrow' ? `<p class="note">${next!.name} opens tomorrow. Go for more stars, or try Endless Hills!</p>` : ''}
    ${after && !next && h.i === HILLS.length - 1 ? '<p class="note">You are the tour champion!</p>' : ''}
    ${gold ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn ${after && nextState === 'open' ? '' : 'btn--main'} again">${passed ? 'Jump again' : 'Try again!'}</button>${after && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next hill!</button>' : ''}</div>`}`);
  on(box, '.menu', () => { if (passed && next && nextState !== 'locked') place = next.place; menu('tour'); });
  on(box, '.again', () => start('tour', h));
  on(box, '.next', () => { place = next!.place; menu('tour'); hillCard(next!); });
  on(box, '.skis', () => menu('skis'));
  on(box, '.skip', () => { g.goldAsked = true; resultCard(passed, readyBefore); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const right = await moment('star');
    if (right === null) { b.disabled = false; return; } // "Not now": the button stays
    g.goldAsked = true;
    if (right) { const s = starsOn(save, h.i); save.stars[h.i] = [s[0], s[1], 1]; keepSave(); }
    if (go === g) resultCard(passed, readyBefore);
  });
}

function pauseCard(): void {
  if (!go || !$('card').hidden || !$('film').hidden) return;
  const { kind, hill } = go;
  stopped = true;
  const box = card('<h2>Paused</h2><button type="button" class="btn btn--main go">Keep jumping</button><div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave</button></div>');
  settle();
  on(box, '.go', shut);
  on(box, '.again', () => start(kind, kind === 'endless' ? endlessHill(0) : hill));
  on(box, '.quit', () => menu(kind));
}

// ---------------------------------------------------------------- buttons, keys and the hub

function setSound(v: boolean): void {
  soundOn = v;
  sound.mute(!v);
  if (!$('menu').hidden) drawMenu();
}
$('pauseBtn').addEventListener('click', pauseCard);
$('waxBtn').addEventListener('click', () => { sound.unlock(); void wantWax(); });
$('film').addEventListener('click', () => stage.stopReplay());
$('bigBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); sound.unlock(); stage.press(); });
$('bigBtn').addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('pointerdown', () => { sound.unlock(); });
window.addEventListener('keydown', (e) => {
  if (e.repeat || !go) return;
  if (e.key === 'Escape' || e.key === 'p') { if (stopped) shut(); else pauseCard(); } else if (e.key === '1') void wantWax();
});
onHub({
  pause: (v) => { hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});

stage.dress(skiById(save.ski));
menu('tour');
sendHub({ type: 'ready' });
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __skijump: { stage, save, start, menu, HILLS, endlessHill, drawMenu, get go() { return go; } } });
