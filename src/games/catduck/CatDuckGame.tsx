/**
 * CatDuck Pinball (docs/CATDUCK-PLAN.md): the whole game screen. The table (bindy's MIT CatDuck Pinball, with touch
 * flippers added) runs as its own page in a full-window frame (public/catduck/), under a slim bar with the hub's buttons.
 * This page sends the frame the pupil's save (kept on the school's server, so a shared iPad never mixes two pupils' best
 * scores) and keeps every change it sends back. At each maths moment (a rescue ball when the last ball drains, a lucky
 * start, the pond bonus after a game, trying a new ball the first time) the frame asks here, and the shared question
 * pop-up shows the next question of the maths set, which the server made from the pupil's own focus and marks (way A).
 * Only a right answer gives the reward.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BONUS_PERCENT, LEVEL_TARGETS, LEVELS, LEVELS_PER_DAY, LUCKY_SECONDS, MAX_STASH_BYTES, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, isActivity, isTableId, type Activity } from '../../../shared/catduck/config';
import { emptyLevels, type Levels } from '../../../shared/catduck/server';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { CatDuckError, type LoadReply, type CatDuckBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './catduck.css';

/** The painted home card behind "Opening CatDuck Pinball…" (docs/catduck-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/catduck.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const FRAME_URL = `${import.meta.env.BASE_URL}catduck/index.html`;

/** The frame's changes reach the school's server at most this often while playing (and straight away for a new best). */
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

/** The table's save, as the frame keeps it: its own storage keys and their text values. */
export type PinballSave = Record<string, string>;

/** The server keeps the save as `{ text }`; anything else (or nothing) is a new player. */
export function readSave(stash: Record<string, unknown> | null | undefined): PinballSave {
  if (!stash || typeof stash.text !== 'string') return {};
  try {
    const o = JSON.parse(stash.text) as unknown;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
    return Object.fromEntries(Object.entries(o as Record<string, unknown>).filter(([k, v]) => k.startsWith('catduck-') && typeof v === 'string')) as PinballSave;
  } catch {
    return {};
  }
}

/** The moments that can open by themselves: each can be closed with "Not now", which costs no skip and marks nothing. */
const SELF_OPENS: readonly Activity[] = ['bonus'];

interface Asking {
  activity: Activity;
  /** What the moment is about (the ball being tried). */
  name: string | null;
  seed: string;
  question: PublicQuestion;
  /** The frame's ask id, answered when the pop-up closes. */
  id: number;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function CatDuckGame({ backend, trial = false }: { backend: CatDuckBackend; trial?: boolean }) {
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
  const save = useRef<PinballSave>({});
  const unsaved = useRef(false);
  const lastSave = useRef(0);
  const saveTimer = useRef<number | null>(null);
  const saving = useRef<Promise<void>>(Promise.resolve());
  /** The question was closed with "Not now": the gold button stays on the game's card. */
  const notNow = useRef(false);

  /** Every table's levels, as the server keeps them (sent to the table with the save). */
  const levels = useRef<Levels>(emptyLevels());

  /** Fresh tallies and levels for the Goals list (the same numbers the achievements count). */
  const loadTallies = useCallback(async () => {
    const r = await backend.load();
    return { tallies: r.tallies, levels: r.levels ?? emptyLevels() };
  }, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      save.current = readSave(data.stash);
      levels.current = data.levels ?? emptyLevels();
      setAnswered(data.visit?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof CatDuckError ? e.message : 'CatDuck Pinball couldn’t be reached. Check the internet and try again.' });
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
    (data: PinballSave, now: boolean) => {
      save.current = data;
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
    post({ cd: 'mute', on: !soundOn });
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
        flash(e instanceof CatDuckError ? e.message : 'CatDuck Pinball couldn’t get a question. Try again in a moment.');
        post({ cd: 'answer', id, ok: false });
        return;
      }
      const question = v.questions[v.answered];
      if (!question) {
        post({ cd: 'answer', id, ok: false });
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
      if (!d || typeof d.cd !== 'string') return;
      if (d.cd === 'hello') {
        post({
          cd: 'init', data: save.current, mute: !soundOn,
          config: { luckySeconds: LUCKY_SECONDS, bonusPercent: BONUS_PERCENT, targets: LEVEL_TARGETS, levelsCount: LEVELS, levelsPerDay: LEVELS_PER_DAY, levels: levels.current },
        });
      } else if (d.cd === 'save' && d.data && typeof d.data === 'object') {
        keep(readSave({ text: JSON.stringify(d.data) }), d.now === true);
      } else if (d.cd === 'level' && typeof d.id === 'number') {
        // A level cleared on the table: the server keeps it (or says why not) and the table gets the levels back.
        const id = d.id;
        if (!isTableId(d.table) || typeof d.level !== 'number' || typeof d.score !== 'number') return post({ cd: 'levelDone', id, ok: false, levels: levels.current });
        backend.level(d.table, d.level, d.score).then(
          (r) => {
            levels.current = r.levels;
            post({ cd: 'levelDone', id, ok: true, levels: r.levels });
            setEarnKey((k) => (k ?? 0) + 1);
          },
          (e: unknown) => {
            post({ cd: 'levelDone', id, ok: false, why: e instanceof CatDuckError ? e.message : 'That level couldn’t be saved. Check the internet.', levels: levels.current });
            void backend.load().then((r) => { if (r.levels) levels.current = r.levels; post({ cd: 'levels', levels: levels.current }); }).catch(() => {});
          },
        );
      } else if (d.cd === 'ask' && typeof d.id === 'number') {
        const id = d.id;
        if (!isActivity(d.what)) return post({ cd: 'answer', id, ok: false });
        void ask(d.what, typeof d.name === 'string' ? d.name.slice(0, 60) : null, id);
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
    post({ cd: 'answer', id: a.id, ok: right, closed: notNow.current });
    notNow.current = false;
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
      if (e instanceof CatDuckError && e.code === 'ended') visit.current = null;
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
    <div className="cd-window">
      {ready && (
        <div className="cd-top">
          <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
          <span className="cd-visit" aria-label={visitLine(answered)}>
            {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
              <span key={i} className={`cd-dot ${i < answered ? 'cd-dot--done' : ''}`} aria-hidden="true" />
            ))}
            <span className="cd-visit__words">{visitLine(answered)}</span>
          </span>
        </div>
      )}
      {ready && <iframe ref={frame} className="cd-frame" title="CatDuck Pinball table" src={FRAME_URL} allow="autoplay" />}
      {status.kind !== 'ready' && (
        <div className="cd-cover cd-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="cd-card" role="status">
            {status.kind === 'loading' && <p>Opening CatDuck Pinball…</p>}
            {status.kind === 'off' && <p>Your teacher has turned CatDuck Pinball off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="cd-hbtn cd-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="cd-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          {toast && <p className="cd-toast" role="status">{toast}</p>}
          <AchievementPop games={['catduck']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['catduck']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={asking.name ? `${MOMENT_TITLE[asking.activity].replace(/!$/, '')}: ${asking.name}` : MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="catduck"
          onClose={() => { notNow.current = SELF_OPENS.includes(asking.activity); finishAsk(asking, false); }}
          closeLabel="Not now"
          closeIsSkip={!SELF_OPENS.includes(asking.activity)}
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(asking, res.correct)}
        />
      )}
      {guide !== null && (
        <div className="cd-cover cd-cover--soft">
          <div className="cd-card cd-guide" role="dialog" aria-modal="true" aria-labelledby="cd-guide-title">
            <p className="cd-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="cd-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="cd-card__btns">
              <button type="button" className="cd-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="cd-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="cd-hbtn cd-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="cd-cover cd-cover--soft" onClick={() => setHelp(false)}>
          <div className="cd-card cd-help" role="dialog" aria-modal="true" aria-labelledby="cd-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="cd-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="cd-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="cd-card__btns">
              <button type="button" className="cd-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="cd-hbtn cd-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="cd-credit">
              CatDuck Pinball is by bindy, MIT licence: github.com/bindy/makefun-pinball-20261209. The pond table, the rules and
              the sounds are from that game; touch flippers, ball colours, the five other tables, levels, Endless mode, the
              paintings and the maths moments were added for Games Hub.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'rescue': return 'Right! Here comes a rescue ball.';
    case 'lucky': return `Right! Double score for ${LUCKY_SECONDS} seconds.`;
    case 'bonus': return `Right! +${BONUS_PERCENT}% score.`;
    case 'wear': return 'Right! The new ball is yours.';
    case 'endless': return 'Right! Here comes the ball. Keep going!';
  }
}
