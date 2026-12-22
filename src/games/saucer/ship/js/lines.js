/** What is called out. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { MISSIONS } from './missions.js';

export const CALLS = {
  go: 'Beam them up!', golden: 'You found the golden one!', met: 'Target reached! Keep snatching!', list: 'List complete!', caught: 'Spotted! Get out of the light!', mega: 'Mega Beam!', more: 'Extra time!',
  won: 'Mission complete!', beat: 'You beat the rival captain!', lost: 'So close! Have another go.', best: 'New best Sky Rush!', bump: 'Bump! They dropped the lot!', champion: 'Every rival is beaten. You are the captain of the whole galaxy!',
};
/** Every line, the Mothership and the rivals too. */
export const ALL_LINES = [...Object.values(CALLS), ...MISSIONS.map((m) => m.say)];
