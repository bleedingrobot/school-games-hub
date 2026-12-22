/**
 * Every fixed line Maze Duel shows and Bella can say (docs/MAZEDUEL-PLAN.md). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Questions and changing numbers are never read here.
 */
import { FREE_LEVELS, LEVELS, NEW_LEVELS_A_DAY, WORLDS } from '../../../shared/mazeduel/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/mazeduel/';

export const OPENING = 'Growing a brand new maze…';

export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🗝️', title: 'Find your keys', say: 'Welcome to Maze Duel! You are the blue explorer. Find your three blue keys in the maze.' },
  { emoji: '🚪', title: 'Race to the gate', say: 'Then race to the gate in the middle. Get there before the orange explorer!' },
  { emoji: '👆', title: 'How to run', say: 'Swipe the way you want to go, or use the arrow keys. You keep running round the bends by yourself, so just choose at each corner.' },
  { emoji: '🎒', title: 'Fill your bag', say: 'Before each maze you both answer two questions. Right answers fill your bag with zooms, jam and more.' },
];

export const SAY_WIN = 'You win! What a race!';
export const SAY_LOSE = 'So close! Have another go.';
export const SAY_GATE = 'You have all your keys. Run to the gate!';

export const worldHello = (i: number) => `${WORLDS[i].name}. ${WORLDS[i].about}`;

export const HOW_TO_PLAY: readonly string[] = [
  'Find your three blue keys, in any order. Then run through the gate in the middle. First one home wins the maze.',
  'Swipe on the maze, tap the big arrows, or use the arrow keys. You run by yourself until you need to choose.',
  'Before each maze you both answer two questions at the same time. One right puts two things in your bag. Both right puts three, and you get a flying start.',
  'Zoom makes you fast. A bubble keeps you safe. Jam slows your rival down. A digger goes through a wall. Owl eyes light up the dark.',
  'Tap a thing in your bag to use it, or press 1, 2 or 3. Pick up more in the maze.',
  'Next to a lever? Tap the lever button, or press E, to shut its door for a few seconds.',
  'The first to win two mazes wins the match. If time runs out, whoever has more keys wins that maze.',
  `Maze Road has ${LEVELS.length} rivals in six places. The first ${FREE_LEVELS} are ready now. After that you can beat ${NEW_LEVELS_A_DAY} new rivals each day. You can race the others again any time.`,
  'Each rival has three stars. Win the match, win it without losing a maze, and find the diamond in the maze. Stars bring new explorers.',
  'Play a friend on their own iPad or computer. If the wifi drops, the computer runs for them until they are back.',
  `Every ${SET_QUESTIONS} questions you answer give ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Maze Duel by Bui Huynh Hung, MIT licence.',
];
