/**
 * Every fixed line Toybox Crew shows and Bella can say (docs/TOYBOX-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/toybox/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { JOBS_ON_BOARD, LOOKS_TO_WIN, NEW_JOBS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/toybox/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/toybox/';

/** The opening words (while the game loads). */
export const OPENING = 'Hard hats on. The crew is waiting.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Toybox Crew!', say: 'Welcome to Toybox Crew! These tiny builders love to stack blocks. You are the big helping hand.' },
  { title: 'Drag to help', say: 'Drag a block to a bright outline and let go. It clicks into place. Drag empty ground to look around.' },
  { title: 'So many jobs', say: 'Build castles, smash towers, push dominoes, drive the crane and shoo cheeky gulls. Win stars and bolts.' },
  { title: 'Maths moments', say: 'Power tea, another chance, gold stars, new looks and double bolts each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s build!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag blocks, builders and the iron ball with your finger or the mouse. Drag empty ground to look around. Pinch or scroll to zoom.',
  'Build jobs: drag blocks to the bright outlines and help the crew finish before the clock runs out.',
  'Domino jobs: fill every gap, then push. Smash jobs: pull the iron ball back, aim and let go.',
  'Crane jobs: tap to drop the slab. Straight on top is perfect. Gull jobs: tap the gulls before they fly off with your blocks.',
  `Job Board has ${JOBS_ON_BOARD} jobs. Each job has three stars: finish it, reach its bonus goal, and answer right for the gold star.`,
  `The first three jobs are open now. After that, ${NEW_JOBS_A_DAY === 1 ? 'one new job' : `${NEW_JOBS_A_DAY} new jobs`} can be finished each day. You can play the others again any time.`,
  'If you miss a job, it gets a little easier next time.',
  'Sky High and Free Play are always open. How tall can your tower go?',
  `Bolts buy new looks. There are ${LOOKS_TO_WIN} hats and block paints to win, and each one needs a right answer.`,
  'Power tea comes once a go. A right answer gives you a big burst of help.',
  'If a go ends too soon, a right answer gives you another chance, once a go.',
  'At the end of a go, a right answer can double your bolts.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Crew by Beniamin Dan, MIT licence.',
];
