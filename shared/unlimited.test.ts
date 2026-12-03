import { describe, expect, it } from 'vitest';
import { isUnlimitedFor, nzToday, turnDay, turnsLeft } from './unlimited';

describe('unlimited turns today', () => {
  it('is on only for that game, on the New Zealand date it was set for, and beats a double day', () => {
    // 11:30 pm UTC on 3 Nov is 12:30 pm on 4 Nov in New Zealand (daylight time).
    const now = new Date('2026-11-03T23:30:00Z');
    expect(nzToday(now)).toBe('2026-11-04');
    const days = { trader: '2026-11-04', monsters: '2026-11-03' };
    expect(isUnlimitedFor(days, 'trader', now)).toBe(true);
    expect(isUnlimitedFor(days, 'monsters', now)).toBe(false);
    expect(isUnlimitedFor(days, 'isles', now)).toBe(false);
    expect(isUnlimitedFor(null, 'trader', now)).toBe(false);
    // Every game reads its day the same way (shared code item 4): unlimited beats double, a teacher counts as unlimited.
    expect(turnDay({ unlimited_days: days, double_days: { trader: '2026-11-04', iron: '2026-11-04' } }, 'trader', { now })).toEqual({ unlimited: true, double: false });
    expect(turnDay({ double_days: { iron: '2026-11-04' } }, 'iron', { now })).toEqual({ unlimited: false, double: true });
    expect(turnDay(null, 'iron', { now, teacher: true })).toEqual({ unlimited: true, double: false });
    expect(turnsLeft(5, 3, { unlimited: false, double: false })).toBe(2);
    expect(turnsLeft(5, 7, { unlimited: false, double: true })).toBe(3);
    expect(turnsLeft(5, 9, { unlimited: false, double: false })).toBe(0);
    expect(turnsLeft(5, 9, { unlimited: true, double: false })).toBeNull();
  });
});
