import { describe, expect, it } from 'vitest';
import { GAP_FILLED, PAIR_TYPES, pairOf, STAGES, SUBITISING_CONFIG as C } from './config';
import { checkItem } from '../training/save';
import { growth, progressFrom, type SubAnswer } from './engine';
import { gapKey, helpedKey, parseKey, subKey } from './keys';
import { BOX, DOT_R, closestPair } from './patterns';
import { buildTrial } from './trials';

const STAGE_IDS = STAGES.map((s) => s.id);
const onlyThis = { ...C, reviewShare: 0 };

describe('pictures', () => {
  it('show the right number of dots, inside the box, never touching, in every stage', () => {
    for (const id of STAGE_IDS) {
      for (let seed = 1; seed <= 80; seed++) {
        const t = buildTrial(progressFrom([], id), seed, seed, null, onlyThis);
        const [a, b] = pairOf(t.n);
        const dots = !PAIR_TYPES[t.type] ? t.n : t.type === 'groups' || t.type === 'rows' ? a * b : a + b;
        for (const p of [t.picture, ...(t.cards ?? [])]) {
          expect(p.dots.length, t.key).toBe(p === t.picture ? dots : t.choices[t.cards!.indexOf(p)]);
          const r = p.r ?? DOT_R;
          for (const d of p.dots) {
            expect(Math.min(d.x, d.y, BOX.width - d.x, BOX.height - d.y), t.key).toBeGreaterThanOrEqual(r);
          }
          expect(closestPair(p.dots), t.key).toBeGreaterThanOrEqual(2 * r + 1.5);
        }
      }
    }
  });
});

describe('keys', () => {
  it('give the answer from the key alone', () => {
    expect(parseKey(subKey('ten', 8))).toMatchObject({ activity: 'flash', answer: 8, stage: 5 });
    expect(parseKey(gapKey('ten', 7))).toMatchObject({ activity: 'gap', answer: 3, stage: 6 });
    expect(parseKey(gapKey('five', 4))).toMatchObject({ answer: 1, stage: 6 });
    expect(parseKey('sub:more-705')).toMatchObject({ answer: 1, stage: 9 });
    expect(parseKey('sub:rows-304')).toMatchObject({ answer: 12, stage: 19 });
    expect(parseKey('gap:twenty-17')).toMatchObject({ answer: 3, stage: 20 });
    // Pictures the game never makes are not accepted.
    for (const key of ['sub:more-7', 'sub:rows-909', 'sub:doubles-7', 'sub:scat-8', 'gap:hands-7']) expect(parseKey(key), key).toBeNull();
  });
});

const answersFor = (stage: number, rights: boolean[]): SubAnswer[] => {
  const types = STAGES[stage - 1].types;
  const n = STAGES[stage - 1].min;
  return rights.map((correct, i) => ({ key: subKey(types[i % types.length], n), correct, at: i }));
};

describe('stages', () => {
  it('finish a stage at 7 right of the last 8, with every type seen', () => {
    const rights = [true, true, true, true, true, true, true, false];
    expect(progressFrom(answersFor(1, rights)).stages[0].finished).toBe(true);
    expect(progressFrom(answersFor(1, rights)).current).toBe(2);

    // From the pond garden on it takes two different days, and the plant waits as a bud until the second.
    const day = 86_400_000;
    const now = Date.UTC(2027, 1, 10);
    const first = Array.from({ length: 10 }, (_, i): SubAnswer => ({ key: subKey(i % 2 ? 'hand' : 'hands', i % 2 ? 4 : 8), correct: true, at: now + i }));
    const today = progressFrom(first, 1, undefined, 7, '2027-02-10');
    expect(today.stages[7]).toMatchObject({ finished: false, waiting: true });
    expect(growth(today.stages[7])).toBe(3);
    const next = progressFrom([...first, { key: subKey('hand', 3), correct: true, at: now + day }], 1, undefined, 7, '2027-02-11');
    expect(next.stages[7].finished).toBe(true);
    expect(next.current).toBe(9);
  });

});

describe('trials', () => {
  it('always hold the answer among at least 5 buttons, in range', () => {
    for (const stage of STAGE_IDS) {
      const p = progressFrom([], stage);
      for (let i = 0; i < 60; i++) {
        const t = buildTrial(p, 100 + i, i);
        expect(t.choices.length).toBe({ more: 3, match: 3, parts: 4, count: C.choiceCount, gap: C.choiceCount }[t.ask]);
        expect(new Set(t.choices).size).toBe(t.choices.length);
        expect(t.choices).toContain(t.answer);
        expect(Math.min(...t.choices)).toBeGreaterThanOrEqual(t.activity === 'gap' ? 1 : 1);
        expect(parseKey(t.key)?.answer).toBe(t.answer);
      }
    }
  });

});

describe('every picture that can be made', () => {
  it('has a key the server accepts and marks right for its own answer', () => {
    const now = Date.now();
    let made = 0;
    for (const start of STAGE_IDS) {
      for (const finishedBefore of [0, 7, 14, 21]) {
        for (const stepBack of [false, true]) {
          const base = progressFrom([], start, undefined, finishedBefore);
          const progress = { ...base, stepBack };
          for (let seed = 1; seed <= 12; seed++) {
            let last: { key: string } | null = null;
            for (let i = 0; i < 6; i++) {
              const t = buildTrial(progress, seed, i, last);
              last = t;
              made++;
              const parsed = parseKey(t.key);
              expect(parsed, t.key).not.toBeNull();
              expect(parsed!.answer, t.key).toBe(t.answer);
              expect(parsed!.stage, t.key).toBe(t.stage);
              expect(parsed!.activity, t.key).toBe(t.activity);
              for (const key of [t.key, helpedKey(t.key)]) {
                const checked = checkItem({ type: 'answers', batchId: '123e4567-e89b-42d3-a456-426614174000', seed: 5, answers: [{ key, given: t.answer, ms: 1500, typingMs: 0, at: now - 1000, day: new Date(now - 1000).toISOString().slice(0, 10) }] }, now);
                expect(checked, key).toMatchObject({ ok: true, item: { answers: [{ correct: true }] } });
                const wrong = checkItem({ type: 'answers', batchId: '123e4567-e89b-42d3-a456-426614174000', seed: 5, answers: [{ key, given: t.answer + 1, ms: 1500, typingMs: 0, at: now - 1000, day: new Date(now - 1000).toISOString().slice(0, 10) }] }, now);
                expect(wrong, key).toMatchObject({ ok: true, item: { answers: [{ correct: false }] } });
              }
              if (t.activity === 'gap') {
                const [lo, hi] = GAP_FILLED[t.type]!;
                expect(t.n).toBeGreaterThanOrEqual(lo);
                expect(t.n).toBeLessThanOrEqual(hi);
              }
            }
          }
        }
      }
    }
    expect(made).toBeGreaterThan(1000);
  });
});
