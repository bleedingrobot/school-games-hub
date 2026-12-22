// From Slime Tamer: The Wobble Gates by ywchen0711 (MIT), changed for the hub.
// Pure game rules (no DOM, no three): every slime's family, rank, stats, skills and resistances are derived from its
// recipe; damage, scouting, experience and the fusion table live here too, so node tests can check all 200 slimes.
import CUTE from '../slimes/cute.js';
import SPOOKY from '../slimes/spooky.js';

// ---- small deterministic helpers ----
export const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const h01 = (s) => (hashStr(s) % 100003) / 100003;
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const listOf = (a) => (a == null ? [] : Array.isArray(a) && typeof a[0] === 'string' && a.length === 2 && typeof a[1] === 'object' && !Array.isArray(a[1]) ? [a] : [].concat(a)).map((x) => (Array.isArray(x) ? x[0] : x));
function hsl(hex) {
  const n = parseInt((hex || '#88ccff').slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0; const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return { h, s, l };
}

// ---- families, ranks, elements ----
export const FAMILIES = ['sweet', 'aqua', 'leaf', 'beast', 'sky', 'ember', 'spirit', 'toxic', 'eldritch'];
export const FAMILY_INFO = {
  sweet: { en: 'Sweet', icon: '🍮', color: '#ff9ec7' },
  aqua: { en: 'Aqua', icon: '💧', color: '#5ab8ff' },
  leaf: { en: 'Leaf', icon: '🌿', color: '#6fcf5a' },
  beast: { en: 'Beast', icon: '🐾', color: '#e0a060' },
  sky: { en: 'Sky', icon: '☁️', color: '#9ad8ff' },
  ember: { en: 'Ember', icon: '🔥', color: '#ff7a3a' },
  spirit: { en: 'Ghost', icon: '👻', color: '#b08aff' },
  toxic: { en: 'Swamp', icon: '🐸', color: '#9ac83a' },
  eldritch: { en: 'Oddball', icon: '👁️', color: '#d05a8a' },
};
export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const RANK_COUNT = [16, 16, 17, 17, 15, 12, 7];   // per camp of 100, F..S
const RANK_MULT = [0.72, 0.8, 0.9, 1.0, 1.12, 1.25, 1.42];
const RANK_CAP = [25, 30, 35, 40, 50, 60, 70];
const RANK_XP = [0.8, 0.9, 1.0, 1.1, 1.25, 1.4, 1.6];
export const ELEMENTS = ['fire', 'frost', 'wind', 'bolt', 'earth', 'light', 'dark', 'poison'];
export const ELEMENT_INFO = {
  none: { en: 'None' }, fire: { en: 'Fire' }, frost: { en: 'Frost' }, wind: { en: 'Wind' },
  bolt: { en: 'Bolt' }, earth: { en: 'Earth' }, light: { en: 'Light' }, dark: { en: 'Shadow' }, poison: { en: 'Stink' },
};
// resistances per family, in ELEMENTS order (0.5 resists, 1.5 weak)
const FAM_RES = {
  sweet: [1.5, 1, 1, 1, 1, 0.5, 1.25, 0.75],
  aqua: [0.5, 0.5, 1, 1.5, 1, 1, 1, 1],
  leaf: [1.5, 1.25, 1, 0.5, 0.5, 1, 1, 0.75],
  beast: [1, 1, 1.25, 1, 0.75, 1, 1, 1],
  sky: [1, 1.25, 0.5, 0.75, 1.5, 0.75, 1, 1],
  ember: [0.5, 1.5, 1, 1, 1.25, 1, 1, 0.75],
  spirit: [1, 0.75, 1, 1, 1, 1.5, 0.5, 0.5],
  toxic: [1.25, 1, 1, 1, 0.75, 1.25, 0.75, 0.5],
  eldritch: [1, 1, 1, 1.25, 1, 1.5, 0.5, 0.75],
};
// base stats at level 1 for a C rank: HP MP ATK DEF AGI WIS
const FAM_BASE = {
  sweet: [30, 14, 9, 8, 9, 12], aqua: [32, 14, 9, 10, 8, 11], leaf: [34, 10, 10, 10, 7, 9],
  beast: [34, 6, 13, 9, 10, 6], sky: [26, 14, 9, 7, 13, 11], ember: [28, 12, 12, 7, 10, 11],
  spirit: [26, 16, 8, 7, 11, 13], toxic: [36, 10, 11, 10, 6, 9], eldritch: [32, 14, 11, 9, 8, 12],
};
export const STATS = ['hp', 'mp', 'atk', 'def', 'agi', 'wis'];

// ---- skills (all original) ----
// kind: phys (ATK), mag (WIS), heal, revive, cure, buff, debuff, sleep, drain, sap, pop; tgt: one all self ally allies rand3
export const SKILLS = {
  boing: { en: 'Boing Ram', kind: 'phys', el: 'none', pow: 1.45, mp: 2, tgt: 'one', tier: 1 },
  gnaw: { en: 'Nibble', kind: 'phys', el: 'none', pow: 1.3, mp: 3, tgt: 'one', tier: 1, def: -1 },
  thorn: { en: 'Thornlash', kind: 'phys', el: 'earth', pow: 1.35, mp: 3, tgt: 'one', tier: 1, poison: 0.3 },
  flop: { en: 'Belly Flop', kind: 'phys', el: 'none', pow: 1.95, mp: 5, tgt: 'one', tier: 2 },
  ricochet: { en: 'Ricochet', kind: 'phys', el: 'none', pow: 0.75, mp: 6, tgt: 'rand3', tier: 2 },
  spin: { en: 'Spin Crash', kind: 'phys', el: 'wind', pow: 0.85, mp: 7, tgt: 'all', tier: 2 },
  charge: { en: 'Full Charge', kind: 'phys', el: 'none', pow: 2.7, mp: 9, tgt: 'one', tier: 3, recoil: 0.1 },
  quake: { en: 'Stomp Quake', kind: 'phys', el: 'earth', pow: 1.1, mp: 10, tgt: 'all', tier: 3 },
  meteor: { en: 'Jellyfall', kind: 'phys', el: 'none', pow: 1.7, mp: 18, tgt: 'all', tier: 4 },
  spark: { en: 'Flicker Flame', kind: 'mag', el: 'fire', pow: 1.25, mp: 3, tgt: 'one', tier: 1 },
  flamewave: { en: 'Flame Wave', kind: 'mag', el: 'fire', pow: 0.9, mp: 8, tgt: 'all', tier: 2 },
  magma: { en: 'Magma Rain', kind: 'mag', el: 'fire', pow: 1.8, mp: 20, tgt: 'all', tier: 4 },
  icebead: { en: 'Ice Bead', kind: 'mag', el: 'frost', pow: 1.25, mp: 3, tgt: 'one', tier: 1 },
  frostmist: { en: 'Frost Mist', kind: 'mag', el: 'frost', pow: 0.9, mp: 8, tgt: 'all', tier: 2 },
  glacier: { en: 'Glacier Fall', kind: 'mag', el: 'frost', pow: 2.3, mp: 12, tgt: 'one', tier: 3 },
  gust: { en: 'Gust Bubble', kind: 'mag', el: 'wind', pow: 1.15, mp: 2, tgt: 'one', tier: 1 },
  whirl: { en: 'Whirlgale', kind: 'mag', el: 'wind', pow: 1.05, mp: 9, tgt: 'all', tier: 3 },
  zap: { en: 'Static Snap', kind: 'mag', el: 'bolt', pow: 1.3, mp: 3, tgt: 'one', tier: 1 },
  bell: { en: 'Thunderbell', kind: 'mag', el: 'bolt', pow: 1.1, mp: 10, tgt: 'all', tier: 3 },
  glimmer: { en: 'Glimmer', kind: 'mag', el: 'light', pow: 1.25, mp: 3, tgt: 'one', tier: 1 },
  dawn: { en: 'Dawnburst', kind: 'mag', el: 'light', pow: 1.15, mp: 12, tgt: 'all', tier: 3 },
  prism: { en: 'Prism Ray', kind: 'mag', el: 'light', pow: 3.2, mp: 16, tgt: 'one', tier: 4 },
  shade: { en: 'Shadow Boop', kind: 'mag', el: 'dark', pow: 1.25, mp: 3, tgt: 'one', tier: 1 },
  eclipse: { en: 'Eclipse', kind: 'mag', el: 'dark', pow: 1.15, mp: 12, tgt: 'all', tier: 3 },
  void: { en: 'Giant Gulp', kind: 'mag', el: 'dark', pow: 3.2, mp: 16, tgt: 'one', tier: 4 },
  toxbubble: { en: 'Stinky Bubble', kind: 'mag', el: 'poison', pow: 0.9, mp: 3, tgt: 'one', tier: 1, poison: 0.65 },
  miasma: { en: 'Stink Cloud', kind: 'mag', el: 'poison', pow: 0.7, mp: 9, tgt: 'all', tier: 2, poison: 0.45 },
  pebble: { en: 'Pebble Pelt', kind: 'mag', el: 'earth', pow: 1.25, mp: 3, tgt: 'one', tier: 1 },
  mend: { en: 'Re-jell', kind: 'heal', pow: 1.0, mp: 4, tgt: 'ally', tier: 1 },
  dew: { en: 'Sweet Dew', kind: 'heal', pow: 0.6, mp: 10, tgt: 'allies', tier: 2 },
  fullmend: { en: 'Full Jelly', kind: 'heal', pow: 99, mp: 14, tgt: 'ally', tier: 3 },
  reform: { en: 'Re-form', kind: 'revive', pow: 0.5, mp: 16, tgt: 'ally', tier: 3 },
  cleanse: { en: 'Clean Bubble', kind: 'cure', mp: 3, tgt: 'allies', tier: 1 },
  firm: { en: 'Firm Up', kind: 'buff', stat: 'def', amt: 2, mp: 2, tgt: 'self', tier: 1 },
  slick: { en: 'Slippery', kind: 'buff', stat: 'agi', amt: 1, mp: 4, tgt: 'allies', tier: 1 },
  puff: { en: 'Puff Up', kind: 'buff', stat: 'atk', amt: 2, mp: 4, tgt: 'ally', tier: 2 },
  wall: { en: 'Jelly Wall', kind: 'buff', stat: 'def', amt: 1, mp: 6, tgt: 'allies', tier: 2 },
  howl: { en: 'Rally Howl', kind: 'buff', stat: 'atk', amt: 1, mp: 5, tgt: 'allies', tier: 2 },
  goo: { en: 'Sticky Goo', kind: 'debuff', stat: 'agi', amt: -1, mp: 3, tgt: 'all', tier: 1 },
  soften: { en: 'Soften', kind: 'debuff', stat: 'def', amt: -2, mp: 4, tgt: 'one', tier: 2 },
  lullaby: { en: 'Wobble Lullaby', kind: 'sleep', chance: 0.4, mp: 6, tgt: 'all', tier: 2 },
  stare: { en: 'Frozen Stare', kind: 'sleep', chance: 0.7, mp: 5, tgt: 'one', tier: 2 },
  leech: { en: 'Slurp', kind: 'drain', el: 'dark', pow: 1.2, mp: 4, tgt: 'one', tier: 2 },
  sap: { en: 'Magic Sip', kind: 'sap', mp: 0, tgt: 'one', tier: 1 },
  bigpop: { en: 'Big Pop', kind: 'pop', el: 'none', pow: 3.0, mp: 0, tgt: 'all', tier: 3 },
};
export const SKILL_IDS = Object.keys(SKILLS);
const FAM_SKILLS = {
  sweet: ['mend', 'glimmer', 'puff', 'slick', 'dew', 'boing', 'cleanse', 'lullaby', 'dawn', 'fullmend', 'reform', 'prism'],
  aqua: ['icebead', 'mend', 'gust', 'firm', 'cleanse', 'frostmist', 'wall', 'spin', 'dew', 'glacier', 'reform', 'prism'],
  leaf: ['thorn', 'pebble', 'mend', 'goo', 'toxbubble', 'gnaw', 'dew', 'lullaby', 'quake', 'fullmend', 'meteor'],
  beast: ['boing', 'gnaw', 'firm', 'flop', 'ricochet', 'puff', 'howl', 'spin', 'charge', 'quake', 'meteor'],
  sky: ['gust', 'zap', 'glimmer', 'slick', 'ricochet', 'spin', 'whirl', 'bell', 'dawn', 'prism', 'meteor'],
  ember: ['spark', 'zap', 'boing', 'flamewave', 'puff', 'howl', 'bigpop', 'charge', 'bell', 'magma'],
  spirit: ['shade', 'icebead', 'sap', 'stare', 'frostmist', 'lullaby', 'leech', 'soften', 'eclipse', 'glacier', 'void'],
  toxic: ['toxbubble', 'gnaw', 'pebble', 'goo', 'miasma', 'leech', 'soften', 'flop', 'quake', 'bigpop', 'void'],
  eldritch: ['shade', 'gnaw', 'sap', 'stare', 'soften', 'ricochet', 'leech', 'wall', 'eclipse', 'bell', 'charge', 'void'],
};
export const LEARN_LV = [1, 1, 7, 16];
export const MAX_SKILLS = 6;

// ---- items ----
export const ITEMS = {
  herb: { en: 'Jelly Herb', price: 8, kind: 'heal', amt: 45, about: 'Gives one slime 45 health.' },
  bigherb: { en: 'Big Jelly Herb', price: 45, kind: 'heal', amt: 160, about: 'Gives one slime 160 health.' },
  dewdrop: { en: 'Crystal Dew', price: 30, kind: 'mp', amt: 30, about: 'Gives one slime 30 magic.' },
  candy: { en: 'Re-jell Candy', price: 80, kind: 'revive', amt: 0.5, about: 'Gets a worn-out slime back up with half its health.' },
  cookie: { en: 'Friend Cookie', price: 25, kind: 'lure', amt: 0.15, about: 'Your slimes share it when you make a friend, so it says yes more often.' },
};

// ---- the 200 slimes ----
function famScores(r) {
  const S = Object.fromEntries(FAMILIES.map((f) => [f, 0]));
  const spooky = r.id.startsWith('spooky');
  const add = listOf(r.add), fx = listOf(r.fx), inside = listOf(r.inside);
  const has = (arr, ...k) => k.filter((x) => arr.includes(x)).length;
  const { h, s, l } = hsl(r.c);
  // colour
  if (s > 0.25 && l > 0.15) {
    if (h >= 175 && h < 250) S.aqua += 1.5;
    else if (h >= 75 && h < 170) S[spooky ? 'toxic' : 'leaf'] += 1.4;
    else if (h < 40 || h >= 345) S[spooky ? 'ember' : (l > 0.7 ? 'sweet' : 'ember')] += 1.2;
    else if (h >= 40 && h < 75) S[spooky ? 'toxic' : 'sweet'] += 0.9;
    else if (h >= 250 && h < 300) S[spooky ? 'spirit' : 'sky'] += 0.9;
    else S[spooky ? 'eldritch' : 'sweet'] += 1.0;
  } else if (l < 0.3) S[spooky ? 'spirit' : 'eldritch'] += 0.8;
  else S[spooky ? 'spirit' : 'sky'] += 0.6;
  // body
  if (['pudding', 'scoop'].includes(r.shape)) S.sweet += 2.5;
  if (['ghost', 'bell'].includes(r.shape)) S.spirit += spooky ? 2.5 : 1.2;
  if (r.shape === 'star') S.sky += 2.5;
  if (['cube', 'stack', 'stack3'].includes(r.shape)) S.beast += 0.6;
  if (['slug', 'melt', 'lumpy'].includes(r.shape)) S.toxic += spooky ? 1.3 : 0.5;
  if (['cone', 'plate', 'cup'].includes(r.stand)) S.sweet += 2;
  if (r.stand === 'lily') S.aqua += 2; if (r.stand === 'cloud') S.sky += 2; if (r.stand === 'pot') S.leaf += 1.5;
  if (r.glass) { S.aqua += spooky ? 0.6 : 2; if (spooky) S.spirit += 1; }
  if (['rot', 'veins'].includes(r.pat)) S.toxic += 2;
  if (['cap', 'dip', 'melon', 'top'].includes(r.pat)) S.sweet += 1;
  if (['tiger', 'cow', 'spots'].includes(r.pat)) S.beast += 1;
  if (['stripes'].includes(r.pat)) S.leaf += 0.6;
  // features
  S.sweet += 1.6 * has(add, 'sprinkles', 'cherry', 'strawberry', 'seeds', 'candle', 'gum', 'party', 'chef', 'heartspots', 'bow', 'beret') + 2 * has(inside, 'candy', 'coin', 'heart');
  S.aqua += 1.8 * has(add, 'umbrella', 'goggles', 'shell', 'snowcap', 'scarf') + 2 * has(inside, 'bubbles', 'fish', 'duck') + 1.6 * has(fx, 'bubbles', 'rain', 'snow');
  S.leaf += 1.8 * has(add, 'sprout', 'flower', 'flowercrown', 'stem', 'leaf', 'mushroom', 'leafhat', 'strawhat', 'toadstools') + 1.6 * has(fx, 'petals', 'leaves', 'fireflies') + (spooky ? 0 : 1.5 * has(add, 'moss'));
  S.beast += 1.7 * has(add, 'bunnyears', 'catears', 'dogears', 'bearears', 'tail', 'nose', 'snout', 'whiskers', 'feet', 'arms', 'legs', 'horns', 'spikes', 'mustache') + 1.2 * has([r.mouth], 'fang', 'buck', 'cat');
  S.sky += 1.8 * has(add, 'wings', 'halo', 'propeller', 'balloon', 'cloud', 'antenna', 'headphones', 'starspots', 'crown', 'nightcap') + 1.6 * has(fx, 'stars', 'sparkles', 'notes', 'hearts', 'confetti', 'zzz') + 2 * has(inside, 'star', 'planet', 'gem') + 1.0 * has([r.eyes], 'star', 'sparkle');
  S.ember += 2.2 * has(fx, 'flames', 'embers', 'zap') + 1.2 * has(fx, 'smoke') + 2 * has(inside, 'core') + 1.6 * has(add, 'glowcracks', 'candles', 'crystals', 'lantern') + (spooky ? 0.6 * has([r.eyes], 'glow') : 0);
  S.spirit += (spooky ? 2 : 1) * has(fx, 'wisps', 'gloom', 'mist', 'bats') + 1.6 * has(add, 'chains', 'aura', 'grave', 'tears', 'witch') + 1.5 * has([r.eyes], 'void', 'socket') + 1.0 * has([r.mouth], 'scream') + (spooky && r.move === 'float' ? 1.4 : 0);
  S.toxic += 1.7 * has(add, 'drips', 'puddle', 'worms', 'warts', 'tongue', 'flies') + (spooky ? 1.6 * has(add, 'moss') : 0) + 2 * has(fx, 'flies') + 1.2 * has([r.mouth], 'drool', 'maw') + (['ooze', 'slither', 'crawl'].includes(r.move) ? 0.8 : 0);
  S.eldritch += 1.7 * has(add, 'tentacles', 'mouths', 'eyeballs', 'stitches', 'bones', 'nails', 'pins', 'hands', 'knife', 'bandage', 'mask', 'eyepatch', 'arrow', 'trap', 'bandaid', 'eggtop') + 2 * has(inside, 'eyeballs', 'skull', 'bones', 'teeth', 'ribs')
    + (['many', 'stalks', 'tri', 'four', 'uneven', 'cyclops'].includes(r.eyeLay) ? 2 : 0) + 1.2 * has([r.mouth], 'sewn', 'stitch', 'jaw', 'grimace', 'snaggle', 'zigzag') + 1.4 * has([r.eyes], 'button', 'cross', 'swirl', 'googly');
  return S;
}
function rankScore(r) {
  const add = listOf(r.add), fx = listOf(r.fx), inside = listOf(r.inside);
  let s = add.length * 1.0 + fx.length * 1.1 + inside.length * 1.4 + (r.glass ? 0.9 : 0) + (r.eyeLay ? 0.8 : 0) + (r.pat ? 0.6 : 0) + (r.stand ? 0.5 : 0) + (r.c3 ? 0.3 : 0);
  s += ((r.size || 1) - 1) * 5;
  s += 1.4 * add.filter((a) => ['crown', 'aura', 'halo', 'wings', 'glowcracks', 'crystals', 'chains', 'horns'].includes(a)).length;
  s += 0.8 * fx.filter((a) => ['flames', 'gloom', 'zap', 'stars', 'wisps', 'embers'].includes(a)).length;
  if (['stack3', 'cluster', 'ring', 'star'].includes(r.shape)) s += 0.8;
  return s + h01(r.id + ':rank') * 0.9;
}
function deriveRanks(list) {
  const order = list.map((r, i) => [rankScore(r), i]).sort((a, b) => a[0] - b[0]);
  const out = new Array(list.length); let k = 0;
  RANK_COUNT.forEach((n, ri) => { for (let j = 0; j < n && k < order.length; j++, k++) out[order[k][1]] = ri; });
  while (k < order.length) out[order[k++][1]] = 6;
  return { rank: out, score: order.reduce((o, [s, i]) => { o[i] = s; return o; }, []) };
}
export const SLIMES = [];
export const BY_ID = new Map();
{
  for (const [camp, list] of [['cute', CUTE], ['spooky', SPOOKY]]) {
    const { rank, score } = deriveRanks(list);
    list.forEach((r, i) => {
      const sc = famScores(r);
      let fam = FAMILIES[0], best = -1;
      for (const f of FAMILIES) { const v = sc[f] + h01(r.id + f) * 0.05; if (v > best) { best = v; fam = f; } }
      SLIMES.push({ id: r.id, no: 0, camp, en: r.en, about: r.about || '', recipe: r, family: fam, rank: rank[i], score: score[i] });
    });
  }
  // dex numbers: cute then spooky, each sorted by rank so the book reads from humble to legendary
  SLIMES.sort((a, b) => (a.camp === b.camp ? a.rank - b.rank || a.score - b.score : a.camp === 'cute' ? -1 : 1));
  SLIMES.forEach((s, i) => { s.no = i + 1; BY_ID.set(s.id, s); });
}
// derived per-species data: base stats, resistances, innate skills
for (const s of SLIMES) {
  const r = s.recipe, base = FAM_BASE[s.family], m = RANK_MULT[s.rank];
  const mod = [1, 1, 1, 1, 1, 1];
  if (['cube', 'stack', 'stack3', 'lumpy'].includes(r.shape)) mod[3] *= 1.15;
  if (['ball', 'bean', 'star', 'ghost'].includes(r.shape)) mod[4] *= 1.12;
  if (['puddle', 'melt', 'slug'].includes(r.shape)) { mod[0] *= 1.1; mod[4] *= 0.9; }
  if (r.size) mod[0] *= r.size;
  if (r.glass) { mod[5] *= 1.1; mod[3] *= 0.92; }
  if (['many', 'four', 'tri', 'stalks'].includes(r.eyeLay)) mod[5] *= 1.15;
  if (listOf(r.add).some((a) => ['horns', 'spikes', 'knife', 'nails'].includes(a))) mod[2] *= 1.1;
  s.base = base.map((v, i) => +(v * m * mod[i] * (0.92 + h01(s.id + 'st' + i) * 0.16)).toFixed(2));
  s.cap = RANK_CAP[s.rank];
  const res = Object.fromEntries(ELEMENTS.map((e, i) => [e, FAM_RES[s.family][i]]));
  // one personal quirk from the recipe: glass bodies shrug off frost, flames off fire, ghosts off poison...
  const q = r.glass ? 'frost' : listOf(r.fx).some((f) => ['flames', 'embers'].includes(f)) ? 'fire' : s.family === 'spirit' ? 'dark' : ELEMENTS[hashStr(s.id + 'q') % 8];
  res[q] = Math.max(0.25, res[q] - 0.25);
  s.res = res;
  // innate skills: 2 (F E), 3 (D C), 4 (B A S); tier limit by rank
  const n = s.rank <= 1 ? 2 : s.rank <= 3 ? 3 : 4, maxTier = [1, 1, 2, 2, 3, 3, 4][s.rank];
  const pool = FAM_SKILLS[s.family].filter((k) => SKILLS[k].tier <= maxTier);
  const R = rng(hashStr(s.id + ':skills'));
  const picks = [pool[0]];
  const shuffled = pool.slice(1).sort((a, b) => (SKILLS[a].tier - SKILLS[b].tier) || (R() - 0.5));
  // stronger ranks keep their best skill, then fill from the shuffled rest
  if (s.rank >= 4) { const top = pool.filter((k) => SKILLS[k].tier === maxTier); picks.push(top[Math.floor(R() * top.length)]); }
  for (const k of shuffled) { if (picks.length >= n) break; if (!picks.includes(k)) picks.push(k); }
  // order: cheapest first so the learning levels make sense
  s.skills = picks.slice(0, n).sort((a, b) => SKILLS[a].tier - SKILLS[b].tier || SKILLS[a].mp - SKILLS[b].mp);
}
export const fam = (s) => FAMILY_INFO[s.family];

// ---- fusion ----
const FT = {};
{
  const rows = {
    sweet: 'sweet aqua sweet beast sky sweet spirit toxic spirit',
    aqua: 'aqua aqua leaf aqua sky sky spirit toxic eldritch',
    leaf: 'sweet leaf leaf beast leaf ember toxic leaf toxic',
    beast: 'beast aqua beast beast sky beast eldritch beast eldritch',
    sky: 'sky sky leaf sky sky ember spirit aqua sky',
    ember: 'sweet sky ember beast ember ember ember ember eldritch',
    spirit: 'spirit spirit toxic eldritch spirit ember spirit spirit eldritch',
    toxic: 'toxic toxic leaf beast aqua ember spirit toxic toxic',
    eldritch: 'spirit eldritch toxic eldritch sky eldritch eldritch toxic eldritch',
  };
  for (const a of FAMILIES) { FT[a] = {}; rows[a].split(' ').forEach((c, i) => { FT[a][FAMILIES[i]] = c; }); }
}
export const fusionFamily = (fa, fb) => FT[fa][fb];
// fusion-only: every S rank, plus the three strongest A ranks of each camp
export const FUSION_ONLY = new Set();
for (const camp of ['cute', 'spooky']) {
  const list = SLIMES.filter((s) => s.camp === camp);
  for (const s of list) if (s.rank === 6) FUSION_ONLY.add(s.id);
  list.filter((s) => s.rank === 5).sort((a, b) => b.score - a.score).slice(0, 3).forEach((s) => FUSION_ONLY.add(s.id));
}
const NORMAL = SLIMES.filter((s) => !FUSION_ONLY.has(s.id));
// special pairs: each fusion-only slime has one recipe of two named parents (order free)
export const SPECIAL = [];
{
  const used = new Set();
  const fo = SLIMES.filter((s) => FUSION_ONLY.has(s.id)).sort((a, b) => a.rank - b.rank || a.score - b.score);
  const foA = fo.filter((s) => s.rank === 5);
  fo.forEach((x, i) => {
    const R = rng(hashStr(x.id + ':pair'));
    const pick = (arr) => arr[Math.floor(R() * arr.length)];
    let a, b, tries = 0;
    do {
      // the strongest S ranks need a fusion-only A rank as one parent (a chain); the rest need two strong normal slimes
      if (x.rank === 6 && i >= fo.length - 6) a = pick(foA.filter((y) => y.id !== x.id));
      else a = pick(NORMAL.filter((y) => y.family === x.family && y.rank >= Math.max(3, x.rank - 2)));
      if (!a) a = pick(NORMAL.filter((y) => y.rank >= 3 && y.camp === x.camp));
      const others = NORMAL.filter((y) => y.family !== x.family && y.rank >= (x.rank === 6 ? 4 : 3) && y.id !== a.id);
      b = pick(others);
      tries++;
    } while (used.has([a.id, b.id].sort().join('+')) && tries < 50);
    used.add([a.id, b.id].sort().join('+'));
    SPECIAL.push({ a: a.id, b: b.id, child: x.id });
  });
}
const SPECIAL_MAP = new Map(SPECIAL.map((p) => [[p.a, p.b].sort().join('+'), p.child]));
// the child species of two parent species, and how its rank came about
export function fusionChild(sa, sb, plusSum = 0) {
  const A = BY_ID.get(sa), B = BY_ID.get(sb);
  const sp = SPECIAL_MAP.get([sa, sb].sort().join('+'));
  if (sp) return { id: sp, special: true };
  const family = fusionFamily(A.family, B.family);
  let rank = Math.floor((A.rank + B.rank + 1) / 2) + (plusSum >= 8 ? 1 : 0);
  rank = clamp(rank, 0, 5);
  const fams = NORMAL.filter((s) => s.family === family);
  for (let d = 0; d < 7; d++) {
    for (const rr of [rank - d, rank + d]) {
      const c = fams.filter((s) => s.rank === rr && s.id !== sa && s.id !== sb);
      if (c.length) return { id: c[hashStr([sa, sb].sort().join('+') + plusSum) % c.length].id, special: false };
    }
  }
  return { id: A.id, special: false };
}
export const fusionPlus = (a, b) => Math.min(99, Math.floor((a.plus + b.plus) / 2) + 1 + Math.floor((a.lv + b.lv) / 25));
export const FUSE_LV = 10;

// ---- levels, stats ----
export const levelCap = (mon) => Math.min(99, BY_ID.get(mon.sid).cap + (mon.plus || 0) * 2);
export function statsOf(mon) {
  const s = BY_ID.get(mon.sid), lv = mon.lv, p = 1 + (mon.plus || 0) * 0.03;
  const g = [0.085, 0.07, 0.075, 0.072, 0.07, 0.075];
  const o = {};
  STATS.forEach((k, i) => { o[k] = Math.max(1, Math.floor(s.base[i] * (1 + (lv - 1) * g[i]) * p + (i === 0 ? 6 : i === 1 ? 2 : 0))); });
  return o;
}
export const xpToNext = (lv) => Math.floor(6 + lv * lv * 2.2 + lv * 6);
export function xpFor(foe) {
  const s = BY_ID.get(foe.sid);
  return Math.floor((6 + foe.lv * foe.lv * 0.9 + foe.lv * 4) * RANK_XP[s.rank] * 0.7 * (foe.boss ? 4 : 1));
}
export const goldFor = (foe) => Math.floor((foe.lv * 3 + 5) * (foe.boss ? 6 : 1));
// all skills a monster knows at its level (innate by level, plus inherited ones)
export function skillsOf(mon) {
  const s = BY_ID.get(mon.sid);
  const out = s.skills.filter((k, i) => mon.lv >= LEARN_LV[i]);
  for (const k of mon.extra || []) if (!out.includes(k) && out.length < MAX_SKILLS) out.push(k);
  return out;
}
// add XP; returns list of {lv, learned:[ids]} level-up events
export function gainXp(mon, xp) {
  const ups = [], cap = levelCap(mon);
  if (mon.lv >= cap) return ups;
  mon.xp = (mon.xp || 0) + xp;
  while (mon.lv < cap && mon.xp >= xpToNext(mon.lv)) {
    mon.xp -= xpToNext(mon.lv);
    const before = skillsOf(mon), old = statsOf(mon);
    mon.lv++;
    const st = statsOf(mon);
    mon.hp = Math.min(st.hp, (mon.hp ?? old.hp) + (st.hp - old.hp));
    mon.mp = Math.min(st.mp, (mon.mp ?? old.mp) + (st.mp - old.mp));
    ups.push({ lv: mon.lv, learned: skillsOf(mon).filter((k) => !before.includes(k)) });
  }
  if (mon.lv >= cap) mon.xp = 0;
  return ups;
}
export function newMon(sid, lv = 1, uid = 0, plus = 0) {
  const m = { uid, sid, lv, xp: 0, plus, extra: [], tactic: 'wise' };
  const st = statsOf(m); m.hp = st.hp; m.mp = st.mp;
  return m;
}
// a fused child: parents' state objects; inherit = up to 2 skill ids from the parents
export function fuse(a, b, inherit = null, uid = 0, bonus = 0) {
  if (a.lv < FUSE_LV || b.lv < FUSE_LV) throw new Error('parents must be level ' + FUSE_LV);
  const plus = Math.min(99, fusionPlus(a, b) + bonus);
  const { id, special } = fusionChild(a.sid, b.sid, a.plus + b.plus);
  const child = newMon(id, 1, uid, plus);
  const own = BY_ID.get(id).skills;
  const offered = inheritable(a, b, id);
  const pick = (inherit || offered.slice(0, 2)).filter((k) => offered.includes(k)).slice(0, 2);
  child.extra = pick.filter((k) => !own.includes(k));
  const st = statsOf(child); child.hp = st.hp; child.mp = st.mp;
  return { child, special };
}
export function inheritable(a, b, childId) {
  const own = BY_ID.get(childId).skills;
  const all = [...skillsOf(a), ...skillsOf(b)];
  return [...new Set(all)].filter((k) => !own.includes(k)).sort((x, y) => SKILLS[y].tier - SKILLS[x].tier || SKILLS[y].mp - SKILLS[x].mp);
}

// ---- scouting ----
export const SCOUT_RANK = [1.0, 0.9, 0.78, 0.64, 0.5, 0.38, 0.25];
export function scoutChance(partyUnits, target, lure = 0) {
  if (target.boss) return 0;
  const s = BY_ID.get(target.sid);
  let pow = 0;
  for (const u of partyUnits) if (u.hp > 0) pow += u.atk * buffMul(u.buffs.atk) + u.wis * 0.5;
  const need = target.lv * 4.2 + target.def * 1.2 + 14;
  const hurt = 1 + (1 - target.hp / target.maxHp) * 0.8;
  return clamp((pow / need) * 0.34 * SCOUT_RANK[s.rank] * hurt * (target.enraged ? 0.5 : 1) + lure, 0.05, 0.97);
}

// ---- combat maths ----
export const buffMul = (st) => Math.max(0.5, 1 + 0.25 * (st || 0));
export function physDamage(att, def, pow, el, r, opt = {}) {
  const res = el && el !== 'none' ? def.res[el] : 1;
  const crit = !opt.noCrit && r() < 1 / 24;
  const a = att.atk * buffMul(att.buffs.atk), d = crit ? a * 0.4 : def.def * buffMul(def.buffs.def);
  let dmg = pow * a * (2 * a / (a + d + 1)) * 0.95 * (0.88 + r() * 0.24) * res * (crit ? 1.6 : 1);
  if (def.defending) dmg *= 0.5;
  if (att.enraged) dmg *= 1.25;
  return { dmg: Math.max(1, Math.round(dmg)), crit, res };
}
export function magDamage(att, def, pow, el, r) {
  const res = el && el !== 'none' ? def.res[el] : 1;
  let dmg = pow * (att.wis * 0.62 + 2) * (1.1 - 0.2 * def.wis / (def.wis + att.wis + 1)) * (0.9 + r() * 0.2) * res;
  if (def.defending) dmg *= 0.5;
  return { dmg: Math.max(1, Math.round(dmg)), crit: false, res };
}
export const healAmount = (u, pow) => (pow >= 99 ? 9999 : Math.round(pow * (u.wis * 1.0 + u.lv * 0.5 + 8)));

// ---- gates ----
export const GATES = [
  { id: 1, en: 'Dewdrop Meadow', lv: 1, floors: 2, sky: ['#bfe9ff', '#f2ffe8'], floor: '#9fdc7a', floor2: '#8ccf68', wall: '#e8d8a8', wallTop: '#4aa04a', fog: '#d8f4ff', prop: 'flower', music: 0 },
  { id: 2, en: 'Frosting Wood', lv: 4, floors: 2, sky: ['#ffd8ec', '#fff3e0'], floor: '#f6d2b0', floor2: '#efc49c', wall: '#c98a5a', wallTop: '#ff9ec7', fog: '#ffe8f2', prop: 'candy', music: 0 },
  { id: 3, en: 'Bubble Shore', lv: 8, floors: 3, sky: ['#9fe0ff', '#e8fbff'], floor: '#f4e4b4', floor2: '#ecd8a0', wall: '#6ab8d8', wallTop: '#a8ecff', fog: '#d8f6ff', prop: 'shell', music: 1 },
  { id: 4, en: 'Stardust Garden', lv: 12, floors: 3, sky: ['#3a3a8a', '#9a8ad8'], floor: '#a89ad8', floor2: '#9a8ccc', wall: '#5a4a9a', wallTop: '#ffe680', fog: '#6a5aa8', prop: 'crystal', music: 1 },
  { id: 5, en: 'Mistbog', lv: 16, floors: 3, sky: ['#5a6a4a', '#a8b890'], floor: '#6a7a4a', floor2: '#5f6e42', wall: '#3a4a2a', wallTop: '#7a9a3a', fog: '#8a9a78', prop: 'mushroom', music: 2 },
  { id: 6, en: 'Stitchworks', lv: 20, floors: 3, sky: ['#4a3a4a', '#8a7a8a'], floor: '#8a7060', floor2: '#7c6456', wall: '#4a3a3a', wallTop: '#a04a5a', fog: '#6a5a6a', prop: 'pins', music: 2 },
  { id: 7, en: 'Bonebell Hollow', lv: 25, floors: 4, sky: ['#2a2a3a', '#5a5a7a'], floor: '#8a8478', floor2: '#7a7468', wall: '#3a3640', wallTop: '#e8e0c8', fog: '#3a3a4a', prop: 'bones', music: 2 },
  { id: 8, en: 'Twin-Moon Keep', lv: 30, floors: 4, sky: ['#1a1a4a', '#5a3a7a'], floor: '#6a6a8a', floor2: '#5e5e7e', wall: '#2a2a4a', wallTop: '#c0a8ff', fog: '#3a2a5a', prop: 'candle', music: 3 },
  { id: 9, en: 'The Still Core', lv: 36, floors: 4, sky: ['#2a3a4a', '#8aa0b8'], floor: '#9aa8b8', floor2: '#8a98a8', wall: '#4a5868', wallTop: '#d8f0ff', fog: '#5a6a7a', prop: 'crystal', music: 3 },
  { id: 10, en: 'Wobble Abyss', lv: 46, floors: 5, sky: ['#1a0a2a', '#6a2a6a'], floor: '#4a3a5a', floor2: '#40324e', wall: '#1a1028', wallTop: '#ff6ac8', fog: '#2a1a3a', prop: 'crystal', music: 3, post: true },
];
{
  const cute = NORMAL.filter((s) => s.camp === 'cute').sort((a, b) => a.rank - b.rank || a.score - b.score);
  const spooky = NORMAL.filter((s) => s.camp === 'spooky').sort((a, b) => a.rank - b.rank || a.score - b.score);
  for (const g of GATES) g.pool = [];
  const chunk = (arr, gi, from, n) => { for (let i = from; i < from + n && i < arr.length; i++) GATES[gi].pool.push(arr[i].id); };
  const cn = Math.floor(cute.length / 5), sn = Math.floor(spooky.length / 5);
  chunk(cute, 0, 0, cn); chunk(cute, 1, cn, cn); chunk(cute, 2, cn * 2, cn); chunk(cute, 3, cn * 3, cn);
  chunk(spooky, 4, 0, sn); chunk(spooky, 5, sn, sn); chunk(spooky, 6, sn * 2, sn);
  // the rest go, strongest last, to the mixed gates 8-10
  const restC = cute.slice(cn * 4), restS = spooky.slice(sn * 3);
  restC.forEach((s, i) => GATES[7 + Math.min(2, Math.floor(i * 3 / restC.length))].pool.push(s.id));
  restS.forEach((s, i) => GATES[7 + Math.min(2, Math.floor(i * 3 / restS.length))].pool.push(s.id));
  for (const g of GATES) {
    const top = g.pool.map((id) => BY_ID.get(id)).sort((a, b) => b.rank - a.rank || b.score - a.score)[0];
    g.boss = g.id === 9 ? 'still_lord' : g.id === 10 ? 'spooky_100' : top.id;
  }
}
// the final boss is not one of the 200: a stilled, crystal-grey jelly that wants nothing to ever wobble again
export const STILL_LORD = {
  id: 'still_lord', en: 'The Stillness Lord', family: 'eldritch', rank: 6,
  recipe: { id: 'spooky_still_lord', shape: 'bell', c: '#a8b4c8', glass: 0.6, inner: '#e0ecff', inside: ['core', { c: '#9adfff' }], eyes: 'glow', eyeC: '#d8f6ff', eyeLay: 'tri', mouth: 'none', add: ['crown', ['aura', { c: '#bfe8ff' }], 'crystals'], fx: 'snow', move: 'float' },
  base: [58, 30, 13, 11, 9, 14], res: { fire: 0.75, frost: 0.25, wind: 1, bolt: 1, earth: 1, light: 1.25, dark: 0.75, poison: 0.5 },
  skills: ['glacier', 'frostmist', 'stare', 'eclipse', 'soften'], cap: 99, about: 'A very old, very grumpy lump of jelly that wants everything to stay still.',
};
BY_ID.set(STILL_LORD.id, STILL_LORD);
export const gateOf = (id) => GATES.find((g) => g.id === id);
// where a slime can be found in the wild
export const wildGates = (sid) => GATES.filter((g) => g.pool.includes(sid)).map((g) => g.id);
export const specialFor = (sid) => SPECIAL.find((p) => p.child === sid) || null;
export const STARTERS = (() => {
  const g1 = GATES[0].pool.map((id) => BY_ID.get(id));
  const out = [];
  for (const f of ['aqua', 'leaf', 'beast', 'sweet', 'sky', 'ember']) { const s = g1.find((x) => x.family === f && !out.includes(x.id)); if (s && out.length < 3) out.push(s.id); }
  for (const s of g1) if (out.length < 3 && !out.includes(s.id)) out.push(s.id);
  return out;
})();
