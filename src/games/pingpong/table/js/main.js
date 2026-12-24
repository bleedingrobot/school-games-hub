/**
 * Hyper Ping Pong's screens (the hub's; the table, ball and shots are Danji Tosaka's): the World Tour, Quick match, Hyper Rally
 * and the bat rack, then the score, the call-outs and the cards round a match. The four maths moments are asked of the hub
 * from here (js/hub.js askHub): the Power bat, playing a lost point again, the gold star and each new bat.
 */
import { BATS, batById, batCanvas } from './bats.js';
import { CUPS, FOES, GOAL_TEXT, LEVELS, TRICKS, eased, quickFoe, rallyFoe } from './foes.js';
import { askHub, onHub, sendHub } from './hub.js';
import { Match } from './match.js';
import { faceSvg } from './robot.js';
import { allStars, beaten, foeState, keepSave, loseTo, nextFoe, save, starsOn, winOver } from './save.js';
import { SoundEngine } from './sound.js';
import { Stage } from './stage.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const sound = new SoundEngine();
sound.musicOn = save.music;
const stage = new Stage($('stage'), sound);
const touch = matchMedia('(pointer: coarse)').matches;

let today = '';
/** New players allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let hubPause = false;
let soundOn = true;
let screen = 'tour';
let cup = (nextFoe(save) ?? FOES[0]).cup;
let speed = 1;
let level = 'CLUB';
/** The match on now: { match, kind: 'tour' | 'quick' | 'rally', foe, power: 'ready' | 'queued' | 'asking' | 'used' }. */
let now = null;

// ---------------------------------------------------------------- waiting

const settle = () => {
  const busy = hubPause || document.hidden || (now && !$('card').hidden);
  stage.paused = !!busy;
  sound.asleep = document.hidden;
  sound.music(now ? 0.16 : 0.3);
};
document.addEventListener('visibilitychange', () => { if (document.hidden && now && !now.match.held && !now.match.over() && $('card').hidden) pauseCard(); settle(); });

function card(html) {
  const box = el(`<div class="box" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  settle();
  box.querySelector('.btn--main, .gold')?.focus({ preventScroll: true });
  return box;
}
function shut() { $('card').hidden = true; $('card').replaceChildren(); settle(); }
const on = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { sound.unlock(); fn(b); }));

/** Asks for a maths moment once: the buttons stop working while the question is up. */
async function moment(kind) {
  const right = await askHub(kind);
  if (right) sound.playScoreChime(true, true);
  return right;
}

/** After a win the gold reward's question opens by itself, at most once in this long (the first at once). */
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = -Infinity;
/** Taps the card's gold button by itself, a second after it shows, if the card is still up and nothing else is. */
function autoOffer(button) {
  setTimeout(() => {
    if (!button?.isConnected || button.disabled || $('card').hidden || hubPause || document.hidden || performance.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
    lastAutoOffer = performance.now();
    button.click();
  }, 1000);
}

// ---------------------------------------------------------------- the menu

function menu(next = screen) {
  screen = next;
  now = null;
  $('hud').hidden = true;
  shut();
  sendHub({ type: 'phase', playing: false });
  demo();
  drawMenu();
}

function demo() {
  const foe = FOES[cup * 4 + 3];
  if (stage.menu && stage.match?.foe === foe) return;
  const m = new Match({ foe, mode: 'demo', on: (t, d) => { if (stage.match === m) stage.hear(t, d); } });
  stage.show(m, cup, true);
  settle();
}

function drawMenu() {
  const m = $('menu');
  m.hidden = false;
  m.replaceChildren(el(`<div class="bar">
      <h1>Hyper Ping Pong</h1><span class="stars" aria-label="${allStars(save)} of 60 stars">⭐ ${allStars(save)}/60</span><span class="gap"></span>
      <button type="button" class="round hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="round goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="round snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="round mus ${save.music ? '' : 'off'}" aria-label="Music" aria-pressed="${save.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ tour, quick, rally, bats })[screen](mid);
  const ready = BATS.some(batReady);
  m.append(el(`<div class="modes">${[['tour', '🌍 World Tour'], ['quick', '⚡ Quick match'], ['rally', '🔥 Hyper Rally'], ['bats', `🏓 Bats${ready ? ' ✨' : ''}`]]
    .map(([id, name]) => `<button type="button" class="btn ${id === screen ? 'on' : ''}" data-go="${id}">${name}</button>`).join('')}</div>`));
  on(m, '[data-go]', (b) => { screen = b.dataset.go; drawMenu(); });
  on(m, '.hub', () => sendHub({ type: 'home' }));
  on(m, '.goals', () => sendHub({ type: 'goals' }));
  on(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  on(m, '.mus', () => { save.music = !save.music; sound.musicOn = save.music; keepSave(); settle(); drawMenu(); });
}

const WHY = { locked: 'Locked', tomorrow: 'Tomorrow' };

function tour(mid) {
  mid.append(el(`<div class="cups">${CUPS.map((c, i) => {
    const shutCup = i > 0 && !beaten(save, i * 4 - 1);
    return `<button type="button" class="cup ${i === cup ? 'on' : ''} ${shutCup ? 'locked' : ''}" data-cup="${i}" aria-label="${c.name}${shutCup ? ', locked' : ''}"><i>${shutCup ? '🔒' : c.emoji}</i><em>${c.name.replace(' Cup', '')}</em></button>`;
  }).join('')}</div>`));
  const next = nextFoe(save);
  mid.append(el(`<div class="foes">${FOES.filter((f) => f.cup === cup).map((f) => {
    const state = foeState(save, f.i, today, allowed);
    const isNext = f === next && state === 'open';
    const st = starsOn(save, f.i);
    return `<button type="button" class="foe ${state} ${isNext ? 'next' : ''} ${f.boss ? 'boss' : ''}" data-foe="${f.i}">
      ${faceSvg(f.look, state === 'locked')}<span>${state === 'locked' ? '???' : f.name}</span>
      ${beaten(save, f.i) ? `<span class="st" aria-label="${st.reduce((a, b) => a + b, 0)} of 3 stars">${st.map((s) => `<span class="${s ? 'got' : ''}">⭐</span>`).join('')}</span>` : `<span class="why">${isNext ? 'Play next!' : WHY[state] ?? ''}</span>`}</button>`;
  }).join('')}</div>`));
  if (!next) mid.append(el('<p class="note">World Tour champion! Now collect every star.</p>'));
  else if (foeState(save, next.i, today, allowed) === 'tomorrow' && next.cup === cup) mid.append(el('<p class="note">Your next player arrives tomorrow. Go for more stars, or try Hyper Rally!</p>'));
  on(mid, '[data-cup]', (b) => { cup = Number(b.dataset.cup); demo(); drawMenu(); });
  on(mid, '[data-foe]', (b) => foeCard(FOES[Number(b.dataset.foe)]));
}

const starList = (f, st) => `<ul class="stars3">${[`Win (first to ${f.to})`, GOAL_TEXT[f.goal[0]](f.goal[1]), 'Gold star: answer right after a win']
  .map((t, k) => `<li><span class="${st[k] ? 'got' : ''}">⭐</span>${t}</li>`).join('')}</ul>`;

function foeCard(f) {
  const state = foeState(save, f.i, today, allowed);
  if (state === 'locked') {
    const box = card(`<div class="face">${faceSvg(f.look, true)}</div><h2>Who is it?</h2><p class="say">Beat ${beaten(save, f.i - 2) || f.i < 2 ? FOES[f.i - 1].name : 'the player before'} to find out.</p><button type="button" class="btn btn--main ok">OK</button>`);
    on(box, '.ok', shut);
    return;
  }
  const box = card(`<div class="row"><div class="face">${faceSvg(f.look)}</div><div><h2>${f.name}</h2>${f.boss ? `<span class="trick">${TRICKS[f.boss]}</span>` : ''}</div></div>
    <p class="say">“${f.say}”</p>${starList(f, starsOn(save, f.i))}
    ${state === 'tomorrow' ? '<p class="note">You can play this one tomorrow.</p>' : ''}
    <div class="row"><button type="button" class="btn back">Back</button><button type="button" class="btn hear" aria-label="Hear it">🔈</button>${state === 'open' ? '<button type="button" class="btn btn--main go">Play!</button>' : ''}</div>`);
  sendHub({ type: 'say', text: f.say });
  on(box, '.back', shut);
  on(box, '.hear', () => sendHub({ type: 'say', text: f.say }));
  on(box, '.go', () => start('tour', f));
}

function quick(mid) {
  const pane = el(`<div class="pane"><h2>Quick match</h2><p class="more">First to 7 against Rally Bot. Play as many as you like.</p>
    <div class="pick"><span class="lab">How good is Rally Bot?</span>${LEVELS.map((l) => `<button type="button" class="btn ${l.id === level ? 'on' : ''}" data-level="${l.id}">${l.name}</button>`).join('')}</div>
    <div class="pick"><span class="lab">Ball speed</span>${[[1, 'Normal'], [1.35, 'Fast'], [1.7, 'Hyper']].map(([v, n]) => `<button type="button" class="btn ${v === speed ? 'on' : ''}" data-speed="${v}">${n}</button>`).join('')}</div>
    <button type="button" class="btn btn--main go">Play!</button></div>`);
  mid.append(pane);
  on(pane, '[data-level]', (b) => { level = b.dataset.level; drawMenu(); });
  on(pane, '[data-speed]', (b) => { speed = Number(b.dataset.speed); drawMenu(); });
  on(pane, '.go', () => start('quick', quickFoe(level, speed)));
}

function rally(mid) {
  const pane = el(`<div class="pane"><h2>Hyper Rally</h2><p>Keep the ball going! Each hit makes it faster. You have 3 balls.</p>
    <p>Best: <span class="big">${save.bestRally}</span> hits</p><button type="button" class="btn btn--main go">Play!</button></div>`);
  mid.append(pane);
  on(pane, '.go', () => start('rally', rallyFoe()));
}

const batReady = (b) => !save.bats.includes(b.id) && allStars(save) >= b.stars;

function bats(mid) {
  const rack = el('<div class="rack"></div>');
  for (const b of BATS) {
    const mine = save.bats.includes(b.id), ready = batReady(b);
    const c = el(`<button type="button" class="bat ${mine ? 'mine' : ready ? 'ready' : 'locked'}">${b.name}<span>${b.id === save.bat ? 'In your hand' : mine ? 'Use it' : ready ? 'Answer to win it!' : `Needs ${b.stars} ⭐`}</span></button>`);
    c.prepend(batCanvas(b));
    c.addEventListener('click', async () => {
      sound.unlock();
      if (ready && !(await moment('bat'))) return;
      if (ready) save.bats.push(b.id);
      if (!save.bats.includes(b.id)) return;
      save.bat = b.id;
      stage.dress(b.id);
      keepSave();
      if (screen === 'bats' && !now) drawMenu();
    });
    rack.append(c);
  }
  mid.append(rack);
}

// ---------------------------------------------------------------- a match

function start(kind, foe) {
  shut();
  $('menu').hidden = true;
  $('hud').hidden = false;
  const played = kind === 'tour' ? { ...foe, play: eased(foe.play, beaten(save, foe.i) ? 0 : save.losses[foe.i] ?? 0) } : foe;
  const match = new Match({ foe: played, mode: kind === 'rally' ? 'rally' : 'match', on: (t, d) => { if (now?.match === match) hear(t, d); } });
  now = { match, kind, foe, power: 'ready', goalSaid: false, bestSaid: false };
  sendHub({ type: 'phase', playing: true });
  stage.dress(save.bat);
  stage.show(match, foe.cup >= 0 ? foe.cup : cup);
  settle();
  call('');
  drawScore();
  drawPower();
  $('hint').textContent = '';
  if (kind === 'rally') call('Keep it going!');
  else if (foe.boss) call(TRICKS[foe.boss].replace('Trick: ', '').replace(/^./, (c) => c.toUpperCase()) + '!');
}

function call(text, mood = '') {
  const c = $('call');
  c.className = '';
  c.textContent = text;
  if (!text) return;
  void c.offsetWidth; // So the same call-out can pop again.
  c.className = `on ${mood}`;
}

function drawScore(pop) {
  const { match: m, kind, foe } = now;
  $('score').innerHTML = kind === 'rally'
    ? `<span>Hits</span><b class="${pop ? 'pop' : ''}">${m.hits}</b><span aria-label="${m.balls} balls left">${'●'.repeat(m.balls)}${'○'.repeat(Math.max(0, 3 - m.balls))}</span>`
    : `<span>You</span><b class="${pop === 'YOU' ? 'pop' : ''}">${m.you}</b><span class="to">first to ${foe.to}</span><b class="${pop === 'FOE' ? 'pop' : ''}">${m.them}</b>${faceSvg(foe.look)}<span>${foe.name}</span>`;
  drawGoal();
}

function drawGoal() {
  const { match: m, kind, foe } = now;
  const g = $('goal');
  if (kind === 'rally') { g.className = ''; g.textContent = save.bestRally ? `Best: ${save.bestRally}` : ''; return; }
  if (kind !== 'tour' || starsOn(save, foe.i)[1]) { g.className = ''; g.textContent = ''; return; }
  const [what, n] = foe.goal;
  const score = what === 'margin' || what === 'under';
  const have = score ? 0 : Math.min(n, m.stats[what]);
  const met = !score && have >= n;
  g.className = met ? 'met' : '';
  g.textContent = met ? '⭐ Done! Now win' : `⭐ ${GOAL_TEXT[what](n)}${score || n === 1 ? '' : ` (${have}/${n})`}`;
  if (met && !now.goalSaid) { now.goalSaid = true; call('Star goal done!', 'good'); sound.playScoreChime(true); }
}

function drawPower() {
  const b = $('powerBtn');
  const { match: m, power } = now;
  b.hidden = !(m.powered || power === 'ready' || power === 'queued') || now.kind === 'rally';
  b.className = m.powered ? 'gold on' : 'gold';
  b.innerHTML = m.powered ? `🔥 Power bat<small>${m.powerLeft} ${m.powerLeft === 1 ? 'point' : 'points'} left</small>` : power === 'queued' ? 'Coming up!<small>after this point</small>' : '🔥 Power bat!<small>1 maths question</small>';
}

function wantPower() {
  if (!now || now.power !== 'ready' || now.kind === 'rally' || stage.paused || now.match.over() || now.match.held) return;
  if (now.match.phase === 'RALLY') { now.power = 'queued'; drawPower(); } else void askPower();
}
async function askPower() {
  const mine = now;
  mine.power = 'asking';
  mine.match.held = true;
  drawPower();
  const right = await moment('power');
  if (now !== mine) return;
  mine.power = 'used';
  mine.match.held = false;
  if (right) { mine.match.givePower(); call('Power bat!', 'good'); }
  drawPower();
}

/** The first few serves of a new player say what to do. */
const LESSONS = [
  [touch ? 'Slide your finger to move your bat' : 'Move the mouse to move your bat', 'It hits the ball for you'],
  ['Swipe up as you hit', 'That is topspin: it makes the ball dive'],
  ['Swipe sideways to bend it', 'Fast swipes make smashes'],
];

function hear(type, d) {
  stage.hear(type, d);
  const { match: m, kind, foe } = now;
  if (type === 'serve') {
    if (d.who === 'YOU') {
      const n = kind === 'tour' && foe.i === 0 && !beaten(save, 0) ? Math.floor((m.you + m.them) / 2) : -1;
      const [a, b] = LESSONS[n] ?? [];
      $('hint').innerHTML = `<b>${touch ? 'Tap' : 'Click'} to serve</b>${a ? `${a}. ${b}.` : ''}`;
    }
  } else if (type === 'hit') {
    if (d.serve) $('hint').textContent = '';
    else if (d.who === 'YOU') {
      if (kind === 'rally') {
        drawScore(m.hits % 10 === 0);
        if (!now.bestSaid && save.bestRally > 4 && m.hits === save.bestRally + 1) { now.bestSaid = true; call('New best!', 'good'); sound.playScoreChime(true); } else if (m.hits % 25 === 0) call(`${m.hits} hits!`, 'good');
      } else {
        if (d.smash) call('SMASH!', 'good');
        else if (d.banana) call('Banana!', 'good');
        else if (d.rally >= 8 && d.rally % 4 === 0) call(`${d.rally}-hit rally!`);
        drawGoal();
      }
    } else if (kind === 'tour') drawGoal();
  } else if (type === 'trick') call(TRICKS[d.trick].replace('Trick: ', '').replace(/^./, (c) => c.toUpperCase()) + '!');
  else if (type === 'point') {
    drawScore(d.winner);
    drawPower();
    const won = d.winner === 'YOU';
    call(d.matchPoint && !m.over() ? (d.matchPoint === 'YOU' ? `${d.why} Match point!` : d.why) : d.why, won ? 'good' : 'bad');
    sound.playScoreChime(won);
    if (won && d.rally > 5) sound.playCrowdCheer(0.6);
    if (m.heat >= 0.5 && !now.heatSaid && !m.over()) { now.heatSaid = true; call(`${foe.name} is trying harder!`); }
    if (now.power === 'queued') setTimeout(() => { if (now?.match === m && now.power === 'queued' && !m.over() && m.phase !== 'RALLY') void askPower(); }, 650);
  } else if (type === 'lives') {
    drawScore();
    if (d.balls > 0) { call(d.balls === 1 ? 'Last ball!' : `${d.balls} balls left`, 'bad'); sound.playScoreChime(false); }
  } else if (type === 'lastChance') setTimeout(() => { if (now?.match === m) lastChance(); }, 700);
  else if (type === 'over') setTimeout(() => { if (now?.match === m) result(d.won); }, d.won ? 900 : 350);
}

function lastChance() {
  const { match: m, kind } = now;
  const box = card(kind === 'rally'
    ? `<h2>One more ball?</h2><p class="say">You have ${m.hits} hits so far.</p><button type="button" class="gold yes">Keep going!<small>1 maths question</small></button><button type="button" class="btn--small btn no">No thanks</button>`
    : `<h2>${m.foe.to - m.you <= 3 ? 'So close!' : 'Not over yet!'}</h2><p class="say">Play that last point again?</p><button type="button" class="gold yes">Save the point!<small>1 maths question</small></button><button type="button" class="btn--small btn no">No thanks</button>`);
  on(box, '.no', () => { shut(); m.letItEnd(); });
  on(box, '.yes', async (b) => {
    b.disabled = true;
    const right = await moment('rescue');
    if (now?.match !== m) return;
    shut();
    if (right) { m.replayPoint(); drawScore(); call(kind === 'rally' ? 'One more ball!' : 'Play it again!', 'good'); } else m.letItEnd();
  });
}

function result(won) {
  const { match: m, kind, foe } = now;
  sendHub({ type: 'finish' });
  if (kind !== 'rally') save.longest = Math.max(save.longest, m.stats.rally);
  if (won) save.won++;
  save.fastest = Math.max(save.fastest, Math.round(m.stats.kmh));
  $('hint').textContent = '';
  $('powerBtn').hidden = true;
  if (kind === 'rally') {
    const best = m.hits > save.bestRally;
    if (best) save.bestRally = m.hits;
    keepSave();
    sound.playScoreChime(best, true);
    const box = card(`<h2>${best ? 'New best!' : 'Good rally!'}</h2><div class="big">${m.hits}</div><p class="say">hits${best ? '' : `. Your best is ${save.bestRally}`}</p>
      <div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn btn--main again">Again!</button></div>`);
    on(box, '.menu', () => menu());
    on(box, '.again', () => start('rally', rallyFoe()));
    return;
  }
  const readyBefore = BATS.filter(batReady).length;
  if (kind === 'tour') { if (won) winOver(save, foe.i, m.goalMet(), today); else loseTo(save, foe.i); }
  keepSave();
  sound.playScoreChime(won, true);
  if (won) sound.playCrowdCheer(1);
  autoOffer(resultCard(won, readyBefore).querySelector('.star'));
}

function resultCard(won, readyBefore) {
  const { match: m, kind, foe } = now;
  const st = kind === 'tour' ? starsOn(save, foe.i) : null;
  const gold = kind === 'tour' && won && !st[2] && !now.goldAsked;
  const next = nextFoe(save);
  const nextState = next ? foeState(save, next.i, today, allowed) : null;
  const newBat = BATS.filter(batReady).length > readyBefore;
  const after = kind === 'tour' && won && !gold;
  const title = won ? (kind === 'tour' && foe.boss ? `${CUPS[foe.cup].name} won!` : `You beat ${foe.name}!`) : `${foe.name} wins this time`;
  const box = card(`<div class="row"><div class="face">${won && kind === 'tour' && foe.boss ? '<span class="cupwon">🏆</span>' : faceSvg(foe.look)}</div><div><h2>${title}</h2><div class="big">${m.you} – ${m.them}</div></div></div>
    ${st && won ? starList(foe, st) : ''}
    ${!won ? `<p class="say">${kind === 'tour' && (save.losses[foe.i] ?? 0) >= 2 ? `${foe.name} will go a little easier next time.` : 'Good game! Watch the ring on the table: the ball lands there.'}</p>` : ''}
    ${gold ? '<button type="button" class="gold star">Win the gold star!<small>1 maths question</small></button><button type="button" class="btn btn--small skip">Skip</button>' : ''}
    ${after && newBat ? '<button type="button" class="gold bats">🏓 New bat ready!<small>See it in your rack</small></button>' : ''}
    ${after && nextState === 'tomorrow' ? `<p class="note">${next.name} arrives tomorrow. Go for more stars, or try Hyper Rally!</p>` : ''}
    ${after && !next && foe.i === FOES.length - 1 ? '<p class="note">You are the World Tour champion!</p>' : ''}
    ${gold ? '' : `<div class="row"><button type="button" class="btn menu">Menu</button><button type="button" class="btn ${after && nextState === 'open' ? '' : 'btn--main'} again">${won ? 'Play again' : 'Try again!'}</button>${after && nextState === 'open' ? '<button type="button" class="btn btn--main next">Next player!</button>' : ''}</div>`}`);
  on(box, '.menu', () => { if (kind === 'tour' && won && next && nextState !== 'locked') cup = next.cup; menu(kind); });
  on(box, '.again', () => start(kind, foe));
  on(box, '.next', () => { cup = next.cup; menu('tour'); foeCard(next); });
  on(box, '.bats', () => menu('bats'));
  on(box, '.skip', () => { now.goldAsked = true; resultCard(won, readyBefore); });
  on(box, '.star', async (b) => {
    b.disabled = true;
    const mine = now;
    const right = await moment('star');
    if (right === null) { b.disabled = false; return; } // Not now: the gold button stays
    mine.goldAsked = true;
    if (right) { const s = [...starsOn(save, foe.i)]; s[2] = 1; save.stars[foe.i] = s; keepSave(); }
    if (now === mine) resultCard(won, readyBefore);
  });
  return box;
}

function pauseCard() {
  if (!now || !$('card').hidden || now.match.held || now.match.over()) return;
  const { kind, foe } = now;
  const box = card('<h2>Paused</h2><button type="button" class="btn btn--main go">Keep playing</button><div class="row"><button type="button" class="btn again">Start again</button><button type="button" class="btn quit">Leave the match</button></div>');
  on(box, '.go', shut);
  on(box, '.again', () => start(kind, foe));
  on(box, '.quit', () => menu(kind));
}

// ---------------------------------------------------------------- buttons, keys and the hub

function setSound(v) {
  soundOn = v;
  sound.mute(!v);
  if (!$('menu').hidden) drawMenu();
}
stage.onTap = () => { if (now && !stage.paused) now.match.tap(); };
/** A tap while the other thumb is steering never becomes a click (browsers only make one from a single finger), so a touch counts as it lifts. */
function press(b, fn) {
  b.addEventListener('pointerup', (ev) => { if (ev.pointerType !== 'mouse' && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('button') === b) fn(); });
  b.addEventListener('click', fn); // The mouse and the keyboard; after a touch it finds the question or card already up.
}
press($('pauseBtn'), pauseCard);
press($('powerBtn'), () => { sound.unlock(); wantPower(); });
window.addEventListener('pointerdown', () => { sound.unlock(); if (sound.ctx && !sound.theme) sound.music(sound.level ?? 0.3); });
window.addEventListener('keydown', (e) => {
  if (e.repeat || !now) return;
  if (e.key === 'Escape' || e.key === 'p') { if ($('card').querySelector('.go')) shut(); else pauseCard(); } else if (e.key === '1') wantPower();
  else if ((e.key === ' ' || e.key === 'Enter') && $('card').hidden && !stage.paused) { e.preventDefault(); now.match.tap(); }
});
onHub({
  pause: (v) => { hubPause = v; settle(); },
  sound: (v) => setSound(v),
  today: (d, n) => { today = d; allowed = n; if (!$('menu').hidden) drawMenu(); },
});

stage.dress(batById(save.bat).id);
menu('tour');
sendHub({ type: 'ready' });
if (window.__ppDebug || new URLSearchParams(location.search).has('debug')) window.__pp = { stage, save, start, menu, FOES, drawMenu, get now() { return now; } };
