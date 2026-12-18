/** Snack Hole in the hub, on the school's `snack` server function (src/data/snack.ts). */
import { liveSnack } from '../../data/snack';
import { SnackGame } from './SnackGame';

export function SnackPlay() {
  return <SnackGame backend={liveSnack} />;
}
