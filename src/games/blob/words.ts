/**
 * Every fixed line Blob Knight shows and Bella can say (docs/BLOB-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/blob/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { HEROES_TO_UNLOCK, LEVELS, MEGA_SECONDS, NEW_LEVELS_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/blob/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/blob/';

/** The opening words (while the game loads). */
export const OPENING = 'Deep down below, a sticky gloom has made everyone grumpy. Only one brave blob can help.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Blob Knight!', say: 'A sticky gloom has leaked up from the depths. Bop it out of everyone, and they float home happy in a bubble.' },
  { title: 'Moving and bopping', say: 'On a tablet, slide your left thumb to move, and hold down Bop. On a computer, move with the arrow keys and hold down Space to bop. You face the nearest creature by yourself.' },
  { title: 'Watch the floor', say: 'A red glow on the floor means something is about to land there. Get out, or dash right through. When a boss is dizzy, bop as fast as you can!' },
  { title: 'Maths moments', say: 'Mega Blob, bubbling up, popping back, golden chests and new heroes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Down we go, brave blob!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (public/blob/js/). */
export const CALLS: readonly string[] = ['Boss time!', 'Hooray! Let’s go deeper!', 'Mega Blob!', 'The gloom is gone!', 'Great bopping!', 'How deep can you go?'];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} floors in 16 worlds, with a boss at the bottom of each world.`,
  'On a tablet: slide your left thumb to move. The buttons on the right bop, shoot, dash, hook, throw gadgets and drink juice.',
  'On a computer: the arrow keys move, Space bops, F shoots, Shift dashes, E hooks, Q uses your gadget and R drinks juice.',
  'Hold down Bop to keep swinging. Every third swing is a big one, and a swing can bat shots away.',
  'Each floor has 3 stars: finish it, find the gem hidden in a crate, and never burst.',
  `You can open ${NEW_LEVELS_A_DAY} new floors a day. Playing a floor again is free.`,
  'Spend coins at the campfire on upgrades, swords, shooters and gadgets.',
  'Every boss you cheer up gives you a friendship badge with a power. Wear your favourites.',
  'Deep Dive opens after floor 6. Pick a power after every floor and see how deep you can get.',
  `Mega Blob! comes once a floor. A right answer makes you giant and twice as strong for ${MEGA_SECONDS} seconds.`,
  'Bubble up! comes once a floor, when you are low. A right answer gives you most of your hearts back.',
  'If you burst, Pop back! comes once a floor. A right answer pops you back up with all your hearts.',
  'At the end of a floor, answer right to open the golden chest and double your coins.',
  `Blob is ready to go. The other ${HEROES_TO_UNLOCK} heroes each need one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Blob Knight by zixygit, MIT licence.',
];
