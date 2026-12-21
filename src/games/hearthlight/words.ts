/**
 * Hearthlight solo's own words (docs/HEARTHLIGHT-PLAN.md): How to play, the pop-up titles at each maths moment and the
 * lantern lines. The fixed lines are read aloud by Bella (public/voice/hearthlight, voiceLines.ts).
 */
import { NEW_DAYS_A_DAY, LANTERN_POINTS, LANTERN_QUESTIONS, type Activity } from '../../../shared/hearthlight/config';

export const VOICE_FOLDER = 'hearthlight';

/** The credit Hearthlight's MIT licence asks for (public/hearthlight/LICENSE). */
export const CREDIT =
  'Hearthlight is by the Hearthlight authors (github.com/Hearthlight/hearthlight.github.io), shared under the MIT licence. Games Hub added the maths moments.';

export const HOW_TO_PLAY: readonly string[] = [
  'You have moved into a little cottage in Marigold Cove. Farm, fish, forage, make friends and help the town grow.',
  'On a laptop, walk with the arrow keys or W A S D. Press E to talk, open and use things. Press Escape for the menu.',
  'On an iPad, drag on the left side to walk, and tap the buttons on the right.',
  `You can start ${NEW_DAYS_A_DAY} new days a day. When they are used up, come back tomorrow for the next one.`,
  'Pay with maths! When you buy something at a shop, answer a question to pay for it.',
  'Open a chest with maths. A right answer finds half as much treasure again.',
  'Fund a town project by counting out the coins with a maths question.',
  'Every new morning starts with three maths questions. Each right one earns 15 coins.',
  `Eight questions light a lantern. A lantern earns ${LANTERN_POINTS} points, plus 1 for each right answer.`,
  'Your game saves by itself, so you can carry on next time on any device.',
];

/** The pop-up's title and note at each maths moment. */
export const MOMENT: Record<Activity, { title: string; note: string; right: string }> = {
  shop: { title: 'Pay with maths!', note: 'Answer to buy it.', right: 'Paid! It’s yours.' },
  chest: { title: 'Open it with maths!', note: 'Right, and you find extra treasure.', right: 'Extra treasure!' },
  project: { title: 'Count it out!', note: 'Answer to fund the town project.', right: 'Funded!' },
  morning: { title: 'Morning maths', note: 'Right answers earn 15 coins each.', right: '+15 coins!' },
};

export const SAY_LANTERN_DONE = 'You lit a lantern! Well done.';

export const lanternLine = (answered: number) => `Lantern: ${answered} of ${LANTERN_QUESTIONS} questions`;
export const lanternDone = (points: number) => `🏮 Lantern lit! +${points} points`;
