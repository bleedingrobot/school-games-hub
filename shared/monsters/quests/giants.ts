/**
 * The three sleeping giants (docs/MONSTERS-QUESTS-PLAN.md section 4). Each lies across the path to a
 * bonus area. Make its wake-up item at the Tinker, wake it, and battle it (it doesn't count towards
 * the 12 a day). Win or catch it and the way is open for good; run or lose and it dozes off again.
 */
import { makeMonster, type Monster } from '../rules';
import type { QuestSave } from './types';

export interface Giant {
  id: string;
  /** The giant's form you battle, and its level (the area it hangs off). */
  species: string;
  level: number;
  /** The map it sleeps on, and the bonus area it blocks. Q.4 places it on the map. */
  map: string;
  /** The bonus area it blocks (the Star Keeper blocks none: it is the end). */
  opens?: string;
  /** The badge you need before it can be woken (the bonus area's monsters suit that level). */
  badge: string;
  /** The flag the Tinker sets when its item is made, and the item's name. */
  item: string;
  itemName: string;
  /** What it says while asleep. */
  asleep: string;
  /** Where its item comes from: the Tinker in Harbour Town (Earth), the alien market in Crater Landing, or a quest. */
  from?: 'market' | 'quest';
  /** A space giant on Planet Numora (alien world plan AW.5). */
  space?: true;
}

export const GIANTS: readonly Giant[] = [
  { id: 'snorumble', species: 'dozepebble-2', level: 24, map: 'fire-mountain', opens: 'steam-valley', badge: 'fire', item: 'made:warm-whistle', itemName: 'Warm whistle', asleep: 'A huge stony monster is fast asleep across the path. It is snoring warm air. Maybe a warm sound would wake it?' },
  { id: 'drowsea', species: 'napsea-2', level: 18, map: 'shell-beach', opens: 'lagoon-isle', badge: 'water', item: 'made:tide-bell', itemName: 'Tide bell', asleep: 'A giant sea monster is dozing in the cave mouth, rocking with the waves. A bell like the tide might stir it.' },
  { id: 'yawnberg', species: 'blinkberg-2', level: 30, map: 'snowy-peaks', opens: 'aurora-hollow', badge: 'ice', item: 'made:frost-horn', itemName: 'Frost horn', asleep: 'An enormous icy monster is sleeping in the pass. Its yawns are freezing! A horn as cold as ice might wake it.' },
  // Planet Numora (alien world plan AW.5): three sleeping space giants, woken with things from the alien market,
  // and the Star Keeper, the planet's legend, woken by the moonlight Zib's family keeps (quest "moonlight").
  { id: 'gloopzilla', species: 'gloopling-2', level: 54, map: 'wobble-swamp', opens: 'jelly-caves', badge: 'goo', item: 'made:jelly-drum', itemName: 'Jelly drum', from: 'market', space: true, asleep: 'A gigantic jelly monster is snoring across the way east. Every snore makes it wobble. A good loud drum might wake it!' },
  { id: 'prismaw', species: 'prismite-2', level: 58, map: 'crystal-canyons', opens: 'mirror-maze', badge: 'crystal', item: 'made:crystal-chime', itemName: 'Crystal chime', from: 'market', space: true, asleep: 'A huge crystal monster is asleep in the canyon mouth. Light sparkles off it as it breathes. A ringing chime might wake it.' },
  { id: 'snoozar', species: 'snoozlet-2', level: 68, map: 'dark-side', opens: 'moon-crater', badge: 'void', item: 'made:moon-horn', itemName: 'Moon horn', from: 'market', space: true, asleep: 'Something enormous and dark is sleeping across the path east. You can only see it when your lantern swings past. A big horn might wake it.' },
  { id: 'starkeeper', species: 'starkeeper-1', level: 70, map: 'keeper-hall', badge: 'void', item: 'moonlight', itemName: 'moonlight', from: 'quest', space: true, asleep: 'The Star Keeper floats in the middle of the hall, eyes closed, holding the two dark moons. It is waiting for the moonlight.' },
];

export const giantById = (id: string) => GIANTS.find((g) => g.id === id);

/** Where to get a giant's wake-up item, in words. */
export const wakeItemWhere = (g: Giant) =>
  g.from === 'quest' ? 'Zib’s family keeps the moonlight. Beat Zib one last time at the Moon altar here.'
    : g.from === 'market' ? `Market keeper Vex in Crater Landing sells a ${g.itemName} for Star bits.`
    : `The Tinker in Harbour Town could make a ${g.itemName}.`;

export const isAwake = (q: QuestSave, g: Giant) => q.flags.includes(`woke:${g.id}`);

/** Can this giant be woken now: badge held, item made, still asleep. */
export function canWake(q: QuestSave, g: Giant, badges: readonly string[]): boolean {
  return !isAwake(q, g) && badges.includes(g.badge) && q.flags.includes(g.item);
}

/** The giant you battle once it wakes. */
export const giantFoe = (g: Giant): Monster => makeMonster(g.species, g.level);

/** After the giant battle: winning or catching opens the way. */
export function afterGiant(q: QuestSave, g: Giant, outcome: 'won' | 'caught' | 'lost' | 'ran'): QuestSave {
  if ((outcome !== 'won' && outcome !== 'caught') || isAwake(q, g)) return q;
  return { ...q, flags: [...q.flags, `woke:${g.id}`] };
}
