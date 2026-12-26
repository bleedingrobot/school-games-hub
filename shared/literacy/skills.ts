/**
 * The literacy ladder: its skills in climbing order (Years 4 to 6; James said yes to all 58 on 26 Dec 2026). Its own list with
 * its own records, never mixed with the maths ladder. The questions are in bank/ (server only); `types` is how many question
 * types a skill has there, so a screen can work out progress without loading them (literacy.test.ts checks they agree).
 */
import { READING_SKILLS } from './reading';
import { literacySkillOf } from './show';

/** The ladders a player climbs side by side, each with its own current skill. */
export type LadderId = 'writing' | 'sounds' | 'words' | 'vocab' | 'sentences' | 'texts';
export const LITERACY_LADDERS: readonly { id: LadderId; name: string }[] = [
  { id: 'writing', name: 'Spelling and writing' },
  { id: 'sounds', name: 'Sounds and letters' },
  { id: 'words', name: 'Reading words' },
  { id: 'vocab', name: 'Word parts and vocabulary' },
  { id: 'sentences', name: 'Punctuation and sentences' },
  { id: 'texts', name: 'Short texts' },
];

export interface LiteracySkill {
  id: string;
  label: string;
  /** 0 is the first six months of school. */
  year: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** The writing practice codes it covers, without "WS." and "TRA.", or a reading practice's whole id ("RS.Y2.WRD.DEC.P2"). */
  practice: string;
  types: number;
  /** Left out: the writing ladder. */
  ladder?: LadderId;
}

const WRITING_SKILLS: readonly LiteracySkill[] = [
  { id: 'long-a', label: 'Long a: ea and ey', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-e', label: 'Long e at the end: y and ey', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-i', label: 'Long i: igh, y and ie', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-o-oo', label: 'Long o and oo: oe, ew and ue', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'soft-c-g', label: 'Soft c and soft g', year: 4, practice: 'Y4 SPL.P2', types: 8 },
  { id: 'prefix-un-dis-re', label: 'Word beginnings: un-, dis- and re-', year: 4, practice: 'Y4 SPL.P3', types: 8 },
  { id: 'suffix-est-ful-less', label: 'Word endings: -est, -ful and -less', year: 4, practice: 'Y4 SPL.P3', types: 8 },
  { id: 'contractions-y4', label: 'Short forms with have, would and will', year: 4, practice: 'Y4 SPL.P4', types: 8 },
  { id: 'owner-one', label: 'Apostrophe for one owner', year: 4, practice: 'Y4 SPL.P5', types: 8 },
  { id: 'homophones-y4', label: 'Words that sound the same', year: 4, practice: 'Y4 SPL.P6', types: 8 },
  { id: 'doubling', label: 'Doubling the last letter', year: 4, practice: 'Y4 SPL.P7', types: 8 },
  { id: 'ends-le', label: 'Words ending in -le', year: 4, practice: 'Y4 SPL.P8', types: 8 },
  { id: 'sentence-fragment', label: 'Sentence, fragment or run-on', year: 4, practice: 'Y4 SGP.P1', types: 8 },
  { id: 'when-where-how', label: 'Words that tell when, where and how', year: 4, practice: 'Y4 SGP.P4', types: 8 },
  { id: 'start-end', label: 'Starting and ending sentences', year: 4, practice: 'Y4 SGP.P5', types: 8 },
  { id: 'commas-y4', label: 'Commas in lists and after an opener', year: 4, practice: 'Y4 SGP.P6', types: 8 },
  { id: 'speech-marks', label: 'Speech marks', year: 4, practice: 'Y4 SGP.P7', types: 8 },
  { id: 'purpose-y4', label: 'Who it is for, and why', year: 4, practice: 'Y4 APL.P1', types: 8 },
  { id: 'strong-words', label: 'Choosing the right word', year: 4, practice: 'Y4 APL.P3', types: 8 },
  { id: 'simile-metaphor', label: 'Similes and metaphors', year: 4, practice: 'Y4 APL.P4', types: 8 },
  { id: 'linking-y4', label: 'Linking words: because, but, or', year: 4, practice: 'Y4 PER.P1', types: 8 },
  { id: 'paragraph-parts', label: 'Parts of a paragraph', year: 4, practice: 'Y4 DRF.P2', types: 8 },
  { id: 'mistake-y4', label: 'Find the mistake', year: 4, practice: 'Y4 REV.P3', types: 8 },
  { id: 'eigh-ie', label: 'Spelling with eigh and ie', year: 5, practice: 'Y5 SPL.P1', types: 8 },
  { id: 'ough-ue-aw-au', label: 'Spelling with ough, ue, aw and au', year: 5, practice: 'Y5 SPL.P1', types: 8 },
  { id: 'prefix-y5', label: 'Word beginnings: semi-, sub-, mis-, multi- and pre-', year: 5, practice: 'Y5 SPL.P2', types: 8 },
  { id: 'tion-sion-cian', label: 'Word endings: -tion, -sion and -cian', year: 5, practice: 'Y5 SPL.P2', types: 8 },
  { id: 'contractions-y5', label: 'All short forms', year: 5, practice: 'Y5 SPL.P3', types: 8 },
  { id: 'owner-many', label: 'Apostrophe for many owners', year: 5, practice: 'Y5 SPL.P4', types: 8 },
  { id: 'homophones-y5', label: 'Trickier words that sound the same', year: 5, practice: 'Y5 SPL.P5', types: 8 },
  { id: 'y-to-i', label: 'Keep the y or change it to i', year: 5, practice: 'Y5 SPL.P6', types: 8 },
  { id: 'stand-alone', label: 'Clauses that can stand alone', year: 5, practice: 'Y5 SGP.P1', types: 8 },
  { id: 'extra-detail', label: 'Extra detail about a noun', year: 5, practice: 'Y5 SGP.P4', types: 8 },
  { id: 'sentence-ends-y5', label: 'Sentence punctuation in a paragraph', year: 5, practice: 'Y5 SGP.P5', types: 8 },
  { id: 'commas-y5', label: 'Commas around extra detail', year: 5, practice: 'Y5 SGP.P6', types: 8 },
  { id: 'speech-y5', label: 'Punctuating speech', year: 5, practice: 'Y5 SGP.P7', types: 8 },
  { id: 'show-feelings', label: 'Words that show actions and feelings', year: 5, practice: 'Y5 APL.P4', types: 8 },
  { id: 'personification', label: 'Simile, metaphor or personification', year: 5, practice: 'Y5 APL.P5', types: 8 },
  { id: 'text-type', label: 'The best kind of writing for the job', year: 5, practice: 'Y5 APL.P1', types: 8 },
  { id: 'sort-notes', label: 'Sorting notes for a plan', year: 5, practice: 'Y5 PLN.P2', types: 8 },
  { id: 'mistake-y5', label: 'Find the mistake', year: 5, practice: 'Y5 REV.P3, Y5 REV.P4', types: 8 },
  { id: 'augh-aigh', label: 'Spelling with ough, eigh, aigh and augh', year: 6, practice: 'Y6 SPL.P1', types: 8 },
  { id: 'silent-letters', label: 'Silent letters: kn, mb, sc and wr', year: 6, practice: 'Y6 SPL.P1', types: 8 },
  { id: 'air-are-ear', label: 'The air sound: air, are and ear', year: 6, practice: 'Y6 SPL.P2', types: 8 },
  { id: 'number-prefixes', label: 'Word beginnings that are numbers', year: 6, practice: 'Y6 SPL.P3', types: 8 },
  { id: 'noun-suffixes', label: 'Word endings: -ment, -ism and -logy', year: 6, practice: 'Y6 SPL.P3', types: 8 },
  { id: 'apostrophes-all', label: 'Apostrophes for owners, all kinds', year: 6, practice: 'Y6 SPL.P4', types: 8 },
  { id: 'f-to-ves', label: 'Changing f to ves', year: 6, practice: 'Y6 SPL.P5', types: 8 },
  { id: 'clause-phrase', label: 'Clause or phrase', year: 6, practice: 'Y6 SGP.P1', types: 8 },
  { id: 'describing-phrases', label: 'Describing phrases', year: 6, practice: 'Y6 SGP.P4', types: 8 },
  { id: 'sentence-ends-y6', label: 'Sentence punctuation in longer writing', year: 6, practice: 'Y6 SGP.P5', types: 8 },
  { id: 'commas-y6', label: 'Commas with no help', year: 6, practice: 'Y6 SGP.P6', types: 8 },
  { id: 'speech-y6', label: 'Speech with no help', year: 6, practice: 'Y6 SGP.P7', types: 8 },
  { id: 'linking-y6', label: 'Linking words for difference and addition', year: 6, practice: 'Y6 APL.P3', types: 8 },
  { id: 'idioms', label: 'Idioms, alliteration and word pictures', year: 6, practice: 'Y6 APL.P4', types: 8 },
  { id: 'formal-casual', label: 'Formal or casual', year: 6, practice: 'Y6 APL.P1', types: 8 },
  { id: 'best-planner', label: 'The best planner for the job', year: 6, practice: 'Y6 PLN.P1', types: 8 },
  { id: 'mistake-y6', label: 'Find the mistake', year: 6, practice: 'Y6 REV.P3', types: 8 },
];

/** Every literacy skill: the writing ladder, then the reading ones. */
export const LITERACY_SKILLS: readonly LiteracySkill[] = [...WRITING_SKILLS, ...READING_SKILLS];

export const ladderOf = (skill: LiteracySkill): LadderId => skill.ladder ?? 'writing';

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
