import { describe, expect, it } from 'vitest';
import { ASSESSMENTS, allParts, markerInfo, tableBoxIds } from './index';
import type { AnswerBox } from './types';

const parts = ASSESSMENTS.flatMap((a) => allParts(a).map((r) => ({ a, ...r })));
const box = (partId: string, boxId = 'n'): AnswerBox => {
  const found = parts.find((p) => p.part.id === partId)?.part.boxes.find((b) => b.id === boxId);
  if (!found) throw new Error(`no box ${partId}:${boxId}`);
  return found;
};
const num = (s: string) => parseFloat(s.replace(/[\s,$]/g, ''));

describe('maths assessments content', () => {
  it('every part has a well-formed id, a real marker, a mode, an answer and its table boxes', () => {
    for (const a of ASSESSMENTS) {
      const prefix = a.id.toUpperCase();
      // Two questions per marker, matching the key's table.
      for (const m of a.markers) {
        expect(markerInfo(m.id), m.id).toBeDefined();
        expect(m.questions.map((n) => a.questions.find((q) => q.n === n)?.marker)).toEqual([m.id, m.id]);
      }
      expect(a.questions.map((q) => q.n)).toEqual(a.questions.map((_, i) => i + 1));
      for (const q of a.questions) {
        const boxIds = q.parts.flatMap((p) => p.boxes.map((b) => b.id));
        for (const id of tableBoxIds(q)) expect(boxIds, `${prefix}.Q${q.n} table box ${id}`).toContain(id);
        const tableIds = new Set(tableBoxIds(q));
        expect(new Set(boxIds.filter((id) => tableIds.has(id))).size).toBe(tableIds.size);
        for (const p of q.parts) {
          expect(p.id).toBe(`${prefix}.Q${q.n}${p.letter}`);
          expect(['auto', 'choice', 'teacher', 'paper']).toContain(p.mode);
          expect(p.key.length, p.id).toBeGreaterThan(0);
          expect(new Set(p.boxes.map((b) => b.id)).size, p.id).toBe(p.boxes.length);
          if (p.mode === 'auto' && !p.check)
            for (const b of p.boxes) expect(b.accept?.length || b.anyOf?.length || b.range, `${p.id}:${b.id}`).toBeTruthy();
          // A typed answer flagged as a misconception must never be one the key accepts.
          for (const b of p.boxes)
            for (const wrong of Object.keys(b.misconceptions ?? {})) expect(b.accept ?? [], `${p.id}:${b.id} ${wrong}`).not.toContain(wrong);
        }
      }
    }
    // James, 1 Dec 2026: protractor and ruler parts are done on paper with real tools.
    for (const id of ['Y5.Q13a', 'Y5.Q17b', 'Y6.Q15a']) expect(parts.find((p) => p.part.id === id)?.part.mode).toBe('paper');
  });

  it('every multiple-choice box has 3-4 options, one right, and a misconception on each wrong one', () => {
    for (const { part } of parts) {
      if (part.mode === 'choice') expect(part.boxes.every((b) => b.kind === 'choice'), part.id).toBe(true);
      for (const b of part.boxes.filter((b) => b.kind === 'choice')) {
        const where = `${part.id}:${b.id}`;
        const options = b.options ?? [];
        expect(options.length, where).toBeGreaterThanOrEqual(3);
        expect(options.length, where).toBeLessThanOrEqual(4);
        expect(options.filter((o) => o.correct).length, where).toBe(1);
        expect(new Set(options.map((o) => o.text)).size, where).toBe(options.length);
        for (const o of options.filter((o) => !o.correct)) expect(o.misconception?.length, `${where} ${o.text}`).toBeGreaterThan(10);
        // A choice part the teacher can switch to typing needs typed answers too.
        if (part.alt?.includes('auto')) expect(b.accept?.length, where).toBeGreaterThan(0);
      }
    }
  });

  it('the key answers are right', () => {
    // Facts and area-model cells whose label is the sum itself.
    for (const { part } of parts)
      for (const b of part.boxes) {
        const m = b.label?.match(/^(\d+) ([×÷]) (\d+)$/);
        if (!m) continue;
        const [x, y] = [Number(m[1]), Number(m[3])];
        expect(num(b.accept![0]), `${part.id}:${b.id}`).toBe(m[2] === '×' ? x * y : x / y);
      }
    const checks: [string, string, number][] = [
      ['Y5.Q1c', 'n', Math.round(406250 / 10000) * 10000],
      ['Y5.Q3a', 'n', 4628 + 3795],
      ['Y5.Q3b', 'n', 7003 - 2456],
      ['Y5.Q3c', 'n', 5.46 + 2.38],
      ['Y5.Q4c', 'total', 12.45 + 3.8],
      ['Y5.Q4c', 'change', 20 - 12.45 - 3.8],
      ['Y5.Q6a', 'n', (35 / 5) * 2],
      ['Y5.Q6b', 'n', (24 / 8) * 3],
      ['Y5.Q6c', 'n', (8 / 2) * 5],
      ['Y5.Q9a', 'n', 326 * 4],
      ['Y5.Q9b', 'total', 23 * 15],
      ['Y5.Q10a', 'each', Math.floor(593 / 4)],
      ['Y5.Q10a', 'left', 593 % 4],
      ['Y5.Q10b', 'n', 25 * 36],
      ['Y5.Q12a', 'step10', 4 * 10 + 1],
      ['Y5.Q15a', 'perimeter', 2 * (9 + 4)],
      ['Y5.Q15b', 'perimeter', 4 * 6],
      ['Y5.Q16a', 'fence', 2 * (15 + 8)],
      ['Y5.Q16a', 'area', 15 * 8],
      ['Y6.Q5a', 'n', 34506 + 8795],
      ['Y6.Q5b', 'n', 50003 - 27468],
      ['Y6.Q6a', 'n', 368 * 24],
      ['Y6.Q6b', 'boxes', Math.floor(4573 / 6)],
      ['Y6.Q6b', 'left', 4573 % 6],
      ['Y6.Q7a', 'n', (140 / 2) * 5],
      ['Y6.Q8a', 'n', (96 / 3) * 8],
      ['Y6.Q8b', 'n', (24 / 3) * 4],
      ['Y6.Q11c', 'n', 3 * 20 + 1],
      ['Y6.Q13a', 'n', 5 * 4 * 3],
      ['Y6.Q14a', 'perimeter', 2 * (8 + 5)],
      ['Y6.Q14b', 'n', (6 * 4) / 2],
      ['Y6.Q17b', 'mean', [16, 18, 17, 20, 21, 22, 26].reduce((s, t) => s + t) / 7],
      ['Y6.Q18c', 'n', (8 / (8 + 4 + 7 + 4 + 2)) * 100],
      ['Y6.Q22a', 'n', 1 - 0.35 - 0.2],
    ];
    for (const [id, boxId, want] of checks) expect(num(box(id, boxId).accept![0]), `${id}:${boxId}`).toBeCloseTo(want, 6);
  });
});
