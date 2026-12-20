/**
 * Every fixed line Merry’s Big Escape shows and Bella can say (docs/MERRY-PLAN.md): the welcome guide, the voyage lines and
 * How to play (its numbers read from shared/merry/config.ts). The screens use these words and voiceLines.ts builds the
 * clip list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here
 * (the question pop-up has its own Hear it).
 */
import { TIN_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/merry/config';

/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
export const VOICE_FOLDER = 'voice/merry/';

/** The original game's opening words (its title screen). */
export const OPENING = 'A muddy-pawed adventure for dogs who follow their noses.';

/** The welcome guide, one card at a time (first go, and again from How to play). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Merry’s Big Escape!', say: 'Welcome to Merry’s Big Escape! You are a dog, and the garden gate is open. Pick your dog and sniff your way out.' },
  { title: 'Walk and look', say: 'On a tablet, drag on the left to walk and on the right to look. On a computer, use the arrow keys and the mouse.' },
  { title: 'Help the neighbours', say: 'In town, do jobs for the neighbours, make dog pals, play games and catch the bus to days out.' },
  { title: 'Maths moments', say: 'After a big win, answer a maths question for double stars. If Doug the dog warden catches you, answer to talk him round. And when the treat tin is full, tap it for bonus stars.' },
];
export const GUIDE_DONE = 'Let’s go!';

export const SAY_VISIT_DONE = 'Maths walk done! Good dog.';

/** The maths set line beside the buttons (a "walk" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;
export const visitDone = (points: number) => `Maths walk done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Tablets and phones: drag on the left to walk (push far for zoomies), drag on the right to look, and tap the buttons to jump, sniff, dig and woof.',
  'Computers: arrow keys or WASD to walk, Shift for zoomies, Space to jump, hold F to sniff, E to dig or grab, Q to woof, and drag the mouse to look.',
  'First, escape your garden. Then the whole neighbourhood is yours: the woods, the farm, the beach and more.',
  'Pick a job from the Lost and Found board to help a neighbour. Win a dog’s game and they become your pal.',
  'Too much mischief and Doug the dog warden comes after you. Run, or hide!',
  'Win a big pawful of stars and you can try Double stars! A right answer gives you those stars again.',
  'Caught by Doug? Answer right to talk him round. A wrong answer means a trip to the Sunny Paws rescue centre, and a sneaky escape.',
  `The Treat tin fills up every ${Math.round(TIN_SECONDS / 60)} minutes you play. Tap it and answer right for bonus stars.`,
  'Stars level up your dog, and new levels unlock collars, bandanas and hats.',
  `A maths walk is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
