/**
 * Help me on the teacher's Progress tab (docs/plans/help-me/PLAN.md H9): pupils who opened Help me on a maths question in the
 * last few days. Those answers never count towards the ladder; this only shows who is leaning on help, and where.
 */
import { LADDER } from '../../shared/maths/ladder';
import { supabase } from '../lib/supabase';

export interface HelpPupil {
  id: string;
  name: string;
  realName: string;
  /** Answers given after opening Help me. */
  helped: number;
  /** How many of those were right. */
  right: number;
  /** School days with help used. */
  days: number;
  /** The question records they asked help on most (up to 3). */
  topKeys: string[];
  lastAt: string | null;
}

export async function fetchHelpUses(classId: string, days = 7): Promise<HelpPupil[]> {
  const { data, error } = await supabase.rpc('teacher_help_uses', { target_class: classId, days });
  if (error || !Array.isArray(data)) throw new Error(error?.message ?? 'We couldn’t load Help me.');
  return data as HelpPupil[];
}

/** Help me and Show me counts for one stretch of time (today in NZ, or the last 7 days). */
export interface HelpCounts {
  /** Questions they opened Help me on. */
  opened: number;
  /** Questions they tapped "Still stuck? Show me" on. */
  shown: number;
  /** Answers given after help, and how many were right. */
  helped: number;
  right: number;
  /** Answers given straight after a helped one (on their own), and how many were right. */
  next: number;
  nextRight: number;
}

export interface HelpReportPupil {
  id: string;
  name: string;
  realName: string;
  today: HelpCounts;
  week: HelpCounts;
  /** Questions answered in the last 7 days, any game. */
  questions: number;
  topKeys: string[];
}

export interface HelpReportKey {
  key: string;
  helped: number;
  shown: number;
  right: number;
  /** The pupils (ids) who needed help on it. */
  pupils: string[];
}

export interface HelpReport {
  pupils: HelpReportPupil[];
  keys: HelpReportKey[];
}

/** Today and the last 7 days for each pupil who used Help me, and the class's question records that needed it. */
export async function fetchHelpReport(classId: string): Promise<HelpReport> {
  const { data, error } = await supabase.rpc('teacher_help_report', { target_class: classId });
  if (error || !data || typeof data !== 'object') throw new Error(error?.message ?? 'We couldn’t load Help me.');
  const report = data as Partial<HelpReport>;
  return { pupils: report.pupils ?? [], keys: report.keys ?? [] };
}

/** A pupil who taps Show me on most of their questions this week (at least 5 times), so the teacher can check in. */
export function leansOnShowMe(p: Pick<HelpReportPupil, 'week' | 'questions'>): boolean {
  return p.week.shown >= 5 && p.week.shown * 2 > Math.max(p.questions, p.week.helped);
}

export interface HelpSkill {
  skill: string;
  helped: number;
  shown: number;
  right: number;
  pupils: number;
}

/** The class's helped question records grouped by ladder skill, most pupils then most help first. */
export function helpBySkill(keys: HelpReportKey[]): HelpSkill[] {
  const by = new Map<string, HelpSkill & { who: Set<string> }>();
  for (const k of keys) {
    const skill = skillName(k.key);
    const s = by.get(skill) ?? { skill, helped: 0, shown: 0, right: 0, pupils: 0, who: new Set<string>() };
    s.helped += k.helped;
    s.shown += k.shown;
    s.right += k.right;
    for (const id of k.pupils) s.who.add(id);
    by.set(skill, s);
  }
  return [...by.values()]
    .map(({ who, ...s }) => ({ ...s, pupils: who.size }))
    .sort((a, b) => b.pupils - a.pupils || b.helped - a.helped || a.skill.localeCompare(b.skill));
}

let skillOf: Map<string, string> | null = null;

/** The ladder skill a question record belongs to ("Times tables: 7s"), or the record itself if it isn't on the ladder. */
export function skillName(key: string): string {
  if (!skillOf) {
    skillOf = new Map();
    for (const skill of LADDER) for (const k of skill.keys) if (!skillOf.has(k)) skillOf.set(k, skill.label);
  }
  return skillOf.get(key) ?? key;
}
