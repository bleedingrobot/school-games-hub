/**
 * Every fixed line Spellbound Orbit shows and Bella can say (docs/ORBIT-PLAN.md): the welcome guide, the maths set lines, the
 * calls the game makes and How to play (its numbers read from shared/orbit/config.ts). The screens use these words and
 * voiceLines.ts builds the clip list from them, so text and clips can't drift. Maths questions and changing numbers are
 * never read aloud here (the question pop-up has its own Hear it).
 */
import { FIRST_NIGHTS, HEROES_TO_UNLOCK, LEVELS, STARLIGHT_SECONDS, VISIT_POINTS, VISIT_QUESTIONS } from '../../../shared/orbit/config';

/** Relative to the page, so it works wherever the site is served from. */
export const VOICE_FOLDER = 'voice/orbit/';

/** The opening words (while the game loads). */
export const OPENING = 'When the sun goes down, the grumbly things come out. Luckily, wizards never sleep.';

/** The welcome guide, one card at a time (first go, and again from Goals). */
export const GUIDE: readonly { title: string; say: string }[] = [
  { title: 'Welcome to Spellbound Orbit!', say: 'Your wizards fly round the planet and fire at foes all by themselves. Keep the planet safe until morning.' },
  { title: 'Cast your spells', say: 'When a wizard button glows, the spell is ready. Tap the button, then tap the sky where the foes are. When the Big Bang is full, set it off!' },
  { title: 'Build your team', say: 'Foes drop gold. Between waves, tap Team to add wizards and make them stronger. Tap Spend it for me if you can’t choose.' },
  { title: 'Maths moments', say: 'The golden buttons need a maths answer: Starlight, Mend, Second Dawn, two relics, double crystals and new wizards. A wrong answer is fine. You see the right one and carry on.' },
];

export const GUIDE_DONE = 'Wands up! Here they come.';

export const SAY_VISIT_DONE = 'Maths set done! Well done.';

/** Lines the game itself says while playing (public/orbit/js/ui.js, SND.say). */
export const CALLS: readonly string[] = ['Boss coming!', 'Night won!', 'Every planet is safe!', 'Good try!', 'Big Bang!', 'Starlight!', 'Second Dawn!', 'A new wizard joins you!'];

export const visitDone = (points: number) => `Maths set done! +${points} points`;

export const HOW_TO_PLAY: readonly string[] = [
  `There are ${LEVELS} nights on 5 planets, with a boss on the last night of each planet.`,
  'Wizards fire by themselves. You cast the spells: tap a glowing button, then tap the sky.',
  'On a computer: Q, W, E, R, T and Y cast spells, F sets off the Big Bang, and Space starts a wave.',
  'Touch glowing runes to help your helpers. Catch falling stars for extra gold.',
  'After each wave, pick a relic. Relics help for the rest of the night.',
  'Each night has 3 stars. All 3 stars opens the night on Hard.',
  `The first ${FIRST_NIGHTS} nights are open on day one. After that, a new one opens each day.`,
  'Spend crystals in the Spellbook. What you learn there helps every night.',
  'The Long Night opens after night 3. See how many waves you can last, and carry on another day.',
  `Starlight makes everyone twice as strong for ${STARLIGHT_SECONDS} seconds, once a night. It needs a right answer.`,
  'Mend gives the planet health back when it is low, once a night. It needs a right answer.',
  'If the planet is worn out, Second Dawn wakes it up again, once a night. It needs a right answer.',
  `The other ${HEROES_TO_UNLOCK} wizards join you when you win more nights and answer one question right for each.`,
  `A maths set is ${VISIT_QUESTIONS} maths moments. Finish one for ${VISIT_POINTS} points, plus 1 for each right answer.`,
  'Based on Spellbound Orbit by goodstuff2, MIT licence.',
];
