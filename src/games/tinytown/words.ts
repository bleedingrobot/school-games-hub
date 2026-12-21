/**
 * Every fixed line Tiny Town shows and Bella reads (voiceLines.ts builds the clip list from these). Pip is the guide: a
 * pūkeko builder in a yellow hard hat. Numbers that change are never in a spoken line.
 */
import { BRICKS_PER_RIGHT, CART_QUESTIONS, CARTS_A_DAY, PERFECT_BONUS, START_BRICKS } from '../../../shared/tinytown/config';
import { NEXT_STEPS } from '../../../shared/tinytown/progress';
import { NO_BRICKS } from '../../../shared/tinytown/bricks';
import { MAPS } from '../../../shared/tinytown/maps';

export const VOICE_FOLDER = 'tinytown';

export const PIP = {
  welcome: 'Kia ora! I’m Pip. Welcome to Tiny Town!',
  bricks: 'Every piece you build uses one brick. Trees and land shaping are free.',
  start: 'You have some bricks to start. Let’s build a house!',
  cart: 'Answer the questions to fill your brick cart.',
  cartGood: 'Great work! Your new bricks are ready.',
  cartPerfect: 'All five right! You earned bonus bricks!',
  cartSome: 'Nice try! Every right answer gives bricks.',
  noBricks: NO_BRICKS,
  noCarts: 'That’s all your brick carts for today. Come back tomorrow for more!',
  special: 'Try putting pieces together to make special buildings.',
  maps: 'Each map is its own island. Your bricks work on every map.',
  newMap: 'A brand new island! Every piece you build here uses your bricks too.',
  startedOver: 'A fresh start! All the bricks from this map are back.',
} as const;

/** What Pip says when a save opens a map ("You opened Rolling Hills! Tap Maps to go there."). */
export const mapOpenLine = (id: number): string => `You opened ${MAPS[id - 1]?.name ?? 'a new map'}! Tap Maps to go there.`;
const MAP_LINES = MAPS.slice(1).map((m) => mapOpenLine(m.id));

export function howToPlay(): { title: string; text: string }[] {
  return [
    { title: 'Build', text: 'Pick a piece on the bottom bar, then tap the island to put it down. Houses next to each other grow into a town.' },
    { title: 'Bricks', text: `Every piece you build uses one brick. Trees and shaping the land are free. Erasing a piece gives its brick back. You start with ${START_BRICKS} bricks.` },
    { title: 'Brick carts', text: `Tap Get bricks for a brick cart of ${CART_QUESTIONS} questions. Each right answer gives ${BRICKS_PER_RIGHT} bricks, and all ${CART_QUESTIONS} right gives ${PERFECT_BONUS} more. You get ${CARTS_A_DAY} brick carts a day.` },
    { title: 'Special buildings', text: 'Some pieces turn into special buildings when you put them together, like a lighthouse by the sea. Open the Almanac in the menu to see them all.' },
    { title: 'Maps', text: 'Build enough pieces on a map to open the next one. There are five maps, each a new kind of island. Tap Maps to move between them.' },
    { title: 'Look around', text: 'Tap the round arrows to turn the island, or drag it with one finger or the left mouse button.' },
    { title: 'Move and zoom', text: 'Drag with two fingers or the right mouse button to slide the island. Pinch or scroll to zoom, and tap the wings to fly down into your town.' },
  ];
}

/** Every line Pip can say (with the next-step lines, which come from the rules). */
export const PIP_LINES: string[] = [...Object.values(PIP), ...Object.values(NEXT_STEPS), ...MAP_LINES];

export const CREDIT =
  'Tiny Town is built on Little City by Derek Yao and contributors (littlecity.io), shared under the MIT licence. Thank you!';
