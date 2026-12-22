/** Tornado Simulator in the hub, on the school's `tornado` server function (src/data/tornado.ts). */
import { liveTornado } from '../../data/tornado';
import { TornadoGame } from './TornadoGame';

export function TornadoPlay() {
  return <TornadoGame backend={liveTornado} />;
}
