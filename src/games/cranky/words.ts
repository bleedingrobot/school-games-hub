/**
 * Every fixed line Cranky Coop shows around the farmyard and Bella can say (docs/CRANKY-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/cranky/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_PERCENT, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/cranky/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/cranky/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Cranky Coop!', say: 'Welcome to Cranky Coop! The raccoons ate every egg in the henhouse, and the hens are very cranky about it.' },
  { title: 'Fling', say: 'Drag the hen back from the slingshot, aim, and let go. Knock the forts down to send every raccoon running.' },
  { title: 'Powers', say: 'Tap while a hen is flying to use her power. Zippy dashes, Big Bertha goes boom, and the Triplets split into three.' },
  { title: 'Stars', say: 'Clear a level with hens to spare for more stars. Stars unlock new hats for your hens.' },
  { title: 'Maths moments', say: 'Out of hens? Answer a maths question for a spare hen. You can also win bonus hens, an egg bonus, and new hats.' },
];

export const GUIDE_DONE = 'Fling away!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `You can clear ${NEW_LEVELS_A_DAY} new levels a day. Replay the levels you have already cleared as often as you like.`,
  'Drag the hen back from the slingshot, aim, and let go. The dotted line shows where she will fly.',
  'Knock down the wood, glass and stone forts. Every raccoon must run away to clear the level.',
  'Tap while a hen is flying to use her power. Zippy dashes, Big Bertha goes boom, and the Triplets split into three.',
  'Hens you did not need give bonus points at the end. More points means more stars.',
  'Stars unlock new hats. The first time your hens wear a new hat, answer a maths question to try it.',
  'Out of hens with raccoons left? Answer a maths question right for a spare hen, once a level.',
  'Tap the bonus hen button during a level: a right answer adds a power hen to your line, once a level.',
  `After you clear a level, try the egg bonus: a right answer adds ${BONUS_PERCENT} percent to your score.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
