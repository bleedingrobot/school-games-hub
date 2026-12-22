/**
 * Every fixed line Ember Rescue shows and Bella can say (docs/EMBER-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/ember/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { FIRST_MISSIONS, HELIS_TO_WIN, HERO_SECONDS, LEVELS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/ember/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/ember/';

/** The opening words (while the game loads). */
export const OPENING = 'Someone is stuck on a cliff, something is on fire, and you have the only helicopter.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Ember Rescue!', say: 'You fly the rescue helicopter. It goes forward by itself. You steer left, right, up and down.' },
  { title: 'Winch them up', say: 'When you see a bright ring, fly low over it. When the big button turns green, press it and hold steady.' },
  { title: 'Splash the fires', say: 'Fly low over water to fill your bucket. Then line up your target ring with the fire, and drop!' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: Hero Time, a full tank, back in the air, double coins and new helicopters. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Buckle up! Off we go.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (src/games/ember/flight/js/main.js, snd.say). */
export const CALLS: readonly string[] = [
  'Rescue helicopter, ready for take-off!', 'Mission complete!', 'You cooled the volcano!', 'Good try!', 'Hero Time!', 'Back in the air!',
  'A new helicopter!', 'Low fuel! Catch a red drum.',
];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} missions in 5 lands, with a big one at the end of each land.`,
  'On a tablet: the round stick flies, and the big button winches or drops. Turbo goes faster but drinks fuel.',
  'On a computer: arrow keys fly, Space winches or drops, and Shift is turbo.',
  'Missed someone? Don’t worry, they come round again.',
  'Catch red drums for fuel. Catch coins to spend on upgrades in the Hangar.',
  'Do things in a row without a bump to grow your combo.',
  'Each mission has 3 stars. All 3 stars lets you fly it again in a storm.',
  `The first ${FIRST_MISSIONS} missions are open on day one. After that, a new one opens each day.`,
  'The Long Shift opens after mission 3. See how many jobs you can do before you have to land.',
  `Hero Time keeps you safe for ${HERO_SECONDS} seconds with double points, once a flight. It needs a right answer.`,
  'When fuel is low, a full tank also mends a heart, once a flight. It needs a right answer.',
  'If you crash or run out of fuel, you can get back in the air, once a flight. It needs a right answer.',
  `There are ${HELIS_TO_WIN} more helicopters. Each one opens after a mission and needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Ember Rescue by Fitri Wulandari, MIT licence.',
];
