/**
 * Century Club (docs/plans/ladder-100/PLAN.md): 100 ladder questions a day, maths or literacy, no fluff. Pick Speed or Chill and think,
 * then My step, Past steps or Learn something new; sets of 10 until the ring is full.
 */
import { useKeepAwake } from '../lib/keepAwake';
import { forgetTrainingLock } from '../data/trainingLockMemory';
import { resetCenturyDays } from './unlocks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { centuryView, progressOf, type CenturyView, type SkillChoice } from '../../shared/century/choices';
import { isLiteracySet, literacyView } from '../../shared/century/literacy';
import { DAILY_GOAL, DAILY_MAX, GUESS_MS, type Mode, type Pick } from '../../shared/century/config';
import { focusSkillNames } from '../../shared/literacy/focus';
import { hasFocus, isTeacherFocus } from '../../shared/maths/focus';
import { refreshTiming } from '../../shared/maths/untimed';
import { fetchMyCentury, sendAnswers, showQuestion, startSet, type CenturyDay, type MyCentury, type StartedSet } from '../data/century';
import { fetchMyLadder, type MyLadder } from '../data/ladder';
import { fetchMyLiteracyLadder, type MyLiteracyLadder } from '../data/literacy';
import { LadderLists } from '../literacy/LiteracyLadder';
import type { Subject } from '../literacy/subject';
import { LadderPath } from '../maths/LadderPath';
import { playSound } from '../games/sounds';
import { QuestionModal, type ShownQuestion } from '../maths/QuestionModal';
import { supabase } from '../lib/supabase';
import { AchievementPop } from '../achievements/AchievementPop';
import { useSound } from '../sound';
import { TrophyWonLine } from '../trophies/TrophyWonLine';
import { backdrop } from './art';
import { Celebration } from './Celebration';
import { ChestWaiting } from './ChestWaiting';
import { HubButtons } from './HubButtons';
import { Ring } from './Ring';
import { factLine, SpeedSet, type SpeedAnswer } from './SpeedSet';
import './century.css';

type Screen =
  | { kind: 'home' }
  | { kind: 'choose'; pick: Pick }
  | { kind: 'loading' }
  | { kind: 'set'; set: StartedSet; skill?: string }
  | { kind: 'end'; set: StartedSet; skill?: string; right: number; asked: number };

const MODE_WORDS: Record<Mode, { name: string; line: string; emoji: string }> = {
  speed: { name: 'Speed', line: 'Quick facts. Keep the flame going!', emoji: '⚡' },
  chill: { name: 'Chill & think', line: 'Take your time. Help me is here.', emoji: '🌿' },
};

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** What the page talks to: the live server, or a pretend one for the preview and tests. */
export interface CenturyBackend {
  fetchMyCentury: typeof fetchMyCentury;
  fetchMyLadder: typeof fetchMyLadder;
  startSet: typeof startSet;
  sendAnswers: typeof sendAnswers;
  fetchMyLiteracyLadder: typeof fetchMyLiteracyLadder;
  showQuestion: typeof showQuestion;
  loadTiming: () => Promise<void>;
}

const LIVE: CenturyBackend = {
  fetchMyCentury,
  fetchMyLadder,
  startSet,
  sendAnswers,
  fetchMyLiteracyLadder,
  showQuestion,
  loadTiming: () => refreshTiming(() => supabase.rpc('ladder_timing_list' as never)),
};

/** The Maths or Literacy switch, for someone who may use both (Century.tsx). `ready` once the server knows the pick. */
export interface SubjectSwitch {
  now: Subject;
  ready: boolean;
  failed: boolean;
  retry: () => void;
  pick: (subject: Subject) => void;
}

/** A player's ladder in the subject the page is on, with what a set can ask from it. */
type Ladder = { view: CenturyView } & ({ subject: 'maths'; mine: MyLadder } | { subject: 'literacy'; mine: MyLiteracyLadder });

export default function CenturyPage({ backend = LIVE, subjects }: { backend?: CenturyBackend; subjects?: SubjectSwitch }) {
  useKeepAwake();
  const subject = subjects?.now ?? 'maths';
  const subjectNow = useRef(subject);
  subjectNow.current = subject;
  const { soundOn } = useSound();
  const [me, setMe] = useState<MyCentury | null>(null);
  const [ladder, setLadder] = useState<Ladder | null>(null);
  const [trouble, setTrouble] = useState('');
  const [pickedMode, setMode] = useState<Mode>('speed');
  // Literacy has no quick facts: it is always Chill and think.
  const mode: Mode = subject === 'literacy' ? 'chill' : pickedMode;
  const [screen, setScreen] = useState<Screen>({ kind: 'home' });
  const [answered, setAnswered] = useState(0);
  const [flame, setFlame] = useState(0);
  const [cheer, setCheer] = useState<number | null>(null);
  /** Goes up each time the server says a checkpoint or a finished set was saved: the achievement and trophy pops ask then. */
  const [saves, setSaves] = useState(0);
  const live = backend === LIVE;
  const pending = useRef<SpeedAnswer[]>([]);
  const setRight = useRef({ right: 0, asked: 0 });
  const bestFlame = useRef(0);

  const load = useCallback(async () => {
    try {
      await backend.loadTiming();
      const readLadder = async (): Promise<Ladder> => {
        if (subject === 'literacy') {
          const mine = await backend.fetchMyLiteracyLadder();
          return { subject, mine, view: literacyView(mine.facts, mine.focus) };
        }
        const mine = await backend.fetchMyLadder();
        return { subject, mine, view: centuryView(mine.facts, mine.focus, mine.settings) };
      };
      const [mine, ladder] = await Promise.all([backend.fetchMyCentury(), readLadder()]);
      // They swapped subject while this was loading: the other load is on its way.
      if (subjectNow.current !== subject) return;
      setTrouble('');
      setMe(mine);
      setAnswered(mine.today?.answered ?? 0);
      setLadder(ladder);
    } catch (e) {
      if (subjectNow.current === subject) setTrouble(e instanceof Error ? e.message : 'Century Club couldn’t load.');
    }
  }, [backend, subject]);

  useEffect(() => {
    void load();
  }, [load]);

  /** A day row from the server is the truth: the ring jumps to it, and a checkpoint passed gets its moment. */
  const applyDay = useCallback(
    (day: CenturyDay | null, reached: number[], setDone = false) => {
      if (day) setAnswered(day.answered);
      if (reached.length || setDone) setSaves((n) => n + 1);
      if (reached.length) {
        const top = Math.max(...reached);
        // 25 answers open "Training before games", and a daily 100 can open a look in a game: ask again next time.
        forgetTrainingLock();
        if (top >= DAILY_GOAL) resetCenturyDays();
        setCheer(top);
        if (soundOn) playSound(top >= DAILY_GOAL ? 'win' : 'medal');
      }
    },
    [soundOn],
  );

  const flush = useCallback(
    async (seed: string) => {
      const batch = pending.current;
      pending.current = [];
      if (!batch.length) return;
      try {
        const reply = await backend.sendAnswers(seed, batch.map(({ slot, value, ms }) => ({ slot, value, ms })), bestFlame.current);
        applyDay(reply.day, reply.reached, reply.setDone);
      } catch {
        // Not saved: put them back to try again with the next batch.
        pending.current = [...batch, ...pending.current];
      }
    },
    [applyDay, backend],
  );

  const begin = useCallback(
    async (pick: Pick, skill?: string) => {
      setScreen({ kind: 'loading' });
      setTrouble('');
      try {
        const set = await backend.startSet(mode, pick, skill);
        setAnswered((a) => Math.max(a, set.counted));
        setRight.current = { right: 0, asked: 0 };
        setScreen({ kind: 'set', set, skill });
      } catch (e) {
        setTrouble(e instanceof Error ? e.message : 'That set couldn’t start.');
        setScreen({ kind: 'home' });
      }
    },
    [mode, backend],
  );

  const finishSet = useCallback(
    async (set: StartedSet, skill?: string) => {
      if (set.mode === 'speed') await flush(set.seed);
      setScreen({ kind: 'end', set, skill, ...setRight.current });
    },
    [flush],
  );

  const onSpeedAnswer = useCallback(
    (set: StartedSet, a: SpeedAnswer) => {
      pending.current.push(a);
      setRight.current = { right: setRight.current.right + (a.right ? 1 : 0), asked: setRight.current.asked + 1 };
      setFlame((f) => {
        const next = a.right ? f + 1 : 0;
        bestFlame.current = Math.max(bestFlame.current, next);
        return next;
      });
      // Counted at once on the ring (a guess doesn't count); the server's count replaces it when the batch comes back.
      if (a.right || a.ms >= GUESS_MS) setAnswered((n) => Math.min(n + 1, DAILY_MAX));
      if (pending.current.length >= 5) void flush(set.seed);
    },
    [flush],
  );

  const leaveSet = useCallback(
    async (set: StartedSet) => {
      if (set.mode === 'speed') await flush(set.seed);
      setScreen({ kind: 'home' });
      void load();
    },
    [flush, load],
  );

  const full = answered >= DAILY_MAX;

  if (trouble && !me) {
    return (
      <div className="cc-window">
        <HubButtons />
        <div className="cc-column">
          <p className="cc-trouble" role="alert">{trouble}</p>
          <button type="button" className="cc-btn" onClick={() => void load()}>Try again</button>
        </div>
      </div>
    );
  }

  if (!me || !ladder) {
    return (
      <div className="cc-window">
        <p className="cc-loading" role="status">Loading Century Club…</p>
      </div>
    );
  }

  if (!me.on) {
    return (
      <div className="cc-window">
        <HubButtons />
        <div className="cc-column">
          <h1 className="cc-title">Century Club</h1>
          <p className="cc-trouble">Century Club is switched off for your class right now.</p>
        </div>
      </div>
    );
  }

  const { view } = ladder;
  // The ladder on the page is the subject's own, and the server knows the pick.
  const settled = ladder.subject === subject && (subjects?.ready ?? true);
  const mixed = me.today?.literacy ?? 0;
  const shownMode: Mode = screen.kind === 'set' || screen.kind === 'end' ? screen.set.mode : mode;
  return (
    <div className="cc-window" data-mode={shownMode} style={backdrop(shownMode === 'speed' ? 'speed-sky' : 'chill-garden', shownMode === 'speed' ? 'rgba(20, 10, 70, 0.55)' : 'rgba(6, 40, 36, 0.5)')}>
      <div className="cc-sky" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <span key={i} className="cc-rung" style={{ ['--i' as string]: i }} data-lit={answered >= (i + 1) * (DAILY_GOAL / 14) || undefined} />
        ))}
      </div>

      {screen.kind === 'set' && (
        <SetScreen
          set={screen.set}
          send={backend.sendAnswers}
          show={backend.showQuestion}
          answered={answered}
          flame={flame}
          paused={cheer !== null && cheer >= DAILY_GOAL}
          onSpeedAnswer={(a) => onSpeedAnswer(screen.set, a)}
          onChillMarked={(right, day, reached, setDone) => {
            setRight.current = { right: setRight.current.right + (right ? 1 : 0), asked: setRight.current.asked + 1 };
            applyDay(day, reached, setDone);
          }}
          onDone={() => void finishSet(screen.set, screen.skill)}
          onLeave={() => void leaveSet(screen.set)}
        />
      )}

      {screen.kind === 'end' && (
        <div className="cc-column cc-end">
          <Ring answered={answered} size={170} />
          <h2 className="cc-end__title">{screen.right === screen.asked ? 'Perfect set!' : `${screen.right} of ${screen.asked} right`}</h2>
          <p className="cc-end__line">
            {answered >= DAILY_GOAL
              ? answered >= DAILY_MAX
                ? `That's ${DAILY_MAX} today. Legend!`
                : 'Century done! Keep climbing for the Extra mile.'
              : `${DAILY_GOAL - answered} to go to your Century.`}
          </p>
          <div className="cc-end__buttons">
            {!full && (
              <button type="button" className="cc-btn cc-btn--go" onClick={() => void begin(screen.set.pick, screen.skill)} autoFocus>
                Another 10 <span aria-hidden="true">▶</span>
              </button>
            )}
            <button type="button" className="cc-btn" onClick={() => { setScreen({ kind: 'home' }); void load(); }}>
              Change
            </button>
          </div>
        </div>
      )}

      {(screen.kind === 'home' || screen.kind === 'choose' || screen.kind === 'loading') && (
        <>
          <HubButtons />
          <div className="cc-column cc-home">
            <header className="cc-head">
              <h1 className="cc-title">
                Century <span>Club</span>
              </h1>
              <p className="cc-sub">100 ladder questions a day. Let’s climb!</p>
            </header>

            <section className="cc-today" aria-label="Today">
              <Ring answered={answered} />
              <div className="cc-today__side">
                <p className="cc-stat">
                  <span aria-hidden="true">🔥</span> <strong>{me.stats?.streak ?? 0}</strong> school day{me.stats?.streak === 1 ? '' : 's'} in a row
                </p>
                <p className="cc-stat">
                  <span aria-hidden="true">💯</span> <strong>{me.stats?.days_100 ?? 0}</strong> Centur{me.stats?.days_100 === 1 ? 'y' : 'ies'} so far
                </p>
                {mixed > 0 && (
                  <p className="cc-stat">
                    <span aria-hidden="true">📖</span> Today: {(me.today?.answered ?? 0) - mixed} maths, {mixed} literacy
                  </p>
                )}
                <ol className="cc-week" aria-label="This week">
                  {DAY_NAMES.map((name, i) => {
                    const day = me.week[i];
                    const state = day?.done ? 'done' : (day?.answered ?? 0) > 0 ? 'some' : undefined;
                    return (
                      <li key={name} data-state={state}>
                        <span className="cc-week__dot" aria-hidden="true" />
                        {name}
                        <span className="cc-sr">{day?.done ? ': Century' : day?.answered ? `: ${day.answered}` : ''}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            {subjects && (
              <div className="cc-subjects" role="group" aria-label="Subject">
                {(['maths', 'literacy'] as const).map((s) => (
                  <button key={s} type="button" className="cc-btn" aria-pressed={s === subject} disabled={screen.kind === 'loading'} onClick={() => { if (s === subject) return; setScreen({ kind: 'home' }); subjects.pick(s); }}>
                    <span aria-hidden="true">{s === 'maths' ? '🧮' : '📖'}</span> {s === 'maths' ? 'Maths' : 'Literacy'}
                  </button>
                ))}
              </div>
            )}
            {trouble && <p className="cc-trouble" role="alert">{trouble}</p>}
            {(subjects?.failed || (trouble && !settled)) && (
              <p className="cc-trouble">
                We couldn’t get your {subject} questions ready.{' '}
                <button type="button" className="cc-btn cc-btn--small" onClick={() => { subjects?.retry(); void load(); }}>Try again</button>
              </p>
            )}

            {full ? (
              <p className="cc-full">That’s {DAILY_MAX} today: amazing! Come back tomorrow for more.</p>
            ) : screen.kind === 'choose' ? (
              <Chooser view={view} mode={mode} pick={screen.pick} onPick={(skill) => void begin(screen.pick, skill)} onBack={() => setScreen({ kind: 'home' })} />
            ) : (
              <>
                {subject === 'maths' && <div className="cc-modes" role="radiogroup" aria-label="How do you want to practise?">
                  {(['speed', 'chill'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={mode === m}
                      className={`cc-mode cc-mode--${m}`}
                      onClick={() => setMode(m)}
                    >
                      <span className="cc-mode__emoji" aria-hidden="true">{MODE_WORDS[m].emoji}</span>
                      <span className="cc-mode__name">{MODE_WORDS[m].name}</span>
                      <span className="cc-mode__line">{MODE_WORDS[m].line}</span>
                    </button>
                  ))}
                </div>}
                {live && <ChestWaiting watch={saves} />}
                <Picks view={view} mode={mode} busy={screen.kind === 'loading' || !settled} onStep={() => (ladder.subject === 'literacy' && view.step.length > 1 ? setScreen({ kind: 'choose', pick: 'step' }) : void begin('step'))} onChoose={(pick) => setScreen({ kind: 'choose', pick })} />
                {ladder.subject === 'maths' ? <MyLadderPanel ladder={ladder.mine} /> : <MyLiteracyPanel ladder={ladder.mine} />}
              </>
            )}
          </div>
        </>
      )}

      <TrophyWonLine games={['century']} watch={saves || null} off={!live} />
      <AchievementPop games={['century']} watch={saves || null} off={!live} />
      {cheer !== null && <Celebration checkpoint={cheer} answered={answered} onClose={() => setCheer(null)} />}
    </div>
  );
}

/** My own ladder: every step, the ones I've made secure, "You are here" and what's coming (the same path as My maths). */
function MyLadderPanel({ ladder }: { ladder: MyLadder }) {
  const progress = useMemo(() => progressOf(ladder.facts, ladder.focus, ladder.settings), [ladder]);
  const teacherSkills = hasFocus(ladder.focus) && isTeacherFocus(ladder.focus) ? ladder.focus.skills : [];
  return (
    <section className="cc-ladder" aria-label="My ladder">
      <h2 className="cc-ladder__title">🪜 My ladder</h2>
      <LadderPath progress={progress} facts={ladder.facts} teacherSkills={teacherSkills} />
    </section>
  );
}

/** The same for literacy: its ladders side by side, as on the home page. */
function MyLiteracyPanel({ ladder }: { ladder: MyLiteracyLadder }) {
  return (
    <section className="cc-ladder" aria-label="My ladders">
      <h2 className="cc-ladder__title">🪜 My ladders</h2>
      <div className="lit-ladder">
        <LadderLists facts={ladder.facts} />
      </div>
    </section>
  );
}

/** My step, Past steps and Learn something new, each saying what it will ask. */
function Picks({ view, mode, busy, onStep, onChoose }: { view: CenturyView; mode: Mode; busy: boolean; onStep: () => void; onChoose: (pick: 'past' | 'new') => void }) {
  const fits = (c: SkillChoice) => mode === 'chill' || c.timed;
  const step = view.step.filter(fits);
  const past = view.past.filter(fits);
  const next = view.next.filter(fits);
  return (
    <div className="cc-picks">
      <button type="button" className="cc-pick cc-pick--step" disabled={busy || step.length === 0} onClick={onStep}>
        <span className="cc-pick__kind">{view.teacherFocus ? 'My teacher’s focus' : step.length > 1 ? 'My steps' : 'My step'}</span>
        <span className="cc-pick__what">
          {step.length > 1 && step[0].ladder ? (view.teacherFocus ? `${step.length} skills` : `Where you’re up to on ${step.length} ladders`) : step.length ? step.map((c) => c.label).join(', ') : view.step.length ? 'No quick facts here: try Chill & think' : 'You’ve climbed the whole ladder!'}
        </span>
      </button>
      <button type="button" className="cc-pick cc-pick--past" disabled={busy || past.length === 0} onClick={() => onChoose('past')}>
        <span className="cc-pick__kind">
          Past steps
          {/* James, 3 Dec 2026: past steps earn nothing, or kids would just pick the easy stuff. */}
          <span className="cc-pick__note">Practice only: doesn’t count to your 100</span>
        </span>
        <span className="cc-pick__what">{past.length ? `Revise ${past.length} step${past.length === 1 ? '' : 's'} behind you` : 'Nothing behind you yet'}</span>
      </button>
      <button type="button" className="cc-pick cc-pick--new" disabled={busy || next.length === 0} onClick={() => onChoose('new')}>
        <span className="cc-pick__kind">Learn something new <span aria-hidden="true">✨</span></span>
        <span className="cc-pick__what">{next.length ? next[0].label : mode === 'speed' ? 'Nothing quick next: try Chill & think' : 'Nothing new right now'}</span>
      </button>
    </div>
  );
}

const CHOOSER_WORDS: Record<Pick, { label: string; title: string }> = {
  step: { label: 'My steps', title: 'Which one?' },
  past: { label: 'Past steps', title: 'Which step?' },
  new: { label: 'Learn something new', title: 'Try something new' },
};

function Chooser({ view, mode, pick, onPick, onBack }: { view: CenturyView; mode: Mode; pick: Pick; onPick: (skill?: string) => void; onBack: () => void }) {
  const list = view[pick === 'new' ? 'next' : pick].filter((c) => mode === 'chill' || c.timed);
  return (
    <section className="cc-choose" aria-label={CHOOSER_WORDS[pick].label}>
      <div className="cc-choose__head">
        <button type="button" className="cc-btn cc-btn--small" onClick={onBack}>
          <span aria-hidden="true">←</span> Back
        </button>
        <h2>{CHOOSER_WORDS[pick].title}</h2>
      </div>
      {pick !== 'new' && (
        <button type="button" className="cc-chip cc-chip--mix" onClick={() => onPick()}>
          <span aria-hidden="true">🎲</span> {pick === 'past' ? 'Mix my weakest' : 'Mix them all'}
        </button>
      )}
      <div className="cc-chips">
        {list.map((c) => (
          <button key={c.id} type="button" className="cc-chip" onClick={() => onPick(c.id)}>
            {c.ladder && <span className="cc-chip__ladder">{c.ladder}</span>}
            {c.label}
            {c.skipped && <span className="cc-chip__tag">Skipped</span>}
            {pick === 'past' && <span className="cc-chip__bar" style={{ ['--share' as string]: c.share }} aria-hidden="true" />}
          </button>
        ))}
      </div>
      {pick === 'past' && <p className="cc-note">Practice only: past steps don’t count to your 100, your chest or game rewards.</p>}
      {pick === 'new' && <p className="cc-note">{mode === 'chill' ? 'Help me is on every question. Have a go: mistakes are how you learn!' : 'Tip: Chill & think has Help me for new steps.'}</p>}
    </section>
  );
}

/** One set: the header and either the Speed pad or the Chill question box. */
function SetScreen({
  set,
  send,
  show,
  answered,
  flame,
  paused,
  onSpeedAnswer,
  onChillMarked,
  onDone,
  onLeave,
}: {
  set: StartedSet;
  send: CenturyBackend['sendAnswers'];
  show: CenturyBackend['showQuestion'];
  answered: number;
  flame: number;
  paused: boolean;
  onSpeedAnswer: (a: SpeedAnswer) => void;
  onChillMarked: (right: boolean, day: CenturyDay | null, reached: number[], setDone: boolean) => void;
  onDone: () => void;
  onLeave: () => void;
}) {
  const [at, setAt] = useState(0);
  const q = set.questions[at];
  const shown = useMemo(() => (q ? ({ ...q, id: q.slot } as ShownQuestion) : null), [q]);
  const skillWords = set.skills.length > 2 ? (set.pick === 'past' ? 'Mixed past steps' : 'Mixed steps') : focusSkillNames(set.skills);
  // Literacy uses the box over the page, as in the games: it fits long texts and pictures to the screen.
  const literacy = isLiteracySet(set.skills);
  return (
    <div className="cc-set">
      <header className="cc-set__bar">
        <button type="button" className="cc-btn cc-btn--glass" onClick={onLeave} aria-label="Stop this set">
          <span aria-hidden="true">✕</span>
        </button>
        <span className="cc-set__mode">{MODE_WORDS[set.mode].emoji} {MODE_WORDS[set.mode].name}</span>
        <span className="cc-set__skill">{skillWords}</span>
        <Ring answered={answered} size={58} label={false} />
        <span className="cc-set__count">{answered}<small>/100</small></span>
      </header>
      {set.mode === 'speed' ? (
        <SpeedSet set={set} flame={flame} paused={paused} onAnswer={onSpeedAnswer} onDone={onDone} />
      ) : (
        shown && (
          <div className="cc-chill">
            <QuestionModal
              key={literacy ? 'literacy' : q.slot}
              inline={!literacy}
              question={shown}
              title={`Question ${at + 1} of ${set.questions.length}`}
              {...(literacy ? { note: `${answered} of ${DAILY_GOAL} today`, onClose: onLeave, closeLabel: 'Stop', onShowMe: () => show(set.seed, q.slot) } : {})}
              spot="century-chill"
              closeIsSkip={false}
              onSubmit={async (value, ms) => {
                const reply = await send(set.seed, [{ slot: q.slot, value, ms }], 0);
                const r = reply.results[0];
                onChillMarked(r?.right === true, reply.day, reply.reached, reply.setDone);
                return { correct: r?.right === true, fact: factLine(q.parts, r?.answer ?? null), boxBefore: 0, boxAfter: 0, ...(r ? { answer: r.answer } : {}), ...(r?.end ? { end: r.end } : {}) };
              }}
              onDone={() => (at + 1 >= set.questions.length ? onDone() : setAt(at + 1))}
            />
          </div>
        )
      )}
    </div>
  );
}
