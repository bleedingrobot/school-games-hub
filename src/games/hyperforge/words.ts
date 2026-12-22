/**
 * Every fixed line Hyperforge shows and Bella can say (docs/HYPERFORGE-PLAN.md): the welcome guide, the maths set lines, the announcer's
 * calls, each champion's hello and How to play (its numbers read from shared/hyperforge/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { HYPER_SECONDS, NEW_RACES_A_DAY, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/hyperforge/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './engine/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/hyperforge/';

/** The opening words (while the game loads). */
export const OPENING = 'Warm up your craft. The Star Cups are waiting.';

/** What the announcer calls out in a race and what each champion says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Hyperforge!', say: 'Welcome to Hyperforge! Race through loops and over jumps, and win five Star Cups.' },
  { title: 'You just steer', say: 'Your craft flies by itself. You steer it with your thumb or the arrow keys.' },
  { title: 'Draw your own track', say: 'Draw one big line in My tracks and it turns into a real racetrack. Add loops and jumps, then race on it!' },
  { title: 'Maths moments', say: 'A Hyper boost, gold stars and new craft each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s race!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Your craft flies by itself. Steer with your thumb, or the left and right arrow keys.',
  'You have three boosts. Use one on a straight with Space or the flame button.',
  'In a tight bend, hold Shift or the Drift button while you steer. You turn tighter, and your boosts fill up.',
  'Fly over yellow arrows to go faster and green strips to fix your shields. Pick up the gold sparks.',
  'Bumping the walls uses up your shields.',
  'There are five Star Cups with four races each. For the last race you draw a track for the champion, then try to beat them on it.',
  'Each race has three stars: finish in the top three, win it, and answer right for the gold star.',
  `The first three races are ready now. After that, ${NEW_RACES_A_DAY === 1 ? 'one new race opens' : `${NEW_RACES_A_DAY} new races open`} each day. You can race the others again any time.`,
  'In My tracks, draw a line and tap pieces to add them. Slide a piece to move it, or tap it to take it off.',
  'Spend your sparks on upgrades to make every craft faster and tougher.',
  `A Hyper boost comes once a race. A right answer makes you super fast for ${HYPER_SECONDS} seconds, and nothing can stop you.`,
  'If your shields run out, a right answer gives them back, once a race.',
  `Stars unlock ${PRIZES_TO_WIN} new craft and paints. Each one needs a right answer to win it.`,
  'In a Time trial you race the clock, and everyone has the same craft. Can you beat your best lap?',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Hyperforge by rickey1990, MIT licence.',
];
