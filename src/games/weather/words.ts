/**
 * Every fixed line Tiny Weather shows and Bella can say (docs/WEATHER-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/weather/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { DRINK_SECONDS, FIRST_FORECASTS, FRIENDS_TO_WIN, LEVELS, NEW_LEVELS_A_DAY, RAINBOW_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/weather/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/weather/';

/** The opening words (while the game loads). */
export const OPENING = 'You are a small cloud, and the village needs you!';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Tiny Weather!', say: 'This is Puff. Puff is a small cloud who looks after a village. Everybody needs a bit of weather!' },
  { title: 'Grant their wishes', say: 'Look for the bubbles. Float over, then hold the button that matches. Rain on the garden, blow the washing dry!' },
  { title: 'Mind the ring', say: 'The ring round a bubble shows how long they will wait. Help the red ones first. The wrong weather makes people grumpy!' },
  { title: 'Drink up', say: 'Rain and snow make you smaller. Float over the sea or a lake to fill up again.' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: big drinks, rainbows, new clouds and more. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Off you float!';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (src/games/weather/village/js/main.js, say). */
export const CALLS: readonly string[] = [
  'Here comes Grumbo!', 'Bye bye, Grumbo!', 'Rush hour! Everybody wants something!', 'You found a hidden critter!',
  'What a cloud! Ten in a row!', 'A perfect day!', 'What a lovely day!', 'You looked after every village! Amazing!',
  'Everybody went inside. Try again!', 'What a day! Time for a nap.', 'Big drink! You are full to the top.',
  'A rainbow! Everybody can wait a little longer.', 'Everybody came back out!', 'A new cloud!',
];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} forecasts in 6 places. Keep the village happy until the day is over.`,
  'On a tablet or phone: drag anywhere to float, and hold a button to make weather.',
  'On a computer: move the mouse to float and hold its button for weather. Or use the arrow keys, and hold 1, 2, 3 or 4.',
  'Your weather lands in the white ring under the cloud.',
  'Rain waters gardens and puts out fires. Wind dries washing and pushes things home. Snow freezes ponds.',
  'A cloud picture means shade. Just sit still over them.',
  'Zap wakes up machines. Never zap gardens or people!',
  'Wind pushes things away from you, so get behind a hat or a boat and blow it to its flag.',
  'No grumbles all day wins 3 suns. One or two grumbles wins 2 suns.',
  'Golden wishes give extra sunbeams.',
  'Grumbo the storm cloud rains on everything. Get close and blow him off the edge.',
  'A critter hides in every forecast. Look for a twinkle and try your weather on it.',
  `The first ${FIRST_FORECASTS} forecasts are open on day one. After that, ${NEW_LEVELS_A_DAY} new ones open each day.`,
  'Forever Day opens after forecast 4. How many wishes can you grant?',
  'Sunbeams buy funny rain, like petals, stars and fish.',
  `A big drink keeps you full for ${DRINK_SECONDS} seconds, once a go. It needs a right answer.`,
  `A rainbow keeps everybody patient for ${RAINBOW_SECONDS} seconds, once a go. It needs a right answer.`,
  'If everybody goes inside, one right answer brings them back out, once a go.',
  `There are ${FRIENDS_TO_WIN} more clouds. Each one opens after a forecast and needs one right answer.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
];
