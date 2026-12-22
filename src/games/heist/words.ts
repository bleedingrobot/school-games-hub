/**
 * Every fixed line Carrot Heist shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS } from '../../../shared/heist/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/heist/save';

export const VOICE_FOLDER = 'voice/heist/';

export const OPENING = 'Packing the baskets. Two rabbits, one team!';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Carrot Heist!', say: 'You and your mate are two hungry rabbits. Fill the hamper with carrots before the clock runs out!' },
  { title: 'Run and jump', say: 'Run with the arrow keys or A and D. Press Space to jump, and press down to drop through a ledge. On a tablet, slide your left thumb and tap Jump.' },
  { title: 'Take them home', say: 'Touch carrots to pick them up, then run to a burrow. A full basket of ten wins three extra, but it makes you slower!' },
  { title: 'Help each other', say: 'Press E or tap Toss to throw your carrots to your mate. When the giant golden carrot pops up, stand by it together to pull it out!' },
  { title: 'Watch out!', say: 'A possum will grab carrots from your basket. Jump on it to get them back! Zoom with Shift or the Zoom button, and nothing can touch you.' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  start: 'Zoom juice first!', half: 'Half way! More juice!', raid: 'New garden! More juice!', wait: 'Nearly there! Off you go when your mate is done.', won: 'The hamper is full! What a team!',
  gold: 'You did it, and the golden carrot too!', lost: 'So close! You get more time on the next try.', raidOver: 'Time’s up! What a haul!', world: 'You finished the whole place!', hat: 'You won a new hat!',
} as const;

export const TIPS: readonly string[] = [...new Set(LEVELS.map((l) => l.tip))];

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or A and D. Jump with Space or up, and drop through a ledge with down. On a tablet, slide your left thumb and use the buttons.',
  'Touch carrots to put them in your basket. Take them to a burrow to fill the hamper. More carrots make you slower.',
  'A full basket of ten carrots counts as thirteen.',
  'Toss your carrots with E: to your mate, or right into a burrow if it is close.',
  'When the giant golden carrot pops up, both rabbits stand by it to pull it out. Then one carries it home.',
  'Jump on a possum to bop it. It drops the carrots it took, and one more!',
  'Zoom juice makes you super fast, and nothing can touch you. Right answers fill it up.',
  'Low on juice or time? Tap the juice at the top and answer a question. Your rabbit hides safely while you think.',
  'Some sheds only open while a rabbit stands on the yellow plate. Take turns!',
  `There are ${LEVELS.length} gardens in five places. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new gardens open each day. You can play the others again any time.`,
  'Each garden has three stars: fill the hamper, bring the golden carrot home, and be quick. Stars win hats.',
  'In Midnight Raid the clock is ticking. Every hamper you fill gives more time.',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game carrot-heist by yuxinyu0409-cell, MIT licence.',
];
