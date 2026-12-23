/**
 * Admin > Ladder timing (/teacher/admin/timing; James, 2 Dec 2026): every Maths Ladder skill in ladder order, by strand, with
 * one switch each: timed or untimed. A click saves straight away and reaches every game within a minute (the games and the
 * question box load the list at most once a minute). A whole strand switches in one go; a changed skill shows who changed
 * it and can go back to its default. Pupils see a clock (timed) or a crossed-out clock (untimed) on every ladder question.
 */
import { useEffect, useMemo, useState } from 'react';
import { LADDER, type LadderSkill, type LadderStage } from '../../shared/maths/ladder';
import { skillYear } from '../../shared/maths/skillYear';
import { isDefaultUntimed } from '../../shared/maths/untimed';
import { fetchTimingRows, switchTiming, type TimingRow } from '../data/ladderTiming';
import { FriendlyError } from '../data/profile';
import { STAGE_NAMES } from '../maths/SkillPicker';
import { TimingClock } from '../maths/TimingClock';
import '../pages/teacher-page.css';
import './admin.css';
import '../maths/maths.css';

type Show = 'all' | 'timed' | 'untimed' | 'changed';
const SHOWS: { id: Show; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'timed', label: 'Timed' },
  { id: 'untimed', label: 'Untimed' },
  { id: 'changed', label: 'Changed' },
];

const SKILLS = LADDER.filter((s) => s.built);

const when = (iso: string) => (iso ? new Date(iso).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short' }) : '');
const errorText = (e: unknown) => (e instanceof FriendlyError ? e.message : 'Something went wrong. Please try again.');

export function AdminLadderTiming() {
  const [rows, setRows] = useState<TimingRow[] | null>(null);
  const [status, setStatus] = useState('');
  const [find, setFind] = useState('');
  const [show, setShow] = useState<Show>('all');
  const [busy, setBusy] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    fetchTimingRows().then(setRows, (e: unknown) => setStatus(errorText(e)));
  }, []);

  const switched = useMemo(() => new Map((rows ?? []).map((r) => [r.skill, r])), [rows]);
  const untimedNow = (id: string) => switched.get(id)?.untimed ?? isDefaultUntimed(id);
  const isChanged = (id: string) => switched.has(id) && switched.get(id)!.untimed !== isDefaultUntimed(id);

  const words = find.trim().toLowerCase();
  const shown = SKILLS.filter((s) => {
    if (words && !`${s.label} ${STAGE_NAMES[s.stage]} ${s.id}`.toLowerCase().includes(words)) return false;
    if (show === 'timed') return !untimedNow(s.id);
    if (show === 'untimed') return untimedNow(s.id);
    if (show === 'changed') return isChanged(s.id);
    return true;
  });
  const strands = [...new Set(shown.map((s) => s.stage))];
  const untimedCount = SKILLS.filter((s) => untimedNow(s.id)).length;

  /** Saves at once (the switch moves first), then reloads the list so who-and-when is right; puts it back if it fails. */
  // A whole strand at once is up to 60 skills, each undone one by one, so it asks first.
  const bulk = (skills: LadderSkill[], untimed: boolean, strand: string) => {
    const changing = skills.filter((s) => untimedNow(s.id) !== untimed).length;
    if (window.confirm(`Make ${changing} ${strand} skill${changing === 1 ? '' : 's'} ${untimed ? 'untimed' : 'timed'}, for every school?`)) void save(skills, untimed);
  };
  const save = async (skills: LadderSkill[], untimed: boolean | null) => {
    const ids = skills.map((s) => s.id);
    const before = rows;
    setBusy((b) => new Set([...b, ...ids]));
    setStatus('');
    setRows((r) => {
      const rest = (r ?? []).filter((x) => !ids.includes(x.skill));
      // Choosing the default is the same as going back to it, so it isn't kept as a change.
      const kept = untimed === null ? [] : ids.filter((id) => isDefaultUntimed(id) !== untimed).map((skill) => ({ skill, untimed, changedAt: new Date().toISOString(), changedBy: 'you' }));
      return [...rest, ...kept];
    });
    try {
      const back = untimed === null ? ids : ids.filter((id) => isDefaultUntimed(id) === untimed);
      const keep = untimed === null ? [] : ids.filter((id) => isDefaultUntimed(id) !== untimed);
      if (back.length) await switchTiming(back, null);
      if (keep.length) await switchTiming(keep, untimed);
      setRows(await fetchTimingRows());
      const what = untimed === null ? `${isDefaultUntimed(ids[0]) ? 'untimed' : 'timed'} again (the default)` : untimed ? 'untimed' : 'timed';
      setStatus(skills.length === 1 ? `${skills[0].label} is now ${what}.` : `${skills.length} ${STAGE_NAMES[skills[0].stage]} skills are now ${what}.`);
    } catch (e) {
      setRows(before);
      setStatus(errorText(e));
    } finally {
      setBusy((b) => new Set([...b].filter((id) => !ids.includes(id))));
    }
  };

  return (
    <section className="panel ladder-timing">
      <h2 className="panel__title">Ladder timing</h2>
      <p className="ladder-timing__intro">
        Switch any ladder skill between <strong>timed</strong> and <strong>untimed</strong>. Any right answer helps tick a
        skill off, fast or slow. On a timed skill the “fluent” star also needs quick answers; on an untimed one it doesn’t. Changes save straight away and reach
        every game within a minute. <strong>This is one setting for every school on Games Hub</strong>, not only yours. Pupils see{' '}
        <span className="ladder-timing__clock" data-timing="timed">
          <TimingClock timing="timed" />
        </span>{' '}
        on timed questions and{' '}
        <span className="ladder-timing__clock" data-timing="untimed">
          <TimingClock timing="untimed" />
        </span>{' '}
        on untimed ones.
      </p>

      <div className="ladder-timing__tools">
        <input
          type="search"
          className="ladder-timing__find"
          placeholder="Find a skill…"
          aria-label="Find a skill"
          value={find}
          onChange={(e) => setFind(e.target.value)}
        />
        <div className="ladder-timing__shows" role="group" aria-label="Show">
          {SHOWS.map((s) => (
            <button key={s.id} type="button" className="ladder-timing__show" aria-pressed={show === s.id} onClick={() => setShow(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        <p className="ladder-timing__count">
          {SKILLS.length - untimedCount} timed · {untimedCount} untimed
        </p>
      </div>

      <p className="ladder-timing__status" role="status">
        {status}
      </p>

      {!rows && !status && <p className="loading">Loading…</p>}
      {rows && shown.length === 0 && <p className="panel__empty">No skills match.</p>}

      {rows &&
        strands.map((stage: LadderStage) => {
          const inStrand = shown.filter((s) => s.stage === stage);
          return (
            <section key={stage} className="ladder-timing__strand" aria-labelledby={`strand-${stage}`}>
              <header className="ladder-timing__strandhead">
                <h3 id={`strand-${stage}`}>{STAGE_NAMES[stage]}</h3>
                <div className="ladder-timing__bulk">
                  <button type="button" className="button admin__small" disabled={inStrand.every((s) => !untimedNow(s.id))} onClick={() => bulk(inStrand, false, STAGE_NAMES[stage])}>
                    All timed
                  </button>
                  <button type="button" className="button admin__small" disabled={inStrand.every((s) => untimedNow(s.id))} onClick={() => bulk(inStrand, true, STAGE_NAMES[stage])}>
                    All untimed
                  </button>
                </div>
              </header>
              <ul className="ladder-timing__list">
                {inStrand.map((skill) => {
                  const untimed = untimedNow(skill.id);
                  const changed = isChanged(skill.id);
                  const row = switched.get(skill.id);
                  return (
                    <li key={skill.id} className="ladder-timing__row" data-timing={untimed ? 'untimed' : 'timed'} data-changed={changed || undefined}>
                      <span className="ladder-timing__clock" data-timing={untimed ? 'untimed' : 'timed'}>
                        <TimingClock timing={untimed ? 'untimed' : 'timed'} />
                      </span>
                      <span className="ladder-timing__skill">
                        <span className="ladder-timing__label">{skill.label}</span>
                        {skillYear(skill) && <span className="ladder-timing__example">Year {skillYear(skill)}</span>}
                        {changed && row && (
                          <span className="ladder-timing__changed">
                            Changed{row.changedBy ? ` by ${row.changedBy}` : ''}
                            {row.changedAt ? `, ${when(row.changedAt)}` : ''} · default {isDefaultUntimed(skill.id) ? 'untimed' : 'timed'}{' '}
                            <button type="button" className="ladder-timing__reset" disabled={busy.has(skill.id)} onClick={() => void save([skill], null)}>
                              Reset
                            </button>
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        className="ladder-timing__switch"
                        aria-checked={!untimed}
                        aria-label={`${skill.label}: timed`}
                        disabled={busy.has(skill.id)}
                        onClick={() => void save([skill], !untimed)}
                      >
                        <span className="ladder-timing__switchword">{untimed ? 'Untimed' : 'Timed'}</span>
                        <span className="ladder-timing__knob" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
    </section>
  );
}
