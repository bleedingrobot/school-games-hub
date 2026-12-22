/**
 * Every fixed line Toybox Crew shows and Bella can say (docs/TOYBOX-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/toybox/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { LOOKS_TO_WIN, NEW_JOBS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/toybox/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/toybox/';

/** The opening words (while the game loads). */
export const OPENING = 'Open wide. The sweets are waiting.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Toybox Crew!', say: 'Welcome to Toybox Crew! You are a little round candy on a tray full of sweets. Eat up and grow big.' },
  { title: 'Steer and munch', say: 'Steer with the mouse, your finger or the arrow keys. Your mouth toyboxs by itself.' },
  { title: 'Dash and tongue', say: 'Tap Toybox Crew! or press space to dash with a bigger toybox. Tap Tongue or press E to pull a candy to you.' },
  { title: 'Maths moments', say: 'A sugar rush, coming back, gold stars, new looks and double sugar each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s eat!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Steer with the mouse, your finger, or the arrow or WASD keys. Your mouth toyboxs by itself.',
  'Tap Toybox Crew! or press space to dash. Tap Tongue or press E to pull a candy in.',
  'A green outline means you can swallow it whole. A red outline with a ! mark means it can swallow you.',
  'Hedgehogs prick from behind, so toybox them on the face. Toybox Crew a cake on its cherry.',
  'Job Board has 20 trays. Each tray has three stars: clear it, reach its bonus goal, and answer right for the gold star.',
  `The first three trays are open now. After that, ${NEW_JOBS_A_DAY === 1 ? 'one new tray' : `${NEW_JOBS_A_DAY} new trays`} can be cleared each day. You can play the others again any time.`,
  'Free Play, 3 Minutes and Candy of the Day are always open.',
  `Sugar buys new looks. There are ${LOOKS_TO_WIN} to win, and each one needs a right answer.`,
  'A sugar rush comes once a go. A right answer makes you faster, with a shield and a magnet.',
  'If you are eaten in Free Play, a right answer brings you back as big as you were, once a go.',
  'At the end of a go, a right answer can double your sugar.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on BITE.io by Antropos7, MIT licence.',
];
