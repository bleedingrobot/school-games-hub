/**
 * Marble Rush: the course picker, then a run. Finished runs are sent to the server, which replays
 * them and keeps the best times (src/data/marble.ts); a copy of the bests is kept on this device.
 * Maths (stage M.6): when the teacher allows it, a run starts by asking the server for its questions and which
 * shortcut doors are open; pit-stop answers are marked by the server. Runs with maths have their own best times and boards.
 */
import type { CSSProperties, ReactNode } from 'react';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { AvatarImage } from '../../avatar/AvatarImage';
import { courseById } from '../../../shared/marble/courses';
import { medalFor, type ClockMode } from '../../../shared/marble/engine';
import { MARBLE_RUNS_A_DAY } from '../../../shared/marble/config';
import { encodeInputs } from '../../../shared/marble/inputs';
import { useAuth } from '../../auth/AuthContext';
import { answerQuestion, enqueueRun, fetchMarbleRunsLeft, fetchMarbleSwitches, flushRuns, loadBoard, loadGhost, loadServerBests, startRun, type Board, type Ghost, type GhostKind } from '../../data/marble';
import { fetchMyFocus } from '../../data/focus';
import type { LiteracyEnd } from '../../../shared/literacy/show';
import { plainSetup, type RunSetup, type StartReply } from '../../../shared/marble/maths';
import type { MathsFocus } from '../../../shared/maths/focus';
import type { Question } from '../../../shared/maths/skillPack';
import type { MathsSwitch } from '../../../shared/space/mathsSwitch';
import { FocusNote } from '../../maths/FocusNote';
import { loadHundred, saveHundred } from './hundred';
import { formatSteps, loadBests, mergeBests, saveBests, withFinish, type Bests } from './bests';
import { HowToPlayBody } from './HowToPlay';
import { COURSE_INFO } from './courseInfo';
import { courseAccent, courseArt, courseGradient } from './courseArt';
import { HubButtons } from './HubButtons';
import { KeyBadge, useGameKeys } from '../../kit';
import type { FinishedRun } from './RunScreen';
import { checkGhost } from './ghostCheck';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import { hasUnlock } from '../../../shared/century/unlocks';
import { CenturyLock, useCenturyDays } from '../../century/unlocks';
import './marble.css';

// The picture (three.js) and the run screen load only when someone starts a run.
const RunScreen = lazy(() => import('./RunScreen').then((m) => ({ default: m.RunScreen })));

const GHOST_CHOICES: { value: GhostKind | 'none'; label: string; hint: string }[] = [
  { value: 'none', label: 'None', hint: 'No ghost: just you' },
  { value: 'mine', label: 'My best', hint: 'Your own best run' },
  { value: 'next', label: 'Just ahead', hint: 'The classmate just ahead of me' },
  { value: 'top', label: 'Fastest', hint: 'The fastest in the class' },
];

const MEDAL_ICON = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;
const doneTodayText = (limit: number) => `That's all ${limit} runs for today. See you tomorrow!`;

/**
 * `localMaths` is for the stand-alone preview (nobody signed in, no server): the questions are made and marked in this
 * browser instead, so the gates and pit stops can be tried. It is never used in the real game.
 */
function MarbleRoot({ localMaths }: { localMaths: boolean }) {
  const { profile } = useAuth();
  const player = profile?.id ?? '';
  const [plainBests, setPlainBests] = useState<Bests>(() => loadBests(player));
  const [mathsBests, setMathsBests] = useState<Bests>(() => loadBests(player, true));
  // What the teacher allows. Until it is known (or if it can't be read) there is no maths. Students no longer choose:
  // anything but Off means maths, and the gates always wait for the player to read them.
  const [mathsSwitch, setMathsSwitch] = useState<MathsSwitch>(localMaths ? 'choose' : 'off');
  const localQuestions = useRef<Question[]>([]);
  const [showHow, setShowHow] = useState(false);
  const [focus, setFocus] = useState<MathsFocus | null>(null);
  const [pick, setPick] = useState<{ id: string; mode: ClockMode; round: number; ghost: Ghost | null; two: boolean; setup: RunSetup; started: StartReply | null } | null>(null);
  const [ghostChoice, setGhostChoice] = useState<GhostKind | 'none'>('none');
  const [busy, setBusy] = useState(false);
  // The Hundred Marble (Century Club look): the pick stays on this device. It falls back to the plain marble while locked.
  const days = useCenturyDays();
  const [wearPick, setWearPick] = useState(loadHundred);
  const hundredOpen = hasUnlock('marble-hundred', days ?? 0);
  const hundred = wearPick && hundredOpen;
  // Runs the server has taken: each may have won a trophy (the line says so).
  const [saves, setSaves] = useState(0);
  const wonLine = <><TrophyWonLine games={['marble']} watch={saves || null} off={localMaths || !player} /><AchievementPop games={['marble']} watch={saves || null} off={localMaths || !player} /></>;
  const [note, setNote] = useState('');
  // Runs left today (10 a day): null on an "Unlimited today" day, undefined until it's known. Read again after each save.
  const [runsLeft, setRunsLeft] = useState<number | null | undefined>(undefined);
  /** Today's runs: twice the normal on a Century Chest Double Turns Day. */
  const [runsLimit, setRunsLimit] = useState(MARBLE_RUNS_A_DAY);
  const doneToday = runsLeft === 0;
  const runKey = pick ? `${pick.id}-${pick.mode}-${pick.round}` : '';
  const wantMaths = mathsSwitch !== 'off';
  const bests = wantMaths ? mathsBests : plainBests;

  // The teacher's switch, and the student's focus (to say why the questions are what they are).
  useEffect(() => {
    let current = true;
    // The preview has no server, so it asks for neither.
    if (!localMaths) {
      void fetchMarbleSwitches().then((s) => current && setMathsSwitch(s.maths), () => undefined);
      void fetchMyFocus().then((f) => current && setFocus(f), () => undefined);
    }
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!player || localMaths) return;
    let current = true;
    void fetchMarbleRunsLeft(setRunsLimit).then((left) => current && setRunsLeft(left));
    return () => {
      current = false;
    };
  }, [player, saves]);

  // Send anything still waiting from an earlier visit, then bring in the server's bests (with and without maths).
  useEffect(() => {
    if (!player) return;
    let current = true;
    void flushRuns(player).then(async () => {
      const [plain, withMaths] = await Promise.all([loadServerBests(false), loadServerBests(true)]);
      if (!current) return;
      if (plain) {
        setPlainBests((have) => {
          const merged = mergeBests(have, plain);
          saveBests(merged, player);
          return merged;
        });
      }
      if (withMaths) {
        setMathsBests((have) => {
          const merged = mergeBests(have, withMaths);
          saveBests(merged, player, true);
          return merged;
        });
      }
    });
    return () => {
      current = false;
    };
  }, [player]);

  // Starts a run. The server hands out the seed, and (with maths) the questions and the open doors; a ghost is fetched alongside.
  // Without the server (offline) or for two players the run is plain: arrows at the gates, and it only counts on this device.
  const begin = async (id: string, mode: ClockMode, round: number, two = false) => {
    setNote('');
    // The picker says so already.
    if (doneToday) return;
    setBusy(true);
    const course = courseById(id);
    // The preview makes its own questions (nothing to ask a server).
    if (localMaths && !player && !two && wantMaths && course?.gates.length) {
      const { makeRunQuestions } = await import('../../../shared/marble/questions');
      const { runSetup, signsAt, slotPlan } = await import('../../../shared/marble/maths');
      const { previewContext } = await import('../../../shared/marble/memoryServices');
      const list = makeRunQuestions(previewContext(), slotPlan(course).total, Math.random, signsAt(course));
      localQuestions.current = list;
      setBusy(false);
      setPick({ id, mode, round, ghost: null, two, started: null, setup: runSetup(course, `local-${Math.floor(Math.random() * 1e9)}`, list, true) });
      return;
    }
    const [reply, loaded] = await Promise.all([
      player && !two ? startRun(id, mode, wantMaths) : Promise.resolve(null),
      !two && ghostChoice !== 'none' ? loadGhost(id, mode, ghostChoice, wantMaths) : Promise.resolve(null),
    ]);
    if (reply === 'done-today') {
      setBusy(false);
      setRunsLeft(0);
      setPick(null);
      return;
    }
    const started = reply;
    // A ghost recorded before a course changed can't follow it any more: leave it out.
    const ghost = course ? checkGhost(course, mode, loaded) : null;
    setBusy(false);
    if (!two && ghostChoice !== 'none' && !ghost) setNote('No ghost to race on that course yet, so this one is just you.');
    if (player && !two && !started) setNote('We couldn’t reach the server, so this run is just for fun: it won’t be saved and has no maths questions.');
    if (!course) return;
    setPick({ id, mode, round, ghost, two, started, setup: started ?? plainSetup(course) });
  };

  const course = pick ? courseById(pick.id) : undefined;
  const hasFinished = (id: string) => bests[id]?.up !== undefined || plainBests[id]?.up !== undefined || mathsBests[id]?.up !== undefined;

  if (pick && course) {
    return (
      <>
      <Suspense fallback={<p className="loading" role="status">Setting up the course…</p>}>
        <RunScreen
          key={runKey}
          course={course}
          mode={pick.mode}
          best={(pick.setup.maths ? mathsBests : plainBests)[pick.id]?.[pick.mode]}
          canTryHard={true}
          ghost={pick.ghost}
          twoPlayer={pick.two}
          hundred={hundred}
          setup={pick.setup}
          readTime
          onAnswer={(slot, answer, ms) =>
            pick.started
              ? answerQuestion(pick.started, pick.id, pick.mode, slot, answer, ms)
              : localMaths
                ? markHere(localQuestions.current[slot], answer)
                : Promise.resolve(null)
          }
          onDone={(run: FinishedRun) => {
            if (run.outcome !== 'finished' || pick.two) return { isBest: false };
            const withMaths = run.maths;
            const next = withFinish(withMaths ? mathsBests : plainBests, run.courseId, run.mode, run.steps);
            (withMaths ? setMathsBests : setPlainBests)(next.bests);
            saveBests(next.bests, player, withMaths);
            // The server replays the run and keeps its own time. Without a seed (offline) the run only counts on this device.
            const inputs = encodeInputs(run.inputs);
            const started = pick.started;
            if (started && player) {
              enqueueRun(player, { seed: started.seed, stamp: started.stamp, course: run.courseId, mode: run.mode, inputs });
              void flushRuns(player).then(() => setSaves((n) => n + 1));
            }
            return { isBest: next.isBest };
          }}
          onAgain={() => void begin(pick.id, pick.mode, pick.round + 1, pick.two)}
          onHard={() => void begin(pick.id, 'down', pick.round + 1)}
          onExit={() => setPick(null)}
        />
      </Suspense>
      {wonLine}
      </>
    );
  }

  if (showHow) return <HowToPlay mathsAllowed={mathsSwitch !== 'off'} onBack={() => setShowHow(false)} />;

  return (
    <>
    <CoursePicker
      onHowTo={() => setShowHow(true)}
      bests={bests}
      mathsSwitch={mathsSwitch}
      focus={wantMaths ? focus : null}
      wantMaths={wantMaths}
      onPlay={(id, mode, two) => void begin(id, mode, 0, two)}
      hasFinished={hasFinished}
      ghostChoice={ghostChoice}
      onGhostChoice={setGhostChoice}
      busy={busy || doneToday}
      note={note}
      runsLeft={runsLeft}
      runsLimit={runsLimit}
      hundredOpen={hundredOpen}
      hundred={hundred}
      onHundred={(on) => {
        setWearPick(on);
        saveHundred(on);
      }}
    />
    {wonLine}
    </>
  );
}

/**
 * The whole game sits in one layer over the whole window, the hub's bar included (James, 18 Nov 2026: like Star
 * Trader). The course picker sits on a big course painting; a run's track fills the window.
 */
function Window({ children }: { children: ReactNode }) {
  const art = courseArt('crown-range');
  const style = art ? ({ '--mr-art': `url("${art.card}")` } as CSSProperties) : undefined;
  return <div className="mr-window" style={style}>{children}</div>;
}

export const MarblePlay = () => <Window><MarbleRoot localMaths={false} /></Window>;
/** The stand-alone preview: questions made and marked in the browser. */
export const MarblePreview = () => <Window><MarbleRoot localMaths /></Window>;

/** The preview marks its own questions. */
async function markHere(question: Question | undefined, answer: number): Promise<{ right: boolean; answer: number; end?: LiteracyEnd } | null> {
  const { endIfWrong, markQuestion, sameAnswer } = await import('../../../shared/marble/questions');
  const marked = markQuestion(question);
  if (!marked) return null;
  const right = sameAnswer(answer, marked.answer);
  return { right, answer: marked.answer, ...endIfWrong(question, right) };
}

/** The How to play screen: its own page with a Back button; the heading takes the focus so a screen reader starts there. */
function HowToPlay({ mathsAllowed, onBack }: { mathsAllowed: boolean; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const root = useRef<HTMLElement>(null);
  useGameKeys(root);
  return (
    <section className="marble-picker marble-howto-screen" ref={root}>
      <h2 ref={heading} tabIndex={-1}>How to play Marble Rush</h2>
      <div className="marble-picker__panel">
        <HowToPlayBody mathsAllowed={mathsAllowed} />
      </div>
      <button type="button" className="button button--play" data-key="enter esc" onClick={onBack}>Back to the courses</button>
    </section>
  );
}

function CoursePicker({
  onHowTo, bests, mathsSwitch, focus, wantMaths, onPlay, hasFinished, ghostChoice, onGhostChoice, busy, note, runsLeft, runsLimit, hundredOpen, hundred, onHundred,
}: {
  onHowTo: () => void;
  bests: Bests;
  mathsSwitch: MathsSwitch;
  focus: MathsFocus | null;
  wantMaths: boolean;
  onPlay: (id: string, mode: ClockMode, two?: boolean) => void;
  hasFinished: (id: string) => boolean;
  ghostChoice: GhostKind | 'none';
  onGhostChoice: (c: GhostKind | 'none') => void;
  busy: boolean;
  note: string;
  runsLeft: number | null | undefined;
  runsLimit: number;
  hundredOpen: boolean;
  hundred: boolean;
  onHundred: (on: boolean) => void;
}) {
  const root = useRef<HTMLElement>(null);
  useGameKeys(root);
  const real = useMemo(() => COURSE_INFO.filter((c) => !c.practice), []);
  const practice = useMemo(() => COURSE_INFO.filter((c) => c.practice), []);
  const card = (c: (typeof COURSE_INFO)[number]) => {
    const course = c.playable ? courseById(c.playable) : undefined;
    const best = bests[c.id]?.up ?? (c.playable ? bests[c.playable]?.up : undefined);
    const bestHard = c.playable ? bests[c.playable]?.down : undefined;
    const medal = course && best !== undefined ? medalFor(course, best, wantMaths) : null;
    const slot = [...real, ...practice].indexOf(c);
    const art = courseArt(c.id);
    const style = {
      '--course-grad': courseGradient(c.id),
      '--course-accent': courseAccent(c.id),
      ...(art ? { '--course-art': `url("${art.small}")`, '--course-focus': art.focus ?? 'center 65%' } : {}),
    } as CSSProperties;
    return (
      <li key={c.id} className={`marble-course${art ? ' marble-course--art' : ''}`} style={style}>
        {art && <img className="marble-course__pic" src={art.small} alt="" loading="lazy" decoding="async" />}
        <div className="marble-course__body">
        <div className="marble-course__head">
          <h3>{c.name}</h3>
          <span className="marble-course__level" aria-label={`Difficulty ${c.difficulty} out of 6`}>
            {'●'.repeat(c.difficulty)}
            <span aria-hidden="true">{'○'.repeat(6 - c.difficulty)}</span>
          </span>
        </div>
        <p className="marble-course__place">{c.place}</p>
        <p>{c.blurb}</p>
        {c.didYouKnow && (
          <details className="marble-course__know">
            <summary>Did you know?</summary>
            <p>{c.didYouKnow}</p>
          </details>
        )}
        {course ? (
          <>
            <div className="marble-course__best">
              {best !== undefined ? (
                <span>Best: {formatSteps(best)} {medal && <span aria-label={`${medal} medal`}>{MEDAL_ICON[medal]}</span>}</span>
              ) : (
                <span>No time yet</span>
              )}
              {bestHard !== undefined && <span> · 🔥 {formatSteps(bestHard)}</span>}
            </div>
            <div className="marble-course__buttons">
              <button type="button" className="button button--play" data-key={slot < 9 ? String(slot + 1) : undefined} disabled={busy} onClick={() => onPlay(course.def.id, 'up')}>{slot < 9 && <KeyBadge k={String(slot + 1)} />}Play {c.name}</button>
              {hasFinished(course.def.id) && (
                <button type="button" className="button button--light" disabled={busy} onClick={() => onPlay(course.def.id, 'down')}>Hard mode 🔥</button>
              )}
              <button type="button" className="button button--light" disabled={busy} onClick={() => onPlay(course.def.id, 'up', true)} aria-label={`Two players on ${c.name}`}>2 players 👥</button>
            </div>
            {!c.practice && <BoardPanel course={course.def.id} name={c.name} defaultMaths={wantMaths} showMaths={mathsSwitch !== 'off'} />}
          </>
        ) : (
          <p className="marble-course__soon">Coming soon</p>
        )}
        </div>
      </li>
    );
  };

  return (
    <section className="marble-picker" ref={root}>
      <div className="marble-picker__top">
        <h2>Marble Rush</h2>
        <span className="marble-picker__tools">
          <button type="button" className="button button--light" onClick={onHowTo}>How to play</button>
          <HubButtons />
        </span>
      </div>
      <div className="marble-picker__bar">
        <div className="marble-ghost" role="radiogroup" aria-labelledby="marble-ghost-label">
          <span id="marble-ghost-label" className="marble-ghost__label" title="A ghost is a see-through marble that replays a recorded run. Nobody has to be online.">
            <span aria-hidden="true">👻</span> Race a ghost
          </span>
          <div className="marble-ghost__choices">
            {GHOST_CHOICES.map((g) => (
              <label key={g.value} className="marble-ghost__choice" title={g.hint}>
                <input type="radio" name="marble-ghost" value={g.value} checked={ghostChoice === g.value} onChange={() => onGhostChoice(g.value)} />
                <span>{g.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="marble-ghost">
          <label className="marble-ghost__label">
            <input type="checkbox" checked={hundred} disabled={!hundredOpen} onChange={(e) => onHundred(e.target.checked)} /> <span aria-hidden="true">💯</span> Wear the Hundred Marble
          </label>
          {!hundredOpen && <CenturyLock unlock="marble-hundred" />}
        </div>
        {runsLeft !== undefined && (
          <p className="marble-picker__runs">
            {runsLeft === null ? '🔵 Unlimited runs today' : runsLeft === 0 ? `🔵 ${doneTodayText(runsLimit)}` : `🔵 ${runsLeft} of ${runsLimit} runs left today`}
          </p>
        )}
        {busy && runsLeft !== 0 && <p role="status">Setting up your run…</p>}
        {note && <p role="status">{note}</p>}
        {mathsSwitch !== 'off' && <FocusNote focus={focus} />}
      </div>
      <h3 className="marble-picker__heading">Courses</h3>
      <ul className="marble-courses">{real.map(card)}</ul>
      <h3 className="marble-picker__heading">Practice courses</h3>
      <ul className="marble-courses">{practice.map(card)}</ul>
    </section>
  );
}

/** The class's fastest times on one course, loaded when the panel is opened. */
function BoardPanel({ course, name, defaultMaths, showMaths }: { course: string; name: string; defaultMaths: boolean; showMaths: boolean }) {
  const [mode, setMode] = useState<ClockMode>('up');
  const [maths, setMaths] = useState(defaultMaths);
  // The student's maths choice (or the teacher's switch) can arrive after the panel is drawn.
  useEffect(() => setMaths(defaultMaths), [defaultMaths]);
  const [open, setOpen] = useState(false);
  const [board, setBoard] = useState<Board | null | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    let current = true;
    setBoard(undefined);
    void loadBoard(course, mode, maths).then((b) => current && setBoard(b));
    return () => {
      current = false;
    };
  }, [open, course, mode, maths]);

  return (
    <details className="marble-board" onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary>Class board</summary>
      <div className="marble-board__modes" role="group" aria-label={`Board for ${name}`}>
        <button type="button" className="button button--light" aria-pressed={mode === 'up'} onClick={() => setMode('up')}>Medal runs</button>
        <button type="button" className="button button--light" aria-pressed={mode === 'down'} onClick={() => setMode('down')}>Hard mode 🔥</button>
      </div>
      {showMaths && (
        <div className="marble-board__modes" role="group" aria-label="With or without maths">
          <button type="button" className="button button--light" aria-pressed={!maths} onClick={() => setMaths(false)}>Without maths</button>
          <button type="button" className="button button--light" aria-pressed={maths} onClick={() => setMaths(true)}>With maths</button>
        </div>
      )}
      {board === undefined && <p role="status">Loading…</p>}
      {board === null && <p>The board can’t be reached right now.</p>}
      {board && board.top.length === 0 && <p>No times yet. Be the first!</p>}
      {board && board.top.length > 0 && (
        <ol className="marble-board__list">
          {board.top.map((row) => (
            <li key={row.rank} className={row.me ? 'marble-board__me' : undefined} value={row.rank}>
              <AvatarImage avatar={row.avatar} size={24} />
              <span>{row.name}{row.me ? ' (you)' : ''}</span>
              <span>{formatSteps(row.steps)}</span>
            </li>
          ))}
        </ol>
      )}
      {board?.me && board.me.rank > 10 && <p>You are number {board.me.rank} of {board.total}: {formatSteps(board.me.steps)}.</p>}
      {board && !board.me && board.total > 0 && <p>Finish this course to get on the board.</p>}
    </details>
  );
}
