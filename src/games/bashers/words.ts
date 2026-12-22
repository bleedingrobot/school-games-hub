/**
 * Every fixed line Sky Bashers shows and Bella can say (docs/BASHERS-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/bashers/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the
 * question pop-up has its own Hear it).
 */
import { HEROES_TO_UNLOCK, SUPER_SECONDS, VISIT_POINTS, VISIT_QUESTIONS, WORLDS } from '../../../shared/bashers/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/bashers/';

/** The opening words (while the game loads). */
export const OPENING = 'High above the clouds, the Sky Bashers are getting their capes on.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Sky Bashers!', say: 'Welcome to Sky Bashers! Pick an animal superhero and bash your rivals right off the floating islands. Stay on, and you win!' },
  { title: 'Run, jump and bash', say: 'Run, jump, and jump again in the air. Get close and bash. Hold the bash button for a big smash!' },
  { title: 'Watch the numbers', say: 'Every bash makes a hero’s number go up. The bigger the number, the further they fly. If you get knocked off, jump back to the island.' },
  { title: 'Maths moments', say: 'Super power, a comeback, double coins and new heroes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];
export const GUIDE_DONE = 'Capes on. Let’s bash!';

/** The maths set (5 maths moments). */
export const visitLine = (answered: number) => `Maths set ${answered} of ${VISIT_QUESTIONS}`;
export const SAY_VISIT_DONE = 'You finished a maths set! Great thinking.';
export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `Knock your rivals off the floating islands. There are ${WORLDS} worlds with four fights each, and the fourth fight is a giant boss.`,
  'On a tablet: slide the stick to run, and use the Bash, Power, Jump and Shield buttons.',
  'On a computer: arrow keys or W A S D to move and jump, J or F to bash, K or G for your power, and L or H for your shield. Escape pauses.',
  'Hold bash, then let go, for a big smash. Hold up or down while you bash to hit upwards or downwards.',
  'The shield blocks hits, but it shrinks. Move while you hold it to roll away.',
  'Every hit makes a hero’s number go up. The bigger it is, the further they fly.',
  'Win a fight without being knocked off for three stars. If you lose, your rivals go a little easier next time.',
  `Super power! comes once a fight. A right answer makes you big, strong and speedy for ${SUPER_SECONDS} seconds.`,
  'If you run out of lives, Comeback! comes once a fight. A right answer gives you one more life.',
  'After a win, a right answer doubles your coins. Spend coins on new colours for your heroes.',
  `Rocket and Woolly are ready to go. The other ${HEROES_TO_UNLOCK} heroes each need one right answer, and some open after more maths days.`,
  'A maths day is a day when you finish a maths set. New worlds open as you do more maths days.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Quick battle lets you pick the island, the rivals and how clever they are. Two players can share a computer.',
];

/** Shown, not read aloud. */
export const CREDIT = 'Made for Games Hub. The idea follows Avatars Battleverse by QuestGalaxy. All heroes, islands and pictures here are our own.';
