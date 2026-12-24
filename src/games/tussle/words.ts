/**
 * Every fixed line Tower Tussle shows and Bella can say (docs/TUSSLE-PLAN.md): the welcome guide and How to play, with their
 * numbers from shared/tussle/config.ts. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { NEW_RIVALS_A_DAY, POWERS, RIVALS, RIVALS_OPEN, ROUNDS_A_BREAK, WALL_STAR } from '../../../shared/tussle/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/tussle/';

export const OPENING = 'Stacking the bricks. Nearly ready!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🏰', title: 'Build it tall', say: 'Welcome to Tower Tussle! Build your tower up to the finish line to win. Or knock the other tower flat!' },
  { emoji: '🃏', title: 'Pick a card', say: 'Each round you both choose a card, then the cards turn over together. Building comes first, then the bumping.' },
  { emoji: '🧱', title: 'Pay for it', say: 'Cards cost bricks, stardust or acorns. The small number is how many more you get each round. Can’t pay? Swap a card for a new one.' },
  { emoji: '🛡️', title: 'Mind your wall', say: 'Bumps hit your wall first, so a good wall keeps your tower safe. Watch out for zaps. They fly right over!' },
  { emoji: '⭐', title: 'Win stars', say: 'Right answers win stars. Spend them to make a card count twice, or to hide in a bubble. A wrong answer is fine. You see the right one and play on.' },
];
/** The coach in the first match, against Dozy (coach.ts picks the line). */
export const COACH = {
  win: 'Build your tower up to the finish line to win. Or knock Dozy’s tower flat!',
  stuff: 'Bricks, stardust and acorns pay for cards. The small number is what you get each round.',
  card: 'Tap a bright card, then tap Play. Those are the ones you can pay for.',
  wall: 'Bumps hit your wall before your tower. So keep a wall up!',
  dear: 'You can’t pay for a grey card yet. Save up for it, or swap it for a new card.',
  both: 'You and Dozy pick at the same time. Building comes first, then the bumps.',
  stars: 'You won stars! Tap a star power to see what it does.',
} as const;
export const GUIDE_DONE = 'Let’s build!';

export const HOW_TO_PLAY: readonly string[] = [
  'Build your tower up to the finish line, or knock the other tower flat.',
  'Pick a card and press Play. Both sides choose at the same time, then the cards turn over together.',
  'Bricks, stardust and acorns pay for cards. The small number beside each one is how many more you get every round.',
  'Building happens first, for both of you. Then come the bumps.',
  'Bumps knock down the wall, then the tower. Zaps fly over the wall.',
  'Quick cards are extra. Play one, then still play your main card.',
  `Before the first round and after every ${ROUNDS_A_BREAK} rounds you both get two questions. One right answer wins 2 stars, and two win 3.`,
  `A parcel costs ${POWERS.parcel.cost} star and brings ${POWERS.parcel.each} of everything.`,
  `A new hand costs ${POWERS.hand.cost} star and swaps all your cards.`,
  `Double costs ${POWERS.double.cost} stars and makes your main card count twice.`,
  `A bubble costs ${POWERS.bubble.cost} stars and keeps your tower and wall safe for one round.`,
  `There are ${RIVALS.length} rivals. The first ${RIVALS_OPEN} are open, then ${NEW_RIVALS_A_DAY === 1 ? 'one new one' : `${NEW_RIVALS_A_DAY} new ones`} each day. Play the others again any time.`,
  'Every rival you beat gives you their own card.',
  `Each rival has three stars: win, win with ${WALL_STAR} blocks of wall still standing, and win quickly. Stars win new looks for your tower.`,
  'If you lose, that rival gets a little easier next time.',
  'On the Sky Climb your tower goes up with you, floor after floor. A right answer mends it.',
  'On a keyboard, 1 to 5 choose a card and Enter plays it.',
  'Based on ArcoMage HD by Tom Chen (MIT licence).',
];
