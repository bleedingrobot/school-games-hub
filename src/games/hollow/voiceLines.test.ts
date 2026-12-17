import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { allVoiceLines } from './voiceLines';

// The list scripts/voice-clips.py records. After changing a line, rewrite it with
//   WRITE_VOICE_LINES=1 npx vitest run src/games/hollow/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py hollow.
voiceLinesSuite('hollow', allVoiceLines, { title: 'Harvest Hollow voice clips' });
