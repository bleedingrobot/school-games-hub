/**
 * PAT Maths tags (docs/plans/ladder-pat/PLAN.md, James 5 Dec 2026 NZ): the ladder skills that line up with each PAT Maths test the
 * school sits (Term 4 2026 sheet: Test 1A Foundation for Year 3, Test 1 for Year 4, Test 2 for Year 5, Test 3 for Year 6). Never
 * copy PAT questions into the site: these skills ask similar questions with their own numbers.
 *
 * `skills`: every ladder skill tagged PAT for that test (covered well or partly, plus the gap skills built for it), shown under
 * "PAT" in the skill picker. `focus`: the 12 a teacher's one-tap PAT focus sets (a focus holds at most 12 skills), chosen where
 * our pupils scored lowest or furthest under the national figure.
 */
export type PatYear = 3 | 4 | 5 | 6;

export interface PatTest {
  year: PatYear;
  /** What the teacher sees on the button. */
  label: string;
  skills: readonly string[];
  focus: readonly string[];
}

export const PAT_TESTS: readonly PatTest[] = [
  {
    year: 3,
    label: 'PAT Year 3 (Test 1A)',
    skills: [
      'facts-10', 'shapes-2d-3d', 'oclock', 'story-20', 'repeat-pattern', 'clock-quarters', 'name-fractions', 'shape-names-y2', 'tables-4',
      'tables-8', 'groups-sentence', 'place-1000', 'compare-1000', 'count-10-100', 'order-numbers', 'add-2digit', 'story-100',
      'missing-y3', 'pattern-y3', 'area-squares', 'coins-make', 'fraction-names', 'fraction-group', 'polygon-sides', 'units-y3',
      'calendar', 'turns-lr', 'symmetry', 'likely-y4', 'scales', 'graphs',
    ],
    focus: ['story-100', 'graphs', 'clock-quarters', 'turns-lr', 'fraction-group', 'add-2digit', 'coins-make', 'missing-y3', 'units-y3', 'shape-names-y2', 'count-10-100', 'groups-sentence'],
  },
  {
    year: 4,
    label: 'PAT Year 4 (Test 1)',
    skills: [
      'teens-add', 'equal-groups-20', 'half-quarter-of', 'repeat-pattern', 'fraction-compare-small', 'shape-names-y2', 'tables-5',
      'groups-sentence', 'place-1000', 'count-10-100', 'order-numbers', 'tens-in', 'ordinals-big', 'add-2digit', 'story-100',
      'missing-y3', 'tables-3', 'pattern-steps', 'area-squares', 'cube-stack', 'tables-8', 'coins-make', 'open-sentences',
      'balance-sides', 'fraction-names', 'fraction-compare-same', 'tables-6', 'units-y3', 'calendar', 'turns-lr', 'symmetry',
      'likely-y4', 'scales', 'graphs', 'metric-mm-km', 'clock-minute', 'time-past-to',
    ],
    focus: ['calendar', 'time-past-to', 'fraction-compare-small', 'likely-y4', 'tables-8', 'add-2digit', 'story-100', 'units-y3', 'tens-in', 'area-squares', 'graphs', 'coins-make'],
  },
  {
    year: 5,
    label: 'PAT Year 5 (Test 2)',
    skills: [
      'groups-sentence', 'tens-in', 'add-2digit', 'story-100', 'missing-y3', 'pattern-steps', 'pattern-times', 'area-squares',
      'coins-make', 'place-10000', 'count-4digit', 'open-sentences', 'balance-sides', 'unit-fraction-of', 'fraction-group',
      'fraction-add-same', 'tables-7', 'multiples', 'calendar', 'turns-lr', 'symmetry', 'likely-y4', 'scales', 'graphs',
      'times-2by1', 'hundred-frame', 'derived-facts', 'compass-4', 'money-y5',
    ],
    focus: ['hundred-frame', 'graphs', 'scales', 'balance-sides', 'add-2digit', 'fraction-add-same', 'derived-facts', 'fraction-group', 'tables-7', 'unit-fraction-of', 'multiples', 'turns-lr'],
  },
  {
    year: 6,
    label: 'PAT Year 6 (Test 3)',
    skills: [
      'times-0-1', 'tens-in', 'tidy-tricks', 'pattern-steps', 'area-squares', 'balance-sides', 'fraction-names', 'fraction-add-same',
      'turns-lr', 'scales', 'graphs', 'times-2by1', 'place-million', 'hundred-frame', 'derived-facts', 'elapsed', 'money-y5',
      'fraction-of', 'equivalent-fractions', 'chance-words', 'spinner', 'pattern-next', 'ratio',
    ],
    focus: ['tidy-tricks', 'pattern-next', 'fraction-of', 'fraction-add-same', 'scales', 'balance-sides', 'turns-lr', 'hundred-frame', 'graphs', 'times-2by1', 'money-y5', 'derived-facts'],
  },
];

/** Every PAT-tagged skill, any test. */
export const PAT_SKILL_IDS: ReadonlySet<string> = new Set(PAT_TESTS.flatMap((t) => t.skills));

/** The PAT tests a skill is tagged for ("PAT Y4"), for a small label beside it. */
export const patYearsOf = (skill: string): PatYear[] => PAT_TESTS.filter((t) => t.skills.includes(skill)).map((t) => t.year);
