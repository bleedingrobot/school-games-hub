import { PAT_TESTS } from './pat';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { randomFromSeed } from '../space/random';
import { ONE_FACT_PICKS } from './config';
import { afterAnswer, newStats, type FactStats } from './leitner';
import { activeKeys, AutoPack, CHECK_QUESTIONS, LADDER, ladderProgress, pastYear6, PICTURE_ONLY_SKILLS, questionForKey } from './ladder';
import { sameAnswer } from './banded';
import { skillTinyLabel, TINY_LABEL_MAX } from './skillNames';
import { } from './skillPacks';
import { earlyFactsPack, EARLY_FACTS, LINE_FAMILY_NAMES, solveSkip } from './skillPacks/earlyFacts';
import { } from './skillPacks/generatedKit';
import { solveParts } from './focus';

const rec = (key: string, box: number): FactStats => ({ ...newStats(key), attempts: 3, correct: 3, box });
const secure = (keys: string[]) => keys.map((k) => rec(k, 3));
// The built skills on the ladder (the part-whole skills sit beside it: see `inAuto`).
// Year 7-8 skills are off until a class is taught them (y78.test.ts covers them).
const built = LADDER.filter((s) => s.built && s.inAuto !== false && !pastYear6(s));

/** Reads a question off the screen for the plain sums the early facts ask. */
function solve(parts: string[]): number {
  const text = parts.join(' ');
  let m = /^(\d+) \+ (\d+) = \?$/.exec(text);
  if (m) return +m[1] + +m[2];
  m = /^Double (\d+) = \?$/.exec(text);
  if (m) return 2 * +m[1];
  m = /^Half of (\d+) = \?$/.exec(text);
  if (m) return +m[1] / 2;
  m = /^(\d+) ÷ (\d+) = \?$/.exec(text);
  if (m) return +m[1] / +m[2];
  m = /^(\d+) ÷ \? = (\d+)$/.exec(text);
  if (m) return +m[1] / +m[2];
  m = /^(\d+) − (\d+) = \?$/.exec(text);
  if (m) return +m[1] - +m[2];
  m = /^(\d+) = (\d+) \+ \?$/.exec(text);
  if (m) return +m[1] - +m[2];
  m = /^(\d+) \+ \? = (\d+)$/.exec(text);
  if (m) return +m[2] - +m[1];
  m = /^\? \+ (\d+) = (\d+)$/.exec(text);
  if (m) return +m[2] - +m[1];
  // Skip counting: "20, 30, ?, 50". The gap is the number that keeps every step the same.
  const pads = parts.map((p) => p.replace(/,$/, ''));
  if (pads.length >= 4 && pads.filter((p) => p === '?').length === 1 && pads.every((p) => p === '?' || /^\d+$/.test(p))) {
    const gap = pads.indexOf('?');
    const [i, j] = gap < 2 ? [2, 3] : [0, 1];
    const step = +pads[j] - +pads[i];
    const answer = +pads[i] + step * (gap - i);
    return pads.every((p, k) => +(p === '?' ? answer : p) === answer + step * (k - gap)) ? answer : NaN;
  }
  return NaN;
}

// The number-line, tens-and-ones and equal-rows keys are pictures in the game; their typed forms are checked by solveLine and solveArray below.
const LINE_KEY = /^(place100|read100|tens100|near10|near100|zoom|place1000|read1000|pvbuild3?|pvread3?|pvzero|pvregroup|pvten|pvhun|eq[a-z]+|rows|turn|share|cut|which|give|howmany|counton|across):/; // (and Parrot's equals keys, checked in equals.test.ts, and Robin's counting keys, in counting.test.ts)

describe('the early facts pack', () => {
  const pack = earlyFactsPack([], randomFromSeed(String(3)));
  const keys = Object.values(EARLY_FACTS.families).flatMap((f) => f.keys);

  it('asks only correct questions, with a distinct right answer among the choices', () => {
    // Tens-and-ones and number-line keys typed are real questions that read back to their key (James, 3 Dec 2026).
    const pictureOnly = new Set(LADDER.filter((x) => PICTURE_ONLY_SKILLS.has(x.id)).flatMap((x) => x.keys));
    for (const key of LINE_FAMILY_NAMES.flatMap((f) => EARLY_FACTS.families[f].keys)) {
      const q = questionForKey(key, 1, randomFromSeed('line'))!;
      expect(solveParts(q.parts), `${key}: ${q.parts.join(' ')}`).toEqual({ answer: q.answer, keys: [key] });
      expect(q.parts.some((p) => /^[a-z]$/i.test(p)), `${key}: no lone letter`).toBe(false);
      if (!pictureOnly.has(key)) expect(q.parts.includes(String(q.answer)) && q.answer === Number(/(\d+)$/.exec(key)![1]), `${key}: answer not shown`).toBe(false);
    }
    expect(questionForKey('pvregroup:s35', 1)!).toMatchObject({ parts: ['35', '=', '2', 'tens', 'and', '?', 'ones'], answer: 15 });
    for (const key of keys.filter((k) => !k.startsWith('oddeven:') && !LINE_KEY.test(k))) {
      for (let i = 0; i < 12; i++) {
        const q = pack.questionFor(key, 'focus', { multipleChoice: true });
        expect(q.factKey).toBe(key);
        expect(sameAnswer(solve(q.parts), q.answer), `${key}: ${q.parts.join(' ')}`).toBe(true);
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.answer);
        expect(q.choices!.every((c) => c >= 0 && Number.isInteger(c))).toBe(true);
      }
    }
  });
});

describe('the ladder', () => {
  it('has no key in two skills, every key is owned by a pack, and every skill has a short name (Skill map headers)', () => {
    const seen = new Map<string, string>();
    const auto = new AutoPack();
    for (const skill of built) {
      expect(skill.keys.length).toBeGreaterThan(0);
      expect([...skillTinyLabel(skill.id)].length, `${skill.id} needs a short name in skillNames.ts`).toBeLessThanOrEqual(TINY_LABEL_MAX);
      for (const key of skill.keys) {
        expect(seen.get(key), `${key} is in ${seen.get(key)} and ${skill.id}`).toBeUndefined();
        seen.set(key, skill.id);
        expect(() => (auto as unknown as { ownerOf(k: string): unknown }).ownerOf(key)).not.toThrow();
      }
    }
    // Review gives each skill a fair turn: with the whole ladder secure, skip counting (78 facts) comes up about as often as
    // order of operations (7 facts), not ten times as often.
    const done = new AutoPack(built.flatMap((s) => secure(s.keys)), randomFromSeed('ladder-review'));
    const asked = new Map<string, number>();
    for (let i = 0; i < 4000; i++) {
      const key = done.nextQuestion()!.factKey;
      const skill = built.find((s) => s.keys.includes(key))!.id;
      asked.set(skill, (asked.get(skill) ?? 0) + 1);
    }
    const skip = ['skip-10', 'skip-5', 'skip-2'].reduce((n, id) => n + (asked.get(id) ?? 0), 0) / 3;
    expect(skip / (asked.get('bedmas') ?? 1)).toBeLessThan(2);
    // PAT tags (shared/maths/pat.ts): only built ladder skills, and each one-tap PAT focus is at most 12 of its own test's skills.
    const builtIds = new Set(LADDER.filter((s) => s.built).map((s) => s.id));
    for (const t of PAT_TESTS) {
      expect(t.skills.filter((s) => !builtIds.has(s)), t.label).toEqual([]);
      expect(new Set(t.skills).size, t.label).toBe(t.skills.length);
      expect(t.focus.length, t.label).toBeLessThanOrEqual(12);
      expect(t.focus.filter((s) => !t.skills.includes(s)), t.label).toEqual([]);
    }
  });
});

describe('ladder progress', () => {

  it('moves on at 70% in box 2 or higher, and holds back just under it', () => {
    const keys = built[0].keys;
    const need = Math.ceil(keys.length * 0.7);
    expect(ladderProgress(secure(keys.slice(0, need - 1))).current?.id).toBe(built[0].id);
    const p = ladderProgress(secure(keys.slice(0, need)));
    expect(p.current?.id).toBe(built[1].id);
    expect(p.secureCount).toBe(1);
    expect(p.percent).toBe(Math.round(100 / built.length));
    // No jumping ahead on the tables (1 Dec 2026): knowing ×2, ×5, ×10, ×11 and ×12 still stops a pupil at ×3.
    const tables = (ids: string[]) => LADDER.filter((s) => ids.includes(s.id)).flatMap((s) => s.keys);
    // Everything below ×3 known (whatever skills sit there), plus ×11 and ×12.
    const before = LADDER.slice(0, LADDER.findIndex((s) => s.id === 'tables-3')).filter((s) => s.built).flatMap((s) => s.keys);
    const known = ladderProgress(secure([...new Set([...before, ...tables(['tables-11', 'tables-12'])])]));
    expect(known.current?.id).toBe('tables-3');
  });

  it('ticks a skipped skill after a quick check: every asked fact right and quick, wrong or slow keeps it skipped', () => {
    // A low skill with more keys than the quick check asks (the check plus one more, for the "a wrong" case).
    const skill = LADDER.filter((s) => s.built && s.inAuto !== false).slice(3).find((s) => activeKeys(s, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).length > CHECK_QUESTIONS)!;
    const keys = activeKeys(skill, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const at = (box: number, attempts = 1, correct = attempts, lastSeen = Date.UTC(2027, 1, 3)) => (key: string): FactStats => ({ ...newStats(key), attempts, correct, box, lastSeen });
    const placed = (facts: FactStats[]) => ladderProgress(facts, { floor: LADDER.indexOf(skill) + 1 }).skills.find((p) => p.skill === skill)!;
    expect(placed([]).passedOver).toBe(true);
    expect(placed(keys.slice(0, CHECK_QUESTIONS - 1).map(at(1))).passedOver).toBe(true); // still checking
    const passed = placed(keys.slice(0, CHECK_QUESTIONS).map(at(1)));
    expect([passed.passedOver, passed.checked]).toEqual([false, true]);
    expect(placed([...keys.slice(0, CHECK_QUESTIONS - 1).map(at(1)), at(0)(keys[CHECK_QUESTIONS - 1])]).passedOver).toBe(true); // slow
    expect(placed([...keys.slice(0, CHECK_QUESTIONS).map(at(1)), at(1, 2, 1)(keys[CHECK_QUESTIONS])]).passedOver).toBe(true); // a wrong
    // A tick from the old check (3 facts, before 23 Dec 2026) is kept.
    expect(placed(keys.slice(0, 3).map(at(1, 1, 1, Date.UTC(2026, 11, 1)))).checked).toBe(true);
    // Wrong half the time never makes a fact secure, one right after a slip does for a fact known well, and a skill that is
    // one pick-one fact needs 4 right answers. The four such skills are named in config.ts and in the database function.
    const run = (key: string, marks: string) => [...marks].reduce((f, m, i) => afterAnswer(f, m === 'R', 1000, Date.now() + i), newStats(key)).box;
    expect([run('mul:7x8', 'RWRWRWR'), run('mul:7x8', 'WRR'), run('mul:7x8', 'RRRWR'), run('divis:by', 'RRR'), run('divis:by', 'RRRR')]).toEqual([1, 2, 2, 1, 2]);
    const single = LADDER.filter((s) => s.built && s.keys.length === 1 && questionForKey(s.keys[0], 1)?.choices).map((s) => s.keys[0]);
    expect([...ONE_FACT_PICKS].sort()).toEqual(single.sort());
    const sql = readdirSync('supabase/migrations').sort().map((f) => readFileSync(`supabase/migrations/${f}`, 'utf8')).filter((t) => /function public\.record_fact_answers\(/i.test(t) && /f\.box :=/.test(t)).pop()!;
    for (const key of ONE_FACT_PICKS) expect(sql).toContain(`'${key}'`);
    // Auto asks the open check: with every question going to it, the first questions are all from the skipped skill.
    const pack = new AutoPack([], () => 0, Date.now, { floor: LADDER.indexOf(skill) + 1 });
    const first = pack.progress().skills.find((p) => p.passedOver && p.skill.inAuto !== false)!;
    expect(activeKeys(first.skill, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toContain(pack.nextQuestion()!.factKey);
  });
});

describe('skip counting in tens, fives and twos', () => {
  const steps = [
    { id: 'skip-10', family: 'skip10', step: 10, upTo: 100 },
    { id: 'skip-5', family: 'skip5', step: 5, upTo: 50 },
    { id: 'skip-2', family: 'skip2', step: 2, upTo: 20 },
  ];

  it('the server reads each question back from how it was shown, or from its numbers, and refuses anything else', () => {
    const pack = earlyFactsPack([], randomFromSeed('skip-solve'));
    for (const { family } of steps) {
      for (const key of EARLY_FACTS.families[family].keys) {
        const q = pack.questionFor(key, 'focus');
        expect(solveParts(q.parts), key).toEqual({ answer: q.answer, keys: [key] });
        expect(pack.rebuild(key, q.params!)?.parts).toEqual(q.parts);
      }
    }
    expect(solveSkip(['20,', '30,', '?,', '45'])).toBeNull(); // not an even step
    expect(solveSkip(['3,', '5,', '?,', '9'])).toBeNull(); // not multiples of 2
    expect(solveSkip(['180,', '190,', '200,', '?'])).toBeNull(); // past 200
    expect(solveSkip(['20', '30', '?', '50'])).toBeNull(); // not as it is shown
    expect(pack.rebuild('skip10:up:40', [40, 3])).toBeNull();
    expect(pack.rebuild('skip10:up:40', [30, 1])).toBeNull();
    expect(pack.rebuild('skip10:back:90', [90, 2])).toBeNull(); // would start at 110
  });
});

