import { describe, expect, it } from 'vitest';
import { SPOT_IDS, TIMES } from '../../../shared/reel/config';
import { WEATHERS, type Weather } from '../../../shared/reel/extras';
import { soundscape, spotTrack } from './ambience';

const SOUND_FILES = Object.keys(import.meta.glob('./sounds/*.mp3')).map((f) => f.slice('./sounds/'.length, -'.mp3'.length));

describe('Reel Bay areas', () => {
  it('each has its own track and its own mix of sounds, all of them real files', () => {
    expect(new Set(SPOT_IDS.map(spotTrack)).size).toBe(SPOT_IDS.length);
    expect(SPOT_IDS.map(spotTrack)).not.toContain(null);
    expect(new Set(SPOT_IDS.map((s) => JSON.stringify(soundscape(s, 'day', 'sun')))).size).toBe(SPOT_IDS.length);
    for (const s of SPOT_IDS) for (const t of TIMES) for (const w of Object.keys(WEATHERS) as Weather[]) {
      const { beds, calls } = soundscape(s, t, w);
      expect(calls.length).toBeGreaterThan(0);
      for (const n of [...Object.keys(beds), ...calls.map(([c]) => c)]) expect(SOUND_FILES).toContain(n);
    }
  });
});
