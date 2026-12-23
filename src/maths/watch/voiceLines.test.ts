import { voiceLinesSuite } from '../../kit/voiceLinesSuite';
import { allVoiceLines } from '../../../shared/maths/watch/lessons';

// Bella's lines for "Watch it with Pip". After changing a lesson, rewrite the list with
//   WRITE_VOICE_LINES=1 npx vitest run src/maths/watch/voiceLines.test.ts
// then make the new clips with scripts/voice-clips.py watch-it.
voiceLinesSuite('watch-it', allVoiceLines, { title: 'Watch it with Pip voice clips' });
