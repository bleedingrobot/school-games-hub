/**
 * Every fixed line Mini Golf shows around the course and Bella can say (docs/GOLF-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/golf/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { ROUNDS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/golf/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/golf/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Mini Golf!', say: 'Welcome to Mini Golf! Nine little holes, and one golf ball. Can you get it in the cup?' },
  { title: 'Putt', say: 'Drag back from the ball, like pulling a catapult. The further you pull, the harder you hit. Let go to putt.' },
  { title: 'Par', say: 'Par is how many strokes a good player takes. Water costs one extra stroke, and sand slows the ball down.' },
  { title: 'Maths moments', say: 'Answer a maths question to see a putt line, to take back a stroke with a mulligan, or to win a new golf ball.' },
];

export const GUIDE_DONE = 'Fore! Off you go.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag back from the ball to aim. The further you pull, the harder you hit. Let go to putt. Arrow keys and the space bar work too.',
  'Get the ball in the cup in as few strokes as you can. Par is how many a good player takes.',
  'Water costs one extra stroke and puts the ball back. Sand slows it down. Bumps and hills bend the ball, so read the green.',
  'Too fast and the ball jumps over the cup. A gentle putt drops in.',
  'Putt line: answer a maths question to see where this putt will roll.',
  'Mulligan: answer a maths question to take your last stroke back. One mulligan a hole.',
  'Ball: pick a coloured golf ball. A new one needs a right answer the first time, then it’s yours.',
  `You can play ${ROUNDS_A_DAY} rounds a day. Come back tomorrow for more.`,
  'Back to tee puts the ball back at the start of the hole. Your strokes still count.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
