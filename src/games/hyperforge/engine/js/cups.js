/**
 * The Star Cups (the hub's): five cups of four races, the pilots and their craft (from Hyperforge by rickey1990, MIT), and a champion at the
 * end of each cup who races on a track the pupil draws. One more race a day opens after the first few (save.js).
 */
import { TRACKS } from './tracks.js';

export const PILOTS = {
  brakk: { name: 'Brakk', craft: 'bulwark', color: 0xff9d18, skill: 0.86, trick: 'heavy', say: 'I am big, I am bouncy, and I do not move over!' },
  vex: { name: 'Vex', craft: 'needle', color: 0xff6a4a, skill: 0.93 },
  lyra: { name: 'Lyra', craft: 'aurora', color: 0x55e85d, skill: 0.84, trick: 'bubbles', say: 'Ribbit! Mind my bubbles, they are very sticky.' },
  kobalt: { name: 'Kobalt', craft: 'vector', color: 0xeef3ff, skill: 0.87, trick: 'ice', say: 'Beep! I leave ice behind me. Please do not slip.' },
  orin: { name: 'Orin', craft: 'monarch', color: 0xf1b53c, skill: 0.85 },
  silex: { name: 'Silex', craft: 'wraith', color: 0xff4fbd, skill: 0.89, trick: 'pulse', say: 'Fly too close to me and you will feel my wobble wave.' },
  khepri: { name: 'Khepri', craft: 'mantis', color: 0x9d5cff, skill: 0.9 },
  aster: { name: 'Aster', craft: 'comet', color: 0x3f7dff, skill: 0.91 },
  nova9: { name: 'Nova 9', craft: 'logic', color: 0x38d9ff, skill: 0.95, trick: 'hyper', say: 'I am the best pilot ever built. Draw me a track, if you dare!' },
  zyra: { name: 'Zyra', craft: 'talon', color: 0xff3d3d, skill: 0.88 },
};
export const TRICKS = { bubbles: 'Drops sticky bubbles', ice: 'Drops ice patches', pulse: 'Slows anyone close', heavy: 'Very hard to shove', hyper: 'A huge boost every lap' };

export const CUPS = [
  { name: 'Cloud Cup', world: 'cloud', emoji: '☁️' }, { name: 'Frost Cup', world: 'frost', emoji: '❄️' }, { name: 'Neon Cup', world: 'neon', emoji: '🌆' }, { name: 'Ember Cup', world: 'ember', emoji: '🌋' }, { name: 'Star Cup', world: 'star', emoji: '🌌' },
];

/** What a champion wants the pupil's track to have. (`cross`: places it crosses itself.) */
export const BRIEFS = [
  { loop: 1 }, { cross: 1, loop: 1 }, { twist: 1, loop: 2 }, { cross: 2, jump: 1 }, { cross: 2, loop: 2, jump: 1 },
];
export const BRIEF_WORDS = { loop: (n) => `${n} loop-the-loop${n > 1 ? 's' : ''}`, cross: (n) => (n > 1 ? `Cross over itself ${n} times` : 'Cross over itself'), twist: (n) => `${n} twister${n > 1 ? 's' : ''}`, jump: (n) => `${n} jump${n > 1 ? 's' : ''}` };
export function briefDone(brief, items, crosses) {
  return Object.entries(brief).map(([k, n]) => { const have = k === 'cross' ? crosses : items.filter((i) => i.k === k).length; return { k, n, have, ok: have >= n, text: BRIEF_WORDS[k](n) }; });
}

const r = (track, rivals) => ({ track, rivals });
export const RACES = [
  r(0, ['lyra', 'orin', 'brakk', 'zyra', 'aster']), r(1, ['orin', 'vex', 'lyra', 'khepri', 'brakk']), r(2, ['zyra', 'aster', 'orin', 'silex', 'vex']), r(null, ['lyra', 'orin', 'brakk', 'zyra']),
  r(3, ['kobalt', 'lyra', 'khepri', 'orin', 'vex']), r(4, ['aster', 'kobalt', 'zyra', 'brakk', 'silex']), r(5, ['vex', 'khepri', 'lyra', 'aster', 'orin']), r(null, ['kobalt', 'aster', 'khepri', 'vex']),
  r(6, ['silex', 'zyra', 'aster', 'kobalt', 'brakk']), r(7, ['khepri', 'silex', 'vex', 'orin', 'lyra']), r(8, ['zyra', 'vex', 'silex', 'aster', 'kobalt']), r(null, ['silex', 'vex', 'zyra', 'khepri']),
  r(9, ['brakk', 'khepri', 'aster', 'silex', 'zyra']), r(10, ['orin', 'brakk', 'kobalt', 'vex', 'khepri']), r(11, ['aster', 'zyra', 'brakk', 'nova9', 'silex']), r(null, ['brakk', 'aster', 'silex', 'zyra']),
  r(12, ['nova9', 'vex', 'khepri', 'silex', 'aster']), r(13, ['kobalt', 'nova9', 'zyra', 'aster', 'vex']), r(14, ['silex', 'khepri', 'nova9', 'vex', 'zyra']), r(null, ['nova9', 'vex', 'khepri', 'aster']),
].map((e, i) => { const cup = Math.floor(i / 4), last = i % 4 === 3; return { ...e, i, cup, champion: last ? e.rivals[0] : null, brief: last ? BRIEFS[cup] : null }; });
export const raceTitle = (e) => (e.champion ? `Draw a track for ${PILOTS[e.champion].name}` : TRACKS[e.track].name);

/** Pieces to build with: a few to start, the rest once a race is passed. */
export const PIECE_INFO = {
  pad: { name: 'Boost pad', emoji: '⏩', after: -1 }, loop: { name: 'Loop', emoji: '➰', after: -1 }, charge: { name: 'Charge strip', emoji: '🔋', after: -1 },
  jump: { name: 'Jump', emoji: '🛫', after: 1 }, twist: { name: 'Twister', emoji: '🌀', after: 3 }, tunnel: { name: 'Boost tunnel', emoji: '⭕', after: 6 },
};
/** Worlds to build in. Green Hills is the original's other game, Draw & Drive: the same tracks with racing cars. */
export const WORLD_INFO = {
  cloud: { name: 'Cloud Reef', emoji: '☁️', after: -1 }, green: { name: 'Green Hills', emoji: '🏎️', after: 2 }, frost: { name: 'Frost Ring', emoji: '❄️', after: 3 }, neon: { name: 'Neon Deck', emoji: '🌆', after: 7 }, ember: { name: 'Ember World', emoji: '🌋', after: 11 }, star: { name: 'Star Forge', emoji: '🌌', after: 15 },
};

/** Laps for about a minute and a half of racing. */
export const lapsFor = (len) => (len < 2500 ? 4 : len < 4000 ? 3 : 2);
