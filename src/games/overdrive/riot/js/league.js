/**
 * The Riot League (the hub's; the original had one championship of four races): five cups of four races, the drivers, and a boss at the end of
 * each cup. One more race a day opens after the first few (save.js).
 */
import { TRACKS } from './tracks.js';

export const RIVALS = {
  viper: { name: 'VIPER', model: 'wedge', color: 0xd81e2a, skill: 0.84 },
  grimm: { name: 'GRIMM', model: 'truck', color: 0x5e7a34, skill: 0.78 },
  blaze: { name: 'BLAZE', model: 'buggy', color: 0xffbf12, skill: 0.81 },
  nova: { name: 'NOVA', model: 'buggy', color: 0x9b5cff, skill: 0.87 },
  scrapjaw: { name: 'SCRAPJAW', model: 'truck', color: 0xb8602a, skill: 0.84, boss: 'mines', say: 'Watch where you drive. I left you some presents!' },
  betty: { name: 'BIG BETTY', model: 'monster', color: 0xff6ab0, skill: 0.86, boss: 'heavy', say: 'Out of my way, little car. Coming through!' },
  frostbyte: { name: 'FROSTBYTE', model: 'hover', color: 0x9fe4ff, skill: 0.88, boss: 'rockets', say: 'My rockets never miss. Well, hardly ever.' },
  turbo: { name: 'COUNT TURBO', model: 'rocket', color: 0x5a1a8a, skill: 0.88, boss: 'nitro', say: 'You can only see my flames from back there!' },
  kaboom: { name: 'KING KABOOM', model: 'rocket', color: 0xffc21a, finish: 'metal', skill: 0.9, boss: 'all', say: 'I am the king of the Riot League. Show me what you have got!' },
};
/** What a boss is good at, for its card. */
export const BOSS_TRICKS = { mines: 'Drops lots of mines', heavy: 'Hard to shove', rockets: 'Fires homing rockets', nitro: 'Extra nitro', all: 'Good at everything' };

export const CUPS = [
  { name: 'Rookie Cup', emoji: '🔰' }, { name: 'Thunder Cup', emoji: '⚡' }, { name: 'Meteor Cup', emoji: '☄️' }, { name: 'Comet Cup', emoji: '💫' }, { name: 'Galaxy Cup', emoji: '🌌' },
];

/** Laps on each track: about a minute and a quarter of racing. */
export const LAPS = [4, 4, 3, 3, 3, 3, 3, 3];

const r = (track, rivals, o = {}) => ({ track, rivals, ...o });
/** `mirror`: the track turned left to right. `night`: the desert or the ice moon after dark. The last race of a cup has its boss (first in the list). */
export const RACES = [
  r(0, ['grimm', 'blaze', 'viper']), r(1, ['blaze', 'grimm', 'nova']), r(2, ['viper', 'blaze', 'grimm']), r(3, ['scrapjaw', 'blaze', 'nova']),
  r(4, ['nova', 'grimm', 'viper']), r(0, ['viper', 'blaze', 'nova'], { mirror: true }), r(5, ['blaze', 'nova', 'grimm']), r(1, ['betty', 'viper', 'nova'], { mirror: true }),
  r(6, ['grimm', 'viper', 'nova']), r(2, ['nova', 'blaze', 'viper'], { mirror: true }), r(7, ['viper', 'grimm', 'blaze']), r(6, ['frostbyte', 'nova', 'viper'], { mirror: true }),
  r(4, ['blaze', 'viper', 'scrapjaw'], { mirror: true, night: true }), r(5, ['nova', 'betty', 'viper'], { mirror: true }), r(2, ['viper', 'nova', 'frostbyte'], { night: true }), r(3, ['turbo', 'nova', 'scrapjaw'], { mirror: true }),
  r(0, ['nova', 'scrapjaw', 'viper'], { night: true }), r(5, ['betty', 'frostbyte', 'nova']), r(6, ['turbo', 'viper', 'betty'], { night: true }), r(7, ['kaboom', 'turbo', 'frostbyte'], { mirror: true }),
].map((e, i) => ({ laps: LAPS[e.track], ...e, i, cup: Math.floor(i / 4), boss: i % 4 === 3 ? e.rivals[0] : null }));

/** The track of a race, as layout.js wants it. */
export const trackDef = (e) => ({ ...TRACKS[e.track], mirror: !!e.mirror, night: !!e.night });
export const trackTitle = (e) => `${TRACKS[e.track].name}${e.night ? ' by night' : ''}${e.mirror ? ' (mirror)' : ''}`;
