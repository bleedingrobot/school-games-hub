/** Skybreak Protocol in the hub, on the school's `skybreak` server function (src/data/skybreak.ts). */
import { liveSkybreak } from '../../data/skybreak';
import { SkybreakGame } from './SkybreakGame';

export function SkybreakPlay() {
  return <SkybreakGame backend={liveSkybreak} />;
}
