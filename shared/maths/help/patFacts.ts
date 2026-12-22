/** Help me for the PAT gap skills in skillPacks/patFacts.ts (docs/plans/ladder-pat/PLAN.md). Tried before every other helper. */
import { num } from './read';
import { answerLine } from './showMe';
import type { HelpCard, HelpQuestion, Helper } from './types';
import { readGroups } from '../groupStories';

const card = (kind: string, title: string, steps: string[], show: string[], material?: HelpCard['material']): HelpCard => ({ kind, title, steps, show, ...(material ? { material } : {}) });
const numbers = (parts: readonly string[]) => parts.map((p) => (p === '?' || p.startsWith('?') ? NaN : Number(p.replace(',', ''))));
const text = (q: HelpQuestion) => q.prompt ?? '';

/** "3 plates of 6" and the choices: a times sentence, or an adding sentence. */
const groupsSentence: Helper = (q) => {
  const grp = readGroups(q.parts[0] ?? '');
  if (!grp || !/number sentence/.test(text(q)) || q.parts.length !== 3) return null;
  const { g, s, story: st } = grp;
  const m = ['', '', st.holders];
  const adds = (q.choiceLabels ?? []).every((l) => !l.includes('×'));
  if (adds) {
    const right = Array.from({ length: g }, () => s).join(' + ');
    return card(
      'groups-add',
      'Add the same number again and again',
      [`${g} ${m[2]}, with ${s} ${st.things} ${st.prep} each one.`, `Each ${st.holder} adds another ${s}.`, `Which choice adds ${s}, once for every one of the ${g} ${m[2]}?`],
      [`${g} ${m[2]} means ${s} is added ${g} times.`, `${right}.`, answerLine(right)],
    );
  }
  const right = `${g} × ${s}`;
  return card(
    'groups-times',
    'Groups of: say it with times',
    [`${g} ${m[2]}, with ${s} ${st.things} ${st.prep} each one.`, `That is ${g} groups, and ${s} in every group.`, `A times sentence says the number of groups, then the size of each group. Which choice is ${g} groups of ${s}?`],
    [`${g} groups of ${s} is the number of groups, times the size of a group.`, `${g} × ${s}.`, answerLine(right)],
  );
};

/** Four numbers and the next one, or the next three, or a gap: find the jump from two neighbours. */
const patternSteps: Helper = (q) => {
  const p = q.prompt ?? '';
  if (p === 'What comes next in the pattern?') {
    const [a, b, c, d] = numbers(q.parts.slice(0, 4));
    const jump = b - a;
    const word = jump > 0 ? 'more' : 'less';
    const sign = jump > 0 ? '+' : '−';
    const next = d + jump;
    return card(
      'pattern-next',
      'Find the jump, then keep going',
      [`Find the jump from one number to the next: ${a} to ${b} is ${Math.abs(jump)} ${word}.`, `Check with the next two: ${b} and ${c} are also ${Math.abs(jump)} apart.`, `Do the same jump from the last number: ${d} ${sign} ${Math.abs(jump)} = ?`],
      [`The jump is ${sign}${Math.abs(jump)} each time.`, `${d} ${sign} ${Math.abs(jump)} = ${next}.`, answerLine(next)],
      { kind: 'jumps', points: [{ at: d, label: String(d) }, { at: next, label: '?' }], jumps: [{ from: d, to: next, label: `${sign}${Math.abs(jump)}` }] },
    );
  }
  if (p === 'Tap the next three numbers.') {
    const [a, b, c, d] = (q.parts[0] ?? '').split(', ').map(Number);
    const jump = b - a;
    const sign = jump > 0 ? '+' : '−';
    const three = [1, 2, 3].map((k) => d + jump * k).join(', ');
    return card(
      'pattern-three',
      'Find the jump, then keep going three times',
      [`Find the jump: ${a} to ${b} is ${Math.abs(jump)} ${jump > 0 ? 'more' : 'less'}. Check: ${c} and ${d} are ${Math.abs(jump)} apart too.`, `First new number: ${d} ${sign} ${Math.abs(jump)} = ${d + jump}.`, `Keep the same jump two more times. Which choice has all three?`],
      [`The jump is ${sign}${Math.abs(jump)} each time.`, `${d + jump}, then ${d + 2 * jump}, then ${d + 3 * jump}.`, answerLine(three)],
    );
  }
  if (p === 'Which number is missing from the pattern?') {
    const nums = numbers(q.parts);
    const at = nums.findIndex((n) => Number.isNaN(n));
    // Two neighbours that are both shown give the jump.
    const [x, y] = at === 1 ? [nums[2], nums[3]] : [nums[0], nums[1]];
    const jump = y - x;
    const sign = jump > 0 ? '+' : '−';
    const before = nums[at - 1];
    const answer = before + jump;
    return card(
      'pattern-gap',
      'Find the jump, then fill the gap',
      [`Find the jump from two numbers side by side: ${x} and ${y} are ${Math.abs(jump)} apart.`, `The missing number comes straight after ${before}.`, `Do the jump from ${before}: ${before} ${sign} ${Math.abs(jump)} = ?`],
      [`The jump is ${sign}${Math.abs(jump)} each time.`, `${before} ${sign} ${Math.abs(jump)} = ${answer}.`, answerLine(answer)],
    );
  }
  return null;
};

/** Both sides equal: work out the side you know, then what makes the other side the same. */
const balanceSides: Helper = (q) => {
  const p = q.parts;
  if (text(q) === 'Make both sides equal.' && p.length === 7 && p[1] === '+' && p[3] === '=' && p[5] === '+') {
    const [a, b] = [Number(p[0]), Number(p[2])];
    const total = a + b;
    const known = p[4] === '?' ? Number(p[6]) : Number(p[4]);
    const answer = total - known;
    const known10 = card(
      'balance',
      'Work out the side you know',
      [`The left side is the side you know: ${a} + ${b} = ${total}.`, `Both sides must be the same, so the other side is ${total} too.`, `${p[4] === '?' ? `? + ${known}` : `${known} + ?`} = ${total}, so ${total} − ${known} = ?`],
      [`${a} + ${b} = ${total}.`, `${total} − ${known} = ${answer}.`, answerLine(answer)],
    );
    // "7 + 7 = 10 + ?": make a ten with one number, and see what is left of the other.
    const big = Math.max(a, b);
    const small = Math.min(a, b);
    const need = 10 - big;
    if (p[4] === '10' && p[6] === '?' && need > 0 && need < small) {
      return {
        ...card(
          'balance-ten',
          'Make a ten first',
          [`${big} needs ${need} more to make 10.`, `Take ${need} from the ${small}: ${big} + ${need} = 10.`, `How much of the ${small} is left? ${small} − ${need} = ?`],
          [`${big} + ${need} = 10, and ${small} − ${need} = ${small - need} is left.`, `So ${a} + ${b} = 10 + ${small - need}.`, answerLine(small - need)],
        ),
        also: known10,
      };
    }
    return known10;
  }
  if (p.includes('?') && p.length === 5 && /find/.test(text(q)) && q.choiceLabels) {
    const nums = p.filter((x) => /^\d+$/.test(x)).map(Number);
    const [a, t] = nums;
    const takes = p[1] === '−';
    const right = takes ? `? = ${t} + ${a}` : `? = ${t} − ${a}`;
    return card(
      'balance-undo',
      'Undo it to find the missing number',
      takes
        ? [`Something take away ${a} makes ${t}.`, `To go back to the start, undo the take away: add the ${a} back.`, `Which choice starts at ${t} and puts ${a} back?`]
        : [`${a} and something make ${t}.`, `To find the something, undo the add: take the ${a} away from the ${t}.`, `Which choice starts at ${t} and takes ${a} away?`],
      [takes ? `Undo taking away by adding: ${t} + ${a}.` : `Undo adding by taking away: ${t} − ${a}.`, right + '.', answerLine(right)],
    );
  }
  return null;
};

/** The times table: which is in it, which is not. */
const multiples: Helper = (q) => {
  const m = /^Which is (NOT )?in the (\d+) times table\?$/.exec(text(q));
  if (!m || !q.choiceLabels) return null;
  const n = Number(m[2]);
  const list = Array.from({ length: 10 }, (_, i) => n * (i + 1));
  const inTable = (l: string) => num(l) !== null && num(l)! % n === 0 && num(l)! <= n * 10;
  const right = q.choiceLabels.find((l) => (m[1] ? !inTable(l) : inTable(l)));
  if (!right) return null;
  const rightN = num(right)!;
  const k = Math.floor(rightN / n);
  const first = list.slice(0, 4).join(', ');
  // The 6 to 9 tables: a times fact first (counting in 7s up to 42 is slow), counting as the second way in.
  const fact = (kind: string, last: string, show: string[]) => card(kind, 'Use a times fact', [`A number in the ${n} times table is a times fact: some number × ${n}.`, `Use facts you know, like 5 × ${n} and 10 × ${n}, then add or take away lots of ${n}.`, last], show);
  if (m[1]) {
    const counting = card(
      'multiples-not',
      `Count in ${n}s`,
      [`Three choices are in the ${n} times table. One is not.`, `Count in ${n}s: ${first} ...`, `Which choice can you not land on counting in ${n}s?`],
      [`The ${n} times table: ${list.join(', ')}.`, `${right} is between ${n * k} and ${n * (k + 1)}, so it is not in the ${n} times table.`, answerLine(right)],
    );
    if (n < 6) return counting;
    return { ...fact('multiples-not', `Three choices are a number × ${n}. Which choice is not?`, [`The ${n} times table: ${list.join(', ')}.`, `${right} is between ${n * k} and ${n * (k + 1)}, so it is not a times fact for ${n}.`, answerLine(right)]), also: counting };
  }
  const counting = card(
    'multiples-in',
    `Count in ${n}s`,
    [`The ${n} times table goes ${first} ...`, `Choices just next to a ${n}s number are close, but they are not in the table.`, `Which choice can you land on counting in ${n}s?`],
    [`The ${n} times table: ${list.join(', ')}.`, `${k} × ${n} = ${rightN}, so ${right} is in it.`, answerLine(right)],
  );
  if (n < 6) return counting;
  return { ...fact('multiples-in', `Which choice is a number × ${n}?`, [`${k} × ${n} = ${rightN}, so ${right} is in the ${n} times table.`, answerLine(right)]), also: counting };
};

/** A fact you know: double it, or one group more or less. */
const derived: Helper = (q) => {
  const known = /^You know (\d+) × (\d+) = (\d+)\.$/.exec(text(q));
  const ask = /^(\d+) × (\d+)$/.exec(q.parts[0] ?? '');
  if (!known || !ask || q.parts.length !== 3) return null;
  const [ka, kb, kp] = known.slice(1).map(Number);
  const [aa, ab] = ask.slice(1).map(Number);
  if (aa === 2 * ka && ab === kb) {
    return card(
      'derived-double',
      'Double the fact you know',
      [`${aa} is double ${ka}, so ${aa} × ${ab} is double ${ka} × ${kb}.`, `You know ${ka} × ${kb} = ${kp}.`, `Double it: ${kp} + ${kp} = ?`],
      [`Double ${kp} is ${2 * kp}.`, `${aa} × ${ab} = ${2 * kp}.`, answerLine(2 * kp)],
    );
  }
  if (aa === ka && ab === kb + 1) {
    return card(
      'derived-more',
      'One more group',
      [`${ka} × ${ab} is one more group of ${ka} than ${ka} × ${kb}.`, `You know ${ka} × ${kb} = ${kp}.`, `Add one more group of ${ka}: ${kp} + ${ka} = ?`],
      [`One more group of ${ka} is +${ka}.`, `${kp} + ${ka} = ${kp + ka}.`, answerLine(kp + ka)],
    );
  }
  if (aa === ka && ab === kb - 1) {
    return card(
      'derived-less',
      'One less group',
      [`${ka} × ${ab} is one less group of ${ka} than ${ka} × ${kb}.`, `You know ${ka} × ${kb} = ${kp}.`, `Take away one group of ${ka}: ${kp} − ${ka} = ?`],
      [`One less group of ${ka} is −${ka}.`, `${kp} − ${ka} = ${kp - ka}.`, answerLine(kp - ka)],
    );
  }
  return null;
};

/** The hundred frame: the block, then the pair to 100. */
const hundredFrame: Helper = (q) => {
  const block = /^100 beads, (\d+) by (\d+) showing$/.exec(q.parts[0] ?? '');
  const tens = /^100 beads, (\d+) showing$/.exec(q.parts[0] ?? '');
  if (q.parts.length !== 3 || !/covered/.test(text(q))) return null;
  if (block) {
    const [a, b] = [Number(block[1]), Number(block[2])];
    const n = a * b;
    // The cells of the block, row by row on a hundreds board (rows of ten).
    const marks = Array.from({ length: a }, (_, r) => Array.from({ length: b }, (_, c) => r * 10 + c + 1)).flat();
    return card(
      'hundred-frame-block',
      'Work out the block, then the pair to 100',
      [`The block is ${a} rows of ${b}: ${a} × ${b} = ${n} showing.`, `The frame has 100 beads. The covered ones are the rest.`, `What goes with ${n} to make 100? 100 − ${n} = ?`],
      [`${a} × ${b} = ${n} showing.`, `100 − ${n} = ${100 - n}.`, answerLine(100 - n)],
      { kind: 'board', first: 1, rows: 10, marks },
    );
  }
  if (tens) {
    const n = Number(tens[1]);
    const t = n / 10;
    return card(
      'hundred-frame-tens',
      'Count the tens',
      [`${n} is ${t} tens showing. The whole frame is 10 tens.`, `The covered ones are the tens left over.`, `10 tens − ${t} tens = ? tens`],
      [`10 − ${t} = ${10 - t} ${10 - t === 1 ? 'ten' : 'tens'}.`, `${10 - t} ${10 - t === 1 ? 'ten is' : 'tens is'} ${100 - n}.`, answerLine(100 - n)],
      { kind: 'board', first: 1, rows: 10, marks: Array.from({ length: n }, (_, i) => i + 1) },
    );
  }
  return null;
};

export const PAT_FACTS_HELPERS: Helper[] = [groupsSentence, patternSteps, balanceSides, multiples, derived, hundredFrame];
