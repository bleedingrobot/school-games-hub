/**
 * Every fixed line Snowdrift Valley shows around the valley and Bella can say (docs/SNOWDRIFT-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/snowdrift/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { FLAKE_COINS, GIFT_BONUS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/snowdrift/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/snowdrift/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Snowdrift Valley!', say: 'Welcome to Snowdrift Valley! A cozy snowy town full of penguin friends, ready for Christmas.' },
  { title: 'Waddle', say: 'Use the stick, the arrow keys, or tap the snow to waddle. Jump, then hold jump to glide on your scarf.' },
  { title: 'Things to do', say: 'Belly slide down the Summit Chute, fish through the ice, brew cocoa in the café, and roll giant snowballs.' },
  { title: 'Hidden gifts', say: 'Fifteen gifts are hidden around the valley. Your little Snowpuff pet points when one is near.' },
  { title: 'Maths moments', say: 'Found a gift? Answer a maths question for bonus coins. You can also double a fish, catch the lucky snowflake, and get Outfitter deals.' },
];

export const GUIDE_DONE = 'Have fun in the snow!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Waddle with the stick or the arrow keys, or tap the snow to walk there. Drag the screen to look around.',
  'Tap Jump, then hold it in the air to glide on your scarf. Tap Slide to belly slide down the hills.',
  'Walk up to a friend, a fishing hole or the café counter and tap the action button to talk, fish or brew.',
  'Fifteen gifts are hidden around the valley. Your Snowpuff pet points at gifts that are close by.',
  `When you find a gift, answer a maths question right for ${GIFT_BONUS} more coins.`,
  'After you catch a fish, tap Double coins and answer right to double what it is worth.',
  `Tap the lucky snowflake when it sparkles: a right answer gives ${FLAKE_COINS} coins. It comes back after a while.`,
  'At the Town Outfitter, try the deal: a right answer gets that item for half price.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
