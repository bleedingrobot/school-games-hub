/**
 * Every fixed line KleptoKitty shows and Bella can say (docs/KLEPTO-PLAN.md): the welcome guide, the heist lines and
 * How to play (its numbers read from shared/klepto/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { CLOCK_SECONDS, LEVEL_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/klepto/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/klepto/';

/** The original game's opening words (its Info screen). */
export const RHYME = 'If a black cat crosses your path, count your diamonds, for they may vanish by dawn.';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to KleptoKitty!', say: 'Welcome to KleptoKitty! You are a sneaky cat burglar. Swipe, or use the arrow keys, to slide through the mansion.' },
  { title: 'Slide, grab, escape', say: 'The cat slides until it hits a wall. Find the key, grab the loot, then escape through the door.' },
  { title: 'Watch out!', say: 'Do not let the guard dogs see you. Stay out of red lasers and away from spikes.' },
  { title: 'Maths moments', say: 'Caught? Answer a maths question for a second chance. Out of time? Answer for extra time. After a mansion, crack the safe for double loot.' },
];

export const GUIDE_DONE = 'Time for a heist!';

export const SAY_VISIT_DONE = 'Heist finished! Well done.';
export const SAY_WRONG = 'Good try! Look at the right answer, then have another go.';

/** The heist line beside the buttons. */
export const visitLine = (answered: number) => `Heist: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Heist finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Swipe on a screen, drag with the mouse, or use the arrow keys or W A S D. The cat slides until it hits a wall.',
  'Find the key, grab the loot, then escape through the door. Without the key the door stays locked.',
  'Guard dogs shine a torch ahead. If one sees you, it chases you. Red lasers and floor spikes stop you too.',
  `You have ${LEVEL_SECONDS} seconds in each mansion.`,
  'Caught, zapped or spiked? Answer a maths question for a second chance from your last stop.',
  `Out of time? Answer a maths question for ${CLOCK_SECONDS} more seconds.`,
  'After each mansion, crack the safe: a right answer doubles the diamonds from that mansion.',
  'Spend diamonds on hats in the Wardrobe. Every buy needs a right answer. A wrong answer keeps your diamonds.',
  'Earn stars: one for escaping, one for all the loot, one for escaping in 20 seconds or less.',
  'Escape all seven mansions to open the night heists: a new mansion every night.',
  `A heist is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
