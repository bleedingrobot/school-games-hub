/**
 * Merry's Big Escape (docs/MERRY-PLAN.md): the whole game screen. The 3D dog adventure (Chris--A's MIT game, built from
 * ./engine into public/merry/ by scripts/merry-engine.mjs) runs in a full-window frame on the same site. This page owns
 * everything that counts: the maths questions (the server makes them from the pupil's own focus and marks them, way A)
 * and the pupil's save. The frame and this page talk by postMessage (engine/src/hub/bridge.js):
 *
 * - Double stars! (`bonus`): the game says a big pawful of stars was won; a small offer shows for a few seconds; a right
 *   answer gives those stars again.
 * - Talk Doug round (`escape`): Doug the dog warden catches the dog; the game waits for one question; right, and he lets
 *   her off; wrong, and it's off to the Sunny Paws rescue centre as in the original.
 * - Treat tin (`tin`): fills over TIN_SECONDS of play; tap it for a question; right gives bonus stars.
 *
 * The save: the game keeps everything in localStorage under `merry.*`. Before the frame opens, this page clears those keys
 * and writes the pupil's own save from the server (so two pupils on one iPad never share a dog); when the game says its
 * save changed, this page saves all `merry.*` keys for the pupil, at most once every SAVE_GAP_MS, and again on the way out.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BONUS_GAP, BONUS_MIN_STARS, BONUS_OFFER_SECONDS, MOMENT_LINE, MOMENT_TITLE, TIN_MIN_STARS, TIN_SECONDS, TIN_SHARE, VISIT_QUESTIONS,
  type Activity,
} from '../../../shared/merry/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MerryError, type LoadReply, type MerryBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './merry.css';

/** The painted home card behind "Opening Merry's Big Escape…" (docs/merry-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/merry.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** The game's own page (public/merry/, built from ./engine). */
const ENGINE_URL = `${import.meta.env.BASE_URL}merry/index.html`;
/** Every key the game keeps in localStorage starts with this. */
const PREFIX = 'merry.';
/** The longest wait between saves while the game keeps changing its save. */
const SAVE_GAP_MS = 30_000;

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

/** The moments that can open by themselves: each can be closed with "Not now", which costs no skip and marks nothing. */
const SELF_OPENS: readonly Activity[] = ['bonus'];

/** When a puzzle or game finishes, Double stars! opens its question by itself, at most one every 2 minutes (James, 23 Dec 2026). */
const AUTO_OFFER_GAP_MS = 120_000;
let offeredAt = -Infinity;

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function MerryGame({ backend, trial = false }: { backend: MerryBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [gameUp, setGameUp] = useState(false);
  /** A Double stars! offer: how many stars, until when. */
  const [offer, setOffer] = useState<{ stars: number; until: number } | null>(null);
  /** Seconds of play in the Treat tin (full at TIN_SECONDS). */
  const [tin, setTin] = useState(0);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();
  const frame = useRef<HTMLIFrameElement>(null);

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  /** The question was closed with "Not now": the gold button stays on the game's card. */
  const notNow = useRef(false);
  const lastSaved = useRef<string | null>(null);
  const saveTimer = useRef<number | null>(null);
  const lastSaveAt = useRef(0);
  const lastOffer = useRef(0);
  const offered = useRef<{ stars: number; until: number } | null>(null);
  const takeNow = useRef<() => void>(() => {});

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
      setStatus({ kind: 'failed', why: e instanceof MerryError ? e.message : 'Merry’s Big Escape couldn’t be reached. Check the internet and try again.' });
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
    frame.current?.contentWindow?.postMessage({ merry: 1, ...m }, window.location.origin);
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
        flash(e instanceof MerryError ? e.message : 'Merry’s Big Escape couldn’t get a question. Try again in a moment.');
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
      // Not marked (the walk moved on, or no internet): it counts as not right, and a fresh walk is fetched next time.
      if (e instanceof MerryError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- messages from the game

  const busy = useRef(false);
  busy.current = !!asking || guide !== null || help || goals;

  useEffect(() => {
    if (status.kind !== 'ready') return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { merry?: number; type?: string; id?: number; kind?: string; stars?: number };
      if (!m || m.merry !== 1) return;
      if (m.type === 'ready') setGameUp(true);
      else if (m.type === 'dirty') saveSoon();
      else if (m.type === 'big') {
        const stars = Number(m.stars);
        const now = Date.now();
        if (Number.isFinite(stars) && stars >= BONUS_MIN_STARS && !busy.current && now - lastOffer.current >= BONUS_GAP * 1000) {
          lastOffer.current = now;
          setOffer({ stars: Math.round(stars), until: now + BONUS_OFFER_SECONDS * 1000 });
        }
      } else if (m.type === 'won') {
        if (offered.current && !busy.current && !document.hidden && Date.now() - offeredAt >= AUTO_OFFER_GAP_MS) {
          offeredAt = Date.now();
          takeNow.current();
        }
      } else if (m.type === 'ask' && m.kind === 'escape' && typeof m.id === 'number') {
        const id = m.id;
        setOffer(null);
        void ask('escape').then((right) => {
          post({ type: 'answer', id, right, closed: notNow.current });
          notNow.current = false;
        });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [status.kind, ask, post, saveSoon]);

  // The Double stars! offer goes after a few seconds.
  useEffect(() => {
    if (!offer) return;
    const t = window.setTimeout(() => setOffer((o) => (o === offer ? null : o)), Math.max(0, offer.until - Date.now()));
    return () => window.clearTimeout(t);
  }, [offer]);

  // The Treat tin fills while the game is up and showing, with nothing else on screen.
  useEffect(() => {
    if (!gameUp) return;
    const t = window.setInterval(() => {
      if (busy.current || document.hidden) return;
      setTin((s) => Math.min(TIN_SECONDS, s + 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [gameUp]);

  async function takeOffer() {
    const o = offer;
    if (!o) return;
    offered.current = null;
    setOffer(null);
    notNow.current = false;
    if (await ask('bonus')) post({ type: 'grant', stars: o.stars, reason: '⭐ Double stars!' });
    else if (notNow.current) setOffer({ stars: o.stars, until: Date.now() + BONUS_OFFER_SECONDS * 1000 }); // the button comes back
    notNow.current = false;
  }
  offered.current = offer;
  takeNow.current = () => void takeOffer();

  async function openTin() {
    if (tin < TIN_SECONDS || asking) return;
    setTin(0);
    if (await ask('tin')) post({ type: 'tin', share: TIN_SHARE, min: TIN_MIN_STARS, reason: '🍪 Treat tin!' });
  }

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
  const tinFull = tin >= TIN_SECONDS;

  return (
    <div className="mb-window">
      {ready && (
        <iframe ref={frame} className="mb-frame" title="Merry’s Big Escape" src={ENGINE_URL} allow="autoplay; fullscreen" />
      )}
      {(!ready || !gameUp) && (
        <div className="mb-cover mb-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="mb-card" role="status">
            {(status.kind === 'loading' || (ready && !gameUp)) && <p>Opening Merry’s Big Escape…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Merry’s Big Escape off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="mb-hbtn mb-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="mb-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && (
        <>
          <div className="mb-top">
            <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
            <span className="mb-top__row">
            <span className="mb-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`mb-dot ${i < answered ? 'mb-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="mb-visit__words">{visitLine(answered)}</span>
            </span>
            <button
              type="button" className={`mb-hbtn mb-tin${tinFull ? ' mb-tin--full' : ''}`} onClick={() => void openTin()} disabled={!tinFull}
              aria-label={tinFull ? 'Treat tin is full: tap for a maths question and bonus stars' : 'Treat tin filling up'}
            >
              <span aria-hidden="true">🍪</span>
              <span className="mb-tin__bar" aria-hidden="true"><span style={{ width: `${(tin / TIN_SECONDS) * 100}%` }} /></span>
              {tinFull && <span className="mb-hbtn__word">Treat tin!</span>}
            </button>
            </span>
          </div>
          {offer && !asking && (
            <button type="button" className="mb-offer" onClick={() => void takeOffer()}>
              <b>⭐ Double stars?</b>
              <span>Answer a maths question for {offer.stars} more stars</span>
            </button>
          )}
          {toast && <p className="mb-toast" role="status">{toast}</p>}
          <AchievementPop games={['merry']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['merry']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="merry"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onClose={SELF_OPENS.includes(asking.activity) ? () => { notNow.current = true; finishAsk(false); } : undefined}
          closeLabel="Not now"
          closeIsSkip={false}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="mb-cover mb-cover--soft">
          <div className="mb-card mb-guide" role="dialog" aria-modal="true" aria-labelledby="mb-guide-title">
            <p className="mb-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="mb-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="mb-card__btns">
              <button type="button" className="mb-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="mb-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="mb-hbtn mb-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? GUIDE_DONE : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="mb-cover mb-cover--soft" onClick={() => setHelp(false)}>
          <div className="mb-card mb-help" role="dialog" aria-modal="true" aria-labelledby="mb-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="mb-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="mb-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="mb-card__btns">
              <button type="button" className="mb-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="mb-hbtn mb-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="mb-credit">
              Merry’s Big Escape is by Chris--A, MIT licence: github.com/ucdev-io/merrys-big-escape. The dogs, the towns, the
              neighbours and the games are from that game. Sounds are CC0 recordings from freesound.org (thank-yous in the
              game’s Thanks and credits), emoji pictures are Microsoft’s Fluent Emoji (MIT), and the font is Patrick Hand (SIL
              Open Font Licence). Games Hub added the maths moments, Sneaky Snacks and the paintings.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const REWARD: Record<Activity, string> = {
  bonus: 'Double stars! Good dog.',
  escape: 'Doug lets you off! Run along.',
  tin: 'Treats! Bonus stars.',
};
