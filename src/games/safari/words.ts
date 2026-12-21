/**
 * Every fixed line Snap Safari shows around the jigsaw and Bella can say (docs/SAFARI-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/safari/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { HELPER_PIECES, NEW_ANIMALS_A_DAY, NZ_ANIMALS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/safari/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/safari/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Snap Safari!', say: 'Welcome to Snap Safari! Build an animal piece by piece, and watch it come alive.' },
  { title: 'Pieces', say: 'Drag each piece to its place on the animal. Or tap a piece, then tap where it goes.' },
  { title: 'Stars', say: 'Finish an animal for a star. Easy, Medium and Hard each give their own star.' },
  { title: 'Maths moments', say: 'Answer a maths question to use the Helper, to make a star gold, or to unlock a New Zealand animal.' },
];

export const GUIDE_DONE = 'Let’s build!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick an animal and how many pieces: Easy, Medium or Hard.',
  'Drag each piece to its place on the animal. Or tap a piece, then tap where it goes.',
  'When the last piece goes in, the animal comes alive and runs, hops, flies or swims away.',
  'Finish an animal for a star. Each animal has an Easy, a Medium and a Hard star.',
  `Stuck? Tap Helper once a puzzle: a right answer puts ${HELPER_PIECES} pieces in place for you.`,
  'After you finish, try for a gold star: a right answer makes that star gold.',
  `You can finish ${NEW_ANIMALS_A_DAY} new animal a day. Build the animals you have already finished as often as you like, at any level.`,
  `There are ${NZ_ANIMALS} New Zealand animals to unlock, from the kiwi to the Hector’s dolphin. Each needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
