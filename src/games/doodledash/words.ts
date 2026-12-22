/**
 * Every fixed line Doodle Dash shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list from
 * them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { FIRST, MARATHON, NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS, SECOND, TIME, WORDS_IN, type Trick, type Twist } from '../../../shared/doodledash/config';
import { WORDS } from '../../../shared/doodledash/words';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

export const VOICE_FOLDER = 'voice/doodledash/';

export const OPENING = 'Sharpening the pencils. Waking up Nib.';

export const drawIt = (word: number) => `Draw ${WORDS[word].a}!`;
export const itsA = (word: number) => `It’s ${WORDS[word].a}!`;

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Doodle Dash!', say: 'I’m Nib! I say a word, and you both draw it. I shout out what I think it is.' },
  { title: 'Be first', say: `The first drawing I can guess wins ${FIRST} points. Be quick! It doesn’t have to be neat.` },
  { title: 'Fill your ink pots', say: 'You both answer two maths questions at the same time. Right answers fill ink pots.' },
  { title: 'Tricks', say: 'Spend an ink pot on a trick. Peek shows you how to draw it. Kind Nib makes me easier to please. Splat covers their page in ink!' },
];
export const GUIDE_DONE = 'Let’s draw!';

/** "So close!" is only said when the scores were: within a few points. */
export const soClose = (mine: number, theirs: number) => theirs - mine <= 4;
export const CALLS = {
  ink: 'Fill your ink pots!', wait: 'All done! Scribble something while they finish.', won: 'You did it!', lost: 'So close! Have another go.', draw: 'It’s a draw! What a pair of artists.',
  gift: 'You won something new!', golden: 'Last word! Double points!', marathon: 'What a Marathon!',
} as const;

export const TRICK_WORDS: Record<Trick, { name: string; about: string; emoji: string }> = {
  peek: { name: 'Peek', about: 'See how to draw it', emoji: '💡' },
  kind: { name: 'Kind Nib', about: 'Nib is easier to please', emoji: '💛' },
  splat: { name: 'Splat!', about: 'Cover their page in ink', emoji: '💦' },
};
export const TWIST_WORDS: Record<Twist, string> = {
  plain: '', fade: 'Vanishing ink! Nib remembers your lines.', rock: 'Hold on! The page is rocking.', line: 'One line! The pen never lifts.', mirror: 'Mirror! Left is right.',
};

export const HOW_TO_PLAY: readonly string[] = [
  'Draw with your finger, a pen or the mouse. Nib guesses while you draw.',
  `The first one Nib can guess wins ${FIRST} points. Then the other one has ${TIME.closing / 1000} seconds left to get ${SECOND}.`,
  'The last word is worth double. If it’s level at the end, there is one more word.',
  'Before the first word, and after every second one, you both answer two maths questions. One right fills two ink pots, both right fills three.',
  'Each trick costs one ink pot. You can use each trick once for a word.',
  `A match with a friend is ${WORDS_IN.friend} words. Against a rival it is ${WORDS_IN.solo}.`,
  `Doodle Street has ${RIVALS.length} rivals. You can meet the first ${OPEN_AT_START} today. After that, ${NEW_RIVALS_A_DAY === 1 ? 'one new rival comes' : `${NEW_RIVALS_A_DAY} new rivals come`} each day. You can play the others again any time.`,
  'Each rival has three stars: win, have Nib guess every word, and get a word within 5 seconds.',
  `In the Marathon you draw word after word, with a little less time each go. Miss ${MARATHON.hearts} and it’s over.`,
  `Every word Nib guesses goes in your album. There are ${WORDS.length} to find.`,
  'Your drawings are never kept. Only the friend you’re playing sees them.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Doodle Dash by chillshreyansh-netizen, MIT licence. Nib learnt from drawings in Google’s Quick, Draw! collection, CC BY 4.0.',
];
