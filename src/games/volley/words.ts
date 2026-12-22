/**
 * Every fixed line Blobby Beach Volley shows and Bella can say (docs/VOLLEY-PLAN.md): the welcome guide and How to play, its numbers
 * read from shared/volley/config.ts. voiceLines.ts builds the clip list from these, so text and clips can't drift.
 */
import { BIG_SECONDS, BREAK_EVERY, FRIEND_POINTS, HEARTS, LOOKS_TO_WIN, OPEN_RIVALS, RIVALS } from '../../../shared/volley/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/volley/';

export const OPENING = 'Sand between your toes. Let’s play!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Blobby Beach Volley!', say: 'You are the blob on the left. Hit the ball over the net and make it land on their sand.' },
  { title: 'Watch the ring', say: 'A ring on the sand shows where the ball will land. Get under it, then jump into the ball to hit it hard.' },
  { title: 'Three touches', say: 'You can touch the ball three times. Then it must go over the net.' },
  { title: 'Stars', say: 'Every few points you both get two maths questions. Right answers win stars. A star buys a Super Smash or a Big Blob.' },
];
export const GUIDE_DONE = 'Off to the beach!';

export const HOW_TO_PLAY: readonly string[] = [
  'On a tablet or phone: hold the arrows to move and tap the big button to jump.',
  'With keys: the arrow keys or A and D move. Up, W or the space bar jumps. Press 1 for a Super Smash and 2 for a Big Blob.',
  'Every rally wins a point for somebody. Whoever wins it serves next.',
  'You can touch the ball three times. A fourth touch gives them the point.',
  'Standing still gives a soft bump. Jump or run into the ball to hit it hard.',
  `After three points, and then every ${BREAK_EVERY} points, you both get two maths questions. One right wins two stars. Two right wins three.`,
  'A Super Smash sends your next touch flying at their sand.',
  `A Big Blob makes you bigger for ${BIG_SECONDS} seconds.`,
  `With a friend, first to ${FRIEND_POINTS} points wins, but you must be two points ahead.`,
  `The Beach Tour has ${RIVALS.length} rivals on four beaches. The first ${OPEN_RIVALS} are open. After that you can beat one new rival each day.`,
  'Win for one star. Win by three points for two stars. Then a right answer wins the gold star.',
  'If you lose, that rival is a little gentler next time.',
  `King of the Beach goes on until you lose ${HEARTS} points. How many can you win?`,
  `Shells buy new looks. There are ${LOOKS_TO_WIN} to win, and each one needs a right answer.`,
  `Every ${SET_QUESTIONS} maths questions make a set. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Blobby Beach Volley by CTBot000, MIT licence.',
];
