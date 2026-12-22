/** Hyper Ping Pong in the hub, on the school's `pingpong` server function (src/data/pingpong.ts). */
import { livePingPong } from '../../data/pingpong';
import { PingPongGame } from './PingPongGame';

export function PingPongPlay() {
  return <PingPongGame backend={livePingPong} />;
}
