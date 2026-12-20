/**
 * Every fixed line Paper Boat shows and Bella can say (docs/BOAT-PLAN.md): the welcome guide, the voyage lines and
 * How to play (its numbers read from shared/boat/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_MULTIPLIER, LOCK_LANTERNS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/boat/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/boat/';

/** The original game's opening words (its title screen). */
export const OPENING = 'A rainy night. A rain-swollen street. One tiny paper boat.';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Paper Boat!', say: 'Welcome to Paper Boat! Sail your little paper boat down a rainy street at night.' },
  { title: 'Steer', say: 'Drag your finger, move the mouse, or use the arrow keys to steer left and right.' },
  { title: 'Lanterns and bumps', say: 'Catch the glowing lanterns. Dodge leaves, bottle caps, drains and whirlpools. Three bumps and your boat sinks.' },
  { title: 'Voyages and storms', say: 'Sail a voyage to the harbour for lanterns and stars. A new voyage opens each day. The Storm run never ends, and it gives pearls.' },
  { title: 'Maths moments', say: 'Sinking? Answer a maths question to bail out. At a lock gate, answer for a reward. Spend lanterns on boats, and pearls on flags and wakes, in the Boat Shed.' },
];

export const GUIDE_DONE = 'Set sail!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line beside the buttons (a "voyage" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag on a screen, move the mouse, or use the arrow keys or A and D to steer the boat left and right.',
  'Catch lanterns and fireflies for points. Lanterns in a row score more.',
  'Leaves, bottle caps, drain grates and whirlpools soak the boat. Three bumps and it sinks.',
  'Voyages: sail to the harbour. Win a star for getting there, one for catching half the lanterns, and one for 1 bump or none.',
  'A new voyage opens each day once you reach the harbour of the newest one. The water is the same every try.',
  'A voyage pays its lanterns the first time. After that, only lanterns past your best, and new stars, earn more.',
  'The Storm run never ends, and the water gets faster the longer you sail. It gives pearls instead of lanterns.',
  'Sinking? Answer a maths question to bail out and keep sailing.',
  `At a lock gate, answer a maths question for ${LOCK_LANTERNS} lanterns, or ${LOCK_LANTERNS} pearls in a storm, and calmer water. The gate opens only on a right answer.`,
  `After a sail, try the bonus: a right answer gives ${BONUS_MULTIPLIER === 2 ? 'double' : `${BONUS_MULTIPLIER} times`} the lanterns or pearls from that sail.`,
  'In the Boat Shed, lanterns buy boats, and pearls buy flags and wakes. Every buy needs a right answer. A wrong answer keeps what you have.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
