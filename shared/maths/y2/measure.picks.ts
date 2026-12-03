/** Year 2 Measure card: pick questions whose right choice is a word or a time. Checked from the screen text. */
import { expect } from 'vitest';

type Check = (parts: string[], prompt: string, right: string, wrong: string[]) => void;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** A coin or note as cents: "20c" is 20, "$2" is 200, "$10" is 1000. */
const cents = (label: string) => (label.startsWith('$') ? 100 * Number(label.slice(1)) : Number(label.replace('c', '')));

/** A length of time in the smallest unit: weeks as 7 days, hours as 60 minutes, years as 12 months. */
const length = (label: string) => {
  const [n, unit] = label.split(' ');
  return Number(n) * ({ day: 1, week: 7, minute: 1, hour: 60, month: 1, year: 12 }[unit.replace(/s$/, '')] as number);
};

const byLabel = (rightLabel: (parts: string[]) => string): Check => (parts, _p, right, wrong) => {
  const label = rightLabel(parts);
  expect(right, parts.join(' ')).toBe(label);
  for (const w of wrong) expect(w, parts.join(' ')).not.toBe(label);
};

const monthNumber = (name: string) => MONTHS.indexOf(name) + 1;

export const PICK_CHECKS: Record<string, Check> = {
  'coin2:most': (parts, _p, right, wrong) => {
    const all = [right, ...wrong];
    // All coins or all notes, never mixed: a coin's label has "c" or is $1 or $2, a note is $5 or more.
    const notes = all.map((l) => /^\$(5|10|20|50|100)$/.test(l));
    expect(new Set(notes).size, parts.join(' ')).toBe(1);
    const top = Math.max(...all.map(cents));
    expect(cents(right), parts.join(' ')).toBe(top);
    for (const w of wrong) expect(cents(w), `${parts.join(' ')} ${w}`).toBeLessThan(top);
  },
  'clk2:read': (parts, _p, right, wrong) => {
    const hour = Number(/^Short hand (?:between|just past) (\d+)/.exec(parts[0])![1]);
    const hand = Number(/^long hand on the (\d+):$/.exec(parts[1])![1]);
    const label = hand === 6 ? `half past ${hour}` : hand === 3 ? `quarter past ${hour}` : `${hour} o'clock`;
    byLabel(() => label)(parts, '', right, wrong);
  },
  'mon2:after': byLabel((parts) => MONTHS[monthNumber(/^The month after (\w+)$/.exec(parts[0])![1]) % 12]),
  'mon2:before': byLabel((parts) => MONTHS[(monthNumber(/^The month before (\w+)$/.exec(parts[0])![1]) + 10) % 12]),
  'mon2:nth': byLabel((parts) => MONTHS[Number(/^The (\d+)(?:st|nd|rd|th) month$/.exec(parts[0])![1]) - 1]),
  'mon2:season': byLabel((parts) => {
    const m = monthNumber(/^(\w+) is in$/.exec(parts[0])![1]);
    // New Zealand: December to February is summer, then every three months the season moves on.
    return ['Summer', 'Autumn', 'Winter', 'Spring'][Math.floor((m % 12) / 3)];
  }),
  'tim2:longer': (parts, _p, right, wrong) => {
    const where = parts.join(' ');
    const longest = /^The longest time$/.test(parts[0]);
    if (longest) {
      expect(length(right), where).toBeGreaterThan(Math.max(...wrong.map(length)));
    } else {
      const unit = /^Longer than (1 \w+)$/.exec(parts[0])![1];
      expect(length(right), where).toBeGreaterThan(length(unit));
      for (const w of wrong) expect(length(w), `${where} ${w}`).toBeLessThan(length(unit));
    }
  },
};
