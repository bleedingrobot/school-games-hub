/** Echo Cave in the hub, on the school's `echo` server function (src/data/echo.ts). */
import { liveEcho } from '../../data/echo';
import { EchoGame } from './EchoGame';

export function EchoPlay() {
  return <EchoGame backend={liveEcho} />;
}
