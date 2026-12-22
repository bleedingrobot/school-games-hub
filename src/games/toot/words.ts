/**
 * Every fixed line Toot Together shows and Bella can say. The screens use these words and voiceLines.ts builds the clip list
 * from them, so text and clips can't drift. Names of friends and maths questions are never read here.
 */
import { SET_POINTS, SET_QUESTIONS } from '../../../shared/duo/server';
import { LEVELS } from '../../../shared/toot/levels';
import type { KillCause } from '../../../shared/toot/obstacles';
import { NEW_LEVELS_A_DAY, OPEN_AT_START } from '../../../shared/toot/save';

export const VOICE_FOLDER = 'voice/toot/';

export const OPENING = 'Blowing up the raft. Two hippos, one river!';
/** The hippos by seat. The computer is the second. */
export const HIPPOS = ['Puddle', 'Honk'] as const;

export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Toot Together!', say: 'You are Puddle, the blue hippo. Your mate is Honk, the orange hippo. You share one raft, and it only moves when you toot!' },
  { title: 'Point and toot', say: 'Use the arrow keys or WASD to point where the raft should go, and hold Space to toot. On a tablet, slide your thumb to point, and hold the Toot button.' },
  { title: 'You need each other', say: 'The blue hippo pushes the raft to the right. The orange hippo pushes it to the left. If you both toot, you go straight ahead!' },
  { title: 'Watch your puff', say: 'Tooting uses up your puff. Let go for a moment and it fills again. Start a toot at the same time as your mate for a Toot Sync!' },
  { title: 'Bubbles', say: 'At a question stop you both answer two maths questions. Right answers wrap the raft in bubbles. Each bubble saves you from one pop!' },
];
export const GUIDE_DONE = 'Let’s toot!';

export const CALLS = {
  stop: 'Question stop!', wait: 'Nice work! Off you go when your mate is done.', won: 'You did it! What a team!', wild: 'Time’s up! What a ride!', hat: 'You won a new hat!',
  float: 'Tricky bit? Float past it.', river: 'You finished the whole river!', asleep: 'Your hippo is having a nap. Press any key to wake it!',
} as const;

/** What to say when the raft pops: a word, and how to get past next time. */
export const POPS: Record<KillCause, [string, string]> = {
  spikes: ['Pop!', 'Keep away from the spiky banks.'],
  spinner: ['Spun out!', 'Go past the spinner just after an arm goes by.'],
  mace: ['Bonk!', 'Wait for the swinging ball to pass, then go.'],
  crusher: ['Squashed!', 'Go when the crusher opens.'],
  slider: ['Oops!', 'Go behind the sliding log, not in front.'],
  mine: ['Boom!', 'Steer round the spiky balls.'],
  piston: ['Splat!', 'Look for the shadow, and stay out of it.'],
  whirlpool: ['Down the plughole!', 'Toot hard, away from the whirlpool.'],
  sweeper: ['Swept away!', 'Go past just after the boom swings by.'],
  flame: ['Too hot!', 'Wait for the flames to stop, then go.'],
  fence: ['Snagged!', 'Line up with the gap early.'],
  gate: ['Shut!', 'Wait for the gate to open.'],
  lightning: ['Zap!', 'Stay out of the glowing rings.'],
  tentacle: ['Splash!', 'The tentacle lifts up before it slams. Go after that.'],
  twister: ['Whoosh!', 'Toot away from the twister early.'],
  ship: ['Crunch!', 'Let the ghost ship sail by first.'],
  fall: ['Whee, splash!', 'Stay in the middle. There is no bank here.'],
  reset: ['Back we go!', 'Try again from the last checkpoint.'],
};
export const SNACKS = {
  beans: ['beans!', 'Super strong toots'], chili: ['a chilli!', 'Fire toots that never run out of puff'], prune: ['a prune!', 'Toots that won’t stop'],
} as const;

/** One tip for each level, shown at its start. */
export const TIPS: readonly string[] = [
  'Point up the river and hold toot. Go together!',
  'Bumpers bounce you. Aim for the gaps.',
  'Watch the windmill arms, then go.',
  'Waterweed is slow. Go round it.',
  'Whirlpools pull you in. Keep well away.',
  'Some gates open and shut. Wait for your turn.',
  'Fire jets stop for a moment. Go then!',
  'Geysers push you. Hold your line.',
  'Crushers open and shut. Go one at a time.',
  'Ice is slippery. Toot early to turn.',
  'Swinging booms: go right behind them.',
  'Fast water ahead! Little toots help you steer.',
  'Temple doors slide. Line up early.',
  'Look for the glow before the flames.',
  'Take your time. Slow is safe in here.',
  'Big drops! Point the raft straight.',
  'Use the arrows on the water to go fast.',
  'No banks here. Stay in the middle!',
  'The dragon’s river is fast. Work as a team!',
  'Flames and rocks. Wait, then go together.',
  'The dragon’s belly is tight. Steer gently.',
  'Glowing rings mean lightning. Keep out of them.',
  'Let the ghost ships sail past.',
  'Tentacles lift up before they slam. Go after!',
];
export const WILD_TIP = 'How far can you two get? Every checkpoint gives more time!';

export const HOW_TO_PLAY: readonly string[] = [
  'Point with the arrow keys or WASD and hold Space to toot. Press E or Shift for one big burst. On a tablet, slide your thumb to point and use the two buttons.',
  'Puddle, the blue hippo, pushes right. Honk, the orange hippo, pushes left. Both of you can push forward and back.',
  'A big hopping arrow means your mate wants to go that way, and only you can push it there.',
  'Start your toots at the same time for a Toot Sync. You push much harder!',
  'At a question stop you both answer two maths questions. One right gives one bubble, both right gives two.',
  'Each bubble saves the raft from one pop. With no bubbles you go back to the last checkpoint.',
  'Want more bubbles? Tap the bubbles at the top and answer a question. The computer looks after your hippo while you think.',
  `There are ${LEVELS.length} levels on eight rivers. The first ${OPEN_AT_START} are open. After that, ${NEW_LEVELS_A_DAY} new levels open each day. You can play the others again any time.`,
  'Each level has three stars: finish it, get all three golden ducks, and finish inside the time. Stars win hats.',
  'Wild River never plays the same way twice. Checkpoints and right answers give you more time.',
  'If a friend’s wifi drops, the computer plays for them until they are back.',
  `A maths set is ${SET_QUESTIONS} questions. Finish one for ${SET_POINTS} points, plus 1 for each right answer.`,
  'Based on the open source game Toot Together by Pratik Pakhale, MIT licence.',
];
