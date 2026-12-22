/**
 * Every fixed line Capy Duel shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list from
 * them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS, WINS } from '../../../shared/capy/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

export const VOICE_FOLDER = 'voice/capy/';

export const OPENING = 'The hot spring is warm. The oranges are ready.';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Capy Duel!', say: 'Bonk the other capybara with something soft until it runs out of puff, or push it into the water!' },
  { title: 'Move and whack', say: 'Move with the arrow keys or WASD. Press Space to whack. On a tablet, slide your left thumb and tap Whack.' },
  { title: 'Roll away', say: 'Press Shift, or tap Roll, to roll away from a whack. Then it needs a little rest.' },
  { title: 'Snack break', say: 'Before each round you both answer two maths questions. Right answers put oranges on your head. Oranges soak up whacks!' },
];
export const GUIDE_DONE = 'Off we go!';

export const CALLS = {
  snack: 'Snack break!', wait: 'Yum! Getting the island ready.', roundWon: 'You win the round!', roundLost: 'They win the round.', roundDraw: 'A draw! Do that one again.',
  won: 'You did it!', lost: 'So close! Have another go.', draw: 'A draw! What a match.', gift: 'You won something new to wear!',
} as const;

export const HOW_TO_PLAY: readonly string[] = [
  'Move with the arrow keys or WASD, whack with Space and roll with Shift. On a tablet, slide your left thumb and tap the buttons.',
  'Your capybara always faces the other one. Get close, whack, and step away.',
  'Whacks push. Get between the other capybara and the middle of the island, then whack it into the water.',
  'Noodle is quick and has lots of puff. Pillow is slow, but every third whack in a row is a power whack.',
  'Before each round there is a snack break with two maths questions. One right puts two oranges on your head, both right puts three.',
  `Against a friend, the first to win ${WINS.friend} rounds wins. Against a rival it is ${WINS.solo}.`,
  `Hot Spring Road has ${RIVALS.length} rivals on five islands. You can meet the first ${OPEN_AT_START} today. After that, ${NEW_RIVALS_A_DAY === 1 ? 'one new rival comes' : `${NEW_RIVALS_A_DAY} new rivals come`} each day. You can play the others again any time.`,
  'Each rival has three stars: win, win without losing a round, and win a round with a splash.',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Capy Duel by Benjamin Shi, MIT licence.',
];
