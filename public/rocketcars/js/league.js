/**
 * Rocket Cars (School Games Hub): the Rocket Cup, the garage and the pupil's save. No page needed here, so scripts/rocketcars-play.mjs and
 * shared/rocketcars/rocketcars.test.ts can check it. The racing itself is js/game.js (Tryskoauta by Jiří Rajský, MIT).
 */
export const TRACKS = {
  outdoor: 'Floating Island', cave: 'Crystal Cave', ice: 'Ice Cave', volcano: 'Volcano', mine: 'Gold Mine', desert: 'Desert Canyon',
};
/** What makes a race different from a plain one. */
export const TWISTS = {
  moon: { emoji: '🌙', name: 'Moon gravity', fx: 'Everything is light and floaty' },
  night: { emoji: '🌃', name: 'Lights out', fx: 'It is dark, so follow the green arrows' },
  turbo: { emoji: '⚡', name: 'Turbo fuel', fx: 'Every rocket is extra strong' },
};
/** The rivals. A boss's trick is a real thing it does in a race (js/game.js, "tricks"). */
export const RIVALS = {
  turbo: { name: 'Turbo', trick: 'start', tell: 'Blasts off the start line', say: 'My engines are purring. Try to catch me off the start line!' },
  meteor: { name: 'Meteor', trick: 'bump', tell: 'Heavy, and likes to bump', say: 'I am big, I am heavy, and I am coming through!' },
  zap: { name: 'Zap', trick: 'cut', tell: 'Knows every shortcut', say: 'I know a secret way round. Do you?' },
  comet: { name: 'Comet', trick: 'cool', tell: 'Rockets that never get hot', say: 'My rockets never overheat. Can yours keep up?' },
  nova: { name: 'Captain Nova', trick: 'all', tell: 'Knows every trick', say: 'I am Captain Nova, the fastest rocket car in the galaxy. Show me what you can do!' },
};
export const CUPS = [
  { name: 'Island Cup', emoji: '🏝️' }, { name: 'Ice Cup', emoji: '❄️' }, { name: 'Lava Cup', emoji: '🌋' }, { name: 'Gold Cup', emoji: '⛏️' }, { name: 'Galaxy Cup', emoji: '🌟' },
];

const race = (name, track, o = {}) => ({ name, track, ...o });
/** pace: how fast the rivals fly (1 is the original game's speed). rev: the track the other way round. */
export const RACES = [
  race('Lift Off', 'outdoor', { laps: 2, pace: 0.34 }), race('Crystal Dash', 'cave', { laps: 2, pace: 0.37 }), race('Windmill Whizz', 'outdoor', { laps: 3, rev: true, pace: 0.41 }), race('Beat Turbo', 'cave', { rev: true, pace: 0.44, boss: 'turbo' }),
  race('Snow Problem', 'ice', { pace: 0.45 }), race('Moon Hop', 'outdoor', { twist: 'moon', pace: 0.47 }), race('Glow in the Dark', 'cave', { twist: 'night', pace: 0.49 }), race('Beat Meteor', 'ice', { rev: true, pace: 0.51, boss: 'meteor' }),
  race('Hot Stuff', 'volcano', { pace: 0.52 }), race('Penguin Bounce', 'ice', { twist: 'moon', pace: 0.54 }), race('Lava Leap', 'volcano', { rev: true, pace: 0.55 }), race('Beat Zap', 'volcano', { twist: 'turbo', pace: 0.57, boss: 'zap' }),
  race('Gold Rush', 'mine', { pace: 0.58 }), race('Turbo Tunnel', 'cave', { twist: 'turbo', rev: true, pace: 0.59 }), race('Lamps Out', 'mine', { twist: 'night', rev: true, pace: 0.61 }), race('Beat Comet', 'mine', { pace: 0.61, boss: 'comet' }),
  race('Canyon Run', 'desert', { laps: 2, pace: 0.64 }), race('Floating Fire', 'volcano', { twist: 'moon', rev: true, pace: 0.66 }), race('Sand Storm', 'desert', { laps: 2, twist: 'turbo', rev: true, pace: 0.68 }), race('Beat Captain Nova', 'desert', { pace: 0.65, boss: 'nova' }),
].map((r, i) => ({ laps: 3, rev: false, twist: null, boss: null, ...r, i, cup: Math.floor(i / 4) }));

/** Each loss slows the rivals for the next try, and `form` (a run of losses or wins over the whole cup) moves them a little in every race. */
export const easeFor = (s, i) => Math.max(0.42, 1 - 0.14 * (s.losses[i] ?? 0)) * (1 + s.form);

// ---------------------------------------------------------------- the garage

export const MAX_LEVEL = 5;
const steps = (k) => [250, 600, 1100, 1900, 3000].map((c) => Math.round((c * k) / 50) * 50);
export const UPGRADES = [
  { k: 'thrust', name: 'ROCKETS', emoji: '🚀', fx: 'Push harder', cost: steps(1.2) },
  { k: 'heat', name: 'HEAT SHIELD', emoji: '🔥', fx: 'Fire longer before they overheat', cost: steps(1) },
  { k: 'cool', name: 'COOLING FAN', emoji: '❄️', fx: 'Cool down faster', cost: steps(0.8) },
  { k: 'armour', name: 'BUMPERS', emoji: '🛡️', fx: 'Take harder knocks', cost: steps(0.8) },
  { k: 'boost', name: 'BIG BOOST', emoji: '⚡', fx: 'Rocket Boost lasts longer', cost: steps(0.7) },
];
export const noUpgrades = () => ({ thrust: 0, heat: 0, cool: 0, armour: 0, boost: 0 });
/** What the pupil's car can do: times the original car's numbers. */
export const carFor = (up) => ({ thrust: 1 + 0.045 * up.thrust, heatTime: 1.5 + 0.2 * up.heat, cool: 1.15 + 0.15 * up.cool, crash: 1.25 + 0.15 * up.armour, boost: 7 + up.boost });

/** The first of each is free; the other 14 are won with stars and a right answer. */
export const CARS = [
  { id: 'rocket', name: 'Rocket', stars: 0 }, { id: 'arrow', name: 'Arrow', stars: 4 }, { id: 'manta', name: 'Manta', stars: 13 }, { id: 'rod', name: 'Hot Rod', stars: 23 }, { id: 'bubble', name: 'Bubble', stars: 34 }, { id: 'gold', name: 'Golden', stars: 50 },
];
export const FLAMES = [
  { id: 'orange', name: 'Orange', hue: null, css: '#ff9a3a', stars: 0 }, { id: 'pink', name: 'Bubblegum', hue: 320, css: '#ff7ad8', stars: 2 }, { id: 'green', name: 'Slime', hue: 115, css: '#6cff6a', stars: 10 }, { id: 'purple', name: 'Galaxy', hue: 272, css: '#b47aff', stars: 19 }, { id: 'ice', name: 'Ice', hue: 195, css: '#6adcff', stars: 30 }, { id: 'rainbow', name: 'Rainbow', hue: 'rainbow', css: 'linear-gradient(90deg,#ff5a5a,#ffd23f,#5aff8a,#5ac8ff,#c07aff)', stars: 45 },
];
export const SMOKES = [
  { id: 'white', name: 'Puffy', pal: null, css: '#e2e4ec', stars: 0 }, { id: 'candy', name: 'Candyfloss', pal: ['#ffd6f0', '#ff9ad6', '#c866a8'], css: '#ff9ad6', stars: 7 }, { id: 'sky', name: 'Blue sky', pal: ['#d2f0ff', '#7ac8ff', '#4a88c8'], css: '#7ac8ff', stars: 16 }, { id: 'gold', name: 'Gold dust', pal: ['#fff6c0', '#ffd23f', '#c8941e'], css: '#ffd23f', stars: 27 }, { id: 'rainbow', name: 'Rainbow', pal: 'rainbow', css: 'linear-gradient(90deg,#ff9a9a,#ffe28a,#9affb0,#9ad8ff,#d8a8ff)', stars: 40 },
];
export const LOOKS = { cars: CARS, flames: FLAMES, smokes: SMOKES };

/** Coins for a race: by place, a bit more in each cup; less for one passed before; more with Flying help off. */
export const coinsFor = (place, cup, how, help) => Math.round(([260, 200, 150, 90, 70][place - 1] ?? 70) * (1 + 0.22 * cup) * (how === 'again' ? 0.7 : 1) * (help ? 1 : 1.25) / 5) * 5;

// ---------------------------------------------------------------- the save

/** The first few races are ready at once; after that the hub says how many new ones a day (NEW_RACES_A_DAY). */
export const FREE_RACES = 3;

export const fresh = () => ({ stars: {}, coins: 0, earned: 0, quickUp: 0, up: noUpgrades(), cars: ['rocket'], flames: ['orange'], smokes: ['white'], car: 'rocket', flame: 'orange', smoke: 'white', losses: {}, form: 0, won: 0, laps: {}, school: 0, schoolBest: 0, day: '', used: 0, help: true, music: true });

export function readSave(text) {
  const s = fresh();
  try {
    const o = JSON.parse(text ?? '');
    if (o && typeof o === 'object') for (const k of Object.keys(s)) if (k in o && o[k] !== null && typeof o[k] === typeof s[k] && Array.isArray(o[k]) === Array.isArray(s[k])) s[k] = o[k];
  } catch { /* A new pilot. */ }
  s.up = { ...noUpgrades(), ...s.up };
  for (const k of Object.keys(s.up)) s.up[k] = Math.max(0, Math.min(MAX_LEVEL, Math.floor(Number(s.up[k]) || 0)));
  for (const [list, one] of [['cars', 'car'], ['flames', 'flame'], ['smokes', 'smoke']]) if (!s[list].includes(s[one])) s[one] = LOOKS[list][0].id;
  return s;
}

export const starsOn = (s, i) => s.stars[i] ?? [0, 0, 0];
export const passed = (s, i) => starsOn(s, i)[0] === 1;
export const allStars = (s) => Object.values(s.stars).reduce((n, x) => n + x.reduce((a, b) => a + b, 0), 0);
export const usedToday = (s, today) => (s.day === today ? s.used : 0);

/** 'open', 'locked' (pass the one before) or 'tomorrow' (today's new races are used up). `allowed` null: no limit. */
export function raceState(s, i, today, allowed) {
  if (passed(s, i)) return 'open';
  if (i > 0 && !passed(s, i - 1)) return 'locked';
  if (i >= FREE_RACES && allowed !== null && usedToday(s, today) >= allowed) return 'tomorrow';
  return 'open';
}
export const nextRace = (s) => RACES.find((r) => !passed(s, r.i)) ?? null;
/** Tracks for Quick race: each one the Rocket Cup has reached (the island always). */
export const trackOpen = (s, track) => track === 'outdoor' || passed(s, RACES.find((r) => r.track === track).i);

/** A race passes with a top 3 place, or by finishing in front of the boss. The second star is for winning. */
export const isPass = (r, place, beatBoss) => (r.boss ? beatBoss : place <= 3);

/** A race is over: stars, losses (they slow the rivals a little) and one of today's new races if it's the first pass. */
export function finishRace(s, i, pass, won, today) {
  s.form = Math.max(-0.4, Math.min(0.1, s.form + (!pass ? -0.08 : won ? 0.02 : 0)));
  if (!pass) { s.losses[i] = (s.losses[i] ?? 0) + 1; return { pass: false, first: false }; }
  const first = !passed(s, i), st = [...starsOn(s, i)];
  st[0] = 1;
  if (won) st[1] = 1;
  s.stars[i] = st;
  delete s.losses[i];
  if (first && i >= FREE_RACES) { s.used = usedToday(s, today) + 1; s.day = today; }
  return { pass: true, first };
}
export function buy(s, k) {
  const u = UPGRADES.find((x) => x.k === k), lvl = s.up[k];
  if (!u || lvl >= MAX_LEVEL || s.coins < u.cost[lvl]) return false;
  s.coins -= u.cost[lvl];
  s.up[k]++;
  return true;
}
export const pay = (s, n) => { s.coins += n; s.earned += n; };
/** Keeps a best lap (thousandths of a second) of a plain race, the usual way round. The leaderboard reads laps.cave. */
export function keepLap(s, r, seconds) {
  if (r.rev || r.twist || !(seconds > 0)) return false;
  const ms = Math.round(seconds * 1000);
  if (s.laps[r.track] && s.laps[r.track] <= ms) return false;
  s.laps[r.track] = ms;
  return true;
}

// ---------------------------------------------------------------- what is read aloud

export const CALLS = {
  go: 'Go, go, go!', lap: 'Final lap!', boost: 'Rocket Boost!', tow: 'Hold on! Here comes your tow.', won: 'You win!', pass: 'Great flying! You made it to the podium.', beat: 'You beat the boss!', lost: 'So close! Have another go.', school: 'Pilot School passed!', best: 'New best lap!', champion: 'You won the Rocket Cup. You are the fastest pilot in the galaxy!',
};
export const ALL_LINES = [...Object.values(CALLS), ...Object.values(RIVALS).map((r) => r.say)];
