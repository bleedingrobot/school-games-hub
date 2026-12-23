/**
 * The Year 6 skills (docs/plans/ladder-y6/PLAN.md) and the Year 7 and 8 skills (docs/plans/ladder-7-8/PLAN.md). Every question type of every Y7-8 skill on the ladder is checked
 * roll by roll: rebuilt the same from its numbers, marked by the server from its numbers, negative answers only ever as four
 * choices to tap (no minus key), wrong choices only from named mistakes, and the right answer worked out separately from the
 * screen text. Also the teacher's "Stop at Year 6" switch.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { randomFromSeed } from '../space/random';
import { autoPools, FORMER_SKILLS, LADDER, ladderProgress, pastYear6 } from './ladder';
import { GENERATED, generatedPack, solveByNumbers } from './skillPacks/generated';
import { Y6_LADDER } from './skillPacks/y6';
import { labelValue } from './skillPacks/pickKit';

const pack = generatedPack();
const Y78 = LADDER.filter(pastYear6);
/** Every question type of the Year 6, 7 and 8 skills, checked roll by roll below. */
const KEYS = LADDER.filter((s) => (s.year ?? 0) >= 1).flatMap((s) => s.keys);
const Y78_KEYS = Y78.flatMap((s) => s.keys);

/** A number as the screen shows it: "−4" → -4, "8°" → 8, "0.5" → 0.5. */
const num = (text: string) => Number(text.replace(/°C?$/, '').replace('−', '-'));

/** Each card's answers worked out from the screen text alone (shared/maths/y78/*.oracle.ts). */
// A card whose numbers are only in its picture (the PAT graphs and rulers) reads the figure too: the 4th argument.
const ORACLES = Object.values(import.meta.glob<{ oracle: (key: string, parts: string[], prompt: string | undefined, figure?: unknown) => number | null }>(['./y78/*.oracle.ts', './y6/*.oracle.ts', './y5/*.oracle.ts', './y4/*.oracle.ts', './y3/*.oracle.ts', './y1/*.oracle.ts', './y2/*.oracle.ts', './pat/*.oracle.ts', './gaps/*.oracle.ts'], { eager: true })).map((m) => m.oracle);
/** Each card's checks of pick questions whose right choice isn't a number (shared/maths/y78/*.picks.ts). */
type PickCheck = (parts: string[], prompt: string, right: string, wrong: string[], figure?: unknown) => void;
const PICK_CHECKS: Record<string, PickCheck> = Object.assign({}, ...Object.values(import.meta.glob<{ PICK_CHECKS: Record<string, PickCheck> }>(['./y78/*.picks.ts', './y6/*.picks.ts', './y5/*.picks.ts', './y4/*.picks.ts', './y3/*.picks.ts', './y1/*.picks.ts', './y2/*.picks.ts', './pat/*.picks.ts', './gaps/*.picks.ts'], { eager: true })).map((m) => m.PICK_CHECKS));
const oracle = (key: string, parts: string[], prompt?: string, figure?: unknown) => {
  for (const o of ORACLES) {
    const found = o(key, parts, prompt, figure);
    if (found !== null) return found;
  }
  return null;
};

describe('Year 6, 7 and 8 skills', () => {
  it('every roll is sound, repeatable, marked from its numbers, and right by separate arithmetic', () => {
    // Each Year 6 skill sits straight after the skill its row names, is on auto, and stays out of the warm-up.
    for (const row of Y6_LADDER) {
      const at = LADDER.findIndex((s) => s.id === row.id);
      expect(at, row.id).toBeGreaterThan(0);
      expect(LADDER[at - 1].id, row.id).toBe(row.after);
      expect(LADDER[at]).toMatchObject({ year: row.year ?? 6, built: true, inWarmUp: false });
      expect(LADDER[at].inAuto, row.id).toBeUndefined();
      expect(LADDER[at].keys.length, row.id).toBeGreaterThan(0);
      expect(pastYear6(LADDER[at]), row.id).toBe(false);
    }
    expect(KEYS.length).toBeGreaterThan(0);
    // Every Year 6, 7 and 8 question type is tagged with its skill and year in the database (maths_content_years), and nothing else
    // but the types of skills since taken off the ladder (FORMER_SKILLS), whose rows stay so old answers keep their year.
    // Every migration named *maths_content_year*, so a new year's or skill's tags are read without editing this list.
    // A later migration's row for a key replaces an earlier one (they upsert: a skill's year was corrected, 5 Dec 2026).
    const rows = readdirSync(resolve(__dirname, '../../supabase/migrations')).filter((f) => /maths_content_year/.test(f)).sort().flatMap((file) => [...readFileSync(resolve(__dirname, '../../supabase/migrations', file), 'utf8').matchAll(/^  \('([^']+)', '([^']+)', '(?:[^']|'')+', ([1-8])\)/gm)].map((m) => `${m[1]} ${m[2]} ${m[3]}`));
    const tagged = [...new Map(rows.map((t) => [t.split(' ')[0], t])).values()].filter((t) => !Object.hasOwn(FORMER_SKILLS, t.split(' ')[1]));
    expect(tagged.sort()).toEqual(LADDER.filter((s) => s.year != null).flatMap((s) => s.keys.map((k) => `${k} ${s.id} ${s.year}`)).sort());
    for (const key of KEYS) {
      const family = GENERATED.families[key];
      expect(family, key).toBeTruthy();
      const random = randomFromSeed(`y78:${key}`);
      for (let i = 0; i < 40; i++) {
        const params = family.roll(key, random);
        const q = pack.rebuild(key, params, false, random)!;
        const where = `${key} ${JSON.stringify(params)} → ${q?.parts.join(' ')}`;
        expect(q, where).not.toBeNull();
        const made = family.make(key, params)!;
        const again = pack.rebuild(key, params, false, randomFromSeed(`again:${i}`))!;
        expect(again.parts, where).toEqual(q.parts);
        expect(again.choiceLabels, where).toEqual(q.choiceLabels);
        expect(q.spoken, where).not.toMatch(/−|\?\s*\?/);
        // The server only marks an answer whose parts it can hold (shared/gem-keep/save.ts: 12 parts of 40 letters at most).
        expect(q.parts.length, where).toBeLessThanOrEqual(12);
        for (const part of q.parts) expect(part.length, `${where} part "${part}"`).toBeLessThanOrEqual(40);
        // The server marks the same question from the numbers it travels with.
        expect(solveByNumbers(key, params, q.parts)?.answer, where).toBe(q.answer);
        let worth: number;
        if (made.pick) {
          const labels = q.choiceLabels!;
          expect(labels.length, where).toBe(4);
          expect(new Set(labels).size, where).toBe(4);
          const named = Object.values(made.namedLabels!);
          labels.forEach((label, k) => {
            if (k !== q.answer) expect(named, `${where} wrong choice ${label}`).toContain(label);
          });
          expect(made.fact, where).toContain(labels[q.answer]);
          worth = Number.isNaN(num(labels[q.answer])) ? (labelValue(labels[q.answer]) ?? NaN) : num(labels[q.answer]);
          PICK_CHECKS[key]?.(q.parts, made.prompt ?? '', labels[q.answer], labels.filter((_, k) => k !== q.answer), made.figure);
          if (key === 'int:compare-dec') expect(worth, where).toBe(Math.min(...labels.map(num)));
        } else {
          // Typed answers are never below zero: the pad has no minus key.
          expect(q.answer, where).toBeGreaterThanOrEqual(0);
          worth = q.answer;
        }
        const expected = oracle(key, q.parts, made.prompt, made.figure);
        if (expected !== null) expect(worth, where).toBe(expected);
      }
    }
  });

  it('Year 7-8 skills are only asked once the class is taught them, and never for a pupil stopped at Year 6', () => {
    // A pupil placed just past the Year 6 top.
    const floor = LADDER.indexOf(Y78[0]);
    expect(LADDER[floor - 1].year ?? 6).toBe(6); // the Year 6 top (order of operations, or a Year 6 skill slotted after it)
    const first = Y78[0].id;
    const later = (opts: Parameters<typeof ladderProgress>[1]) => ladderProgress([], { floor, ...opts }).skills.filter((p) => pastYear6(p.skill) && p.status !== 'later').map((p) => p.skill.id);
    const asked = (opts: Parameters<typeof ladderProgress>[1]) => {
      const pools = autoPools(ladderProgress([], { floor, ...opts }), opts);
      return [...pools.focus, ...pools.review, ...pools.stretch];
    };
    // Nothing taught: no Year 7-8 skill is on the path or asked.
    expect(later({})).toEqual([]);
    expect(asked({}).some((k) => Y78_KEYS.includes(k))).toBe(false);
    // Taught: only that skill, and it is the next one.
    expect(later({ y78Taught: [first] })).toEqual([first]);
    expect(ladderProgress([], { floor, y78Taught: [first] }).current?.id).toBe(first);
    expect(asked({ y78Taught: [first] }).filter((k) => Y78_KEYS.includes(k)).every((k) => Y78[0].keys.includes(k))).toBe(true);
    // Stopped at Year 6 wins over taught.
    expect(later({ y78Taught: Y78.map((s) => s.id), capAtYear6: true })).toEqual([]);
    expect(asked({ y78Taught: Y78.map((s) => s.id), capAtYear6: true }).some((k) => Y78_KEYS.includes(k))).toBe(false);
  });
});
