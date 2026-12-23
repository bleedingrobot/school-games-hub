/** Toybox Crew: the screens round the building site (menu, Job Board, looks, a go and how it ended). */
import { Stage } from './stage.js';
import { Sound } from './sound.js';
import { DEBUG, askHub, onHub, sendHub } from './hub.js';
import { JOBS, KINDS, SKY_HIGH, bonusText, boltsFor, startRun } from './jobs.js';
import { LOOKS } from './looks.js';
import { PLACES, PLACE_NAMES } from './crew/places.js';
import { addBolts, allStars, clearJob, goldStar, jobOf, lockOf, missJob, nextJob, noteBoard, save, setToday, starsOf, wear, winLook } from './save.js';

const ART = import.meta.glob('../art/worlds/*-800.webp', { eager: true, query: '?url', import: 'default' });
const banner = (place) => ART[`../art/worlds/${place}-800.webp`] ?? null;
const $ = (id) => document.getElementById(id);
const FREE_FINISH = 90; // seconds of Free Play that count as a go

/** A little element maker: el('button.big', { onclick }, 'Play', child…). */
function el(what, props = {}, ...kids) {
  const [tag, ...names] = what.split('.'), n = document.createElement(tag || 'div');
  if (names.length) n.className = names.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on') || k === 'disabled' || k === 'hidden') n[k] = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter((c) => c !== null && c !== undefined && c !== false));
  if (tag === 'button') { n.type = 'button'; n.addEventListener('click', () => { sound.wake(); sound.tune('tap'); }, true); }
  return n;
}

const sound = new Sound();
let stage = null;
try { stage = new Stage($('site'), sound); } catch (error) { console.error(error); document.body.classList.add('no-webgl'); }

const go = { run: null, job: null, boosted: false, rescued: false, ending: 0, free: null, counted: false, asking: false };
let paused = false; // by the hub (a question or a card)
let stopped = false; // by the pause card

// ---------------------------------------------------------------- screens

function screen(...kids) {
  $('screen').replaceChildren(...kids);
  $('screen').className = kids.length ? 'on' : '';
  if (stage) stage.frozen = kids.length > 0;
}
const phase = (playing) => sendHub({ type: 'phase', playing });
const boltsPill = () => el('span.pill', { 'aria-label': `${save.bolts} bolts` }, el('i.bolt'), String(save.bolts));
const starsPill = () => el('span.pill', { 'aria-label': `${allStars()} of ${JOBS.length * 3} stars` }, '⭐ ', `${allStars()}/${JOBS.length * 3}`);
const top = (title, back) => el('header.top', {}, el('button.small', { onclick: back }, '‹ Back'), el('h2', {}, title), el('span.pills', {}, starsPill(), boltsPill()));

function menu() {
  go.run = go.job = go.free = null;
  hud();
  phase(false);
  sound.quiet = 0.2;
  sound.music();
  if (stage && !stage.idle) { stage.free(['site', 'table', 'island', 'moon'][Math.floor(Math.random() * 4)], 6); stage.idle = true; }
  const next = nextJob(), look = LOOKS.some((l) => !save.looks.won.includes(l.id) && l.bolts <= save.bolts);
  screen(
    el('div.menu', {},
      el('h1.logo', {}, el('span', {}, 'Toybox'), el('span', {}, 'Crew')),
      el('div.pills', {}, starsPill(), boltsPill()),
      el('button.big.main', { onclick: () => (next ? jobCard(next) : board()) }, next ? el('b', {}, `Play job ${next.id}`) : el('b', {}, 'Job Board'), el('small', {}, next ? next.name : save.jobs[JOBS.length]?.done ? 'Play any job again' : 'A new job opens tomorrow')),
      el('div.row', {},
        el('button.big', { onclick: board }, '📋 Job Board'),
        el('button.big', { onclick: skyCard }, '🏙️ Sky High'),
        el('button.big', { onclick: freeCard }, '🧱 Free Play'),
        el(`button.big${look ? '.new' : ''}`, { onclick: () => looks() }, '🎩 Looks')),
      el('div.row.low', {},
        el('button.small', { onclick: () => sendHub({ type: 'home' }) }, '⌂ Hub'),
        el('button.small', { onclick: () => sendHub({ type: 'goals' }) }, '🏆 Goals'),
        soundButton())),
  );
}

function soundButton() {
  const b = el('button.small', { 'aria-label': 'Sound on or off' }, sound.on ? '🔊 Sound' : '🔇 Sound');
  b.onclick = () => { sound.set(!sound.on); b.textContent = sound.on ? '🔊 Sound' : '🔇 Sound'; sendHub({ type: 'sound', on: sound.on }); };
  return b;
}

const three = (id) => { const j = save.jobs[id] ?? {}; return el('span.stars', { 'aria-label': `${starsOf(id)} of 3 stars` }, el(`i${j.done ? '.got' : ''}`, {}, '★'), el(`i${j.bonus ? '.got' : ''}`, {}, '★'), el(`i.gold${j.gold ? '.got' : ''}`, {}, '★')); };

function board() {
  const next = nextJob();
  const list = el('div.scroll', {}, PLACE_NAMES.map((place) => {
    const jobs = JOBS.filter((j) => j.place === place), pic = banner(place);
    return el('section.place', { style: `--sky:${PLACES[place].sky};${pic ? `--pic:url("${pic}")` : ''}`, 'data-place': place },
      el('h3', {}, PLACES[place].name),
      el('div.jobs', {}, jobs.map((job) => {
        const lock = lockOf(job.id), open = lock === 'done' || lock === 'open';
        return el(`button.job.${lock}${job === next ? '.next' : ''}${job.big ? '.boss' : ''}`, { disabled: !open, onclick: () => jobCard(job), 'aria-label': `Job ${job.id}, ${job.name}${open ? '' : ', locked'}` },
          el('b.num', {}, String(job.id)), el('span.icon', {}, open ? KINDS[job.kind].icon : '🔒'), el('span.name', {}, job.name),
          lock === 'tomorrow' ? el('small', {}, 'Opens tomorrow') : three(job.id));
      })));
  }));
  screen(el('div.panel.wide', {}, top('Job Board', menu), list));
  (list.querySelector('.next') ?? list.querySelector('.tomorrow'))?.scrollIntoView({ block: 'center' });
}

function jobCard(job) {
  const kind = KINDS[job.kind], j = save.jobs[job.id] ?? {}, pic = banner(job.place);
  screen(el('div.panel.card', {},
    el('div.pic', { style: `--sky:${PLACES[job.place].sky};${pic ? `--pic:url("${pic}")` : ''}` }, el('span.icon', {}, kind.icon)),
    el('h2', {}, `${job.id}. ${job.name}`),
    el('p.how', {}, kind.how),
    el('ul.goals', {},
      el(`li${j.done ? '.got' : ''}`, {}, '★ ', goalText(job)),
      el(`li${j.bonus ? '.got' : ''}`, {}, '★ ', bonusText(job)),
      el(`li.gold${j.gold ? '.got' : ''}`, {}, '★ ', 'Answer one question right')),
    el('div.row', {}, el('button.small', { onclick: board }, '‹ Job Board'), el('button.big.main', { onclick: () => start(job) }, 'Start!'))));
}

function goalText(job) {
  if (job.kind === 'build') return `Finish it all in ${job.time} seconds`;
  if (job.kind === 'dominoes') return `Fill the gaps in ${job.time} seconds and push`;
  if (job.kind === 'smash') return `Knock it down with ${job.shots} balls`;
  if (job.kind === 'skip') return `Clear ${job.need} bits of rubble`;
  if (job.kind === 'sort') return `Sort ${job.need} blocks`;
  if (job.kind === 'gulls') return `Shoo ${job.need} gulls`;
  if (job.kind === 'photo') return `Take ${job.need} photos`;
  return `Stack ${job.need} slabs`;
}

const placePicker = (now, pick) => el('div.picks', {}, PLACE_NAMES.map((p) => el(`button.pick${p === now ? '.on' : ''}`, { style: `--sky:${PLACES[p].sky};${banner(p) ? `--pic:url("${banner(p)}")` : ''}`, onclick: () => pick(p) }, el('span', {}, PLACES[p].name))));

function skyCard(place = 'site') {
  if (typeof place !== 'string') place = 'site';
  screen(el('div.panel.card', {},
    el('h2', {}, '🏙️ Sky High'),
    el('p.how', {}, 'Tap to drop each slab. How tall can you go? You have 3 hearts.'),
    save.board.high ? el('p.best', {}, `Your tallest tower: ${save.board.high} slabs`) : null,
    placePicker(place, skyCard),
    el('div.row', {}, el('button.small', { onclick: menu }, '‹ Back'), el('button.big.main', { onclick: () => start({ ...SKY_HIGH, place }) }, 'Start!'))));
}

let crew = 6;
function freeCard(place = 'site') {
  if (typeof place !== 'string') place = 'site';
  const count = el('b.count', {}, String(crew));
  const change = (by) => () => { crew = Math.max(1, Math.min(12, crew + by)); count.textContent = String(crew); };
  screen(el('div.panel.card', {},
    el('h2', {}, '🧱 Free Play'),
    el('p.how', {}, 'No clock. Help, poke, throw and pick up anything you like.'),
    placePicker(place, freeCard),
    el('div.row.crew', {}, el('span', {}, 'Builders'), el('button.small', { onclick: change(-1), 'aria-label': 'Fewer builders' }, '−'), count, el('button.small', { onclick: change(1), 'aria-label': 'More builders' }, '+')),
    el('div.row', {}, el('button.small', { onclick: menu }, '‹ Back'), el('button.big.main', { onclick: () => startFree(place) }, 'Start!'))));
}

function looks(kind = 'hat') {
  const list = LOOKS.filter((l) => l.kind === kind);
  screen(el('div.panel.wide', {}, top('Looks', menu),
    el('div.row.tabs', {}, el(`button.small${kind === 'hat' ? '.on' : ''}`, { onclick: () => looks('hat') }, '🎩 Hats'), el(`button.small${kind === 'paint' ? '.on' : ''}`, { onclick: () => looks('paint') }, '🧱 Block paint')),
    el('div.scroll.looks', {}, list.map((l) => {
      const mine = save.looks.won.includes(l.id), on = save.looks[kind] === l.id, can = save.bolts >= l.bolts;
      return el(`button.look${mine ? '.mine' : ''}${on ? '.on' : ''}${!mine && can ? '.can' : ''}`, { disabled: !mine && !can, onclick: async () => {
        if (mine) { wear(l); return looks(kind); }
        if (await ask('look')) { winLook(l); sound.tune('won'); }
        looks(kind);
      } }, preview(l), el('span.name', {}, l.name), mine ? el('small', {}, on ? 'Wearing it' : 'Tap to use') : el('small.cost', {}, el('i.bolt'), String(l.bolts)));
    })),
    el('p.how', {}, 'Win a look with bolts and one right answer.')));
}
const FACES = { propeller: '🧢', flower: '🌸', party: '🥳', chef: '👨‍🍳', bunny: '🐰', cat: '🐱', cowboy: '🤠', frog: '🐸', santa: '🎅', tophat: '🎩', wizard: '🧙', alien: '👽', unicorn: '🦄', crown: '👑', candy: '🍬', watermelon: '🍉', ice: '🧊', chocolate: '🍫', jungle: '🌿', neon: '💡', lava: '🌋', galaxy: '🌌', rainbow: '🌈', gold: '🏅' };
const preview = (l) => el('span.icon', {}, FACES[l.id]);

// ---------------------------------------------------------------- maths moments

/** Asks the hub for a question; the game waits meanwhile. */
async function ask(kind) {
  if (go.asking) return false;
  go.asking = true;
  try { return await askHub(kind); } finally { go.asking = false; }
}

// ---------------------------------------------------------------- a go

function start(job) {
  const run = startRun(job, { fails: job.id ? jobOf(job.id).fails : 0 });
  Object.assign(go, { run, job, boosted: false, rescued: false, ending: 0, free: null, counted: false, boltsWon: 0 });
  stage.idle = false;
  stage.play(run);
  stopped = false;
  sound.quiet = 0.1;
  sound.music();
  phase(true);
  screen();
  hud(true);
  pop(KINDS[job.kind].how, null, 'how');
}

function startFree(place) {
  Object.assign(go, { run: null, job: null, free: { place, time: 0 }, ending: 0, counted: false });
  stage.idle = false;
  stage.free(place, crew);
  stopped = false;
  sound.quiet = 0.1;
  sound.music();
  phase(true);
  screen();
  hud(true);
}

/** The bar over a go. Built once a go; `tickHud` changes its numbers. */
const parts = {};
function hud(on = false) {
  const h = $('hud');
  h.replaceChildren();
  $('pops').replaceChildren();
  h.className = on ? 'on' : '';
  if (!on) return;
  const pause = el('button.round', { onclick: pauseCard, 'aria-label': 'Pause' }, 'II');
  if (go.free) {
    const bar = [['☕', 'Tea break', () => stage.site.social.callTea()], ['🚚', 'More blocks', () => stage.site.yard.order(true)], ['🧹', 'Clean up', () => stage.site.tidy.call()],
      ['➖', 'Fewer builders', () => { crew = Math.max(1, crew - 1); stage.setCrew(crew); }], ['➕', 'More builders', () => { crew = Math.min(12, crew + 1); stage.setCrew(crew); }]];
    h.append(el('div.hudtop', {}, el('span.pill', {}, '🧱 Free Play'), pause), el('div.hudlow', {}, bar.map(([icon, name, run]) => el('button.tool', { onclick: run }, el('span', {}, icon), el('small', {}, name)))));
    return;
  }
  const { job } = go;
  parts.fill = el('i.fill');
  parts.have = el('b.have', {}, '');
  parts.clock = el('b.clock', { hidden: go.run.left === null }, '');
  parts.lives = el('b.lives', { hidden: true }, '');
  parts.boost = el('button.boost', { onclick: tea }, el('span', {}, '☕'), el('b', {}, 'Power tea'), el('small', {}, 'Answer right'));
  parts.push = el('button.push', { hidden: true, onclick: () => go.run.push() }, 'Push!');
  h.append(
    el('div.hudtop', {}, el('div.goal', {}, el('span.icon', {}, job.endless ? '🏙️' : KINDS[job.kind].icon), job.endless ? null : el('span.bar', {}, parts.fill), parts.have), parts.lives, parts.clock, pause),
    el('div.hudlow', {}, parts.boost, parts.push));
  tickHud();
}

function tickHud() {
  const { run, job } = go;
  if (!run) return;
  const text = job.endless ? `${run.have} high` : `${Math.min(run.have, run.need)}/${run.need}`;
  if (parts.have.textContent !== text) parts.have.textContent = text;
  if (!job.endless) parts.fill.style.width = `${Math.min(100, (run.have / run.need) * 100)}%`;
  const lives = run.chances();
  if (parts.lives.textContent !== lives) { parts.lives.textContent = lives; parts.lives.hidden = !lives; }
  if (run.left !== null) {
    const s = Math.ceil(run.left), low = run.left < 10 && run.state === 'play';
    if (parts.clock.textContent !== `${s}`) { parts.clock.textContent = `${s}`; if (low && s > 0) sound.tune('tick'); }
    parts.clock.classList.toggle('low', low);
  }
  parts.boost.hidden = go.boosted || run.state !== 'play';
  parts.push.hidden = run.state !== 'push' || run.going;
}

async function tea() {
  const { run } = go;
  if (!run || go.boosted || run.state !== 'play') return;
  go.boosted = true;
  if (await ask('boost') && go.run === run && run.state === 'play') {
    run.boost();
    sound.tune(run.job.kind === 'gulls' ? 'whistle' : 'won');
    pop(KINDS[run.job.kind].boost, null, 'gold');
  }
}

function pauseCard() {
  stopped = true;
  screen(el('div.panel.card', {}, el('h2', {}, 'Paused'), go.job && !go.job.endless ? el('p.how', {}, KINDS[go.job.kind].how) : null,
    el('div.row', {},
      el('button.big.main', { onclick: () => { stopped = false; screen(); } }, 'Carry on'),
      go.run ? el('button.small', { onclick: () => start(go.job) }, '↻ Start again') : null,
      el('button.small', { onclick: leave }, go.run && !go.job.endless ? '‹ Job Board' : '‹ Stop'), soundButton())));
}

/** Leaving part way: Sky High and Free Play still keep what was done. */
function leave() {
  stopped = false;
  if (go.free) {
    const laid = stage.laid, bolts = Math.min(15, Math.floor(laid / 2));
    noteBoard({ laid });
    if (bolts) addBolts(bolts);
    if (go.free.time >= FREE_FINISH) sendHub({ type: 'finish' });
    return menu();
  }
  if (go.job?.endless) { go.run.end(false); return ended(); }
  const back = go.job;
  go.run = null;
  hud();
  menu();
  if (back) board();
}

/** Something happened in the run: sounds, words and confetti. */
function cue({ what, at, text }) {
  if (['won', 'lost', 'ready', 'perfect', 'in', 'wrong', 'shoo', 'grab', 'fire'].includes(what)) sound.tune(what);
  if (what === 'photo') { sound.click(); $('screen').animate?.([{ background: '#fff' }, { background: '#fff0' }], 500); }
  if (what === 'crash' || what === 'lost-block') sound.land();
  if (what === 'push') sound.cheer();
  if (what === 'perfect') stage.confetti.burst(at, 10);
  if (what === 'ready') pop('All set! Push the first domino!', null, 'gold');
  if (text) pop(text, at, ['wrong', 'miss', 'lost-block', 'crash'].includes(what) ? 'bad' : 'good');
}

function pop(text, at = null, kind = 'good') {
  const p = at && stage.onScreen(at), n = el(`span.word.${kind}`, p ? { style: `left:${Math.max(70, Math.min(innerWidth - 70, p.x))}px;top:${Math.max(110, p.y - 30)}px` } : {}, text);
  if (!p) n.classList.add('mid');
  $('pops').append(n);
  setTimeout(() => n.remove(), kind === 'how' ? 3400 : 1500);
}

// ---------------------------------------------------------------- how it ended

/** After a win the gold reward's question opens by itself, at most once in this long (the first at once). */
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = -Infinity;
/** Taps the end card's gold button (the gold star, else double bolts) by itself, a second after it shows. */
function autoOffer() {
  const button = $('screen').querySelector('.goldstar') ?? $('screen').querySelector('.end .offer');
  if (!button) return;
  setTimeout(() => {
    if (!button.isConnected || paused || stopped || go.asking || document.hidden || performance.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = performance.now();
    button.click();
  }, 1000);
}

function finishRun() {
  const { run, job } = go;
  if (run.state === 'lost' && !go.rescued) return rescueCard();
  ended();
}

function rescueCard() {
  const { run, job } = go, clock = run.left !== null;
  if (job.endless && run.have < 3) return ended();
  const what = clock ? '+20 seconds' : job.kind === 'smash' ? '+2 iron balls' : job.kind === 'gulls' ? '3 more chances' : '2 more hearts';
  screen(el('div.panel.card', {},
    el('h2', {}, clock ? 'Out of time!' : job.kind === 'smash' ? 'Out of balls!' : 'So close!'),
    el('p.how', {}, job.endless ? `Your tower is ${run.have} high.` : `You got ${run.have} of ${run.need}.`),
    el('button.offer', { onclick: async () => {
      go.rescued = true;
      if (await ask('rescue')) { screen(); go.ending = 0; run.rescue(); hud(true); pop(what, null, 'gold'); } else ended();
    } }, el('b', {}, 'Keep going!'), el('span', {}, what), el('small', {}, 'Answer one question right')),
    el('button.skip', { onclick: () => { go.rescued = true; ended(); } }, 'No thanks')));
}

function ended() {
  const { run, job } = go, won = run.state === 'won', bonus = won && !job.endless && run.bonus();
  let first = false;
  if (job.id) { if (won) first = clearJob(job.id, { bonus, time: Math.round(run.time * 10) / 10 }); else missJob(job.id); }
  const record = job.endless && run.high > save.board.high;
  noteBoard({ high: job.endless ? run.high : 0, castle: won && job.id === 6 ? Math.round(run.time) : null, laid: run.hand });
  go.boltsWon = job.endless ? Math.min(30, Math.floor(run.high / 2) * 2) : boltsFor(job, { won, bonus, first });
  addBolts(go.boltsWon);
  if (!go.counted) { go.counted = true; sendHub({ type: 'finish' }); }
  phase(false);
  hud();
  endCard({ won, record, doubled: false });
  autoOffer();
}

function endCard({ won, record, doubled }) {
  const { run, job } = go, j = job.id ? jobOf(job.id) : null, next = nextJob();
  const again = () => endCard({ won, record, doubled });
  const row = j && won ? el('div.bigstars', {}, el('span.got', {}, '★'), el(`span${j.bonus ? '.got' : ''}`, { title: bonusText(job) }, '★'),
    j.gold ? el('span.got.gold', {}, '★') : el('button.goldstar', { onclick: async () => { if (await ask('star')) { goldStar(job.id); sound.tune('won'); } again(); }, 'aria-label': 'Win the gold star' }, el('b', {}, '★'), el('small', {}, 'Win gold!'))) : null;
  screen(el('div.panel.card.end', {},
    el('h2', {}, job.endless ? (record ? 'New best tower!' : 'Great stacking!') : won ? 'Job done!' : 'Nearly!'),
    row,
    j && won && !j.bonus ? el('p.how', {}, `Bonus star: ${bonusText(job).toLowerCase()}`) : null,
    job.endless ? el('p.best', {}, `${run.high} slabs high. Best: ${save.board.high}`) : null,
    !won && j ? el('p.how', {}, `You got ${run.have} of ${run.need}. It gets a little easier each try.`) : null,
    el('p.won', {}, el('i.bolt'), `+${go.boltsWon} bolts`),
    !doubled && go.boltsWon ? el('button.offer', { onclick: async () => { const right = await ask('double'); if (right) { addBolts(go.boltsWon); go.boltsWon *= 2; sound.tune('won'); } endCard({ won, record, doubled: right !== null }); } }, el('b', {}, 'Double bolts!'), el('span', {}, el('i.bolt'), `×2`), el('small', {}, 'Answer one question right')) : null,
    el('div.row', {},
      el('button.small', { onclick: () => start(job) }, '↻ Again'),
      el('button.small', { onclick: () => { menu(); if (j) board(); } }, j ? 'Job Board' : 'Menu'),
      won && j && next ? el('button.small.go', { onclick: () => jobCard(next) }, 'Next job ›') : null)));
}

// ---------------------------------------------------------------- the loop

let last = performance.now();
export function step(raw) {
  const real = Math.min(0.05, Math.max(0, raw)), held = paused || stopped || go.asking, { run } = go;
  // The end of a go: everything carries on for a moment, then the card.
  if (run && !held) {
    if (run.state === 'won' || run.state === 'lost') {
      go.ending += real;
      if (go.ending > (run.state === 'won' ? 1.7 : 1.1) && go.ending < 90) { go.ending = 100; finishRun(); }
    }
    for (const c of run.cues) cue(c);
    run.cues.length = 0;
    if (run.state === 'won' && !run.party) { run.party = true; for (const b of run.site.builds) if (b.height) stage.confetti.burst(b.top(), 60); if (!run.site.builds.length) stage.confetti.burst({ x: 0, y: 1, z: 0 }, 90); }
    tickHud();
  }
  if (go.free && !held) go.free.time += real;
  stage.frame(held ? 0 : real, real);
}
function loop(at) {
  requestAnimationFrame(loop); // first, so one bad frame can't stop the game
  const raw = (at - last) / 1000;
  last = at;
  if (document.hidden) return;
  try { step(raw); } catch (error) { console.error(error); }
}

onHub({
  pause: (on) => { paused = on; sound.sleep(on); },
  sound: (on) => { if (sound.on !== on) sound.set(on); if ($('screen').querySelector('.menu')) menu(); },
  today: (today, newJobs) => { setToday(today, newJobs); if ($('screen').querySelector('.menu')) menu(); },
});
document.addEventListener('visibilitychange', () => { sound.sleep(document.hidden || paused); if (document.hidden && (go.run?.state === 'play' || go.free) && !stopped && !$('screen').className) pauseCard(); });

if (stage) {
  menu();
  requestAnimationFrame(loop);
  if (DEBUG) window.__toybox = { go, stage, save, start, startFree, board, menu, looks, jobCard, ended, JOBS, SKY_HIGH, LOOKS, sound, step };
}
sendHub({ type: 'ready' });
