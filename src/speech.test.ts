import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { bestVoice, deviceWords, setGameWords, speak, stopSpeaking, useReadAloud } from './speech';
import { LITERACY_CLIPS, literacyWords } from './literacy/words';

describe('useReadAloud default', () => {
  beforeEach(() => localStorage.clear());

  it('is off unless a game asks for on; a saved choice always wins; blocked sound waits for a tap', async () => {
    expect(renderHook(() => useReadAloud()).result.current.on).toBe(false);
    // The device voice is the nicest English one there (James, 4 Dec 2026): Premium/Enhanced/Google/Natural first, Kiwi before
    // American, never a novelty voice like Fred.
    const v = (name: string, lang: string) => ({ name, lang });
    expect(bestVoice([v('Fred', 'en-US'), v('Albert', 'en-US'), v('Thomas', 'fr-FR')])).toBeNull();
    expect(bestVoice([v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Karen (Premium)', 'en-AU')])?.name).toBe('Karen (Premium)');
    expect(bestVoice([v('Microsoft David', 'en-US'), v('Google UK English Female', 'en-GB')])?.name).toBe('Google UK English Female');
    expect(bestVoice([v('Samantha', 'en-US'), v('Catherine', 'en-AU')])?.name).toBe('Catherine');
    expect(renderHook(() => useReadAloud({ defaultOn: true })).result.current.on).toBe(true);
    localStorage.setItem('sgh-read-aloud', 'false');
    expect(renderHook(() => useReadAloud({ defaultOn: true })).result.current.on).toBe(false);
    localStorage.setItem('sgh-read-aloud', 'true');
    expect(renderHook(() => useReadAloud()).result.current.on).toBe(true);

    // A device reads the letter A as the word "a", so its name is written out; the word "A" is left alone.
    expect(['Which word has the long A sound?', 'Long “A” can be “A I”.', 'A cat sat.', 'Say A.'].map(deviceWords)).toEqual(['Which word has the long ay sound?', 'Long “ay” can be “ay I”.', 'A cat sat.', 'Say A.']);

    // When the browser blocks sound (a story that opens by itself), the clip plays on the first tap instead of going quiet.
    const plays: string[] = [];
    let blocked = true;
    class FakeAudio extends EventTarget {
      constructor(public src: string) {
        super();
      }
      play() {
        plays.push(this.src);
        if (blocked) return Promise.reject(Object.assign(new Error('blocked'), { name: 'NotAllowedError' }));
        return Promise.resolve();
      }
      pause() {}
    }
    const real = globalThis.Audio;
    globalThis.Audio = FakeAudio as unknown as typeof Audio;
    try {
      speak('Hello there.', 'voice/test/');
      await Promise.resolve();
      await Promise.resolve();
      expect(plays).toEqual(['voice/test/hello-there.mp3']);
      blocked = false;
      window.dispatchEvent(new Event('pointerdown'));
      expect(plays).toEqual(['voice/test/hello-there.mp3', 'voice/test/hello-there.mp3']);
      // Only once: a second tap doesn't say it again.
      window.dispatchEvent(new Event('pointerdown'));
      expect(plays).toHaveLength(2);
      // While Literacy is picked a game's line that says "maths" says "literacy"; a question's own words never change.
      const back = setGameWords(literacyWords);
      speak('Maths set done!', 'voice/test/');
      speak('We did addition in maths.', LITERACY_CLIPS);
      back();
      speak('Maths set done!', 'voice/test/');
      expect(plays.slice(2)).toEqual(['voice/test/literacy-set-done.mp3', `${LITERACY_CLIPS}we-did-addition-in-maths.mp3`, 'voice/test/maths-set-done.mp3']);
    } finally {
      stopSpeaking();
      globalThis.Audio = real;
    }
  });
});
