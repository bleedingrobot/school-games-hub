/** What the announcer calls out. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { RIVALS } from './league.js';

export const CALLS = {
  go: 'Riot!', lead: "You're in the lead!", final: 'Final lap!', lava: 'Splash! Into the lava!', overdrive: 'Overdrive!', fixed: 'Good as new!', best: 'New best lap!',
  first: 'And the winner is you!', second: 'Second place!', third: 'Third place!', fourth: 'Fourth place. Have another go!', champion: 'You are the champion of the Riot League!',
  ko1: 'Boom!', ko2: 'Got one!', ko3: 'See you later!', ko4: 'Next, please!',
};
export const KO_CALLS = ['ko1', 'ko2', 'ko3', 'ko4'];
export const PLACE_CALLS = ['first', 'second', 'third', 'fourth'];
/** Every line, bosses too. */
export const ALL_LINES = [...Object.values(CALLS), ...Object.values(RIVALS).map((r) => r.say).filter(Boolean)];
