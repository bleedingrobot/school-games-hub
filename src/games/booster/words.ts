/**
 * Every fixed line Booster Draft shows and Bella can say (docs/BOOSTER-PLAN.md): the welcome guide and How to play, with their
 * numbers from shared/booster/config.ts. The screens use these and voiceLines.ts builds the clip list from them.
 */
import { CHEER_AT } from '../../../shared/booster/cards';
import { GRAB_COST, LINE, PARADE, PICKS, ROUNDS, TOUR, TOUR_OPEN } from '../../../shared/booster/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/booster/';
export const OPENING = 'Shuffling the packs. Nearly ready!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🎁', title: 'Open a pack', say: 'Welcome to Booster Draft! Open a pack, keep one card, and pass the rest on. Then a new pack comes to you.' },
  { emoji: '🐾', title: 'Build a team', say: `Creatures come in teams. ${CHEER_AT[0]} of the same team wake up a cheer, and ${CHEER_AT[1]} wake up a big one!` },
  { emoji: '⭐', title: 'Two the same', say: 'Keep two of the same creature and they join up. Now it is level two, and much stronger!' },
  { emoji: '🍪', title: 'Win snacks', say: 'Right answers win snacks. Feed one to a creature and it grows for keeps. A wrong answer is fine. You see the right one and play on.' },
  { emoji: '💥', title: 'Watch them bump', say: 'Then your line battles all by itself! The front ones bump first, so put a creature with lots of hearts in front.' },
];
export const GUIDE_DONE = 'Open a pack!';

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${ROUNDS} rounds. In each one you keep ${PICKS} cards, then your line battles somebody else’s.`,
  'Keep one card from the pack and pass the rest on. The pack you get next was passed to you.',
  'The orange number is bump. The red number is hearts. A creature with no hearts left goes off for a rest.',
  'Two of the same creature join up and go up a level. Three make level three.',
  `${CHEER_AT[0]} of a team in your line wake a cheer. ${CHEER_AT[1]} wake a big cheer.`,
  `Up to ${LINE} creatures stand in your line. The rest wait on the bench, and you can swap them.`,
  'Before each battle you get two questions. One right answer wins 2 snacks, and two win 3.',
  'A snack gives a creature 1 more bump and 1 more heart, for keeps.',
  `Save up ${GRAB_COST} snacks and you can grab two cards from one pack.`,
  'Winning a battle wins crowns: 1 in the first round, and 4 in the last. The most crowns wins the table.',
  'In a class draft everyone plays at the same time. Nobody is ever knocked out.',
  `The Tour has ${TOUR.length} tables. The first ${TOUR_OPEN} are open, then one new one each day. Play the others again any time.`,
  'Finish in the top half to clear a table. Come second or first for more stars, and win new wrappers.',
  'If you miss, that table gets a little easier next time.',
  `In the Long Parade you have ${PARADE.hearts} hearts. How far can one team go?`,
  'Every creature you keep goes in your sticker album. Grow one to level three for a gold sticker.',
  'On a keyboard, the number keys choose a card and Enter keeps it.',
];
