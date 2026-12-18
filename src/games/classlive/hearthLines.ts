/** Hearthlight's Bella lines (docs/HEARTH-PLAN.md): How to play and a few calls. No names, no numbers. */
/** How to play, read by Bella (HowTo.tsx; clips in voiceLines.ts). */
export const HEARTH_HOWTO = [
  'Hearthlight is a cozy adventure. Your class is split into crews, and each crew shares one hero.',
  'One of you steers the hero on your device. Every three minutes the next crewmate takes over.',
  'Not steering? Answer questions. Each right answer gives you a spark.',
  'Spend sparks on help for your hero: a heal, a shield, a power up, a lantern blast or stardust.',
  'Explore, fight the gloom and play the festival games together on the big screen!',
] as const;

export const HEARTH_LINES = {
  hearthStart: ['Welcome to Hearthlight! Find your crew!', 'Light the lanterns, crews! Here we go!'],
  hearthBoon: ['A boon for the hero!', 'Sparks to the rescue!', 'Great maths! Help is on the way!'],
} as Record<string, readonly string[]>;

export const allHearthLines = (): string[] => [...Object.values(HEARTH_LINES).flat(), ...HEARTH_HOWTO];

