/**
 * Block City Pizza Dash (docs/PIZZA-PLAN.md): the whole game screen. The city (Trevor Banks's MIT Block City Pizza Dash with the hub's
 * shifts round it, built from ./city into public/pizza/ by scripts/pizza-city.mjs) runs in a full-window frame on
 * the same site. This page owns everything that counts: the maths questions (the server makes them from the pupil's own
 * focus and marks them, way A), the count of finished drives and the pupil's save. The frame and this page talk by
 * postMessage (city/js/hub.js):
 *
 * - Turbos (`turbo`): a gold button, once a drive; right gives three turbo boosts.
 * - Second chance (`rescue`): when the clock runs out or a rival is about to win, once a drive; right gives more time, or the
 *   rival a flat tyre.
 * - Gold star (`star`): after a won shift; right gives the third star.
 * - New kart (`kart`): the first pick of a kart the pupil has the stars for; right wins it.
 *
 * The save: the game keeps its progress in localStorage under `pizza.`. Before the frame opens, this page clears those keys
 * and writes the pupil's own save from the server (so two pupils on one iPad never share progress); when the game says
 * its save changed, this page saves the keys for the pupil, and again on the way out.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, REWARD, VISIT_QUESTIONS, isActivity, type Activity } from '../../../shared/pizza/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { PizzaError, type LoadReply, type PizzaBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { GUIDE, GUIDE_DONE, HELLOS, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './pizza.css';

/** The painted home card behind "Opening Block City Pizza Dash…" (docs/pizza-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/pizza.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** The game's own page (public/pizza/, built from ./city). */
const CITY_URL = `${import.meta.env.BASE_URL}pizza/index.html`;
/** Every key the game keeps in localStorage starts with this. */
const PREFIX = 'pizza.';
/** The longest wait between saves while the game keeps changing its save. */
const SAVE_GAP_MS = 20_000;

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

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function PizzaGame({ backend, trial = false }: { backend: PizzaBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [goals, setGoals] = useState(false);
  const [gameUp, setGameUp] = useState(false);
  const [playing, setPlaying] = useState(false);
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
      if (!data.stash && data.tallies.finishes === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof PizzaError ? e.message : 'Block City Pizza Dash couldn’t be reached. Check the internet and try again.' });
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
    frame.current?.contentWindow?.postMessage({ pizza: 1, ...m }, window.location.origin);
  }, []);

  // The maths the game can open by itself closes with "Not now"; `closed` tells the game to keep its gold button.
  const closed = useRef(false);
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
        flash(e instanceof PizzaError ? e.message : 'Block City Pizza Dash couldn’t get a question. Try again in a moment.');
        closed.current = true;
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) { closed.current = true; return false; }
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
      if (e instanceof PizzaError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- messages from the game

  useEffect(() => {
    if (status.kind !== 'ready') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { pizza?: number; type?: string; id?: number; kind?: string; playing?: boolean; on?: boolean; text?: string } | null;
      if (!m || m.pizza !== 1) return;
      if (m.type === 'ready') setGameUp(true);
      else if (m.type === 'dirty') saveSoon();
      else if (m.type === 'phase') setPlaying(m.playing === true);
      else if (m.type === 'home') window.location.hash = '#/';
      else if (m.type === 'goals') setGoals(true);
      else if (m.type === 'sound') setSoundOn(m.on === true);
      else if (m.type === 'say' && soundOn && HELLOS.includes(m.text ?? '')) speak(m.text ?? '', VOICE_FOLDER);
      else if (m.type === 'finish') {
        saveNow();
        // Not counted this time (no internet): the drive still happened.
        void backend.finish().then((r) => { if (r.counted) setEarnKey((k) => (k ?? 0) + 1); }).catch(() => {});
      }
      else if (m.type === 'ask' && typeof m.id === 'number' && isActivity(m.kind)) {
        const id = m.id;
        closed.current = false;
        void ask(m.kind).then((right) => post({ type: 'answer', id, right, closed: closed.current }));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [status.kind, ask, post, saveSoon, saveNow, setSoundOn, soundOn, backend]);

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

  // While a card covers the game, the city waits.
  const covered = guide !== null || goals;
  useEffect(() => {
    if (gameUp && !asking) post({ type: 'pause', on: covered });
  }, [covered, gameUp, asking, post]);

  // The hub's sound switch is the game's too.
  useEffect(() => {
    if (gameUp) post({ type: 'sound', on: soundOn });
  }, [gameUp, soundOn, post]);

  // How many new shifts can be finished today (null: no limit).
  useEffect(() => {
    if (gameUp && status.kind === 'ready') post({ type: 'today', today: status.data.today ?? '', newShifts: status.data.newShifts ?? null });
  }, [gameUp, status, post]);

  const ready = status.kind === 'ready';

  return (
    <div className="bcp-window">
      {ready && <iframe ref={frame} className="bcp-frame" title="Block City Pizza Dash" src={CITY_URL} allow="autoplay; fullscreen" />}
      {(!ready || !gameUp) && (
        <div className="bcp-cover bcp-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="bcp-card" role="status">
            <h1 className="bcp-logo">Block City Pizza Dash</h1>
            {(status.kind === 'loading' || (ready && !gameUp)) && <p>{OPENING}</p>}
            {(status.kind === 'loading' || (ready && !gameUp)) && <p className="bcp-wait">Opening Block City Pizza Dash…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Block City Pizza Dash off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="bcp-hbtn bcp-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="bcp-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && gameUp && !playing && !asking && (
        <div className="bcp-top">
          <span className="bcp-visit" aria-label={visitLine(answered)}>
            {visitLine(answered)}
            <span className="bcp-dots" aria-hidden="true">
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => <i key={i} className={i < answered ? 'bcp-dot bcp-dot--on' : 'bcp-dot'} />)}
            </span>
          </span>
        </div>
      )}

      {ready && earnKey !== null && !asking && (
        <div className="bcp-earn">
          <AchievementPop games={['pizza']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['pizza']} watch={earnKey} off={trial} />
        </div>
      )}

      {ready && <TurnPhoneCard want="landscape" game="pizza" />}
      {toast && <div className="bcp-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="pizza"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onClose={asking.activity === 'star' ? () => { closed.current = true; finishAsk(false); } : undefined}
          closeLabel="Not now"
          closeIsSkip={false}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="bcp-cover bcp-cover--soft">
          <div className="bcp-card bcp-guide" role="dialog" aria-modal="true" aria-labelledby="bcp-guide-title">
            <p className="bcp-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="bcp-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="bcp-card__btns">
              <button type="button" className="bcp-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="bcp-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="bcp-hbtn bcp-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
    </div>
  );
}
