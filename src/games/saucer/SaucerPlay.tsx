/** Saucer Snatch in the hub, on the school's `saucer` server function (src/data/saucer.ts). */
import { liveSaucer } from '../../data/saucer';
import { SaucerGame } from './SaucerGame';

export function SaucerPlay() {
  return <SaucerGame backend={liveSaucer} />;
}
