/**
 * Every fixed line Iron Stride shows and Bella can say (docs/STRIDE-PLAN.md): the welcome guide, the maths set lines, the game's
 * calls, Grandad Cog's orders, each boss's hello and How to play (its numbers read from shared/stride/config.ts). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud
 * here (the question pop-up has its own Hear it).
 */
import { NEW_MISSIONS_A_DAY, OVERDRIVE_SECONDS, PRIZES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/stride/config';
// @ts-expect-error the game's own list of calls, a plain script with no types
import { ALL_LINES } from './mech/js/lines.js';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/stride/';

/** The opening words (while the game loads). */
export const OPENING = 'Warm up the engine. Grandad Cog is calling.';

/** What is called out in a mission, and what Grandad Cog or a boss says before one (the game asks for one to be read). */
export const CALL_LINES = ALL_LINES as readonly string[];

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Iron Stride!', say: 'Welcome to Iron Stride! You drive a giant walking mech, and the naughty robots have taken over. Let’s stop them!' },
  { title: 'Walk and look', say: 'On a tablet, your left thumb walks and your right thumb looks round. On a computer, walk with W A S D and turn with the arrow keys or the mouse.' },
  { title: 'Lasers and rockets', say: 'Hold the laser button to zap, but let it cool down. Hold the rocket button to lock on, then let go to fire.' },
  { title: 'Maths moments', say: 'Overdrive, an emergency repair, gold stars and new looks each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s stride!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'On a tablet, slide your left thumb to walk and your right thumb to look round. Hold the big button for the laser, and the rocket button to lock on.',
  'On a computer, W A S D walks, the left and right arrow keys turn, and the mouse aims. Space is the laser, F is the rockets, and V changes the view.',
  'Lasers make your mech hot. Let it cool, or walk through water to cool down faster.',
  'Coloured lights fill you up. Green is armour, orange is rockets and blue cools you down.',
  'Follow the yellow arrow. It always points at the next thing to do.',
  'There are 20 missions in five places, and a robot boss at the end of each place. Lasers bounce off a bubble, so use rockets.',
  'When the ground turns red, a boss is about to stomp. Get back!',
  'Everyone in the game is a robot. They fall to bits, and the bits go back to the workshop.',
  'Five golden cogs are hidden in every place. Golden robots run away, but they are worth lots of cogs.',
  'Each mission has three stars: finish it, finish with half your armour left, and answer right for the gold star.',
  `The first three missions are ready now. After that, ${NEW_MISSIONS_A_DAY === 1 ? 'one new mission opens' : `${NEW_MISSIONS_A_DAY} new missions open`} each day. You can play the others again any time.`,
  'In a Robot Rush the robots keep coming, wave after wave. How long can you last?',
  'Spend your cogs in the Workshop to make your mech better.',
  `Overdrive comes once a mission. A right answer gives you ${OVERDRIVE_SECONDS} seconds of super lasers that never get hot.`,
  'If your mech is knocked out, a right answer mends it on the spot, once a mission.',
  `Stars unlock ${PRIZES_TO_WIN} new paints, lasers and hats. Each one needs a right answer to win it.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Iron Stride by Ron Sissons, MIT licence.',
];
