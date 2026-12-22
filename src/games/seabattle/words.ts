/**
 * Every fixed line Sea Battle shows and Bella can say (docs/SEABATTLE-PLAN.md): the welcome guide and How to play, with their
 * numbers from shared/seabattle/config.ts. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { CAPTAINS, CAPTAINS_OPEN, NEW_CAPTAINS_A_DAY, POWERS } from '../../../shared/seabattle/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/seabattle/';

export const OPENING = 'All aboard! The tide is just right.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🚢', title: 'Hide your boats', say: 'Welcome to Sea Battle! First, hide your boats. Drag them where you like, and tap one to turn it.' },
  { emoji: '🎈', title: 'Aim and throw', say: 'Tap squares on the other sea to aim your balls, then press Throw. Both captains throw at the same time.' },
  { emoji: '❌', title: 'Hit or splash', say: 'A red cross is a hit. A white ring is just water. When you get a hit, try the squares beside it.' },
  { emoji: '🫧', title: 'Win pearls', say: 'Right answers win pearls. Spend them on extra balls, a dolphin, a big splash or a bubble. A wrong answer is fine. You see the right one and play on.' },
];
export const GUIDE_DONE = 'Anchors up!';

export const HOW_TO_PLAY: readonly string[] = [
  'Hide your boats, then find theirs. Sink every boat to win.',
  'Tap squares to aim. Tap one again to change your mind. Then press Throw.',
  'With keys: the arrows move, Enter aims, and the space bar throws.',
  'Questions come before the first throw and after every third one. One right answer wins 2 pearls, and two win 3.',
  `An extra ball costs ${POWERS.ball.cost} pearl.`,
  `A dolphin costs ${POWERS.dolphin.cost} pearl. It looks at 9 squares and points to a boat if one is there.`,
  `A big splash costs ${POWERS.big.cost} pearls. One ball soaks the squares beside it too.`,
  `A bubble costs ${POWERS.bubble.cost} pearls. The next hit on your boats bounces off.`,
  'A sunken chest gives 2 pearls to whoever hits it. An octopus squirts ink, so you throw one ball fewer next time.',
  `There are ${CAPTAINS.length} captains in five seas. Each has three stars: win, win with two boats afloat, and win quickly.`,
  `The first ${CAPTAINS_OPEN === 3 ? 'three' : CAPTAINS_OPEN} captains are open now. After that, ${NEW_CAPTAINS_A_DAY === 1 ? 'one new captain' : `${NEW_CAPTAINS_A_DAY} new captains`} can be beaten each day. Play the others again any time.`,
  'If you lose, that captain gets a little easier next time.',
  'On the Long Voyage your boats stay sunk, but a right answer can bring one back.',
  'Based on NavalGame by Ismael Leon, MIT licence.',
];

export const VOYAGE_ABOUT = 'Beat crew after crew with one fleet. How far can you sail?';
export const FRIEND_ABOUT = 'You each play on your own device, with your own questions.';
