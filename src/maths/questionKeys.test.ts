import { describe, expect, it } from 'vitest';
import { typeChoice } from './questionKeys';

describe('typing a number choice', () => {
  const labels = ['2.5', '12', '12.5', '25'];
  const type = (keys: string) => [...keys].reduce<{ buffer: string; pick?: number; onPause?: number }>((s, k) => (s.pick !== undefined ? s : typeChoice(s.buffer, k, labels)), { buffer: '' });

  it('picks the number typed, not the place of its first digit (12.5 on a ruler, 9 Dec 2026)', () => {
    expect(type('12.5').pick).toBe(2);
    expect(type('25').pick).toBe(3);
  });
  it('waits while a longer choice could still be meant, then picks the whole number on a pause', () => {
    expect(type('12')).toMatchObject({ buffer: '12', onPause: 1 });
  });
  it('a lone digit still picks by place on a pause, and straight away when no choice starts with it', () => {
    expect(type('1')).toMatchObject({ buffer: '1', onPause: 0 });
    expect(type('4').pick).toBe(3);
  });
  it('words or pictures as choices: 1 to 4 pick by place', () => {
    expect(typeChoice('', '2', ['north', 'south', 'east', 'west']).pick).toBe(1);
  });
});
