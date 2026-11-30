import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, allParts } from './index';
import { markBox, markFromBoxes, markPart } from './marking';
import type { Part, PartMode } from './types';

const part = (id: string): Part => {
  const found = ASSESSMENTS.flatMap((a) => allParts(a)).find((r) => r.part.id === id)?.part;
  if (!found) throw new Error(`no part ${id}`);
  return found;
};
/** Mark one typed box: "Y5.Q13a:cm". */
const mark = (where: string, given: string, mode?: PartMode) => {
  const [id, boxId] = where.split(':');
  const p = part(id);
  return markBox(p.boxes.find((b) => b.id === boxId)!, given, mode ?? p.mode);
};

describe('the lenient auto-marker', () => {
  it('reads answers the way a teacher would, and flags the key’s known wrong answers', () => {
    const right: [string, string[]][] = [
      ['Y5.Q1a:n', ['406250', '406 250', '406,250', ' 406250 ']],
      ['Y5.Q2b:n', ['0.45', '.45', '45/100']],
      ['Y5.Q4b:n', ['6/10', '3/5', '3 / 5']],
      ['Y6.Q21a:fR', ['1/2', '2/4', '4/8']],
      ['Y6.Q9:p35', ['60%', '60', '60 %']],
      ['Y6.Q18d:n', ['4/25', '0.16', '16%', '8/50', '4 out of 25']],
      ['Y5.Q4c:total', ['16.25', '$16.25', '$ 16.25']],
      ['Y5.Q13a:cm', ['7.5', '7.5 cm', '7.5cm', '75 mm', '7 cm 5 mm']],
      ['Y5.Q14b:n', ['1.75', '1.75 kg', '1750 g', '1 kg 750 g', '1kg 750g']],
      ['Y5.Q13b:n', ['650', '650 mL', '650ml', '0.65 L']],
      ['Y5.Q14a:n', ['18', '18°C', '18 degrees']],
      ['Y5.Q15a:area', ['36', '36 cm²', '36cm2', '36 square cm']],
      ['Y5.Q17b:n', ['130', '129°', '132 degrees']],
      ['Y6.Q13a:n', ['60 cm³', '60cm3', '60 cubic centimetres']],
      ['Y5.Q14c:n', ['1 h 35 min', '1 hour 35 minutes', '95 minutes', '95', '1h 35m', '1:35']],
      ['Y6.Q16b:n', ['1:20 pm', '1.20pm', '13:20']],
      ['Y5.Q18a:nameR', ['Right-angled triangle', 'right angled triangle', 'triangle']],
      ['Y5.Q11b:yesno', ['No', 'no, because it skips', 'NO']],
      ['Y5.Q20c:l1', ['e', 'T']],
      ['Y5.Q11a:rule', ['add 1.5', '+ 1.5', 'Goes up by 1.5']],
      ['Y5.Q25a:list', ['1, 2, 3, 4, 5, 6', '6,5,4,3,2,1', '1 2 3 4 5 6']],
      ['Y6.Q20a:list', ['A, O, T, E, R', 'r e t o a']],
      ['Y5.Q8a:pairs', ['1 and 24, 2 and 12, 3 and 8, 4 and 6', '24 x 1, 12x2, 8 × 3, 6×4', '1×24 2×12 3×8 4×6']],
      ['Y6.Q19a:list', ['red heads, red tails, blue heads, blue tails, green heads, green tails', 'Heads red, tails red, heads blue, tails blue, heads green, tails green']],
      ['Y5.Q8c:f1', ['48 ÷ 6 = 8', '48/6=8', '8 = 48 ÷ 6', '48 ÷ 8 = 6']],
      ['Y6.Q3a:m1', ['6 x 10 = 60', '6×4=24']],
    ];
    for (const [where, answers] of right) for (const a of answers) expect.soft(mark(where, a).result, `${where} "${a}"`).toBe('right');

    const wrong: [string, string, boolean][] = [
      // [box, answer, has a known misconception]
      ['Y5.Q1a:n', '4006250', true],
      ['Y5.Q4b:n', '12/20', false], // equivalent, but the key doesn't take equivalents here
      ['Y5.Q4a:n', '7/16', true],
      ['Y5.Q13a:cm', '9.5', true],
      ['Y5.Q13a:mm', '7.5', true],
      ['Y5.Q14b:n', '1 kg 75 g', true],
      ['Y5.Q14b:n', '1750', false], // 1750 kg
      ['Y6.Q13a:n', '60', false], // the unit is needed here
      ['Y6.Q13a:n', '60 cm²', true],
      ['Y5.Q15a:area', '36 m²', false],
      ['Y5.Q14c:n', '1 h 75 min', true],
      ['Y6.Q16b:n', '1:20', true],
      ['Y6.Q16b:n', '1:20 am', true],
      ['Y6.Q20a:list', 'A, O, T, E, A, R, O, A', true],
      ['Y5.Q25a:list', '1, 2, 3, 4, 5', true],
      ['Y5.Q8c:f1', '6 ÷ 48 = 8', true],
      ['Y5.Q20c:l1', 'A', true],
    ];
    for (const [where, a, flagged] of wrong) {
      const r = mark(where, a);
      expect.soft(r.result, `${where} "${a}"`).toBe('wrong');
      expect.soft(!!r.flag, `${where} "${a}" flag`).toBe(flagged);
    }

    // Multiple choice: the option picked; a wrong one records its misconception. Typed instead (switched to Auto) too.
    const q27a = part('Y5.Q27a').boxes[0];
    const wrongOption = q27a.options!.find((o) => !o.correct)!;
    expect(markBox(q27a, 'certain', 'choice').result).toBe('right');
    expect(markBox(q27a, wrongOption.text, 'choice')).toEqual({ result: 'wrong', flag: wrongOption.misconception });
    expect(mark('Y5.Q1b:order', '98 760, 99 999, 100 950, 109 500', 'auto').result).toBe('right');
    expect(mark('Y5.Q1b:order', '98760, 99999, 109500, 100950', 'auto').result).toBe('wrong');
    expect(mark('Y5.Q1a:n', '').result).toBe('blank');

    // Every answer the key accepts marks right, and every known wrong answer marks wrong with its reason.
    for (const { part: p } of ASSESSMENTS.flatMap((a) => allParts(a)))
      for (const b of p.boxes) {
        if (b.kind === 'choice' || b.kind === 'text') continue;
        for (const k of b.accept ?? []) expect.soft(markBox(b, k, p.mode).result, `${p.id}:${b.id} key "${k}"`).toBe('right');
        for (const w of Object.keys(b.misconceptions ?? {})) expect.soft(markBox(b, w, p.mode).flag, `${p.id}:${b.id} slip "${w}"`).toBeTruthy();
      }
  });

  it('marks parts by James’s cut-offs, by rule for make-your-own, and leaves teacher and paper parts waiting', () => {
    expect(markFromBoxes(['right', 'right'])).toBe('correct');
    expect(markFromBoxes(['right', 'wrong'])).toBe('partly');
    expect(markFromBoxes(['wrong', 'blank'])).toBe('not-yet');
    expect(markFromBoxes(['blank', 'blank'])).toBe('not-answered');
    // Five or more boxes: one slip is still Correct; half or more right is Partly.
    expect(markFromBoxes(['right', 'right', 'right', 'right', 'wrong'])).toBe('correct');
    expect(markFromBoxes(['right', 'right', 'right', 'wrong', 'wrong', 'blank'])).toBe('partly');
    expect(markFromBoxes(['right', 'wrong', 'wrong', 'wrong', 'wrong'])).toBe('not-yet');

    // The same fact twice in an any-order part counts once.
    expect(markPart(part('Y5.Q8c'), 'auto', { boxes: { f1: '48 ÷ 6 = 8', f2: '48÷6=8' } }).auto).toBe('partly');
    expect(markPart(part('Y5.Q8c'), 'auto', { boxes: { f1: '48 ÷ 6 = 8', f2: '48 ÷ 8 = 6' } }).auto).toBe('correct');

    // Make your own: by rule.
    expect(markPart(part('Y5.Q12c'), 'auto', { boxes: { p1: '2', p2: '5', p3: '8', p4: '11' } }).auto).toBe('correct');
    expect(markPart(part('Y5.Q12c'), 'auto', { boxes: { p1: '2', p2: '5', p3: '8', p4: '12' } }).auto).toBe('partly');
    expect(markPart(part('Y6.Q14c'), 'auto', { boxes: { len: '10', wid: '3', area: '30' } }).auto).toBe('correct');
    expect(markPart(part('Y6.Q14c'), 'auto', { boxes: { len: '8', wid: '5', area: '40' } }).auto).toBe('partly');

    // Teacher and paper parts wait for the teacher, never wrong; a blank teacher part is Not answered.
    expect(markPart(part('Y5.Q2c'), 'teacher', { boxes: { bigger: '0.4', why: 'four tenths' } }).auto).toBe('waiting');
    expect(markPart(part('Y5.Q2c'), 'teacher', {}).auto).toBe('not-answered');
    expect(markPart(part('Y5.Q13a'), 'paper', { paper: true }).auto).toBe('waiting');
    expect(markPart(part('Y5.Q13a'), 'paper', undefined).auto).toBe('waiting');

    // A wrong choice is kept with its misconception for the teacher.
    const flagged = markPart(part('Y5.Q4a'), 'auto', { boxes: { n: '7/16' } });
    expect(flagged.auto).toBe('not-yet');
    expect(flagged.flags[0]).toMatchObject({ box: 'n', answer: '7/16' });
  });
});
