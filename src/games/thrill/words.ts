/**
 * Every fixed line Thrill Park shows and Bella reads (voiceLines.ts builds the clip list from these). Kiri is the guide: a
 * cheeky kea park manager in a red cap. Numbers that change are never in a spoken line.
 */
import { CASH_PER_RIGHT, GRANT_QUESTIONS, GRANTS_A_DAY, PERFECT_BONUS } from '../../../shared/thrill/config';
import { NEXT_STEPS } from '../../../shared/thrill/progress';

export const VOICE_FOLDER = 'thrill';

/** "$1,500" from cents. */
export const dollars = (cents: number): string => `$${Math.round(cents / 100).toLocaleString('en-NZ')}`;

export const KIRI = {
  welcome: 'Kia ora! I’m Kiri. Welcome to Thrill Park!',
  build: 'Build rides, food stalls and paths, and keep your guests happy.',
  money: 'Rides cost money. Your guests pay to get in and to ride.',
  grant: 'Need more money? Answer questions to win a park grant.',
  grantGood: 'Great work! Your park grant is in the bank.',
  grantPerfect: 'All five right! You earned a bonus!',
  grantSome: 'Nice try! Every right answer gives money.',
  noGrants: 'That’s all your park grants for today. Come back tomorrow for more!',
  openPark: 'Open a park first, then you can win a park grant.',
  saved: 'Your park is saved.',
  won: 'You reached the park’s goal. Amazing!',
} as const;

export function howToPlay(): { title: string; text: string }[] {
  return [
    { title: 'Your park', text: 'Pick a park to build. Each park has a goal to reach before its deadline, like a number of guests. Your park saves by itself.' },
    { title: 'Build', text: 'Use the buttons on the top bar to build paths, rides, food stalls, scenery and more. Guests walk on paths, so join every ride to a path.' },
    { title: 'Money', text: 'Rides and stalls cost money to build. Guests pay to get in and to ride, so happy guests make your park richer.' },
    { title: 'Park grants', text: `Tap Park grant for ${GRANT_QUESTIONS} questions. Each right answer gives ${dollars(CASH_PER_RIGHT)} for your park, and all ${GRANT_QUESTIONS} right gives ${dollars(PERFECT_BONUS)} more. You get ${GRANTS_A_DAY} park grants a day.` },
    { title: 'Look around', text: 'Drag to move around the park, pinch or scroll to zoom, and tap a guest or a ride to see how it is going.' },
  ];
}

/** Every line Kiri can say (with the next-step lines, which come from the rules). */
export const KIRI_LINES: string[] = [...Object.values(KIRI), ...Object.values(NEXT_STEPS)];

export const CREDIT =
  'Thrill Park is built on OpenCoaster by Tilework Tech and the OpenCoaster contributors (github.com/tilework-tech/opencoaster), shared under the MIT licence. Thank you!';
