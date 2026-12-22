/** What is called out. The hub reads them in its own voice (voiceLines.ts makes a clip of each). */
import { MISSIONS } from './missions.js';

export const CALLS = {
  go: 'Stride out!', hot: 'Too hot! Wait a moment.', locked: 'Locked on!', low: 'Armour low! Find a green light.', gold: 'You found a golden cog!', goldie: 'You caught the Goldie!', overdrive: 'Overdrive!', repair: 'Good as new!',
  won: 'Mission complete!', boss: 'You beat the boss!', lost: 'So close! Have another go.', best: 'New best Robot Rush!', wave: 'Wave clear!', champion: 'The Warlord is beaten. You are the greatest mech pilot of all!',
};
/** Every line: the calls, Grandad Cog and the bosses, and each thing to do. */
export const ALL_LINES = [...new Set([...Object.values(CALLS), ...MISSIONS.map((m) => m.say), ...MISSIONS.flatMap((m) => m.steps.map((s) => s.text))])];
