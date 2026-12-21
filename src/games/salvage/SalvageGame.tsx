/**
 * Deep Salvage (docs/SALVAGE-PLAN.md): the whole game screen. The sea (./sea, Brombach Technologies' MIT Deep Salvage on
 * Babylon.js, same world, rules, sounds and screens) runs on a full-window canvas. At each maths moment (fitting an
 * upgrade, the appraisal when docking with a haul, the emergency winch, a recharge) the sea waits and asks here, and the
 * shared question pop-up shows the next question of the trip, which the server made from the pupil's own focus and marks
 * (way A). A right answer gives the reward; a wrong one shows the right answer and the game carries on without it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { APPRAISE_BONUS, MOMENT_LINE, MOMENT_TITLE, RECHARGE_AMOUNT, RECHARGE_BELOW, VISIT_QUESTIONS, type Activity } from '../../../shared/salvage/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { SalvageError, type LoadReply, type SalvageBackend, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import type { SeaHooks, SeaState } from './sea/game/hooks';
import type { Sea } from './sea/start';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './salvage.css';

/** The painted home card behind "Opening Deep Salvage…" (docs/salvage-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/salvage.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'upgrade': return 'Fitted! Your sub is better.';
    case 'appraise': return `Great eye! The haul pays ${Math.round(APPRAISE_BONUS * 100)}% more.`;
    case 'winch': return 'Winched up safe, finds and all!';
    case 'recharge': return `Battery +${Math.round(RECHARGE_AMOUNT * 100)}%!`;
  }
}

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** The saved game is kept as text in the stash ({ text }); anything odd starts fresh. */
function readSaved(stash: Record<string, unknown> | null): unknown {
  const text = stash?.text;
  if (typeof text !== 'string' || !text) return null;
  try {
    const v = JSON.parse(text) as unknown;
    return v && typeof v === 'object' ? v : null;
  } catch {
    return null;
  }
}

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function SalvageGame({ backend, trial = false }: { backend: SalvageBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [seaState, setSeaState] = useState<SeaState | 'starting' | 'failed'>('starting');
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn, setSoundOn } = useSound();
  const soundNow = useRef(soundOn);
  soundNow.current = soundOn;

  const box = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);
  const sea = useRef<Sea | null>(null);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());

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
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof SalvageError ? e.message : 'Deep Salvage couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // The game's own save: one at a time, in order; a clash takes the version kept and saves again.
  const store = useCallback(
    (data: unknown) => {
      let text: string;
      try {
        text = JSON.stringify(data);
      } catch {
        return;
      }
      saving.current = saving.current.then(async () => {
        for (let tries = 0; tries < 2; tries++) {
          try {
            const r = await backend.save(version.current, { text });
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
        flash(e instanceof SalvageError ? e.message : 'Deep Salvage couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      return new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean) {
    const resolve = resolver.current;
    resolver.current = null;
    setAsking(null);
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
        if (soundNow.current) speak(SAY_VISIT_DONE, VOICE_FOLDER);
      }
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: rewardLine(a.activity) } : {}),
      };
    } catch (e) {
      // Not marked (the trip moved on, or no internet): it counts as not right, and a fresh trip is fetched next time.
      if (e instanceof SalvageError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- the sea

  const askRef = useRef(ask);
  askRef.current = ask;
  const ready = status.kind === 'ready';
  const saved = ready ? readSaved(status.data.stash) : null;
  const savedRef = useRef(saved);
  savedRef.current = saved;

  useEffect(() => {
    if (!ready || !box.current || !ui.current) return;
    let gone = false;
    const hooks: SeaHooks = {
      saved: savedRef.current,
      store,
      ask: (moment) => askRef.current(moment),
      state: (s) => setSeaState(s),
      toggleSound: () => {
        const on = !soundNow.current;
        setSoundOn(on);
        return on;
      },
      soundOn: soundNow.current,
      turns: status.data.turns ?? null,
      today: status.data.today ?? '',
      appraiseBonus: APPRAISE_BONUS,
      rechargeAmount: RECHARGE_AMOUNT,
      rechargeBelow: RECHARGE_BELOW,
    };
    // Babylon.js loads only now, when the game opens.
    void import('./sea/start')
      .then(({ startSea }) => (gone ? null : startSea(box.current!, ui.current!, hooks, () => gone)))
      .then((s) => {
        if (!s) return;
        if (gone) s.stop();
        else sea.current = s;
      })
      .catch((e) => {
        console.error(e);
        if (!gone) setSeaState('failed');
      });
    return () => {
      gone = true;
      sea.current?.stop();
      sea.current = null;
    };
  }, [ready, store, setSoundOn]);

  useEffect(() => sea.current?.setVolume(soundOn ? 1 : 0), [soundOn]);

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

  const offDive = seaState === 'ship' || seaState === 'menu' || seaState === 'ending' || seaState === 'starting';
  const showButtons = ready && offDive && !asking;

  return (
    <div className="sv-window">
      {ready && (
        <div className="sv-sea" ref={box}>
          <div ref={ui} className="sv-sea__ui" />
        </div>
      )}
      {(status.kind !== 'ready' || seaState === 'starting' || seaState === 'failed') && (
        <div className="sv-cover sv-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="sv-card" role="status">
            <h1 className="sv-logo">Deep Salvage</h1>
            {(status.kind === 'loading' || (ready && seaState === 'starting')) && <p>{OPENING}</p>}
            {(status.kind === 'loading' || (ready && seaState === 'starting')) && <p className="sv-wait">Opening Deep Salvage…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Deep Salvage off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="sv-hbtn sv-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            {ready && seaState === 'failed' && <p>This device couldn’t start the 3D sea. Try another browser, or a newer device.</p>}
            <a className="sv-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {showButtons && (
        <div className="sv-top">
          <HubButtons onHelp={() => setHelp(true)} onGoals={() => setGoals(true)} onBack={null} />
          <span className="sv-visit" aria-label={visitLine(answered)}>
            {visitLine(answered)}
            <span className="sv-dots" aria-hidden="true">
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => <i key={i} className={i < answered ? 'sv-dot sv-dot--on' : 'sv-dot'} />)}
            </span>
          </span>
        </div>
      )}

      {ready && earnKey !== null && !asking && (
        <div className="sv-earn">
          <AchievementPop games={['salvage']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['salvage']} watch={earnKey} />
        </div>
      )}

      {toast && <div className="sv-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="salvage"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="sv-cover sv-cover--soft">
          <div className="sv-card sv-guide" role="dialog" aria-modal="true" aria-labelledby="sv-guide-title">
            <p className="sv-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="sv-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="sv-card__btns">
              <button type="button" className="sv-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="sv-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="sv-hbtn sv-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="sv-cover sv-cover--soft" onClick={() => setHelp(false)}>
          <div className="sv-card sv-help" role="dialog" aria-modal="true" aria-labelledby="sv-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="sv-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <div className="sv-card__btns">
              <button type="button" className="sv-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="sv-hbtn sv-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
