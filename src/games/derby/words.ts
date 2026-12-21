/**
 * Every fixed line Demolition Derby shows and Bella can say (docs/DERBY-PLAN.md): the welcome guide, the maths set lines and How
 * to play (its numbers read from shared/derby/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { CARS_TO_UNLOCK, PAINTS_TO_UNLOCK, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/derby/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/derby/';

/** The opening words (while the game loads). */
export const OPENING = 'The lights are on at the county fair. Start your engines!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Demolition Derby!', say: 'Welcome to Demolition Derby! Race a figure 8 where the roads cross in the middle, or bump and spin the other cars in the Bowl.' },
  { title: 'Drive', say: 'On a tablet, put your thumb down on the left and slide to steer. Gas and brake are on the right. On a computer, use the arrow keys or W A S D.' },
  { title: 'Bump and spin', say: 'Spin another car to score points. Hit the back corners! Watch your own front: if the engine is hit too hard, you are out.' },
  { title: 'Maths moments', say: 'The pit crew, a second chance, double points and new cars and paints each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Start your engines!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick an event in the garage. Figure 8 race: race to the flag, but the two straights cross in the middle. Derby: last car running in the Bowl wins. All vs you: every other car comes for you.',
  'On a tablet: put your thumb down on the left and slide to steer. Gas, brake and handbrake are on the right. Turn the screen sideways.',
  'On a computer: the arrow keys or W A S D drive, Space is the handbrake, C changes the camera and R puts you back on your wheels.',
  'In the Bowl, spin a car for points and knock it out for 10 more. Your own front is the weak spot: if the engine is hit too hard, you are out.',
  'When your car is badly hurt, a gold Pit crew button comes once a match. A right answer fixes most of the damage.',
  'Knocked out? Second chance comes once a match. A right answer gets your car going again.',
  'After every match you win Derby points for your rank. Double points comes after the match: a right answer doubles them.',
  `The Wedge and the Rally Truck are free. The other ${CARS_TO_UNLOCK} cars and ${PAINTS_TO_UNLOCK} paints each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Demolition Derby by kjregan120 and Patrick Hable, MIT licence.',
];
