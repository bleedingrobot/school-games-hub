'use strict';
/**
 * Spellbound Orbit: everything that can be tuned (docs/ORBIT-PLAN.md). Based on Spellbound Orbit by goodstuff2 (MIT, LICENSE.txt);
 * Games Hub: kinder names, five planets with 20 nights (nights.js), the Long Night, no crystals needed for wizards.
 * After changing numbers here run `node scripts/orbit-playthrough.mjs`.
 */
// The world is always 480 x 270 round the planet, on every screen; bigger windows just see more sky.
const W = 480, H = 270, CX = 240, CY = 135;
const LONG_WAVES = 30;
const TEAM_MAX = 6;
/** Starlight (maths): seconds of double strength. */
const STARLIGHT = 15;

// `after`: joins once this night is finished (and a maths question is answered).
const HEROES = {
  pyro: {
    name: 'Fire Wizard', col: '#ff8a2e', after: 0,
    atk: { kind: 'fireball', dmg: 9, cd: 0.85, range: 150, speed: 190, splash: 20, tgt: 'near' },
    spell: { name: 'Meteor Storm', cd: 20, aim: true, desc: 'Flaming meteors rain down where you aim.' },
    desc: 'Fireballs that go off with a bang.'
  },
  cryo: {
    name: 'Ice Witch', col: '#7fdcff', after: 0,
    atk: { kind: 'frost', dmg: 7, cd: 0.7, range: 150, speed: 210, tgt: 'near' },
    spell: { name: 'Blizzard', cd: 22, aim: true, desc: 'A freezing storm where you aim.' },
    desc: 'Frost bolts slow the foes down.'
  },
  storm: {
    name: 'Thunder Wizard', col: '#ffe94a', after: 0,
    atk: { kind: 'bolt', dmg: 8, cd: 1.0, range: 135, chains: 3, tgt: 'rand' },
    spell: { name: 'Thunderstorm', cd: 18, aim: false, desc: 'Lightning strikes all over the sky.' },
    desc: 'Lightning jumps from foe to foe.'
  },
  lantern: {
    name: 'Lantern Keeper', col: '#6dff8a', after: 2,
    atk: { kind: 'wisp', dmg: 10, cd: 0.9, range: 150, speed: 120, tgt: 'strong' },
    spell: { name: 'Firefly Parade', cd: 24, aim: false, desc: 'A wave of light sends out hunting fireflies.' },
    desc: 'Fireflies chase the strongest foe.'
  },
  sage: {
    name: 'Star Sage', col: '#ff9bf2', after: 4,
    atk: { kind: 'arcane', dmg: 13, cd: 1.1, range: 190, speed: 270, pierce: 4, tgt: 'strong' },
    spell: { name: 'Black Hole', cd: 26, aim: true, desc: 'Pulls foes in, then goes BOOM.' },
    desc: 'Star arrows fly far and go right through.'
  },
  druid: {
    name: 'Garden Druid', col: '#9aff5a', after: 7,
    atk: { kind: 'thorn', dmg: 5, cd: 0.42, range: 125, speed: 230, tgt: 'near' },
    spell: { name: 'Green Hug', cd: 30, aim: false, desc: 'Mends the planet, shields it and tangles foes in vines.' },
    desc: 'Quick thorns. Slowly mends the planet.'
  },
  chrono: {
    name: 'Time Keeper', col: '#41e8d6', after: 10,
    atk: { kind: 'chrono', dmg: 8, cd: 0.8, range: 150, speed: 200, tgt: 'near' },
    spell: { name: 'Time Stop', cd: 42, aim: false, desc: 'Every foe freezes and takes extra damage.' },
    desc: 'Foes near the planet slow right down.'
  },
  summoner: {
    name: 'Dragon Caller', col: '#ff5a3a', after: 14,
    atk: { kind: 'flame', dmg: 4, cd: 0.45, range: 95, speed: 150, tgt: 'near' },
    spell: { name: 'Call the Dragon', cd: 40, aim: false, desc: 'A huge dragon circles the planet, breathing fire.' },
    desc: 'Big puffs of flame up close.'
  }
};
const HERO_ORDER = Object.keys(HEROES);

// minW: first Long Night wave; w: how often; cost: how much of a wave it uses up
const ENEMIES = {
  imp:    { n: 'Sparky', spr: 'imp', r: 5, hp: 14, spd: 22, dmg: 5, cost: 1, gold: 2, minW: 1, w: 10, col: '#e0453a' },
  bat:    { n: 'Flutter', spr: 'bat', r: 5, hp: 8, spd: 40, dmg: 3, cost: 1, gold: 2, minW: 2, w: 7, col: '#b06af0', wave: true },
  shade:  { n: 'Shade', spr: 'shade', r: 5, hp: 42, spd: 16, dmg: 8, cost: 3, gold: 5, minW: 3, w: 6, col: '#9aa4e8' },
  bomber: { n: 'Fizzer', spr: 'bomber', r: 4, hp: 22, spd: 56, dmg: 16, cost: 4, gold: 5, minW: 6, w: 3, col: '#ff7a2a', bomb: true },
  eye:    { n: 'Peeper', spr: 'eye', r: 6, hp: 30, spd: 26, dmg: 6, cost: 4, gold: 6, minW: 5, w: 4, col: '#c04ad6', stop: 100, shoot: 2.2 },
  slime:  { n: 'Goo', spr: 'slime', r: 5, hp: 34, spd: 17, dmg: 7, cost: 3, gold: 4, minW: 7, w: 5, col: '#4fd45a', split: true },
  slimeS: { n: 'Little Goo', spr: 'slimeS', r: 4, hp: 14, spd: 24, dmg: 4, cost: 1, gold: 1, minW: 99, w: 0, col: '#4fd45a' },
  healer: { n: 'Mender', spr: 'healer', r: 5, hp: 32, spd: 19, dmg: 5, cost: 5, gold: 8, minW: 10, w: 3, col: '#c8fff0', heal: true },
  golem:  { n: 'Rocky', spr: 'golem', r: 7, hp: 130, spd: 11, dmg: 18, cost: 9, gold: 14, minW: 9, w: 3, col: '#9a8fa8', armor: 3 },
  shell:  { n: 'Shelly', spr: 'shell', r: 6, hp: 46, spd: 18, dmg: 9, cost: 5, gold: 8, minW: 13, w: 3, col: '#5ac8e8', shell: 6 },
  blink:  { n: 'Blinker', spr: 'blink', r: 5, hp: 36, spd: 15, dmg: 8, cost: 5, gold: 8, minW: 16, w: 3, col: '#ff7ac8', hop: 3.2 }
};
const FOE_TIP = {
  bat: 'they flap about', shade: 'slow and tough', bomber: 'fast, with a big bang', eye: 'they stop and shoot',
  slime: 'they split in two', healer: 'they mend their friends', golem: 'armour made of rock', shell: 'a shell blocks the first 6 hits', blink: 'they jump closer'
};
const BOSSES = {
  grump:   { id: 'grump', name: 'KING GRUMP', spr: 'demon', hp: 480, spd: 10, r: 14, gold: 120, col: '#ff6a5a', ai: ['summon'] },
  peeper:  { id: 'peeper', name: 'BIG PEEPER', spr: 'eyeboss', hp: 1250, spd: 12, r: 14, gold: 160, stop: 115, col: '#c04ad6', ai: ['ring'] },
  rattle:  { id: 'rattle', name: 'RATTLEWING', spr: 'dragon', hp: 1900, spd: 13, r: 14, gold: 220, col: '#ffb02e', ai: ['spread'] },
  goo:     { id: 'goo', name: 'QUEEN GOO', spr: 'queen', hp: 1700, spd: 9, r: 15, gold: 240, col: '#4fd45a', ai: ['goo', 'ring'], pops: 5 },
  emperor: { id: 'emperor', name: 'VOID EMPEROR', spr: 'titan', hp: 2600, spd: 9, r: 15, gold: 400, col: '#b07aff', ai: ['summon', 'ring', 'spread', 'hop'], quick: 0.7 }
};
const LONG_BOSSES = ['grump', 'peeper', 'rattle', 'goo', 'grump', 'emperor'];

// Relics: r 0 common, 1 rare, 2 golden
const RELICS = [
  { id: 'focus', n: 'Bright Wands', i: '🔮', r: 0, max: 99, t: '+15% strength for everyone' },
  { id: 'haste', n: 'Quick Wands', i: '⚡', r: 0, max: 8, t: 'Wizards fire 10% faster' },
  { id: 'reach', n: 'Eagle Glasses', i: '🔭', r: 0, max: 5, t: 'Wizards reach 10% further' },
  { id: 'gold', n: 'Big Purse', i: '💰', r: 0, max: 8, t: '+20% gold from foes' },
  { id: 'cdr', n: 'Hourglass', i: '⏳', r: 0, max: 6, t: 'Spells are ready 10% sooner' },
  { id: 'spellpow', n: 'Spell Book', i: '📕', r: 0, max: 8, t: 'Spells are 20% stronger' },
  { id: 'hp', n: 'Planet Ward', i: '🛡️', r: 0, max: 8, t: '+25 planet health, and mends 25' },
  { id: 'bond', n: 'Best Friends', i: '🐾', r: 0, max: 8, t: 'Helpers are 25% stronger' },
  { id: 'runes', n: 'Rune Magnet', i: '🧲', r: 0, max: 4, t: 'Runes drop 60% more often' },
  { id: 'crit', n: 'Lucky Clover', i: '🍀', r: 1, max: 6, t: '8% more lucky hits (double damage)' },
  { id: 'burn', n: 'Ember Touch', i: '🔥', r: 1, max: 5, t: 'Every hit sets foes alight' },
  { id: 'chill', n: 'Frost Touch', i: '❄️', r: 1, max: 4, t: 'Every hit slows foes by 15%' },
  { id: 'double', n: 'Twin Cast', i: '✨', r: 1, max: 5, t: '12% chance to fire twice' },
  { id: 'chain', n: 'Chain Pop', i: '💥', r: 1, max: 5, t: 'Popped foes burst and hit others' },
  { id: 'vamp', n: 'Kind Heart', i: '💚', r: 1, max: 5, t: 'Every pop mends the planet a bit' },
  { id: 'siphon', n: 'Star Jar', i: '🌀', r: 1, max: 5, t: 'Big Bang fills 25% faster' },
  { id: 'rift', n: 'Sleepy Dust', i: '💤', r: 1, max: 5, t: 'All foes move 7% slower' },
  { id: 'legion', n: 'One More Friend', i: '👥', r: 1, max: 4, t: '+1 helper for one wizard' },
  { id: 'pact', n: 'Helper Snacks', i: '🍪', r: 1, max: 4, t: 'All helpers go up a level' },
  { id: 'echo', n: 'Spell Echo', i: '🔁', r: 2, max: 3, t: '20% chance a spell goes off twice' },
  { id: 'stars', n: 'Starfall', i: '🌠', r: 2, max: 4, t: 'Stars keep falling on foes' },
  { id: 'phoenix', n: 'Phoenix Feather', i: '🪶', r: 2, max: 1, t: 'Saves the planet once, at half health' },
  { id: 'ally', n: 'New Friend', i: '🧙', r: 2, max: 3, t: 'A free wizard joins you' },
  { id: 'ascend', n: 'Helper School', i: '🌟', r: 2, max: 3, t: 'One helper learns a new skill' },
  { id: 'midas', n: 'Golden Crown', i: '👑', r: 2, max: 3, t: '+50% gold and +10% strength' }
];
const RELIC = {}; RELICS.forEach(r => RELIC[r.id] = r);

// Helpers: every wizard has little friends that fight beside them.
// skill ranks: 1 = a special trick, 2 = faster, 3 = a big burst every 6 seconds
const SUMMONS = {
  pyro: { name: 'Fire Sprite', spr: 'sPyro', dmg: 6, cd: 1.0, range: 100, col: '#ff8a2e', sk: ['Shots burst', 'Faster shots', 'Fire burst'] },
  cryo: { name: 'Snow Sprite', spr: 'sCryo', dmg: 5, cd: 0.9, range: 100, col: '#7fdcff', sk: ['Shots can freeze', 'Faster shots', 'Snow burst'] },
  storm: { name: 'Spark', spr: 'sStorm', dmg: 6, cd: 1.1, range: 95, col: '#ffe94a', sk: ['2 more jumps', 'Faster shots', 'Storm burst'] },
  lantern: { name: 'Glow-worm', spr: 'sLantern', dmg: 8, cd: 1.0, range: 150, col: '#6dff8a', sk: ['Bumps burst', 'Faster bumps', 'Glow burst'] },
  sage: { name: 'Star Orb', spr: 'sSage', dmg: 7, cd: 1.2, range: 120, col: '#ff9bf2', sk: ['Goes through 3 more', 'Faster shots', 'Star burst'] },
  druid: { name: 'Sprout', spr: 'sDruid', dmg: 3.5, cd: 0.8, range: 90, col: '#9aff5a', sk: ['3 thorns, mends more', 'Faster shots', 'Flower burst'] },
  chrono: { name: 'Clockwork', spr: 'sChrono', dmg: 6, cd: 1.6, range: 55, col: '#41e8d6', sk: ['Stronger ticks', 'Faster ticks', 'Time burst'] },
  summoner: { name: 'Baby Dragon', spr: 'sSummoner', dmg: 3.5, cd: 0.7, range: 80, col: '#ff5a3a', sk: ['5 flames a puff', 'Faster puffs', 'Dragon burst'] }
};
const PICKUPS = {
  power: { n: 'POWER RUNE', c: '#ff6a5a', w: 40 },
  legion: { n: 'FRIEND RUNE', c: '#5ae8ff', w: 26 },
  skill: { n: 'SKILL RUNE', c: '#ffd23f', w: 20 },
  frenzy: { n: 'SPEEDY RUNE', c: '#ff9bf2', w: 14 }
};

// The Spellbook: kept for good, bought with crystals.
const PERKS = [
  { id: 'hp', n: 'Stone Walls', i: '🪨', t: '+12 planet health a level', max: 8, cost: l => 25 + l * 20 },
  { id: 'gold', n: 'Treasure Nose', i: '🪙', t: '+25 gold to start with, a level', max: 6, cost: l => 30 + l * 25 },
  { id: 'dmg', n: 'Old Books', i: '📚', t: '+4% strength a level', max: 8, cost: l => 40 + l * 30 },
  { id: 'cd', n: 'Magic Spring', i: '⛲', t: 'Spells ready 3% sooner a level', max: 6, cost: l => 40 + l * 30 },
  { id: 'ult', n: 'Big Bang Seed', i: '🌱', t: 'Big Bang starts a bit fuller, a level', max: 5, cost: l => 35 + l * 25 }
];

// ---------- the pupil's save (kept by the hub: localStorage key `orbit.save`) ----------
const SAVE_KEY = 'orbit.save';
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number.isFinite(+v) ? +v : lo));
function loadSave() {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { }
  s = s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  return {
    v: 1,
    crystals: num(s.crystals, 0, 1e6),
    heroes: HERO_ORDER.filter(id => !HEROES[id].after || (Array.isArray(s.heroes) && s.heroes.includes(id))),
    perks: Object.fromEntries(PERKS.map(p => [p.id, Math.round(num(obj(s.perks)[p.id], 0, p.max))])),
    /** Stars on each night, as a sum of 1 (finished), 2 (planet over half full), 4 (the night's own goal). */
    nights: obj(s.nights),
    /** Nights finished on Hard. */
    moons: obj(s.moons),
    /** Best fighting time on each night, ms. */
    times: obj(s.times),
    /** Goes in a row that didn't work out, for the easing. */
    losses: obj(s.losses),
    /** Leaderboard bests: furthest Long Night wave, most foes popped in one go, stars in all, foes popped ever. */
    long: num(s.long, 0, 999), most: num(s.most, 0, 1e6), stars: num(s.stars, 0, 60), popped: num(s.popped, 0, 1e8),
    /** The Long Night, kept between waves. */
    run: s.run && typeof s.run === 'object' ? s.run : null,
    last: HEROES[s.last] ? s.last : 'pyro',
    seen: obj(s.seen), auto: s.auto === true
  };
}
let SAVE = loadSave();
function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(SAVE)); } catch (e) { }
  if (typeof HUB !== 'undefined') HUB.send({ type: 'dirty' });
}
