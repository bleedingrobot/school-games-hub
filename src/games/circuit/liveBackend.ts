/** Circuit Racer talking to the school's `circuit` server function (docs/CIRCUIT-PLAN.md, section 8). */
import { askGameFunction } from '../../lib/gameFunction';
import { fromPost } from './backend';

export const liveCircuit = fromPost(async (body) => {
  return askGameFunction('circuit', body, 'The circuit couldn’t be reached. Check the internet and try again.', 15_000);
});
