/**
 * Help me for the Year 1 ladder skills (docs/plans/ladder-y1/PLAN.md). Five-year-olds: short steps, things to point at and
 * count on fingers, and never the answer. James, 4 Dec 2026: te reo and equal groups "with really good help".
 */
import type { HelpCard, Helper } from './types';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
const whole = (t: string | undefined) => (t !== undefined && /^\d+$/.test(t) ? Number(t) : null);

// ---------------------------------------------------------------- before and after

/** "After 18 comes ?", "Before 80 comes ?". */
const beforeAfter: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 4 || (p[0] !== 'After' && p[0] !== 'Before') || p[2] !== 'comes' || p[3] !== '?') return null;
  const n = whole(p[1]);
  if (n === null) return null;
  if (p[0] === 'After') {
    const newTen = n % 10 === 9 ? [`${n} ends in 9, so the next number starts a new ten.`] : [];
    return card('number-track', 'Count on one', `Start at ${n}.`, ...newTen, 'Count on one more, like going up one step.', `What comes after ${n}?`);
  }
  const lastTen = n % 10 === 0 && n > 0 ? [`${n} ends in 0, so the number before it ends in 9.`] : [];
  return card('number-track', 'Count back one', `Start at ${n}.`, ...lastTen, 'Count back one, like going down one step.', `What comes just before ${n}?`);
};

// ---------------------------------------------------------------- repeating patterns

/** "🔴, 🔵, 🟢, 🔴, 🔵, ?" and "🐱, 🐶, 🐟, 🐱, ?, 🐟": the part that repeats. */
const repeating: Helper = (q) => {
  const items = q.parts.map((t) => t.replace(/,$/, ''));
  if (items.length < 5 || !items.includes('?') || items.some((t) => /\d/.test(t))) return null;
  if (!/What comes next|What is missing/.test(q.prompt ?? '')) return null;
  const [a, b, c] = items;
  if (a === '?' || b === '?' || c === '?' || new Set([a, b, c]).size !== 3) return null;
  return card(
    'pattern',
    'Find the part that repeats',
    `Look at the first three: ${a} ${b} ${c}.`,
    'Then the same three come again, in the same order.',
    'Point to each one and say it, starting again after every three.',
    'What goes where the ? is?',
  );
};

// ---------------------------------------------------------------- days of the week

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** "The day after Friday is ?", "The day before Friday is ?", "Today is Friday. Tomorrow is ?". */
const days: Helper = (q) => {
  const p = q.parts;
  const today = p.map((t) => DAYS.find((d) => t === d || t === `Today is ${d}.`)).find(Boolean);
  if (!today || p[p.length - 1] !== '?') return null;
  const on = p[0] === 'The day after' || p[1] === 'Tomorrow is';
  const back = p[0] === 'The day before' || p[1] === 'Yesterday was';
  if (!on && !back) return null;
  const why = p[1] === 'Tomorrow is' ? ['Tomorrow is the day after today.'] : p[1] === 'Yesterday was' ? ['Yesterday was the day before today.'] : [];
  return card(
    'days',
    'Say the days in order',
    ...why,
    'The week goes Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, and then back to Monday.',
    `Find ${today} and put your finger on it.`,
    on ? 'Move one day on. Which day is it?' : 'Move one day back. Which day is it?',
  );
};

// ---------------------------------------------------------------- 1st, 2nd, 3rd

const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

/** "After 4th comes ?" and "🐸 🐶 🐟 🐱 🐦  The 2nd is ?". */
const ordinals: Helper = (q) => {
  const p = q.parts;
  if (p.length === 4 && p[0] === 'After' && ORD.includes(p[1]) && p[3] === '?') {
    const k = ORD.indexOf(p[1]) + 1;
    return card('ordinals', '1st, 2nd, 3rd …', '1st is place 1, 2nd is place 2, 3rd is place 3, 4th is place 4.', `${p[1]} is place ${k}. The next place is one more.`, 'Which place comes next?');
  }
  const m = p.length === 3 && p[2] === '?' ? /^The (\S+) is$/.exec(p[1]) : null;
  if (m && ORD.includes(m[1])) {
    return card('ordinals', 'Count from the left', 'Start at the left end. That one is 1st.', `Touch each one and count: 1st, 2nd, 3rd … Stop at ${m[1]}.`, `Which one is ${m[1]}?`);
  }
  return null;
};

// ---------------------------------------------------------------- shapes

const FLAT_CLUES = ['Round, with no corners', '3 straight sides', '4 sides, all the same', '4 sides, 2 long and 2 short'];

/** Name a flat shape from its clue and picture; sides and corners; a solid from an everyday thing. */
const shapes: Helper = (q) => {
  const p = q.parts;
  if (p.length === 3 && FLAT_CLUES.includes(p[0]) && p[1] === 'is a' && p[2] === '?') {
    return card(
      'shapes',
      'Look at the sides',
      'A circle is round, with no corners. A triangle has 3 sides.',
      'A square has 4 sides, all the same. A rectangle has 2 long sides and 2 short ones.',
      'Which name fits this shape?',
    );
  }
  if (p.length === 4 && /^A (triangle|square|rectangle)$/.test(p[0]) && p[1] === 'has' && p[2] === '?' && (p[3] === 'sides' || p[3] === 'corners')) {
    const what = p[3];
    return card('shapes', 'Count round the shape', 'Put your finger on one corner of the shape.', `Go all the way round, counting each ${what === 'sides' ? 'side' : 'corner'} once.`, `How many ${what} did you count?`);
  }
  if (p.length === 3 && p[1] === 'is shaped like a' && p[2] === '?') {
    return card(
      'solids',
      'Picture the solid',
      'A cube has 6 flat square faces. A sphere is round all over, with no flat faces.',
      'A cylinder has 2 flat round ends. A cone has 1 round end and a point.',
      `Picture ${p[0].toLowerCase()}. Which solid is it?`,
    );
  }
  return null;
};

// ---------------------------------------------------------------- o'clock

/** "8 o’clock on a digital clock is ?" and "1 hour before 1 o’clock is ?". */
const oclock: Helper = (q) => {
  const p = q.parts;
  const read = p.length === 3 && p[1] === 'long hand on 12:' && p[2] === '?' ? /^Short hand on (\d+),$/.exec(p[0]) : null;
  if (read) {
    return card('clock', 'Look at the short hand', 'The short hand tells the hour.', `It points to ${read[1]}.`, 'When the long hand points straight up to 12, it is o’clock. So what time is it?');
  }
  const hourOf = (t: string | undefined) => {
    const m = /^(\d+) o’clock$/.exec(t ?? '');
    return m ? Number(m[1]) : null;
  };
  if (p.length === 3 && p[1] === 'on a digital clock is' && p[2] === '?') {
    const h = hourOf(p[0]);
    if (h === null) return null;
    return card('clock', 'O’clock on a digital clock', 'A digital clock shows the hour first, then two dots, then the minutes.', 'At o’clock there are no minutes, so the minutes are 00.', `Which one shows ${h}, then two dots, then 00?`);
  }
  const m = p.length === 4 && p[2] === 'is' && p[3] === '?' ? /^1 hour (after|before)$/.exec(p[0]) : null;
  const h = hourOf(p[1]);
  if (m && h !== null) {
    const after = m[1] === 'after';
    const wrap = after && h === 12 ? ['On a clock, after 12 comes 1.'] : !after && h === 1 ? ['On a clock, before 1 comes 12.'] : [];
    return card(
      'clock',
      'Move the short hand',
      `Find ${h} on the clock: the short hand points to it.`,
      after ? 'One hour later, the short hand moves on to the next number.' : 'One hour earlier, the short hand moves back to the number before.',
      ...wrap,
      'Where does the short hand point now?',
    );
  }
  return null;
};

// ---------------------------------------------------------------- te reo

const REO = ['tahi', 'rua', 'toru', 'whā', 'rima', 'ono', 'whitu', 'waru', 'iwa'];
const COUNT = 'tahi, rua, toru, whā, rima, ono, whitu, waru, iwa';

/** "tekau mā waru = ?" (read it) and "13 in te reo is ?" (say it). */
const teReo: Helper = (q) => {
  const p = q.parts;
  if (p.length === 3 && p[1] === '=' && p[2] === '?' && /^[a-zā ]+$/.test(p[0])) {
    const w = p[0].split(' ');
    if (w.length === 1 && REO.includes(w[0])) {
      return card('te-reo', 'Count on your fingers', `Count in te reo, holding up one finger for each word: ${COUNT}.`, `Stop when you say ${w[0]}.`, 'How many fingers are up?');
    }
    if (w.length === 1 && w[0] === 'tekau') {
      return card('te-reo', 'Count on your fingers', `Count in te reo, one finger for each word: ${COUNT} … and the next word is tekau.`, 'Tekau is when all your fingers are up.', 'How many fingers is that?');
    }
    if (w.length === 3 && w[0] === 'tekau' && w[1] === 'mā' && REO.includes(w[2])) {
      return card(
        'te-reo',
        'Tekau mā means ten and',
        'Tekau is 10. Mā means "and".',
        `So ${p[0]} is 10 and ${w[2]}.`,
        `Count ${w[2]} on your fingers: ${REO.slice(0, REO.indexOf(w[2]) + 1).join(', ')}. How many fingers?`,
        'What is 10 and that many?',
      );
    }
    if (p[0] === 'rua tekau') {
      return card('te-reo', 'Rua tekau means two tens', 'Tekau is 10. Rua is 2.', 'Rua tekau means 2 tens: 10 and another 10.', 'What is 10 and 10?');
    }
    return null;
  }
  if (p.length === 3 && p[1] === 'in te reo is' && p[2] === '?') {
    const n = whole(p[0]);
    if (n === null || n < 1 || n > 19 || n === 10) return null;
    if (n < 10) {
      return card('te-reo', 'Count on your fingers', `Count in te reo, holding up one finger for each word: ${COUNT}.`, `Stop when ${n} fingers are up.`, 'Which word did you stop on?');
    }
    return card(
      'te-reo',
      'Ten and some more',
      `${n} is 10 and ${n - 10}.`,
      'In te reo, 10 is tekau, and "and" is mā.',
      `Now count ${n - 10} on your fingers in te reo: tahi, rua, toru …`,
      'So it is tekau mā and which word?',
    );
  }
  return null;
};

// ---------------------------------------------------------------- equal groups

/** "4 groups of 4 = ?", "Share 12 between 4 = ?", "How many 5s in 20 = ?". */
const groups: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[1] !== '=' || p[2] !== '?') return null;
  let m = /^(\d+) groups of (\d+)$/.exec(p[0]);
  if (m) {
    const [g, s] = [Number(m[1]), Number(m[2])];
    return card(
      'groups',
      `Count in ${s}s`,
      `There are ${g} groups. Each group has ${s}.`,
      `Touch each group and count on ${s} each time. Or count every dot, one by one.`,
      'How many altogether?',
    );
  }
  m = /^Share (\d+) between (\d+)$/.exec(p[0]);
  if (m) {
    const [t, g] = [Number(m[1]), Number(m[2])];
    return card(
      'share',
      'Share them out one at a time',
      `Put out ${g} plates.`,
      `Give 1 to each plate, then 1 more to each, and keep going until all ${t} are gone.`,
      'Every plate has the same. How many are on one plate?',
    );
  }
  m = /^How many (\d+)s in (\d+)$/.exec(p[0]);
  if (m) {
    const [s, t] = [Number(m[1]), Number(m[2])];
    return card('groups', `Count in ${s}s`, `Count in ${s}s, starting at ${s}, until you say ${t}.`, 'Hold up one finger for each number you say.', 'How many fingers are up?');
  }
  return null;
};

export const YEAR1_HELPERS: Helper[] = [beforeAfter, repeating, days, ordinals, shapes, oclock, teReo, groups];
