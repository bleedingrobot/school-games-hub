import { describe, expect, it } from 'vitest';
import { skillYear } from './skillYear';
import { LADDER, } from './ladder';
import { newStats, type FactStats } from './leitner';
import { NO_LADDER, placeProgress, type LadderInfo } from './place';
import { STEP_SECURE_SHARE } from './selector';
import { cellFor, classCounts, classMiddle, needHelp, pupilLooks, skillsInUse, studentMap, type MathsWeek } from './skillMap';

// The built skills on the ladder (the part-whole skills sit beside it: see `inAuto`).
const built = LADDER.filter((s) => s.built && s.inAuto !== false);
const allBuilt = LADDER.filter((s) => s.built);
const rec = (key: string, box: number, attempts = 3): FactStats => ({
  ...newStats(key),
  attempts,
  correct: attempts,
  box,
});
const withBox = (keys: string[], box: number) => keys.map((k) => rec(k, box));
const info = (over: Partial<LadderInfo> = {}): LadderInfo => ({
  ...NO_LADDER,
  on: true,
  ...over,
});

describe('the skill map', () => {
  // Teachers and parents see a year on every skill (skillYear.ts); a new skill brings its own `year`.
  expect(LADDER.filter((k) => skillYear(k) === null).map((k) => k.id)).toEqual([]);
  const everything = (box: number) =>
    withBox(
      allBuilt.flatMap((s) => s.keys),
      box,
    );

  it('agrees with ladderProgress on every skill, and shows a class only the skills it is using and who needs a look', () => {
    const cases: FactStats[][] = [
      [],
      everything(3),
      everything(4),
      everything(1),
      ...built.map((s) => withBox(s.keys, 3)),
      ...built.map((s) => withBox(s.keys.slice(0, Math.ceil(s.keys.length / 2)), 3)),
    ];
    for (const stats of cases) {
      const progress = placeProgress(stats, info());
      const map = studentMap(stats, info());
      for (const p of progress.skills) {
        const cell = cellFor(map, p.skill.id)!;
        expect(cell.share).toBe(p.share);
        expect(cell.level === 'secure' || cell.level === 'fluent').toBe(p.share >= STEP_SECURE_SHARE || !!p.checked);
      }
      expect(map.progress.current?.id).toBe(progress.current?.id);
      expect(map.progress.secureCount).toBe(progress.secureCount);
    }

    // Skills in use: what anyone has been asked or is on now, plus the next skill after the furthest pupil.
    const [a, b, c] = built;
    const ahead = studentMap([...withBox(a.keys, 3), ...withBox(b.keys.slice(0, 1), 1)], info());
    const fresh = studentMap([], info());
    expect([...skillsInUse([fresh])]).toEqual([a.id, b.id]);
    const used = skillsInUse([ahead, fresh]);
    expect(used.has(a.id) && used.has(b.id) && used.has(c.id)).toBe(true);
    expect(used.size).toBe(3);

    // Who needs a look: nearly (half secure), finding it hard (6+ answers a fact, under 40%), behind (3+ skills back), quiet (7 days).
    const now = Date.UTC(2026, 10, 12);
    const at = (keys: string[], box: number, attempts: number, daysAgo = 1) => keys.map((k) => ({ ...rec(k, box, attempts), lastSeen: now - daysAgo * 86_400_000 }));
    const half = Math.ceil(a.keys.length / 2);
    const nearly = at(a.keys.slice(0, half), 2, 3);
    const hard = at(a.keys, 1, 6);
    const far = at(built.slice(0, 4).flatMap((s) => s.keys), 3, 3, 10);
    const maps = [nearly, hard, far, far, far].map((f) => studentMap(f, info()));
    const middle = classMiddle(maps);
    expect([...pupilLooks(maps[0], nearly, middle, now)]).toEqual(['nearly', 'behind']);
    expect([...pupilLooks(maps[1], hard, middle, now)]).toEqual(['hard', 'behind']);
    expect([...pupilLooks(maps[2], far, middle, now)]).toEqual(['quiet']);
    expect(pupilLooks(maps[1], at(a.keys, 1, 5), middle, now).has('hard')).toBe(false);
    // Stuck: on a Learning skill 14+ days, known only when every fact asked has a first-answer time.
    const old = (days: number) => hard.map((f) => ({ ...f, firstSeen: now - days * 86_400_000 }));
    expect(pupilLooks(maps[1], old(20), middle, now).has('stuck')).toBe(true);
    expect(pupilLooks(maps[1], old(10), middle, now).has('stuck')).toBe(false);
    expect(pupilLooks(maps[1], [...old(20).slice(1), hard[0]], middle, now).has('stuck')).toBe(false);
    // Today's "Who needs maths help" says why; nobody who is doing fine or has gone quiet.
    const pupil = (id: string, facts: FactStats[], week?: Partial<MathsWeek>) => ({
      id, name: id, facts, map: studentMap(facts, info()), week: week && { shown: 0, skipped: 0, helped: 0, answers: [], ...week },
    });
    const missed = (facts: FactStats[]) => facts.map((f) => ({ ...f, correct: 3 }));
    const slowWeek = a.keys.slice(0, 2).map((k) => [k, 6, 6, 6 * 9000] as const);
    const help = needHelp(
      [
        pupil('fine', nearly, { shown: 20, skipped: 2, helped: 3 }),
        pupil('wrong', missed(hard)),
        pupil('both', missed(old(20))),
        pupil('quiet', far),
        pupil('slow', nearly, { answers: slowWeek }),
        pupil('helped', far, { shown: 10, helped: 8 }),
        pupil('skips', nearly, { shown: 12, skipped: 9, answers: [['mul:7x8', 20, 20, 20_000]] }),
      ],
      now,
    );
    expect(help.map((p) => [p.id, p.reasons.join(), p.days])).toEqual([
      ['both', 'wrong,stuck', 20], ['wrong', 'wrong', null], ['slow', 'slow', null], ['helped', 'help', null], ['skips', 'skips', null],
    ]);
    expect(help.map((p) => p.mostly?.label ?? null)).toEqual([null, null, null, null, 'Times tables']);
  });
});

describe('skipped skills', () => {
  it('shows a passed-over, never-asked skill as skipped and does not count it secure', () => {
    const later = built[Math.min(5, built.length - 1)];
    const map = studentMap([], info({ placed: 'done', placement: later.id }));
    const skipped = map.stages.flatMap((s) => s.cells).filter((c) => c.passedOver && c.asked === 0);
    expect(skipped.length).toBeGreaterThan(0);
    for (const c of skipped) expect(c.level).toBe('skipped');
    const stage = map.stages.find((s) => s.cells.some((c) => c.level === 'skipped'))!;
    expect(stage.secure).toBe(0);
    expect(stage.level).not.toBe('secure');
    expect(classCounts([map], skipped[0].skill.id).skipped).toBe(1);
  });
});
