/** Snowball Siege: the screens round the battle (menu, Siege Road, looks, a go and how it ended). */
import { Stage } from './stage.js';
import { Sound } from './sound.js';
import { DEBUG, askHub, onHub, sendHub } from './hub.js';
import { BATTLES, BLIZZARD, FASTEST_BATTLE, KINDS, PLACES, PLACE_IDS, bonusText, fishFor, goalText, startBattle } from './battles.js';
import { DT } from './rules.js';
import { TEAMS, penguin } from './art.js';
import { LOOKS, drawBall } from './looks.js';
import { addFish, allStars, battleOf, clearBattle, goldStar, lockOf, missBattle, nextBattle, noteBoard, save, setToday, starsOf, wear, winLook } from './save.js';

const ART = import.meta.glob('../art/worlds/*-800.webp', { eager: true, query: '?url', import: 'default' });
const banner = (place) => ART[`../art/worlds/${place}-800.webp`] ?? null;
const $ = (id) => document.getElementById(id);
const back = (place) => `--sky:${PLACES[place].sky};${banner(place) ? `--pic:url("${banner(place)}")` : ''}`;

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
const stage = new Stage($('arena'), () => save.looks);
const go = { run: null, job: null, boosted: false, rescued: false, ending: 0, counted: false, asking: false, wins: [0, 0, 0, 0], owed: 0, fishWon: 0 };
let paused = false; // by the hub (a question or a card)
let stopped = false; // by the pause card

// ---------------------------------------------------------------- screens

function screen(...kids) {
  $('screen').replaceChildren(...kids);
  $('screen').className = kids.length ? 'on' : '';
  stage.live = !kids.length && !!go.run;
  if (kids.length) stage.letGo();
}
const phase = (playing) => sendHub({ type: 'phase', playing });
const fishPill = () => el('span.pill', { 'aria-label': `${save.fish} fish` }, '🐟 ', String(save.fish));
const starsPill = () => el('span.pill', { 'aria-label': `${allStars()} of ${BATTLES.length * 3} stars` }, `⭐ ${allStars()}/${BATTLES.length * 3}`);
const top = (title, home) => el('header.top', {}, el('button.small', { onclick: home }, '‹ Back'), el('h2', {}, title), el('span.pills', {}, starsPill(), fishPill()));

/** Behind the menu the penguins fight among themselves. */
function demo() {
  const place = PLACE_IDS[Math.floor(Math.random() * 4)], run = startBattle({ id: 0, place, kind: 'last', party: true, name: '', foes: [] }, { humans: 1, rivals: [0.3, 0.3, 0.3] });
  run.players[0].skill = 0.3;
  stage.run = run;
  go.demo = run;
}

function menu() {
  go.run = go.job = null;
  hud();
  phase(false);
  sound.quiet = 0.2;
  sound.music();
  if (!go.demo || go.demo.state !== 'play') demo();
  stage.run = go.demo;
  const next = nextBattle(), can = LOOKS.some((l) => !save.looks.won.includes(l.id) && l.fish <= save.fish);
  screen(el('div.menu', {},
    el('h1.logo', {}, el('span', {}, 'Snowball'), el('span', {}, 'Siege')),
    el('div.pills', {}, starsPill(), fishPill()),
    el('button.big.main', { onclick: () => (next ? card(next) : road()) }, el('b', {}, next ? `Play battle ${next.id}` : 'Siege Road'), el('small', {}, next ? next.name : save.battles[BATTLES.length]?.done ? 'Play any battle again' : 'A new battle opens tomorrow')),
    el('div.row', {},
      el('button.big', { onclick: road }, '🗺️ Siege Road'),
      el('button.big', { onclick: () => blizzardCard() }, '🌨️ Blizzard'),
      el('button.big', { onclick: () => partyCard() }, '🎉 Snow Party'),
      el(`button.big${can ? '.new' : ''}`, { onclick: () => looks() }, '👑 Looks')),
    el('div.row.low', {},
      el('button.small', { onclick: () => sendHub({ type: 'home' }) }, '⌂ Hub'),
      el('button.small', { onclick: () => sendHub({ type: 'goals' }) }, '🏆 Goals'),
      soundButton())));
}

function soundButton() {
  const b = el('button.small', { 'aria-label': 'Sound on or off' }), show = () => { b.textContent = sound.on ? '🔊 Sound' : '🔇 Sound'; };
  show();
  b.onclick = () => { sound.set(!sound.on); show(); sendHub({ type: 'sound', on: sound.on }); };
  return b;
}

const three = (id) => { const j = save.battles[id] ?? {}; return el('span.stars', { 'aria-label': `${starsOf(id)} of 3 stars` }, el(`i${j.done ? '.got' : ''}`, {}, '★'), el(`i${j.bonus ? '.got' : ''}`, {}, '★'), el(`i.gold${j.gold ? '.got' : ''}`, {}, '★')); };

function road() {
  const next = nextBattle();
  const list = el('div.scroll', {}, PLACE_IDS.map((place) => el('section.place', { style: back(place) },
    el('h3', {}, PLACES[place].name),
    el('div.jobs', {}, BATTLES.filter((j) => j.place === place).map((job) => {
      const lock = lockOf(job.id), open = lock === 'done' || lock === 'open';
      return el(`button.job.${lock}${job === next ? '.next' : ''}${job.kind === 'boss' ? '.boss' : ''}`, { disabled: !open, onclick: () => card(job), 'aria-label': `Battle ${job.id}, ${job.name}${open ? '' : ', locked'}` },
        el('b.num', {}, String(job.id)), el('span.icon', {}, open ? KINDS[job.kind].icon : '🔒'), el('span.name', {}, job.name),
        lock === 'tomorrow' ? el('small', {}, 'Opens tomorrow') : three(job.id));
    })))));
  screen(el('div.panel.wide', {}, top('Siege Road', menu), list));
  (list.querySelector('.next') ?? list.querySelector('.tomorrow'))?.scrollIntoView({ block: 'center' });
}

function card(job) {
  const kind = KINDS[job.kind], j = save.battles[job.id] ?? {};
  screen(el('div.panel.card', {},
    el('div.pic', { style: back(job.place) }, el('span.icon', {}, kind.icon)),
    el('h2', {}, `${job.id}. ${job.name}`),
    el('p.how', {}, kind.how, PLACES[job.place].twist && job.kind !== 'targets' ? ` ${PLACES[job.place].twist}` : null),
    el('ul.goals', {},
      el(`li${j.done ? '.got' : ''}`, {}, '★ ', goalText(job)),
      el(`li${j.bonus ? '.got' : ''}`, {}, '★ ', bonusText(job)),
      el(`li.gold${j.gold ? '.got' : ''}`, {}, '★ ', 'Answer one question right')),
    el('div.row', {}, el('button.small', { onclick: road }, '‹ Siege Road'), el('button.big.main', { onclick: () => start(job) }, 'Start!'))));
}

const placePicker = (now, pick) => el('div.picks', {}, PLACE_IDS.map((p) => el(`button.pick${p === now ? '.on' : ''}`, { style: back(p), onclick: () => pick(p), 'aria-pressed': String(p === now) }, el('span', {}, PLACES[p].name))));

function blizzardCard(place = 'bay') {
  screen(el('div.panel.card', {},
    el('h2', {}, '🌨️ Blizzard'),
    el('p.how', {}, 'Wave after wave of snowmen. How long can your fort last?'),
    save.board.wave ? el('p.best', {}, `Your best: wave ${save.board.wave}`) : null,
    placePicker(place, blizzardCard),
    el('div.row', {}, el('button.small', { onclick: menu }, '‹ Back'), el('button.big.main', { onclick: () => start({ ...BLIZZARD, place }) }, 'Start!'))));
}

const party = { players: 1, rivals: 3, place: 'bay' };
function partyCard() {
  const most = 4 - party.players, least = party.players === 2 ? 0 : 1;
  party.rivals = Math.max(least, Math.min(most, party.rivals));
  const pick = (label, key, values, name) => el('div.row.choose', {}, el('span', {}, label), values.map((v) => el(`button.small${party[key] === v ? '.on' : ''}`, { onclick: () => { party[key] = v; partyCard(); }, 'aria-pressed': String(party[key] === v) }, name(v))));
  screen(el('div.panel.card', {},
    el('h2', {}, '🎉 Snow Party'),
    el('p.how', {}, 'Last fort standing wins the round. First to 2 rounds wins!'),
    pick('Players', 'players', [1, 2], (v) => (v === 1 ? '1 player' : '2 players')),
    pick('Rivals', 'rivals', [0, 1, 2, 3].filter((v) => v >= least && v <= most), String),
    party.players === 2 ? el('p.keys', {}, stage.touch ? 'Share this screen: red plays on the left side, blue on the right.' : 'Red: W A S D and Space. Blue: arrow keys and Enter.') : null,
    placePicker(party.place, (p) => { party.place = p; partyCard(); }),
    el('div.row', {}, el('button.small', { onclick: menu }, '‹ Back'), el('button.big.main', { onclick: () => { go.wins = [0, 0, 0, 0]; go.owed = 0; start(partyJob()); } }, 'Start!'))));
}
const partyJob = () => ({ id: 0, place: party.place, kind: 'last', party: true, name: 'Snow Party', hp: 1.4, foes: [0.3, 0.35, 0.4].slice(0, party.rivals), players: party.players });

function looks(kind = 'hat') {
  const list = LOOKS.filter((l) => l.kind === kind);
  screen(el('div.panel.wide', {}, top('Looks', menu),
    el('div.row.tabs', {}, el(`button.small${kind === 'hat' ? '.on' : ''}`, { onclick: () => looks('hat') }, '🎩 Hats'), el(`button.small${kind === 'snow' ? '.on' : ''}`, { onclick: () => looks('snow') }, '❄️ Snowballs')),
    el('div.scroll.looks', {}, list.map((l) => {
      const mine = save.looks.won.includes(l.id), on = save.looks[kind] === l.id, can = save.fish >= l.fish;
      return el(`button.look${mine ? '.mine' : ''}${on ? '.on' : ''}${!mine && can ? '.can' : ''}`, { disabled: !mine && !can, onclick: async () => {
        if (mine) { wear(l); return looks(kind); }
        if (await ask('look')) { winLook(l); sound.tune('won'); }
        looks(kind);
      } }, preview(l), el('span.name', {}, l.name), mine ? el('small', {}, on ? 'Wearing it' : 'Tap to use') : el('small.cost', {}, `🐟 ${l.fish}`));
    })),
    el('p.how', {}, 'Win a look with fish and one right answer.')));
}
function preview(look) {
  const n = el('canvas.preview', { width: 200, height: 200, 'aria-hidden': 'true' }), c = n.getContext('2d');
  c.scale(2, 2);
  if (look.kind === 'snow') { c.translate(50, 50); drawBall(c, look.id, 34, 0.3); }
  else penguin(c, { seat: 0, x: 50, y: 84, face: 1.2, stun: 0, pack: 0 }, { hat: look.id, size: 1.35, time: 0.4 });
  return n;
}

// ---------------------------------------------------------------- maths moments

/** Asks the hub for a question; the game waits meanwhile. */
async function ask(kind) {
  if (go.asking) return false;
  go.asking = true;
  stage.letGo();
  try { return await askHub(kind); } finally { go.asking = false; }
}

// ---------------------------------------------------------------- a go

function start(job) {
  const run = startBattle(job, { fails: job.id ? battleOf(job.id).fails : 0, humans: job.players ?? 1 });
  Object.assign(go, { run, job, boosted: false, rescued: false, ending: 0, counted: false, fishWon: 0, left: 0 });
  go.ready = 1.1; // a breath before the first snowball
  stage.run = run;
  stage.bits = [];
  stopped = false;
  sound.quiet = 0.1;
  sound.music();
  phase(true);
  screen();
  hud(true);
  pop(job.party ? 'Last fort standing!' : KINDS[job.kind].how, null, 'how');
  if (starsOf(1) === 0 && !job.party) setTimeout(() => { if (go.run === run) pop(stage.touch ? 'Left thumb moves. Hold the red button, then let go!' : 'W A S D to move. Hold the mouse button, then let go!', null, 'how'); }, 3600);
}

/** The bar over a go. Built once a go; `tickHud` changes its numbers. */
const parts = {};
function hud(on = false) {
  const h = $('hud');
  h.replaceChildren();
  $('pops').replaceChildren();
  h.className = on ? 'on' : '';
  if (!on) return;
  const { job, run } = go;
  parts.fill = el('i.fill');
  parts.have = el('b.have', {}, '');
  parts.clock = el('b.clock', { hidden: run.left === null }, '');
  parts.boost = el('button.boost', { onclick: superSnow }, el('span', {}, '❄️'), el('b', {}, 'Super snow'), el('small', {}, 'Answer right'));
  h.append(
    el('div.hudtop', {},
      job.party ? el('div.score', {}, run.players.filter(Boolean).map((p) => el('span.side', { style: `--c:${TEAMS[p.seat].flag}`, 'aria-label': `${TEAMS[p.seat].name}: ${go.wins[p.seat]}` }, `${TEAMS[p.seat].name} ${go.wins[p.seat]}`)))
        : el('div.goal', {}, el('span.icon', {}, job.endless ? '🌨️' : KINDS[job.kind].icon), job.endless ? null : el(`span.bar${job.kind === 'boss' ? '.foe' : ''}`, {}, parts.fill), parts.have),
      parts.clock, job.players === 2 ? null : parts.boost, el('button.round', { onclick: pauseCard, 'aria-label': 'Pause' }, 'II')));
  tickHud();
}

function tickHud() {
  const { run, job } = go;
  if (!run) return;
  if (!job.party) {
    const text = job.endless ? `Wave ${Math.max(1, run.wave)}` : job.kind === 'boss' ? job.name : job.kind === 'hill' ? `${Math.floor(run.have)}/${run.need}` : `${Math.min(run.have, run.need)}/${run.need}`;
    if (parts.have.textContent !== text) parts.have.textContent = text;
    if (!job.endless) parts.fill.style.width = `${job.kind === 'boss' ? (100 * run.boss.hp) / run.boss.max : Math.min(100, (run.have / run.need) * 100)}%`;
  }
  if (run.left !== null) {
    const s = `${Math.ceil(run.left)}`, low = run.left < 10 && run.state === 'play';
    if (parts.clock.textContent !== s) { parts.clock.textContent = s; if (low && s !== '0') sound.tune('tick'); }
    parts.clock.classList.toggle('low', low);
  }
  parts.boost.hidden = go.boosted || run.state !== 'play';
}

async function superSnow() {
  const { run } = go;
  if (!run || go.boosted || run.state !== 'play') return;
  go.boosted = true;
  if (await ask('boost') && go.run === run && run.state === 'play') run.boost();
}

function pauseCard() {
  if (!go.run || $('screen').className) return;
  stopped = true;
  screen(el('div.panel.card', {}, el('h2', {}, 'Paused'),
    el('p.how', {}, go.job.party ? 'Last fort standing wins the round.' : KINDS[go.job.kind].how),
    el('p.keys', {}, stage.touch ? 'Left side moves. Hold the right side to pack, slide to aim, let go to throw. Stand still by a cracked wall to mend it.' : 'W A S D or arrows move. Hold the mouse button (or Space) to pack, let go to throw. Stand still by a cracked wall to mend it.'),
    el('div.row', {},
      el('button.big.main', { onclick: () => { stopped = false; screen(); } }, 'Carry on'),
      el('button.small', { onclick: () => start(go.job) }, '↻ Start again'),
      el('button.small', { onclick: leave }, go.job.id ? '‹ Siege Road' : '‹ Stop'), soundButton())));
}

/** Leaving part way: the Blizzard still keeps what was done. */
function leave() {
  stopped = false;
  const { job, run } = go;
  if (job.endless && run.wave > 1) { run.state = 'lost'; return ended(); }
  noteBoard({ walls: run.broken });
  menu();
  if (job.id) road();
}

const FEEL = {
  puff: (at, m) => { sound.puff(m.big); stage.burst(at, m.big ? 26 : 9, { big: m.big ? 7 : 4, fast: m.big ? 150 : 80 }); if (m.big) stage.shake = Math.max(stage.shake, 0.5); },
  wall: (at) => { sound.wall(); stage.burst(at, 8, { colour: ['#fff', '#d6e6f5'], fast: 100 }); },
  broke: (at) => { sound.broke(); stage.burst(at, 34, { colour: ['#fff', '#d6e6f5', '#b9d3ec'], fast: 160, big: 8, up: 130 }); stage.shake = 0.9; },
  splat: (at, m) => { sound.splat(); stage.burst(at, m.big ? 120 : 24, { fast: m.big ? 260 : 130, big: m.big ? 11 : 7, up: 120 }); if (m.big) stage.shake = 1.4; },
  throw: (at, m) => sound.throw(m.charge),
  dizzy: (at, m) => { sound.splat(); if (m.seat === 0) { sound.dizzy(); stage.shake = Math.max(stage.shake, 0.4); } stage.burst(at, 18, { colour: stage.powder(m.seat === 0 ? 9 : 0) }); },
  block: (at) => stage.burst(at, 6, { colour: '#9fe4ff' }),
  out: (at) => { sound.broke(); stage.burst(at, 40, { fast: 170, big: 8 }); },
  thump: (at) => { sound.thump(); stage.shake = 1.5; stage.burst(at, 46, { fast: 240, big: 8 }); },
  grab: () => sound.grab(),
  super: (at) => { sound.tune('super'); stage.burst(at, 50, { colour: ['#ffd23f', '#fff', '#ffe9a0'], fast: 190 }); pop('Super snow!', null, 'gold'); },
  won: () => sound.tune('won'),
  lost: () => sound.tune('lost'),
};
/** Something happened in the run: sounds, words and snow. */
function cue(m) {
  if (FEEL[m.what]) FEEL[m.what](m.at, m);
  else sound.tune(m.what);
  if (m.what === 'in' || m.what === 'gold') stage.burst(m.at, 14, { colour: stage.powder(0) });
  if (m.text) pop(m.text, m.at, m.bad ? 'bad' : m.what === 'gold' ? 'gold' : m.at ? 'good' : 'gold');
}

function pop(text, at = null, kind = 'good') {
  const p = at && stage.onScreen(at), n = el(`span.word.${kind}`, p ? { style: `left:${Math.max(70, Math.min(innerWidth - 70, p.x))}px;top:${Math.max(90, p.y - 46)}px` } : {}, text);
  if (!p) { n.classList.add('mid'); $('pops').querySelectorAll('.mid').forEach((o) => o.remove()); }
  if ($('pops').childElementCount > 7) $('pops').firstElementChild.remove();
  $('pops').append(n);
  setTimeout(() => n.remove(), kind === 'how' ? 3400 : 1300);
}

// ---------------------------------------------------------------- how it ended

function finishRun() {
  const { run, job } = go;
  if (job.party) return roundOver();
  if (run.state === 'lost' && !go.rescued && !(job.endless && run.wave < 3)) return rescueCard();
  ended();
}

function rescueCard() {
  const { run, job } = go, clock = run.left !== null && run.left <= 0, what = clock ? '+20 seconds' : 'A brand new fort';
  screen(el('div.panel.card', {},
    el('h2', {}, clock ? 'Out of time!' : 'Your fort fell!'),
    el('p.how', {}, job.endless ? `You reached wave ${run.wave}.` : job.kind === 'boss' ? 'So close! Keep splatting.' : `You got ${Math.floor(run.have)} of ${run.need}.`),
    el('button.offer', { onclick: async () => {
      go.rescued = true;
      if (await ask('rescue')) { screen(); go.ending = 0; run.rescue(); hud(true); stage.live = true; pop(what, null, 'gold'); sound.tune('super'); } else ended();
    } }, el('b', {}, 'Keep going!'), el('span', {}, what), el('small', {}, 'Answer one question right')),
    el('button.skip', { onclick: () => { go.rescued = true; ended(); } }, 'No thanks')));
}

function finished() {
  if (!go.counted) { go.counted = true; sendHub({ type: 'finish' }); }
  phase(false);
  hud();
}

function ended() {
  const { run, job } = go, won = run.state === 'won', bonus = won && !job.endless && run.bonus(), time = Math.round(run.time * 10) / 10;
  let first = false;
  if (job.id) { if (won) first = clearBattle(job.id, { bonus, time }); else missBattle(job.id); }
  const record = !!job.endless && run.wave > save.board.wave;
  noteBoard({ wave: job.endless ? run.wave : 0, great: won && job.id === FASTEST_BATTLE ? Math.round(run.time) : null, walls: run.broken });
  go.fishWon = job.endless ? Math.min(30, run.wave * 3) : fishFor(job, { won, bonus, first });
  addFish(go.fishWon);
  finished();
  endCard({ won, record, doubled: false });
  if (won) offerByItself();
}
/** The gold star if there is one to win, else double fish. */
function offerByItself() {
  const { run } = go;
  autoOffer(() => (go.run === run && !go.asking && !paused ? $('screen').querySelector('.goldstar') ?? $('screen').querySelector('.offer') : null));
}
// After a win the gold reward's question opens by itself, at most one every 2 minutes (James, 23 Dec 2026).
const AUTO_OFFER_GAP_MS = 120_000;
let offeredAt = -Infinity;
/** `pick` gives the gold button, or nothing if the pupil has left the card, used it, or something else is up. */
function autoOffer(pick) {
  setTimeout(() => {
    const b = pick();
    if (!b || document.hidden || Date.now() - offeredAt < AUTO_OFFER_GAP_MS) return;
    offeredAt = Date.now();
    b.click();
  }, 1000);
}

function endCard({ won, record, doubled }) {
  const { run, job } = go, j = job.id ? battleOf(job.id) : null, next = nextBattle();
  const row = j && won ? el('div.bigstars', {}, el('span.got', {}, '★'), el(`span${j.bonus ? '.got' : ''}`, { title: bonusText(job) }, '★'),
    j.gold ? el('span.got.gold', {}, '★') : el('button.goldstar', { onclick: async () => {
      const r = await ask('star');
      if (r) { goldStar(job.id); sound.tune('won'); }
      if (r !== null && go.run === run) endCard({ won, record, doubled }); // "Not now" leaves the card as it is
    }, 'aria-label': 'Win the gold star' }, el('b', {}, '★'), el('small', {}, 'Win gold!'))) : null;
  screen(el('div.panel.card.end', {},
    el('h2', {}, job.endless ? (record ? 'New best!' : 'Brave stand!') : won ? (job.kind === 'boss' ? 'Boss splatted!' : 'You win!') : 'Nearly!'),
    row,
    j && won && !j.bonus ? el('p.how', {}, `Bonus star: ${bonusText(job).toLowerCase()}`) : null,
    job.endless ? el('p.best', {}, `Wave ${run.wave}. ${run.splats} snowmen splatted. Best: wave ${save.board.wave}`) : null,
    !won && j ? el('p.how', {}, 'It gets a little easier each try.') : null,
    fishLine(), doubled ? null : doubleOffer(() => endCard({ won, record, doubled: true })),
    el('div.row', {},
      el('button.small', { onclick: () => start(job) }, '↻ Again'),
      el('button.small', { onclick: () => { menu(); if (j) road(); } }, j ? 'Siege Road' : 'Menu'),
      won && j && next ? el('button.small.go', { onclick: () => card(next) }, 'Next battle ›') : null)));
}
const fishLine = () => el('p.won', {}, `🐟 +${go.fishWon} fish`);
const doubleOffer = (then) => el('button.offer', { onclick: async () => {
  const run = go.run, r = await ask('double');
  if (r) { addFish(go.fishWon); go.fishWon *= 2; sound.tune('won'); }
  if (r !== null && go.run === run) then();
} }, el('b', {}, 'Double fish!'), el('span', {}, '🐟 ×2'), el('small', {}, 'Answer one question right'));

/** Snow Party: a round is over; the first to two rounds wins the party. */
function roundOver() {
  const { run, job } = go, seat = run.winner, name = TEAMS[seat].name;
  go.wins[seat]++;
  noteBoard({ walls: job.players === 2 ? 0 : run.broken });
  const over = go.wins[seat] >= 2, mine = seat < (job.players ?? 1);
  if (!over) {
    hud();
    return screen(el('div.panel.card', {}, el('h2', {}, `${name} wins the round!`), scores(), el('div.row', {}, el('button.small', { onclick: menu }, '‹ Stop'), el('button.big.main', { onclick: () => start(job) }, 'Next round'))));
  }
  go.fishWon = mine ? 12 : 6;
  addFish(go.fishWon);
  finished();
  const show = (doubled) => screen(el('div.panel.card.end', {}, el('h2', {}, `${name} wins the party!`), scores(), fishLine(), doubled ? null : doubleOffer(() => show(true)),
    el('div.row', {}, el('button.small', { onclick: () => { go.wins = [0, 0, 0, 0]; start(job); } }, '↻ Again'), el('button.small', { onclick: menu }, 'Menu'))));
  show(false);
  offerByItself();
}
const scores = () => el('div.score.big-score', {}, go.run.players.filter(Boolean).map((p) => el('span.side', { style: `--c:${TEAMS[p.seat].flag}` }, `${TEAMS[p.seat].name} ${go.wins[p.seat]}`)));

// ---------------------------------------------------------------- the loop

let last = performance.now(), owed = 0;
function tick(real) {
  const { run } = go, held = paused || stopped || go.asking || $('screen').className !== '';
  if (!run) {
    // The menu's pretend battle, at half speed.
    owed += paused ? 0 : real * 0.6;
    for (; owed >= DT; owed -= DT) { go.demo?.step(); for (const m of go.demo?.cues.splice(0) ?? []) if (m.at && (m.what === 'puff' || m.what === 'broke' || m.what === 'wall')) stage.burst(m.at, 6); }
    if (go.demo && go.demo.state !== 'play') demo();
    return;
  }
  if (held) { owed = 0; return; }
  if (go.ready > 0) go.ready -= real;
  owed += real;
  for (; owed >= DT; owed -= DT) {
    if (run.state === 'play') for (let seat = 0; seat < run.humans; seat++) run.give(seat, go.robot ? go.robot(run) : stage.input(seat));
    if (go.ready <= 0 || run.time < 0.1) run.step();
    for (const m of run.cues.splice(0)) cue(m);
    if (run.boss && run.boss.hp <= 0) run.boss.gone = go.ending > 0.5;
  }
  if (run.state !== 'play') {
    go.ending += real;
    if (go.ending > (run.state === 'won' ? 1.6 : 1.2) && go.ending < 90) { go.ending = 100; finishRun(); }
  }
  if (go.run) tickHud();
}
export function step(raw) {
  const real = Math.min(0.05, Math.max(0, raw));
  tick(real);
  stage.draw(real);
}
function loop(at) {
  requestAnimationFrame(loop); // first, so one bad frame can't stop the game
  const raw = (at - last) / 1000;
  last = at;
  if (document.hidden) return;
  try { step(raw); } catch (error) { console.error(error); }
}

onHub({
  pause: (on) => { paused = on; if (on) stage.letGo(); sound.sleep(on); },
  sound: (on) => { if (sound.on !== on) sound.set(on); if ($('screen').querySelector('.menu')) menu(); },
  today: (today, newBattles) => { setToday(today, newBattles); if ($('screen').querySelector('.menu')) menu(); },
});
document.addEventListener('visibilitychange', () => { sound.sleep(document.hidden || paused); if (document.hidden && go.run?.state === 'play') pauseCard(); });
addEventListener('keydown', (e) => { if (e.code === 'Escape' && go.run?.state === 'play' && !stopped) pauseCard(); });

menu();
requestAnimationFrame(loop);
if (DEBUG) window.__siege = { go, stage, save, start, road, menu, looks, card, partyCard, blizzardCard, ended, BATTLES, BLIZZARD, LOOKS, sound, step };
sendHub({ type: 'ready' });
