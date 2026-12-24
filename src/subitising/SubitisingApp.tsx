import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { GARDENS, STAGES, SUBITISING_CONFIG as CONFIG, gardenOf, type GardenDef, type StageNumber } from '../../shared/subitising/config';
import { growth, progressFrom, type SubAnswer } from '../../shared/subitising/engine';
import { finishedInARow, withVisit } from '../../shared/subitising/saved';
import { nzDay } from '../../shared/maths/leitner';
import { PLACEMENT_MAX, placementOver, placementTrial, startStageFrom } from '../../shared/subitising/placement';
import { FRAME_CAPACITY } from '../../shared/subitising/config';
import { parseKey } from '../../shared/subitising/keys';
import { makeGapPicture } from '../../shared/subitising/patterns';
import { buildTrial, choicesFor, rngFor, type Trial } from '../../shared/subitising/trials';
import { useSound } from '../sound';
import { useGameKeys } from '../kit';
import { speak, useReadAloud } from '../speech';
import { FlashRunner, type AnswerResult } from './FlashRunner';
import { Garden, VisitorPicture } from './Garden';
import { playSound } from './sounds';
import { VISITORS } from './visitors';
import { GardenScene } from './Scene';
import type { SubState } from './store';
import { PROMPTS, VOICE_FOLDER } from './voiceLines';
import './subitising.css';

type Screen = 'home' | 'demo' | 'demoNew' | 'check' | 'checked' | 'session' | 'summary';

/** The demo before a new student's first starting check: an easy stage 1 picture (seed 2 makes a line of 3 dots). */
const DEMO_SEED = 2;
const demoTrial = (): Trial => buildTrial(progressFrom([], 1), DEMO_SEED, 0, null, { ...CONFIG, reviewShare: 0 });

/**
 * The demo the first time Missing Spots comes up (stage 6, or the mix at stage 7): a five-frame with 3 counters, so 2 squares
 * are empty. It stays on screen and is never saved.
 */
const demoGapTrial = (): Trial => {
  const rng = rngFor(DEMO_SEED);
  const picture = makeGapPicture('five', 3, rng);
  const capacity = FRAME_CAPACITY.five ?? 5;
  return { activity: 'gap', ask: 'gap', stage: 6, type: 'five', n: 3, key: 'gap:five-3', picture, answer: capacity - 3, flashMs: CONFIG.readyMs, choices: choicesFor(capacity - 3, 1, capacity - 1, CONFIG.choiceCount, rng), review: false };
};

/** A child has met empty squares once any saved answer (helped or not) is a Missing Spots picture. */
const hasSeenGaps = (answers: readonly SubAnswer[]): boolean => answers.some((a) => parseKey(a.key)?.activity === 'gap');

interface Demo {
  intro: string;
  trial: () => Trial;
}

/** A stage that asks something new starts with one practice picture that stays on screen and is never saved. The seeds pick clear ones. */
const stageDemo = (stage: StageNumber, seed: number, intro: string): Demo => ({
  intro,
  trial: () => buildTrial(progressFrom([], stage), seed, 0, null, { ...CONFIG, reviewShare: 0 }),
});
const DEMOS: Partial<Record<StageNumber, Demo>> = {
  9: stageDemo(9, 3, PROMPTS.demoMore),
  12: stageDemo(12, 3, PROMPTS.demoParts),
  14: stageDemo(14, 3, PROMPTS.demoMatch),
};

/** The demo to show before a round, if the stage asks something this child has not met yet. */
function demoFor(stage: StageNumber, answers: readonly SubAnswer[]): Demo | null {
  if (stage === 6 || stage === 7) return hasSeenGaps(answers) ? null : { intro: PROMPTS.demoGap, trial: demoGapTrial };
  const demo = DEMOS[stage];
  return demo && !answers.some((a) => parseKey(a.key)?.stage === stage) ? demo : null;
}

/** One answer as the real page will save it (the next step). */
export interface QuickAnswerEvent {
  key: string;
  given: number;
  correct: boolean;
  /** With help after a struggle, or with "keep the picture on the screen" on: saved under the helped key. */
  helped: boolean;
  /** From the buttons unlocking to the tap, in milliseconds (0 when the picture stayed on screen). */
  thinkingMs: number;
  /** Milliseconds since 1970 and the student's own date, "YYYY-MM-DD". */
  at: number;
  day: string;
  seed: number;
}

interface Props {
  state: SubState;
  onState: (state: SubState) => void;
  today: string;
  onAnswered?: (answer: QuickAnswerEvent) => void;
  /** Extra buttons only the preview shows. */
  tools?: ReactNode;
  /** In Training: a way back to the Training home. Also means the hub's own page frame is around this (no second main area, no full-height box). */
  onBack?: () => void;
  /** Called when a session or the starting check ends, so the real page can save at once. */
  onSessionEnd?: () => void;
  /** Called (before onSessionEnd) when a whole round of pictures was done, not stopped early: it counts for Training before games. */
  onRoundFinished?: (seed: number) => void;
  /** Shown on the home and end-of-round screens: whether the games are open (Training before games). */
  gateNote?: ReactNode;
}

const seedFor = (today: string, n: number): number => {
  let h = 29;
  for (const ch of today) h = (h * 31 + ch.charCodeAt(0)) % 1_000_003;
  return h * 37 + n * 101 + 7;
};

export function SubitisingApp({ state, onState, today, onAnswered, tools, onBack, onSessionEnd, onRoundFinished, gateNote }: Props) {
  const reading = useReadAloud({ defaultOn: true });
  const readAloud = reading.available ? { on: reading.on, onChange: reading.setOn } : undefined;
  const [screen, setScreen] = useState<Screen>('home');
  const [seed, setSeed] = useState(1);
  const [before, setBefore] = useState<ReturnType<typeof progressFrom> | null>(null);
  const [looked, setLooked] = useState(0);

  const rootRef = useRef<HTMLElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const checkAnswers = useRef<boolean[]>([]);
  /** Pictures looked at this round: a help picture is a second go at the same one, so it isn't counted. */
  const roundPictures = useRef(0);
  const demoAnswered = useRef(false);
  const [demo, setDemo] = useState<Demo | null>(null);
  /** The visitor who moved in at the end of this round, if any. */
  const [arrived, setArrived] = useState<number | null>(null);
  const [panel, setPanel] = useState(false);
  /** The garden being looked at on the home screen: the one being grown, until the pupil picks another. */
  const [viewed, setViewed] = useState<GardenDef['id'] | null>(null);
  const { soundOn, setSoundOn } = useSound();

  const progressOf = useCallback((s: SubState) => progressFrom(s.answers, s.startStage, undefined, s.finished, nzDay(Date.now())), []);
  const progress = useMemo(() => progressOf(state), [state, progressOf]);

  const startSession = () => {
    setSeed(seedFor(today, state.sessionsDone));
    roundPictures.current = 0;
    setBefore(progress);
    setLooked(0);
    setArrived(null);
    setViewed(null);
    // The first time a new kind of question comes up, a demo shows how it works first (nothing is saved for it).
    const first = demoFor(progress.current, state.answers);
    setDemo(first);
    setScreen(first ? 'demoNew' : 'session');
  };
  const startCheck = () => {
    setSeed(seedFor(today, state.sessionsDone + 500));
    checkAnswers.current = [];
    demoAnswered.current = false;
    // A new student sees how it works first; "Do the starting check again" goes straight to the check.
    setScreen(state.placed ? 'check' : 'demo');
  };

  const nextPractice = useCallback(
    (i: number, last: Trial | null) => buildTrial(progressOf(stateRef.current), seed, i, last),
    [seed, progressOf],
  );
  const nextCheck = useCallback((_i: number, _last: Trial | null) => placementTrial(checkAnswers.current, seed), [seed]);

  const onPracticeAnswer = (trial: Trial, r: AnswerResult) => {
    const at = Date.now();
    // Help pictures and "keep the picture on the screen" are practice only: saved as helped, so no stage moves.
    const helped = r.helped || r.guided;
    const answer: SubAnswer = { key: trial.key, correct: r.correct, at, helped: helped || undefined };
    const answers = [...stateRef.current.answers, answer];
    const finished = Math.max(
      stateRef.current.finished,
      finishedInARow(progressFrom(answers, stateRef.current.startStage, undefined, stateRef.current.finished)),
    ) as SubState['finished'];
    onState({ ...stateRef.current, answers, finished });
    if (!r.helped) roundPictures.current += 1;
    setLooked((n) => n + 1);
    onAnswered?.({ key: trial.key, given: r.given, correct: r.correct, helped, thinkingMs: r.thinkingMs, at, day: today, seed });
  };

  const finishSession = () => {
    let next: SubState = { ...stateRef.current, sessionsDone: stateRef.current.sessionsDone + 1 };
    if (roundPictures.current >= CONFIG.sessionTrials) {
      onRoundFinished?.(seed);
      // The first whole round of the day brings a new friend to the garden.
      const visited = withVisit(next, nzDay(Date.now()));
      if (visited.visits > next.visits && visited.visits <= VISITORS.length) setArrived(visited.visits - 1);
      next = visited;
    }
    onState(next);
    onSessionEnd?.();
    setScreen('summary');
  };

  const finishCheck = () => {
    const start = startStageFrom(checkAnswers.current);
    onState({ ...stateRef.current, placed: true, startStage: start });
    onSessionEnd?.();
    setScreen('checked');
  };

  const grown = before ? STAGES.filter((s) => growth(progress.stages[s.id - 1]) > growth(before.stages[s.id - 1])) : [];
  const finishedNow = before ? STAGES.filter((s) => progress.stages[s.id - 1].finished && !before.stages[s.id - 1].finished) : [];
  const allDone = progress.stages.every((s) => s.finished);

  const waiting = progress.stages[progress.current - 1].waiting;
  const guidedSummary = screen === 'summary' && state.guidedMode;
  const readingOn = reading.on;
  const summaryLine = screen !== 'summary' ? null : guidedSummary ? PROMPTS.guidedSummary : arrived !== null ? PROMPTS.visitor : waiting ? PROMPTS.tomorrow : null;
  useEffect(() => {
    if (summaryLine && readingOn) speak(summaryLine, VOICE_FOLDER);
  }, [summaryLine, readingOn]);
  const bloomed = screen === 'summary' && (finishedNow.length > 0 || arrived !== null);
  useEffect(() => {
    if (bloomed && soundOn) playSound('bloom');
  }, [bloomed, soundOn]);

  const practising = screen === 'demo' || screen === 'demoNew' || screen === 'check' || screen === 'session';
  const growing = gardenOf(screen === 'summary' && finishedNow.length ? finishedNow[finishedNow.length - 1].id : progress.current);
  /** A garden's gate opens when the one before it is all in flower. */
  const isOpen = (g: GardenDef) => g.id === 1 || progress.stages.slice(0, g.first - 1).every((s) => s.finished);
  const garden = screen === 'home' && viewed ? GARDENS[viewed - 1] : growing;
  const inFlower = (g: GardenDef) => progress.stages.slice(g.first - 1, g.last).filter((s) => s.finished).length;
  const visits = Math.min(state.visits, VISITORS.length);
  const newFriend = arrived === null ? null : VISITORS[arrived];
  const Frame = onBack ? 'div' : 'main';
  useGameKeys(rootRef);

  return (
    <Frame ref={rootRef as never} className={`sb-app sb-app--${garden.id}`}>
      <GardenScene garden={garden.id} calm={practising} />
      {!practising && (
        <header className="sb-bar">
          {onBack && (
            <>
              <a className="sb-chip" href="#/">
                <span aria-hidden="true">⌂ </span>Hub
              </a>
              <button type="button" className="sb-chip" data-key={screen === 'home' ? 'esc' : undefined} onClick={onBack}>
                <span aria-hidden="true">🧮 </span>Training
              </button>
            </>
          )}
          <span className="sb-bar__space" />
          <button type="button" className="sb-chip" aria-expanded={panel} aria-controls="sb-panel" onClick={() => setPanel(!panel)}>
            <span aria-hidden="true">⚙ </span>Settings
          </button>
        </header>
      )}
      {!practising && panel && (
        <section id="sb-panel" className="sb-panel" aria-label="Settings">
          {reading.available && (
            <label className="sb-toggle">
              <input type="checkbox" checked={reading.on} onChange={(e) => reading.setOn(e.target.checked)} />
              Read the words out loud to me
            </label>
          )}
          <label className="sb-toggle">
            <input type="checkbox" checked={soundOn} onChange={(e) => setSoundOn(e.target.checked)} />
            Sounds
          </label>
          <label className="sb-toggle">
            <input type="checkbox" checked={state.guidedMode} onChange={(e) => onState({ ...state, guidedMode: e.target.checked })} />
            Keep the picture on the screen (no flashing)
          </label>
          {state.placed && (
            <button type="button" className="sb-btn" onClick={() => { setPanel(false); startCheck(); }}>
              Do the starting check again
            </button>
          )}
          {tools}
        </section>
      )}

      {screen === 'home' && (
        <>
          <section className="sb-hero">
            <h1 className="sb-sign">Quick looks</h1>
            {state.placed ? (
              <>
                <p className="sb-note">
                  {waiting ? (
                    <>
                      <strong>{STAGES[progress.current - 1].name}</strong> opens tomorrow! Look again today to keep sharp.
                    </>
                  ) : allDone ? (
                    'Every garden is in flower! Keep looking to stay sharp.'
                  ) : (
                    <>
                      Growing now: <strong>{STAGES[progress.current - 1].name}</strong>
                    </>
                  )}
                </p>
                <button type="button" className="sb-go sb-go--big" data-key="enter" onClick={startSession}>
                  Start looking
                </button>
              </>
            ) : (
              <>
                <p className="sb-note">A picture flashes. Tap how many you saw. First, a few quick ones so we know where to start.</p>
                <button type="button" className="sb-go sb-go--big" data-key="enter" onClick={startCheck}>
                  Start with a quick check
                </button>
              </>
            )}
            {gateNote}
          </section>
          <nav className="sb-gates" aria-label="Gardens">
            {GARDENS.map((g) => (
              <button key={g.id} type="button" className="sb-gate" aria-pressed={g.id === garden.id} onClick={() => setViewed(g.id)}>
                <strong>{g.name}</strong>
                <span>{isOpen(g) ? `🌼 ${inFlower(g)} of 7` : `🔒 After the ${GARDENS[g.id - 2].name}`}</span>
              </button>
            ))}
            <span className="sb-friends" title="A new friend moves in for the first whole round each day">
              <strong>Garden friends</strong>
              <span>{visits} of {VISITORS.length}</span>
            </span>
          </nav>
          <Garden garden={garden} progress={progress} visits={state.visits} />
        </>
      )}

      {screen === 'demo' && (
        <FlashRunner
          key="demo"
          checking
          total={1}
          guidedMode
          intro={PROMPTS.demo}
          next={demoTrial}
          onAnswer={() => void (demoAnswered.current = true)}
          onFinish={() => setScreen(demoAnswered.current ? 'check' : 'home')}
          readAloud={readAloud}
        />
      )}
      {screen === 'demoNew' && demo && (
        <FlashRunner
          key="demoNew"
          garden={garden.id}
          checking
          total={1}
          guidedMode
          intro={demo.intro}
          next={demo.trial}
          onAnswer={() => undefined}
          onFinish={() => setScreen('session')}
          readAloud={readAloud}
        />
      )}
      {screen === 'check' && (
        <FlashRunner
          key={`check-${seed}`}
          checking
          total={PLACEMENT_MAX}
          over={() => placementOver(checkAnswers.current)}
          guidedMode={state.guidedMode}
          next={nextCheck}
          onAnswer={(_t, r) => void checkAnswers.current.push(r.correct)}
          onFinish={() => (checkAnswers.current.length ? finishCheck() : setScreen('home'))}
          readAloud={readAloud}
        />
      )}
      {screen === 'checked' && (
        <section className="sb-card">
          <h1>All done!</h1>
          <p>
            You’ll start with <strong>{STAGES[state.startStage - 1].name}</strong>. Pictures get a bit harder as you go.
          </p>
          <button type="button" className="sb-go sb-go--big" data-key="enter" onClick={startSession}>
            Start looking
          </button>
          <button type="button" className="sb-btn" data-key="esc" onClick={() => setScreen('home')}>
            Back to my garden
          </button>
        </section>
      )}
      {screen === 'session' && (
        <FlashRunner
          key={`session-${seed}`}
          garden={garden.id}
          total={CONFIG.sessionTrials}
          guidedMode={state.guidedMode}
          next={nextPractice}
          onAnswer={onPracticeAnswer}
          onFinish={finishSession}
          readAloud={readAloud}
        />
      )}
      {screen === 'summary' && (
        <>
          <section className="sb-card">
            <h1>Nice looking!</h1>
            {newFriend ? (
              <div className="sb-arrival">
                <VisitorPicture visitor={newFriend} className="sb-arrival__pic" />
                <p>
                  <strong>{newFriend.name}</strong> has come to live in your garden!
                </p>
              </div>
            ) : (
              <p>You looked at {looked} {looked === 1 ? 'picture' : 'pictures'}.</p>
            )}
            {finishedNow.map((s) => (
              <p key={s.id} className="sb-win">🌼 {s.name} is in flower!</p>
            ))}
            {grown.filter((s) => !finishedNow.includes(s)).map((s) => (
              <p key={s.id} className="sb-win">🌱 {s.name} grew!</p>
            ))}
            {finishedNow.some((s) => s.id === growing.last) && growing.id < 3 && <p className="sb-win">🔓 The {GARDENS[growing.id].name} is open!</p>}
            {waiting && <p>{PROMPTS.tomorrow}</p>}
            {guidedSummary && <p>{PROMPTS.guidedSummary}</p>}
            {gateNote}
            <button type="button" className="sb-go sb-go--big" data-key="enter" onClick={() => setScreen('home')}>
              Back to my garden
            </button>
          </section>
          <Garden garden={garden} progress={progress} visits={state.visits} grew={grown.map((s) => s.id)} />
        </>
      )}
    </Frame>
  );
}
