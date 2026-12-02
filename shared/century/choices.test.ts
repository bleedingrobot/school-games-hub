import { describe, expect, it } from 'vitest';
import { AUTO_FOCUS, type MathsFocus } from '../maths/focus';
import { LADDER } from '../maths/ladder';
import { markQuestion } from '../maths/serverQuestions';
import { ladderSkillOf } from '../maths/untimed';
import { centuryView, hideAnswer, isTimedSkill, makeSet, showAnswer, skillsFor } from './choices';
import { checkpointsPassed } from './config';

const ladder = { on: true, placed: null, placement: null, furthest: null };
const auto: MathsFocus = { ...AUTO_FOCUS, ladder };
const settings = { enabledTables: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], division: true };
const context = (focus: MathsFocus = auto) => ({ facts: [], focus, settings });

describe('Century Club choices', () => {
  it('a new pupil has a step and next steps, and nothing behind them; a placed pupil has past steps', () => {
    const fresh = centuryView([], auto, settings);
    expect(fresh.step).toHaveLength(1);
    expect(fresh.past).toEqual([]);
    expect(fresh.next.length).toBeGreaterThan(0);
    const placed = centuryView([], { ...auto, ladder: { ...ladder, placed: 'done', placement: 'tables-7' } }, settings);
    expect(placed.step[0].id).toBe('tables-7');
    expect(placed.past.length).toBeGreaterThan(3);
    expect(placed.past.every((p) => p.skipped)).toBe(true);
  });

  it('only lets a pupil pick what is behind or just ahead of them, and Speed only timed skills', () => {
    const view = centuryView([], { ...auto, ladder: { ...ladder, placed: 'done', placement: 'tables-7' } }, settings);
    expect(skillsFor(view, 'chill', 'past', view.past[0].id)).toEqual([view.past[0].id]);
    expect(skillsFor(view, 'chill', 'past', 'not-a-skill')).toBeNull();
    expect(skillsFor(view, 'chill', 'new', LADDER[LADDER.length - 1].id)).toBeNull();
    expect(skillsFor(view, 'chill', 'past')!.length).toBeLessThanOrEqual(5);
    const untimed = { ...view, step: [{ id: 'rounding-10', label: 'r', timed: false, share: 0 }] };
    expect(skillsFor(untimed, 'speed', 'step')).toBeNull();
    expect(skillsFor(untimed, 'chill', 'step')).toEqual(['rounding-10']);
  });

  it('every built ladder skill makes a set the server can mark, from its own facts', () => {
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
  });

  it('scrambled answers come back for the same seed and slot only, and checkpoints are passed once', () => {
    expect(showAnswer('s1', 3, hideAnswer('s1', 3, 56))).toBe(56);
    expect(showAnswer('s1', 3, hideAnswer('s1', 3, 0.25))).toBe(0.25);
    expect(showAnswer('s1', 4, hideAnswer('s1', 3, 56))).not.toBe(56);
    expect(checkpointsPassed(20, 60)).toEqual([25, 50]);
    expect(checkpointsPassed(100, 120)).toEqual([]);
  });
});
