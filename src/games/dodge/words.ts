/**
 * Every fixed line Dodgeball Duel shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { LEAGUE, NEW_TEAMS_A_DAY, OPEN_AT_START, ROUNDS_TO_WIN } from '../../../shared/dodge/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

export const VOICE_FOLDER = 'voice/dodge/';

export const OPENING = 'Tie your laces. It’s dodgeball time!';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Dodgeball Duel!', say: 'Hit the other team with a ball and they’re out. Get them all out to win the round!' },
  { title: 'Run and throw', say: 'Run with the arrow keys or WASD. Run over a ball to pick it up, then press Space or click to throw. On a tablet, slide your left thumb and tap Throw.' },
  { title: 'Catch it!', say: 'Press Shift, or tap Catch, just before a ball gets to you. Catch it and the thrower is out, and one of your team comes back!' },
  { title: 'Out? Keep playing!', say: 'When you’re out, you turn into the next player on your team. So keep running!' },
  { title: 'Team talk', say: 'Before each round you both answer two maths questions. One right gives you a shield. Both right gives you a super throw too!' },
];
export const GUIDE_DONE = 'Let’s play!';

export const CALLS = {
  talk: 'Team talk!', wait: 'Nice! Getting the court ready.', roundWon: 'Your round!', roundLost: 'Their round.', roundEven: 'All square!',
  won: 'You win!', lost: 'So close! Have another go.', draw: 'A draw! What a match.', joined: 'A new animal has joined your team!',
} as const;

export const HOW_TO_PLAY: readonly string[] = [
  'Run with the arrow keys or WASD. Press Space to throw at the nearest player, or click where you want to throw. On a tablet, slide your left thumb and tap the buttons.',
  'Run over a loose ball to pick it up. Throw it before six seconds are up, or you drop it.',
  'Press Shift or tap Catch just before a ball gets to you. The thrower is out, and one of your team comes back.',
  'Nobody can cross the middle line.',
  'When you are out, you turn into the next player on your team.',
  `A round lasts one minute. The team with more players left wins it. The first to win ${ROUNDS_TO_WIN} rounds wins the match.`,
  'Before each round there is a team talk with two maths questions. One right gives you a shield. Both right gives you a super throw too.',
  'A shield soaks up one hit. A super throw is big and fast, and goes through one shield.',
  `The League has ${LEAGUE.length} teams on five courts. You can play the first ${OPEN_AT_START} today. After that, ${NEW_TEAMS_A_DAY === 1 ? 'one new team comes' : `${NEW_TEAMS_A_DAY} new teams come`} each day. You can play the others again any time.`,
  'Beat a team and you can play as their animal. Stars win you new balls.',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Dodgeball Duel by Multiplayer Agent, MIT licence.',
];
