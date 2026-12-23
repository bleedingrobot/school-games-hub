/** Shadow Shift in the hub, on the school's `shadow` server function (src/data/shadow.ts). */
import { liveShadow } from '../../data/shadow';
import { ShadowGame } from './ShadowGame';

export function ShadowPlay() {
  return <ShadowGame backend={liveShadow} />;
}
