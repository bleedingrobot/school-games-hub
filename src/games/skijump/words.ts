/**
 * Every fixed line Extreme Ski Jumping shows and Bella can say (docs/SKIJUMP-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/skijump/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { NEW_HILLS_A_DAY, SKIS_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/skijump/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/skijump/';

/** The opening words (while the game loads). */
export const OPENING = 'Clip on your skis. The snow is perfect today.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Extreme Ski Jumping!', say: 'Welcome to Extreme Ski Jumping! Start on a tiny bump and work your way up to a five kilometre jump in space.' },
  { title: 'Hold, then let go', say: 'Hold the big button to zoom down the ramp. Let go right at the edge to jump.' },
  { title: 'Tilt and land', say: 'In the air, slide your finger or move the mouse up and down to keep your skis in the green. Tap LAND when the ring closes.' },
  { title: 'Maths moments', say: 'Rocket wax, saving a fall, gold stars and new skis each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s jump!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Hold the big button, the mouse button or the space bar to go down the ramp. Let go when the dot is in the gold.',
  'In the air, keep your skis in the green. Slide your finger, move the mouse, or use the up and down arrow keys.',
  'Tap LAND when the ring closes. The closer you time it, the better the landing.',
  'You get three jumps on each hill. Land past the gold line on one of them to clear it.',
  'The fourth hill in each place is a cup. Your three jumps are added up. Come first, second or third to go through.',
  'Each hill has three stars: clear it, reach its goal, and answer right for the gold star.',
  `The first three hills are ready now. After that, ${NEW_HILLS_A_DAY === 1 ? 'one new hill' : `${NEW_HILLS_A_DAY} new hills`} can be cleared each day. You can jump on the others again any time.`,
  'Rocket wax comes once a go. A right answer makes you faster on every ramp in that go.',
  'If you fall over, a right answer can save the landing, once a go.',
  `Stars unlock ${SKIS_TO_WIN} new pairs of skis. Each one needs a right answer to win it.`,
  'In Endless Hills each hill is longer than the last. Miss three times and the run is over.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Extreme Ski Jumping by djancz, MIT licence.',
];
