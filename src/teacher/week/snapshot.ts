/**
 * The weekly snapshot's rules (James, 25 Dec 2026): who moved up the maths ladder in the last 7 days, who is stuck, and what to
 * teach next. Fixed rules on numbers the hub already keeps; "stuck" is Today's own rule (needHelp), so the pages always agree.
 */
import { currentPlaceId, LADDER, type LadderSkill } from '../../../shared/maths/ladder';
import { commonWrong } from '../../../shared/maths/leitner';
import { needHelp, stageLabel, studentMap, type HelpNeeded, type MathsWeek, type StudentMap } from '../../../shared/maths/skillMap';
import { skillYear } from '../../../shared/maths/skillYear';
import type { LadderWeek, MapStudent } from '../../data/skillMap';

const WEEK_MS = 7 * 86_400_000;
/** How many lessons to suggest. */
export const MOST_LESSONS = 3;
/** Answers a question needs from a lesson's pupils before it can be called their hardest, and the most they get right. */
const HARD_MIN = 4;
const HARD_RIGHT = 0.8;

export interface MovedUp {
  id: string;
  from: LadderSkill;
  to: LadderSkill;
  /** Skills climbed. */
  skills: number;
}

export interface Lesson {
  /** What to teach: one skill, or a topic whose neighbouring skills these pupils are on. */
  title: string;
  year: number | null;
  /** The skills in it, in ladder order: one, or more for a topic. */
  skills: LadderSkill[];
  pupils: { id: string; needsHelp: boolean }[];
  /** The question these pupils get wrong most, and the wrong answer that keeps coming up. */
  hardest: { key: string; right: number; wrong: string | null } | null;
}

export interface Snapshot {
  /** Null when who moved up couldn't load. */
  moved: MovedUp[] | null;
  stuck: HelpNeeded[];
  lessons: Lesson[];
  /** Pupils who did no maths this week; null when the week couldn't load. */
  away: string[] | null;
  /** Answers this week, and how many were right; null when the week couldn't load. */
  answers: { all: number; right: number } | null;
}

const placeOf = (id: string | null) => (id ? LADDER.findIndex((s) => s.id === currentPlaceId(id)) : -1);

/** How far a pupil climbed this week, or null. A lift from the warm-up is not climbing, so only what came after it counts. */
export function climbed(student: Pick<MapStudent, 'id' | 'ladder'>, week: LadderWeek | undefined): MovedUp | null {
  if (!week) return null;
  const warmUp = week.warmUp ? placeOf(student.ladder.placement) : -1;
  const from = Math.max(placeOf(week.moves[0][0]), warmUp);
  const to = placeOf(week.moves[week.moves.length - 1][1]);
  if (from < 0 || to <= from) return null;
  const skills = LADDER.slice(from, to).filter((s) => s.built && s.inAuto !== false).length;
  return { id: student.id, from: LADDER[from], to: LADDER[to], skills: Math.max(1, skills) };
}

function hardestOf(students: readonly MapStudent[], skills: readonly LadderSkill[]): Lesson['hardest'] {
  const keys = new Set(skills.flatMap((s) => s.keys));
  const byKey = new Map<string, { attempts: number; correct: number; wrong: string[] }>();
  for (const s of students)
    for (const f of s.facts) {
      if (!keys.has(f.key) || f.attempts === 0) continue;
      const row = byKey.get(f.key) ?? { attempts: 0, correct: 0, wrong: [] };
      row.attempts += f.attempts;
      row.correct += f.correct;
      row.wrong.push(...(f.wrong ?? []));
      byKey.set(f.key, row);
    }
  const [top] = [...byKey]
    .map(([key, r]) => ({ key, right: r.correct / r.attempts, ...r }))
    .filter((r) => r.attempts >= HARD_MIN && r.right <= HARD_RIGHT)
    .sort((a, b) => a.right - b.right || b.attempts - a.attempts);
  return top ? { key: top.key, right: top.right, wrong: commonWrong(top.wrong) ?? null } : null;
}

/**
 * The lessons worth teaching next. Pupils on the same skill make one; pupils left on their own are put with others on the same
 * topic and school year. The lesson with the most pupils who need help comes first, then the one with the most pupils.
 */
export function lessonsFor(students: readonly (MapStudent & { map: StudentMap })[], stuck: ReadonlySet<string>): Lesson[] {
  const started = students.filter((s) => s.map.current && s.facts.some((f) => f.attempts > 0));
  const group = (list: typeof started, by: (skill: LadderSkill) => string) => {
    const groups = new Map<string, typeof started>();
    for (const s of list) {
      const key = by(s.map.current!);
      groups.set(key, [...(groups.get(key) ?? []), s]);
    }
    return [...groups.values()].filter((g) => g.length > 1);
  };
  const same = group(started, (k) => k.id);
  const placed = new Set(same.flat());
  const near = group(started.filter((s) => !placed.has(s)), (k) => `${k.stage}:${skillYear(k)}`);
  return [...same, ...near]
    .map((g): Lesson => {
      const ids = new Set(g.map((s) => s.map.current!.id));
      const skills = LADDER.filter((k) => ids.has(k.id));
      return {
        title: skills.length === 1 ? skills[0].label : stageLabel(skills[0].stage),
        year: skillYear(skills[0]) ?? null,
        skills,
        pupils: g.map((s) => ({ id: s.id, needsHelp: stuck.has(s.id) })).sort((a, b) => Number(b.needsHelp) - Number(a.needsHelp)),
        hardest: hardestOf(g, skills),
      };
    })
    .sort((a, b) => b.pupils.filter((p) => p.needsHelp).length - a.pupils.filter((p) => p.needsHelp).length || b.pupils.length - a.pupils.length)
    .slice(0, MOST_LESSONS);
}

/** The whole page from the class's records. `weeks` or `climbs` is null when it couldn't load: that part says so, never a made-up 0. */
export function snapshot(students: readonly MapStudent[], weeks: Map<string, MathsWeek> | null, climbs: Map<string, LadderWeek> | null, now: number): Snapshot {
  const mapped = students.map((s) => ({ ...s, week: weeks?.get(s.id), map: studentMap(s.facts, s.ladder, { enabledTables: s.enabledTables, division: s.division }) }));
  const stuck = needHelp(mapped, now);
  const rows = weeks ? [...weeks.values()].flatMap((w) => w.answers) : [];
  return {
    moved: climbs && students.flatMap((s) => climbed(s, climbs.get(s.id)) ?? []).sort((a, b) => b.skills - a.skills),
    stuck,
    lessons: lessonsFor(mapped, new Set(stuck.map((p) => p.id))),
    // Training's answers are in the records but not in the questions shown, so a record touched this week counts as maths too.
    away: weeks && students.filter((s) => !weeks.has(s.id) && !s.facts.some((f) => f.attempts > 0 && now - f.lastSeen < WEEK_MS)).map((s) => s.id),
    answers: weeks && { all: rows.reduce((n, r) => n + r[1], 0), right: rows.reduce((n, r) => n + r[2], 0) },
  };
}
