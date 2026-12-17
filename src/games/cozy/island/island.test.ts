import { afterEach, describe, expect, it, vi } from 'vitest';
import { installCore } from './core';

/** Just the island's core (saving, seasons, maths moments): no WebGL needed. */
function core(saved: Record<string, unknown> | null, ask = vi.fn(async () => true)) {
  const root = document.createElement('div');
  const saves: Record<string, unknown>[] = [];
  const Cozy: Record<string, any> = {};
  installCore(Cozy, { root, saved, onSave: (state: Record<string, unknown>) => saves.push(state), ask, sharedAudio: () => null });
  return { Cozy, saves, ask };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('the island core', () => {
  it('reads the save it was given and reports changes about 2 s later, with the same keys', () => {
    vi.useFakeTimers();
    const { Cozy, saves } = core({ 'p.fish': 3, pantry: { fish: { Perch: 1 }, crops: {}, dishes: {} }, junk: 'x' });
    expect(Cozy.progress.get('fish')).toBe(3);
    expect(Cozy.pantry.count('fish', 'Perch')).toBe(1);
    Cozy.progress.add('fish');
    Cozy.pantry.add('crops', 'tomato');
    expect(saves).toEqual([]);
    vi.advanceTimersByTime(2100);
    expect(saves).toHaveLength(1);
    expect(saves[0]).toEqual({ 'p.fish': 4, pantry: { fish: { Perch: 1 }, crops: { tomato: 1 }, dishes: {} } });
  });

  it('uses New Zealand seasons', () => {
    const { Cozy } = core(null);
    expect(Cozy.calendarSeason(new Date(2026, 11, 17))).toBe('summer');
    expect(Cozy.calendarSeason(new Date(2026, 3, 1))).toBe('autumn');
    expect(Cozy.calendarSeason(new Date(2026, 6, 1))).toBe('winter');
    expect(Cozy.calendarSeason(new Date(2026, 9, 1))).toBe('spring');
  });

  it('asks one maths question at a time and gives nothing when the ask fails', async () => {
    let answer: (right: boolean) => void = () => {};
    const ask = vi.fn(() => new Promise<boolean>((done) => { answer = done; }));
    const { Cozy } = core(null, ask);
    const results: boolean[] = [];
    expect(Cozy.askMaths('fish', (right: boolean) => results.push(right))).toBe(true);
    expect(Cozy.askMaths('fish', (right: boolean) => results.push(right))).toBe(false);
    expect(Cozy.blocked()).toBe(true);
    answer(true);
    await Promise.resolve();
    await Promise.resolve();
    expect(results).toEqual([true]);
    expect(ask).toHaveBeenCalledTimes(1);

    ask.mockImplementationOnce(() => Promise.reject(new Error('offline')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(Cozy.askMaths('garden', (right: boolean) => results.push(right))).toBe(true);
    await new Promise((done) => setTimeout(done, 0));
    expect(results).toEqual([true, false]);
  });
});
