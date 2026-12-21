/**
 * Claw Machine (docs/CLAW-PLAN.md): the whole game screen. The 3D claw machine (./machine, ported from neciszhang's MIT
 * claw3d) runs full window. The server keeps the play coins and the toy album: each go spends a coin and each catch is
 * counted there. Three maths moments sit on top: a coin top-up (when the coins run out, or any time from Get coins), a
 * Super grip before a drop, and a double-stars offer after a catch. Each shows the next question of the coin crate in the
 * shared question pop-up; the server made it from the pupil's own focus and marks it (way A).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CRATE_QUESTIONS, MACHINES, TOYS, MOMENT_LINE, MOMENT_TITLE, everydayKinds, legendaryIn, machineOpen, visitorOn, type Activity, type MachineId } from '../../../shared/claw/config';
import { nzToday } from './machine/config/gameConfig';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import type { Tallies } from '../../../shared/claw/server';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { ClawError, type ClawBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import ClawApp from './machine/ClawApp';
import { HubPartsContext, type HubParts } from './machine/hubParts';
import { bridge, useGameStore } from './machine/store/gameStore';
import { refs } from './machine/store/refs';
import { sound } from './machine/audio/soundManager';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_CRATE_DONE, SAY_DOUBLE, VOICE_FOLDER, crateDone, crateLine } from './words';
import './claw.css';

/** The painted home card behind "Opening the Claw Machine…" (docs/claw-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/claw-small.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

const REWARD: Record<Activity, string> = { coins: 'Coins added!', grip: 'Super grip on! This toy can’t slip.', double: 'Stars doubled!' };

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** The machine can change only with no coin in it (a paid go is never lost). */
const SWITCH_OK = new Set(['COIN', 'UNPAID', 'RESULT', 'BOOT', 'COMPLETED']);

/** The four machines: open ones to pick, locked ones with what opens them, today's legendaries and this week's visitor. */
function Machines({ current, album, busy, onPick, onClose }: {
  current: MachineId;
  album: Partial<Record<string, number>>;
  busy: boolean;
  onPick: (m: MachineId) => void;
  onClose: () => void;
}) {
  const day = nzToday();
  const kinds = everydayKinds(album);
  const visitor = visitorOn(day);
  return (
    <div className="clg-cover clg-cover--soft" onClick={onClose}>
      <div className="clg-card clg-machines" role="dialog" aria-modal="true" aria-labelledby="clg-machines-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="clg-machines-title">Claw machines</h2>
        <p className="clg-machines__visitor">
          🎟️ This week’s visitor: <b>{visitor.toy.name}</b> ({visitor.daysLeft === 1 ? 'last day today!' : `leaves in ${visitor.daysLeft} days`})
        </p>
        <ul>
          {MACHINES.map((m) => {
            const open = kinds >= m.unlock;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  className={`clg-machine${m.id === current ? ' clg-machine--on' : ''}`}
                  disabled={!open || busy}
                  onClick={() => onPick(m.id)}
                >
                  <span className="clg-machine__emoji" aria-hidden="true">{open ? m.emoji : '🔒'}</span>
                  <span className="clg-machine__words">
                    <b>{m.name}</b>
                    <small>
                      {!open
                        ? `Opens when you have ${m.unlock} different toys (you have ${kinds})`
                        : legendaryIn(m.id, day)
                          ? '✨ A legendary toy might be in here today!'
                          : m.id === current ? 'Playing now' : 'Open'}
                    </small>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {busy && <p className="clg-machines__note">Finish this go first, then you can change machines.</p>}
        <div className="clg-card__btns">
          <button type="button" className="clg-hbtn clg-hbtn--main" onClick={onClose} autoFocus>Close</button>
        </div>
      </div>
    </div>
  );
}

const progressOf = (t: Tallies) => ({ stars: t.stars, collection: { ...t.album } });

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function ClawGame({ backend, trial = false }: { backend: ClawBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [picker, setPicker] = useState(false);
  const [gripOn, setGripOn] = useState(false);
  /** The go (by its number) whose double-stars offer is settled: taken, answered or skipped. */
  const [offerDone, setOfferDone] = useState(-1);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const firstTime = useRef(false);
  const { soundOn, setSoundOn } = useSound();
  const machine = useGameStore((s) => s.status);
  const attempts = useGameStore((s) => s.attempts);
  const wonType = useGameStore((s) => s.resultInfo?.wonType);
  const bookOpen = useGameStore((s) => s.overlay === 'album');
  const current = useGameStore((s) => s.machine);
  const album = useGameStore((s) => s.progress.collection) as Partial<Record<string, number>>;
  const openKinds = everydayKinds(album);
  const wonKinds = TOYS.filter((toy) => (album[toy.key] ?? 0) > 0).length;
  const lastOpen = useRef<number | null>(null);

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const marked = useRef(false);

  // A fresh machine each time the game opens (the machine's store outlives this screen).
  useEffect(() => {
    useGameStore.getState().resetForVisit();
    return () => {
      bridge.current = null;
      sound.stopMusic();
      stopSpeaking();
    };
  }, []);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  const take = useCallback((t: Tallies) => {
    const st = useGameStore.getState();
    st.setCoins(t.coins);
    st.setProgress(progressOf(t));
  }, []);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      visit.current = data.visit;
      setAnswered(data.visit?.answered ?? 0);
      take(data.tallies);
      firstTime.current = data.tallies.grabs === 0 && data.tallies.visits === 0;
      setStatus({ kind: 'ready', data });
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof ClawError ? e.message : 'The Claw Machine couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend, take]);
  useEffect(() => void load(), [load]);

  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);

  const ask = useCallback(
    async (activity: Activity): Promise<boolean> => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
        }
      } catch (e) {
        flash(e instanceof ClawError ? e.message : 'The Claw Machine couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      useGameStore.getState().openOverlay('hub');
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  // What the machine asks of the server: a coin for each go, and each catch for the album.
  useEffect(() => {
    bridge.current = {
      async spend() {
        try {
          return (await backend.spend()).coins;
        } catch (e) {
          if (e instanceof ClawError && e.code === 'broke') {
            useGameStore.getState().setCoins(0);
            void ask('coins');
          } else flash(e instanceof ClawError ? e.message : 'The coin didn’t go in. Check the internet and try again.');
          return null;
        }
      },
      caught(toy) {
        void backend.caught(toy).then((r) => {
          take(r.tallies);
          setEarnKey((k) => (k ?? 0) + 1);
        }).catch(() => flash('That toy couldn’t be saved to your Toy Book. Check the internet.'));
      },
    };
  }, [backend, ask, flash, take]);

  // The welcome guide on a first visit, once the machine is showing.
  const machineReady = !['BOOT', 'LOADING'].includes(machine);
  useEffect(() => {
    if (status.kind === 'ready' && machineReady && firstTime.current) {
      firstTime.current = false;
      setGuide(0);
    }
  }, [status.kind, machineReady]);

  // A new machine opening is news.
  useEffect(() => {
    if (status.kind !== 'ready') return;
    const before = lastOpen.current;
    lastOpen.current = openKinds;
    if (before === null) return;
    const opened = MACHINES.find((m) => m.unlock > before && m.unlock <= openKinds);
    if (opened) flash(`${opened.emoji} ${opened.name} is open! Tap 🏬 Machines to play it.`);
  }, [openKinds, status.kind, flash]);

  // A machine that isn't open (a saved choice from another login) falls back to the first one.
  useEffect(() => {
    if (status.kind === 'ready' && !machineOpen(current, album)) useGameStore.getState().setMachine('bush');
  }, [status.kind, current, album]);

  // Super grip lasts one go: the machine clears it when the go ends.
  useEffect(() => setGripOn(refs.superGrip), [machine]);

  useEffect(() => {
    useGameStore.getState().updateSettings({ sfx: soundOn });
  }, [soundOn]);
  useEffect(() => {
    const st = useGameStore.getState();
    const covered = guide !== null || help || goals || picker;
    if (covered && st.overlay === 'none') st.openOverlay('hub');
    else if (!covered && !asking && st.overlay === 'hub') st.closeOverlay();
  }, [guide, help, goals, picker, asking]);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    if (useGameStore.getState().overlay === 'hub' && guide === null && !help && !goals && !picker) useGameStore.getState().closeOverlay();
    resolve?.(right);
  }

  async function mark(a: Asking, value: number, ms: number): Promise<MarkedAnswer> {
    try {
      const r = await backend.answer(a.seed, a.question.slot, value, ms, a.activity);
      const v = visit.current;
      if (!r.again) marked.current = true;
      if (v && v.seed === a.seed && !r.again) {
        v.answered = a.question.slot + 1;
        setAnswered(v.answered);
      }
      const st = useGameStore.getState();
      st.setCoins(r.coins);
      st.setProgress({ ...st.progress, stars: r.stars });
      if (r.finished) {
        visit.current = null;
        setAnswered(0);
        flash(crateDone(r.points));
        if (soundOn) speak(SAY_CRATE_DONE, VOICE_FOLDER);
      }
      const reward = r.correct ? REWARD[a.activity] : a.activity === 'coins' ? 'Here’s 1 coin to keep going.' : undefined;
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(reward ? { reward } : {}),
      };
    } catch (e) {
      // Not marked (the crate moved on, or no internet): it counts as not right, and a fresh crate is fetched next time.
      if (e instanceof ClawError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  async function superGrip() {
    if (asking || gripOn) return;
    const right = await ask('grip');
    if (right) {
      refs.superGrip = true;
      setGripOn(true);
    }
  }

  async function doubleStars() {
    if (asking) return;
    setOfferDone(attempts);
    await ask('double');
  }

  const offerUp = machine === 'RESULT' && !!wonType && offerDone !== attempts;
  useEffect(() => {
    if (offerUp && soundOn) speak(SAY_DOUBLE, VOICE_FOLDER);
  }, [offerUp, soundOn]);

  const guideNext = () => {
    if (guide === null) return;
    if (guide >= GUIDE.length - 1) {
      setGuide(null);
      if (soundOn) speak(GUIDE_DONE, VOICE_FOLDER);
    } else setGuide(guide + 1);
  };
  useEffect(() => {
    if (guide !== null && soundOn) speak(GUIDE[guide].say, VOICE_FOLDER);
  }, [guide, soundOn]);

  const parts = useMemo<HubParts>(() => ({
    outOfCoins: () => void ask('coins'),
    holdResultButtons: offerUp,
    resultExtra: offerUp ? (
      <div className="clg-offer">
        <button type="button" className="double-offer" onClick={() => void doubleStars()} autoFocus>
          ⭐ Double the stars!
        </button>
        <button type="button" className="double-skip" onClick={() => setOfferDone(attempts)}>No thanks</button>
      </div>
    ) : null,
    startExtra: gripOn ? (
      <span className="clg-grip clg-grip--on" role="status">💪 Super grip on!</span>
    ) : (
      <button type="button" className="clg-grip" onClick={() => void superGrip()} disabled={!!asking}>
        💪 Super grip
      </button>
    ),
    topButtons: (
      <>
        <a className="clw-icon-btn" href="#/" aria-label="Back to the hub">⌂<i className="clw-btn-label">Hub</i></a>
        <button type="button" className="clw-icon-btn clg-book-btn" onClick={() => useGameStore.getState().openOverlay('album')} aria-label={`Toy Book: ${wonKinds} of ${TOYS.length} toys won`}>
          <span>📖 {wonKinds}/{TOYS.length}</span><i className="clw-btn-label">Toy Book</i>
        </button>
        <button type="button" className="clw-icon-btn" onClick={() => setPicker(true)} aria-label="Machines">
          {MACHINES.find((m) => m.id === current)?.emoji ?? '🏬'}<i className="clw-btn-label">Machines</i>
        </button>
        <button type="button" className="clw-icon-btn" onClick={() => setGoals(true)} aria-label="Goals">🏆<i className="clw-btn-label">Goals</i></button>
        <button type="button" className="clw-icon-btn" onClick={() => setHelp(true)} aria-label="How to play">?<i className="clw-btn-label">Help</i></button>
        <button type="button" className="clw-icon-btn" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)} aria-label="Sound">
          {soundOn ? '🔊' : '🔇'}<i className="clw-btn-label">Sound</i>
        </button>
        <PhoneFullScreenButton className="clw-icon-btn" />
      </>
    ),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [ask, offerUp, attempts, gripOn, asking, soundOn, setSoundOn, current, wonKinds]);

  const ready = status.kind === 'ready';
  const showCover = !ready || !machineReady;

  return (
    <div className="clg-window">
      {ready && (
        <HubPartsContext.Provider value={parts}>
          <ClawApp />
        </HubPartsContext.Provider>
      )}
      {showCover && (
        <div className="clg-cover clg-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="clg-card" role="status">
            {status.kind === 'loading' && <p>Opening the Claw Machine…</p>}
            {ready && <p>Switching on the machine…</p>}
            {status.kind === 'off' && <p>Your teacher has turned the Claw Machine off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="clg-hbtn clg-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="clg-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && machineReady && (
        <>
          {!bookOpen && <span className="clg-crate" aria-label={crateLine(answered)}>
            {Array.from({ length: CRATE_QUESTIONS }, (_, i) => (
              <span key={i} className={`clg-dot ${i < answered ? 'clg-dot--done' : ''}`} aria-hidden="true" />
            ))}
            <span className="clg-crate__words">{crateLine(answered)}</span>
          </span>}
          {toast && <p className="clg-toast" role="status">{toast}</p>}
          <AchievementPop games={['claw']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['claw']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="claw"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="clg-cover clg-cover--soft">
          <div className="clg-card clg-guide" role="dialog" aria-modal="true" aria-labelledby="clg-guide-title">
            <p className="clg-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="clg-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="clg-card__btns">
              <button type="button" className="clg-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="clg-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="clg-hbtn clg-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {picker && (
        <Machines
          current={current}
          album={album}
          busy={!SWITCH_OK.has(machine)}
          onPick={(m) => {
            setPicker(false);
            if (m !== current) useGameStore.getState().setMachine(m);
          }}
          onClose={() => setPicker(false)}
        />
      )}
      {goals && (
        <Goals
          load={loadTallies}
          onClose={() => setGoals(false)}
          onBook={() => {
            setGoals(false);
            useGameStore.getState().openOverlay('album');
          }}
        />
      )}
      {help && (
        <div className="clg-cover clg-cover--soft" onClick={() => setHelp(false)}>
          <div className="clg-card clg-help" role="dialog" aria-modal="true" aria-labelledby="clg-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="clg-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="clg-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="clg-card__btns">
              <button type="button" className="clg-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="clg-hbtn clg-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="clg-credit">Based on Claw Machine 3D by Necis (MIT licence), github.com/neciszhang/claw3d: the machine, its physics and screens. The toys and the claw are made for Games Hub. Physics by Rapier (Apache 2.0), drawn with three.js and react-three-fiber (MIT). Magic words in Dancing Script (SIL Open Font Licence).</p>
          </div>
        </div>
      )}
    </div>
  );
}
