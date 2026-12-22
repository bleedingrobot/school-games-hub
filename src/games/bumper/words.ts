/**
 * Every fixed line Bumper Car Battle shows and Bella can say (docs/BUMPER-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/bumper/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { DRIVERS_TO_UNLOCK, LEVELS, NEW_LEVELS_A_DAY, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/bumper/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/bumper/';

/** The opening words (while the game loads). */
export const OPENING = 'Buckle up! The bumper cars are ready, and the water is very, very wet.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Bumper Car Battle!', say: 'Bump the other cars off the rink and into the water. Don’t fall in yourself!' },
  { title: 'Driving', say: 'On a tablet, slide your left thumb to drive and tap Boost to ram. On a computer, drive with the arrow keys and press Space to boost.' },
  { title: 'Maths moments', say: 'Super Bumper, rubber rings, lucky starts, new drivers and double coins each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Three, two, one, bump!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (public/bumper/js/). */
export const CALLS: readonly string[] = ['Double splash!', 'Triple splash!', 'Unstoppable!', 'Super bumper!', 'Big car!', 'Now! Boost!', 'You win!', 'What a splash!', 'You are the Bumper Champion!'];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} battles on 8 rinks. The fourth battle on every rink is a boss.`,
  'On a tablet: slide your left thumb to drive, and tap Boost to ram.',
  'On a computer: the arrow keys drive and Space boosts.',
  'Get between a rival and the middle, then boost to push them out.',
  'Every rink has a surprise: ice, bouncy posts, jelly walls, falling rocks, a turning floor, wind or portals.',
  'Bosses are too heavy to push. Dodge their moves until they are dizzy, then boost into them.',
  'Drive over a present for a power-up: a big car, a boxing glove, soap, a rubber ring, a rocket or a big freeze.',
  'Each battle has 3 stars. If you lose, it gets a little easier next time.',
  `You can open ${NEW_LEVELS_A_DAY} new battles a day. Playing a battle again is free.`,
  'Spend coins in the garage to make your car faster, stronger and heavier.',
  'The Bash-a-thon opens after battle 3. The rivals never stop coming, so see how many you can splash.',
  `Super Bumper! comes once a battle. A right answer makes you giant, with rockets, for ${SUPER_SECONDS} seconds.`,
  'If you lose, a right answer throws you a rubber ring to get back in. It works once a battle.',
  'A lucky start gives you a power-up before the battle begins.',
  'At the end of a battle, answer right to open the golden chest and double your coins.',
  `Biscuit is ready to drive. The other ${DRIVERS_TO_UNLOCK} drivers join as you win battles, and each needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Bumper Car Battle by OnceWorlds, MIT licence.',
];
