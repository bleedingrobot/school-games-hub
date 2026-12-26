/**
 * The maths (or literacy) skills a focus can name, as tick boxes: one strand at a time (a row of strand buttons, each with how many are
 * ticked), or every match for a search. Ticked skills show as chips at the top, so nothing picked is ever out of sight. Used by the teacher's Set focus screen and by a
 * student choosing their own focus. Only skills the games can ask today are listed (the rest come as the ladder is built).
 */
import { useId, useState } from 'react';
import { LADDER, type LadderStage } from '../../shared/maths/ladder';
import { STAGES } from '../../shared/maths/skillMap';
import { SKILL_YEARS, skillYear } from '../../shared/maths/skillYear';
import { focusIdOf } from '../../shared/literacy/show';
import { ladderOf, LITERACY_LADDERS, LITERACY_SKILLS } from '../../shared/literacy/skills';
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

/** One subject's skills to pick from. */
interface Offer {
  /** In ladder order. */
  skills: readonly { id: string; label: string; stage: string; year: number | null }[];
  /** The strands, in order, with their names. */
  strands: readonly { id: string; name: string }[];
  years: readonly number[];
  /** What the search box suggests. */
  hint: string;
}

const OFFERS: Record<'maths' | 'literacy', Offer> = {
  maths: {
    skills: LADDER.filter((s) => s.built).map((s) => ({ id: s.id, label: s.label, stage: s.stage, year: skillYear(s) })),
    strands: STAGES.map((s) => ({ id: s.id, name: STAGE_NAMES[s.id] })),
    years: SKILL_YEARS,
    hint: 'Find a skill (halves, ×7, angles…)',
  },
  literacy: {
    skills: LITERACY_SKILLS.map((s) => ({ id: focusIdOf(s.id), label: s.label, stage: ladderOf(s), year: s.year })),
    strands: LITERACY_LADDERS,
    years: [...new Set(LITERACY_SKILLS.map((s) => s.year))].sort((a, b) => a - b),
    hint: 'Find a skill (rhymes, commas, main idea…)',
  },
};

export function SkillPicker({
  value,
  onChange,
  legend = 'Skills',
  disabled = false,
  teacher = false,
  subject = 'maths',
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
  subject?: 'maths' | 'literacy';
}) {
  const id = useId();
  const { skills: offeredSkills, strands, years, hint } = OFFERS[subject];
  const nameOf = (stage: string) => strands.find((s) => s.id === stage)?.name;
  const pat = teacher && subject === 'maths';
  const firstPicked = offeredSkills.find((s) => value.includes(s.id))?.stage;
  const [stage, setStage] = useState<string>(firstPicked ?? strands[0].id);
  const [year, setYear] = useState<number | null>(null);
  const inYear = offeredSkills.filter((s) => year === null || s.year === year);
  // A strand with nothing in the picked year is left out.
  const stages = strands.filter((st) => inYear.some((s) => s.stage === st.id));
  const [find, setFind] = useState('');
  const toggle = (skill: string) =>
    onChange(offeredSkills.map((s) => s.id).filter((s) => (s === skill ? !value.includes(s) : value.includes(s))));
  const words = find.trim().toLowerCase();
  const patWord = (skill: string) => (pat && PAT_SKILL_IDS.has(skill) ? ' pat' : '');
  const shown = words
    ? offeredSkills.filter((s) => `${s.label} ${nameOf(s.stage)}${teacher ? ` year ${s.year}` : ''}${patWord(s.id)}`.toLowerCase().includes(words))
    : inYear.filter((s) => stage === 'all' || (stage === 'pat' ? PAT_SKILL_IDS.has(s.id) : s.stage === stage));
  const offered = new Set(offeredSkills.map((s) => s.id));
  const picked = offeredSkills.filter((s) => value.includes(s.id));
  return (
    <fieldset className="skill-picker" disabled={disabled}>
      <legend>{legend}</legend>
      <div className="skill-picker__bar">
        <label className="skill-picker__find">
          <span className="sr-only">Find a skill</span>
          <input type="search" value={find} placeholder={hint} onChange={(e) => setFind(e.target.value)} />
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
              if (stage === 'all') setStage(strands[0].id);
            }}
          >
            Every year
          </button>
          {years.map((y) => (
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
          {stages.map(({ id: st, name }) => {
            const n = picked.filter((s) => s.stage === st).length;
            return (
              <button key={st} type="button" aria-pressed={st === stage} onClick={() => setStage(st)}>
                {name}
                {n > 0 && <span className="skill-picker__count">{n}</span>}
              </button>
            );
          })}
          {pat && (
            <button type="button" aria-pressed={stage === 'pat'} onClick={() => setStage('pat')}>
              PAT
              {picked.some((s) => PAT_SKILL_IDS.has(s.id)) && <span className="skill-picker__count">{picked.filter((s) => PAT_SKILL_IDS.has(s.id)).length}</span>}
            </button>
          )}
        </div>
      )}
      {pat && !words && stage === 'pat' && (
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
          {words ? `Skills matching ${find.trim()}` : stage === 'pat' ? 'PAT skills' : stage === 'all' ? `Year ${year} skills` : nameOf(stage)}
        </h3>
        {shown.length === 0 ? (
          <p className="skill-picker__none">No skill matches “{find.trim()}”.</p>
        ) : (
          <ul>
            {shown.map((skill) => (
              <li key={skill.id}>
                <label>
                  <input type="checkbox" checked={value.includes(skill.id)} onChange={() => toggle(skill.id)} /> {skill.label}
                  {(words || stage === 'all') && <span className="skill-picker__strand">{nameOf(skill.stage)}</span>}
                  {teacher && (year === null || words) && <span className="skill-picker__strand">Year {skill.year}</span>}
                  {pat && (stage === 'pat' || words) && PAT_SKILL_IDS.has(skill.id) && (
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
