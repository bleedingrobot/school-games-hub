/**
 * The Wave Cup: five cups of four races, the rivals, and a boss at the end of each cup. One more race a day opens after the first few
 * (save.js). The original had six courses to choose from and nothing more.
 */
import { COURSES, courseFor, HOUR_NAMES } from './courses.js';

export const RIVALS = {
  finn: { name: 'FINN', boat: 'jetski', color: 1, outfit: { vest: 0x2f7de0, helmet: 0xff7a3d }, skill: 0.86 },
  pearl: { name: 'PEARL', boat: 'speedboat', color: 5, outfit: { vest: 0xff7ac0, helmet: 0xffffff }, skill: 0.9 },
  barnacle: { name: 'BARNEY', boat: 'fishing', color: 2, outfit: { vest: 0x49a060, helmet: 0xffc236 }, skill: 0.82 },
  skip: { name: 'SKIP', boat: 'airboat', color: 1, outfit: { vest: 0xffc236, helmet: 0x9d6cf0 }, skill: 0.88 },
  claw: { name: 'CAPTAIN CLAW', boat: 'fishing', color: 1, outfit: { vest: 0xd83a2a, helmet: 0x33343b }, skill: 0.88, boss: 'barrels', say: 'Snip, snap! Mind my barrels, little boat!' },
  bubbles: { name: 'BIG BUBBLES', boat: 'tug', color: 1, outfit: { vest: 0x5ad0e8, helmet: 0xffffff }, skill: 0.9, boss: 'splash', say: 'Get close to me and you will get a very big splash!' },
  inky: { name: 'INKY', boat: 'jetski', color: 3, outfit: { vest: 0x6a3cc0, helmet: 0x2a1c50 }, skill: 0.91, boss: 'ink', say: 'I hope you can see through my ink. Hee hee!' },
  sting: { name: 'STORMY STING', boat: 'towboat', color: 1, outfit: { vest: 0xffe04a, helmet: 0x2b3a60 }, skill: 0.92, boss: 'turbo', say: 'I zip like lightning. You will only see my spray!' },
  king: { name: 'KING TIDE', boat: 'towboat', color: 0, outfit: { vest: 0xffc21a, helmet: 0x1a8a9a }, skill: 0.93, boss: 'all', say: 'I am the king of every wave. Show me what you have got!' },
};
/** What a boss does, for its card. */
export const BOSS_TRICKS = { barrels: 'Drops barrels behind', splash: 'Makes huge splashes', ink: 'Squirts ink', turbo: 'Extra boosts', all: 'Good at everything' };

export const CUPS = [
  { name: 'Shell Cup', emoji: '🐚' }, { name: 'Breaker Cup', emoji: '🌊' }, { name: 'Deep Cup', emoji: '🐙' }, { name: 'Thunder Cup', emoji: '⚡' }, { name: 'Royal Cup', emoji: '👑' },
];

const C = Object.fromEntries(COURSES.map((c, k) => [c.id, k]));
const r = (id, rivals, o = {}) => ({ course: C[id], rivals, ...o });
/** `back`: the course the other way round. `hour`: at sunset or at night. The last race of a cup has its boss (first in the list). */
export const RACES = [
  r('lagoon', ['finn', 'barnacle', 'pearl']), r('ramps', ['skip', 'finn', 'barnacle']), r('sunset', ['pearl', 'skip', 'finn']), r('light', ['claw', 'barnacle', 'pearl']),
  r('swell', ['finn', 'pearl', 'skip']), r('ice', ['barnacle', 'skip', 'pearl']), r('lagoon', ['pearl', 'finn', 'claw'], { back: true, hour: 'sunset' }), r('ramps', ['bubbles', 'finn', 'skip'], { back: true }),
  r('storm', ['skip', 'pearl', 'barnacle']), r('light', ['finn', 'bubbles', 'pearl'], { back: true, hour: 'night' }), r('volcano', ['pearl', 'skip', 'claw']), r('deep', ['inky', 'finn', 'pearl']),
  r('sunset', ['claw', 'inky', 'skip'], { back: true, hour: 'night' }), r('giant', ['pearl', 'finn', 'bubbles']), r('ice', ['inky', 'skip', 'pearl'], { back: true, hour: 'sunset' }), r('storm', ['sting', 'pearl', 'claw'], { back: true }),
  r('volcano', ['sting', 'inky', 'finn'], { back: true, hour: 'night' }), r('swell', ['pearl', 'bubbles', 'sting'], { back: true, hour: 'sunset' }), r('deep', ['inky', 'claw', 'sting'], { hour: 'night' }), r('tempest', ['king', 'sting', 'inky']),
].map((e, i) => ({ laps: COURSES[e.course].laps, ...e, i, cup: Math.floor(i / 4), boss: i % 4 === 3 ? e.rivals[0] : null }));

export const courseOf = (e) => courseFor(e.course, { back: !!e.back, hour: e.hour ?? null });
export const courseTitle = (e) => `${COURSES[e.course].name}${e.hour ? ` ${HOUR_NAMES[e.hour]}` : ''}`;
