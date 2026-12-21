/**
 * Rail Builder (docs/RAILS-PLAN.md): the whole game screen. The railway (Simon Glenn's Rail Builder, MIT or Apache 2.0:
 * the endless map, stations, track and trains) runs as its own page in a full-window frame (public/rails/, built from
 * vendor/rail-builder/ by `npm run rails:frame`), under a slim bar with the hub's buttons. This page sends the frame the
 * pupil's save (kept on the school's server, so a shared iPad never mixes two railways) and keeps every change it sends
 * back. At each maths moment (a gold delivery, doubling a goal's gold, cutting the ribbon on the first train of a kind) the
 * frame asks here, and the shared question pop-up shows the next question of the maths set, which the server made from
 * the pupil's own focus and marks (way A). Only a right answer gives the reward.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { GRANTS_A_DAY, GRANT_GOLD, MAX_STASH_BYTES, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, isActivity, type Activity } from '../../../shared/rails/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { isSound, playSound } from './sfx';
import { RailsError, type LoadReply, type RailsBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './rails.css';

/** The painted home card behind "Opening Rail Builder…" (docs/rails-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/rails.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const FRAME_URL = `${import.meta.env.BASE_URL}rails/index.html`;

/** The frame's changes reach the school's server at most this often while playing (and straight away after a win). */
const SAVE_EVERY_MS = 20_000;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The railway's save, as the frame keeps it: its own storage keys and their text values. */
export type Railway = Record<string, string>;

/** The server keeps the railway as `{ text }`; anything else (or nothing) is a new country. */
export function readRailway(stash: Record<string, unknown> | null | undefined): Railway {
  if (!stash || typeof stash.text !== 'string') return {};
  try {
    const o = JSON.parse(stash.text) as unknown;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o as Record<string, unknown>).filter(([k, v]) => k.startsWith('rail-builder:') && typeof v === 'string')) as Railway;
  } catch {
    return {};
  }
}

interface Asking {
  activity: Activity;
  /** What the moment is about (the milestone, the building). */
  name: string | null;
  seed: string;
  question: PublicQuestion;
  /** The frame's ask id, answered when the pop-up closes. */
  id: number;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function RailsGame({ backend, trial = false }: { backend: RailsBackend; trial?: boolean }) {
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
  const railway = useRef<Railway>({});
  const bigWarned = useRef(0);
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
      railway.current = readRailway(data.stash);
      setAnswered(data.visit?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof RailsError ? e.message : 'Rail Builder couldn’t be reached. Check the internet and try again.' });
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

  // The railway's save: one at a time, in order; a clash takes the version kept and saves again.
  const saveNow = useCallback(() => {
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = null;
    if (!unsaved.current) return;
    unsaved.current = false;
    lastSave.current = Date.now();
    const text = JSON.stringify(railway.current);
    if (JSON.stringify({ text }).length > MAX_STASH_BYTES) {
      // Too big to send: say so (once a minute at most), and keep playing.
      if (Date.now() - bigWarned.current > 60_000) {
        bigWarned.current = Date.now();
        flash('Your railway is so big it can’t all be saved. New stations from now on may not be kept.');
      }
      return;
    }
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
    (data: Railway, now: boolean) => {
      railway.current = data;
      unsaved.current = true;
      const wait = now ? 0 : Math.max(0, SAVE_EVERY_MS - (Date.now() - lastSave.current));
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
    post({ rb: 'mute', on: !soundOn });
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
        flash(e instanceof RailsError ? e.message : 'Rail Builder couldn’t get a question. Try again in a moment.');
        post({ rb: 'answer', id, ok: false });
        return;
      }
      const question = v.questions[v.answered];
      if (!question) {
        post({ rb: 'answer', id, ok: false });
        return;
      }
      frame.current?.blur();
      window.focus();
      setAsking({ activity, name, seed: v.seed, question, id });
    },
    [backend, flash, post],
  );

  // What the railway says: it's ready for the save, it changed, or it needs a maths question.
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const d = e.data as Record<string, unknown> | null;
      if (!d || typeof d.rb !== 'string') return;
      if (d.rb === 'hello') {
        post({ rb: 'init', data: railway.current, mute: !soundOn, config: { grantsADay: GRANTS_A_DAY, grantGold: GRANT_GOLD } });
      } else if (d.rb === 'save' && d.data && typeof d.data === 'object') {
        keep(readRailway({ text: JSON.stringify(d.data) }), d.now === true);
      } else if (d.rb === 'ask' && typeof d.id === 'number') {
        const id = d.id;
        if (!isActivity(d.what)) return post({ rb: 'answer', id, ok: false });
        void ask(d.what, typeof d.name === 'string' ? d.name.slice(0, 60) : null, id);
      } else if (d.rb === 'sfx' && soundOn && isSound(d.name)) {
        playSound(d.name);
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [ask, keep, post, soundOn]);

  function finishAsk(a: Asking, right: boolean) {
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    post({ rb: 'answer', id: a.id, ok: right });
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
      if (e instanceof RailsError && e.code === 'ended') visit.current = null;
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
    <div className="rl-window">
      {ready && (
        <div className="rl-top">
          <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
          <span className="rl-visit" aria-label={visitLine(answered)}>
            {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
              <span key={i} className={`rl-dot ${i < answered ? 'rl-dot--done' : ''}`} aria-hidden="true" />
            ))}
            <span className="rl-visit__words">{visitLine(answered)}</span>
          </span>
        </div>
      )}
      {ready && <iframe ref={frame} className="rl-frame" title="Rail Builder railway" src={FRAME_URL} allow="autoplay" />}
      {status.kind !== 'ready' && (
        <div className="rl-cover rl-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="rl-card" role="status">
            {status.kind === 'loading' && <p>Opening Rail Builder…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Rail Builder off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="rl-hbtn rl-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="rl-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          {toast && <p className="rl-toast" role="status">{toast}</p>}
          <AchievementPop games={['rails']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['rails']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, '')}: ${asking.name}` : MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="rails"
          onClose={() => finishAsk(asking, false)}
          closeLabel="Not now"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(asking, res.correct)}
        />
      )}
      {guide !== null && (
        <div className="rl-cover rl-cover--soft">
          <div className="rl-card rl-guide" role="dialog" aria-modal="true" aria-labelledby="rl-guide-title">
            <p className="rl-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="rl-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="rl-card__btns">
              <button type="button" className="rl-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="rl-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="rl-hbtn rl-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="rl-cover rl-cover--soft" onClick={() => setHelp(false)}>
          <div className="rl-card rl-help" role="dialog" aria-modal="true" aria-labelledby="rl-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="rl-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="rl-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="rl-card__btns">
              <button type="button" className="rl-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="rl-hbtn rl-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="rl-credit">
              Based on Rail Builder by Simon Glenn (simonsoliloquy.com), MIT or Apache 2.0 licence:
              github.com/SimonSoliloquy/railbuilder. The map, the stations, the track and the trains are from that game; the
              gold, goals, sounds, maths moments and pictures were added for Games Hub. Made with three.js (MIT).
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'grant': return `Right! +${GRANT_GOLD} gold for your railway.`;
    case 'bonus': return 'Right! The goal’s gold is paid again.';
    case 'ribbon': return 'Right! Snip! This train is free.';
  }
}
