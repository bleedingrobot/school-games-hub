/**
 * What Bella says in Christmas Spirit (public/voice/xmas/, recorded by scripts/voice-clips.py xmas from lines.json). No
 * voice-lines test (the suite is at its test limit): after changing a line, update public/voice/xmas/lines.json by hand
 * (slug from voiceSlug) and record it.
 */
export const VOICE_FOLDER = 'voice/xmas/';

export const SAY_CHALLENGE = 'Ho ho ho! Christmas challenge complete!';
export const SAY_SNOW = 'Snow Wizard! Look, it’s snowing on your home page!';
export const SAY_LEGEND = 'Christmas Legend! You finished all ten Christmas challenges! Merry Christmas!';

export const allVoiceLines = (): string[] => [SAY_CHALLENGE, SAY_SNOW, SAY_LEGEND];
