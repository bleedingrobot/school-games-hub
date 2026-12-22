/** What is called out. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { PATROLS } from './patrols.js';

export const CALLS = {
  go: 'Here they come!', howl: 'Aroooo! The Big Howl!', treat: 'Treat time, Rangers!', leak: 'A cat got to the den!', down: 'The den needs you!', saved: 'The den is saved!', frozen: 'A Pom is frozen! Tap it!', last: 'Last round! Hold the den!',
  won: 'Good dogs! The biscuits are safe!', beat: 'The boss cat has run home!', lost: 'So close! Have another go.', best: 'New best Long Patrol!', join: 'A new Pom has joined the pack!', champion: 'Every boss cat has gone home. You are the top Den Ranger!',
};
/** Every line, Captain Biscuit and the boss cats too. */
export const ALL_LINES = [...Object.values(CALLS), ...PATROLS.map((p) => p.say)];
