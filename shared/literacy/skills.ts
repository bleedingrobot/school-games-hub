/**
 * The literacy ladder: its skills in climbing order (Years 4 to 6; James said yes to all 58 on 26 Dec 2026). Its own list with
 * its own records, never mixed with the maths ladder. The questions are in bank/ (server only); `types` is how many question
 * types a skill has there, so a screen can work out progress without loading them (literacy.test.ts checks they agree).
 */
import { literacySkillOf } from './show';

export interface LiteracySkill {
  id: string;
  label: string;
  year: 4 | 5 | 6;
  /** The writing curriculum practice codes it covers, without "WS." and "TRA." */
  practice: string;
  types: number;
}

export const LITERACY_SKILLS: readonly LiteracySkill[] = [
  { id: 'long-i', label: 'Long i: igh, y and ie', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'prefix-un-dis-re', label: 'Word beginnings: un-, dis- and re-', year: 4, practice: 'Y4 SPL.P3', types: 8 },
  { id: 'contractions-y4', label: 'Short forms with have, would and will', year: 4, practice: 'Y4 SPL.P4', types: 8 },
  { id: 'homophones-y4', label: 'Words that sound the same', year: 4, practice: 'Y4 SPL.P6', types: 8 },
  { id: 'sentence-fragment', label: 'Sentence, fragment or run-on', year: 4, practice: 'Y4 SGP.P1', types: 8 },
  { id: 'linking-y4', label: 'Linking words: because, but, or', year: 4, practice: 'Y4 PER.P1', types: 8 },
];

/** One question type's record, as the database keeps it. Literacy is never timed. */
export interface LiteracyFact {
  key: string;
  attempts: number;
  correct: number;
  /** 0 new or just missed, 1 on the way, 2 secure, 3 and 4 surer (record_literacy_answers in the database moves it). */
  box: number;
  /** When it was last answered, ms since 1970. */
  lastSeen: number;
}

/** A skill ticks off when this share of its question types is secure, the same as on the maths ladder. */
export const TICK_SHARE = 0.7;
/** A type is secure from this box: three right in a row. */
export const SECURE = 2;

export interface SkillProgress {
  skill: LiteracySkill;
  secure: number;
  /** Types that must be secure for the tick. */
  need: number;
  started: boolean;
  done: boolean;
}

/** How each skill is going, in ladder order. */
export function literacyProgress(facts: Iterable<Pick<LiteracyFact, 'key' | 'box' | 'attempts'>>, skills: readonly LiteracySkill[] = LITERACY_SKILLS): SkillProgress[] {
  const secure = new Map<string, number>();
  const seen = new Set<string>();
  for (const f of facts) {
    const id = literacySkillOf(f.key);
    if (!id) continue;
    if (f.attempts > 0) seen.add(id);
    if (f.box >= SECURE) secure.set(id, (secure.get(id) ?? 0) + 1);
  }
  return skills.map((skill) => {
    const need = Math.ceil(skill.types * TICK_SHARE);
    const n = secure.get(skill.id) ?? 0;
    return { skill, secure: n, need, started: seen.has(skill.id), done: n >= need };
  });
}
