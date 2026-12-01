/**
 * What the game servers tell the database about answers given while a maths focus ran (docs/MATHS-FOCUS-PLAN.md, "Stage F.8
 * results"). The database matches each answer to the focuses that were running at its time; the server works out the two
 * things only the maths code knows: which ladder skills own the answer's key, and whether it was quick.
 */
import { quickMsForPack } from './config';
import type { FactAnswer } from './leitner';
import { formerIdsOf, LADDER } from './ladder';
import { quickMsForKey } from './slow';
import { isUntimed, UNTIMED_MS } from './untimed';

/** One answer, as add_maths_focus_results takes it. */
export interface FocusResultAnswer {
  skills: string[];
  /** Milliseconds since 1970. */
  at: number;
  correct: boolean;
  /** Right, and quick by the records' rules (untimed skills, 12 s for two-step types, else the pack's quick time). */
  quick: boolean;
}

let owners: Map<string, string[]> | null = null;

/** The ladder skills that own a mastery key (usually one). Empty if the key isn't on the ladder. */
export function skillsOfKey(key: string): string[] {
  if (!owners) {
    owners = new Map();
    for (const skill of LADDER) {
      // A focus saved before a skill was split names the old id ("tables-6-9"), so an answer counts for that too.
      for (const k of skill.keys) owners.set(k, [...(owners.get(k) ?? []), skill.id, ...formerIdsOf(skill.id)]);
    }
  }
  return owners.get(key) ?? [];
}

/** The answers worth sending: those on a ladder skill. */
export function focusResultAnswers(answers: readonly FactAnswer[], pack: string): FocusResultAnswer[] {
  const packMs = quickMsForPack(pack);
  // Quick by the same rules as the records: untimed skills any time, two-step types 12 seconds, the rest the pack's time.
  const quickMs = (key: string) => (isUntimed(key, pack) ? UNTIMED_MS : quickMsForKey(key, packMs));
  const out: FocusResultAnswer[] = [];
  for (const a of answers) {
    const skills = skillsOfKey(a.key);
    if (skills.length > 0) out.push({ skills, at: a.at, correct: a.correct, quick: a.correct && a.ms <= quickMs(a.key) });
  }
  return out;
}
