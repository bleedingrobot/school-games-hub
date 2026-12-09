/**
 * Help me for the Year 1 ladder skills (docs/plans/ladder-y1/PLAN.md). Five-year-olds: short steps, things to point at and
 * count on fingers, and never the answer. James, 4 Dec 2026: te reo and equal groups "with really good help".
 */
import { answerLine } from './showMe';
import type { HelpCard, Helper } from './types';
import { readGroups, readShare } from '../groupStories';

const card = (kind: string, title: string, ...steps: string[]): HelpCard => ({ kind, title, steps });
/** The card with its "Show me": very short lines (they are read aloud), ending on the answer line. */
const withShow = (c: HelpCard, ...lines: string[]): HelpCard => ({ ...c, show: lines });
/** The choice that is "N o’clock" (the apostrophe differs between questions), else written with the curly one. */
const oclockLabel = (labels: readonly string[] | undefined, h: number) => (labels ?? []).find((l) => new RegExp(`^${h} o.clock$`).test(l)) ?? `${h} o’clock`;
/** Counting up in lots: 4, 8, 12, 16 (the middle left out when it is long). */
const countUp = (s: number, times: number) => {
  const all = Array.from({ length: times }, (_, i) => s * (i + 1));
  return (all.length > 6 ? [...all.slice(0, 3), '...', all[all.length - 1]] : all).join(', ');
};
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
    return withShow(card('number-track', 'Count on one', `Start at ${n}.`, ...newTen, 'Count on one more, like going up one step.', `What comes after ${n}?`), `${n} and one more is ${n + 1}.`, answerLine(n + 1));
  }
  const lastTen = n % 10 === 0 && n > 0 ? [`${n} ends in 0, so the number before it ends in 9.`] : [];
  return withShow(card('number-track', 'Count back one', `Start at ${n}.`, ...lastTen, 'Count back one, like going down one step.', `What comes just before ${n}?`), `${n} take away one is ${n - 1}.`, answerLine(n - 1));
};

// ---------------------------------------------------------------- repeating patterns

/** "🔴, 🔵, 🟢, 🔴, 🔵, ?" and "🐱, 🐶, 🐟, 🐱, ?, 🐟": the part that repeats. */
const repeating: Helper = (q) => {
  const items = q.parts.map((t) => t.replace(/,$/, ''));
  if (items.length < 5 || !items.includes('?') || items.some((t) => /\d/.test(t))) return null;
  if (!/What comes next|What is missing/.test(q.prompt ?? '')) return null;
  const [a, b, c] = items;
  if (a === '?' || b === '?' || c === '?' || new Set([a, b, c]).size !== 3) return null;
  const at = items.indexOf('?');
  const unit = [a, b, c];
  // Only a part of three: "■ ● ▲ ● ■ ..." repeats in fours, so the Year 2 pattern card reads it.
  if (items.some((t, i) => t !== '?' && t !== unit[i % 3])) return null;
  return withShow(card(
    'pattern',
    'Find the part that repeats',
    `Look at the first three: ${a} ${b} ${c}.`,
    'Then the same three come again, in the same order.',
    'Point to each one and say it, starting again after every three.',
    'What goes where the ? is?',
  ), `${a} ${b} ${c} comes again and again.`, `The ? is ${unit[at % 3]}.`, answerLine(unit[at % 3]));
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
  const gone = DAYS[(DAYS.indexOf(today) + (on ? 1 : 6)) % 7];
  return withShow(card(
    'days',
    'Say the days in order',
    ...why,
    'The week goes Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, and then back to Monday.',
    `Find ${today} and put your finger on it.`,
    on ? 'Move one day on. Which day is it?' : 'Move one day back. Which day is it?',
  ), `${on ? 'The day after' : 'The day before'} ${today} is ${gone}.`, answerLine(gone));
};

// ---------------------------------------------------------------- 1st, 2nd, 3rd

const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];

/** "After 4th comes ?" and "🐸 🐶 🐟 🐱 🐦  The 2nd is ?". */
const ordinals: Helper = (q) => {
  const p = q.parts;
  if (p.length === 4 && p[0] === 'After' && ORD.includes(p[1]) && p[3] === '?') {
    const k = ORD.indexOf(p[1]) + 1;
    const made = card('ordinals', '1st, 2nd, 3rd …', '1st is place 1, 2nd is place 2, 3rd is place 3, 4th is place 4.', `${p[1]} is place ${k}. The next place is one more.`, 'Which place comes next?');
    return ORD[k] ? withShow(made, `${p[1]} is place ${k}. One more is place ${k + 1}.`, `Place ${k + 1} is ${ORD[k]}.`, answerLine(ORD[k])) : made;
  }
  const m = p.length === 3 && p[2] === '?' ? /^The (\S+) is$/.exec(p[1]) : null;
  if (m && ORD.includes(m[1])) {
    const made = card('ordinals', 'Count from the left', 'Start at the left end. That one is 1st.', `Touch each one and count: 1st, 2nd, 3rd … Stop at ${m[1]}.`, `Which one is ${m[1]}?`);
    const thing = p[0].split(' ')[ORD.indexOf(m[1])];
    return thing ? withShow(made, `Count from the left. The ${m[1]} one is ${thing}.`, answerLine(thing)) : made;
  }
  return null;
};

// ---------------------------------------------------------------- shapes

const FLAT_CLUES = ['Round, with no corners', '3 straight sides', '4 sides, all the same', '4 sides, 2 long and 2 short'];
const FLAT_NAME = ['circle', 'triangle', 'square', 'rectangle'];
const FLAT_SAY = ['It is round, with no corners.', 'It has 3 straight sides.', 'It has 4 sides, all the same.', 'It has 4 sides, 2 long and 2 short.'];
const SIDES: Record<string, number> = { triangle: 3, square: 4, rectangle: 4 };
const SOLID_OF: Record<string, string> = {
  'a dice': 'cube', 'a sugar lump': 'cube', 'a toy block': 'cube',
  'a ball': 'sphere', 'an orange': 'sphere', 'a marble': 'sphere',
  'a tin can': 'cylinder', 'a candle': 'cylinder', 'a drink bottle': 'cylinder',
  'a party hat': 'cone', 'a wafer for ice cream': 'cone', 'a witch’s hat': 'cone',
};

/** Name a flat shape from its clue and picture; sides and corners; a solid from an everyday thing. */
const shapes: Helper = (q) => {
  const p = q.parts;
  if (p.length === 3 && FLAT_CLUES.includes(p[0]) && p[1] === 'is a' && p[2] === '?') {
    const i = FLAT_CLUES.indexOf(p[0]);
    return withShow(card(
      'shapes',
      'Look at the sides',
      'A circle is round, with no corners. A triangle has 3 sides.',
      'A square has 4 sides, all the same. A rectangle has 2 long sides and 2 short ones.',
      'Which name fits this shape?',
    ), FLAT_SAY[i], `That is a ${FLAT_NAME[i]}.`, answerLine(FLAT_NAME[i]));
  }
  if (p.length === 4 && /^A (triangle|square|rectangle)$/.test(p[0]) && p[1] === 'has' && p[2] === '?' && (p[3] === 'sides' || p[3] === 'corners')) {
    const what = p[3];
    const n = SIDES[p[0].slice(2)];
    return withShow(card('shapes', 'Count round the shape', 'Put your finger on one corner of the shape.', `Go all the way round, counting each ${what === 'sides' ? 'side' : 'corner'} once.`, `How many ${what} did you count?`), `Count round: ${Array.from({ length: n }, (_, i) => i + 1).join(', ')}.`, answerLine(n));
  }
  if (p.length === 3 && p[1] === 'is shaped like a' && p[2] === '?') {
    const made = card(
      'solids',
      'Picture the solid',
      'A cube has 6 flat square faces. A sphere is round all over, with no flat faces.',
      'A cylinder has 2 flat round ends. A cone has 1 round end and a point.',
      `Picture ${p[0].toLowerCase()}. Which solid is it?`,
    );
    const solid = SOLID_OF[p[0].toLowerCase()];
    return solid ? withShow(made, `${p[0]} is shaped like a ${solid}.`, answerLine(solid)) : made;
  }
  return null;
};

// ---------------------------------------------------------------- o'clock

/** "8 o’clock on a digital clock is ?" and "1 hour before 1 o’clock is ?". */
const oclock: Helper = (q) => {
  const p = q.parts;
  const read = p.length === 3 && p[1] === 'long hand on 12:' && p[2] === '?' ? /^Short hand on (\d+),$/.exec(p[0]) : null;
  if (read) {
    return withShow(card('clock', 'Look at the short hand', 'The short hand tells the hour.', `It points to ${read[1]}.`, 'When the long hand points straight up to 12, it is o’clock. So what time is it?'), `The short hand points to ${read[1]}.`, `The long hand points to 12, so it is ${read[1]} o’clock.`, answerLine(oclockLabel(q.choiceLabels, Number(read[1]))));
  }
  const hourOf = (t: string | undefined) => {
    const m = /^(\d+) o’clock$/.exec(t ?? '');
    return m ? Number(m[1]) : null;
  };
  if (p.length === 3 && p[1] === 'on a digital clock is' && p[2] === '?') {
    const h = hourOf(p[0]);
    if (h === null) return null;
    return withShow(card('clock', 'O’clock on a digital clock', 'A digital clock shows the hour first, then two dots, then the minutes.', 'At o’clock there are no minutes, so the minutes are 00.', 'Which one has the hour first, then two dots, then the minutes?'), `${h} o’clock has no minutes.`, `So it is ${h}:00.`, answerLine(`${h}:00`));
  }
  const m = p.length === 4 && p[2] === 'is' && p[3] === '?' ? /^1 hour (after|before)$/.exec(p[0]) : null;
  const h = hourOf(p[1]);
  if (m && h !== null) {
    const after = m[1] === 'after';
    const wrap = after && h === 12 ? ['On a clock, after 12 comes 1.'] : !after && h === 1 ? ['On a clock, before 1 comes 12.'] : [];
    const to = after ? (h % 12) + 1 : h === 1 ? 12 : h - 1;
    return withShow(card(
      'clock',
      'Move the short hand',
      `Find ${h} on the clock: the short hand points to it.`,
      after ? 'One hour later, the short hand moves on to the next number.' : 'One hour earlier, the short hand moves back to the number before.',
      ...wrap,
      'Where does the short hand point now?',
    ), `The short hand moves ${after ? 'on' : 'back'} from ${h} to ${to}.`, answerLine(oclockLabel(q.choiceLabels, to)));
  }
  return null;
};

// ---------------------------------------------------------------- te reo

const REO = ['tahi', 'rua', 'toru', 'whā', 'rima', 'ono', 'whitu', 'waru', 'iwa'];
const COUNT = 'tahi, rua, toru, whā, rima, ono, whitu, waru, iwa';

/** Every te reo card carries the 1 to 10 table to look words up (James, 5 Dec 2026: "show the te reo in a table"). */
const teReo: Helper = (q, ctx) => {
  const c = teReoCard(q, ctx);
  return c ? { ...c, material: { kind: 'reo-table' } } : null;
};

/** "tekau mā waru = ?" (read it) and "13 in te reo is ?" (say it). */
const teReoCard: Helper = (q) => {
  const p = q.parts;
  if (p.length === 3 && p[1] === '=' && p[2] === '?' && /^[a-zā ]+$/.test(p[0])) {
    const w = p[0].split(' ');
    if (w.length === 1 && REO.includes(w[0])) {
      const k = REO.indexOf(w[0]) + 1;
      return withShow(card('te-reo', 'Count on your fingers', `Count in te reo, holding up one finger for each word: ${COUNT}.`, `Stop when you say ${w[0]}.`, 'How many fingers are up?'), `Count: ${REO.slice(0, k).join(', ')}.`, `So ${w[0]} is ${k}.`, answerLine(k));
    }
    if (w.length === 1 && w[0] === 'tekau') {
      return withShow(card('te-reo', 'Count on your fingers', `Count in te reo, one finger for each word: ${COUNT} … and the next word is tekau.`, 'Tekau is when all your fingers are up.', 'How many fingers is that?'), 'All your fingers are up.', 'Tekau is 10.', answerLine(10));
    }
    if (w.length === 3 && w[0] === 'tekau' && w[1] === 'mā' && REO.includes(w[2])) {
      const k = REO.indexOf(w[2]) + 1;
      return withShow(card(
        'te-reo',
        'Tekau mā means ten and',
        'Tekau is 10. Mā means "and".',
        `So ${p[0]} is 10 and ${w[2]}.`,
        `Count ${w[2]} on your fingers: ${REO.slice(0, REO.indexOf(w[2]) + 1).join(', ')}. How many fingers?`,
        'What is 10 and that many?',
      ), `Tekau is 10, mā is "and", ${w[2]} is ${k}.`, `10 + ${k} = ${10 + k}.`, answerLine(10 + k));
    }
    if (p[0] === 'rua tekau') {
      return withShow(card('te-reo', 'Rua tekau means two tens', 'Tekau is 10. Rua is 2.', 'Rua tekau means 2 tens: 10 and another 10.', 'What is 10 and 10?'), 'Rua is 2 and tekau is 10.', '10 + 10 = 20.', answerLine(20));
    }
    return null;
  }
  if (p.length === 3 && p[1] === 'in te reo is' && p[2] === '?') {
    const n = whole(p[0]);
    if (n === null || n < 1 || n > 19 || n === 10) return null;
    if (n < 10) {
      return withShow(card('te-reo', 'Count on your fingers', `Count in te reo, holding up one finger for each word: ${COUNT}.`, `Stop when ${n} fingers are up.`, 'Which word did you stop on?'), `Count: ${REO.slice(0, n).join(', ')}.`, `${n} is ${REO[n - 1]}.`, answerLine(REO[n - 1]));
    }
    return withShow(card(
      'te-reo',
      'Ten and some more',
      `${n} is 10 and ${n - 10}.`,
      'In te reo, 10 is tekau, and "and" is mā.',
      `Now count ${n - 10} on your fingers in te reo. Which word do you stop on?`,
      'So it is tekau mā and that word. Which choice is it?',
    ), `${n} is 10 and ${n - 10}.`, `Tekau is 10, mā is "and", ${REO[n - 11]} is ${n - 10}.`, answerLine(`tekau mā ${REO[n - 11]}`));
  }
  return null;
};

// ---------------------------------------------------------------- equal groups

/** "4 plates with 4 cakes in each.", "Share 12 cakes between 4 plates.", "How many 5s in 20 = ?". */
const groups: Helper = (q) => {
  const p = q.parts;
  if (p.length !== 3 || p[2] !== '?') return null;
  const grp = readGroups(p[0]);
  if (grp) {
    const { g, s, story: st } = grp;
    // Adding the groups first (the same number again and again), counting in jumps second; counting every one is no card.
    const sum = Array.from({ length: g }, () => s).join(' + ');
    const addCard = withShow(card(
      'groups-add',
      'Add the groups',
      `There are ${g} ${st.holders}. Each ${st.holder} has ${s} ${st.things}.`,
      `Write one ${s} for each ${st.holder} and add them: ${sum} = ?`,
    ), `${sum} = ${g * s}.`, answerLine(g * s));
    const countCard = withShow(card(
      'groups',
      `Count in ${s}s`,
      `Touch each ${st.holder} and count on ${s} each time.`,
      `Say the numbers as you go: ${g} jumps of ${s}. How many ${st.things} altogether?`,
    ), `Count in ${s}s, ${g} times: ${countUp(s, g)}.`, answerLine(g * s));
    return g > 1 && g <= 6 ? { ...addCard, also: countCard } : { ...countCard };
  }
  const share = readShare(p[0]);
  if (share) {
    const { total: t, g, story: st } = share;
    const made = card(
      'share',
      'Share them out one at a time',
      `Put out ${g} ${st.holders}.`,
      `Give 1 to each ${st.holder}, then 1 more to each, and keep going until all ${t} ${st.things} are gone.`,
      `Every ${st.holder} has the same. How many are ${st.prep} one ${st.holder}?`,
    );
    return g > 0 && t % g === 0 ? withShow(made, `${g} ${st.holders} with ${t / g} ${st.prep} each use up ${t} ${st.things}.`, answerLine(t / g)) : made;
  }
  if (p[1] !== '=') return null;
  const m = /^How many (\d+)s in (\d+)$/.exec(p[0]);
  if (m) {
    const [s, t] = [Number(m[1]), Number(m[2])];
    const made = card('groups', `Count in ${s}s`, `Count in ${s}s, starting at ${s}, until you say ${t}.`, 'Hold up one finger for each number you say.', 'How many fingers are up?');
    return s > 0 && t % s === 0 ? withShow(made, `Count in ${s}s to ${t}: ${countUp(s, t / s)}.`, `That is ${t / s} numbers.`, answerLine(t / s)) : made;
  }
  return null;
};

export const YEAR1_HELPERS: Helper[] = [beforeAfter, repeating, days, ordinals, shapes, oclock, teReo, groups];
