/**
 * Every fixed line Musical Match Saga shows around the game and Bella can say (docs/MATCH-PLAN.md): the welcome guide,
 * the maths set lines and How to play (numbers from shared/match/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { BONUS_PERCENT, COMBO_ASKS, KEEP_GOING_MOVES, NEW_LEVELS_A_DAY, MORE_TIME_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/match/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/match/';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Musical Match Saga!', say: 'Welcome to Musical Match Saga! Swap the instruments to make rows of three or more.' },
  { title: 'Swap', say: 'Drag an instrument onto the one next to it, or tap one and then its neighbour. A row or column of three the same clears away.' },
  { title: 'Goals', say: 'Each level shows the instruments to collect at the top. Collect them all before your moves or the clock run out.' },
  { title: 'Special notes', say: 'Match four or five in a row to make special notes. Swap them to clear a whole line, or every instrument of one kind.' },
  { title: 'Maths moments', say: 'Out of moves or time? Answer a maths question to keep going. You can also win a power note and an encore bonus.' },
];

export const GUIDE_DONE = 'Let the music play!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the bar (a "visit" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Drag an instrument onto the one next to it, or tap one and then its neighbour, to swap them.',
  'Make a row or column of three or more of the same instrument to clear them. Only swaps that make a match count as a move.',
  'Collect the instruments shown at the top before your moves or the clock run out. Moves and seconds left give bonus points.',
  'Match four in a row for a line note, and five for a note that clears every instrument of one kind.',
  `You can win ${NEW_LEVELS_A_DAY} new levels each day. Replay any level you have already won as often as you like.`,
  `Out of moves? Answer a maths question right for ${KEEP_GOING_MOVES} more moves, once a level.`,
  `Out of time? Answer a maths question right for ${MORE_TIME_SECONDS} more seconds, once a level.`,
  `When a combo pops, answer a maths question to double its points and get one more move (up to ${COMBO_ASKS} a level).`,
  'Tap Power note during a level: a right answer drops a special note on the board, once a level.',
  `After a level, try the encore bonus: a right answer adds ${BONUS_PERCENT} percent to the level's score.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
