/**
 * The maths skills a focus can name, as tick boxes: one strand at a time (a row of strand buttons, each with how many are
 * ticked), or every match for a search. Ticked skills show as chips at the top, so nothing picked is ever out of sight. Used by the teacher's Set focus screen and by a
 * student choosing their own focus. Only skills the games can ask today are listed (the rest come as the ladder is built).
 */
import { useId, useState } from 'react';
import { LADDER, type LadderStage } from '../../shared/maths/ladder';
import { STAGES } from '../../shared/maths/skillMap';
import { SKILL_YEARS, skillYear } from '../../shared/maths/skillYear';
import { PAT_SKILL_IDS, PAT_TESTS, patYearsOf } from '../../shared/maths/pat';

export const STAGE_NAMES: Record<LadderStage, string> = {
  'early-facts': 'Early number facts',
  'times-tables': 'Times tables',
  'place-value': 'Place value',
  rounding: 'Rounding',
  'order-of-operations': 'Order of operations',
  'fractions-decimals-percentages': 'Fractions, decimals and percentages',
  integers: 'Negative numbers',
  algebra: 'Algebra',
  'measurement-geometry': 'Measurement and angles',
  'data-chance': 'Data and chance',
};

/** The strands with a skill on offer, in the curriculum's order. */
const STRANDS = STAGES.map((s) => s.id);

/** The skills on offer, in ladder order. */
export const OFFERED_SKILLS = LADDER.filter((s) => s.built);

export function SkillPicker({
  value,
  onChange,
  legend = 'Skills',
  disabled = false,
  teacher = false,
}: {
  value: string[];
  onChange: (skills: string[]) => void;
  legend?: string;
  disabled?: boolean;
  /**
   * Teachers: a Year row, the year after each skill (a pupil never sees which year their maths is from), and a "PAT" strand listing
   * the PAT-tagged skills, with one-tap PAT focus buttons (shared/maths/pat.ts).
   */
  teacher?: boolean;
}) {
  const id = useId();
  const firstPicked = OFFERED_SKILLS.find((s) => value.includes(s.id))?.stage;
  const [stage, setStage] = useState<LadderStage | 'pat' | 'all'>(firstPicked ?? STRANDS[0]);
  const [year, setYear] = useState<number | null>(null);
  const inYear = OFFERED_SKILLS.filter((s) => year === null || skillYear(s) === year);
  // A strand with nothing in the picked year is left out.
  const stages = STRANDS.filter((st) => inYear.some((s) => s.stage === st));
  const [find, setFind] = useState('');
  const toggle = (skill: string) =>
    onChange(OFFERED_SKILLS.map((s) => s.id).filter((s) => (s === skill ? !value.includes(s) : value.includes(s))));
  const words = find.trim().toLowerCase();
  const patWord = (skill: string) => (teacher && PAT_SKILL_IDS.has(skill) ? ' pat' : '');
  const shown = words
    ? OFFERED_SKILLS.filter((s) => `${s.label} ${STAGE_NAMES[s.stage]}${teacher ? ` year ${skillYear(s)}` : ''}${patWord(s.id)}`.toLowerCase().includes(words))
    : inYear.filter((s) => stage === 'all' || (stage === 'pat' ? PAT_SKILL_IDS.has(s.id) : s.stage === stage));
  const offered = new Set(OFFERED_SKILLS.map((s) => s.id));
  const picked = OFFERED_SKILLS.filter((s) => value.includes(s.id));
  return (
    <fieldset className="skill-picker" disabled={disabled}>
      <legend>{legend}</legend>
      <div className="skill-picker__bar">
        <label className="skill-picker__find">
          <span className="sr-only">Find a skill</span>
          <input type="search" value={find} placeholder="Find a skill (halves, ×7, angles…)" onChange={(e) => setFind(e.target.value)} />
        </label>
        {picked.length > 0 && (
          <button type="button" className="skill-picker__clear" onClick={() => onChange([])}>
            Clear {picked.length} picked
          </button>
        )}
      </div>
      {picked.length > 0 && (
        <ul className="skill-picker__picked" aria-label="Picked skills">
          {picked.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => toggle(s.id)} aria-label={`Take off ${s.label}`}>
                {s.label} <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {teacher && !words && (
        <div className="skill-picker__stages" role="group" aria-label="Year">
          <button
            type="button"
            aria-pressed={year === null}
            onClick={() => {
              setYear(null);
              if (stage === 'all') setStage(STRANDS[0]);
            }}
          >
            Every year
          </button>
          {SKILL_YEARS.map((y) => (
            <button
              key={y}
              type="button"
              aria-pressed={year === y}
              onClick={() => {
                setYear(y);
                setStage('all');
              }}
            >
              Year {y}
            </button>
          ))}
        </div>
      )}
      {!words && (
        <div className="skill-picker__stages" role="group" aria-label="Strand">
          {year !== null && (
            <button type="button" aria-pressed={stage === 'all'} onClick={() => setStage('all')}>
              All of Year {year}
            </button>
          )}
          {stages.map((st) => {
            const n = picked.filter((s) => s.stage === st).length;
            return (
              <button key={st} type="button" aria-pressed={st === stage} onClick={() => setStage(st)}>
                {STAGE_NAMES[st]}
                {n > 0 && <span className="skill-picker__count">{n}</span>}
              </button>
            );
          })}
          {teacher && (
            <button type="button" aria-pressed={stage === 'pat'} onClick={() => setStage('pat')}>
              PAT
              {picked.some((s) => PAT_SKILL_IDS.has(s.id)) && <span className="skill-picker__count">{picked.filter((s) => PAT_SKILL_IDS.has(s.id)).length}</span>}
            </button>
          )}
        </div>
      )}
      {teacher && !words && stage === 'pat' && (
        <div className="skill-picker__pat" role="group" aria-label="PAT focus">
          <p>One tap sets a focus on the 12 skills each PAT test needs most (where our pupils scored lowest):</p>
          {PAT_TESTS.map((t) => (
            <button key={t.year} type="button" onClick={() => onChange(t.focus.filter((s) => offered.has(s)))}>
              {t.label}
            </button>
          ))}
        </div>
      )}
      <div className="skill-picker__stage" role="group" aria-labelledby={`${id}-shown`}>
        <h3 id={`${id}-shown`} className="sr-only">
          {words ? `Skills matching ${find.trim()}` : stage === 'pat' ? 'PAT skills' : stage === 'all' ? `Year ${year} skills` : STAGE_NAMES[stage]}
        </h3>
        {shown.length === 0 ? (
          <p className="skill-picker__none">No skill matches “{find.trim()}”.</p>
        ) : (
          <ul>
            {shown.map((skill) => (
              <li key={skill.id}>
                <label>
                  <input type="checkbox" checked={value.includes(skill.id)} onChange={() => toggle(skill.id)} /> {skill.label}
                  {(words || stage === 'all') && <span className="skill-picker__strand">{STAGE_NAMES[skill.stage]}</span>}
                  {teacher && (year === null || words) && <span className="skill-picker__strand">Year {skillYear(skill)}</span>}
                  {teacher && (stage === 'pat' || words) && PAT_SKILL_IDS.has(skill.id) && (
                    <span className="skill-picker__strand">PAT {patYearsOf(skill.id).map((y) => `Y${y}`).join(', ')}</span>
                  )}
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
    </fieldset>
  );
}
