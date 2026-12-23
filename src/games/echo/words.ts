/**
 * Every fixed line Echo Cave shows and Bella can say (docs/ECHO-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/echo/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { FIRST_CAVES, FRIENDS_TO_WIN, LEVELS, GLOW_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/echo/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/echo/';

/** The opening words (while the game loads). */
export const OPENING = 'Shh! The Grumps are asleep in here.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Echo Cave!', say: 'This is Pip, a baby bat. The cave is very dark. Help Pip find the way out to the moonlight!' },
  { title: 'Squeak to see', say: 'Tap to squeak. The sound lights up the walls for a moment. Hold for a bigger squeak. Drag to walk.' },
  { title: 'Shh, the Grumps!', say: 'Grumps are big and fluffy. A squeak wakes them, and they walk to the sound. If a Grump hugs you, you go back to the start.' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: firefly trails, Glow Berries, new bat friends and more. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off you go. Squeak!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (src/games/echo/cave/js/, say). */
export const CALLS: readonly string[] = [
  'You found the way out!', 'You found the gem!', 'You found a lost pup!', 'The pup is home!', 'The stone door is open!', 'You are glowing!',
  'Follow the fireflies!', 'A new bat friend!', 'The moon is up. Go!', 'The moon is back!', 'The moon went down. What a run!', 'You reached the moonlight!',
];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} caves in 6 places. Find the way out to the moonlight in each one.`,
  'On a tablet or phone: drag anywhere to walk. Tap to squeak, or hold for a bigger squeak. You can walk with one finger and squeak with another.',
  'On a computer: arrow keys walk. Press the space bar to squeak, and hold it for a bigger squeak. You can use the mouse too.',
  'A squeak lights up what it touches, and it bounces off the walls.',
  'A squeak also wakes the Grumps it touches. They walk to the last sound they heard, look around, and go back to bed.',
  'If a Grump hugs you, you go back to the start of the cave.',
  'Each cave has 3 stars: one for the way out, one for the hidden gem, and one for using only a few squeaks.',
  'Some caves have a lost pup. Wake it with a squeak, then lead it out with you.',
  `The first ${FIRST_CAVES} caves are open on day one. After that, ${NEW_LEVELS_A_DAY} new ones open each day.`,
  'Moon Run opens after cave 4. How many caves can you get through before the moon goes down?',
  'Fireflies buy new squeaks with their own colours and sounds.',
  'A firefly trail shows you the way. It needs a right answer.',
  `A Glow Berry lights up the cave around you for ${GLOW_SECONDS} seconds, once a cave. It needs a right answer.`,
  'You can bring back the moon once in each Moon Run. It needs a right answer.',
  `There are ${FRIENDS_TO_WIN} more bat friends. Each one opens after a cave and needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
