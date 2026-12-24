/**
 * Atelier Air Hockey (docs/HOCKEY-PLAN.md): the whole game screen. The table (Hans Sai's MIT Atelier Air Hockey, with
 * online play taken out) runs as its own page in a full-window frame (public/hockey/), under a slim bar with the hub's
 * buttons. This page sends the frame the pupil's save (kept on the school's server, so a shared iPad never mixes two
 * pupils' records) and keeps every change it sends back. At each maths moment (blocking a computer goal, confirming a
 * two-player goal, a head start, opening a locked table, trying a new mallet colour) the frame asks here, and the shared
 * question pop-up shows the next question of the maths set, which the server made from the pupil's own focus and marks
 * (way A). Only a right answer gives the reward.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MAX_STASH_BYTES, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, isActivity, type Activity } from '../../../shared/hockey/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { HockeyError, type LoadReply, type HockeyBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './hockey.css';

/** The painted home card behind "Opening Atelier Air Hockey…" (docs/hockey-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/hockey.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const FRAME_URL = `${import.meta.env.BASE_URL}hockey/index.html`;

/** The frame's changes reach the school's server at most this often while playing (and straight away for a new best). */
const SAVE_EVERY_MS = 20_000;

/** The parts of the save that change only when a match ends: a change to one is saved straight away. */
const MATCH_KEYS = ['atelier-ah-record', 'atelier-ah-tour'];

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The table's save, as the frame keeps it: its own storage keys and their text values. */
export type HockeySave = Record<string, string>;

/** The server keeps the save as `{ text }`; anything else (or nothing) is a new player. */
export function readSave(stash: Record<string, unknown> | null | undefined): HockeySave {
  if (!stash || typeof stash.text !== 'string') return {};
  try {
    const o = JSON.parse(stash.text) as unknown;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o as Record<string, unknown>).filter(([k, v]) => k.startsWith('atelier-ah-') && typeof v === 'string')) as HockeySave;
  } catch {
    return {};
  }
}

interface Asking {
  activity: Activity;
  /** What the moment is about (the table or mallet). */
  name: string | null;
  seed: string;
  question: PublicQuestion;
  /** The frame's ask id, answered when the pop-up closes. */
  id: number;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function HockeyGame({ backend, trial = false }: { backend: HockeyBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  /** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();
  const frame = useRef<HTMLIFrameElement>(null);

  const visit = useRef<VisitReply | null>(null);
  const version = useRef(0);
  const save = useRef<HockeySave>({});
  const unsaved = useRef(false);
  const lastSave = useRef(0);
  const saveTimer = useRef<number | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());

  /** Fresh tallies for the Goals list (the same numbers the achievements count). */
  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      save.current = readSave(data.stash);
      setAnswered(data.visit?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof HockeyError ? e.message : 'Atelier Air Hockey couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  const post = useCallback((msg: Record<string, unknown>) => {
    frame.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);

  // The save: one at a time, in order; a clash takes the version kept and saves again.
  const saveNow = useCallback(() => {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (!unsaved.current) return;
    unsaved.current = false;
    lastSave.current = Date.now();
    const text = JSON.stringify(save.current);
    if (text.length > MAX_STASH_BYTES) return; // Far bigger than a whole save: never sent.
    saving.current = saving.current.then(async () => {
      for (let tries = 0; tries < 2; tries++) {
        try {
          const r = await backend.save(version.current, { text });
          version.current = r.version;
          if (r.ok) return;
        } catch {
          unsaved.current = true; // Not saved this time: the next change (or leaving) tries again.
          return;
        }
      }
    });
  }, [backend]);

  const keep = useCallback(
    (data: HockeySave, now: boolean) => {
      const ended = MATCH_KEYS.some((k) => data[k] !== save.current[k]);
      save.current = data;
      unsaved.current = true;
      const wait = now || ended ? 0 : Math.max(0, SAVE_EVERY_MS - (Date.now() - lastSave.current));
      if (wait === 0) saveNow();
      else if (saveTimer.current === null) saveTimer.current = window.setTimeout(saveNow, wait);
    },
    [saveNow],
  );

  // Leaving the game (or the tab) saves what's left and stops Bella.
  useEffect(() => {
    const away = () => { if (document.visibilityState === 'hidden') saveNow(); };
    document.addEventListener('visibilitychange', away);
    return () => {
      document.removeEventListener('visibilitychange', away);
      saveNow();
      stopSpeaking();
    };
  }, [saveNow]);

  useEffect(() => {
    post({ ah: 'mute', on: !soundOn });
  }, [soundOn, post]);

  const ask = useCallback(
    async (activity: Activity, name: string | null, id: number) => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
        }
      } catch (e) {
        flash(e instanceof HockeyError ? e.message : 'Atelier Air Hockey couldn’t get a question. Try again in a moment.');
        post({ ah: 'answer', id, ok: false });
        return;
      }
      const question = v.questions[v.answered];
      if (!question) {
        post({ ah: 'answer', id, ok: false });
        return;
      }
      frame.current?.blur();
      window.focus();
      setAsking({ activity, name, seed: v.seed, question, id });
    },
    [backend, flash, post],
  );

  // What the table says: it's ready for the save, it changed, or it needs a maths question.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as Record<string, unknown> | null;
      if (!d || typeof d.ah !== 'string') return;
      if (d.ah === 'hello') {
        const ready = status.kind === 'ready' ? status.data : null;
        post({ ah: 'init', data: save.current, mute: !soundOn, newTables: ready ? ready.newTables ?? null : null, today: ready?.today ?? null });
      } else if (d.ah === 'save' && d.data && typeof d.data === 'object') {
        keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
      } else if (d.ah === 'ask' && typeof d.id === 'number') {
        const id = d.id;
        if (!isActivity(d.what)) return post({ ah: 'answer', id, ok: false });
        void ask(d.what, typeof d.name === 'string' ? d.name.slice(0, 60) : null, id);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [ask, keep, post, soundOn, status]);

  function finishAsk(a: Asking, right: boolean) {
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    post({ ah: 'answer', id: a.id, ok: right });
    frame.current?.focus();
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
        ...(r.correct ? { reward: rewardLine(a.activity) } : {}),
      };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof HockeyError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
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

  const ready = status.kind === 'ready';

  return (
    <div className="ah-window">
      {ready && (
        <div className="ah-top">
          <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
          <span className="ah-visit" aria-label={visitLine(answered)}>
            {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
              <span key={i} className={`ah-dot ${i < answered ? 'ah-dot--done' : ''}`} aria-hidden="true" />
            ))}
            <span className="ah-visit__words">{visitLine(answered)}</span>
          </span>
        </div>
      )}
      {ready && <iframe ref={frame} className="ah-frame" title="Atelier Air Hockey table" src={FRAME_URL} allow="autoplay" />}
      {status.kind !== 'ready' && (
        <div className="ah-cover ah-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="ah-card" role="status">
            {status.kind === 'loading' && <p>Opening Atelier Air Hockey…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Atelier Air Hockey off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="ah-hbtn ah-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="ah-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          {toast && <p className="ah-toast" role="status">{toast}</p>}
          <AchievementPop games={['hockey']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['hockey']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, '')}: ${asking.name}` : MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="hockey"
          onClose={() => finishAsk(asking, false)}
          closeLabel="Not now"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(asking, res.correct)}
        />
      )}
      {guide !== null && (
        <div className="ah-cover ah-cover--soft">
          <div className="ah-card ah-guide" role="dialog" aria-modal="true" aria-labelledby="ah-guide-title">
            <p className="ah-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="ah-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="ah-card__btns">
              <button type="button" className="ah-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="ah-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="ah-hbtn ah-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="ah-cover ah-cover--soft" onClick={() => setHelp(false)}>
          <div className="ah-card ah-help" role="dialog" aria-modal="true" aria-labelledby="ah-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ah-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="ah-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="ah-card__btns">
              <button type="button" className="ah-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="ah-hbtn ah-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="ah-credit">
              Based on Atelier Air Hockey by Hans Sai, MIT licence: github.com/builtbysai/atelier-air-hockey. The ten
              tables, the rivals, the rules and the sounds are from that game; online play was taken out, and the maths
              moments and mallet colours were added for Games Hub.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'saved': return 'Right! Blocked: that goal doesn’t count.';
    case 'head': return 'Right! Your next match starts 1-0.';
    case 'room': return 'Right! The table is open.';
    case 'mallet': return 'Right! The new mallet is yours.';
    case 'goal': return 'Right! Goal confirmed.';
  }
}
