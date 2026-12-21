/** Moon Touchdown in the hub, on the school's `moon` server function (src/data/moon.ts). */
import { liveMoon } from '../../data/moon';
import { MoonGame } from './MoonGame';

export function MoonPlay() {
  return <MoonGame backend={liveMoon} />;
}
