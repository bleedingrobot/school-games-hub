/**
 * A class's literacy in the last 7 days, from the numbers the hub already keeps: the same questions the maths snapshot answers
 * (src/teacher/week/snapshot.ts). "Stuck" is the focus results' own rule (src/maths/focusHelp.ts).
 */
import { focusSkillNames, parseLiteracyFocus } from '../../../shared/literacy/focus';
import { focusIdOf, literacySkillOf } from '../../../shared/literacy/show';
import { ladderOf, literacyProgress, LITERACY_LADDERS, LITERACY_SKILLS, type LadderId, type LiteracySkill, type SkillProgress } from '../../../shared/literacy/skills';
import type { LiteracyStudent } from '../../data/literacy';
import { HELP_MIN_ANSWERS, needsHelp } from '../../maths/focusHelp';
import { MOST_LESSONS } from '../week/snapshot';

export interface LadderPlace {
  ladder: LadderId;
  /** The skill they are on; null when the whole ladder is ticked. */
  now: SkillProgress | null;
  done: number;
  of: number;
  started: boolean;
}

/** Where a student is on each ladder, in the ladders' order. */
export function placesOf(facts: LiteracyStudent['facts']): LadderPlace[] {
  const progress = literacyProgress(facts);
  return LITERACY_LADDERS.map(({ id }) => {
    const rungs = progress.filter((p) => ladderOf(p.skill) === id);
    return { ladder: id, now: rungs.find((p) => !p.done) ?? null, done: rungs.filter((p) => p.done).length, of: rungs.length, started: rungs.some((p) => p.started) };
  });
}

/** This week's answers on each skill. */
function weekBySkill(week: LiteracyStudent['week']): Map<string, { answers: number; correct: number }> {
  const out = new Map<string, { answers: number; correct: number }>();
  for (const [key, n, right] of week) {
    const id = literacySkillOf(key);
    if (!id) continue;
    const row = out.get(id) ?? { answers: 0, correct: 0 };
    out.set(id, { answers: row.answers + n, correct: row.correct + right });
  }
  return out;
}

/** The skills that got their tick this week: ticked now, and not without the question types that became secure in it. */
export function tickedThisWeek({ facts, secured }: Pick<LiteracyStudent, 'facts' | 'secured'>): LiteracySkill[] {
  const fresh = new Set(secured);
  const before = literacyProgress(facts.filter((f) => !fresh.has(f.key)));
  return literacyProgress(facts).flatMap((p, i) => (p.done && !before[i].done ? [p.skill] : []));
}

export interface StuckOn {
  id: string;
  skill: LiteracySkill;
  answers: number;
  correct: number;
}

export interface LiteracyLesson {
  skill: LiteracySkill;
  pupils: { id: string; needsHelp: boolean }[];
}

export interface LiteracyWeek {
  ticked: { id: string; skills: LiteracySkill[] }[];
  stuck: StuckOn[];
  lessons: LiteracyLesson[];
  /** Students who did no literacy this week. */
  away: string[];
  answers: { all: number; right: number };
}

export function literacyWeek(students: readonly LiteracyStudent[]): LiteracyWeek {
  const stuck: StuckOn[] = [];
  const onSkill = new Map<string, string[]>();
  for (const s of students) {
    const week = weekBySkill(s.week);
    for (const { now } of placesOf(s.facts)) {
      if (!now?.started) continue;
      onSkill.set(now.skill.id, [...(onSkill.get(now.skill.id) ?? []), s.id]);
      const row = week.get(now.skill.id);
      if (row && needsHelp(row)) stuck.push({ id: s.id, skill: now.skill, ...row });
    }
  }
  const helpOn = new Set(stuck.map((p) => `${p.skill.id}:${p.id}`));
  const lessons = LITERACY_SKILLS.flatMap((skill): LiteracyLesson[] => {
    const ids = onSkill.get(skill.id) ?? [];
    if (ids.length < 2) return [];
    const pupils = ids.map((id) => ({ id, needsHelp: helpOn.has(`${skill.id}:${id}`) }));
    return [{ skill, pupils: pupils.sort((a, b) => Number(b.needsHelp) - Number(a.needsHelp)) }];
  });
  const needing = (l: LiteracyLesson) => l.pupils.filter((p) => p.needsHelp).length;
  const all = students.flatMap((s) => s.week);
  return {
    ticked: students.flatMap((s) => {
      const skills = tickedThisWeek(s);
      return skills.length ? [{ id: s.id, skills }] : [];
    }).sort((a, b) => b.skills.length - a.skills.length),
    stuck: stuck.sort((a, b) => a.correct / a.answers - b.correct / b.answers),
    lessons: lessons.sort((a, b) => needing(b) - needing(a) || b.pupils.length - a.pupils.length).slice(0, MOST_LESSONS),
    away: students.filter((s) => s.week.length === 0).map((s) => s.id),
    answers: { all: all.reduce((n, r) => n + r[1], 0), right: all.reduce((n, r) => n + r[2], 0) },
  };
}

/** Below this share right, a skill is worth naming as hard. */
const HARD_BELOW = 0.8;

/** The skills this class got wrong most this week, lowest share right first. Skills with only a few answers say too little. */
export function hardestSkills(students: readonly Pick<LiteracyStudent, 'week'>[], most = 3): { skill: LiteracySkill; answers: number; correct: number }[] {
  const all = weekBySkill(students.flatMap((s) => s.week));
  return LITERACY_SKILLS.flatMap((skill) => {
    const row = all.get(skill.id);
    return row && row.answers >= HELP_MIN_ANSWERS && row.correct / row.answers < HARD_BELOW ? [{ skill, ...row }] : [];
  })
    .sort((a, b) => a.correct / a.answers - b.correct / b.answers)
    .slice(0, most);
}

/** Their literacy focus now, in the words the Students tab uses for maths. */
export function literacyFocusText(student: Pick<LiteracyStudent, 'focus'> | undefined): string {
  const focus = parseLiteracyFocus(student?.focus);
  if (!focus) return 'Auto (ladder)';
  const { source } = focus;
  return `${source === 'student' ? 'Own' : source === 'teacher-class' ? 'Class' : source === 'teacher-group' ? 'Group' : 'Just them'}: ${focusSkillNames(focus.skills.map(focusIdOf))}`;
}

/** How far up the literacy ladders they are: "12 skills ticked". */
export const literacyTicked = (student: Pick<LiteracyStudent, 'facts'> | undefined): number => literacyProgress(student?.facts ?? []).filter((p) => p.done).length;
