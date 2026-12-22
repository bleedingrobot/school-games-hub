/**
 * Harvest Hollow's words for pupils (docs/HOLLOW-PLAN.md section 5): Grandma Hazel's guided first go and the status lines.
 * Fixed lines here are read aloud by Bella (voiceLines.ts); lines with numbers in them are only shown.
 */
import { RAIN_PER_RIGHT } from '../../../shared/hollow/config';

/** Grandma Hazel's guided first go: one thing at a time. */
export const GUIDE = [
  { id: 'harvest', say: 'Hello, dear! I’m Grandma Hazel. Your wheat is ripe. Tap a golden wheat plot to harvest it.' },
  { id: 'plant', say: 'Lovely! Now pick a seed at the bottom, then tap an empty plot to plant it.' },
  { id: 'rain', say: `Crops grow fastest in the rain. Tap the rain cloud and answer a question. Each right answer brings ${RAIN_PER_RIGHT} seconds of rain.` },
  { id: 'order', say: 'The townsfolk want your crops. Tap Orders to fill an order for coins.' },
] as const;
export type GuideStep = (typeof GUIDE)[number]['id'];

export const GUIDE_DONE = 'That’s farming! Answer for rain, grow your crops, and fill orders to grow your farm.';
export const SAY_DRY = 'The rain has stopped. Answer a question to bring more rain!';
export const SAY_LEVEL = 'Level up! Something new is ready on your farm.';
export const SAY_BUILT = 'Your new building is ready! Tap it to start making things.';
export const SAY_ORDER = 'Order filled! Thank you, dear.';
export const SAY_FULL_DAY = 'That’s all the questions for today. Your farm keeps growing. Come back tomorrow!';

/** Fix the Valley (docs/HOLLOW-PLAN.md section 7). */
export const SAY_VALLEY = 'Our valley needs you, dear! Bring crops and coins to fix up the old places. Each one helps your farm.';
export const SAY_PLACE = 'You did it! The whole valley is cheering for you!';
/** Friends, the golden book and the fair (section 7, stages 2 to 4). */
export const SAY_HEART = 'You earned a heart! Look in Friends for a new story.';
export const SAY_GOLD = 'Wow, a golden crop! It goes in your golden book.';
export const SAY_RIBBON = 'You won a ribbon at the harvest fair!';
