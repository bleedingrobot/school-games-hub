/** What is called out over a race. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { RIVALS } from './league.js';

export const CALLS = {
  go: 'Go, go, go!', lead: "You're in the lead!", final: 'Final lap!', boost: 'Super Boost!', dolphins: 'Here come the dolphins!', best: 'New best lap!',
  first: 'And the winner is you!', second: 'Second place!', third: 'Third place!', fourth: 'Fourth place. Have another go!', champion: 'You are the champion of the Wave Cup!',
  air1: 'Big air!', air2: 'Look at you fly!', air3: 'What a jump!',
};
export const AIR_CALLS = ['air1', 'air2', 'air3'];
export const PLACE_CALLS = ['first', 'second', 'third', 'fourth'];
/** Every line, bosses too. */
export const ALL_LINES = [...Object.values(CALLS), ...Object.values(RIVALS).map((r) => r.say).filter(Boolean)];
