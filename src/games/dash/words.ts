/**
 * Every fixed line Delivery Dash shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list from
 * them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { NEW_RIVALS_A_DAY, OPEN_AT_START, RIVALS } from '../../../shared/dash/config';
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';

export const VOICE_FOLDER = 'voice/dash/';

export const OPENING = 'The parcels are packed. The engine is warm.';

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Delivery Dash!', say: 'Race another driver through a big city full of ramps, bridges and boost pads!' },
  { title: 'Drive', say: 'Drive with the arrow keys or WASD. On a tablet the car goes by itself, and your left thumb steers. Follow the arrows on the road.' },
  { title: 'Drift and turbo', say: 'Hold Space to drift round corners, and let go for a burst of speed. Hold Shift for turbo.' },
  { title: 'Tricks', say: 'Take off from a ramp, then press E or Hop to flip. Press Shift or Turbo to roll.' },
  { title: 'Fuel stop', say: 'Before each race you both answer two maths questions. Right answers fill turbo cells, so your turbo lasts much longer!' },
];
export const GUIDE_DONE = 'Off we go!';

export const CALLS = {
  snack: 'Fuel stop!', wait: 'Tank full! Rolling up to the start line.', legWon: 'You win the race!', legLost: 'They win this race.', legDraw: 'A dead heat!',
  won: 'You did it!', lost: 'So close! Have another go.', draw: 'A draw! What a match.', gift: 'You won something new for your car!',
  gates: 'Gate Race! Drive through all eight gates.', parcels: 'Parcel Dash! Pick up, then drop off, twice.', stunts: 'Stunt Show! Jump, flip and drift for points.',
} as const;

export const HOW_TO_PLAY: readonly string[] = [
  'Drive with the arrow keys or WASD. Space drifts, Shift is turbo, E hops and R puts you back on the road. On a tablet the car goes by itself: steer with your left thumb and tap the buttons.',
  'There are three kinds of race. In a Gate Race, be first through eight gates. In a Parcel Dash, pick up and drop off two parcels. In a Stunt Show, win the most points in a minute.',
  'Follow the arrows on the road. The little map shows the way too.',
  'Hold a drift round a corner, then let go for a burst of speed. The longer the drift, the bigger the burst.',
  'After a big ramp, press E or Hop to flip, or Shift or Turbo to roll. Tricks you start always land.',
  'Yellow boost pads fill your turbo. So does driving close behind another car.',
  'Before each race there is a fuel stop with two maths questions. One right fills two turbo cells, both right fills three.',
  'Against a friend it is the best of three races, one of each kind.',
  `Bay Road has ${RIVALS.length} rivals. You can race the first ${OPEN_AT_START} today. After that, ${NEW_RIVALS_A_DAY === 1 ? 'one new rival comes' : `${NEW_RIVALS_A_DAY} new rivals come`} each day. You can race the others again any time.`,
  'Each rival has three stars: win, win without losing a race, and win after getting both questions right at a fuel stop.',
  'If a friend’s wifi drops, the computer drives for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on Delivery Dash by Lucas Arango, MIT licence.',
];
