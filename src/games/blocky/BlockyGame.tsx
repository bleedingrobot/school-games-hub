/**
 * Blocky Survivors (docs/BLOCKY-PLAN.md): the whole game screen. The survivors-style arena game (Eduardo Sotero's MIT
 * game, built from ./engine into public/blocky/ by scripts/blocky-engine.mjs) runs in a full-window frame on the same
 * site. This page owns everything that counts: the maths questions (the server makes them from the pupil's own focus and
 * marks them, way A) and the pupil's save. The frame and this page talk by postMessage (engine/src/hub/bridge.ts):
 *
 * - Level up! (`crate` in the code: it was the Power crate before 20 Dec 2026) and Boss chest! (`chest`): as in Goblin
 *   Storm, but at every upgrade: each level-up and boss chest of a solo run holds for one question before the cards;
 *   wrong: pick from 2, right: 3, quick and right: 4.
 * - Second wind (`revive`): the robot falls; the run waits for one question (once a run); right, and it jumps back up
 *   with full health; wrong, and the run ends as in the original.
 *
 * The save: the game keeps its best times and settings in localStorage under `blocky-survivors.*`. Before the frame
 * opens, this page clears those keys and writes the pupil's own save from the server (so two pupils on one iPad never
 * share best times); when the game says its save changed, this page saves the keys for the pupil, at most once every
 * SAVE_GAP_MS, and again on the way out.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LEVEL_CARDS, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, type Activity,
} from '../../../shared/blocky/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { countRun, readRuns } from '../runsToday';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { BlockyError, type LoadReply, type BlockyBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAVE_CARD, SAVED_LINE, SAY_SAVED, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine, runsDone, runsLeft } from './words';
import './blocky.css';

/** The painted home card behind "Opening Blocky Survivors…" (docs/blocky-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/blocky.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** The game's own page (public/blocky/, built from ./engine). */
const ENGINE_URL = `${import.meta.env.BASE_URL}blocky/index.html`;
/** Every key the game keeps in localStorage starts with this. */
const PREFIX = 'blocky-survivors.';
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
export function BlockyGame({ backend, trial = false }: { backend: BlockyBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [gameUp, setGameUp] = useState(false);
  /** Today's allowance of runs (null: unlimited), how many are started, and whether they are used up (the game is shut). */
  const [runs, setRuns] = useState<{ allowed: number | null; used: number }>({ allowed: null, used: 0 });
  const [locked, setLocked] = useState(false);
  const allowed = useRef<number | null>(null);
  const today = useRef('');
  const [earnKey, setEarnKey] = useState<number | null>(null);
  /** A save point card: fallen (try again from the last save point), or a save point from last time to carry on. */
  const [card, setCard] = useState<{ kind: 'fallen' | 'saved'; minutes: number } | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();
  const frame = useRef<HTMLIFrameElement>(null);

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  /** The last marked answer was right inside its quick time. */
  const quick = useRef(false);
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
      allowed.current = typeof data.runs === 'number' ? data.runs : null;
      today.current = data.today ?? '';
      const used = allowed.current === null ? 0 : readRuns(window.localStorage, PREFIX, today.current);
      setRuns({ allowed: allowed.current, used });
      setLocked(allowed.current !== null && used >= allowed.current);
      lastSaved.current = readGameKeys(window.localStorage);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof BlockyError ? e.message : 'Blocky Survivors couldn’t be reached. Check the internet and try again.' });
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
    frame.current?.contentWindow?.postMessage({ blocky: 1, ...m }, window.location.origin);
  }, []);

  const ask = useCallback(
    async (activity: Activity): Promise<boolean | null> => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
        }
      } catch (e) {
        flash(e instanceof BlockyError ? e.message : 'Blocky Survivors couldn’t get a question. Try again in a moment.');
        return null;
      }
      const question = v.questions[v.answered];
      if (!question) return null;
      quick.current = false;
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
      quick.current = r.quick === true;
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
        ...(r.correct ? { reward: a.activity === 'revive' ? REWARD.revive : r.quick ? 'Quick and right! Pick from 4 cards.' : 'Right! Pick from 3 cards.' } : {}),
      };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof BlockyError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- messages from the game

  /** The game started a new run: count it against today's runs, or shut the game if they are used up. */
  const onRun = useCallback(() => {
    const cap = allowed.current;
    if (cap === null) return;
    if (readRuns(window.localStorage, PREFIX, today.current) >= cap) {
      setLocked(true);
      return;
    }
    setRuns({ allowed: cap, used: countRun(window.localStorage, PREFIX, today.current) });
    saveSoon();
  }, [saveSoon]);

  const busy = useRef(false);
  busy.current = !!asking || guide !== null || help || goals;

  useEffect(() => {
    if (status.kind !== 'ready') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { blocky?: number; type?: string; id?: number; kind?: string; source?: string; playing?: boolean; minutes?: number };
      if (!m || m.blocky !== 1) return;
      if (m.type === 'ready') {
        setGameUp(true);
        post({ type: 'hello' });
      } else if (m.type === 'dirty') saveSoon();
      else if (m.type === 'run') onRun();
      else if (m.type === 'checkpoint') {
        saveNow();
        flash(SAVED_LINE);
        if (soundOn) speak(SAY_SAVED, VOICE_FOLDER);
      } else if ((m.type === 'fallen' || m.type === 'saved') && typeof m.minutes === 'number') {
        setCard({ kind: m.type, minutes: m.minutes });
      } else if (m.type === 'ask' && m.kind === 'revive' && typeof m.id === 'number') {
        const id = m.id;
        void ask('revive').then((right) => post({ type: 'answer', id, right: right === true }));
      } else if (m.type === 'ask' && m.kind === 'level' && typeof m.id === 'number') {
        const id = m.id;
        void ask(m.source === 'chest' ? 'chest' : 'crate').then((right) => {
          // No question to be had (no internet): the usual 3 cards.
          const cards = right === null ? LEVEL_CARDS.right : !right ? LEVEL_CARDS.wrong : quick.current ? LEVEL_CARDS.quick : LEVEL_CARDS.right;
          post({ type: 'answer', id, right: right === true, cards });
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [status.kind, ask, post, saveSoon, saveNow, soundOn, flash, onRun]);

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

  function cardDone(kind: 'retry' | 'finish' | 'carry' | 'fresh') {
    setCard(null);
    post({ type: kind });
    frame.current?.focus();
  }

  // While a card covers the game, the world waits.
  const covered = guide !== null || help || goals;
  useEffect(() => {
    if (gameUp && !asking) post({ type: 'pause', on: covered });
  }, [covered, gameUp, asking, post]);

  // The hub's sound switch is the game's too.
  useEffect(() => {
    if (gameUp) post({ type: 'sound', on: soundOn });
  }, [gameUp, soundOn, post]);

  const ready = status.kind === 'ready';

  return (
    <div className="bk-window">
      {ready && !locked && (
        <iframe ref={frame} className="bk-frame" title="Blocky Survivors" src={ENGINE_URL} allow="autoplay; fullscreen" />
      )}
      {ready && locked && runs.allowed !== null && (
        <div className="bk-cover bk-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="bk-card" role="status">
            <p>{runsDone(runs.allowed)}</p>
            <a className="bk-hbtn bk-hbtn--main" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {(!ready || !gameUp) && (
        <div className="bk-cover bk-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="bk-card" role="status">
            {(status.kind === 'loading' || (ready && !gameUp)) && <p>Opening Blocky Survivors…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Blocky Survivors off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="bk-hbtn bk-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="bk-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && (
        <>
          <div className="bk-top">
            <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
            <span className="bk-top__row">
            {runs.allowed !== null && <span className="bk-visit">{runsLeft(runs.used, runs.allowed)}</span>}
            <span className="bk-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`bk-dot ${i < answered ? 'bk-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="bk-visit__words">{visitLine(answered)}</span>
            </span>
            </span>
          </div>
          {toast && <p className="bk-toast" role="status">{toast}</p>}
          <AchievementPop games={['blocky']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['blocky']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="blocky"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="bk-cover bk-cover--soft">
          <div className="bk-card bk-guide" role="dialog" aria-modal="true" aria-labelledby="bk-guide-title">
            <p className="bk-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="bk-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="bk-card__btns">
              <button type="button" className="bk-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="bk-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="bk-hbtn bk-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {card && !asking && (
        <div className="bk-cover bk-cover--soft">
          <div className="bk-card" role="dialog" aria-modal="true" aria-labelledby="bk-level-title">
            <h2 id="bk-level-title">{SAVE_CARD[card.kind].title(card.minutes)}</h2>
            <p>{SAVE_CARD[card.kind].say(card.minutes)}</p>
            <div className="bk-card__btns">
              {card.kind === 'fallen' && (
                <>
                  <button type="button" className="bk-hbtn" onClick={() => cardDone('finish')}>Stop here</button>
                  <button type="button" className="bk-hbtn bk-hbtn--main" onClick={() => cardDone('retry')} autoFocus>Try again</button>
                </>
              )}
              {card.kind === 'saved' && (
                <>
                  <button type="button" className="bk-hbtn" onClick={() => cardDone('fresh')}>New run</button>
                  <button type="button" className="bk-hbtn bk-hbtn--main" onClick={() => cardDone('carry')} autoFocus>Carry on</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="bk-cover bk-cover--soft" onClick={() => setHelp(false)}>
          <div className="bk-card bk-help" role="dialog" aria-modal="true" aria-labelledby="bk-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="bk-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="bk-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="bk-card__btns">
              <button type="button" className="bk-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="bk-hbtn bk-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="bk-credit">
              Blocky Survivors is by Eduardo Sotero, MIT licence: github.com/dudusotero/blocky-survivors. The robots, blocks,
              bosses, weapons and the title music are from that game (art made with PixelLab and music with ACE-Step for it,
              MIT). It runs on Phaser (MIT). Games Hub added the maths moments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const REWARD: Record<Activity, string> = {
  chest: 'Double chest! Pick another card.',
  revive: 'Second wind! Back on your feet.',
  crate: 'Right! Pick from 3 cards.',
};
