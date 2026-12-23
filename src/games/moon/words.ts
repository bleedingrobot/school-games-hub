/**
 * Every fixed line Moon Touchdown shows and Bella can say (docs/MOON-PLAN.md): the welcome guide, the mission lines and
 * How to play (its numbers read from shared/moon/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { FUEL_SECONDS, NEW_SITES_A_DAY, RESCUE_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/moon/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/moon/';

/** The opening words (while the game loads). */
export const OPENING = 'Six real places on the Moon are waiting for you. Fly down and touch down gently.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Moon Touchdown!', say: 'Welcome to Moon Touchdown! Fly your lander down to real places on the Moon and touch down gently.' },
  { title: 'Engine and steering', say: 'Slide the engine up to slow down, and steer with the pad to stop drifting. Land inside the green ring.' },
  { title: 'Help button', say: 'New pilots start with Help on. Help flies the engine for you, and you steer. Turn it off when you are ready to fly by yourself.' },
  { title: 'Maths moments', say: 'Extra fuel, emergency fuel and new lander paint each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Three, two, one, lift off!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "mission" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Pick a landing site. Each soft touchdown opens the next one, from the flat Sea of Tranquility to the deep Hadley Rille.',
  'Land softly on all six sites to open Commander flights: the same places, higher and faster, with less fuel and a smaller ring. Fly those yourself.',
  `You can land on ${NEW_SITES_A_DAY} new site a day. Fly the sites you have already landed on as often as you like.`,
  'Slide the engine up to slow your fall, or press W and S. Steer with the right pad or the arrow keys to stop drifting sideways.',
  'Touch down slower than 2 metres a second to land softly. Land in the green ring and keep 30 seconds of fuel for all three stars.',
  'The Help button flies the engine for you while you steer. Fly the engine yourself to save fuel for the fuel star.',
  `Before you take off, tap Extra fuel: a right answer gives ${FUEL_SECONDS} more seconds of fuel for that flight.`,
  `If your tank runs dry in the air, a maths question comes up: a right answer gives ${RESCUE_SECONDS} seconds of emergency fuel.`,
  'Paint your lander in the site list. Gold is free, and each new colour needs one right answer.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Moon Touchdown by 499apps, MIT licence. The Moon heights come from NASA.',
];
