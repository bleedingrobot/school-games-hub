/**
 * The Spelling tab (/teacher/:classId/spelling; docs/plans/spelling-tests/PLAN.md): set a week of words, open and close its
 * test, see how it went, and choose each student's list.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ACTIVITIES, dayAndMonth, DAYS, mondays, planProblem, USUAL_PLAN, type DayPlan } from '../../../shared/spelling/days';
import { COLOURS, type Colour } from '../../../shared/spelling/weeks';
import { bankWord } from '../../../shared/spelling/words';
import { nzToday } from '../../../shared/unlimited';
import { fetchClassSpelling, openToClass, setColour, setDays, setStage, unaskWord, type ClassSpelling, type SpellingStudent, type Stage, type TeacherWeek } from '../../spelling/data';
import '../../spelling/spelling.css';
import { nameFromLogin } from '../ParentReport';
import { HideRealNamesBox, useMyHideRealNames } from '../Students';
import { useTeacherClass } from '../TeacherClass';
import { DayPicker } from './DayPicker';
import { LIST_NAME, SetWeek } from './SetWeek';
import './teacher-spelling.css';
import { WeekResults } from './WeekResults';

const STAGE: Record<Stage, string> = { practice: 'Practising', test: 'Test open', closed: 'Closed' };

export default function TeacherSpelling() {
  const { classId, current } = useTeacherClass();
  if (!classId || !current) return null;
  return <Page key={classId} classId={classId} className={current.name} yearLevel={current.year_level ?? null} />;
}

function Page({ classId, className, yearLevel }: { classId: string; className: string; yearLevel: number | null }) {
  const [data, setData] = useState<ClassSpelling | null>(null);
  const [bad, setBad] = useState('');
  const [setting, setSetting] = useState<'no' | 'new' | TeacherWeek>('no');
  const [open, setOpen] = useState<number | null>(null);
  const [hideReal, setHideReal] = useMyHideRealNames();
  const load = useCallback(
    () =>
      fetchClassSpelling(classId).then(
        (d) => {
          setData(d);
          setBad('');
        },
        (e: Error) => setBad(e.message),
      ),
    [classId],
  );
  useEffect(() => void load(), [load]);
  const act = async (what: Promise<unknown>) => {
    try {
      await what;
      await load();
    } catch (e) {
      setBad((e as Error).message);
    }
  };
  const nameOf = useCallback((s: SpellingStudent) => (!hideReal && nameFromLogin(s.realName)) || s.name, [hideReal]);
  const used = useMemo(() => new Set((data?.weeks ?? []).filter((w) => w.year && w.week).map((w) => `${w.year}-${w.week}`)), [data]);

  if (!data) return bad ? <p className="panel" role="alert">{bad} <button type="button" className="button" onClick={() => void load()}>Try again</button></p> : <p className="panel" role="status">Loading…</p>;
  const students = [...data.students].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  return (
    <div className="tsp">
      {bad && <p className="tsp-bad" role="alert">{bad}</p>}
      <OpenSwitch data={data} className={className} onOpen={(on) => void act(openToClass(classId, on))} />
      {setting === 'no' ? (
        <button type="button" className="button button--primary" onClick={() => setSetting('new')}>Set a week</button>
      ) : (
        <SetWeek
          key={setting === 'new' ? 'new' : setting.id}
          classId={classId}
          yearLevel={yearLevel}
          editing={setting === 'new' ? null : setting}
          used={used}
          onSaved={(id) => {
            setSetting('no');
            setOpen(id);
            void load();
          }}
          onAsked={() => void load()}
          onCancel={() => setSetting('no')}
        />
      )}
      {data.weeks.length === 0 && setting === 'no' && <p className="panel">No weeks set yet. Pick one of the school’s Year 4, 5 or 6 weeks, or type your own words.</p>}
      {data.weeks.map((w, i) => (
        <Week
          key={w.id}
          week={w}
          open={open === null ? i === 0 : open === w.id}
          onToggle={(on) => setOpen(on ? w.id : -1)}
          classId={classId}
          students={students}
          nameOf={nameOf}
          onStage={(stage) => void act(setStage(w.id, stage))}
          onEdit={() => setSetting(w)}
          onDays={(days, starts) => act(setDays(w.id, days, starts))}
        />
      ))}
      {data.asks.length > 0 && (
        <section className="panel" aria-labelledby="tsp-asks">
          <h2 className="panel__title" id="tsp-asks">Words waiting for Bella</h2>
          <ul className="tsp-asks">
            {data.asks.map((a) => (
              <li key={a.word}>
                <span><strong>{a.word}</strong> {bankWord(a.word) ? 'is recorded now. You can add it to a week.' : 'is waiting to be recorded.'}</span>
                <button type="button" className="button" onClick={() => void act(unaskWord(a.word))}>Take off this list</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {students.length > 0 && <Lists students={students} nameOf={nameOf} onMove={(ids, colour) => void act(setColour(classId, ids, colour))} hideReal={hideReal} onHideReal={setHideReal} />}
    </div>
  );
}

function OpenSwitch({ data, className, onOpen }: { data: ClassSpelling; className: string; onOpen: (on: boolean) => void }) {
  const [sure, setSure] = useState(false);
  const flip = () => {
    setSure(false);
    onOpen(!data.open);
  };
  return (
    <section className="panel tsp-switch" aria-label="Who can see spelling">
      <p>
        {data.open ? `Students in ${className} can see their spelling.` : `Only teachers can see spelling. Students in ${className} can’t yet, so you can set a week and try it first.`}
        {!data.open && !data.mayOpen && ' A school admin can open it to the class.'}
      </p>
      {data.mayOpen && !sure && <button type="button" className="button" onClick={() => setSure(true)}>{data.open ? 'Close it to students' : 'Open it to this class'}</button>}
      {sure && (
        <p className="tsp-row">
          <span>{data.open ? 'Students won’t see spelling. Nothing is lost.' : 'Every student in this class will see the weeks below (a week with a daily plan from the Monday it starts). Are you sure?'}</span>
          <button type="button" className="button button--primary" onClick={flip}>{data.open ? 'Yes, close it' : 'Yes, open it'}</button>
          <button type="button" className="button" onClick={() => setSure(false)}>Cancel</button>
        </p>
      )}
    </section>
  );
}

interface WeekProps {
  week: TeacherWeek;
  open: boolean;
  onToggle: (on: boolean) => void;
  classId: string;
  students: SpellingStudent[];
  nameOf: (s: SpellingStudent) => string;
  onStage: (stage: Stage | 'away') => void;
  onEdit: () => void;
  onDays: (days: DayPlan | null, starts: string | null) => Promise<void>;
}
function Week({ week: w, open, onToggle, classId, students, nameOf, onStage, onEdit, onDays }: WeekProps) {
  const [sure, setSure] = useState(false);
  const id = `tsp-week-${w.id}`;
  return (
    <section className="panel tsp-week" aria-labelledby={id}>
      <h2 className="panel__title" id={id}>
        <button type="button" className="tsp-week__head" aria-expanded={open} onClick={() => onToggle(!open)}>
          <span aria-hidden="true">{open ? '▾' : '▸'}</span> {w.title}
          <span className={`tsp-stage tsp-stage--${w.stage}`}>{STAGE[w.stage]}</span>
          {w.year && <span className="tsp-soft">Year {w.year}, week {w.week}</span>}
        </button>
      </h2>
      {open && (
        <>
          {w.rule && <p>{w.rule}</p>}
          <div className="tsp-row">
            {w.stage === 'practice' && <button type="button" className="button button--primary" onClick={() => onStage('test')}>Open the test</button>}
            {w.stage === 'test' && <button type="button" className="button button--primary" onClick={() => onStage('closed')}>Close the test</button>}
            {w.stage === 'closed' && <button type="button" className="button" onClick={() => onStage('test')}>Open the test again</button>}
            {w.stage === 'test' && w.tested === 0 && <button type="button" className="button" onClick={() => onStage('practice')}>Back to practising</button>}
            {w.stage === 'practice' && !w.started && <button type="button" className="button" onClick={onEdit}>Change the words</button>}
            {sure ? (
              <>
                <span>It goes from this page and from students’ pages. Their answers are kept.</span>
                <button type="button" className="button button--primary" onClick={() => onStage('away')}>Yes, put it away</button>
                <button type="button" className="button" onClick={() => setSure(false)}>Cancel</button>
              </>
            ) : (
              <button type="button" className="button" onClick={() => setSure(true)}>Put this week away</button>
            )}
          </div>
          <Days week={w} onDays={onDays} />
          <p className="tsp-row">
            Try it as a student:
            {COLOURS.filter((c) => w.items.some((i) => i.colours.includes(c))).map((c) => <Link key={c} className="button" to={`/spelling?week=${w.id}&colour=${c}&class=${classId}`}>{LIST_NAME[c]} list</Link>)}
          </p>
          <details className="tsp-details">
            <summary>See the words</summary>
            {COLOURS.map((c) => {
              const words = w.items.filter((i) => i.colours.includes(c)).map((i) => i.word);
              return words.length > 0 && <p key={c}><strong>{LIST_NAME[c]}:</strong> {words.join(', ')}</p>;
            })}
          </details>
          {(w.started || w.stage !== 'practice') && <WeekResults key={w.stage} week={w} students={students} nameOf={nameOf} />}
        </>
      )}
    </section>
  );
}

/** The week's daily plan, and changing it: any time until the test opens, also once students have started. */
function Days({ week: w, onDays }: { week: TeacherWeek; onDays: WeekProps['onDays'] }) {
  const [draft, setDraft] = useState<{ days: DayPlan; starts: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async (days: DayPlan | null, starts: string | null) => {
    setBusy(true);
    await onDays(days, starts);
    setBusy(false);
    setDraft(null);
  };
  if (draft) {
    return (
      <div className="tsp-change">
        <DayPicker days={draft.days} starts={draft.starts} onChange={(days, starts) => setDraft({ days, starts })} />
        <p className="tsp-row">
          <button type="button" className="button button--primary" disabled={busy || planProblem(draft.days) !== ''} onClick={() => void save(draft.days, draft.starts)}>{busy ? 'Saving…' : 'Save the days'}</button>
          {w.days && <button type="button" className="button" disabled={busy} onClick={() => void save(null, null)}>Stop the daily plan</button>}
          <button type="button" className="button" onClick={() => setDraft(null)}>Cancel</button>
        </p>
      </div>
    );
  }
  const change = w.stage === 'practice' && (
    <button type="button" className="button" onClick={() => setDraft({ days: w.days ?? USUAL_PLAN, starts: w.starts ?? mondays(nzToday()).usual })}>{w.days ? 'Change the days' : 'Add a daily plan'}</button>
  );
  if (!w.days) return change ? <p>{change}</p> : null;
  return (
    <div className="tsp-change">
      <p><strong>Daily plan</strong>, from Monday {dayAndMonth(w.starts!)}</p>
      <ol className="tsp-daylist">
        {w.days.map((a, i) => <li key={i} className={a ? undefined : 'is-off'}><span>{DAYS[i]}</span> {a ? ACTIVITIES[a].name : 'Nothing'}</li>)}
      </ol>
      {change && <p>{change}</p>}
    </div>
  );
}

interface ListsProps {
  students: SpellingStudent[];
  nameOf: (s: SpellingStudent) => string;
  onMove: (ids: string[], colour: Colour) => void;
  hideReal: boolean;
  onHideReal: (hide: boolean) => void;
}
function Lists({ students, nameOf, onMove, hideReal, onHideReal }: ListsProps) {
  return (
    <section className="panel" aria-labelledby="tsp-who">
      <h2 className="panel__title" id="tsp-who">Who has which list</h2>
      <p className="tsp-soft">Green is the easiest and red is the hardest. Students never see a colour. A change counts from their next first try or test.</p>
      <p className="tsp-row">
        Put everyone on:
        {COLOURS.map((c) => <button key={c} type="button" className="button" onClick={() => onMove(students.map((s) => s.id), c)}>{LIST_NAME[c]}</button>)}
      </p>
      <ul className="tsp-who">
        {students.map((s) => (
          <li key={s.id}>
            <label>
              <span>{nameOf(s)}</span>
              <select className={`tsp-pick tsp-pick--${s.colour}`} value={s.colour} onChange={(e) => onMove([s.id], e.target.value as Colour)}>
                {COLOURS.map((c) => <option key={c} value={c}>{LIST_NAME[c]}</option>)}
              </select>
            </label>
          </li>
        ))}
      </ul>
      {students.some((s) => s.realName) && <HideRealNamesBox hide={hideReal} onChange={onHideReal} />}
    </section>
  );
}
