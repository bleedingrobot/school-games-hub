/**
 * Every fixed line Magnet Mates shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { Builder, KINDS, type Kind } from '../../../shared/mates/build';
import { LEVELS } from '../../../shared/mates/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/mates/save';

export const VOICE_FOLDER = 'voice/mates/';

export const OPENING = 'Warming up the magnets. Two robots, one team!';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Magnet Mates!', say: 'You are Zip, the orange robot. Your mate is Zap, the blue robot. You can only get through if you help each other!' },
  { title: 'Run and jump', say: 'Run with the arrow keys or WASD. Press Space to jump, and again in the air for a double jump. On a tablet, slide your left thumb and tap Jump.' },
  { title: 'Your magnet', say: 'Hold E or Shift, or hold the Magnet button, to fly to a ring of your colour. Let go to swing on!' },
  { title: 'Your colour is yours', say: 'Only you can press things in your colour. Only your mate can press theirs.' },
  { title: 'Bubbles', say: 'At a question gate you both answer two maths questions. Right answers give you bubbles. A bubble saves you when you fall!' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  gate: 'Question gate!', wait: 'Nearly there! The gate opens when your mate is done.', won: 'You did it! What a team!', rush: 'Time’s up! Great teamwork!', hat: 'You won a new hat!',
  float: 'Tricky bit? Float over to your mate.', world: 'You finished the whole world!', bubble: 'Two more bubbles!',
} as const;

/** The two hints of every stage kind, whoever leads. */
export const HINTS: readonly string[] = [...new Set(
  (Object.keys(KINDS) as Kind[]).flatMap((kind) => ([0, 1] as const).flatMap((lead) => {
    const b = new Builder('', 0, 1);
    b.stage({ kind, lead }, false);
    return b.l.stages[0].hint;
  })),
)];

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or WASD, jump with Space, and hold E or Shift for your magnet. On a tablet, slide your left thumb and use the two buttons.',
  'Press jump again in the air for a double jump.',
  'Orange things are for Zip and blue things are for Zap. A mate can’t press the other one’s colour.',
  'If your mate stands still with their magnet on, hold yours to fly to them.',
  'At a question gate you both answer two maths questions. One right gives two bubbles, both right gives three.',
  'A bubble floats you back to safe ground when you fall. With no bubbles you go back to the last flag.',
  'Want more bubbles? Tap the bubbles at the top any time and answer a question.',
  `There are ${LEVELS.length} levels in five worlds. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new levels open each day. You can play the others again any time.`,
  'Each level has three stars: finish it, get all three golden bolts, and finish inside the time. Stars win hats.',
  'In Mate Rush the clock is ticking. Every stage you both finish and every right answer gives more time.',
  'If a friend’s wifi drops, the robot helper plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game it-takes-two by YangLiu68, MIT licence.',
];
