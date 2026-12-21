/**
 * The World Tour: 20 robot players in five cups, easiest first, a boss with its own trick at the end of each cup. Every number
 * that makes a player easy or hard is here; js/match.js plays them. scripts/pingpong-play.mjs plays every one with pretend
 * pupils of three skills, so a change here can be checked ("Beatable" in docs/PINGPONG-PLAN.md).
 */
const lerp = (a, b, t) => a + (b - a) * t;

export const CUPS = [
  { id: 'backyard', name: 'Backyard Cup', emoji: '🍋', table: ['#1f7a4d', '#155c39', '#0d3f27'], floor: '#4f9a4a', sky: ['#7cc6f2', '#d8f0ff'], led: 0xffd84d, barrier: 0x8a5a34 },
  { id: 'beach', name: 'Beach Cup', emoji: '🏖️', table: ['#1787b8', '#0f6a96', '#0a4a6c'], floor: '#e6cf94', sky: ['#58c4ea', '#ffe9bf'], led: 0xff7a59, barrier: 0x2a7f9e },
  { id: 'neon', name: 'Neon City Cup', emoji: '🌃', table: ['#43207e', '#2f1560', '#1d0c40'], floor: '#1a1430', sky: ['#1a0d3d', '#6a2a8a'], led: 0xff4fd8, barrier: 0x241446 },
  { id: 'snow', name: 'Snow Peak Cup', emoji: '⛄', table: ['#2f6fb0', '#22558c', '#163a63'], floor: '#dbe8f4', sky: ['#2a4a7c', '#a9d4ec'], led: 0x8ff0ff, barrier: 0x5a7fa8 },
  { id: 'space', name: 'Space Cup', emoji: '🪐', table: ['#1a2a55', '#121d40', '#0a1028'], floor: '#2a3048', sky: ['#070a1e', '#34265e'], led: 0x67e8f9, barrier: 0x3a4468 },
];

/**
 * goal: the second star of each match. margin: win by this many; rally: one rally this long; smash/banana/topspin: this
 * many of those shots of yours in the match; streak: points in a row; under: the robot scores no more than this.
 */
const F = (name, look, style, goal, extra = {}) => ({ name, look, style, goal, ...extra });

const LIST = [
  // look: [body colour, eye colour, head shape, hat]
  F('Wobbles', ['#ffb84d', '#7dffd6', 'round', 'none'], 'steady', ['margin', 2], { say: 'I only learned to hold a bat yesterday!' }),
  F('Dotty', ['#ff7eb6', '#ffe27a', 'round', 'bow'], 'steady', ['rally', 8], { say: 'Nice and gentle. Keep the rally going!' }),
  F('Toastie', ['#c9d2dc', '#ff9a5a', 'box', 'toast'], 'high', ['smash', 1], { say: 'I pop my shots up high. Swipe fast to smash them!' }),
  F('Captain Kettle', ['#e2463f', '#fff3c4', 'kettle', 'captain'], 'steady', ['margin', 3], { boss: 'bigpaddle', say: 'My giant bat reaches everything!' }),

  F('Shelly', ['#5fd0c0', '#fff27a', 'round', 'shell'], 'curve', ['banana', 2], { say: 'Swipe sideways to bend the ball like me.' }),
  F('Scoops', ['#ffd9ec', '#ff9ad5', 'cone', 'cherry'], 'drop', ['topspin', 6], { say: 'I drop them short and sweet.' }),
  F('Snorkel', ['#3f8fe8', '#fff27a', 'box', 'snorkel'], 'wide', ['rally', 12], { say: 'I hit to the sides. Get swimming!' }),
  F('Queen Crabby', ['#ff6a4d', '#fff3c4', 'crab', 'crown'], 'curve', ['banana', 4], { boss: 'banana', say: 'Everything I hit curves!' }),

  F('Blinky', ['#9a6bff', '#7dffd6', 'box', 'antenna'], 'steady', ['streak', 3], { say: 'Blink and you will miss it.' }),
  F('Zip', ['#34e0a1', '#b8ffe6', 'cone', 'bolt'], 'fast', ['smash', 3], { say: 'Fast, faster, zip!' }),
  F('Disco', ['#e9ecf7', '#ff4fd8', 'ball', 'none'], 'wide', ['topspin', 10], { say: 'Left, right, left. Dance with me!' }),
  F('DJ Turbo', ['#ff4fd8', '#fff27a', 'box', 'phones'], 'fast', ['rally', 14], { boss: 'speedup', say: 'Every hit turns the speed up!' }),

  F('Flurry', ['#f3fbff', '#8fd0ff', 'round', 'beanie'], 'drop', ['under', 4], { say: 'Soft as snow, but tricky.' }),
  F('Skidoo', ['#ffcf33', '#8ff0ff', 'box', 'goggles'], 'fast', ['smash', 3], { say: 'Full speed down the mountain!' }),
  F('Icicle', ['#8fdcff', '#d8f6ff', 'cone', 'none'], 'wide', ['streak', 4], { say: 'I stay cool and aim for corners.' }),
  F('Big Yeti Bot', ['#e4f0fa', '#8fc4ff', 'yeti', 'horns'], 'smash', ['margin', 3], { boss: 'smash', say: 'YETI SMASH! Get those back and I am worn out.' }),

  F('Orbit', ['#7c8cff', '#ffe27a', 'ball', 'ring'], 'curve', ['banana', 5], { say: 'My shots go round the planet.' }),
  F('Comet', ['#ff9a3d', '#ffe27a', 'cone', 'flame'], 'fast', ['rally', 16], { say: 'Catch me if you can!' }),
  F('Nova', ['#ffe66b', '#d9a8ff', 'round', 'star'], 'smash', ['smash', 4], { say: 'Bright, brave and very quick.' }),
  F('Emperor Pong', ['#ffd23f', '#ff8ae8', 'emperor', 'crown'], 'wide', ['margin', 2], { boss: 'all', say: 'I know every trick there is. Ready?' }),
];

/** What the boss does, in the words shown before the match. */
export const TRICKS = {
  bigpaddle: 'Trick: a giant bat',
  banana: 'Trick: every ball curves',
  speedup: 'Trick: each hit gets faster',
  smash: 'Trick: huge smashes',
  all: 'Trick: a new trick every 3 points',
};

export const GOAL_TEXT = {
  margin: (n) => `Win by ${n} or more`,
  rally: (n) => `Make a rally of ${n} hits`,
  smash: (n) => (n === 1 ? 'Hit a smash' : `Hit ${n} smashes`),
  banana: (n) => `Hit ${n} banana curves`,
  topspin: (n) => `Hit ${n} topspin shots`,
  streak: (n) => `Win ${n} points in a row`,
  under: (n) => `Win with ${n} or fewer against you`,
};

/** Points to win: short games early on, first to 11 (like the real thing) against the last boss. */
const pointsFor = (i) => (i === 19 ? 11 : i < 3 ? 5 : 7);

/**
 * How one player plays, from its place in the tour (0 to 19) and its style.
 *   pace     how fast the ball's world runs (0.7 is a gentle lob, 1.2 is quick)
 *   power    [least, most] of a shot; spin: how much; wide: how far to the sides; corner: how often away from you
 *   smash    how often it smashes; miss: how often it misses an easy ball; crack: how much harder a good shot of yours is
 *   fight    how much harder it tries once you are ahead (js/match.js `heat`), so a strong player still gets a match
 *   assist   how much your bat finds the ball's height by itself; reach: how big your bat's sweet spot is
 */
export function foePlay(i, style = LIST[i].style, boss = LIST[i].boss) {
  // Climbs quickly at first, so the middle cups are close games too, not only the last one.
  const t = Math.min(1, (i / 19) ** 0.6);
  const p = {
    pace: lerp(0.66, 1.16, t),
    power: [lerp(0.05, 0.55, t), lerp(0.24, 0.9, t)],
    spin: lerp(0.2, 1.1, t),
    wide: lerp(0.32, 0.92, t),
    corner: lerp(0, 0.6, t),
    smash: lerp(0, 0.28, t),
    drop: 0,
    miss: lerp(0.17, 0.03, t),
    crack: lerp(0.5, 0.33, t),
    assist: lerp(0.85, 0.35, t),
    reach: lerp(1.5, 1.02, t),
    paddle: 1,
    quicken: 0,
    fight: Math.min(1, i / 5),
  };
  if (style === 'high') p.power = [0.02, 0.1];
  if (style === 'curve') p.spin *= 1.7;
  if (style === 'drop') p.drop = 0.35;
  if (style === 'wide') { p.wide = Math.min(0.96, p.wide + 0.1); p.corner += 0.1; }
  if (style === 'fast') { p.pace += 0.07; p.power[1] += 0.06; p.miss += 0.03; }
  if (style === 'smash') { p.smash += 0.18; p.miss += 0.03; }
  return boss ? withTrick(p, boss) : p;
}

/** The boss tricks on top of a way of playing. */
export function withTrick(p, trick) {
  const q = { ...p, power: [...p.power] };
  if (trick === 'bigpaddle') { q.paddle = 1.9; q.miss *= 0.8; q.crack *= 0.85; }
  if (trick === 'banana') { q.spin = Math.max(1.6, q.spin * 1.5); q.pace -= 0.04; }
  if (trick === 'speedup') { q.pace -= 0.08; q.quicken = 0.022; }
  if (trick === 'smash') { q.smash = 0.7; q.crack += 0.16; }
  return q;
}
export const ALL_TRICKS = ['bigpaddle', 'banana', 'speedup', 'smash'];

export const FOES = LIST.map((f, i) => ({ ...f, i, cup: Math.floor(i / 4), to: pointsFor(i), play: foePlay(i, f.style, f.boss === 'all' ? null : f.boss) }));

/** Lost to this player before? From the second loss it goes a little easier each time (up to six steps), so nobody is stuck. */
export function eased(play, losses) {
  const k = Math.min(6, Math.max(0, losses - 1));
  return k === 0 ? play : { ...play, power: play.power.map((p) => p * (1 - 0.07 * k)), pace: play.pace * (1 - 0.05 * k), reach: play.reach + 0.1 * k, miss: play.miss + 0.035 * k, assist: Math.min(0.9, play.assist + 0.08 * k), fight: k > 1 ? 0 : play.fight };
}

/** Quick match: the original's four levels, against a practice robot. */
export const LEVELS = [
  { id: 'CLUB', name: 'Easy', i: 2 },
  { id: 'PRO', name: 'Medium', i: 8 },
  { id: 'OLYMPIC', name: 'Hard', i: 14 },
  { id: 'HYPER', name: 'Hyper', i: 19 },
];
export const quickFoe = (level, speed) => {
  const l = LEVELS.find((x) => x.id === level) ?? LEVELS[0];
  const play = foePlay(l.i, 'steady', null);
  play.pace *= speed;
  return { name: 'Rally Bot', look: ['#38bdf8', '#fff27a', 'round', 'antenna'], i: -1, cup: -1, to: 7, goal: null, play };
};

/** Hyper Rally: a robot that never misses; every hit is a little faster (js/match.js RALLY_*). */
export const rallyFoe = () => ({
  name: 'Rally Bot', look: ['#38bdf8', '#fff27a', 'round', 'antenna'], i: -1, cup: -1, to: 0, goal: null,
  play: { ...foePlay(3, 'steady', null), miss: 0, crack: 0, pace: 0.72, power: [0.12, 0.3], wide: 0.42, reach: 1.35, assist: 0.7 },
});
