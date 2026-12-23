import { describe, expect, it } from 'vitest';
import { AUTO_FOCUS, type MathsFocus } from '../maths/focus';
import { LADDER } from '../maths/ladder';
import { markQuestion } from '../maths/serverQuestions';
import { ladderSkillOf } from '../maths/untimed';
import { centuryView, hideAnswer, isTimedSkill, makeSet, showAnswer, skillsFor } from './choices';
import { readdirSync, readFileSync } from 'node:fs';
import { UNLIMITED_GAMES } from '../unlimitedGames';
import { checkpointsPassed } from './config';
import { CHEST_GAMES } from './rewards';
import { CENTURY_UNLOCKS, hasUnlock, lockWords } from './unlocks';

const ladder = { on: true, placed: null, placement: null, furthest: null };
const auto: MathsFocus = { ...AUTO_FOCUS, ladder };
const settings = { enabledTables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], division: true };
const context = (focus: MathsFocus = auto) => ({ facts: [], focus, settings });

describe('Century Club choices', () => {
  it('works out My step, Past steps and the next steps, and allows only those', () => {
    const fresh = centuryView([], auto, settings);
    expect(fresh.step).toHaveLength(1);
    expect(fresh.past.every((p) => LADDER.find((s) => s.id === p.id)?.inAuto === false && !p.skipped)).toBe(true);
    expect(fresh.next.length).toBeGreaterThan(0);
    const placed = centuryView([], { ...auto, ladder: { ...ladder, placed: 'done', placement: 'tables-7' } }, settings);
    expect(placed.step[0].id).toBe('tables-7');
    expect(placed.past.length).toBeGreaterThan(3);
    expect(placed.past.filter((p) => LADDER.find((s) => s.id === p.id)?.inAuto !== false).every((p) => p.skipped)).toBe(true);
    // Skills beside the ladder behind the pupil can be practised too, and aren't called skipped.
    expect(placed.past.some((p) => LADDER.find((s) => s.id === p.id)?.inAuto === false && !p.skipped)).toBe(true);
    // Only what is behind or just ahead of them can be picked, and Speed only timed skills.
    const view = centuryView([], { ...auto, ladder: { ...ladder, placed: 'done', placement: 'tables-7' } }, settings);
    expect(skillsFor(view, 'chill', 'past', view.past[0].id)).toEqual([view.past[0].id]);
    expect(skillsFor(view, 'chill', 'past', 'not-a-skill')).toBeNull();
    expect(skillsFor(view, 'chill', 'new', LADDER[LADDER.length - 1].id)).toBeNull();
    expect(skillsFor(view, 'chill', 'past')!.length).toBeLessThanOrEqual(5);
    const untimed = { ...view, step: [{ id: 'rounding-10', label: 'r', timed: false, share: 0 }] };
    expect(skillsFor(untimed, 'speed', 'step')).toBeNull();
    expect(skillsFor(untimed, 'chill', 'step')).toEqual(['rounding-10']);
  });

  it('every built ladder skill makes a set the server can mark, from its own facts; Speed answers scramble and unscramble', () => {
    for (const skill of LADDER.filter((s) => s.built)) {
      const set = makeSet(context(), [skill.id], 'chill', `seed-${skill.id}`);
      expect(set.length, skill.id).toBeGreaterThan(0);
      for (const q of set) {
        expect(markQuestion(q), skill.id).not.toBeNull();
        expect(skill.keys, skill.id).toContain(q.factKey);
      }
    }
    const speed = makeSet(context(), ['tables-7'], 'speed', 'abc');
    expect(speed).toHaveLength(10);
    expect(speed.every((q) => isTimedSkill(ladderSkillOf(q.factKey)!))).toBe(true);
    // Scrambled answers come back for the same seed and slot only, and checkpoints are passed once.
    expect(showAnswer('s1', 3, hideAnswer('s1', 3, 56))).toBe(56);
    expect(showAnswer('s1', 3, hideAnswer('s1', 3, 0.25))).toBe(0.25);
    expect(showAnswer('s1', 4, hideAnswer('s1', 3, 56))).not.toBe(56);
    expect(checkpointsPassed(20, 60)).toEqual([25, 50]);
    expect(checkpointsPassed(100, 120)).toEqual([]);
    // A chest's Bonus Turns games match the database's list, and every chest game gives something.
    // The newest migration that (re)makes century_turns_games() holds the list; later ones may add a game by exact edit
    // (pg_temp.edit_function, so games going live the same week don't undo each other).
    const dir = new URL('../../supabase/migrations/', import.meta.url);
    const all = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().map((f) => readFileSync(new URL(f, dir), 'utf8'));
    const newest = all.map((sql) => sql.includes('function public.century_turns_games()\nreturns')).lastIndexOf(true);
    const sql = all[newest];
    const list = sql.slice(sql.indexOf('century_turns_games()\nreturns'), sql.indexOf(']::text[]'));
    const edit = /edit_function\('public\.century_turns_games\(\)', array\[array\[\s*E'''[a-z-]+''', E'''[a-z-]+'', ''([a-z-]+)'''/g;
    const added = all.slice(newest + 1).flatMap((later) => [...later.matchAll(edit)].map((m) => m[1]));
    const inDatabase = [...[...list.matchAll(/'([a-z-]+)'/g)].map((m) => m[1]), ...added];
    expect(inDatabase.sort()).toEqual(UNLIMITED_GAMES.map((g) => g.id).sort());
    expect(CHEST_GAMES.every((g) => g.lifts || g.pouch)).toBe(true);
    // Ladder-only looks: one id each, open at their days, and say how to earn them.
    expect(new Set(CENTURY_UNLOCKS.map((u) => u.id)).size).toBe(CENTURY_UNLOCKS.length);
    expect([hasUnlock('monsters-rungo', 19), hasUnlock('monsters-rungo', 20)]).toEqual([false, true]);
    expect(lockWords(CENTURY_UNLOCKS[0])).toBe('Century Club reward: do your daily 100 on 20 days');
    // Every ladder skill, about 13 s on CI.
  }, 60_000);
});
