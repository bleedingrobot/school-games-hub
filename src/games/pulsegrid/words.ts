/**
 * Every fixed line Pulse Grid shows around the game and Bella can say (docs/PULSEGRID-PLAN.md): the welcome guide, the maths
 * set lines and How to play (numbers from shared/pulsegrid/config.ts). The screens use these words and voiceLines.ts builds
 * the clip list from them, so text and clips can't drift. Maths questions are never read aloud here (the question pop-up
 * has its own Hear it).
 */
import { SONGS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pulsegrid/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/pulsegrid/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Pulse Grid!', say: 'Welcome to Pulse Grid! Tap along to the music and hit every note.' },
  { title: 'Tap on the line', say: 'Notes slide down the lanes. Tap a lane just as its note reaches the white line.' },
  { title: 'Pick how hard', say: 'Easy has two big lanes and slow notes. Medium, Hard and Expert have four lanes.' },
  { title: 'Stars', say: 'Finish a song to earn stars. Spend them in the Star Shop on new skies and note shapes.' },
  { title: 'Maths moments', say: 'Out of life? Answer a maths question to keep going. Right answers also double your stars and buy things in the shop.' },
];

export const GUIDE_DONE = 'Let’s dance!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Notes slide down the lanes. Tap a lane just as its note reaches the white line. You can use the keys D, F, J and K, or the arrow keys, too.',
  'Easy has two big lanes and slow notes. Medium, Hard and Expert have four lanes and faster songs.',
  `You can play ${SONGS_A_DAY} songs a day. Come back tomorrow for more.`,
  'Long notes are bars. Hold the lane down until the bar ends.',
  'Hit notes in a row for a combo. A long combo scores much more.',
  'Misses drain your life bar. When it runs out, answer a maths question to keep going, once a song.',
  'Finish a song to earn stars. On the results card, answer a maths question to double them.',
  'Spend stars in the Star Shop on new skies and note shapes. Every buy needs a right answer.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
