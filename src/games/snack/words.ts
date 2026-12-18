/**
 * Every fixed line Snack Hole shows and Bella can say (docs/SNACK-PLAN.md): the welcome guide, the snack stack lines and
 * How to play (its numbers read from shared/snack/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_SHARE, OVERTIME_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/snack/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/snack/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Snack Hole!', say: 'Welcome to Snack Hole! You are a hungry hole. Drag, or use the mouse or arrow keys, to roam the town.' },
  { title: 'Eat to grow', say: 'Swallow anything smaller than you. Eat lots to grow bigger, then you can eat cars, houses and even planes!' },
  { title: 'Maths moments', say: 'When the clock runs out, answer a maths question for extra time. After a round, answer for bonus cash.' },
  { title: 'The shop', say: 'Spend your cash on upgrades. Every buy needs a right answer. A wrong answer keeps your cash safe.' },
];

export const GUIDE_DONE = 'Time to get snacking!';

export const SAY_VISIT_DONE = 'Snack stack finished! Well done.';
export const SAY_WRONG = 'Good try! Look at the right answer, then have another go.';

/** The snack stack line beside the buttons. */
export const visitLine = (answered: number) => `Snack stack: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Snack stack finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer the hole: drag on a screen, or move the mouse, or use the arrow keys or W A S D.',
  'Swallow things smaller than your hole. Each one gives cash and helps you grow.',
  'Grow big enough and new maps open, from the suburb to the farm, the city, the harbour, the airport and space!',
  `When the clock runs out, answer a maths question for ${OVERTIME_SECONDS} more seconds.`,
  `After a round, tap Bonus bite and answer for ${BONUS_SHARE * 100} percent more cash.`,
  'In the shop, every upgrade needs a right answer. A wrong answer keeps your cash, so just try again.',
  'Use Dash, Vortex and Mega Mouth with the round buttons, or the keys 1, 2 and 3.',
  `A snack stack is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
