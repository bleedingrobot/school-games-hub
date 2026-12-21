/**
 * Menagerie (docs/MENAGERIE-PLAN.md): the whole game screen. The 3D stack (./stack, ported from Fidget Robot's MIT
 * Menagerie) runs in a full-window layer. Three maths moments sit on top of it: a rescue when the tower falls (the stack
 * asks), and the glue pot and swap buttons along the bottom. Each shows the next question of the zoo crate in the shared
 * question pop-up; the server made it from the pupil's own focus and marks it (way A). A right answer lets the stack do
 * the thing; a wrong one shows the right answer.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { GLUE_EVERY, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, type Activity } from '../../../shared/menagerie/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MenagerieError, type LoadReply, type MenagerieBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { hasWebGL2, startMenagerie, type MenagerieHandle, type MenagerieState } from './stack/engine';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, SAY_VISIT_DONE, VOICE_FOLDER, runOver, visitDone, visitLine } from './words';
import './menagerie.css';

/** The painted home card behind "Opening Menagerie…" (docs/menagerie-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/menagerie-small.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

const REWARD: Record<Activity, string> = { rescue: 'Rescued! The tower is back.', glue: 'Glued! That part can’t fall now.', swap: 'Swapped!' };

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function MenagerieGame({ backend, trial = false }: { backend: MenagerieBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [game, setGame] = useState<MenagerieState | null>(null);
  const [ended, setEnded] = useState<{ height: number; best: number } | null>(null);
  const [starting, setStarting] = useState(true);
  const [engineKey, setEngineKey] = useState(0);
  /** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const best = useRef(0);
  const { soundOn } = useSound();

  const stage = useRef<HTMLDivElement>(null);
  const stack = useRef<MenagerieHandle | null>(null);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);

  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      visit.current = data.visit;
      best.current = data.tallies.best;
      setAnswered(data.visit?.answered ?? 0);
      setStatus({ kind: 'ready', data });
      if (data.tallies.runs === 0 && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof MenagerieError ? e.message : 'Menagerie couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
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
        flash(e instanceof MenagerieError ? e.message : 'Menagerie couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      stack.current?.setPaused(true);
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  const runEnded = useCallback(
    (height: number) => {
      const before = best.current;
      best.current = Math.max(before, height);
      setEnded({ height, best: best.current });
      void backend.run(height).then((r) => { best.current = Math.max(best.current, r.best); }).catch(() => {});
    },
    [backend],
  );

  // The stack itself, once loaded (and again after a StrictMode remount or a fault).
  const ready = status.kind === 'ready' ? status.data : null;
  const webgl = useRef(typeof document === 'undefined' ? true : hasWebGL2());
  useEffect(() => {
    if (!ready || !stage.current || !webgl.current) return;
    let handle: MenagerieHandle | null = null;
    let gone = false;
    setStarting(true);
    startMenagerie(stage.current, {
      ask: (moment) => ask(moment),
      state: setGame,
      runEnded,
      fault: () => setEngineKey((k) => k + 1),
    }).then((h) => {
      if (gone) return h.destroy();
      handle = h;
      stack.current = h;
      h.setSound(soundOnRef.current);
      setStarting(false);
    }).catch((e: unknown) => {
      if (!gone) setStatus({ kind: 'failed', why: 'The animals couldn’t be loaded. Check the internet and try again.' });
      console.error('Menagerie failed to start', e);
    });
    return () => {
      gone = true;
      handle?.destroy();
      stack.current = null;
      setGame(null);
    };
  }, [ready, ask, runEnded, engineKey]);

  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;
  useEffect(() => stack.current?.setSound(soundOn), [soundOn, starting]);
  useEffect(() => stack.current?.setPaused(asking !== null || guide !== null || help || goals), [asking, guide, help, goals, starting]);
  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
    if (marked.current) {
      marked.current = false;
      setEarnKey((k) => (k ?? 0) + 1);
    }
    stack.current?.setPaused(false);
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
      // Not marked (the crate moved on, or no internet): it counts as not right, and a fresh crate is fetched next time.
      if (e instanceof MenagerieError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  async function takeMoment(activity: 'glue' | 'swap') {
    if (asking) return;
    const right = await ask(activity);
    if (!right) return;
    if (activity === 'glue') stack.current?.glue();
    else stack.current?.swap();
  }

  function playAgain() {
    setEnded(null);
    stack.current?.restart();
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

  const noWebgl = !!ready && !webgl.current;
  const sinceGlue = game ? Math.min(GLUE_EVERY, game.sinceGlue) : 0;

  return (
    <div className="mng-window">
      <div className="mng-stage" ref={stage} />
      {(status.kind !== 'ready' || noWebgl || starting) && (
        <div className="mng-cover mng-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="mng-card" role="status">
            {status.kind === 'loading' && <p>Opening Menagerie…</p>}
            {status.kind === 'ready' && !noWebgl && <p>Waking the animals…</p>}
            {noWebgl && <p>This device can’t show the 3D animals. Try a newer browser or another device.</p>}
            {status.kind === 'off' && <p>Your teacher has turned Menagerie off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="mng-hbtn mng-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="mng-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}
      {ready && (
        <>
          <div className="mng-top">
            <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} />
            <span className="mng-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`mng-dot ${i < answered ? 'mng-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="mng-visit__words">{visitLine(answered)}</span>
            </span>
          </div>
          {game && !game.lost && (
            <div className="mng-moves">
              <button type="button" className={`mng-move${game.canGlue ? ' mng-move--ready' : ''}`} disabled={!game.canGlue || !!asking} onClick={() => void takeMoment('glue')}>
                <span aria-hidden="true">🍯</span> Glue
                <span className="mng-move__count">{game.canGlue ? 'ready!' : `${sinceGlue}/${GLUE_EVERY}`}</span>
              </button>
              <span className="mng-rescues" title="Rescues left this run" aria-label={`${game.rescuesLeft} rescues left this run`}>
                {Array.from({ length: game.rescuesLeft }, (_, i) => <span key={i} aria-hidden="true">🛟</span>)}
              </span>
              <button type="button" className="mng-move" disabled={!game.canSwap || !!asking} onClick={() => void takeMoment('swap')}>
                <span aria-hidden="true">🔄</span> Swap
              </button>
            </div>
          )}
          {ended && game?.lost && (
            <div className="mng-end">
              <div className="mng-card">
                <h2>{runOver(ended.height, ended.best)}</h2>
                <button type="button" className="mng-hbtn mng-hbtn--main" onClick={playAgain} autoFocus>Play again</button>
              </div>
            </div>
          )}
          {toast && <p className="mng-toast" role="status">{toast}</p>}
          <AchievementPop games={['menagerie']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['menagerie']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="menagerie"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="mng-cover mng-cover--soft">
          <div className="mng-card mng-guide" role="dialog" aria-modal="true" aria-labelledby="mng-guide-title">
            <p className="mng-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="mng-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="mng-card__btns">
              <button type="button" className="mng-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="mng-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="mng-hbtn mng-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="mng-cover mng-cover--soft" onClick={() => setHelp(false)}>
          <div className="mng-card mng-help" role="dialog" aria-modal="true" aria-labelledby="mng-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="mng-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="mng-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="mng-card__btns">
              <button type="button" className="mng-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="mng-hbtn mng-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="mng-credit">Based on Menagerie by Fidget Robot (MIT licence), github.com/fidgetbot/menagerie: the game, its animals and their shapes. Physics by Rapier (Apache 2.0). The sounds are made for Games Hub.</p>
          </div>
        </div>
      )}
    </div>
  );
}
