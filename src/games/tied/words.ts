/**
 * Every fixed line Tied Together shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, RUSH_ROOMS } from '../../../shared/tied/levels';
import { ALL_HINTS, END } from '../../../shared/tied/rooms';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/tied/save';

export const VOICE_FOLDER = 'voice/tied/';

export const OPENING = 'Tying the knots. Two friends, one rope!';

export const GUIDE: readonly { title: string; say: string; show: 'pair' | 0 | 1 | 'balloon' }[] = [
  { title: 'Welcome to Tied Together!', say: 'Noodle and Bean are tied together with one rope. You play one, and your partner plays the other. Get to the finish together!', show: 'pair' },
  { title: 'Noodle', say: 'Noodle is tall and strong. Noodle can push boxes and press heavy buttons.', show: 0 },
  { title: 'Bean', say: 'Bean is small and jumps high. Bean fits through little gaps.', show: 1 },
  { title: 'Move and jump', say: 'Walk with the arrow keys and press Space to jump. Hold the down arrow to grip the ground. On a tablet, use the buttons.', show: 'pair' },
  { title: 'Use the rope', say: 'If your partner hangs on the rope, walk away to pull them up, or hold down to grip!', show: 'pair' },
  { title: 'Balloons', say: 'You both answer two maths questions. Right answers give your team balloons. A balloon carries you back when you fall!', show: 'balloon' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  gate: 'Balloon time!', wait: 'Nearly there! We go when your partner is done.', won: 'You did it! What a team!', rush: 'Time’s up! Great teamwork!', rope: 'You won a new rope!',
  lift: 'Tricky room? Take a balloon ride over it.', world: 'You finished the whole world!', more: 'One more balloon!',
} as const;

/** What to do in every kind of room, for Noodle and for Bean. */
export const HINTS: readonly string[] = [...new Set([...ALL_HINTS, END.hint].flat())];

export const HOW_TO_PLAY: readonly string[] = [
  'Walk with the arrow keys or A and D. Jump with Space. Hold the down arrow, S or Shift to grip the ground. On a tablet, use the buttons.',
  'The rope is six blocks long. When it turns red it is tight.',
  'Pull a hanging partner up by walking away from the edge, or grip the ground while they climb.',
  'Bean can stand on Noodle’s head to reach high places.',
  'If a box gets stuck, press the flag button to start the room again.',
  'At the start and half way you both answer two maths questions. Right answers give your team balloons.',
  'A balloon carries you back to your partner when you fall. With no balloons you both go back to the last flag.',
  'Want more balloons? Tap the balloons at the top any time and answer a question.',
  `There are ${LEVELS.length} levels in five worlds. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new levels open each day. You can play the others again any time.`,
  'Each level has three stars: finish it, get all three golden beads, and finish inside the time. Stars win new ropes.',
  `In Rope Rush the clock is ticking. Every room and every right answer gives more time. There are ${RUSH_ROOMS} rooms!`,
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Tied Together by James Dam, MIT licence.',
];
