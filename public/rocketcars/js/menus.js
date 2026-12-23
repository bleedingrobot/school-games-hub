/**
 * Rocket Cars' screens (the hub's): the Rocket Cup, Quick race, Pilot School, the garage and the pupil's looks, then the buttons and cards round
 * a race (js/game.js). The four maths moments are asked of the hub from here (js/hub.js askHub): Rocket Boost, a tow back to the others, the
 * gold star with double coins, and each new car, flame or smoke.
 */
import { IMG, TEST_MEDALS, carPicture, fmt, game, on, placeEn, ready, setLook } from './game.js';
import { askHub, keep, kept, onHub, sendHub } from './hub.js';
import * as L from './league.js';
import * as Song from './music.js';

const $ = (id) => document.getElementById(id);
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const num = (n) => Math.round(n).toLocaleString('en-NZ');
const coin = (n) => `🪙 ${num(n)}`;
const S = L.readSave(kept('save'));
const keepSave = () => keep('save', JSON.stringify(S));

let today = '';
/** New races allowed today (null: no limit). Without a hub, no limit. */
let allowed = null;
let soundOn = true;
let hubPause = false;
let screen = 'cup';
let quick = 'outdoor';
/** The race on now: { r, kind: 'cup' | 'quick' | 'school', boostAsked, towAsked, tip … }. Null in a menu. */
let now = null;

if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

const call = (key) => sendHub({ type: 'say', text: L.CALLS[key] });
const wake = () => { game.sound.init(); game.sound.setOn(soundOn); Song.start(game.sound, S.music, soundOn); };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, { capture: true });

// ---------------------------------------------------------------- cards

function card(html, cls = '') {
  const box = el(`<div class="box ${cls}" role="dialog" aria-modal="true">${html}</div>`);
  $('card').replaceChildren(box);
  $('card').hidden = false;
  box.querySelector('.gold, .btn--main')?.focus({ preventScroll: true });
  return box;
}
function shut() { $('card').hidden = true; $('card').replaceChildren(); }
const tap = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b)));

// ---------------------------------------------------------------- pictures

const place = (track) => `style="background-image:url(art/places/${track}.webp),url(${IMG[`thumb_${track}`].src})"`;
const pilot = (key) => `<img class="face" src="${IMG[{ comet: 'pilot_kometa', zap: 'pilot_blesk', meteor: 'pilot_meteor', turbo: 'pilot_turbina', nova: 'pilot_nova' }[key]].src}" alt="">`;
const pictures = new Map();
const carPic = (id) => { if (!pictures.has(id)) pictures.set(id, carPicture(id).toDataURL()); return pictures.get(id); };
const starRow = (i) => { const [a, b, c] = L.starsOn(S, i); return `<span class="stars" aria-label="${a + b + c} of 3 stars"><i class="${a ? 'on' : ''}">★</i><i class="${b ? 'on' : ''}">★</i><i class="${c ? 'on gd' : 'gd'}">★</i></span>`; };
const applyLook = () => setLook(S.car, L.FLAMES.find((x) => x.id === S.flame), L.SMOKES.find((x) => x.id === S.smoke));

// ---------------------------------------------------------------- the menu

const LISTS = [['cars', 'car', 'CARS'], ['flames', 'flame', 'FLAMES'], ['smokes', 'smoke', 'SMOKE']];
const prizeReady = (x, kind) => !S[kind].includes(x.id) && L.allStars(S) >= x.stars;
const anyPrize = () => LISTS.some(([k]) => L.LOOKS[k].some((x) => prizeReady(x, k)));
const canUpgrade = () => L.UPGRADES.some((u) => S.up[u.k] < L.MAX_LEVEL && S.coins >= u.cost[S.up[u.k]]);

function menu(next = screen) {
  now = null;
  $('extras').hidden = true; $('coach').hidden = true;
  sendHub({ type: 'phase', playing: false });
  game.menu(next === 'quick' ? quick : (L.nextRace(S) ?? L.RACES[0]).track);
  Song.play('menu');
  shut();
  go(next);
}
function go(next) { screen = next; draw(); }

function draw() {
  const m = $('menu');
  m.hidden = false;
  const top = m.querySelector('.mid')?.scrollTop ?? 0, was = m.dataset.screen;
  m.dataset.screen = screen;
  m.replaceChildren(el(`<div class="bar">
      <h1>ROCKET CARS</h1><span class="pill" aria-label="${L.allStars(S)} of 60 stars">⭐ ${L.allStars(S)}/60</span><span class="pill cash">${coin(S.coins)}</span><span class="gap"></span>
      <button type="button" class="sq hub" aria-label="Back to the hub">⌂</button>
      <button type="button" class="sq goals" aria-label="Goals and how to play">🏆</button>
      <button type="button" class="sq snd ${soundOn ? '' : 'off'}" aria-label="Sound" aria-pressed="${soundOn}">${soundOn ? '🔊' : '🔇'}</button>
      <button type="button" class="sq mus ${S.music ? '' : 'off'}" aria-label="Music" aria-pressed="${S.music}">🎵</button></div>`));
  const mid = el('<div class="mid"></div>');
  m.append(mid);
  ({ cup, quick: quickRace, school, garage, looks })[screen](mid);
  m.append(el(`<div class="modes">${[['cup', '🏁', 'Rocket Cup', false], ['quick', '⏩', 'Quick race', false], ['school', '🎓', 'Pilot School', false], ['garage', '🔧', 'Garage', canUpgrade()], ['looks', '🎨', 'My rocket', anyPrize()]]
    .map(([k, e, n, dot]) => `<button type="button" class="mode ${screen === k ? 'on' : ''}" data-k="${k}">${dot ? '<b class="dot" aria-label="Something new"></b>' : ''}<i>${e}</i>${n}</button>`).join('')}</div>`));
  tap(m, '.mode', (b) => go(b.dataset.k));
  tap(m, '.hub', () => sendHub({ type: 'home' }));
  tap(m, '.goals', () => sendHub({ type: 'goals' }));
  tap(m, '.snd', () => { setSound(!soundOn); sendHub({ type: 'sound', on: soundOn }); });
  tap(m, '.mus', () => { S.music = !S.music; keepSave(); Song.setMusic(S.music); draw(); });
  if (was === screen) mid.scrollTop = top; else L.nextRace(S)?.i > 3 && mid.querySelector('.next')?.scrollIntoView({ block: 'center' });
}
function setSound(v) { soundOn = v; game.sound.setOn(v); Song.setSound(v); if (!now) draw(); }

const helpBox = () => `<button type="button" class="btn help" aria-pressed="${S.help}">🪂 Flying help: <b>${S.help ? 'ON' : 'OFF'}</b><small>${S.help ? 'Float down gently, no breakdowns' : 'Real gravity. 25% more coins!'}</small></button>`;
function helpTap(box, after) { tap(box, '.help', () => { S.help = !S.help; keepSave(); game.help(S.help); after(); }); }

function cup(mid) {
  const next = L.nextRace(S);
  mid.append(el(next
    ? `<div class="hero" ${place(next.track)}><div><p class="kicker">${L.CUPS[next.cup].emoji} ${L.CUPS[next.cup].name} · Race ${next.i + 1} of 20</p><h2>${next.name}</h2>${L.raceState(S, next.i, today, allowed) === 'tomorrow' ? '<p>A new race opens tomorrow. Win more stars today!</p>' : `<button type="button" class="btn btn--main race" data-i="${next.i}">🚀 RACE!</button>`}</div></div>`
    : '<div class="hero champ"><div><h2>🏆 ROCKET CUP CHAMPION!</h2><p>Can you win all 60 stars?</p></div></div>'));
  L.CUPS.forEach((c, n) => {
    const row = el(`<section class="cup"><h3>${c.emoji} ${c.name}</h3><div class="tiles"></div></section>`);
    for (const r of L.RACES.filter((x) => x.cup === n)) {
      const st = L.raceState(S, r.i, today, allowed);
      row.lastElementChild.append(el(`<button type="button" class="tile ${st} ${next?.i === r.i ? 'next' : ''} ${r.boss ? 'boss' : ''}" data-i="${r.i}" ${place(r.track)} ${st === 'open' ? '' : 'disabled'}>
        <span class="n">${r.i + 1}</span>${r.boss ? pilot(r.boss) : ''}${r.twist ? `<span class="tw">${L.TWISTS[r.twist].emoji}</span>` : ''}
        <b>${r.name}</b>${st === 'open' ? starRow(r.i) : `<span class="lock">${st === 'tomorrow' ? '🕒 Tomorrow' : '🔒'}</span>`}</button>`));
    }
    mid.append(row);
  });
  tap(mid, '.race, .tile', (b) => intro(L.RACES[Number(b.dataset.i)]));
}

function quickRace(mid) {
  mid.append(el('<p class="lead">Pick a place. Every race is a surprise!</p>'));
  const box = el('<div class="tiles big"></div>');
  for (const [k, name] of Object.entries(L.TRACKS)) {
    const open = L.trackOpen(S, k);
    box.append(el(`<button type="button" class="tile ${open ? 'open' : 'locked'}" data-k="${k}" ${place(k)} ${open ? '' : 'disabled'}><b>${name}</b>${open ? `<span class="lock">${S.laps[k] ? `Best lap ${fmt(S.laps[k] / 1000)}` : 'No best lap yet'}</span>` : '<span class="lock">🔒 Reach it in the Rocket Cup</span>'}</button>`));
  }
  mid.append(box, el(`<div class="row">${helpBox()}</div>`));
  helpTap(mid, draw);
  tap(mid, '.tile', (b) => {
    quick = b.dataset.k;
    const pick = (a) => a[Math.floor(Math.random() * a.length)], far = L.RACES.filter((r) => L.passed(S, r.i)).length;
    start({ name: L.TRACKS[quick], track: quick, laps: quick === 'desert' ? 2 : 3, rev: Math.random() < 0.5, twist: pick([null, null, null, 'moon', 'night', 'turbo']), boss: null, pace: 0.5 + 0.018 * far + (S.quickUp ?? 0), cup: Math.min(4, Math.floor(far / 4)), i: -1 }, 'quick');
  });
}

function school(mid) {
  const m = S.schoolBest ? medal(S.schoolBest / 1000) : null;
  mid.append(el(`<div class="hero" ${place('test')}><div><p class="kicker">9 flying jobs, no rivals</p><h2>PILOT SCHOOL</h2><p>Hover, land, light the birthday candles and push a barrel, all with your rockets!</p>
    <p>${m ? `Best time ${fmt(S.schoolBest / 1000)} ${m}` : `Gold: under ${fmt(TEST_MEDALS[0])}`}</p><button type="button" class="btn btn--main">🎓 START</button></div></div>`));
  mid.append(el(`<div class="row">${helpBox()}</div>`));
  helpTap(mid, draw);
  tap(mid, '.btn--main', () => start(null, 'school'));
}
const medal = (t) => (t < TEST_MEDALS[0] ? '🥇' : t < TEST_MEDALS[1] ? '🥈' : '🥉');

function garage(mid) {
  mid.append(el('<p class="lead">Spend your coins to make your rocket car better. Each upgrade: one maths question.</p>'));
  const list = el('<div class="ups"></div>');
  for (const u of L.UPGRADES) {
    const lvl = S.up[u.k], full = lvl >= L.MAX_LEVEL, cost = u.cost[lvl];
    list.append(el(`<div class="up"><i>${u.emoji}</i><div><b>${u.name}</b><span>${u.fx}</span><span class="pips" aria-label="Level ${lvl} of 5">${Array.from({ length: 5 }, (_, i) => `<s class="${i < lvl ? 'on' : ''}"></s>`).join('')}</span></div>
      <button type="button" class="btn ${!full && S.coins >= cost ? 'btn--main' : ''}" data-k="${u.k}" ${full || S.coins < cost ? 'disabled' : ''}>${full ? 'MAX' : coin(cost)}</button></div>`));
  }
  mid.append(list);
  tap(mid, '.up button', async (b) => {
    const k = b.dataset.k, at = S.up[k], u = L.UPGRADES.find((x) => x.k === k);
    if (at >= L.MAX_LEVEL || S.coins < u.cost[at]) return;
    // One maths question first (none without a hub). Wrong or "Not now" spends nothing.
    if (window.parent !== window && !(await askHub('upgrade'))) return;
    if (S.up[k] === at && L.buy(S, k)) { keepSave(); game.sound.lap(); draw(); }
  });
}

function looks(mid) {
  const have = L.allStars(S);
  for (const [list, one, title] of LISTS) {
    const row = el(`<section class="cup"><h3>${title}</h3><div class="looks"></div></section>`);
    for (const x of L.LOOKS[list]) {
      const mine = S[list].includes(x.id), can = prizeReady(x, list);
      const pic = list === 'cars' ? `<img src="${carPic(x.id)}" alt="">` : `<u class="${list}" style="background:${x.css}"></u>`;
      row.lastElementChild.append(el(`<button type="button" class="look ${S[one] === x.id ? 'on' : ''} ${mine ? '' : can ? 'win' : 'shut'}" data-l="${list}" data-id="${x.id}" ${mine || can ? '' : 'disabled'}>${pic}<b>${x.name}</b><span>${S[one] === x.id ? '✔ On' : mine ? 'Use it' : can ? '✨ WIN IT!' : `⭐ ${have}/${x.stars}`}</span></button>`));
    }
    mid.append(row);
  }
  tap(mid, '.look', async (b) => {
    const { l, id } = b.dataset, one = LISTS.find(([k]) => k === l)[1];
    if (!S[l].includes(id)) {
      if (!(await askHub('unlock'))) return;
      if (!S[l].includes(id)) S[l].push(id);
      game.sound.finish();
    }
    S[one] = id;
    keepSave(); applyLook(); draw();
  });
}

// ---------------------------------------------------------------- a race

function intro(r) {
  const b = r.boss && L.RIVALS[r.boss], losses = S.losses[r.i] ?? 0;
  const box = card(`<div class="pic" ${place(r.track)}></div><p class="kicker">${L.TRACKS[r.track]} · ${r.laps} laps${r.rev ? ' · the other way round' : ''}</p><h2>${r.name}</h2>
    ${b ? `<div class="hello">${pilot(r.boss)}<p>“${b.say}”<small>${b.tell}</small></p></div>` : ''}
    ${r.twist ? `<p class="twist">${L.TWISTS[r.twist].emoji} <b>${L.TWISTS[r.twist].name}</b>: ${L.TWISTS[r.twist].fx}</p>` : ''}
    <p class="aim">${b ? `Finish in front of <b>${b.name}</b>!` : 'Finish in the <b>top 3</b>!'}${losses > 1 ? ' The rivals will go a bit easier on you.' : ''}</p>
    ${helpBox()}<div class="btns"><button type="button" class="btn back">Back</button><button type="button" class="btn btn--main go">START</button></div>`, 'intro');
  if (b) sendHub({ type: 'say', text: b.say });
  tap(box, '.back', shut);
  tap(box, '.go', () => start(r, 'cup'));
  helpTap(box, () => intro(r));
}

function start(r, kind) {
  now = { r, kind, boostAsked: false, towAsked: false, tip: '', flown: 0, tips: kind === 'cup' && r.i === 0 && !L.passed(S, 0) };
  shut();
  $('menu').hidden = true;
  applyLook();
  const car = L.carFor(S.up);
  if (kind === 'school') game.school({ car, help: S.help });
  else game.start(r, { car, help: S.help, pace: r.pace * (kind === 'cup' ? L.easeFor(S, r.i) : 1) });
  sendHub({ type: 'phase', playing: true });
  Song.play('race');
  if (r?.twist) game.say(`${L.TWISTS[r.twist].emoji} ${L.TWISTS[r.twist].name}`, 2.6);
}

/** Asks for a maths moment in the middle of a race; the hub holds the game meanwhile. */
async function moment(kind, win) {
  const at = now;
  const right = await askHub(kind);
  if (right && now === at && game.racing) win();
}
$('boost').addEventListener('click', boost);
$('tow').addEventListener('click', tow);
function boost() {
  if (!now || now.boostAsked || !game.racing || hubPause) return;
  now.boostAsked = true;
  void moment('power', () => { game.boost(); call('boost'); });
}
function tow() {
  if (!now || now.towAsked || !game.racing || hubPause || $('tow').hidden) return;
  now.towAsked = true;
  void moment('rescue', () => { game.tow(); call('tow'); });
}
addEventListener('keydown', (e) => { if (e.repeat || !now) return; if (e.key.toLowerCase() === 'q') boost(); else if (e.key.toLowerCase() === 'e') tow(); });

let slow = 0;
on.frame = (dt) => {
  if (!now) return;
  const racing = game.racing && now.kind !== 'school', left = game.boostLeft;
  $('extras').hidden = !racing;
  $('boost').hidden = now.boostAsked;
  $('boosting').hidden = left <= 0;
  $('boosting').firstElementChild.style.width = `${(left / (L.carFor(S.up).boost)) * 100}%`;
  slow = racing && game.behind > 0.16 ? slow + dt : 0;
  $('tow').hidden = now.towAsked || !(slow > 2 || (!$('tow').hidden && game.behind > 0.05));
  if (now.tips) coach(dt);
};
on.call = call;
/** The first race says what to do, one thing at a time. */
function coach(dt) {
  const p = game.player, how = game.touch ? 'Push the stick the way you want to fly' : 'Hold the mouse button, or an arrow key, to fly that way';
  if (p.thrusting) now.flown += dt;
  const tip = p.ai ? '' : now.flown < 1.5 ? how : p.overheated ? 'Too hot! Let go for a moment to cool down' : p.heat > 0.7 ? 'Getting hot. Let go to cool your rockets' : p.lap < 2 && now.flown < 9 ? 'Follow the green arrows' : p.lap < 2 && !now.boostAsked && now.flown > 11 ? 'Need speed? Tap Rocket Boost' : '';
  if (tip === now.tip) return;
  now.tip = tip;
  $('coach').hidden = !tip;
  $('coach').textContent = tip;
}

on.pause = (up) => {
  if (!now) return;
  if (!up) return shut();
  const box = card(`<h2>PAUSED</h2><div class="stack"><button type="button" class="btn btn--main go">▶ Carry on</button><button type="button" class="btn again">↺ Start again</button>${helpBox()}<button type="button" class="btn out">☰ Menu</button></div>`, 'small');
  tap(box, '.go', () => game.pause(false));
  tap(box, '.again', () => start(now.r, now.kind));
  tap(box, '.out', () => menu());
  helpTap(box, () => on.pause(true));
};

on.finish = (res) => {
  if (!now) return;
  const at = now, { r, kind } = at, cupRace = kind === 'cup';
  $('extras').hidden = true; $('coach').hidden = true;
  const won = res.place === 1, pass = cupRace ? L.isPass(r, res.place, res.beatBoss) : res.place <= 3;
  const before = cupRace && L.passed(S, r.i), wasChamp = !L.nextRace(S);
  const coins = L.coinsFor(res.place, r.cup, before || !cupRace ? 'again' : 'new', S.help);
  if (cupRace) L.finishRace(S, r.i, pass, won, today);
  else S.quickUp = Math.max(-0.12, Math.min(0.2, (S.quickUp ?? 0) + (won ? 0.03 : pass ? 0 : -0.04)));
  if (won) S.won++;
  const best = L.keepLap(S, r, res.best);
  L.pay(S, coins);
  keepSave();
  sendHub({ type: 'finish' });
  const champ = !wasChamp && !L.nextRace(S);
  call(champ ? 'champion' : best && !won ? 'best' : cupRace && r.boss && pass ? 'beat' : won ? 'won' : pass ? 'pass' : 'lost');
  const next = cupRace && pass ? L.nextRace(S) : null, nextOpen = next && L.raceState(S, next.i, today, allowed) === 'open';
  const paint = (double) => {
    const box = card(`<h2>${champ ? '🏆 ROCKET CUP CHAMPION!' : pass ? (cupRace && r.boss ? `YOU BEAT ${L.RIVALS[r.boss].name.toUpperCase()}!` : `${placeEn(res.place).toUpperCase()} PLACE!`) : `${placeEn(res.place)} place. So close!`}</h2>
      <ol class="table">${res.table.map((c, i) => `<li class="${c.me ? 'me' : ''}"><b>${i + 1}</b><img src="${c.face}" alt="" style="border-color:${c.color}"><span>${c.name}</span><em>${c.time === null ? 'still racing' : fmt(c.time)}</em></li>`).join('')}</ol>
      ${cupRace ? starRow(r.i) : ''}<p class="won">${coin(double ? coins * 2 : coins)}${res.best ? ` · best lap ${fmt(res.best)}` : ''}${best ? ' <b class="new">NEW BEST!</b>' : ''}</p>
      ${pass && !double && !at.asked ? `<button type="button" class="gold dbl">✨ DOUBLE IT! ✨<small>${cupRace && !L.starsOn(S, r.i)[2] ? 'Double coins and the gold star' : 'Double your coins'}</small></button>` : ''}
      ${!pass ? `<p>${cupRace && r.boss ? `Finish in front of ${L.RIVALS[r.boss].name} to pass.` : 'Finish in the top 3 to pass.'} The rivals will go a bit slower next time.</p>` : next && !nextOpen ? '<p>The next new race opens tomorrow.</p>' : ''}
      <div class="btns"><button type="button" class="btn out">Menu</button><button type="button" class="btn again ${pass ? '' : 'btn--main'}">${pass ? 'Race again' : 'Try again'}</button>${nextOpen ? `<button type="button" class="btn ${double || at.asked ? 'btn--main' : ''} nxt">Next race</button>` : ''}</div>`, 'result');
    tap(box, '.dbl', async () => {
      if (at.asked) return;
      at.asked = true;
      const right = await askHub('star');
      if (right) {
        L.pay(S, coins);
        if (cupRace) S.stars[r.i] = [L.starsOn(S, r.i)[0], L.starsOn(S, r.i)[1], 1];
        keepSave(); game.sound.finish();
      }
      if (now === at) paint(right);
    });
    tap(box, '.out', () => menu());
    tap(box, '.again', () => (cupRace ? intro(r) : start(r, kind)));
    tap(box, '.nxt', () => { menu('cup'); intro(next); });
  };
  paint(false);
};

on.school = (res) => {
  if (!now) return;
  $('extras').hidden = true;
  const ms = Math.round(res.t * 1000), best = res.passed && (!S.schoolBest || ms < S.schoolBest), first = res.passed && !S.school;
  if (res.passed) S.school++;
  if (best) S.schoolBest = ms;
  const coins = Math.round((res.passed ? (first ? 300 : 120) : res.done * 10) / 5) * 5;
  L.pay(S, coins);
  keepSave();
  if (res.passed) { sendHub({ type: 'finish' }); call('school'); }
  const box = card(`<h2>${res.passed ? `${medal(res.t)} PASSED in ${fmt(res.t)}` : `Time is up! ${res.done} of 9 jobs done`}</h2>
    <ol class="table jobs">${res.tasks.map((t, i) => `<li><b>${i + 1}</b><span>${t.name}</span><em>${t.t === null ? '–' : fmt(t.t)}</em></li>`).join('')}</ol>
    <p class="won">${coin(coins)}${best ? ' <b class="new">NEW BEST!</b>' : ''}</p><p>Gold is under ${fmt(TEST_MEDALS[0])}, silver under ${fmt(TEST_MEDALS[1])}.</p>
    <div class="btns"><button type="button" class="btn out">Menu</button><button type="button" class="btn btn--main again">Again</button></div>`, 'result');
  tap(box, '.out', () => menu());
  tap(box, '.again', () => start(null, 'school'));
};

// ---------------------------------------------------------------- the hub

onHub({
  pause(v) { hubPause = v; game.hold(v); game.sound.sleep(v || document.hidden); },
  sound(v) { if (v !== soundOn) setSound(v); },
  today(d, n) { today = d; allowed = n; if (!now) draw(); },
});
document.addEventListener('visibilitychange', () => game.sound.sleep(hubPause || document.hidden));

ready.then(() => {
  applyLook();
  $('loading').hidden = true;
  menu('cup');
  sendHub({ type: 'ready' });
  if (new URLSearchParams(location.search).has('debug')) window.__rc = { S, L, start, menu, game, now: () => now, draw };
}, (e) => { console.error(e); $('loading').textContent = 'The pictures did not load. Go back to the hub and try again.'; });
