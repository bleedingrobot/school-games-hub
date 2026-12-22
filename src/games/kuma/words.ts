/**
 * Every fixed line Kuma & Tora shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS, levelFor } from '../../../shared/kuma/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/kuma/save';

export const VOICE_FOLDER = 'voice/kuma/';

export const OPENING = 'Lighting the lanterns. A big bear and a small tiger are walking home!';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Kuma & Tora!', say: 'Kuma is a big, strong bear. Tora is a small, quick tiger. They can only get home if they help each other!' },
  { title: 'Walk and jump', say: 'Walk with the arrow keys or A and D. Press Space to jump. On a tablet, use your left thumb to walk and tap Jump.' },
  { title: 'Kuma is strong', say: 'Kuma can stomp, push crates and walk through water and wind. Jump, then press E in the air to stomp!' },
  { title: 'Tora is quick', say: 'Tora can jump twice, squeeze through gaps and dash with E. Tora can’t swim, but can ride on Kuma’s head!' },
  { title: 'Lucky charms', say: 'At a campfire you both answer two maths questions. Right answers give you lucky charms. A charm saves you when you fall!' },
];
export const GUIDE_DONE = 'Let’s go!';

export const CALLS = {
  fire: 'Campfire break!', wait: 'Nearly there! You set off when your friend is done.', won: 'You did it together!', trek: 'Time’s up! What a trek!', hat: 'You won a new hat!',
  world: 'You walked the whole world!',
} as const;

/** The two hints of every stage in the game. */
export const HINTS: readonly string[] = [...new Set([...LEVELS.keys()].flatMap((i) => levelFor(i + 1, 1).stages.flatMap((s) => s.hint)))];

export const HOW_TO_PLAY: readonly string[] = [
  'Walk with the arrow keys or A and D. Jump with Space. E or Shift is your special move. On a tablet, use your left thumb and the two buttons.',
  'Kuma’s special move is Stomp: jump first, then press it in the air. Kuma can also push crates, and wade through water and wind.',
  'Tora can jump again in the air. Tora’s special move is Dash. Jump, jump and dash goes the furthest!',
  'Tora can ride on Kuma’s head. Jump on to ride, and jump again to hop off.',
  'Red pads and signs are for Kuma. Blue pads and signs are for Tora.',
  'At a campfire you both answer two maths questions. One right gives two lucky charms, both right gives three.',
  'A charm brings you back to safe ground when you fall. With no charms you go back to the last flag.',
  'Want more charms? Tap the charms at the top any time and answer a question.',
  `There are ${LEVELS.length} levels in five worlds. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new levels open each day. You can play the others again any time.`,
  'Each level has three stars: finish it, light all three lanterns, and finish inside the time. Stars win hats.',
  'Light a lantern by touching it. It counts for you both.',
  'In Lantern Trek the clock is ticking. Every stage you both finish and every right answer gives more time.',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game two-paws by ChoiKanghee, MIT licence.',
];
