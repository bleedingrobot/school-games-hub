/**
 * Siege Road: 24 battles, six in each of four places, and the always-open Blizzard and Snow Party. Each battle is a row of
 * numbers the rules read (rules.js); after changing one, run `node scripts/siege-play.mjs`.
 *   kind   last | team | wave | targets | fish | hill | boss
 *   need   what to reach (kinds that count); time: the clock in seconds
 *   foes   rival penguins, by how good they are (0 to 1); hp: how much their walls take (1 is normal)
 */
import { Battle } from './rules.js';

export const FREE_BATTLES = 3;
export const PLACES = {
  bay: { name: 'Snowy Bay', sky: '#a9dcf5', twist: null },
  pines: { name: 'Whispering Pines', sky: '#d9c7ee', twist: 'Trees stop low snowballs.' },
  cave: { name: 'Ice Cave', sky: '#6ecbe0', twist: 'The floor is slippery!' },
  lights: { name: 'Northern Lights', sky: '#3f4a9c', twist: 'Watch out for falling snow lumps.' },
};
export const PLACE_IDS = Object.keys(PLACES);

export const KINDS = {
  last: { icon: '🏰', how: 'Knock down every wall of the other forts. Keep yours standing!' },
  team: { icon: '🤝', how: 'You and your green buddy against two forts. Knock them both down!' },
  wave: { icon: '⛄', how: 'Snowmen are coming! Splat them before they push your walls over.' },
  targets: { icon: '🎯', how: 'Splat the targets before the clock runs out. Gold ones count for two!' },
  fish: { icon: '🐟', how: 'Slide about and grab the fish. Dodge the snowballs!' },
  hill: { icon: '🚩', how: 'Stand in the ring to fill the flag. Get back in if you are knocked out!' },
  boss: { icon: '👑', how: 'Splat the boss until its bar is empty. Move off the red rings!' },
};

const B = (id, place, kind, name, more) => ({ id, place, kind, name, ...more });
export const BATTLES = [
  B(1, 'bay', 'last', 'First Snowball', { foes: [0.05], hp: 1.4 }),
  B(2, 'bay', 'targets', 'Target Practice', { need: 12, time: 60 }),
  B(3, 'bay', 'wave', 'Snowman March', { need: 10, gap: 3.4 }),
  B(4, 'bay', 'last', 'Three Forts', { foes: [0.2, 0.2], hp: 1.5 }),
  B(5, 'bay', 'fish', 'Fish Dash', { need: 20, time: 60, foes: [0.15] }),
  B(6, 'bay', 'boss', 'Wobbles the Walrus', { boss: 'walrus', hp: 360 }),
  B(7, 'pines', 'team', 'Green Buddy', { foes: [0.35, 0.35], hp: 1.6 }),
  B(8, 'pines', 'targets', 'Sliding Targets', { need: 16, time: 60, slide: 0.6 }),
  B(9, 'pines', 'hill', 'Flag in the Woods', { need: 40, time: 75, foes: [0.2, 0.2] }),
  B(10, 'pines', 'wave', 'Snowmen in the Trees', { need: 18, gap: 2.7, mix: ['plain', 'plain', 'quick'] }),
  B(11, 'pines', 'last', 'Fort Four', { foes: [0.3, 0.3, 0.35], hp: 1.4 }),
  B(12, 'pines', 'boss', 'Yarrow the Yeti', { boss: 'yeti', hp: 680 }),
  B(13, 'cave', 'fish', 'Slippery Supper', { need: 26, time: 65, foes: [0.3, 0.3] }),
  B(14, 'cave', 'last', 'Ice Rink Rumble', { foes: [0.5, 0.5], hp: 1.9 }),
  B(15, 'cave', 'targets', 'Crystal Targets', { need: 20, time: 60, slide: 1 }),
  B(16, 'cave', 'wave', 'Big Frosty', { need: 22, gap: 2.4, mix: ['plain', 'quick', 'plain', 'big'] }),
  B(17, 'cave', 'team', 'Buddies on Ice', { foes: [0.6, 0.6], hp: 1.8 }),
  B(18, 'cave', 'boss', 'The Snow Blower', { boss: 'blower', hp: 640 }),
  B(19, 'lights', 'hill', 'Flag at Midnight', { need: 52, time: 90, foes: [0.4, 0.4, 0.4] }),
  B(20, 'lights', 'fish', 'Moonlight Feast', { need: 32, time: 65, foes: [0.4, 0.4, 0.4] }),
  B(21, 'lights', 'wave', 'Snowman Storm', { need: 32, gap: 2.05, mix: ['plain', 'quick', 'thrower', 'plain', 'plain', 'big'] }),
  B(22, 'lights', 'team', 'Castle Crashers', { foes: [0.65, 0.7], hp: 1.8 }),
  B(23, 'lights', 'last', 'The Great Siege', { foes: [0.5, 0.55, 0.6], hp: 1.5 }),
  B(24, 'lights', 'boss', 'Queen Frostina', { boss: 'dragon', hp: 860 }),
];
export const FASTEST_BATTLE = 23; // the leaderboard's "Fastest Great Siege"

export const BLIZZARD = { id: 0, place: 'bay', kind: 'wave', name: 'Blizzard', endless: true, need: Infinity, gap: 2.6 };

export const startBattle = (job, options) => new Battle(job, options);

export function goalText(job) {
  switch (job.kind) {
    case 'last': return job.foes.length === 1 ? 'Knock down the other fort' : `Be the last of ${job.foes.length + 1} forts standing`;
    case 'team': return 'Knock down both rival forts';
    case 'wave': return `Splat ${job.need} snowmen`;
    case 'targets': return `Score ${job.need} in ${job.time} seconds`;
    case 'fish': return `Grab ${job.need} fish in ${job.time} seconds`;
    case 'hill': return `Hold the flag for ${job.need} seconds`;
    default: return `Beat ${job.name}`;
  }
}
export function bonusText(job) {
  if (job.kind === 'last' || job.kind === 'boss') return 'Lose no more than one wall';
  if (job.kind === 'team') return 'Keep your buddy in the game';
  if (job.kind === 'wave') return 'Keep all four walls standing';
  return `Finish with ${Math.round(job.time * 0.2)} seconds left`;
}
/** Fish for a go. */
export function fishFor(job, { won, bonus, first }) {
  if (!won) return 4;
  return 8 + Math.ceil(job.id / 3) + (bonus ? 5 : 0) + (first ? 8 : 0) + (job.kind === 'boss' ? 4 : 0);
}
