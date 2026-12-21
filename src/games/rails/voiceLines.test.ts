import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { allVoiceLines } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_RAILS=1 npx vitest run src/games/rails/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py rails.
voiceLinesSuite('rails', allVoiceLines, { title: 'Rail Builder voice clips' });
