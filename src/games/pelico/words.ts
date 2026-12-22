/**
 * Every fixed line Pelico Mania shows and Bella can say (docs/PELICO-PLAN.md): the welcome guide, the maths set lines and
 * How to play (its numbers read from shared/pelico/config.ts). The screens use these words and voiceLines.ts builds the clip
 * list from them, so text and clips can't drift. Maths questions and changing numbers are never read aloud here (the question
 * pop-up has its own Hear it).
 */
import { NEW_STAGES_A_DAY, RIDES_TO_WIN, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/pelico/config';

/** Relative to the page, so it works at any address. */
export const VOICE_FOLDER = 'voice/pelico/';

/** The opening words (while the game loads). */
export const OPENING = 'Helmet on! The golden fish are jumping today.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Pelico Mania!', say: 'Welcome to Pelico Mania! You are a pelican on a very bouncy bike.' },
  { title: 'Catch the fish', say: 'Catch all seven golden fish, then ride to the nest. The arrow shows you the way.' },
  { title: 'Hop and fly', say: 'Tap the wing button to hop. Hold it down to fly. In the air, lean to flip right over.' },
  { title: 'Maths moments', say: 'Super wings, more helmets, gold stars and new bikes each need a maths answer. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Let’s ride!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** The maths set line on the screen (a "set" on the server and the teacher's pages). */
export const visitLine = (answered: number) => `Maths: ${answered} of ${VISIT_QUESTIONS}`;

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  'Hold the right arrow to ride. Hold the left arrow to brake and turn round.',
  'Tap the wing button to hop. Hold it to fly for a little while. Your wings fill up again when you are on the ground.',
  'In the air, lean left or right to flip over. Land on your wheels. A flip fills your wings a bit.',
  'On a computer, use the arrow keys to ride, up or space for your wings, and A and D to lean.',
  'Catch all seven golden fish, then ride to the nest.',
  'You have three helmets. Sea urchins and landing hard on your head each cost one. The sea just puts you back.',
  'Ride fast to go right round a loop. Jellyfish bounce you high, and the wind lifts you up.',
  'Each stage has three stars: finish it, reach its goal, and answer right for the gold star.',
  `The first four stages are ready now. After that, ${NEW_STAGES_A_DAY} new stages open each day. You can ride the others again any time.`,
  'Super wings come once a go. A right answer makes your wings fill up twice as fast.',
  'If you run out of helmets, a right answer gives you two more, once a go.',
  `Stars unlock ${RIDES_TO_WIN} new bikes. Each one needs a right answer to win it.`,
  'In Fish Rush, ride as far as you can before the clock runs out. Every fish gives you more time.',
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Pelico Mania by Bukati, MIT licence.',
];
