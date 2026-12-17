/**
 * Sue's first-time tips (words.ts SUE): which a pupil has already had, from what they have done (the server keeps no separate
 * list for Bolt Brawlers). During a sitting the screens remember what they showed (useSeenKinds). Keys: `special`, `garage`,
 * `shop`, `gentle`.
 */
import { rivalRecord, type Progress } from '../../../shared/brawl/collection';
import { specialsOwned } from '../../../shared/brawl/garage';

export function hintsSeenFrom(p: Progress): string[] {
  return [
    ...(p.fights >= 2 ? ['special'] : []),
    ...(p.fights > 0 ? ['garage'] : []),
    ...(p.gear.armour > 1 || p.gear.core > 1 || p.gear.charger > 1 || specialsOwned(p.gear) > 1 || p.gear.paints.length > 1 ? ['shop'] : []),
    ...(rivalRecord(p, '1').wins > 0 ? ['block'] : []),
  ];
}
