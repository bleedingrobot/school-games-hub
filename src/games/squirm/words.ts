/**
 * Every fixed line Squirm shows around the garden and Bella can say (docs/SQUIRM-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/squirm/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { BONUS_SEEDS, CHAPTERS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/squirm/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/squirm/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Squirm!', say: 'Welcome to Squirm! Help a little worm crawl home through a cosy garden.' },
  { title: 'Crawl', say: 'Swipe, tap next to the worm, or use the arrow keys to crawl one square at a time.' },
  { title: 'The burrow', say: 'Touch every flag, then crawl into the burrow. The worm must be exactly the length on its sign. Snacks make it longer or shorter.' },
  { title: 'Stuck?', say: 'Undo takes a move back. Hint shows the next move, using a hint seed. Out of seeds? Answer a maths question for a hint.' },
  { title: 'Maths moments', say: 'Win a patch, then answer a maths question for bonus seeds. Open a garden gate to each new chapter, and try on new hats with a right answer.' },
];

export const GUIDE_DONE = 'Off you wiggle!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Swipe, tap a square next to the worm, or use the arrow keys to crawl. The worm keeps its length and can’t crawl back into itself.',
  'Touch every flag, then crawl into the burrow at exactly the length on its sign. Snacks make the worm longer or shorter.',
  'Finish a patch in the fewest moves, called par, for three stars. Each chapter brings something new, like keys, tunnels, rain and snails.',
  'Undo takes back a move. Hold Undo to start the patch again.',
  'A hint shows the next move and uses one hint seed. Out of seeds? Answer a maths question for a free hint.',
  `After every win, try the bonus: a right answer grows ${BONUS_SEEDS} hint seeds.`,
  `Each new chapter has a garden gate. Answer a maths question to open it. ${CHAPTERS_A_DAY === 1 ? 'One new chapter opens each day.' : `${CHAPTERS_A_DAY} new chapters open each day.`}`,
  'The daily patch and the meadow are always open, and they grow hint seeds too.',
  'Earn hats, colours, patterns and extras for the wardrobe. The first time you wear one, answer a maths question to try it on.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
