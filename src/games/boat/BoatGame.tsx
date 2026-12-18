/**
 * Paper Boat (docs/BOAT-PLAN.md): the whole game screen. The river (./river, heybono's MIT Paper Boat with the same water,
 * spawning, steering, scoring and sounds) runs on a full-window canvas; at each maths moment (bailing out when the boat
 * sinks, a lock gate on the way, the lantern bonus after a sail, a Boat Shed buy) the game asks here, and the shared
 * question pop-up shows the next question of the voyage, which the server made from the pupil's own focus and marks
 * (way A). A right answer gives the reward; a wrong one shows the right answer and the game carries on without it.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BONUS_MULTIPLIER, LOCK_LANTERNS, MOMENT_LINE, MOMENT_TITLE, VISIT_QUESTIONS, type Activity } from '../../../shared/boat/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { BoatError, type BoatBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { RiverCanvas, type RiverControl, type RiverHud, type SailEnd } from './river/RiverCanvas';
import { LOOKS, afterSail, readStash, writeStash, type Stash } from './river/stash';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './boat.css';

/** The painted home card behind "Opening Paper Boat…" (docs/boat-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/boat.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;
/** The Boat Shed's painted boats (docs/boat-art/config.json), by look id. */
const LOOK_ART: Record<string, string> = Object.fromEntries(
  Object.entries(import.meta.glob<string>('./art/looks/*.webp', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [
    path.replace(/^.*\/([^/]+)\.webp$/, '$1'),
    url,
  ]),
);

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

type Screen =
  | { kind: 'title' }
  | { kind: 'shed' }
  | { kind: 'sail'; sunk: boolean }
  | { kind: 'done'; end: SailEnd; best: boolean; bonus: 'ready' | 'won' | 'tried'; lanterns: number };

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function BoatGame({ backend, trial = false }: { backend: BoatBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [screen, setScreen] = useState<Screen>({ kind: 'title' });
  const [stash, setStash] = useState<Stash>(() => readStash(null));
  const [hud, setHud] = useState<RiverHud>({ state: 'title', score: 0, lanterns: 0, soak: 0 });
  /** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();
  const river = useRef<RiverControl>(null);

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const stashNow = useRef(stash);
  stashNow.current = stash;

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
      setStash(readStash(typeof data.stash?.text === 'string' ? data.stash.text : null));
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof BoatError ? e.message : 'Paper Boat couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  // The game's own save: one at a time, in order; a clash takes the version kept and saves again.
  const save = useCallback(
    (next: Stash) => {
      setStash(next);
      stashNow.current = next;
      const text = writeStash(next);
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
        flash(e instanceof BoatError ? e.message : 'Paper Boat couldn’t get a question. Try again in a moment.');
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
        if (soundOn) speak(SAY_VISIT_DONE, VOICE_FOLDER);
      }
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: rewardLine(a.activity) } : {}),
      };
    } catch (e) {
      // Not marked (the voyage moved on, or no internet): it counts as not right, and a fresh voyage is fetched next time.
      if (e instanceof BoatError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- the game's own flow

  const setSail = () => {
    setScreen({ kind: 'sail', sunk: false });
    river.current?.start();
  };

  const toHarbour = () => {
    river.current?.toTitle();
    setScreen({ kind: 'title' });
  };

  const onSunk = useCallback(() => setScreen({ kind: 'sail', sunk: true }), []);

  const onLock = useCallback(() => {
    void ask('lock').then((right) => river.current?.openLock(right));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  const onOver = useCallback(
    (end: SailEnd) => {
      const before = stashNow.current;
      const next = afterSail(before, end);
      save(next);
      setScreen({ kind: 'done', end, best: end.score > before.best && before.sails > 0, bonus: end.lanterns > 0 ? 'ready' : 'tried', lanterns: end.lanterns });
    },
    [save],
  );

  async function bailOut() {
    const right = await ask('bail');
    if (!right) return;
    river.current?.bail();
    setScreen({ kind: 'sail', sunk: false });
  }

  async function lanternBonus() {
    if (screen.kind !== 'done' || screen.bonus !== 'ready') return;
    const s = screen;
    const right = await ask('bonus');
    const extra = right ? s.end.lanterns * (BONUS_MULTIPLIER - 1) : 0;
    if (right) save({ ...stashNow.current, lanterns: stashNow.current.lanterns + extra });
    setScreen({ ...s, bonus: right ? 'won' : 'tried', lanterns: s.lanterns + extra });
  }

  async function buy(id: string) {
    const look = LOOKS.find((l) => l.id === id);
    if (!look || stash.looks.includes(id) || stash.lanterns < look.price) return;
    const right = await ask('shop');
    if (!right) return;
    const now = stashNow.current;
    save({ ...now, lanterns: now.lanterns - look.price, looks: [...now.looks, id], wear: id });
  }

  const wear = (id: string | null) => save({ ...stash, wear: id });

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
  const paused = guide !== null || help || goals;
  const sailing = screen.kind === 'sail' ? screen : null;
  const look = LOOKS.find((l) => l.id === stash.wear) ?? null;

  return (
    <div className="pb-window">
      {ready && (
        <RiverCanvas ref={river} look={look} paused={paused} sound={soundOn} onHud={setHud} onSunk={onSunk} onLock={onLock} onOver={onOver} />
      )}
      {status.kind !== 'ready' && (
        <div className="pb-cover pb-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="pb-card" role="status">
            {status.kind === 'loading' && <p>Opening Paper Boat…</p>}
            {status.kind === 'off' && <p>Your teacher has turned Paper Boat off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="pb-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && screen.kind === 'title' && (
        <div className="pb-title">
          <div className="pb-title__box">
            <h1 className="pb-logo">Paper Boat</h1>
            <p className="pb-sub">{OPENING}</p>
            <p className="pb-how">Catch lanterns · dodge the bumps · steer with a drag, the mouse or the arrow keys</p>
            <div className="pb-row">
              <button type="button" className="pb-big" onClick={setSail} autoFocus>Set sail</button>
              <button type="button" className="pb-big pb-big--quiet" onClick={() => setScreen({ kind: 'shed' })}>🎨 Boat Shed</button>
            </div>
            <p className="pb-best">
              <span>🏮 {stash.lanterns} lanterns</span>
              {stash.best > 0 && <span>Best {stash.best}</span>}
            </p>
          </div>
        </div>
      )}

      {ready && screen.kind === 'shed' && (
        <div className="pb-menu">
          <div className="pb-menu__inner">
            <h1 className="pb-menu__title">The Boat Shed</h1>
            <p className="pb-menu__sub">
              <span className="pb-chip">🏮 {stash.lanterns} lanterns</span>
              <span className="pb-chip pb-chip--quiet">Every buy needs a right answer. A wrong answer keeps your lanterns.</span>
            </p>
            <ul className="pb-looks">
              <li>
                <button type="button" className={`pb-look${stash.wear === null ? ' pb-look--on' : ''}`} onClick={() => wear(null)}>
                  <span className="pb-look__pic" aria-hidden="true">{LOOK_ART.plain ? <img src={LOOK_ART.plain} alt="" /> : '⛵'}</span>
                  <span className="pb-look__name">Plain paper</span>
                  <span className="pb-look__price">{stash.wear === null ? 'Sailing' : 'Sail it'}</span>
                </button>
              </li>
              {LOOKS.map((l) => {
                const have = stash.looks.includes(l.id);
                const afford = stash.lanterns >= l.price;
                return (
                  <li key={l.id}>
                    <button
                      type="button" className={`pb-look${stash.wear === l.id ? ' pb-look--on' : ''}`} disabled={!have && !afford}
                      onClick={() => (have ? wear(l.id) : void buy(l.id))}
                      aria-label={have ? `${l.name}: ${stash.wear === l.id ? 'sailing' : 'sail it'}` : `${l.name}: ${l.price} lanterns`}
                    >
                      <span className="pb-look__pic" aria-hidden="true">{LOOK_ART[l.id] ? <img src={LOOK_ART[l.id]} alt="" /> : l.emoji}</span>
                      <span className="pb-look__name">{l.name}</span>
                      <span className="pb-look__price">{have ? (stash.wear === l.id ? 'Sailing' : 'Sail it') : `🏮 ${l.price}`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="pb-row">
              <button type="button" className="pb-big" onClick={setSail}>Set sail</button>
              <button type="button" className="pb-big pb-big--quiet" onClick={() => setScreen({ kind: 'title' })}>Back</button>
            </div>
          </div>
        </div>
      )}

      {ready && (sailing || screen.kind === 'done') && (
        <div className="pb-hud" aria-live="off">
          <span className="pb-score" aria-label={`Score ${hud.score}`}>{hud.score}</span>
          <span className="pb-chip pb-chip--dark" aria-label={`${hud.lanterns} lanterns`}><i className="pb-lan" aria-hidden="true" /> {hud.lanterns}</span>
          <span className="pb-drops" aria-label={`${3 - hud.soak} of 3 dry`}>
            {[0, 1, 2].map((i) => <b key={i} className={i < hud.soak ? 'pb-drop pb-drop--wet' : 'pb-drop'} aria-hidden="true" />)}
          </span>
        </div>
      )}

      {ready && sailing?.sunk && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-dead" role="dialog" aria-modal="true" aria-labelledby="pb-dead-title">
            <h2 id="pb-dead-title" className="pb-dead__words">Soaked through!</h2>
            <p>Answer a maths question to bail out the water and keep sailing.</p>
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => river.current?.endSail()}>End the sail</button>
              <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => void bailOut()} autoFocus>🪣 Bail out</button>
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'done' && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-done" role="dialog" aria-modal="true" aria-labelledby="pb-done-title">
            <h2 id="pb-done-title">{screen.best ? 'New best!' : 'What a sail!'}</h2>
            <p className="pb-done__score">{screen.end.score}</p>
            <dl className="pb-done__stats">
              <div><dt>Lanterns</dt><dd>+{screen.lanterns}</dd></div>
              <div><dt>Sailed</dt><dd>{screen.end.seconds}s</dd></div>
              <div><dt>Best</dt><dd>{Math.max(stash.best, screen.end.score)}</dd></div>
            </dl>
            {screen.bonus === 'ready' && <p className="pb-done__note">🏮 Lantern bonus: a right answer doubles these {screen.end.lanterns} lanterns.</p>}
            {screen.bonus === 'won' && <p className="pb-done__note">🏮 Bonus won! Double lanterns.</p>}
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => setScreen({ kind: 'shed' })}>🎨 Boat Shed</button>
              {screen.bonus === 'ready' ? (
                <>
                  <button type="button" className="pb-hbtn" onClick={setSail}>Sail again</button>
                  <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => void lanternBonus()} autoFocus>🏮 Lantern bonus</button>
                </>
              ) : (
                <button type="button" className="pb-hbtn pb-hbtn--main" onClick={setSail} autoFocus>Sail again</button>
              )}
            </div>
          </div>
        </div>
      )}

      {ready && (
        <>
          <div className="pb-top">
            <HubButtons
              onHelp={() => setHelp(true)} onGoals={() => setGoals(true)}
              onBack={screen.kind === 'shed' || screen.kind === 'done' ? toHarbour : null}
            />
            <span className="pb-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`pb-dot ${i < answered ? 'pb-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="pb-visit__words">{visitLine(answered)}</span>
            </span>
          </div>
          {toast && <p className="pb-toast" role="status">{toast}</p>}
          <AchievementPop games={['boat']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['boat']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="boat"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-guide" role="dialog" aria-modal="true" aria-labelledby="pb-guide-title">
            <p className="pb-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="pb-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="pb-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="pb-hbtn pb-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="pb-cover pb-cover--soft" onClick={() => setHelp(false)}>
          <div className="pb-card pb-help" role="dialog" aria-modal="true" aria-labelledby="pb-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="pb-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="pb-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="pb-credit">
              Paper Boat is by heybono, MIT licence: github.com/heybono/paper-boat. The rainy street, the water, the rules and
              the sounds are from that game; the lock gates, the Boat Shed and the pictures were added for Games Hub.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'bail': return 'Bailed out! Keep sailing.';
    case 'lock': return `The gate opens! +${LOCK_LANTERNS} lanterns.`;
    case 'bonus': return 'Bonus! Double lanterns.';
    case 'shop': return 'Bought! Set sail in style.';
  }
}
