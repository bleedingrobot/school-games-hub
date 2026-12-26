/**
 * Today (/teacher/:classId), the teacher's landing screen (docs/TEACHER-VIEW-PLAN.md, section 4.2): what needs the teacher, the
 * class switches flipped mid-lesson, and this week's focus and counts. "This week" shows counts only, never names, so it is
 * safe on a projector. Who needs help and this week's numbers are for the subject the header's switch is on (maths or literacy).
 */
import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fetchSchoolDefaults, saveSchoolDefaults } from '../data/admin';
import { fetchMultiplayerEnabled, fetchPlayOtherClasses } from '../data/multiplayer';
import { FriendlyError } from '../data/profile';
import { fetchQuestionSkips } from '../data/questionLog';
import { fetchSkipMode, parseSkipMode, saveSkipMode } from '../data/questionSkips';
import { fetchReactionsEnabled } from '../data/spaceGames';
import { setMultiplayer, setPlayOtherClasses, setSpaceReactions } from '../data/teacher';
import { fetchTrainingFirst, saveTrainingFirst } from '../data/trainingGate';
import { fetchNonMathsGames, saveNonMathsGames } from '../data/nonMathsGames';
import { useChangedLine } from '../data/settingsChanges';
import { fetchUnlimitedToday, saveUnlimitedToday } from '../data/unlimitedTurns';
import { UNLIMITED_GAMES } from '../../shared/unlimitedGames';
import { ironOn } from '../games/iron/switch';
import { fetchDiscountToday, saveDiscountToday } from '../data/discountDay';
import { DISCOUNT_GAMES } from '../../shared/discountDay';
import { endFocus, extendFocus, fetchFocuses, type FocusBatch, type FocusLength } from '../data/focus';
import { LengthPicker } from '../maths/LengthPicker';
import { SKIP_CHOICES, SKIP_NOTE, share } from '../pages/TeacherQuestionSkips';
import type { SkipMode } from '../maths/questionLog';
import { trainingOn } from '../training/switch';
import { TRAINING_CONFIG } from '../../shared/training/config';
import { focusSkillNames, isLiteracyFocus } from '../../shared/literacy/focus';
import { describeEnd, nzLocalToIso, timeLeft } from '../../shared/maths/focus';
import { PUPILS_SEE_IT, SettingChoice, SettingToggle, useSetting } from './Settings';
import type { SettingsTarget } from './Games';
import { useTeacherClass } from './TeacherClass';
import { useTeacherSubject } from './teacherSubject';
import { ClassLiveCard } from './ClassLiveCard';
import { FactsCheckReminder } from '../factscheck/FactsCheckReminder';
import { GameSets } from './GameSets';
import { GameSwitches } from './GameSwitches';
import { NeedsYou } from './WaitingToJoin';
import { NewTrophiesThisWeek } from '../trophies/TeacherTrophies';
import { percentRight, useHardest } from './Hardest';
import { classOverview, useClassAlerts } from './useClassAlerts';
import '../maths/focus.css';

// Brings the maths ladder with it, so it loads after Today is up.
const MathsHelp = lazy(() => import('./MathsHelp').then((m) => ({ default: m.MathsHelp })));
const LiteracyHelp = lazy(() => import('./MathsHelp').then((m) => ({ default: m.LiteracyHelp })));
const LiteracyWeekLines = lazy(() => import('./literacy/LiteracyWeekLines').then((m) => ({ default: m.LiteracyWeekLines })));

const errorText = (error: unknown) => (error instanceof FriendlyError ? error.message : 'Something went wrong. Please try again.');

export function Today() {
  const { classId, current } = useTeacherClass();
  const [subject] = useTeacherSubject();
  // A game set changes Non-maths games too, so Lesson controls read their switches again after one is used.
  const [setsUsed, setSetsUsed] = useState(0);
  if (!classId || !current) return null;
  return (
    <div className="today">
      {/* Week 5 and week 10 of each term: time for the basic facts check (1 Dec 2026). */}
      <FactsCheckReminder key={`check-${classId}`} classId={classId} />
      {/* Two columns on a laptop (UI review): what needs you and how the week is going on top, the switches below. */}
      <div className="teacher-cols">
        <div>
          <ClassNeedsYou key={`needs-${classId}`} classId={classId} />
          <Suspense fallback={null}>
            {subject === 'maths' ? <MathsHelp key={`maths-help-${classId}`} classId={classId} /> : <LiteracyHelp key={`literacy-help-${classId}`} classId={classId} />}
          </Suspense>
          <ClassLiveCard classId={classId} />
          <GameSets key={`sets-${classId}`} classId={classId} name={current.name} onChanged={() => setSetsUsed((n) => n + 1)} />
          <LessonControls key={`controls-${classId}-${setsUsed}`} target={{ kind: 'class', classId }} name={current.name} />
        </div>
        <div>
          <ThisWeek key={`week-${classId}`} classId={classId} name={current.name} members={current.members} />
          <NewTrophiesThisWeek key={`trophies-${classId}`} classId={classId} />
          <GameSwitches key={`switches-${classId}`} classId={classId} />
          <UnlimitedTurns key={`unlimited-${classId}`} classId={classId} />
          <DiscountDay key={`discount-${classId}`} classId={classId} />
        </div>
      </div>
    </div>
  );
}

function ClassNeedsYou({ classId }: { classId: string }) {
  const alerts = useClassAlerts(classId);
  return <NeedsYou classId={classId} alerts={alerts} />;
}

/** Lesson controls for a class, or (target school) for the school's defaults row, where each save is one column of that row. */
export function LessonControls({ target, name }: { target: SettingsTarget; name?: string }) {
  const school = target.kind === 'school';
  const classId = target.kind === 'class' ? target.classId : '';
  const own = !school;
  const row = useSetting(fetchSchoolDefaults, [], school);
  const friends = useSetting(() => fetchMultiplayerEnabled(classId), [classId], own);
  const others = useSetting(() => fetchPlayOtherClasses(classId), [classId], own);
  const reactions = useSetting(() => fetchReactionsEnabled(classId), [classId], own);
  const training = useSetting(() => fetchTrainingFirst(classId), [classId], own && trainingOn());
  const skip = useSetting(() => fetchSkipMode(classId), [classId], own);
  const nonMaths = useSetting(() => fetchNonMathsGames(classId), [classId], own);
  // On the school's row each switch reads its column the way the class's own switch does (non-maths: on unless off; the rest: off unless on).
  const fromRow = <T,>(column: string, read: (v: unknown) => T): { value: T | null; failed: boolean } => ({
    value: row.value ? read(row.value[column]) : null,
    failed: row.failed,
  });
  const pick = <T,>(mine: { value: T | null; failed: boolean }, column: string, read: (v: unknown) => T) => (school ? fromRow(column, read) : mine);
  const on = (v: unknown) => v === true;
  const f = pick(friends, 'multiplayer_enabled', (v) => v !== false);
  const o = pick(others, 'play_other_classes', (v) => v !== false);
  const r = pick(reactions, 'space_reactions_enabled', on);
  const n = pick(nonMaths, 'non_maths_games', (v) => v !== false);
  const t = pick(training, 'training_first', on);
  const s = pick(skip, 'question_skips', parseSkipMode);
  const saveColumn = <V extends boolean | string>(column: string, mine: (v: V) => Promise<void>) => (v: V) =>
    school ? saveSchoolDefaults({ [column]: v }) : mine(v);
  const changed = useChangedLine(own ? classId : null);
  return (
    <section className="panel lesson-controls" aria-labelledby="lesson-title">
      <h2 id="lesson-title" className="panel__title">
        Lesson controls <span className="today__for">({school ? 'new classes' : name})</span>
      </h2>
      <div className="lesson-controls__grid">
        <SettingToggle
          label="Games against friends"
          about="Off stops new games between students. Bot games carry on."
          value={f.value}
          savedText={PUPILS_SEE_IT}
          loadFailed={f.failed}
          changed={changed('multiplayer_enabled')}
          save={saveColumn('multiplayer_enabled', (on: boolean) => setMultiplayer(on, classId))}
        />
        <SettingToggle
          label="Play other classes"
          about="Archery fights, Dragon Maths clashes and Clan duels with kids in other classes at school. Both classes need it on. Off keeps these games inside this class."
          value={o.value}
          savedText={PUPILS_SEE_IT}
          loadFailed={o.failed}
          changed={changed('play_other_classes')}
          save={saveColumn('play_other_classes', (on: boolean) => setPlayOtherClasses(on, classId))}
        />
        <SettingToggle
          label="Emoji reactions"
          about="In Wormholes & Black Holes games with classmates."
          value={r.value}
          savedText={PUPILS_SEE_IT}
          loadFailed={r.failed}
          changed={changed('space_reactions_enabled')}
          save={saveColumn('space_reactions_enabled', (on: boolean) => setSpaceReactions(on, classId))}
        />
        <SettingToggle
          label="Non-maths games"
          about="Chess, checkers, 101 and Power Clash. Off hides them for this class, and games already going wait until it is back on. Teachers can still open them."
          value={n.value}
          savedText={PUPILS_SEE_IT}
          loadFailed={n.failed}
          changed={changed('non_maths_games')}
          save={saveColumn('non_maths_games', (on: boolean) => saveNonMathsGames(on, classId))}
        />
        {trainingOn() && (
          <SettingToggle
            label="Training before games"
            about={`One Basic facts training session (a whole “Today’s session” or a whole round of Quick looks) before any game opens. The games then stay open for ${TRAINING_CONFIG.gate.gamesOpenHours} hours; a game already open carries on. Teachers are never asked.${pauseNote()}`}
            value={t.value}
            savedText={PUPILS_SEE_IT}
            loadFailed={t.failed}
            changed={changed('training_first')}
            save={saveColumn('training_first', (on: boolean) => saveTrainingFirst(on, classId))}
          />
        )}
        <SettingChoice
          label="Skip button"
          about={SKIP_NOTE}
          options={SKIP_CHOICES}
          value={s.value}
          savedText={PUPILS_SEE_IT}
          loadFailed={s.failed}
          changed={changed('question_skips')}
          save={saveColumn('question_skips', (mode: SkipMode) => saveSkipMode(mode, classId))}
        />
      </div>
    </section>
  );
}

/**
 * Unlimited turns for one game until midnight. Only the games switched on today are listed (about 100 games have a daily
 * limit: one switch each made Today seven screens long); the picker turns another one on.
 */
function UnlimitedTurns({ classId }: { classId: string }) {
  const on = useSetting(() => fetchUnlimitedToday(classId), [classId]);
  const changed = useChangedLine(classId)('unlimited_days');
  // Games turned on from the picker on this visit: they stay listed, so one can be switched off again.
  const [picked, setPicked] = useState<string[]>([]);
  const [failed, setFailed] = useState<string | null>(null);
  const games = UNLIMITED_GAMES.filter((g) => g.id !== 'iron' || ironOn());
  const listed = games.filter((g) => picked.includes(g.id) || on.value?.[g.id]);
  const rest = games.filter((g) => !listed.includes(g)).sort((a, b) => a.name.localeCompare(b.name));
  async function give(id: string) {
    if (!id) return;
    setFailed(null);
    try {
      await saveUnlimitedToday(id, true, classId);
      setPicked((p) => [...p, id]);
    } catch (error) {
      setFailed(errorText(error));
    }
  }
  return (
    <section className="panel lesson-controls" aria-labelledby="unlimited-title">
      <h2 id="unlimited-title" className="panel__title">
        Unlimited turns today
        {on.value && listed.length > 0 && <span className="panel__count">{listed.length}</span>}
      </h2>
      <p className="this-week__line">
        Lifts a game’s daily limit for this class until midnight, then turns itself off. Normal turns are used first; extra
        turns give game rewards but no points.
      </p>
      {changed && <p className="setting__changed">{changed}</p>}
      {on.failed ? (
        <p className="panel__empty">This couldn’t load. Please try again.</p>
      ) : !on.value ? (
        <p className="panel__empty" role="status">Loading…</p>
      ) : (
        <>
          {listed.length === 0 && <p className="this-week__line">No game has unlimited turns today.</p>}
          <div className="lesson-controls__grid">
            {listed.map((g) => (
              <SettingToggle
                key={g.id}
                label={g.name}
                about={`Unlimited ${g.lifts} today.`}
                value={picked.includes(g.id) ? true : on.value![g.id]}
                savedText={PUPILS_SEE_IT}
                save={(value) => saveUnlimitedToday(g.id, value, classId)}
              />
            ))}
          </div>
          <label className="unlimited-pick">
            <span>Give a game unlimited turns</span>
            <select value="" onChange={(e) => void give(e.target.value)}>
              <option value="">Choose a game…</option>
              {rest.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          {failed && <p className="setting__changed" role="alert">{failed}</p>}
        </>
      )}
    </section>
  );
}

/** Discount day: a game's shop is cheaper for this class until midnight, then it turns itself off. */
function DiscountDay({ classId }: { classId: string }) {
  const on = useSetting(() => fetchDiscountToday(classId), [classId]);
  const changed = useChangedLine(classId)('discount_days');
  return (
    <section className="panel lesson-controls" aria-labelledby="discount-title">
      <h2 id="discount-title" className="panel__title">
        Discount day
      </h2>
      <p className="this-week__line">A treat for this class until midnight, then it turns itself off.</p>
      {changed && <p className="setting__changed">{changed}</p>}
      <div className="lesson-controls__grid">
        {DISCOUNT_GAMES.map((g) => (
          <SettingToggle
            key={g.id}
            label={g.name}
            about={g.does}
            value={on.value ? on.value[g.id] : null}
            savedText={PUPILS_SEE_IT}
            loadFailed={on.failed}
            save={(value) => saveDiscountToday(g.id, value, classId)}
          />
        ))}
      </div>
    </section>
  );
}

/** Who a focus is for, as a count: this screen may be on a projector. */
function whoCount(b: FocusBatch): string {
  if (b.scope === 'class') return 'Whole class';
  const n = b.targets.length;
  if (b.scope === 'group') return n === 1 ? `Group ${b.targets[0].name}` : `${n} groups`;
  return `${n} student${n === 1 ? '' : 's'}`;
}

/** "Active now" means a finished game or a question shown in the last this many minutes. */
const ACTIVE_NOW_MINUTES = 15;

function ThisWeek({ classId, name, members }: { classId: string; name: string; members: number }) {
  const [subject] = useTeacherSubject();
  const [batches, setBatches] = useState<FocusBatch[] | null>(null);
  const [activity, setActivity] = useState<{ now: number; quiet: number } | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setBatches(await fetchFocuses(classId));
    } catch (error) {
      setStatus(errorText(error));
      setBatches([]);
    }
  }, [classId]);

  useEffect(() => {
    void refresh();
    let current = true;
    // Counts only, no names: this screen may be on a projector. Names are one click away on the Students tab.
    classOverview(classId).then(
      (students) => {
        if (!current) return;
        const since = (minutes: number) => Date.now() - minutes * 60_000;
        const at = (iso: string | null) => (iso ? Date.parse(iso) : 0);
        setActivity({
          now: students.filter((s) => at(s.lastActive) > since(ACTIVE_NOW_MINUTES)).length,
          quiet: students.filter((s) => at(s.lastActive) <= since(7 * 24 * 60)).length,
        });
      },
      () => current && setActivity(null),
    );
    return () => {
      current = false;
    };
  }, [classId, refresh]);

  const maths = `/teacher/${classId}/maths`;
  return (
    <section className="panel this-week" aria-labelledby="week-title">
      <h2 id="week-title" className="panel__title">
        This week in {name}
      </h2>
      {!batches ? (
        <p className="panel__empty">Loading…</p>
      ) : batches.length === 0 ? (
        <p className="this-week__line">
          No focus running: students follow their own choice, or the ladder. <Link to={maths}>Set a focus</Link>
        </p>
      ) : (
        <ul className="this-week__focuses">
          {batches.map((b) => (
            <RunningLine
              key={b.batch}
              batch={b}
              onDone={(message) => {
                setStatus(message);
                void refresh();
              }}
              onError={(e) => setStatus(errorText(e))}
            />
          ))}
        </ul>
      )}
      <Suspense fallback={null}>
        {subject === 'maths' ? <MathsWeekLines classId={classId} members={members} /> : <LiteracyWeekLines classId={classId} members={members} />}
      </Suspense>
      {activity && (
        <p className="this-week__line">
          Right now: <strong>{activity.now}</strong> active in the last {ACTIVE_NOW_MINUTES} minutes ·{' '}
          {activity.quiet === 0 ? (
            'everyone has played this week'
          ) : (
            <>
              <strong>{activity.quiet}</strong> haven’t played for 7 days{' '}
              <Link to={`/teacher/${classId}/students?sort=quiet`}>Who ›</Link>
            </>
          )}
        </p>
      )}
      <p className="this-week__links">
        {batches && batches.length > 0 && <Link to={maths}>Set a new focus</Link>}
        <Link to={`/teacher/${classId}/week`}>Week snapshot: who moved up, who is stuck, what to teach next ›</Link>
        <Link to={`/teacher/${classId}/maths/skills`}>Skill map ›</Link>
      </p>
      <p role="status" className="teacher__status">
        {status}
      </p>
    </section>
  );
}

/** The maths questions of the last 7 days, and the hardest ones. Literacy's are in literacy/LiteracyWeekLines.tsx. */
function MathsWeekLines({ classId, members }: { classId: string; members: number }) {
  const [counts, setCounts] = useState<{ played: number; shown: number; skipped: number } | null>(null);
  useEffect(() => {
    let current = true;
    fetchQuestionSkips(classId, 7).then(
      (d) =>
        current &&
        setCounts({
          played: d.students.filter((s) => s.shown > 0).length,
          shown: d.students.reduce((n, s) => n + s.shown, 0),
          skipped: d.students.reduce((n, s) => n + s.skipped, 0),
        }),
      () => current && setCounts(null),
    );
    return () => {
      current = false;
    };
  }, [classId]);
  const top = useHardest(classId)?.rows.slice(0, 3) ?? [];
  return (
    <>
      {counts && (
        <p className="this-week__line">
          Last 7 days: <strong>{counts.played}</strong> of {members} student{members === 1 ? '' : 's'} answered maths questions ·{' '}
          <strong>{counts.shown.toLocaleString('en-NZ')}</strong> question{counts.shown === 1 ? '' : 's'} ·{' '}
          <strong>{share(counts.skipped, counts.shown)}</strong> skipped
        </p>
      )}
      {top.length > 0 && (
        <p className="this-week__line">
          Hardest right now: {top.map((r) => `${r.question} (${percentRight(r)})`).join(', ')}{' '}
          <Link to={`/teacher/${classId}/maths/hardest`}>Maths ›</Link>
        </p>
      )}
    </>
  );
}

function RunningLine({ batch, onDone, onError }: { batch: FocusBatch; onDone: (message: string) => void; onError: (error: unknown) => void }) {
  const [extending, setExtending] = useState(false);
  const [length, setLength] = useState<FocusLength>('week');
  const [custom, setCustom] = useState('');
  const who = whoCount(batch);

  async function extend() {
    const iso = length === 'custom' ? nzLocalToIso(custom) : undefined;
    if (length === 'custom' && !iso) return onError(new FriendlyError('Pick a date and time first.'));
    try {
      const ends = await extendFocus(batch.batch, length, iso ?? undefined);
      setExtending(false);
      onDone(`It now runs ${describeEnd(ends)}.`);
    } catch (error) {
      onError(error);
    }
  }

  async function end() {
    try {
      await endFocus(batch.batch);
      onDone('Ended. Those students go back to their own choice, or the ladder.');
    } catch (error) {
      onError(error);
    }
  }

  return (
    <li className="running-focus">
      <span className="running-focus__what">
        {isLiteracyFocus(batch.skills) ? 'Literacy' : 'Maths'} focus ({who}): {focusSkillNames(batch.skills)}
      </span>
      <span className="running-focus__meta">
        {timeLeft(batch.endsAt)} ({describeEnd(batch.endsAt)}){batch.status === 'later' && ' · starts later'}
      </span>
      <span className="running-focus__actions">
        {!extending && (
          <button type="button" className="button button--light-outline" aria-label={`Extend: ${who}`} onClick={() => setExtending(true)}>
            Extend
          </button>
        )}
        <button type="button" className="button button--light-outline" aria-label={`End: ${who}`} onClick={() => void end()}>
          End
        </button>
      </span>
      {extending && (
        <div className="set-focus__form">
          <LengthPicker value={length} custom={custom} onChange={setLength} onCustom={setCustom} legend="Run it until…" />
          <span className="running-focus__actions">
            <button type="button" className="button button--primary" onClick={() => void extend()}>
              Extend it
            </button>
            <button type="button" className="button button--light-outline" onClick={() => setExtending(false)}>
              Cancel
            </button>
          </span>
        </div>
      )}
    </li>
  );
}

/** Holiday pause (shared/training/config.ts): tell teachers the switch is resting, and until when. */
function pauseNote(now = Date.now()): string {
  const until = TRAINING_CONFIG.gate.pausedUntil;
  if (until === null || now >= until) return '';
  const day = new Date(until).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Pacific/Auckland' });
  return ` Paused for the school holidays: nobody is asked until ${day}, then this switch works again by itself.`;
}
