/**
 * Every fixed line Cozy Island shows and Bella can say (docs/COZY-PLAN.md): the welcome guide, the visit lines and How to
 * play (its numbers read from shared/cozy/config.ts). The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/cozy/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/cozy/';

/** The welcome guide, one card at a time (first visit, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Cozy Island!', say: 'Welcome to Cozy Island! This is Mochi the cat. Tap a glowing spot to try something.' },
  { title: 'Maths moments', say: 'When a fish bites, a plant is ripe, a dish is cooking or a bird lands, answer a maths question.' },
  { title: 'Right answers', say: 'A right answer lands the fish, picks the plant, finishes the dish or snaps the photo.' },
  { title: 'Take a break', say: 'Tea and the sunset are calm breaks. There is no maths there, just breathe and rest.' },
];

export const GUIDE_DONE = 'Have fun on the island!';

export const SAY_VISIT_DONE = 'Visit finished! Well done.';
export const SAY_WRONG = 'Good try! Look at the right answer, then have another go.';

/** The visit line on the top bar. */
export const visitLine = (answered: number) => `Visit: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Visit finished! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap a glowing spot on the island (or the buttons) to go fishing, gardening, birdwatching or cooking.',
  'Fishing: tap to cast, wait for a real bite, then reel it in. Answer the maths question to land your fish.',
  'Garden: plant a seed and water it. Plants keep growing while you are away. Answer to pick a ripe one.',
  'Birds: tap a bird when it lands. Answer to take its photo for your journal.',
  'Campfire: cook a dish from fish and plants you have. Answer to finish it.',
  'A wrong answer shows the right one. Your food stays safe, so you can try again.',
  `A visit is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Tea and the sunset are calm breaks with no maths. Pet Mochi whenever you like!',
];
