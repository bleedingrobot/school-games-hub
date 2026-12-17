/**
 * Cozy Island (docs/COZY-PLAN.md): the whole game screen. The 3D island (./island, ported from Juwen Lie's MIT Cozy
 * Island) runs in a full-window layer; at each maths moment it asks here, and the shared question pop-up shows the next
 * question of the visit, which the server made from the pupil's own focus and marks (way A). A right answer lets the
 * island give its reward; a wrong one shows the right answer and the island holds the reward back.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, type Activity } from '../../../shared/cozy/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { CozyError, type CozyBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { startIsland, type IslandHandle } from './island';
import { islandPicture } from './island/art';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './cozy.css';

/** The painted island behind "Rowing to the island…" (docs/cozy-collect-art/config.json). */
const COVER = islandPicture('scenes', 'cover-800');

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
export function CozyGame({ backend, trial = false }: { backend: CozyBackend; trial?: boolean }) {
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
  const island = useRef<IslandHandle | null>(null);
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
      if (!data.island && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof CozyError ? e.message : 'Cozy Island couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // The island's own save: one at a time, in order; a clash takes the version kept and saves again.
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
        flash(e instanceof CozyError ? e.message : 'The island couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      island.current?.setPaused(true);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  // The island itself, once loaded (and again after a StrictMode remount).
  const ready = status.kind === 'ready' ? status.data : null;
  useEffect(() => {
    if (!ready || !stage.current) return;
    const handle = startIsland(stage.current, ready.island, { ask, save });
    island.current = handle;
    return () => {
      handle.destroy();
      island.current = null;
    };
  }, [ready, ask, save]);

  useEffect(() => island.current?.setSound(soundOn), [soundOn, ready]);
  useEffect(() => island.current?.setPaused(asking !== null || guide !== null || help || goals), [asking, guide, help, goals]);
  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    island.current?.setPaused(false);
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
      if (e instanceof CozyError && e.code === 'ended') visit.current = null;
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
    <div className="ci-window">
      <div className="ci-stage" ref={stage} />
      {status.kind !== 'ready' && (
        <div className="ci-cover ci-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="ci-card" role="status">
            {status.kind === 'loading' && <p>Rowing to the island…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Cozy Island off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="ci-hbtn ci-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="ci-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          <div className="ci-top">
            <span className="ci-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`ci-dot ${i < answered ? 'ci-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="ci-visit__words">{visitLine(answered)}</span>
            </span>
            <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
          </div>
          {toast && <p className="ci-toast" role="status">{toast}</p>}
          <AchievementPop games={['cozy']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['cozy']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="cozy"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="ci-cover ci-cover--soft">
          <div className="ci-card ci-guide" role="dialog" aria-modal="true" aria-labelledby="ci-guide-title">
            <p className="ci-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="ci-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="ci-card__btns">
              <button type="button" className="ci-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="ci-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="ci-hbtn ci-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && (
        <Goals
          load={loadTallies}
          collections={island.current?.collections() ?? null}
          onClose={() => setGoals(false)}
        />
      )}
      {help && (
        <div className="ci-cover ci-cover--soft" onClick={() => setHelp(false)}>
          <div className="ci-card ci-help" role="dialog" aria-modal="true" aria-labelledby="ci-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="ci-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="ci-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="ci-card__btns">
              <button type="button" className="ci-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="ci-hbtn ci-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="ci-credit">The island comes from Cozy Island by Juwen Lie (MIT licence).</p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'fish': return 'You landed it!';
    case 'garden': return 'Picked!';
    case 'cook': return 'Yum, it’s ready!';
    case 'bird': return 'Snap! Photo taken.';
  }
}
