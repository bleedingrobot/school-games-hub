/** Menagerie in the hub, on the school's `menagerie` server function (src/data/menagerie.ts). */
import { liveMenagerie } from '../../data/menagerie';
import { MenagerieGame } from './MenagerieGame';

export function MenageriePlay() {
  return <MenagerieGame backend={liveMenagerie} />;
}
