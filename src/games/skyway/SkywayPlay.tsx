/** Monster Skyway in the hub, on the school's `skyway` server function (src/data/skyway.ts). */
import { liveSkyway } from '../../data/skyway';
import { SkywayGame } from './SkywayGame';

export function SkywayPlay() {
  return <SkywayGame backend={liveSkyway} />;
}
