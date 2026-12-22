/** What the announcer calls out. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { PILOTS } from './cups.js';

export const CALLS = {
  go: 'Go!', lead: "You're in the lead!", final: 'Final lap!', fell: 'Whoops! Mind the gap!', hyper: 'Hyper boost!', fixed: 'Shields back up!', best: 'New best lap!', forged: 'Your track is ready!',
  first: 'You win!', second: 'Second place!', third: 'Third place!', later: 'Good flying. Have another go!', champion: 'You are the champion of the Star Forge!', draw: 'Draw your track!',
};
export const PLACE_CALLS = ['first', 'second', 'third'];
/** Every line, champions too. */
export const ALL_LINES = [...Object.values(CALLS), ...Object.values(PILOTS).map((p) => p.say).filter(Boolean)];
