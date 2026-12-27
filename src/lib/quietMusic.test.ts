import { afterEach, expect, it, vi } from 'vitest';
import { musicLevel, underVoice, voiceStarts, voiceStops } from './quietMusic';

afterEach(() => vi.useRealTimers());

it('music drops to 10% while a voice talks, stays down between clips, and comes back after the last one', () => {
  vi.useFakeTimers();
  const gain = { gain: { value: 0 }, context: { state: 'running' } };
  underVoice({ createGain: () => gain } as unknown as AudioContext);
  expect(gain.gain.value).toBe(1);
  const [first, second] = [{}, {}];
  voiceStarts(first);
  vi.advanceTimersByTime(300);
  expect(gain.gain.value).toBeCloseTo(0.1);
  voiceStops(first);
  vi.advanceTimersByTime(450); // a breath between two clips
  expect(musicLevel()).toBeCloseTo(0.1);
  voiceStarts(second);
  vi.advanceTimersByTime(2000);
  expect(musicLevel()).toBeCloseTo(0.1);
  voiceStops(second);
  vi.advanceTimersByTime(2000);
  expect(gain.gain.value).toBe(1);
});
