/** Kuma & Tora in the hub, on the school's shared two-player server function (src/data/duo.ts). */
import { liveDuo } from '../../data/duo';
import { KumaGame } from './KumaGame';

const backend = liveDuo('kuma');

export function KumaPlay() {
  return <KumaGame backend={backend} />;
}
