import { expect, it } from 'vitest';
import { LADDER } from '../../../shared/maths/ladder';
import { newStats } from '../../../shared/maths/leitner';
import { NO_LADDER } from '../../../shared/maths/place';
import type { MapStudent } from '../../data/skillMap';
import { snapshot } from './snapshot';

it('says who climbed, who is stuck, what to teach next and who did no maths', () => {
  const now = Date.parse('2027-03-05T03:00:00Z');
  const path = LADDER.filter((s) => s.built && s.inAuto !== false);
  const pupil = (id: string, onSkill: number, struggling: boolean, daysAgo = 1): MapStudent => ({
    id, name: id, realName: null, enabledTables: undefined, division: true,
    ladder: { ...NO_LADDER, on: true, furthest: path[onSkill].id, placed: id === 'warm' ? 'done' : null, placement: id === 'warm' ? path[3].id : null },
    facts: path[onSkill].keys.map((key) => ({ ...newStats(key), attempts: 10, correct: struggling ? 2 : 9, box: 1, lastSeen: now - daysAgo * 86_400_000, wrong: struggling ? ['99', '99'] : [] })),
  });
  const students = [pupil('fine', 3, false), pupil('lost', 3, true), pupil('warm', 3, false), pupil('gone', 6, false, 20)];
  const climbs = new Map([
    ['fine', { moves: [[path[1].id, path[2].id], [path[2].id, path[3].id]] as [string, string][], warmUp: false }],
    // Lifted to skill 3 by the warm-up, not by climbing.
    ['warm', { moves: [[path[0].id, path[3].id]] as [string, string][], warmUp: true }],
  ]);
  const weeks = new Map([['fine', { shown: 10, skipped: 0, helped: 0, answers: [[path[3].keys[0], 10, 9, 20_000]] as [string, number, number, number][] }]]);

  const s = snapshot(students, weeks, climbs, now);
  expect(s.moved).toMatchObject([{ id: 'fine', from: { id: path[1].id }, to: { id: path[3].id }, skills: 2 }]);
  expect(s.stuck.map((p) => p.id)).toContain('lost');
  expect(s.lessons).toHaveLength(1);
  expect(s.lessons[0]).toMatchObject({ title: path[3].label, pupils: [{ id: 'lost', needsHelp: true }, { id: 'fine' }, { id: 'warm' }], hardest: { wrong: '99' } });
  expect(s.away).toEqual(['gone']);
  expect(s.answers).toEqual({ all: 10, right: 9 });
  // What couldn't load is not a made-up nobody.
  expect(snapshot(students, null, null, now)).toMatchObject({ moved: null, away: null, answers: null });
});
