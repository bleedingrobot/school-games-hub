/**
 * Disc Dogs (docs/DISCDOGS-PLAN.md): the whole game screen. The frisbee game (BillBaggs' MIT Disc Dogs, LittleJS, plain
 * scripts in public/discdogs/) runs in a full-window frame on the same site. This page owns everything that counts: the
 * maths questions (the server makes them from the pupil's own focus and marks them, way A) and the pupil's save. The
 * frame and this page talk by postMessage (public/discdogs/hub.js):
 *
 * - Point bonus (`bonus`): the game asks after each point your dogs score (if the match goes on); right gives every
 *   dog speed bones at the next kickoff.
 * - Pre-match treat (`treat`): a gold offer on the matchup screen, once a match; right starts it with Zoomies ready.
 * - Rematch (`rematch`): the game asks after a lost cup match, once a round; this page offers it big and gold first,
 *   and a right answer plays that match again.
 * - New disc (`disc`): the Discs picker; right unlocks that disc design.
 *
 * The save: the game keeps its progress in localStorage under `zoomies`. Before the frame opens, this page clears those
 * keys and writes the pupil's own save from the server (so two pupils on one iPad never share progress); when the game
 * says its save changed, this page saves the keys for the pupil, and again on the way out.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, REWARD, VISIT_QUESTIONS, isActivity, type Activity } from '../../../shared/discdogs/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { DiscDogsError, type DiscDogsBackend, type LoadReply, type VisitReply } from './backend';
import { DISCS, ownDisc, ownedDiscs, pickDisc, pickedDisc, type Disc } from './discs';
import { Goals } from './Goals';
import {
  GUIDE, GUIDE_DONE, OPENING, REMATCH_LINE, REMATCH_TITLE, SAY_VISIT_DONE, TREAT_OFFER, TREAT_OFFER_LINE, TREAT_OR, VOICE_FOLDER,
  visitDone, visitLine,
} from './words';
import './discdogs.css';

/** The painted home card behind "Opening Disc Dogs…" (docs/discdogs-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/discdogs.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** The game's own page (public/discdogs/). */
const FRAME_URL = `${import.meta.env.BASE_URL}discdogs/index.html`;
/** Every key the game keeps in localStorage starts with this. */
const PREFIX = 'zoomies';
/** The longest wait between saves while the game keeps changing its save. */
const SAVE_GAP_MS = 20_000;
/** The game's cup screens, where the hub's buttons show. */
const CUP_SCREENS = ['title', 'table', 'matchup', 'champions', 'final'];

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The game's localStorage keys, as one JSON text for the server. */
export function readGameKeys(storage: Storage): string {
  const out: Record<string, string> = {};
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && k.startsWith(PREFIX)) out[k] = storage.getItem(k) ?? '';
  }
  return JSON.stringify(out);
}

/** Clears the game's keys and writes these instead (a pupil's own save, or nothing for a new pupil). */
export function writeGameKeys(storage: Storage, text: string | null): void {
  const old: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && k.startsWith(PREFIX)) old.push(k);
  }
  for (const k of old) storage.removeItem(k);
  let keys: Record<string, unknown> = {};
  try {
    const parsed: unknown = text ? JSON.parse(text) : {};
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) keys = parsed as Record<string, unknown>;
  } catch {
    keys = {};
  }
  for (const [k, v] of Object.entries(keys)) if (k.startsWith(PREFIX) && typeof v === 'string') storage.setItem(k, v);
}

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** A little drawn disc for the picker (the game draws the same designs in pixels). */
function DiscPicture({ disc, size = 46 }: { disc: Disc; size?: number }) {
  const stripes = ['#ff5a4a', '#ffa83a', '#ffe14a', '#6fd23a', '#2f8cff', '#9a5cff'];
  return (
    <svg width={size} height={size * 0.6} viewBox="0 0 40 24" aria-hidden="true" className={disc.look === 'glow' ? 'dd-disc--glow' : undefined}>
      <ellipse cx="20" cy="14" rx="18" ry="8" fill="#000" opacity="0.25" />
      <ellipse cx="20" cy="12" rx="18" ry="8" fill={disc.main} />
      <ellipse cx="20" cy="11" rx="12" ry="4.5" fill="none" stroke={disc.light} strokeWidth="1.5" opacity="0.8" />
      {disc.look === 'rainbow' && stripes.map((c, i) => <rect key={c} x={9 + i * 4} y="9" width="4" height="3" fill={c} />)}
      {disc.look === 'stripe' && <path d="M8 11 h6 M17 11 h6 M26 11 h6" stroke={disc.light} strokeWidth="2.5" />}
      {!disc.look && <rect x="14" y="9" width="12" height="2" rx="1" fill={disc.light} />}
      {disc.look === 'glow' && <rect x="14" y="9" width="12" height="2" rx="1" fill={disc.light} />}
    </svg>
  );
}

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function DiscDogsGame({ backend, trial = false }: { backend: DiscDogsBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [goals, setGoals] = useState(false);
  const [discs, setDiscs] = useState(false);
  const [discTick, setDiscTick] = useState(0);
  const [gameUp, setGameUp] = useState(false);
  const [screen, setScreen] = useState('title');
  const [treatOpen, setTreatOpen] = useState(false);
  const [rematchId, setRematchId] = useState<number | null>(null);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn, setSoundOn } = useSound();
  const frame = useRef<HTMLIFrameElement>(null);

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const lastSaved = useRef<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const lastSaveAt = useRef(0);

  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      setAnswered(data.visit?.answered ?? 0);
      const text = typeof data.stash?.text === 'string' ? data.stash.text : null;
      writeGameKeys(window.localStorage, text);
      lastSaved.current = readGameKeys(window.localStorage);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof DiscDogsError ? e.message : 'Disc Dogs couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  /** Saves the game's keys now, if they changed: one save at a time, in order; a clash takes the version kept and saves again. */
  const saveNow = useCallback(() => {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const text = readGameKeys(window.localStorage);
    if (text === lastSaved.current) return;
    lastSaved.current = text;
    lastSaveAt.current = Date.now();
    saving.current = saving.current.then(async () => {
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await backend.save(version.current, { text });
          version.current = r.version;
          if (r.ok) return;
        } catch {
          lastSaved.current = null; // Not saved this time: the next change (or leaving) saves everything again.
          return;
        }
      }
    });
  }, [backend]);

  /** The game said its save changed: save soon (straight away if the last save was long enough ago). */
  const saveSoon = useCallback(() => {
    if (saveTimer.current !== null) return;
    const wait = Math.max(0, SAVE_GAP_MS - (Date.now() - lastSaveAt.current));
    saveTimer.current = window.setTimeout(() => {
      saveTimer.current = null;
      saveNow();
    }, wait);
  }, [saveNow]);

  // Leaving the game (the hub, another tab, the iPad asleep): save now. Leaving the page also clears the keys, so the
  // next pupil on this device starts from their own save.
  useEffect(() => {
    if (status.kind !== 'ready') return;
    const hidden = () => { if (document.hidden) saveNow(); };
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', saveNow);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', saveNow);
      saveNow();
      void saving.current.then(() => writeGameKeys(window.localStorage, null));
    };
  }, [status.kind, saveNow]);

  const post = useCallback((m: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage({ dd: 1, ...m }, window.location.origin);
  }, []);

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
        flash(e instanceof DiscDogsError ? e.message : 'Disc Dogs couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      post({ type: 'pause', on: true });
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash, post],
  );

  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    post({ type: 'pause', on: false });
    frame.current?.focus();
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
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
      if (r.finished) {
        visit.current = null;
        setAnswered(0);
        flash(visitDone(r.points));
        if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
      }
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: REWARD[a.activity] } : {}),
      };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof DiscDogsError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- messages from the game

  useEffect(() => {
    if (status.kind !== 'ready') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { dd?: number; type?: string; id?: number; kind?: string; screen?: string; on?: boolean; full?: boolean } | null;
      if (!m || m.dd !== 1) return;
      if (m.type === 'ready') {
        setGameUp(true);
        // Today's matches (null: no limit) and today's NZ date, which the game counts its matches against.
        post({ type: 'limit', matches: status.data.matches ?? null, today: status.data.today ?? null });
      }
      else if (m.type === 'dirty') saveSoon();
      else if (m.type === 'screen' && typeof m.screen === 'string') {
        setScreen(m.screen);
        // A treat is on offer once on each matchup screen.
        setTreatOpen(m.screen === 'matchup' && m.full !== true);
      } else if (m.type === 'sound') setSoundOn(m.on === true);
      else if (m.type === 'ask' && typeof m.id === 'number' && isActivity(m.kind)) {
        const id = m.id;
        // A rematch is offered first (big and gold, with a small No thanks); the game waits on the answer either way.
        if (m.kind === 'rematch') setRematchId(id);
        else void ask(m.kind).then((right) => post({ type: 'answer', id, right }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [status, ask, post, saveSoon, setSoundOn]);

  const takeTreat = () => {
    setTreatOpen(false);
    void ask('treat').then((right) => { if (right) post({ type: 'treat' }); });
  };

  const answerRematch = (want: boolean) => {
    const id = rematchId;
    setRematchId(null);
    if (id === null) return;
    if (!want) post({ type: 'answer', id, right: false });
    else void ask('rematch').then((right) => post({ type: 'answer', id, right }));
  };

  // ---------------------------------------------------------------- discs

  const chooseDisc = (id: string) => {
    pickDisc(window.localStorage, id);
    post({ type: 'disc' });
    setDiscTick((t) => t + 1);
    saveSoon();
  };
  const unlockDisc = (id: string) => {
    setDiscs(false);
    void ask('disc').then((right) => {
      if (right) {
        ownDisc(window.localStorage, id);
        chooseDisc(id);
      }
      setDiscs(true);
    });
  };

  // ---------------------------------------------------------------- the guide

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

  // While a card covers the game, the game waits.
  const covered = guide !== null || goals || discs;
  useEffect(() => {
    if (gameUp && !asking) post({ type: 'pause', on: covered });
  }, [covered, gameUp, asking, post]);

  // The hub's sound switch is the game's too.
  useEffect(() => {
    if (gameUp) post({ type: 'sound', on: soundOn });
  }, [gameUp, soundOn, post]);

  const ready = status.kind === 'ready';
  const onCupScreen = CUP_SCREENS.includes(screen);
  const owned = discs ? ownedDiscs(window.localStorage) : [];
  const picked = discs ? pickedDisc(window.localStorage) : 'classic';
  void discTick;

  return (
    <div className="dd-window">
      {ready && <iframe ref={frame} className="dd-frame" title="Disc Dogs" src={FRAME_URL} allow="autoplay; fullscreen" />}
      {ready && <TurnPhoneCard want="landscape" game="discdogs" />}
      {(!ready || !gameUp) && (
        <div className="dd-cover dd-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="dd-card" role="status">
            <h1 className="dd-logo">Disc Dogs</h1>
            {(status.kind === 'loading' || (ready && !gameUp)) && <p>{OPENING}</p>}
            {(status.kind === 'loading' || (ready && !gameUp)) && <p className="dd-wait">Opening Disc Dogs…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Disc Dogs off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="dd-hbtn dd-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="dd-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && gameUp && onCupScreen && !asking && !covered && rematchId === null && (
        <>
          <span className="dd-visit" aria-label={visitLine(answered)}>
            <span className="dd-visit__words">{visitLine(answered)}</span>
            <span className="dd-dots" aria-hidden="true">
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => <i key={i} className={i < answered ? 'dd-dot dd-dot--on' : 'dd-dot'} />)}
            </span>
          </span>
          <div className="dd-hubbtns">
            <a className="dd-hbtn" href="#/" aria-label="Back to the hub"><span aria-hidden="true">⌂</span><span className="dd-hbtn__word">Hub</span></a>
            <button type="button" className="dd-hbtn" onClick={() => setGuide(0)}><span aria-hidden="true">❓</span><span className="dd-hbtn__word">How to play</span></button>
            <button type="button" className="dd-hbtn" onClick={() => setDiscs(true)}><span aria-hidden="true">🥏</span><span className="dd-hbtn__word">Discs</span></button>
            <button type="button" className="dd-hbtn" onClick={() => setGoals(true)}><span aria-hidden="true">🎯</span><span className="dd-hbtn__word">Goals</span></button>
          </div>
        </>
      )}

      {ready && gameUp && screen === 'matchup' && treatOpen && !asking && !covered && (
        <div className="dd-treat">
          <button type="button" className="double-offer" onClick={takeTreat}>
            <span aria-hidden="true">🍖</span>
            <span>{TREAT_OFFER}<small>{TREAT_OFFER_LINE}</small></span>
          </button>
          <span className="dd-treat__or">{TREAT_OR}</span>
        </div>
      )}

      {rematchId !== null && !asking && (
        <div className="dd-cover dd-cover--soft">
          <div className="dd-card dd-rematch" role="dialog" aria-modal="true" aria-labelledby="dd-rematch-title">
            <h2 id="dd-rematch-title">{REMATCH_TITLE}</h2>
            <p>{REMATCH_LINE}</p>
            <button type="button" className="double-offer" onClick={() => answerRematch(true)} autoFocus>
              <span aria-hidden="true">🔁</span>
              <span>Rematch!<small>One maths question</small></span>
            </button>
            <div className="dd-card__btns dd-card__btns--centre">
              <button type="button" className="dd-hbtn double-skip" onClick={() => answerRematch(false)}>No thanks</button>
            </div>
          </div>
        </div>
      )}

      {ready && earnKey !== null && !asking && (
        <div className="dd-earn">
          <AchievementPop games={['discdogs']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['discdogs']} watch={earnKey} off={trial} />
        </div>
      )}

      {toast && <div className="dd-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="discdogs"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {discs && !asking && (
        <div className="dd-cover dd-cover--soft" onClick={() => setDiscs(false)}>
          <div className="dd-card dd-discs" role="dialog" aria-modal="true" aria-labelledby="dd-discs-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="dd-discs-title">Discs</h2>
            <p className="dd-goals__sub">Pick the disc your dogs throw. Each new disc needs one right maths answer.</p>
            <ul className="dd-discs__list">
              {DISCS.map((d) => {
                const have = owned.includes(d.id);
                const on = picked === d.id;
                return (
                  <li key={d.id} className={`dd-discs__item${on ? ' dd-discs__item--on' : ''}`}>
                    <DiscPicture disc={d} />
                    <b>{d.name}</b>
                    {on ? (
                      <span className="dd-discs__using">Using ✓</span>
                    ) : have ? (
                      <button type="button" className="dd-hbtn" onClick={() => chooseDisc(d.id)}>Use</button>
                    ) : (
                      <button type="button" className="dd-hbtn dd-hbtn--main" onClick={() => unlockDisc(d.id)}>🔒 Unlock</button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="dd-card__btns">
              <button type="button" className="dd-hbtn dd-hbtn--main" onClick={() => setDiscs(false)} autoFocus>Close</button>
            </div>
          </div>
        </div>
      )}
      {guide !== null && (
        <div className="dd-cover dd-cover--soft">
          <div className="dd-card dd-guide" role="dialog" aria-modal="true" aria-labelledby="dd-guide-title">
            <p className="dd-guide__count">{guide + 1} of {GUIDE.length}</p>
            <p className="dd-guide__icon" aria-hidden="true">{GUIDE[guide].icon}</p>
            <h2 id="dd-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="dd-card__btns">
              <button type="button" className="dd-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="dd-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="dd-hbtn dd-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s play!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
    </div>
  );
}
