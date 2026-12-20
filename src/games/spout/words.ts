/**
 * Every fixed line Spout Town shows and Bella can say (docs/SPOUT-PLAN.md): Pip's welcome guide, the brick cart lines and
 * How to play (its numbers read from shared/spout/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_SHARE, OVERTIME_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/spout/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/spout/';

/** Pip the pūkeko's welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Spout Town!', say: 'Kia ora, I am Pip! You steer a magic spout. Drag, or use the mouse or arrow keys, to move it over the bare land.' },
  { title: 'Build what glows', say: 'Green plots fit your spout. Pass over them and they pop up out of the ground! Build lots to grow, then you can build houses, towers and even planes.' },
  { title: 'Maths moments', say: 'When the clock runs out, answer a maths question for extra time. After a round, answer for rent day bonus cash.' },
  { title: 'The shop', say: 'Spend your cash on upgrades. Every buy needs a right answer. A wrong answer keeps your cash safe.' },
];

export const GUIDE_DONE = 'Time to build!';

export const SAY_VISIT_DONE = 'Brick cart finished! Well done.';
export const SAY_WRONG = 'Good try! Look at the right answer, then have another go.';

/** The brick cart line beside the buttons. */
export const visitLine = (answered: number) => `Brick cart: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Brick cart finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer the spout: drag on a screen, or move the mouse, or use the arrow keys or W A S D.',
  'Green plots fit your spout. Pass over one and it is built. Each one gives cash and helps you grow.',
  'Grey plots are too big for now. Grow first, then come back.',
  'Build big enough and new maps open, from the suburb to the farm, the city, the harbour, the airport and space!',
  `When the clock runs out, answer a maths question for ${OVERTIME_SECONDS} more seconds.`,
  `After a round, tap Rent day and answer for ${BONUS_SHARE * 100} percent more cash.`,
  'In the shop, every upgrade needs a right answer. A wrong answer keeps your cash, so just try again.',
  'Use Dash, Sprinkle Burst and Mega Spout with the round buttons, or the keys 1, 2 and 3.',
  `A brick cart is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
