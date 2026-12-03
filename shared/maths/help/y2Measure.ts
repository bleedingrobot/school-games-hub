/**
 * Help me for the Year 2 Measure card (docs/plans/ladder-y2/PLAN.md): coins and notes, half past and quarter past,
 * months and seasons, time units. Each helper recognises only its own Year 2 question (exact parts and prompt), because
 * these run before every other helper and must never catch an older Year 4-6 time or money question.
 */
import type { HelpCard, HelpQuestion, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
const prompt = (q: HelpQuestion) => q.prompt ?? '';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = (i: number) => MONTHS[((i % 12) + 12) % 12];
const indexOfMonth = (name: string) => MONTHS.indexOf(name);

// ---------------------------------------------------------------- coins and notes

const coinMost: Helper = (q) => {
  const p = q.parts;
  const m = /^The (coin|note) worth the most$/.exec(p[0] ?? '');
  if (!m || p.length !== 3 || p[1] !== 'is' || p[2] !== '?' || prompt(q) !== `Which ${m[1]} is worth the most?`) return null;
  if (m[1] === 'note') {
    return card('coins', 'Look at the numbers',
      'Every note says how many dollars it is worth: a $10 note is 10 dollars.',
      'Look at the number on each note.',
      'Which note has the biggest number? ?');
  }
  return card('coins', 'Change them all to cents',
    'The size of a coin does not tell you what it is worth. Look at the number and the sign.',
    '$1 is the same as 100c. $2 is the same as 200c.',
    'Now think of every coin in cents. Which one is worth the most? ?');
};

const coinSame: Helper = (q) => {
  const p = q.parts;
  const m = /^(\d+) coins of (10c|20c|50c|\$1|\$2)$/.exec(p[0] ?? '');
  const dollars = p.length === 4 && p[1] === 'make' && p[2] === '$' && p[3] === '?';
  const cents = p.length === 4 && p[1] === 'make' && p[2] === '?' && p[3] === 'c';
  if (!m || (!dollars && !cents) || dollars !== m[2].startsWith('$')) return null;
  const n = Number(m[1]);
  const v = Number(m[2].replace(/\D/g, ''));
  const seq = Array.from({ length: n - 1 }, (_, i) => v * (i + 1)).join(', ');
  return card('coins', `Count in ${v}s`,
    `Each coin is worth ${m[2]}. There are ${n} coins.`,
    `Count in ${v}s, one for each coin.`,
    `${seq}, ?`);
};

const NOTE_VALUES = new Set([5, 10, 20, 50, 100]);

const noteAdd: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 6 && p.length !== 8) return null;
  const tail = p.slice(-3);
  if (tail[0] !== '=' || tail[1] !== '$' || tail[2] !== '?') return null;
  const values: number[] = [];
  for (let i = 0; i < p.length - 3; i++) {
    const m = i % 2 === 0 ? /^\$(\d+)$/.exec(p[i]) : p[i] === '+' ? [] : null;
    if (!m) return null;
    if (i % 2 === 0) values.push(Number(m[1]));
  }
  // Every note is a real note, and one is $10 or more (Year 4's whole-dollar sums use 1 to 9).
  if (values.some((v) => !NOTE_VALUES.has(v)) || Math.max(...values) < 10) return null;
  if (values.length === 2) {
    return card('coins', 'Add one note at a time', 'Start with the biggest note.', `Say its value, then add the next note on: $${values[0]} + $${values[1]} = ?`);
  }
  const first = values[0] + values[1];
  return card('coins', 'Add one note at a time', 'Add the first two notes.', `$${values[0]} + $${values[1]} = $${first}.`, `Now add the last note: $${first} + $${values[2]} = ?`);
};

const FIT: Record<string, number> = { '$1': 100, '$2': 200 };

const coinInDollar: Helper = (q) => {
  const p = q.parts;
  const m = /^coins of (10c|20c|50c|\$1)$/.exec(p[3] ?? '');
  if (!m || p.length !== 4 || p[1] !== '=' || p[2] !== '?' || !FIT[p[0]]) return null;
  const total = FIT[p[0]];
  const coin = m[1] === '$1' ? 100 : Number(m[1].replace('c', ''));
  if (total % coin !== 0 || total === coin) return null;
  const count = total / coin;
  const show = (c: number) => `${c}c`;
  const terms = Array.from({ length: Math.min(count - 1, 3) }, (_, i) => show(coin * (i + 1)));
  return card('coins', 'Count up to the total',
    `${p[0]} is the same as ${total}c.`,
    `Each coin is ${m[1]}. Count up by ${m[1]} each time, one for each coin: ${terms.join(', ')}${count - 1 > 3 ? ', ...' : ''}`,
    `Keep going until you reach ${show(total)}. How many coins did you count? ?`);
};

// ---------------------------------------------------------------- clocks

const clockRead: Helper = (q) => {
  const p = q.parts;
  const a = /^Short hand (?:between (\d+) and (\d+)|just past (\d+)),$/.exec(p[0] ?? '');
  const b = /^long hand on the (3|6):$/.exec(p[1] ?? '');
  if (!a || !b || p.length !== 3 || p[2] !== '?' || prompt(q) !== 'What time does the clock show?') return null;
  const h = Number(a[1] ?? a[3]);
  void h;
  const hourStep = a[1] ? 'The short hand tells the hour. Which number has it passed? It has not got to the next one yet.' : 'The short hand tells the hour. Which number has it just passed?';
  return card('clock', 'Short hand, then long hand', hourStep,
    'The long hand on the 3 has gone a quarter of the way round: quarter past. On the 6 it has gone half way round: half past.',
    'Where is the long hand on this clock? Quarter past or half past, and which hour? ?');
};

const clockSay: Helper = (q) => {
  const p = q.parts;
  const m = /^(Half past|Quarter past) (\d+)$/.exec(p[0] ?? '');
  if (!m || p.length !== 4 || p[1] !== 'is' || p[2] !== `${m[2]}:` || p[3] !== '?') return null;
  if (m[1] === 'Half past') {
    return card('clock', 'Half way round', 'Half past: the long hand has gone half way round the clock, to the 6.', 'Each number is 5 minutes. Count in 5s to the 6:', '5, 10, 15, 20, 25, ?');
  }
  return card('clock', 'A quarter of the way round', 'Quarter past: the long hand has gone a quarter of the way round the clock, to the 3.', 'Each number is 5 minutes. Count in 5s to the 3:', '5, 10, ?');
};

// ---------------------------------------------------------------- months and seasons

const monthAfter: Helper = (q) => {
  const p = q.parts;
  const m = /^The month after (\w+)$/.exec(p[0] ?? '');
  if (!m || indexOfMonth(m[1]) < 0 || p.length !== 3 || p[1] !== 'is' || p[2] !== '?' || prompt(q) !== 'Which month comes next?') return null;
  const i = indexOfMonth(m[1]);
  return card('months', 'Say the months in order',
    'The months go in order, one after the other.',
    `${month(i - 2)}, ${month(i - 1)}, ${m[1]}, ...`,
    `${i === 11 ? 'After December a new year starts. ' : ''}Which month comes next? ?`);
};

const monthBefore: Helper = (q) => {
  const p = q.parts;
  const m = /^The month before (\w+)$/.exec(p[0] ?? '');
  if (!m || indexOfMonth(m[1]) < 0 || p.length !== 3 || p[1] !== 'is' || p[2] !== '?' || prompt(q) !== 'Which month comes just before?') return null;
  const i = indexOfMonth(m[1]);
  return card('months', 'Say the months backwards',
    'Say the months backwards, starting a little way past it.',
    `${month(i + 2)}, ${month(i + 1)}, ${m[1]}, ...`,
    `${i === 0 ? 'Before January is the end of the last year. ' : ''}Which month comes next going backwards? ?`);
};

const ORDINAL = /^The (\d+)(?:st|nd|rd|th) month$/;

const monthNth: Helper = (q) => {
  const p = q.parts;
  const m = ORDINAL.exec(p[0] ?? '');
  if (!m || p.length !== 3 || p[1] !== 'is' || p[2] !== '?' || prompt(q) !== 'Count the months from January.') return null;
  const n = Number(m[1]);
  const ord = ['1st', '2nd', '3rd'];
  const start = Array.from({ length: Math.min(n - 1, 3) }, (_, i) => `${MONTHS[i]} (${ord[i]})`).join(', ');
  return card('months', 'Count the months from January',
    'January is the 1st month. Count on your fingers.',
    n === 1 ? 'Which month starts the year? ?' : `${start}${n - 1 > 3 ? ', ...' : ''}`,
    `Keep counting until you reach the ${p[0].replace(/^The /, '').replace(' month', '')} month. Which month is it? ?`);
};

const monthSeason: Helper = (q) => {
  const p = q.parts;
  const m = /^(\w+) is in$/.exec(p[0] ?? '');
  if (!m || indexOfMonth(m[1]) < 0 || p.length !== 2 || p[1] !== '?' || prompt(q) !== 'Which season is it in New Zealand?') return null;
  return card('months', 'Count on from December',
    'Each season is 3 months long. In New Zealand summer starts in December.',
    'December, January, February is summer. Then comes autumn, then winter, then spring.',
    `Count the months in 3s from December to ${m[1]}. Which season is ${m[1]} in? ?`);
};

// ---------------------------------------------------------------- time units

const timeFact: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || p[1] !== 'has' || p[2] !== '?') return null;
  if (p[0] === '1 year' && p[3] === 'months') {
    return card('time', 'Say the months', 'Say the months of the year in order: January, February, March, ...', 'Count them on your fingers, all the way to December.', 'How many months did you count? ?');
  }
  if (p[0] === '1 hour' && p[3] === 'minutes') {
    return card('time', 'Once round the clock', 'The long hand goes once all the way round the clock in 1 hour.', 'Each number is 5 minutes. Count in 5s round the clock: 5, 10, 15, 20, ...', 'How many minutes is once all the way round? ?');
  }
  if (p[0] === '1 day' && p[3] === 'hours') {
    return card('time', 'Twice round the clock', 'The short hand goes round the clock twice in one day.', 'Once round is 12 hours.', '12 + 12 = ?');
  }
  if (p[0] === 'half an hour' && p[3] === 'minutes') {
    return card('time', 'Half of an hour', 'A whole hour is 60 minutes.', 'Half an hour is half of that.', 'Half of 60 = ?');
  }
  return null;
};

const timeLonger: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== 'is' || p[2] !== '?') return null;
  const longest = p[0] === 'The longest time' && prompt(q) === 'Which is the longest time?';
  const than = /^Longer than 1 (week|hour|year)$/.exec(p[0] ?? '');
  if (!longest && !(than && prompt(q) === `Which is longer than 1 ${than[1]}?`)) return null;
  const unit = than ? than[1] : null;
  const fact = (u: string) => (u === 'week' ? '1 week is 7 days.' : u === 'hour' ? '1 hour is 60 minutes.' : '1 year is 12 months.');
  if (unit) {
    return card('time', 'Change it to the same unit', fact(unit), 'Now look at each choice. Is it more than that, or less?', `Which choice is longer than 1 ${unit}? ?`);
  }
  return card('time', 'Change it to the same unit', 'One of the choices is 1 week, 1 hour or 1 year. The others are days, minutes or months.', '1 week is 7 days. 1 hour is 60 minutes. 1 year is 12 months.', 'Which choice is the longest time? ?');
};

export const Y2_MEASURE_HELPERS: Helper[] = [
  coinMost, coinSame, noteAdd, coinInDollar, clockRead, clockSay, monthAfter, monthBefore, monthNth, monthSeason, timeFact, timeLonger,
];
