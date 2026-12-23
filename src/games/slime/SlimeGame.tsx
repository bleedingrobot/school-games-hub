/**
 * Slime Tamer (docs/SLIME-PLAN.md): the whole game screen. The slime game (public/slime/, based on ywchen0711's MIT
 * Slime Tamer) runs in a full-window frame on the same site. This page owns everything that counts: the maths
 * questions (the server makes them from the pupil's own focus and marks them, way A), the floors finished (the server
 * keeps order and the day's new floors) and the pupil's save. The frame and this page talk by postMessage, every message
 * carrying `slime: 1`:
 *
 * - Frame to page: ready, dirty, home, goals, sound {on}, say {text} (a story page to read aloud, or '' to stop),
 *   ask {id, kind}, finish {id, level}.
 * - Page to frame: pause {on}, sound {on}, answer {id, right}, progress {level, leftToday} (on ready and whenever it
 *   changes), maths {done, of}, finished {id, ok, counted, level, leftToday, why}. `why` is '' when the level counted, else 'soon' (too
 *   soon after the last one), 'order', 'today' (no new levels left), 'off', 'busy' or 'offline'.
 * - Maths moments (`ask` kinds): power, treat, rescue, fuse, chest.
 *
 * The save: the game keeps its progress in localStorage under `slime.`. Before the frame opens, this page clears those keys
 * and writes the pupil's own save from the server (so two pupils on one iPad never share progress); when the game says
 * its save changed, this page saves the keys for the pupil, and again on the way out.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, REWARD, VISIT_QUESTIONS, isActivity, type Activity } from '../../../shared/slime/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { SlimeError, type FinishReply, type LoadReply, type SlimeBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { GUIDE, GUIDE_DONE, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone } from './words';
import { STORY_LINES } from './tamer/js/story.js';
import './slime.css';

/** The painted home card behind "Opening Slime Tamer…" (docs/slime-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/slime.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** The game's own page (public/slime/). */
const GAME_URL = `${import.meta.env.BASE_URL}slime/index.html`;
/** Every key the game keeps in localStorage starts with this. */
const PREFIX = 'slime.';
/** The longest wait between saves while the game keeps changing its save. */
const SAVE_GAP_MS = 20_000;
/** A finish that can't reach the server is tried again this many times, this long apart. */
const FINISH_RETRIES = 3;
export const FINISH_RETRY_MS = 3_000;

/** Sends a finished level, trying again when the server couldn't be reached (or was busy). */
export async function sendFinish(backend: SlimeBackend, level: number, wait = FINISH_RETRY_MS): Promise<FinishReply> {
  for (let tries = 0; ; tries++) {
    try {
      return await backend.finish(level);
    } catch (e) {
      const refused = e instanceof SlimeError && e.status !== undefined && e.status < 500;
      if (refused || tries >= FINISH_RETRIES) throw e;
      await new Promise((done) => window.setTimeout(done, wait));
    }
  }
}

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
export function SlimeGame({ backend, trial = false }: { backend: SlimeBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [goals, setGoals] = useState(false);
  const [gameUp, setGameUp] = useState(false);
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
  const progress = useRef<{ level: number; leftToday: number | null }>({ level: 0, leftToday: 0 });

  const loadTallies = useCallback(async () => {
    const data = await backend.load();
    return { ...data.tallies, floors: data.level };
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      progress.current = { level: data.level, leftToday: data.leftToday };
      visit.current = data.visit;
      setAnswered(data.visit?.answered ?? 0);
      const text = typeof data.stash?.text === 'string' ? data.stash.text : null;
      writeGameKeys(window.localStorage, text);
      lastSaved.current = readGameKeys(window.localStorage);
      setStatus({ kind: 'ready', data });
      if (typeof data.stash?.text !== 'string' && data.level === 0 && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof SlimeError ? e.message : 'Slime Tamer couldn’t be reached. Check the internet and try again.' });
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
    frame.current?.contentWindow?.postMessage({ slime: 1, ...m }, window.location.origin);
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
        flash(e instanceof SlimeError ? e.message : 'Slime Tamer couldn’t get a question. Try again in a moment.');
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

  const sendProgress = useCallback(() => post({ type: 'progress', ...progress.current }), [post]);

  /** A level was finished: the server counts it, then achievements and the trophy look again, and the game is saved. */
  const finishLevel = useCallback(
    async (id: number, level: number) => {
      let reply: { ok: boolean; counted: boolean; why: string };
      try {
        const r = await sendFinish(backend, level);
        progress.current = { level: r.level, leftToday: r.leftToday };
        reply = { ok: true, counted: r.counted, why: r.counted ? '' : 'soon' };
        if (r.counted) setEarnKey((k) => (k ?? 0) + 1);
      } catch (e) {
        const code = e instanceof SlimeError ? e.code : undefined;
        const kept = e instanceof SlimeError ? e.body : undefined;
        if (typeof kept?.level === 'number') {
          progress.current = { level: kept.level, leftToday: typeof kept.leftToday === 'number' ? kept.leftToday : null };
        }
        reply = { ok: false, counted: false, why: code ?? 'offline' };
        flash(e instanceof SlimeError ? e.message : 'Slime Tamer couldn’t be reached. Check the internet and try again.');
      }
      post({ type: 'finished', id, ...reply, ...progress.current });
      sendProgress();
      saveNow();
    },
    [backend, flash, post, saveNow, sendProgress],
  );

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
      if (e instanceof SlimeError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- messages from the game

  useEffect(() => {
    if (status.kind !== 'ready') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { slime?: number; type?: string; id?: number; kind?: string; level?: number; on?: boolean; text?: string } | null;
      if (!m || m.slime !== 1) return;
      if (m.type === 'ready') {
        setGameUp(true);
        sendProgress();
      }
      else if (m.type === 'dirty') saveSoon();
      else if (m.type === 'home') window.location.hash = '#/';
      else if (m.type === 'goals') setGoals(true);
      else if (m.type === 'sound') setSoundOn(m.on === true);
      else if (m.type === 'say') {
        // Only the story's own pages, which all have a recorded clip.
        if (m.text && STORY_LINES.includes(m.text)) speak(m.text, VOICE_FOLDER);
        else stopSpeaking();
      }
      else if (m.type === 'ask' && typeof m.id === 'number' && isActivity(m.kind)) {
        const id = m.id;
        void ask(m.kind).then((right) => post({ type: 'answer', id, right }));
      } else if (m.type === 'finish' && typeof m.id === 'number' && typeof m.level === 'number') {
        void finishLevel(m.id, m.level);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [status.kind, ask, finishLevel, post, saveSoon, sendProgress, setSoundOn]);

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

  // While a card covers the game, the floor waits.
  const covered = guide !== null || goals;
  useEffect(() => {
    if (gameUp && !asking) post({ type: 'pause', on: covered });
  }, [covered, gameUp, asking, post]);

  // The hub's sound switch is the game's too.
  useEffect(() => {
    if (gameUp) post({ type: 'sound', on: soundOn });
  }, [gameUp, soundOn, post]);

  // The maths set so far, on the game's own Goals button.
  useEffect(() => {
    if (gameUp) post({ type: 'maths', done: answered, of: VISIT_QUESTIONS });
  }, [answered, gameUp, post]);

  const ready = status.kind === 'ready';

  return (
    <div className="slt-window">
      {ready && <iframe ref={frame} className="slt-frame" title="Slime Tamer" src={GAME_URL} allow="autoplay; fullscreen" />}
      {(!ready || !gameUp) && (
        <div className="slt-cover slt-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="slt-card" role="status">
            <h1 className="slt-logo">Slime Tamer</h1>
            {(status.kind === 'loading' || (ready && !gameUp)) && <p>{OPENING}</p>}
            {(status.kind === 'loading' || (ready && !gameUp)) && <p className="slt-wait">Opening Slime Tamer…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Slime Tamer off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="slt-hbtn slt-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="slt-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && earnKey !== null && !asking && (
        <div className="slt-earn">
          <AchievementPop games={['slime']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['slime']} watch={earnKey} off={trial} />
        </div>
      )}

      {toast && <div className="slt-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="slime"
          {...(asking.activity === 'upgrade' ? { onClose: () => finishAsk(false), closeLabel: 'Not now', closeIsSkip: false } : {})}
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="slt-cover slt-cover--soft">
          <div className="slt-card slt-guide" role="dialog" aria-modal="true" aria-labelledby="slt-guide-title">
            <p className="slt-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="slt-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="slt-card__btns">
              <button type="button" className="slt-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="slt-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="slt-hbtn slt-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
    </div>
  );
}
