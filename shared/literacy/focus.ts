/**
 * A focus on literacy skills, a teacher's or a student's own (docs/plans/literacy-in-hub/PLAN.md). It is set, kept and counted by the same screens and
 * tables as a maths focus: its skills are the ladder's own ids with "lit-" in front, and a focus is all maths or all literacy.
 */
import { skillList, type FocusSource } from '../maths/focus';
import { focusIdOf } from './show';
import { LITERACY_SKILLS, type LiteracySkill } from './skills';

/** The literacy skill a focus id names, or null for a maths one (or one that has gone). */
export const literacySkillOfFocus = (id: string): LiteracySkill | null =>
  LITERACY_SKILLS.find((s) => focusIdOf(s.id) === id) ?? null;
export const isLiteracyFocus = (skills: readonly string[]): boolean => !!skills[0]?.startsWith(focusIdOf(''));

/** A focus's skills in words, whichever subject it is: "Soft c and soft g; Speech marks" or "×6 and ×9". */
export function focusSkillNames(ids: readonly string[]): string {
  if (!isLiteracyFocus(ids)) return skillList(ids);
  // Many literacy skills have a comma or "and" in their own name.
  return ids.flatMap((id) => literacySkillOfFocus(id)?.label ?? []).join('; ') || 'your skills';
}

/** The literacy focus as the database sends it: which skills, and whether to ask nothing else. */
export interface LiteracyFocus {
  /** A teacher's (for the class, a group or them), or the student's own pick. */
  source: Exclude<FocusSource, 'auto'>;
  skills: string[];
  onlyThese: boolean;
  /** ISO time. */
  endsAt: string | null;
}

const SOURCES = ['teacher-student', 'teacher-group', 'teacher-class', 'student'] as const;

/** Reads it safely: anything odd counts as no focus. */
export function parseLiteracyFocus(raw: unknown): LiteracyFocus | null {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const skills = (Array.isArray(r.skills) ? r.skills : []).flatMap((id) => (typeof id === 'string' && literacySkillOfFocus(id)?.id) || []);
  if (!skills.length) return null;
  return { source: SOURCES.find((s) => s === r.source) ?? 'teacher-class', skills, onlyThese: r.onlyThese === true, endsAt: typeof r.endsAt === 'string' && !Number.isNaN(Date.parse(r.endsAt)) ? r.endsAt : null };
}
