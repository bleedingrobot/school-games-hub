/**
 * Every fixed line Dungeon Scoundrel shows and Bella can say (docs/SCOUNDREL-PLAN.md). The screens use these words and voiceLines.ts
 * builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here.
 */
import { FIRST_FLOORS, HEROES, LEVELS, SPECIALS, STAR_STREAK, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/scoundrel/config';
import type { State } from '../../../shared/scoundrel/rules';
import { preview } from '../../../shared/scoundrel/rules';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/scoundrel/';

export const OPENING = 'Goldwing the dragon pinched the whole village’s treasure. You’re going to pinch it back.';

export const GUIDE: readonly { emoji: string; title: string; say: string }[] = [
  { emoji: '🦊', title: 'You are the Scoundrel!', say: 'Goldwing the dragon pinched the whole village’s treasure. You’re going to pinch it back.' },
  { emoji: '🍳', title: 'Grab a weapon, then bop!', say: 'Every room has four cards. Your weapon’s number comes off the monster’s number. What’s left comes off your hearts.' },
  { emoji: '🚪', title: 'Leave one behind', say: 'Use three cards and you can move on. The last one comes with you to the next room, so leave a good one!' },
];
export const GUIDE_DONE = 'Off we sneak!';
export const SAY_VISIT_DONE = 'Maths set done! Well done.';
export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tap a card to use it. Monsters show how many hearts a bop will cost you.',
  'A weapon breaks after 3 bops. Save strong ones for strong monsters.',
  'A bop that costs no hearts is perfect. Perfect bops in a row make you stronger. Picking up a new weapon starts the count again.',
  'One potion a room. Any more just get poured away.',
  'Tap the pocket button on a card to save it for later.',
  'Don’t like a room? Run away before you touch it, but not twice in a row.',
  'Bosses need a weapon. When you go on, more monsters come and the boss gives you a thump, so be quick.',
  `Each floor has 3 stars: clear it, keep half your hearts, and get ${STAR_STREAK} perfect bops in a row.`,
  `There are ${LEVELS} floors. The first ${FIRST_FLOORS} are open on day one, then a new one opens each day.`,
  'The Deep never ends. The daily deck is the same for the whole school.',
  'Charms last for one trip. Things in your hideout are yours for good.',
  `Some things need a right maths answer: ${VISIT_QUESTIONS} make a set. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Dungeon Scoundrel by Gabriel Lima, MIT licence.',
];

/** Why a move is a good idea, for the hint. */
export function tipFor(s: State, move: string): string {
  const i = Number(move.slice(1));
  const c = move[0] === 'c' || move[0] === 'h' ? s.room[i] : move[0] === 'p' ? s.pocket[i] : null;
  if (move[0] === 'h') return 'Pop this in your pocket for later.';
  if (c) {
    if (c.kind === 'boss') return 'Hit the boss!';
    if (c.kind === 'weapon') return s.weapon ? 'A fresh weapon will help.' : 'Grab a weapon first.';
    if (c.kind === 'potion') return s.drunk ? 'You’re full, so this one just goes.' : 'Time for a potion.';
    if (c.kind === 'special') return SPECIALS[c.v].about;
    return preview(s, c).hurt === 0 ? 'You can bop this one for free!' : s.weapon ? 'Your weapon helps with this one.' : s.room.some((x) => x.kind === 'potion') && !s.drunk ? 'Take the hit, then have a potion.' : 'Get this one out of the way.';
  }
  if (move === 'n') return s.room.some((x) => x.kind === 'boss') ? 'Call the next lot of cards.' : 'Leave that one and sneak on.';
  if (move === 'r') return 'Too tough! Run away from this room.';
  if (move === 'a') return `Use your ${HEROES[s.setup.hero].power?.name}!`;
  if (move[0] === 'w') return 'Sharpen up your weapon.';
  return 'Try this one.';
}
