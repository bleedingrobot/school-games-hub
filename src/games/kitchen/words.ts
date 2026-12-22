/**
 * Every fixed line Kitchen Sync shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS } from '../../../shared/kitchen/levels';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/kitchen/save';
import type { Why } from '../../../shared/kitchen/state';

export const VOICE_FOLDER = 'voice/kitchen/';

export const OPENING = 'Aprons on! The kitchen is opening.';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Kitchen Sync!', say: 'You are Salty and your mate is Pepper. Two chefs, one kitchen. Work together to cook what people order!' },
  { title: 'Tap where you want to go', say: 'Tap a bench and your chef walks there and uses it. Or walk with the arrow keys or WASD, and press Space to use the bench in front of you.' },
  { title: 'Read the orders', say: 'Each ticket shows a meal and what goes in it. Chop food on a board, cook it in a pan, then put it on a plate.' },
  { title: 'Serve it up', say: 'Take the plate to the window with the bell. Be quick, because orders don’t wait forever!' },
  { title: 'Get some zest', say: 'You both answer maths questions before you start and halfway. Right answers give you zest. Use it to zoom around the kitchen!' },
];
export const GUIDE_DONE = 'Let’s cook!';

export const CALLS = {
  gate: 'Zest time!', wait: 'Nearly there! The kitchen opens when your mate is done.', won: 'Great cooking, chefs!', none: 'So close! Have another go.', rush: 'The kitchen is closed! Great teamwork!',
  prize: 'You won something new!', world: 'You finished the whole place!', last: 'Thirty seconds left!', over: 'Time’s up!',
} as const;

/** What to do next, by the rules' own reason (the arrow on the kitchen shows where). Short: they sit in the top bar. */
export const HINTS: Readonly<Record<Why, string>> = {
  fetch: 'Get some food from this box.', chop: 'Chop it on a board.', cook: 'Put it in here to cook.', take: 'It’s ready! Pick it up.', plate: 'Get a clean plate.',
  add: 'Add it to the plate.', serve: 'Serve it at the window!', wash: 'Wash the dirty plates.', put: 'Put this down on a bench.', bin: 'Put it in the bin.',
};
/** Why the kitchen said no. */
export const NO: Readonly<Record<string, string>> = {
  hands: 'Your hands are full!', plates: 'No clean plates!', empty: 'Nothing here yet!', match: 'Those don’t go together!', window: 'Only full plates go here!', order: 'Nobody ordered that!',
  sink: 'No dirty plates!', needplate: 'You need a plate!', cooking: 'Still cooking!', chopfirst: 'Chop it first!', board: 'That doesn’t need chopping!', full: 'That’s full!', tide: 'Wait till it drains away!',
};

export const HOW_TO_PLAY: readonly string[] = [
  'Tap a bench to walk there and use it. Or walk with the arrow keys or WASD, use the bench in front with Space, and press Z for zest.',
  'A ticket shows the meal, the food that goes in it, and what to do with each one.',
  'Your chef chops and washes up while standing still. Walk away and it stops.',
  'Food in a pan can burn. Take it off when you see the green tick!',
  'You can put food on a plate you are holding, or carry food to a plate on a bench.',
  'Serve orders one after another without missing any to build a streak. Gold tickets are worth double.',
  'You both answer two maths questions before you start and halfway. One right gives two zest, and both right gives three.',
  'Zest makes you walk and chop faster for ten seconds. Want more? Tap the plus next to your zest and answer a question.',
  `There are ${LEVELS.length} kitchens in five places. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new kitchens open each day. You can play the others again any time.`,
  'More points win more stars, up to three in each kitchen. Stars win hats and kitchen tools.',
  'In Dinner Rush the clock is ticking. Every meal and every right answer gives more time.',
  'If a friend’s wifi drops, the computer chef cooks for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Kitchen Sync by tylerbond13, MIT licence.',
];
