/**
 * Help me (docs/plans/help-me/PLAN.md): every question type on the auto ladder gets a help card, worked from what the
 * question shows, that never gives the answer away (the last step ends in "?" and doesn't contain it).
 */
import { expect, it } from 'vitest';
import { LADDER, questionForKey } from '../ladder';
import { helpCardFor, helpCardsFor } from './index';
import { show } from './read';
import { pictureFor } from '../pictures';
import { publicQuestion } from '../serverQuestions';
import { answerLine } from './showMe';
import { allVoiceLines, BOARD, lessonFor, watchQuestions, type Lesson } from '../watch/lessons';
import { solve, sum } from './read';
import { choiceLines, helpChunks, questionLine, sayAloud } from '../../../src/maths/readAloud';

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

/** One key per question type: the times tables and early facts by their kind, other skills key by key. */
export function sampleKeys(): string[] {
  const out: string[] = [];
  // Skills beside the ladder (inAuto: false) too: any game asks them typed when a teacher picks the skill (9 Dec 2026).
  for (const skill of LADDER) {
    if (!skill.built) continue;
    out.push(...skill.keys);
  }
  return out;
}

/** Every ladder question has a "Show me" that ends on the right answer. */
const said = new Set(allVoiceLines());
/** One lesson of "Watch it with Pip": it ends on the right answer, offers it once, says only recorded lines, and keeps its picture on the board. */
function lessonProblems(shown: string, lesson: Lesson, want: string): string[] {
  const out: string[] = [];
  if (lesson.answer !== want) out.push(`${shown}: answer ${lesson.answer}, want ${want}`);
  if (new Set(lesson.choices).size !== lesson.choices.length || lesson.choices.length < 2 || !lesson.choices.includes(want)) out.push(`${shown}: choices ${lesson.choices.join(', ')}`);
  for (const beat of [...lesson.beats, ...lesson.nearly, ...lesson.right]) {
    const { dots, labels, shapes = [] } = beat.scene;
    if (!said.has(beat.say)) out.push(`${shown}: no clip for "${beat.say}" (put it in shared/maths/watch/said.ts and record it)`);
    // A sum written on the board is right: "5 × 8 = 40".
    for (const { text } of labels) {
      const [, x, op, y, z] = text.replace(/[\s$°]/g, '').match(/^([\d.]+)([+−×÷])([\d.]+)=([\d.]+)$/) ?? [];
      const [i, j, k] = [x, y, z].map(Number);
      if (op && Math.abs((op === '+' ? i + j : op === '−' ? i - j : op === '×' ? i * j : i / j) - k) > 1e-6) out.push(`${shown}: "${text}" on the board is wrong`);
    }
    if (/undefined|NaN/.test(JSON.stringify(beat))) out.push(`${shown}: broken at "${beat.say}"`);
    if (new Set(dots.map((d) => d.id)).size !== dots.length || new Set(shapes.map((s) => s.id)).size !== shapes.length) out.push(`${shown}: two things share an id at "${beat.say}"`);
    if (dots.some((d) => !(d.x - d.r >= 0 && d.x + d.r <= BOARD.w && d.y - d.r >= 0 && d.y + d.r <= BOARD.h)) || labels.some((l) => !(l.x >= 0 && l.x <= BOARD.w - 8 && l.y >= 0 && l.y <= BOARD.h))) out.push(`${shown}: off the board at "${beat.say}"`);
  }
  return out;
}

function checkShowMe() {
  // James, 4 Dec 2026: a pupil still stuck after the steps can tap "Show me" and see the working finished.
  const random = seeded(11);
  const problems: string[] = [];
  for (const key of sampleKeys()) {
    for (let i = 0; i < 6; i++) {
      const q = questionForKey(key, i, random);
      if (!q) continue;
      const raw = q.choiceLabels && q.choices ? q.choiceLabels[q.choices.indexOf(q.answer)] : q.answer;
      // Money after "$ ?" is written with its cents: 2.10, not 2.1 (Years 4-6 review).
      const answer = typeof raw === 'number' && q.parts.includes('$') && !Number.isInteger(raw) ? raw.toFixed(2) : raw;
      const cards = helpCardsFor(q);
      const shown = `${key}: ${q.prompt ?? ''} ${q.parts.join(' ')} [${cards.map((c) => c.title).join(' / ')}]`;
      const lesson = lessonFor(q);
      if (lesson) problems.push(...lessonProblems(`Watch it, ${shown}`, lesson, typeof answer === 'number' ? show(answer) : String(answer)));
      if (!cards.some((c) => c.show?.length)) {
        problems.push(`no Show me for ${shown}`);
        break;
      }
      for (const c of cards) {
        if (!c.show) continue;
        if (c.show.some((s) => !s.trim() || /undefined|NaN|Infinity|\[object|\?$/.test(s))) problems.push(`broken Show me for ${shown}: ${c.show.join(' | ')}`);
        if (c.show.at(-1) !== answerLine(answer)) problems.push(`wrong Show me for ${shown}: "${c.title}" ends "${c.show.at(-1)}", want "${answerLine(answer)}"`);
      }
    }
  }
  expect(problems).toEqual([]);
}

/** Every one of the facts with sentences of its own has a lesson, and it is right. */
function checkLessons() {
  const problems: string[] = [];
  for (const parts of watchQuestions()) {
    const shown = parts.join(' ');
    const lesson = lessonFor({ parts });
    if (!lesson) {
      problems.push(`no lesson for ${shown}`);
      continue;
    }
    const n = Number(parts[parts[0] === 'Half' ? 2 : 1]);
    const want = parts[0] === 'Double' ? n * 2 : parts[0] === 'Half' ? n / 2 : solve(sum({ parts })!);
    problems.push(...lessonProblems(shown, lesson, show(want)));
  }
  expect(problems).toEqual([]);
}

/** What a voice must never be handed: a sign, a fraction, money, "5s", a unit after a number, a picture, a lone "?". */
const UNSAID: [string, RegExp][] = [
  ['a maths sign', /[+−×÷=<>≤≥≠→|/$]/],
  ['a digital time', /\d:\d/],
  ['cents or "5s"', /\d(c|s)\b/],
  ['a short unit', /\d (cm|mm|km|kg|mL|m|g|L)\b/],
  ['a picture', /\p{Extended_Pictographic}|[▲●■★♥½⅓¼¾]/u],
  ['a blank', /(^|\s)\?/],
];

/**
 * Read-aloud for Years 1-3 (James, 4 Dec 2026): everything Hear it and the Help me 🔊 buttons say is plain words a 5 to 7
 * year old understands. Signs, fractions, money, units and pictures are never left for a device's voice to guess at.
 */
function checkReadAloud() {
  expect(sayAloud('½ of $2.50 is 3/4 + 20c − 1 = ? | 5s → 25 cm')).toBe('1 half of 2 dollars 50 is 3 quarters plus 20 cents take away 1 equals what, fives to 25 centimetres');
  expect(sayAloud('109 < 92. The jump is −10. Look at the first three: 🐶 🐱 🐦. What goes where the ? is? Tekau mā whā')).toBe(
    '109 is less than 92. The jump is take away 10. Look at the first three: dog, cat, bird. What goes where the gap is? teh-koh mah fah',
  );
  // Choices that would say the answer out loud stay quiet: "Tap fifty", a digital clock, "one half. Which fraction is it?".
  expect(choiceLines({ parts: ['fifty', '=', '?'], prompt: 'Tap the number', choiceLabels: ['5', '50', '55', '15'] })).toEqual([]);
  expect(choiceLines({ parts: ['one half', '=', '?'], spoken: 'one half. Which fraction is it?', choiceLabels: ['1/2', '1/3'] })).toEqual([]);
  expect(choiceLines({ parts: [], choiceLabels: ['20c', '$1', 'cm', '7 + 4'] })).toEqual(['20 cents.', '1 dollar.', 'centimetres.', '7 plus 4.']);

  const random = seeded(5);
  const stop = LADDER.findIndex((s) => s.id === 'times-tens');
  const problems: string[] = [];
  LADDER.forEach((skill, at) => {
    if (!(skill.year ? skill.year <= 3 : at < stop) || !skill.built) return;
    for (const key of skill.keys) {
      const q = questionForKey(key, 0, random);
      if (!q) continue;
      const said = [questionLine(q), ...choiceLines(q), ...helpCardsFor(q).flatMap((c) => helpChunks(c).map((h) => h.text))];
      for (const line of said) {
        const bad = UNSAID.find(([, re]) => re.test(line));
        if (bad) problems.push(`${key}: ${bad[0]} in "${line}"`);
      }
    }
  });
  expect(problems.slice(0, 10)).toEqual([]);
}

it('gives every ladder question a help card that teaches without giving the answer, and a Show me, read aloud in plain words for Years 1-3', async () => {
  checkShowMe();
  checkLessons();
  checkReadAloud();
  const random = seeded(7);
  const problems: string[] = [];
  const known = (k: string) => k === 'mul:6x7' || k === 'mul:7x7';
  for (const key of sampleKeys()) {
    for (let i = 0; i < 8; i++) {
      const q = questionForKey(key, i, random);
      if (!q) continue;
      const shown = `${key}: ${q.prompt ?? ''} ${q.parts.join(' ')}`;
      const help = helpCardFor(q, { known });
      if (!help) {
        problems.push(`no help for ${shown}`);
        break;
      }
      // Games marked on the server only get the public question (no key, kind or answer): help must still come from it.
      if (!helpCardsFor(publicQuestion(q, 0)).length) problems.push(`no help as a game gets it for ${shown}`);
      const answer = q.choiceLabels && q.choices ? q.choiceLabels[q.choices.indexOf(q.answer)] : show(q.answer);
      // Every card shown: the one that matches the picture first (James, 26 Nov 2026), then the topic card.
      for (const card of helpCardsFor(q, { known })) {
        const last = card.steps[card.steps.length - 1];
        if (card.steps.some((s) => !s.trim() || /undefined|NaN|Infinity|\[object/.test(s))) problems.push(`broken step for ${shown}: ${card.steps.join(' | ')}`);
        if (!last.includes('?')) problems.push(`last step has no ? for ${shown}: ${last}`);
        if (new RegExp(`(=|is|:)\\s*${answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\.?$`).test(last)) problems.push(`last step gives the answer for ${shown}: ${last}`);
        if (card.steps.some((s) => new RegExp(`(=|is)\\s*${answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\.?$`).test(s)) && card.kind !== help.kind) problems.push(`a picture step gives the answer for ${shown}: ${card.steps.join(' | ')}`);
      }
    }
  }
  expect(problems).toEqual([]);

  // Classroom materials (James picked all 14, 5 Dec 2026): each Year 1-3 type keeps its material in Help me, so a reworded
  // question that the material rule no longer reads fails here (shared/maths/help/materials.ts).
  {
    const MATERIALS: Record<string, string> = {
      'pvread:n57': 'blocks', 'pvbuild:n79': 'blocks', 'pvread3:n449': 'blocks', 'pvbuild3:n449': 'blocks', 'pvhun:+147': 'blocks', 'num2:parts': 'blocks', 'pv3:make': 'blocks',
      'fh3:missing': 'blocks', 'as3:hundreds': 'blocks', 'bond1000:hundreds': 'blocks', 'mul:7x10': 'blocks', 'cnt3:more': 'blocks',
      'pvregroup:b23': 'sticks', 'pvregroup:s53': 'sticks', 'pv3:worth': 'house', 'pv3:split': 'house', 'cmp2:biggest': 'house', 'cmp3:smallest': 'house',
      'tens100:+14': 'board', 'pvten:-19': 'board', 'tens2:add-tens': 'board', 'skip10:next:70': 'board', 'skip5o3:up:8': 'board', 'cnt1:on': 'board', 'back3:threes': 'board', 'pat3:up': 'board',
      'miss2:sub': 'jumps', 'story2:one-step': 'jumps', 'story2:two-step': 'jumps', 'est3:add': 'picture', 'add32:pair10': 'beads', 'ba1:after': 'beads',
      'odd2:which': 'pairs', 'oe3:even': 'pairs', 'fcmp2:unit': 'wall', 'fcmp2:same': 'wall', 'fcmp2:half': 'wall', 'hw3:half': 'wall', 'fname2:word': 'wall',
      'clk2:say': 'clock-ring', 'day1:after': 'calendar', 'day1:tomorrow': 'calendar', 'mon2:after': 'calendar', 'mon2:nth': 'calendar', 'mon2:season': 'calendar',
      'un3:length': 'measure', 'un3:mass': 'measure', 'un3:capacity': 'measure',
      // Years 4-6 (M1-M13, 5 Dec 2026)
      'cnt4:more': 'blocks', 'open4:sub': 'blocks', 'cnt5:more': 'counters', 'tc4:biggest': 'decimals', 'fa4:add': 'wall', 'huge:tenk': 'picture',
      'elap:gap': 'jumps', 'ang5:size': 'protractor', 'area6:box': 'layers', 'mr6:mean': 'level', 'mix4:cm': 'measure', 'days4:weeks': 'month',
      'poly4:sides': 'sides', 'thou:times': 'slide',
      // Years 7-8 (5 Dec 2026)
      'int:add-neg': 'zero', 'prime:which': 'sieve', 'hcf:of': 'rainbow', 'hcf:lcm': 'multiples', 'nf:dec-tenth': 'tenth-bars', 'nf:pc-off': 'percent',
      'alg:like-add': 'tiles', 'prob:bag': 'bag', 'prob:dice': 'dice', 'avg:median': 'cards', 'unitsq:cm2': 'zoom', 'pf:which': 'tree', 'mtime:frac-h': 'clock-ring',
    };
    const missing: string[] = [];
    for (const [key, kind] of Object.entries(MATERIALS)) {
      for (let i = 0; i < 4; i++) {
        const q = questionForKey(key, i, random);
        const got = q && helpCardsFor(q).find((c) => c.material)?.material?.kind;
        if (got !== kind) missing.push(`${key} wants ${kind}, got ${got ?? 'none'} for ${q?.prompt ?? ''} ${q?.parts.join(' ')}`);
      }
    }
    expect(missing).toEqual([]);
  }

  // Measure help (round 2): height 1 does not write the answer; a long rectangle side is split; a half turn is not counted in 45s.
  {
    const steps = (parts: string[], prompt: string) => helpCardFor({ parts, prompt })?.steps.join(' ') ?? '';
    expect(steps(['Volume', '=', '?', 'cm³'], 'A box: length 1 cm, width 2 cm, height 1 cm')).not.toContain('= 2 ');
    expect(steps(['Area', '=', '?', 'cm²'], 'A rectangle 12 cm by 7 cm')).toContain('10 × 7 = 70');
    expect(steps(['W', 'to', 'E', '=', '?°'], 'Turn clockwise')).toContain('Half of 360');
  }

  // The order James asked for (26 Nov 2026): the picture's help first, other strategies next, counting in lots last.
  const titles = (parts: string, known?: string) => helpCardsFor({ parts: parts.split(' ') }, { known: (k) => k === known }).map((c) => c.title);
  expect(titles('3 × 12 = ?', 'mul:3x11')).toEqual(['Use the box: tens and ones', 'Use a fact you know', 'Count in 12s']);
  expect(titles('32 ÷ 8 = ?')).toEqual(['Use the array', 'Halve three times', 'Start from a fact you know', 'Count in 8s']);
  expect(titles('3 × 4 = ?')).toEqual(['Double, then double again', 'Use a fact you know', 'Count the rows of dots']);
  {
    // "25/30 = 5/?": the 25 in 5 groups and the 5 as a bar of its own (James, 28 Nov 2026).
    expect(pictureFor({ parts: '25/30 = 5/?'.split(' ') })).toMatchObject({ kind: 'bars', bars: [{ parts: 30, shaded: 25, group: 5 }, { parts: 5, shaded: 5 }] });
    expect(helpCardsFor({ parts: '25/30 = 5/?'.split(' ') })[0].steps[1]).toContain('the 25 parts make 5 equal groups');
  }
  {
    // Doubling help also offers a fact they know (James, 27 Nov 2026), never the answer: 8 × 7 from 10 × 7 and 2 × 7.
    const last = (parts: string, prompt?: string) => helpCardsFor({ parts: parts.split(' '), prompt }).map((c) => c.steps.at(-1));
    expect(last('8 × 7 = ?')).toContain('70 − 14 = ?');
    expect(last('Perimeter = ? cm', 'A regular octagon with sides of 7 cm')).toContain('70 cm − 14 cm = ?');
  }
  // A fraction of an amount ends on how many groups the top number asks for.
  expect(helpCardsFor({ parts: '1/5 of 30 = ?'.split(' ') }).map((c) => c.steps.at(-1))).toEqual([
    'The top number is 1: take just 1 part. 30 ÷ 5 = ?', 'The top number is 1, so the answer is just 1 group: 1 group = ?']);
  // The bar card leaves the share for the pupil (no printed 15 ÷ 3 = 5).
  expect(helpCardsFor({ parts: '2/3 of 15 = ?'.split(' ') })[0].steps.join(' ')).not.toContain('= 5');

  // Rounding keeps the digits in front of the rounding digit (569 to the nearest 10 keeps the 5).
  expect(helpCardsFor({ parts: ['Round', '569', 'to the nearest 10', '=', '?'] }).find((c) => c.kind === 'rounding')?.steps.at(-1)).toContain('Keep the 5 in front');

  // fraction cards: curriculum words in brackets, and no digit shift handed over
  {
    // Teacher note: 82/100 as a decimal names the numerator and the denominator.
    const dec = helpCardsFor({ parts: '82/100 = ?'.split(' '), prompt: 'Write it as a decimal.' }).find((c) => c.kind === 'frac-to-decimal')!;
    expect(dec.steps[0]).toContain('(denominator)');
    expect(dec.steps[1]).toContain('(numerator)');
    // 4 ÷ 10 asks where the digit goes, with no sharing of dots.
    const div = helpCardsFor({ parts: '4 ÷ 10 = ?'.split(' ') }).find((c) => c.kind === 'divide-decimals')!;
    expect(div.steps.join(' ')).toMatch(/Which place do the 4 ones move into\?/);
    expect(div.steps.join(' ')).not.toMatch(/share|0\.4/i);
    // Half uses the doubles; 1 tenth is not "1 tenths".
    expect(helpCardsFor({ parts: '1/2 of 14 = ?'.split(' ') }).at(-1)!.title).toBe('Half is the double backwards');
    expect(helpCardsFor({ parts: 'Double 0.1 = ?'.split(' ') }).map((c) => c.steps.join(' ')).join(' ')).toContain('0.1 is 1 tenth.');
  }
  // round 2 fraction fixes: the pupil does the hard part, nothing is handed over
  {
    const text = (parts: string, extra: Partial<{ prompt: string; choiceLabels: string[] }> = {}) => helpCardsFor({ parts: parts.split(' '), ...extra }).map((c) => c.steps.join(' ')).join(' | ');
    expect(text('Double 1.8 = ?')).not.toContain('1.6');
    expect(text('Half of 3.8 = ?')).toContain('8 tenths shared in 2 = ? tenths');
    expect(text('75% = ?')).toContain('3 lots of 25%');
    expect(text('9.4 × ? = 940')).toContain('ones → tens → hundreds');
    expect(helpCardsFor({ parts: ['34/8', '=', '? 2/8'] }).map((c) => c.steps.join(' ')).join(' ')).toContain('40 − 8 = 32');
    expect(helpCardsFor({ parts: '1% of 600 = ?'.split(' ') })[0].title).toBe('1% is divide by 100');
    expect(text('12% × 10 = 10% × ?')).not.toContain('Trade places');
    // A second way in: the swap card, then Check it the long way.
    expect(helpCardsFor({ parts: '12% × 10 = 10% × ?'.split(' ') }).map((c) => c.title)).toEqual(['Try a small swap', 'Check it']);
    expect(text('Blue = ?', { prompt: '7 red to 9 blue. There are 42 red.' })).toContain('The bar is one group: 7 red and 9 blue.');
  }

  // gives n ÷ n a story, and 24 ÷ ? = 2 skip counting after halving
  // Teacher notes 2, 3 and 5 (27 Nov 2026): n ÷ n gets a sharing story; 24 ÷ ? = 2 gets skip counting after Halve it.
  {
    const cards = (parts: string) => helpCardsFor({ parts: parts.split(' ') }).filter((c) => c.kind !== 'dots');
    for (const n of [1, 3, 6, 9, 12]) {
      const [story] = cards(`${n} ÷ ${n} = ?`).filter((c) => c.kind === 'tables');
      expect(story.title).toBe('Share it out');
      expect(story.steps.join(' ')).toContain(`${n} things are shared into ${n} equal groups`);
      expect(story.steps.join(' ')).not.toMatch(/fewer|less|2 ×/);
      expect(cards(`${n} ÷ ${n} = ?`).some((c) => c.kind === 'skip-count')).toBe(false);
    }
    expect(helpCardFor({ parts: '12 ÷ ? = 12'.split(' ') })!.steps.join(' ')).toContain('groups');
    expect(helpCardFor({ parts: '9 ÷ ? = 1'.split(' ') })!.steps.join(' ')).toContain('every group gets 1');
    expect(helpCardFor({ parts: '0 ÷ 5 = ?'.split(' ') })!.title).toBe('Nothing to share');
    expect(helpCardsFor({ parts: '24 ÷ ? = 2'.split(' ') }).map((c) => c.title)).toEqual(['Use the array', 'Halve it', 'Count in 2s']);
  }

  // never writes the answer in the take-the-ten-away, pairs-to-10 and adding-zero cards
  {
    const text = (parts: string) => helpCardsFor({ parts: parts.split(' ') }).map((c) => c.steps.join(' | ')).join(' || ');
    expect(text('16 − 10 = ?')).not.toMatch(/6 ones/);
    expect(text('20 − 10 = ?')).not.toMatch(/10 ones/);
    expect(text('10 − 10 = ?')).not.toMatch(/0 ones/);
    expect(text('10 − 5 = ?')).not.toContain('5+5');
    expect(text('0 + ? = 10')).not.toMatch(/make 10 all by itself/);
  }

  // keeps big numbers on one line
  {
    expect(show(586000)).toBe('586 000');
  }

  // help boxes never state the fact the question asks for
  {
    const { helpKind } = await import('../hint');
    const q = (parts: string[]) => ({ parts, prompt: '' });
    expect(helpKind(q(['1 h', '=', '?', 'min']))).toBeNull();
    expect(helpKind(q(['½ h', '=', '?', 'min']))).toBeNull();
    expect(helpKind(q(['3/4 h', '=', '?', 'min']))).toBeNull();
    expect(helpKind(q(['3 h', '=', '?', 'min']))).toBe('hours');
    expect(helpKind(q(['3 min', '=', '?', 's']))).toBe('hours');
    expect(helpKind(q(['1 min', '=', '?', 's']))).toBeNull();
  }

  // whole-unit conversions do not print the fact, and half turns ask for the opposite
  {
    const steps = (parts: string[], prompt = '') => helpCardFor({ parts, prompt })?.steps.join(' ') ?? '';
    expect(steps(['60 min', '=', '?', 'h'])).not.toContain('1 h = 60 min');
    expect(steps(['1000 mL', '=', '?', 'L'])).not.toContain('1 L = 1000 mL');
    expect(steps(['240 min', '=', '?', 'h'])).toContain('24 ÷ 6 = ?');
    expect(steps(['2 min', '=', '?', 's'])).toContain('1 minute = 60 seconds');
    expect(helpCardFor({ parts: ['Area', '=', '?', 'cm²'], prompt: 'A right-angled triangle: base 2 cm, height 4 cm' })?.also?.steps[0]).toBe('Area of a triangle = ½ × base × height.');
    const turn = steps(['Face west, half turn', ':', '?'], 'Which way are you now facing?');
    expect(turn).toContain('straight across the middle');
    // The new plain wording (27 Nov 2026) gets the same help.
    expect(steps(['You face west.', 'You make a half turn clockwise.'], 'Which way are you facing now?')).toContain('straight across the middle');
    expect(steps(['You face north.', 'You make 3 quarter turns anticlockwise.'], 'Which way are you facing now?')).toContain('1 quarter turn clockwise');
  }

  // number help leaves the working to the pupil and handles the edge rolls
  {
    const steps = (parts: string[], prompt = '') => helpCardFor({ parts, prompt })?.steps.join(' | ') ?? '';
    // Times tens: the pupil does the fact, only the zeros are counted for them.
    expect(steps(['90', '×', '9', '=', '?'])).toContain('Cover the zeros: 9 × 9 = ?');
    expect(steps(['80', '÷', '2', '=', '?'])).toContain('it is 8 ÷ 2');
    // Bonds: 9 tens need nothing more, and one ten is "1 ten".
    expect(steps(['95', '+', '?', '=', '100'])).toContain('Count on from 95 to 100');
    expect(steps(['?', '+', '51', '=', '100'])).toContain('5 tens');
    expect(steps(['?', '+', '19', '=', '100'])).toContain('1 ten needs');
    expect(steps(['?', '+', '950', '=', '1000'])).toContain('already 9 hundreds, so 0 more');
    // Rounding: the pupil decides up or down, and a 9 at the front is explained.
    const round = steps(['Round', '97 100', 'to the nearest ten thousand', '=', '?']);
    expect(round).not.toMatch(/round up\.$|goes up by 1/);
    expect(round).toContain('put a 1 in front');
    // Negatives and powers.
    expect(steps(['−12', '+', '?', '=', '0'])).not.toContain('12 below');
    expect(steps(['10²', '=', '?'])).toContain('10 × 10 = ?');
    expect(steps(['−2', '−', '−1', '=', '?'])).toContain('go up 1 step:');
    expect(steps(['LCM of 11 and 12', '=', '?'])).toContain('11 × 12 = ?');
  }

  // reads the ÷ array first, in rows
  // Teacher notes 1 and 3 (27 Nov 2026): the ÷ array card comes first and ends on one small step.
  {
    const [first] = helpCardsFor({ parts: '16 ÷ 4 = ?'.split(' ') });
    expect(first.title).toBe('Use the array');
    expect(first.steps).toEqual(['The 16 dots are in 4 equal rows.', 'Each row is one equal group.', 'How many dots in each row?']);
    expect(helpCardsFor({ parts: '9 ÷ 9 = ?'.split(' ') })[0].steps.at(-1)).toBe('How many rows?');
  }

  // says rows, not columns, on the hundred square, and degrees on the thermometer
  {
    const all = (parts: string, prompt?: string) => helpCardsFor({ parts: parts.split(' '), prompt }).map((c) => c.steps.join(' ')).join(' ');
    expect(all('20 + ? = 100')).toContain('empty rows of 10');
    expect(all('82/100 = ?', 'Write it as a decimal.')).toContain('8 full rows of 10 and 2 single squares');
    expect(all('82/100 = ?', 'Write it as a decimal.')).not.toMatch(/column/);
    const temp = all('−9° + 12° = ?°');
    expect(temp).toContain('Going up to 0° is 9 degrees.');
    expect(temp).not.toMatch(/marks|the other 3/);
    expect(all('10 + ? = 19')).not.toMatch(/Fill the frame up to 10/);
  }

  // makes the balance card fit the equation
  {
    const [first] = helpCardsFor({ parts: ['p', '=', '?'], prompt: 'If p + 11 = 23' });
    expect(first.title).toBe('Keep it balanced');
    expect(first.steps.at(-1)).toBe('23 − 11 = ?');
  }

  // number help: rounding keeps the front digits, leading zero, missing sum, squares, cubes, opposites, powers of ten
  {
    const last = (parts: string[], kind?: string, extra: object = {}) => helpCardsFor({ parts, ...extra }, {}).find((c) => !kind || c.kind === kind)!.steps.at(-1)!;
    expect(last(['Round', '4914', 'to the nearest 100', '=', '?'], 'rounding')).toBe('Keep the 4 in front. After it write the hundreds digit (1 more if you rounded up), then 00: ?');
    expect(last(['Round', '42 010', 'to the nearest 1000', '=', '?'], 'rounding')).toContain('Keep the 4 in front');
    expect(last(['100 000', 'less than', '109 000', '=', '?'], 'count-big')).toContain('Leave off a 0 at the front');
    expect(last(['100 000', 'less than', '216 000', '=', '?'], 'count-big')).not.toContain('Leave off');
    expect(helpCardsFor({ parts: ['14 000', '+', '?', '=', '20 000'] }).find((c) => c.kind === 'missing-big')!.steps[1]).toBe('What do you add to 14 to make 20?');
    expect(last(['12', 'squared', '=', '?'], 'squares')).toBe('120 + 24 = ?');
    expect(last(['4', 'cubed', '=', '?'], 'squares')).toBe('Double 32 = ?');
    expect(last(['5', 'cubed', '=', '?'], 'squares')).toBe('Half of 250 = ?');
    expect(helpCardsFor({ parts: ['5', '−', '14', '=', '?'] }).find((c) => c.kind === 'negatives')!.steps[1]).toBe('Going down 14: it takes 5 steps to reach 0.');
    expect(helpCardsFor({ parts: ['1', '−', '4', '=', '?'] }).find((c) => c.kind === 'negatives')!.steps[1]).toBe('Going down 4: it takes 1 step to reach 0.');
    expect(helpCardsFor({ parts: ['−20', '+', '?', '=', '0'] }).find((c) => c.title === 'Opposites')).toBeTruthy();
    expect(helpCardsFor({ parts: ['10⁶', '=', '?'] }).find((c) => c.kind === 'powers')!.steps[0]).toBe('10⁶ means 6 tens multiplied together: 10 × 10 × 10 × 10 × 10 × 10.');
  }
}, 60_000); // Every question type, many rolls each: about 19 s of plain work on its own, so the usual 20 s is too close.
