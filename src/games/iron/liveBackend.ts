/** Iron Thunder talking to the school's `iron` server function (docs/IRON-PLAN.md, section 6). */
import { askGameFunction } from '../../lib/gameFunction';
import { fromPost } from './backend';

export const liveIron = fromPost(async (body) => {
  return askGameFunction('iron', body, 'The race track couldn’t be reached. Check the internet and try again.', 15_000);
});
