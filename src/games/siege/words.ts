/**
 * Every fixed line Snowball Siege shows and Bella can say (docs/SIEGE-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/siege/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { BATTLES_ON_ROAD, LOOKS_TO_WIN, NEW_BATTLES_A_DAY, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/siege/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/siege/';

/** The opening words (while the game loads). */
export const OPENING = 'Woolly hats on. The snow is just right.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Snowball Siege!', say: 'Welcome to Snowball Siege! You are a penguin with a snow fort. Lob snowballs and knock down the other fort.' },
  { title: 'Pack, aim, throw', say: 'Hold to pack a snowball. Hold it longer to throw further. Let go to throw. Move to dodge the ones that come back.' },
  { title: 'Look after your wall', say: 'Your wall keeps you safe. Stand still beside it for a moment and you will patch it up.' },
  { title: 'Maths moments', say: 'Super snow, another chance, gold stars, new looks and double fish each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s throw!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'On a tablet or phone: slide your left thumb to move. Hold your right thumb to pack a snowball, drag to aim, and let go to throw.',
  'With a mouse: W, A, S and D move. Hold the button to pack, point where it should land, and let go.',
  'With keys only: the arrow keys move. Hold the space bar to pack and let go to throw. It aims for you.',
  'Snowballs smash walls. Stand still beside your own wall to patch it. The sun melts all the walls if a battle goes on too long.',
  `Siege Road has ${BATTLES_ON_ROAD} battles. Each battle has three stars: win it, reach its bonus goal, and answer right for the gold star.`,
  `The first three battles are open now. After that, ${NEW_BATTLES_A_DAY === 1 ? 'one new battle' : `${NEW_BATTLES_A_DAY} new battles`} can be won each day. You can play the others again any time.`,
  'If you lose a battle, it gets a little easier next time.',
  'The Blizzard and Snow Party are always open. How many waves can you last? Two friends can share one screen in Snow Party.',
  `Fish buy new looks. There are ${LOOKS_TO_WIN} hats and snowballs to win, and each one needs a right answer.`,
  'Super snow comes once a go. A right answer gives you a shield and quick, heavy triple snowballs.',
  'If you lose, a right answer builds your fort again, once a go.',
  'At the end of a go, a right answer can double your fish.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Snowball Siege by grummpy, MIT licence.',
];
