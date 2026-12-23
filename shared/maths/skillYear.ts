import type { LadderSkill } from './ladder';

/**
 * The school year each older ladder skill belongs to, for teachers and parents to read (hub review 2, 24 Dec 2026). A skill with a
 * `year` of its own keeps that; these are the ones from before year tags. Words only: nothing about a pupil's ladder reads this
 * (`LadderSkill.year` also decides who gets a skill, so the older ones must not be given one).
 *
 * From the New Zealand curriculum's order: ×2, ×5 and ×10 in Year 2, ×3, ×4 and ×8 in Year 3, ×6, ×7 and ×9 in Year 4.
 */
const OLDER: Record<number, string> = {
  1: 'parts-5 parts-10 facts-5 facts-10 dbl-half-10 ten-and skip-10 skip-5 skip-2 odd-even balance-10 count-out-10 count-out-20 count-on',
  2: 'facts-20 dbl-half-20 skip-3 skip-10-past-100 skip-from ten-more-less-teens number-line-100 ten-more-less balance-20 true-false bundles-50 place-value-100 regroup-100 ten-more-less-100 equal-rows tables-2 tables-5 tables-10',
  3: 'skip-4 number-line-1000 place-value-1000 arrays-turn sharing-rows cut-arrays bonds-100 tables-3 tables-4 tables-8 round-10-100 bonds-1000 unit-fraction-of',
  4: 'fraction-bonds tables-6 tables-7 tables-9 times-tens tenths add-tenths round-1000',
  5: 'tables-11 tables-12 factor-pairs decimal-equivalents decimal-bonds percent-basic fraction-of equivalent-fractions',
  6: 'round-big times-decimals squares-cubes fdp-equivalents percent-of whole-from-fraction bedmas',
};
const YEAR_OF = new Map(Object.entries(OLDER).flatMap(([year, ids]) => ids.split(' ').map((id) => [id, Number(year)] as const)));

export const SKILL_YEARS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

/** The year a skill belongs to, 1 to 8 (null only for a skill missing from both, which the skill map's test catches). */
export const skillYear = (skill: Pick<LadderSkill, 'id' | 'year'>): number | null => skill.year ?? YEAR_OF.get(skill.id) ?? null;
