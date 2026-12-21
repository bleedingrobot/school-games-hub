// Rail Builder for Games Hub: tap the ground to build a station there; the track and its train come with it. Building
// costs gold; passengers' fares and goals pay gold back. The hub adds three maths moments (a gold delivery, doubling a
// goal's reward and cutting the ribbon on the first train of each kind) and keeps the railway on the school's server.
import './tune.js'; // must be first: sets the hub's prices before the rules load
import { createWorld } from '../engine/world/index.js';
import { createGame } from '../engine/sim/index.js';
import { createRenderer } from '../engine/render/index.js';
import { worldToHex, hexDistance } from '../engine/hex.js';
import { TRAIN_TYPES } from '../engine/config.js';
import { createPlaces } from './places.js';
import { HUB, TOUCH, askHub, hubSave, nzDay, savedText, sfx, startHub } from './hub.js';

/** Track from the selected station only reaches this far (hexes); beyond, the nearest station builds. */
const REACH = 14;
const SAVE_VERSION = 1;

const $ = (id) => document.getElementById(id);
const hint = $('hint');
const say = (text) => { if (hint.textContent !== text) hint.textContent = text; };
const gold = (n) => `${Math.round(n).toLocaleString('en-NZ')} gold`;

/** What the goals say to a child (the engine's own words talk about signposts and tickets). */
function goalWords(g) {
  if (!g) return { text: '', how: '' };
  const n = g.target;
  if (g.id === 'first-station') return { text: 'Build a new station', how: 'Tap the ground near your station.' };
  if (g.id === 'first-delivery') return { text: 'Carry your first passenger', how: 'Passengers wait at stations. Your trains carry them.' };
  if (g.id === 'four-stations') return { text: 'Grow to 4 stations', how: 'Tap the ground to build more.' };
  if (g.id === 'first-express') return { text: 'Upgrade a train to Express', how: 'Tap the Upgrade tag over a track.' };
  if (g.id.startsWith('deliver-')) return { text: `Carry ${n} more passengers`, how: 'Join busy stations so trains fill up.' };
  if (g.id.startsWith('stations-')) return { text: `Grow to ${n} stations`, how: 'Tap the ground to build more.' };
  return { text: g.text, how: '' };
}

function readSave() {
  try {
    const o = JSON.parse(savedText() || 'null');
    if (!o || o.v !== SAVE_VERSION || !Number.isFinite(o.seed) || !Array.isArray(o.acts)) return null;
    return o;
  } catch {
    return null;
  }
}

await startHub();
const saved = readSave();
const seed = saved ? saved.seed >>> 0 : (Math.random() * 2 ** 32) >>> 0;
const places = createPlaces(seed);
const world = createWorld({ seed });
const game = createGame({ wiki: places, world, seed, surprises: false });
const renderer = createRenderer({ container: $('view'), game, world, plain: false, groundPick: true, touch: TOUCH });

/** What was built, in order, so the railway can be rebuilt the same: ['s', from, name, x, z], ['j', a, b], ['u', a, b, type]. */
let acts = saved ? saved.acts.slice() : [];
let grants = saved && saved.grants && typeof saved.grants.day === 'string' ? { day: saved.grants.day, used: saved.grants.used | 0 } : { day: '', used: 0 };
let ribbons = saved && Array.isArray(saved.ribbons) ? saved.ribbons.filter((t) => typeof t === 'string') : [];
let selected = null;
let busy = false;
let replaying = false;
let asking = false;
let offer = null; // the goal whose reward can be doubled
let poor = false; // the last build was too dear (its own words are showing)

function select(title) {
  selected = title;
  renderer.setSelection(title);
}

function save(now = false) {
  if (replaying) return;
  const s = game.state;
  hubSave(JSON.stringify({
    v: SAVE_VERSION, seed, acts, gold: Math.round(s.money), delivered: s.delivered, stations: s.stations.size, goals: game.goalsDone(), grants, ribbons,
  }), now);
}

// ------------------------------------------------------------ building

/** Track from `from` to `to`; true if it was built. */
async function lay(from, to) {
  const quote = game.quoteBuild(from, to);
  if (!quote || quote.ok === false) return false;
  if (!replaying && !quote.cheap.affordable) {
    say(`That costs ${gold(quote.cheap.total)}. You have ${gold(game.state.money)}. Wait for fares, or tap Gold delivery.`);
    sfx('no');
    poor = true;
    return false;
  }
  const res = await game.build(from, to);
  if (!(res && res.ok)) return false;
  select(to);
  return true;
}

/** The built station track should come from to reach hex h: the selected one if near enough, else the nearest. */
function sourceFor(h) {
  const near = (t) => { const p = world.placements.get(t); return p ? hexDistance(p, h) : Infinity; };
  if (selected && game.state.stations.has(selected) && near(selected) <= REACH) return selected;
  let best = null, bestD = Infinity;
  for (const t of game.state.stations.keys()) {
    const d = near(t);
    if (d < bestD) { best = t; bestD = d; }
  }
  return best;
}

/** A new station at world point (x, z) from station `from`; `name` brings back a saved station. */
async function buildStation(from, x, z, name = null) {
  const title = places.create(from, name);
  game.link(from, title);
  game.state.stubs.set(title, places.stub(title));
  const { placement } = world.placeAt(from, title, x, z);
  let ok = false;
  try {
    if (placement) ok = await lay(from, title);
  } finally {
    if (!ok) {
      world.dropGhost(title);
      places.forget(title);
      game.state.stubs.delete(title);
    }
  }
  return ok ? title : null;
}

async function buildAt(x, z) {
  const h = worldToHex(x, z);
  if (!world.isRevealed(h.q, h.r)) return;
  const from = sourceFor(h);
  if (!from) return;
  poor = false;
  const r = (n) => Math.round(n * 100) / 100;
  const title = await buildStation(from, r(x), r(z));
  if (title) {
    acts.push(['s', from, title, r(x), r(z)]);
    sfx('build');
    afterBuild();
    save();
  } else if (!poor) {
    say('No track could reach there. Try another spot.');
  }
}

/** Joins two built stations, or picks the station if they can't be joined. */
async function joinOrSelect(title) {
  if (selected && selected !== title && game.state.stations.has(selected)) {
    const from = selected;
    places.join(from, title);
    game.link(from, title);
    if (await lay(from, title)) {
      acts.push(['j', from, title]);
      sfx('build');
      afterBuild();
      save();
      return;
    }
  }
  select(title);
  if (!replaying) say('Tap another station to join them, or tap the ground to build from here.');
}

let builds = 0;
function afterBuild() {
  builds++;
  if (builds === 1) say('Great! Tap the ground again to keep building.');
  else if (builds === 3) say('Tap a train to ride along with it.');
  else if (builds === 5) say('Tap one station, then another, to join them in a loop.');
  else if (builds === 7) say('Upgrade tags over the tracks give faster trains.');
  else say('Tap the ground to build. Drag to look around.');
}

async function upgrade(trackId, typeId) {
  const track = game.state.tracks.find((t) => t.id === trackId);
  if (!track) return;
  const q = game.quoteUpgrade(trackId);
  if (!q.ok) return;
  const option = q.options.find((o) => o.typeId === typeId) || q.options[0];
  if (!option.affordable) {
    say(`A ${option.name} train costs ${gold(option.cost)}. Wait for fares, or tap Gold delivery.`);
    sfx('no');
    return;
  }
  const res = game.upgradeTrack(trackId, option.typeId);
  if (!(res && res.ok)) return;
  acts.push(['u', track.from, track.to, option.typeId]);
  sfx('upgrade');
  save();
  // Cutting the ribbon: the first train of each kind is free with a right answer.
  if (!ribbons.includes(option.typeId)) {
    ribbons.push(option.typeId);
    save(true);
    if (await ask('ribbon', `${option.name} train`)) {
      game.state.money += option.cost;
      say(`Snip! Your first ${option.name} train is free.`);
      sfx('coins');
      save(true);
    }
  }
}

// ------------------------------------------------------------ maths moments

async function ask(what, name) {
  asking = true;
  try {
    return await askHub(what, name);
  } finally {
    asking = false;
  }
}

function grantsLeft() {
  if (grants.day !== nzDay()) grants = { day: nzDay(), used: 0 };
  return Math.max(0, HUB.config.grantsADay - grants.used);
}

$('grant').addEventListener('click', async () => {
  if (asking || grantsLeft() <= 0) return;
  grants.used++;
  save(true);
  if (await ask('grant', null)) {
    game.state.money += HUB.config.grantGold;
    say(`A gold train arrived! +${gold(HUB.config.grantGold)}`);
    sfx('coins');
    save(true);
  }
});

$('double').addEventListener('click', async () => {
  const g = offer;
  if (!g || asking) return;
  hideOffer();
  if (await ask('bonus', g.text)) {
    game.state.money += g.reward;
    say(`Doubled! +${gold(g.reward)} more.`);
    sfx('coins');
    save(true);
  }
});
$('skip').addEventListener('click', hideOffer);

function hideOffer() {
  offer = null;
  $('offer').hidden = true;
}

game.on('goalDone', (e) => {
  if (replaying) return;
  const g = e.goal;
  const words = goalWords(g).text;
  sfx('goal');
  save(true);
  if (!HUB.on) return say(`Goal done: ${words}! +${gold(e.reward)}`);
  offer = { text: words, reward: e.reward };
  $('offer-title').textContent = `Goal done: ${words}!`;
  $('offer-gold').textContent = `+${gold(e.reward)}`;
  $('double').textContent = `Double it! +${gold(e.reward)}`;
  $('offer').hidden = false;
});

let lastCoin = 0;
game.on('thoughtDelivered', () => {
  if (replaying) return;
  const now = performance.now();
  if (now - lastCoin > 700) { lastCoin = now; sfx('coin'); }
});

if (!HUB.on) $('grant').hidden = true;

// ------------------------------------------------------------ taps

renderer.onPick(async (pick) => {
  if (game.state.phase !== 'running' || busy || replaying || asking) return;
  busy = true;
  try {
    switch (pick.kind) {
      case 'ground':
        renderer.follow(null);
        await buildAt(pick.x, pick.z);
        break;
      case 'station':
      case 'article':
        renderer.follow(null);
        await joinOrSelect(pick.title);
        break;
      case 'upgrade':
        await upgrade(pick.trackId, pick.typeId);
        break;
      case 'train':
        renderer.follow(pick.trainId);
        say('Riding along! Tap the ground to stop.');
        break;
      default:
        renderer.follow(null);
        break;
    }
  } finally {
    busy = false;
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') renderer.follow(null);
});

// ------------------------------------------------------------ start, rebuild a saved railway

async function rebuild() {
  if (!saved) return;
  replaying = true;
  game.state.money = 1e9;
  const kept = [];
  for (const a of acts) {
    if (!Array.isArray(a)) continue;
    let ok = false;
    try {
      if (a[0] === 's' && game.state.stations.has(a[1])) ok = !!(await buildStation(a[1], Number(a[3]), Number(a[4]), String(a[2])));
      else if (a[0] === 'j' && game.state.stations.has(a[1]) && game.state.stations.has(a[2])) {
        places.join(a[1], a[2]);
        game.link(a[1], a[2]);
        ok = await lay(a[1], a[2]);
      } else if (a[0] === 'u') {
        const t = game.trackBetween(a[1], a[2]);
        ok = !!(t && TRAIN_TYPES[a[3]] && game.upgradeTrack(t.id, a[3])?.ok);
      }
    } catch (err) {
      console.error(err);
    }
    if (ok) kept.push(a);
  }
  acts = kept;
  builds = kept.length;
  game._restore({ goals: saved.goals | 0, delivered: saved.delivered | 0, money: Number(saved.gold) || 0 });
  const lastStation = [...kept].reverse().find((a) => a[0] === 's');
  select(lastStation ? lastStation[2] : places.START);
  replaying = false;
}

game.on('started', (e) => {
  if (e && e.station) select(e.station.title);
});

try {
  await game.start();
  await rebuild();
  say(saved ? 'Welcome back! Tap the ground to keep building.' : 'Tap the ground to build a station there.');
} catch (err) {
  console.error(err);
  say('The map couldn’t be drawn. Reload to try again.');
}
save();
window.railbuilder = { world, game, renderer };

// ------------------------------------------------------------ every frame

let last = performance.now();
let lastSave = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!asking) game.update(dt);
  renderer.update(dt);
  const s = game.state;
  $('gold').textContent = gold(s.money);
  const g = s.goal;
  if (g) {
    const w = goalWords(g);
    $('goal-text').textContent = w.text;
    $('goal-how').textContent = w.how;
    $('goal-bar').style.width = `${Math.round((100 * g.progress) / Math.max(1, g.target))}%`;
    $('goal-reward').textContent = `+${gold(g.reward)}`;
  }
  const left = grantsLeft();
  $('grant-left').textContent = left > 0 ? `${left} left today` : 'Back tomorrow';
  $('grant').disabled = left <= 0 || asking;
  // Fares and goals change the gold: keep it now and then (the hub sends it on at most every 20 s).
  if (now - lastSave > 15000) { lastSave = now; save(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
