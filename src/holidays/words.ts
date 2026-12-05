/**
 * What Bella says in the holiday quests (public/voice/holidays/, recorded by scripts/voice-clips.py holidays from
 * lines.json). The lines live in HOLIDAY_QUESTS (shared/holidays/quests.ts, `say`). No voice-lines test (the suite is at its
 * test limit): after changing a line, update public/voice/holidays/lines.json by hand (slug from voiceSlug) and record it.
 */
import { HOLIDAY_QUESTS } from '../../shared/holidays/quests';

export const VOICE_FOLDER = 'voice/holidays/';

export const allVoiceLines = (): string[] => HOLIDAY_QUESTS.flatMap((q) => [q.say.done, q.say.legend]);
