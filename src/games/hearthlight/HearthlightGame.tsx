/**
 * Hearthlight solo (docs/HEARTHLIGHT-PLAN.md): the game page. Hearthlight itself (public/hearthlight, MIT, by the
 * Hearthlight authors) runs unchanged in a full-window frame, in its hub `solo` mode. When it reaches a maths moment
 * (a shop buy, a chest, a town project, a new morning) it asks this page (`{hl:'ask', id, kind}`), waiting paused; this page
 * shows the shared question pop-up, marks the answer on the `hearthlight` server (way A) and answers `{hl:'asked', id, right}`.
 *
 * The game keeps its save in its own localStorage key; this page owns it: the pupil's server copy goes in before the frame
 * loads (or the key is cleared, so a shared iPad never shows another pupil's cove), and it is sent back whenever it changes.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { LANTERN_QUESTIONS, isActivity, type Activity } from '../../../shared/hearthlight/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { HearthlightError, type HearthlightBackend, type LoadReply } from './backend';
import { CREDIT, HOW_TO_PLAY, MOMENT, SAY_LANTERN_DONE, VOICE_FOLDER, lanternDone, lanternLine } from './words';
import './hearthlight.css';

/** The game's own save key (public/hearthlight/src/state.js). */
export const SAVE_KEY = 'hearthlight.save.v1';
/** How often a changed save goes to the server. */
const SAVE_EVERY_MS = 15_000;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The game's address: its page with `{ solo: true }` in the hash (public/hearthlight/config.js). */
export function soloPage(newDays: number | null = null, today = ''): string {
  const b64 = btoa(JSON.stringify({ solo: true, newDays, today })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${import.meta.env.BASE_URL}hearthlight/index.html#${b64}`;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };
interface Asking { id: string; kind: Activity; question: PublicQuestion; slot: number }

type GameWindow = Window & { game?: { saveBeforeLeaving?: () => void } };

function readSave(): string | null {
  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
}

export function HearthlightGame({ backend, trial = false }: { backend: HearthlightBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const { soundOn } = useSound();
  const frame = useRef<HTMLIFrameElement | null>(null);
  const kept = useRef<string | null>(null);
  const sending = useRef(false);
  const marked = useRef(false);
  const lastRight = useRef<boolean | null>(null);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      // The pupil's own cove in the game's key before the frame opens (none yet: a fresh start).
      try {
        if (data.save) localStorage.setItem(SAVE_KEY, data.save);
        else localStorage.removeItem(SAVE_KEY);
      } catch {
        // A full or private store: the game starts fresh.
      }
      kept.current = data.save;
      setAnswered(data.lantern?.answered ?? 0);
      setStatus({ kind: 'ready', data });
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof HearthlightError ? e.message : 'Hearthlight couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // ------------------------------------------------------------ the save
  const upload = useCallback(async () => {
    const text = readSave();
    if (!text || text === kept.current || sending.current) return;
    sending.current = true;
    try {
      await backend.save(text);
      kept.current = text;
    } catch {
      // Tried again on the next tick.
    } finally {
      sending.current = false;
    }
  }, [backend]);

  const ready = status.kind === 'ready';
  useEffect(() => {
    if (!ready) return;
    const tick = window.setInterval(() => void upload(), SAVE_EVERY_MS);
    const away = () => {
      (frame.current?.contentWindow as GameWindow | null)?.game?.saveBeforeLeaving?.();
      void upload();
    };
    const hidden = () => { if (document.visibilityState === 'hidden') away(); };
    window.addEventListener('pagehide', away);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener('pagehide', away);
      document.removeEventListener('visibilitychange', hidden);
      // Leaving the page: the frame has saved as it closed; send that last copy.
      void upload();
    };
  }, [ready, upload]);

  // ------------------------------------------------------------ the game's maths moments
  const reply = useCallback((id: string, right: boolean | null) => {
    frame.current?.contentWindow?.postMessage({ hl: 'asked', id, right }, window.location.origin);
    frame.current?.focus();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== window.location.origin) return;
      const m = e.data as { hl?: string; id?: unknown; kind?: unknown };
      if (m?.hl === 'ready') { frame.current?.focus(); return; }
      if (m?.hl !== 'ask' || typeof m.id !== 'string' || !isActivity(m.kind)) return;
      const id = m.id, kind = m.kind;
      backend.ask(kind).then(
        (a) => setAsking({ id, kind, question: a.question, slot: a.slot }),
        (err) => {
          // No question (offline, or the teacher turned it off): the game carries on as the original would.
          flash(err instanceof HearthlightError ? err.message : 'Hearthlight couldn’t reach the maths. Carry on!');
          reply(id, null);
        },
      );
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [ready, backend, flash, reply]);

  async function mark(a: Asking, value: number, ms: number): Promise<MarkedAnswer> {
    try {
      const r = await backend.answer(value, ms);
      if (!r.again) marked.current = true;
      lastRight.current = r.correct;
      if (!r.again) setAnswered(r.finished ? 0 : a.slot + 1);
      if (r.finished) {
        flash(lanternDone(r.points));
        if (soundOn) speak(SAY_LANTERN_DONE, VOICE_FOLDER);
      }
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: MOMENT[a.kind].right } : {}),
      };
    } catch {
      lastRight.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  function finishAsk(right: boolean) {
    const a = asking;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    // (a mark that never reached the server: the game carries on without the maths)
    const said = lastRight.current === null ? null : right;
    lastRight.current = null;
    if (a) reply(a.id, said);
  }

  useEffect(() => () => stopSpeaking(), []);

  const leave = () => {
    (frame.current?.contentWindow as GameWindow | null)?.game?.saveBeforeLeaving?.();
    void upload();
  };

  return (
    <div className="hls-window">
      {ready && <iframe ref={frame} className="hls-game" title="Hearthlight" src={soloPage(status.data.newDays ?? null, status.data.today ?? '')} allow="autoplay; fullscreen; gamepad" />}
      {!ready && (
        <div className="hls-cover">
          <div className="hls-card" role="status">
            {status.kind === 'loading' && <p>Lighting the hearth…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Hearthlight off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="hls-btn hls-btn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="hls-btn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          <div className="hls-top">
            <a className="hls-hbtn" href="#/" onClick={leave}><span aria-hidden="true">⌂</span><span className="hls-hbtn__word">Hub</span></a>
            <button type="button" className="hls-hbtn" onClick={() => setHelp(true)} aria-label="How to play"><span aria-hidden="true">?</span></button>
            <span className="hls-lantern" aria-label={lanternLine(answered)} title={lanternLine(answered)}>
              <span aria-hidden="true">🏮</span>
              {Array.from({ length: LANTERN_QUESTIONS }, (_, i) => <span key={i} className={`hls-dot ${i < answered ? 'hls-dot--done' : ''}`} aria-hidden="true" />)}
            </span>
          </div>
          <TurnPhoneCard want="landscape" game="hearthlight" />
          {toast && <p className="hls-toast" role="status">{toast}</p>}
          <AchievementPop games={['hearthlight']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['hearthlight']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT[asking.kind].title}
          note={MOMENT[asking.kind].note}
          spot="hearthlight"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {help && (
        <div className="hls-cover hls-cover--soft" onClick={() => { setHelp(false); frame.current?.focus(); }}>
          <div className="hls-card hls-help" role="dialog" aria-modal="true" aria-labelledby="hls-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="hls-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="hls-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="hls-btns">
              <button type="button" className="hls-btn hls-btn--main" onClick={() => { setHelp(false); frame.current?.focus(); }} autoFocus>Close</button>
            </div>
            <p className="hls-credit">{CREDIT}</p>
          </div>
        </div>
      )}
    </div>
  );
}
