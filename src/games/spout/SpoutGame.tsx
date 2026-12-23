/**
 * Spout Town (docs/SPOUT-PLAN.md): the whole game screen. The 3D game (./town, Snack Hole's engine from SamadiPour's MIT Snack Hole, turned round to build)
 * runs in a full-window layer; at each maths moment (extra time, rent day, a shop buy) it asks here, and the shared
 * question pop-up shows the next question of the brick cart, which the server made from the pupil's own focus and marks
 * (way A). A right answer lets the game give its reward; a wrong one shows the right answer and the game holds it back.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, type Activity } from '../../../shared/spout/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { SpoutError, type SpoutBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { startSpoutTown, type SpoutHandle } from './town';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './spout.css';

/** The painted home card behind "Opening Spout Town…" (docs/spout-art/config.json), if it's painted yet. */
/** Pip the pūkeko, Tiny Town's painted guide (the same file, so the site keeps one copy), on Spout Town's welcome cards. */
const PIP = Object.values(import.meta.glob<string>('../tinytown/art/paint/guide/pip.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
const COVER = Object.values(import.meta.glob<string>('../../assets/home/spout-small.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function SpoutGame({ backend, trial = false }: { backend: SpoutBackend; trial?: boolean }) {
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

  const stage = useRef<HTMLDivElement>(null);
  const town = useRef<SpoutHandle | null>(null);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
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
      setAnswered(data.visit?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (!data.town && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof SpoutError ? e.message : 'Spout Town couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // The town's own save: one at a time, in order; a clash takes the version kept and saves again.
  const save = useCallback(
    (state: Record<string, unknown>) => {
      saving.current = saving.current.then(async () => {
        for (let tries = 0; tries < 2; tries++) {
          try {
            const r = await backend.save(version.current, state);
            version.current = r.version;
            if (r.ok) return;
          } catch {
            return; // Not saved this time: the next change saves everything again.
          }
        }
      });
    },
    [backend],
  );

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
        flash(e instanceof SpoutError ? e.message : 'Spout Town couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      town.current?.setPaused(true);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  // The town itself, once loaded (and again after a StrictMode remount).
  const ready = status.kind === 'ready' ? status.data : null;
  useEffect(() => {
    if (!ready || !stage.current) return;
    const savedText = typeof ready.town?.text === 'string' ? ready.town.text : null;
    const startRound = async () => {
      try {
        const r = await backend.round();
        return { ok: true, left: r.roundsLeft };
      } catch (e) {
        const full = e instanceof SpoutError && e.code === 'turns';
        return { ok: false, left: full ? 0 : undefined, message: e instanceof SpoutError ? e.message : 'Spout Town couldn’t be reached. Try again soon.' };
      }
    };
    const handle = startSpoutTown(stage.current, savedText, { ask, save: (text) => save({ text }), startRound, roundsLeft: ready.roundsLeft ?? null });
    town.current = handle;
    return () => {
      handle.destroy();
      town.current = null;
    };
  }, [ready, ask, save, backend]);

  useEffect(() => town.current?.setSound(soundOn), [soundOn, ready]);
  useEffect(() => town.current?.setPaused(asking !== null || guide !== null || help || goals), [asking, guide, help, goals]);
  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    town.current?.setPaused(false);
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
        ...(r.correct ? { reward: rewardLine(a.activity) } : {}),
      };
    } catch (e) {
      // Not marked (the visit moved on, or no internet): it counts as not right, and a fresh visit is fetched next time.
      if (e instanceof SpoutError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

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

  return (
    <div className="spg-window">
      <div className="spg-stage" ref={stage} />
      {status.kind !== 'ready' && (
        <div className="spg-cover spg-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="spg-card" role="status">
            {status.kind === 'loading' && <p>Opening Spout Town…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Spout Town off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="spg-hbtn spg-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="spg-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          <div className="spg-top">
            <span className="spg-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`spg-dot ${i < answered ? 'spg-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="spg-visit__words">{visitLine(answered)}</span>
            </span>
            <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
          </div>
          {toast && <p className="spg-toast" role="status">{toast}</p>}
          <AchievementPop games={['spout']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['spout']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="spout"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
          onClose={() => finishAsk(false)}
          closeLabel="No thanks"
        />
      )}
      {guide !== null && (
        <div className="spg-cover spg-cover--soft">
          <div className="spg-card spg-guide" role="dialog" aria-modal="true" aria-labelledby="spg-guide-title">
            <p className="spg-guide__count">{guide + 1} of {GUIDE.length}</p>
            {PIP && <img className="spg-guide__pip" src={PIP} alt="Pip the pūkeko" />}
            <h2 id="spg-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="spg-card__btns">
              <button type="button" className="spg-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="spg-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="spg-hbtn spg-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && (
        <Goals load={loadTallies} onClose={() => setGoals(false)} />
      )}
      {help && (
        <div className="spg-cover spg-cover--soft" onClick={() => setHelp(false)}>
          <div className="spg-card spg-help" role="dialog" aria-modal="true" aria-labelledby="spg-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="spg-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="spg-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="spg-card__btns">
              <button type="button" className="spg-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="spg-hbtn spg-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="spg-credit">Based on Snack Hole by SamadiPour (MIT licence), github.com/SamadiPour/snack-hole-game, played in reverse. Its music is free (CC0) from OpenGameArt: OwlishMedia, Memoraphile, Joth, Ruskerdax, Of Far Different Nature, MintoDog and Synth-thetic.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'overtime': return 'Extra time! Keep building.';
    case 'bonus': return 'Rent collected!';
    case 'shop': return 'Bought!';
  }
}
