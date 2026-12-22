/** Clay Brigade in the hub, on the school's `clay` server function (src/data/clay.ts). */
import { liveClay } from '../../data/clay';
import { ClayGame } from './ClayGame';

export function ClayPlay() {
  return <ClayGame backend={liveClay} />;
}
