/**
 * Every fixed line Magic Star Adventure shows and Bella can say (docs/MAGICSTAR-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/magicstar/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { HEROES_TO_UNLOCK, LEVEL_BONUS_PERCENT, STAR_POWER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, WORLDS } from '../../../shared/magicstar/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/magicstar/';

/** The opening words (while the game loads). */
export const OPENING = 'High in the sky, the floating islands are sparkling with magic stars.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Magic Star Adventure!', say: 'Welcome to Magic Star Adventure! Hop across the floating islands, collect stars, coins and gems, and reach the giant star at the end of each world.' },
  { title: 'Run and jump', say: 'Use the arrow buttons to run and the big button to jump. Hold it for a higher jump. The sparkle button does a quick dash.' },
  { title: 'Hearts and flags', say: 'Bounce on top of the jelly blobs. Bumping into one costs a heart. Touch a flag to save your place.' },
  { title: 'Maths moments', say: 'Star power, an extra heart, a level bonus and new heroes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off you hop!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `Hop across the floating islands and reach the giant star at the end of each world. There are ${WORLDS} worlds, and each one opens when you finish the one before.`,
  'On a tablet: the arrow buttons run, the big button jumps (hold it for a higher jump) and the sparkle button dashes.',
  'On a computer: the arrow keys or A and D run, Space or the up arrow jumps, E or Shift dashes, and Escape pauses.',
  'Collect stars, coins and gems. Find more stars for a better star rating at the end.',
  'Land on top of a jelly blob to bounce. Bumping into one costs a heart. Touch a flag to save your place.',
  `Star power! comes once a world. A right answer gives you every power-up at once for ${STAR_POWER_SECONDS} seconds.`,
  'After you lose a heart, Extra heart! comes once a world. A right answer gives you a heart back.',
  `When you finish a world, a bonus question pops up. A right answer adds ${LEVEL_BONUS_PERCENT}% to your score.`,
  `Explorer is ready to go. The other ${HEROES_TO_UNLOCK} heroes each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Magic Star Adventure by Ambuj Sharma, MIT licence.',
];
