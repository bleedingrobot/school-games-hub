/**
 * Every fixed line Tandem Drift shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import type { Kind } from '../../../shared/tandem/course';
import { COURSES } from '../../../shared/tandem/courses';
import { NEW_A_DAY, OPEN_AT_START } from '../../../shared/tandem/save';

export const VOICE_FOLDER = 'voice/tandem/';

export const OPENING = 'Starting the engine. One car, two drivers!';

export const JOBS = [
  { name: 'Steering wheel', short: 'You steer!', say: 'You have the steering wheel!' },
  { name: 'Pedals', short: 'You do the pedals!', say: 'You have the pedals!' },
] as const;

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'One car, two drivers!', say: 'One of you steers. The other one does the pedals. You have to work together to stay on the road!' },
  { title: 'The steering wheel', say: 'Steer with the left and right arrows, or the two arrow buttons. You have the horn too. It scares sheep!' },
  { title: 'The pedals', say: 'Up is gas and down is brake. Hold Space, or the Drift button, to slide round a corner. A long slide gives a boost!' },
  { title: 'Turbos', say: 'At a pit stop you both answer two maths questions. Every right answer gives your car a turbo. Either of you can use it!' },
  { title: 'Swap!', say: 'Purple gates swap your jobs. Golden wheels win stars, and stars win silly cars!' },
];
export const GUIDE_DONE = 'Let’s drive!';

export const CALLS = {
  pit: 'Pit stop!', wait: 'Nearly there! The car goes when your partner is done.', won: 'You made it! Great driving, team!', road: 'Out of time! What a road trip!', car: 'You won a new car!',
  world: 'You finished the whole world!', tow: 'Tricky bit? Call the tow truck.', turbo: 'One more turbo!', back: 'Wrong way! Turn around.',
} as const;

/** What to do on each kind of road: for the wheel, then for the pedals. Said the first time it comes up. */
export const HINTS: Record<Kind, readonly [string, string]> = {
  bends: ['Follow the road!', 'Hold the gas!'],
  corners: ['Sharp corners! Turn early.', 'Sharp corners! Slow down a little.'],
  hairpin: ['Tight turn! Keep turning.', 'Tight turn! Brake first, then drift.'],
  sweep: ['Long bend! Hold it steady.', 'Long bend! Drift for a boost.'],
  slalom: ['Weave in and out!', 'Things on the road! Not too fast.'],
  hill: ['Up and over! Stay in the middle.', 'Uphill! Give it gas.'],
  jump: ['Jump! Line up straight.', 'Jump! Go fast!'],
  bridge: ['Narrow bridge! Stay in the middle.', 'Narrow bridge! Go gently.'],
  sheep: ['Sheep! Press the horn.', 'Sheep! Slow down.'],
  gate: ['Gate ahead! Get straight.', 'Gate ahead! Stop if it is shut.'],
  ice: ['Ice! Small turns only.', 'Ice! Go gently.'],
  mud: ['Mud! Steer around it.', 'Mud slows you down. Give it gas.'],
  roll: ['Rolling balls! Dodge them.', 'Rolling balls! Wait for a gap.'],
  boost: ['Boost pads! Drive over them.', 'Boost pads! Hold the gas.'],
  swing: ['Swinging lanterns! Dodge them.', 'Swinging lanterns! Pick your moment.'],
  bounce: ['Bouncy pads! Land straight.', 'Bouncy pads! Keep going.'],
  wind: ['Wind! Steer against it.', 'Wind! Keep it steady.'],
  split: ['Pick a side!', 'Islands ahead! Not too fast.'],
  tunnel: ['Tunnel! Stay in the middle.', 'Tunnel! Keep it steady.'],
  swap: ['Swap gate! You will get the pedals.', 'Swap gate! You will get the wheel.'],
};

export const HOW_TO_PLAY: readonly string[] = [
  'One of you has the steering wheel and the other has the pedals. You need each other!',
  'Wheel: left and right arrows, or A and D. Press H or Space for the horn.',
  'Pedals: up is gas, down is brake, and hold Space to drift. Let go after a long slide for a boost.',
  'On a tablet, use the big buttons.',
  'Turbo: either of you can press E or the Turbo button.',
  'At a pit stop you both answer two maths questions. Each right answer gives your car a turbo.',
  'Want more turbos? Tap the turbos at the top and answer a question. The computer drives your half while you think.',
  'Purple gates swap your jobs. You can also both press Swap.',
  'If you fall in, the car comes back to the last flag. After three falls you can call the tow truck.',
  `There are ${COURSES.length} tracks in five worlds. The first ${OPEN_AT_START} are open. After that, ${NEW_A_DAY} new tracks open each day. You can drive the others again any time.`,
  'Each track has three stars: finish it, get all three golden wheels, and finish inside the time. Stars win cars.',
  'On the Long Road the clock is ticking. Every bit of road and every right answer gives more time.',
  'If a friend’s wifi drops, the computer drives for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Tandem Drift by Deekshant, MIT licence.',
];
