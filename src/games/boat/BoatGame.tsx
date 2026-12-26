/**
 * Paper Boat (docs/BOAT-PLAN.md): the whole game screen. The river (./river, heybono's MIT Paper Boat with the same water,
 * spawning, steering, scoring and sounds) runs on a full-window canvas, as 15 voyages (one more opens a NZ day; they earn
 * lanterns for boats) or the endless Storm run (it earns pearls for flags and wakes). At each maths moment (bailing out
 * when the boat sinks, a lock gate on the way, the bonus after a sail, a Boat Shed buy) the game asks here, and the shared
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
import { LANTERN_SHARE, LEVELS, MOST_BUMPS, STAR_LANTERNS, starsFor, type Level } from './river/levels';
import { RiverCanvas, type HomeEnd, type RiverControl, type RiverHud, type SailEnd } from './river/RiverCanvas';
import { FLAGS, LOOKS, WAKES, afterStorm, afterVoyage, nzToday, readStash, writeStash, type Flag, type Stash, type Wake } from './river/stash';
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
  maxLength: q.maxLength, input: q.input, figure: q.figure, literacy: q.literacy,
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

type Bonus = 'ready' | 'won' | 'tried';

type Screen =
  | { kind: 'title' }
  | { kind: 'voyages' }
  | { kind: 'shed'; tab: 'boats' | 'flags' }
  | { kind: 'sail'; sunk: boolean; level: Level | null }
  /** A Storm run ended: its pearls. */
  | { kind: 'done'; end: SailEnd; best: boolean; bonus: Bonus; pearls: number }
  /** A voyage reached its harbour. */
  | { kind: 'home'; level: Level; end: HomeEnd; stars: number; newStars: number; pay: number; opened: boolean; tomorrow: boolean; bonus: Bonus }
  /** A voyage ended before the harbour. */
  | { kind: 'lost'; level: Level; far: number };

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
  const [hud, setHud] = useState<RiverHud>({ state: 'title', score: 0, lanterns: 0, soak: 0, far: -1 });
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
    async (activity: Activity): Promise<boolean | null> => {
      let v = visit.current;
      try {
        if (!v || v.answered >= v.questions.length) {
          v = await backend.start();
          visit.current = v;
          setAnswered(v.answered);
        }
      } catch (e) {
        flash(e instanceof BoatError ? e.message : 'Paper Boat couldn’t get a question. Try again in a moment.');
        return null;
      }
      const question = v.questions[v.answered];
      if (!question) return null;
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

  const markFailed = useRef(false);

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
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer, end: r.end,
        ...(r.correct ? { reward: rewardLine(a.activity) } : {}),
      };
    } catch (e) {
      // Not marked (the voyage moved on, or no internet): it counts as not right, and a fresh voyage is fetched next time.
      if (e instanceof BoatError && e.code === 'ended') visit.current = null;
      markFailed.current = true;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- the game's own flow

  const setSail = (level: Level | null) => {
    setScreen({ kind: 'sail', sunk: false, level });
    river.current?.start(level);
  };

  const toHarbour = () => {
    river.current?.toTitle();
    setScreen({ kind: 'title' });
  };

  const onSunk = useCallback(() => setScreen((s) => (s.kind === 'sail' ? { ...s, sunk: true } : s)), []);

  const onLock = useCallback(() => {
    // The gate opens only on a right answer (James, 20 Dec 2026): a wrong one shows the answer and asks again. If no
    // question can be fetched or marked (no internet), it opens anyway so the boat isn't stuck.
    void (async () => {
      for (;;) {
        markFailed.current = false;
        const right = await ask('lock');
        if (river.current?.state() !== 'lock') return;
        if (right !== false || markFailed.current) return river.current.openLock(right === true);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  const sailingLevel = useRef<Level | null>(null);
  sailingLevel.current = screen.kind === 'sail' ? screen.level : null;

  const onOver = useCallback(
    (end: SailEnd) => {
      const level = sailingLevel.current;
      if (level) {
        setScreen({ kind: 'lost', level, far: Math.min(99, Math.round((hudNow.current.far ?? 0))) });
        return;
      }
      const before = stashNow.current;
      save(afterStorm(before, end));
      setScreen({ kind: 'done', end, best: end.score > before.best && before.best > 0, bonus: end.lanterns > 0 ? 'ready' : 'tried', pearls: end.lanterns });
    },
    [save],
  );

  const onHome = useCallback(
    (end: HomeEnd) => {
      const level = sailingLevel.current;
      if (!level) return;
      const stars = starsFor(end);
      const r = afterVoyage(stashNow.current, level.n, { stars, lanterns: end.lanterns, seconds: end.seconds }, nzToday());
      save(r.stash);
      setScreen({ kind: 'home', level, end, stars, newStars: r.newStars, pay: r.pay, opened: r.opened, tomorrow: r.tomorrow, bonus: r.pay > 0 ? 'ready' : 'tried' });
    },
    [save],
  );

  const hudNow = useRef(hud);
  hudNow.current = hud;

  async function bailOut() {
    const right = await ask('bail');
    if (!right) return;
    river.current?.bail();
    setScreen((s) => (s.kind === 'sail' ? { ...s, sunk: false } : s));
  }

  async function bonusAsk() {
    if ((screen.kind !== 'done' && screen.kind !== 'home') || screen.bonus !== 'ready') return;
    const s = screen;
    const right = await ask('bonus');
    if (s.kind === 'done') {
      const extra = right ? s.pearls * (BONUS_MULTIPLIER - 1) : 0;
      if (right) save({ ...stashNow.current, pearls: stashNow.current.pearls + extra });
      setScreen({ ...s, bonus: right ? 'won' : 'tried', pearls: s.pearls + extra });
    } else {
      const extra = right ? s.pay * (BONUS_MULTIPLIER - 1) : 0;
      if (right) save({ ...stashNow.current, lanterns: stashNow.current.lanterns + extra });
      setScreen({ ...s, bonus: right ? 'won' : 'tried', pay: s.pay + extra });
    }
  }

  async function buy(id: string) {
    const look = LOOKS.find((l) => l.id === id);
    if (!look || stash.looks.includes(id) || stash.lanterns < look.price) return;
    const right = await ask('shop');
    if (!right) return;
    const now = stashNow.current;
    save({ ...now, lanterns: now.lanterns - look.price, looks: [...now.looks, id], wear: id });
  }

  async function buyFlag(f: Flag) {
    if (stash.flags.includes(f.id) || stash.pearls < f.price) return;
    if (!(await ask('shop'))) return;
    const now = stashNow.current;
    save({ ...now, pearls: now.pearls - f.price, flags: [...now.flags, f.id], flag: f.id });
  }

  async function buyWake(w: Wake) {
    if (stash.wakes.includes(w.id) || stash.pearls < w.price) return;
    if (!(await ask('shop'))) return;
    const now = stashNow.current;
    save({ ...now, pearls: now.pearls - w.price, wakes: [...now.wakes, w.id], wake: w.id });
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
  const flagOn = FLAGS.find((f) => f.id === stash.flag) ?? null;
  const wakeOn = WAKES.find((w) => w.id === stash.wake) ?? null;
  const totalStars = Object.values(stash.voyages).reduce((n, b) => n + b.stars, 0);
  const storm = sailing ? !sailing.level : screen.kind === 'done';
  const hudLevel = sailing ? sailing.level : screen.kind === 'home' || screen.kind === 'lost' ? screen.level : null;
  const today = nzToday();
  const waitsForTomorrow = stash.openedOn === today && (stash.voyages[String(stash.open)]?.stars ?? 0) > 0;

  return (
    <div className="pb-window">
      {ready && (
        <RiverCanvas ref={river} look={look} flag={flagOn} wake={wakeOn} paused={paused} sound={soundOn} onHud={setHud} onSunk={onSunk} onLock={onLock} onOver={onOver} onHome={onHome} />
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
              <button type="button" className="pb-big" onClick={() => setScreen({ kind: 'voyages' })} autoFocus>⛵ Voyages</button>
              <button type="button" className="pb-big pb-big--storm" onClick={() => setSail(null)}>⛈️ Storm run</button>
              <button type="button" className="pb-big pb-big--quiet" onClick={() => setScreen({ kind: 'shed', tab: 'boats' })}>🎨 Boat Shed</button>
            </div>
            <p className="pb-best">
              <span>🏮 {stash.lanterns} lanterns</span>
              <span><i className="pb-pearl" aria-hidden="true" /> {stash.pearls} pearls</span>
              <span>⭐ {totalStars} of {LEVELS.length * 3}</span>
              {stash.best > 0 && <span>Storm best {stash.best}</span>}
            </p>
          </div>
        </div>
      )}

      {ready && screen.kind === 'voyages' && (
        <div className="pb-menu">
          <div className="pb-menu__inner">
            <h1 className="pb-menu__title">Voyages</h1>
            <p className="pb-menu__sub">
              <span className="pb-chip">⭐ {totalStars} of {LEVELS.length * 3}</span>
              <span className="pb-chip pb-chip--quiet">Sail to the harbour. A new voyage opens each day.</span>
            </p>
            <ol className="pb-levels">
              {LEVELS.map((lv) => {
                const best = stash.voyages[String(lv.n)];
                const open = lv.n <= stash.open;
                const why = lv.n === stash.open + 1 && waitsForTomorrow ? 'Opens tomorrow' : `Reach voyage ${lv.n - 1} first`;
                return (
                  <li key={lv.n}>
                    <button
                      type="button" className={`pb-level${open ? '' : ' pb-level--shut'}${lv.n === stash.open && !best ? ' pb-level--new' : ''}`}
                      disabled={!open} onClick={() => setSail(lv)}
                      aria-label={open ? `Voyage ${lv.n}, ${lv.name}: ${best ? `${best.stars} of 3 stars` : 'not sailed yet'}` : `Voyage ${lv.n}: ${why}`}
                    >
                      <span className="pb-level__n">{open ? lv.n : '🔒'}</span>
                      <span className="pb-level__name">{lv.name}</span>
                      <span className="pb-level__stars" aria-hidden="true">
                        {open ? [1, 2, 3].map((k) => <b key={k} className={best && best.stars >= k ? 'pb-star pb-star--on' : 'pb-star'}>★</b>) : <small>{why}</small>}
                      </span>
                      {open && <span className="pb-level__locks">{lv.locks ? `${lv.locks} lock gate${lv.locks === 1 ? '' : 's'}` : 'No gates'}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="pb-menu__note">⭐ Reach the harbour · ⭐ catch half the lanterns · ⭐ 1 bump or none. Each new star gives {STAR_LANTERNS} lanterns.</p>
            <div className="pb-row">
              <button type="button" className="pb-big pb-big--quiet" onClick={() => setScreen({ kind: 'title' })}>Back</button>
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'shed' && (
        <div className="pb-menu">
          <div className="pb-menu__inner">
            <h1 className="pb-menu__title">The Boat Shed</h1>
            <div className="pb-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={screen.tab === 'boats'} className={`pb-tab${screen.tab === 'boats' ? ' pb-tab--on' : ''}`} onClick={() => setScreen({ kind: 'shed', tab: 'boats' })}>
                Boats · 🏮 {stash.lanterns}
              </button>
              <button type="button" role="tab" aria-selected={screen.tab === 'flags'} className={`pb-tab${screen.tab === 'flags' ? ' pb-tab--on' : ''}`} onClick={() => setScreen({ kind: 'shed', tab: 'flags' })}>
                Flags and wakes · <i className="pb-pearl" aria-hidden="true" /> {stash.pearls}
              </button>
            </div>
            <p className="pb-menu__sub">
              <span className="pb-chip pb-chip--quiet">
                {screen.tab === 'boats' ? 'Voyages earn lanterns.' : 'Storm runs earn pearls.'} Every buy needs a right answer. A wrong answer keeps what you have.
              </span>
            </p>
            {screen.tab === 'boats' ? (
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
            ) : (
              <>
                <h2 className="pb-menu__h">Flags</h2>
                <ul className="pb-looks pb-looks--small">
                  <li>
                    <button type="button" className={`pb-look${stash.flag === null ? ' pb-look--on' : ''}`} onClick={() => save({ ...stash, flag: null })}>
                      <span className="pb-look__pic" aria-hidden="true"><FlagPic flag={null} /></span>
                      <span className="pb-look__name">The boat's own</span>
                      <span className="pb-look__price">{stash.flag === null ? 'Flying' : 'Fly it'}</span>
                    </button>
                  </li>
                  {FLAGS.map((f) => {
                    const have = stash.flags.includes(f.id);
                    return (
                      <li key={f.id}>
                        <button
                          type="button" className={`pb-look${stash.flag === f.id ? ' pb-look--on' : ''}`} disabled={!have && stash.pearls < f.price}
                          onClick={() => (have ? save({ ...stash, flag: f.id }) : void buyFlag(f))}
                          aria-label={have ? `${f.name}: ${stash.flag === f.id ? 'flying' : 'fly it'}` : `${f.name}: ${f.price} pearls`}
                        >
                          <span className="pb-look__pic" aria-hidden="true"><FlagPic flag={f} /></span>
                          <span className="pb-look__name">{f.name}</span>
                          <span className="pb-look__price">{have ? (stash.flag === f.id ? 'Flying' : 'Fly it') : <><i className="pb-pearl" aria-hidden="true" /> {f.price}</>}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <h2 className="pb-menu__h">Wakes</h2>
                <ul className="pb-looks pb-looks--small">
                  <li>
                    <button type="button" className={`pb-look${stash.wake === null ? ' pb-look--on' : ''}`} onClick={() => save({ ...stash, wake: null })}>
                      <span className="pb-look__pic" aria-hidden="true"><WakePic wake={null} /></span>
                      <span className="pb-look__name">Plain foam</span>
                      <span className="pb-look__price">{stash.wake === null ? 'On' : 'Use it'}</span>
                    </button>
                  </li>
                  {WAKES.map((w) => {
                    const have = stash.wakes.includes(w.id);
                    return (
                      <li key={w.id}>
                        <button
                          type="button" className={`pb-look${stash.wake === w.id ? ' pb-look--on' : ''}`} disabled={!have && stash.pearls < w.price}
                          onClick={() => (have ? save({ ...stash, wake: w.id }) : void buyWake(w))}
                          aria-label={have ? `${w.name}: ${stash.wake === w.id ? 'on' : 'use it'}` : `${w.name}: ${w.price} pearls`}
                        >
                          <span className="pb-look__pic" aria-hidden="true"><WakePic wake={w} /></span>
                          <span className="pb-look__name">{w.name}</span>
                          <span className="pb-look__price">{have ? (stash.wake === w.id ? 'On' : 'Use it') : <><i className="pb-pearl" aria-hidden="true" /> {w.price}</>}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            <div className="pb-row">
              <button type="button" className="pb-big" onClick={() => setScreen({ kind: 'voyages' })}>⛵ Voyages</button>
              <button type="button" className="pb-big pb-big--quiet" onClick={() => setScreen({ kind: 'title' })}>Back</button>
            </div>
          </div>
        </div>
      )}

      {ready && (sailing || screen.kind === 'done' || screen.kind === 'home' || screen.kind === 'lost') && (
        <div className="pb-hud" aria-live="off">
          {hudLevel ? (
            <span className="pb-far" aria-label={`Voyage ${hudLevel.n}: ${Math.max(0, hud.far)}% of the way to the harbour`}>
              <b>{hudLevel.n}. {hudLevel.name}</b>
              <span className="pb-far__bar"><span style={{ width: `${Math.max(0, hud.far)}%` }} /></span>
            </span>
          ) : (
            <span className="pb-score" aria-label={`Score ${hud.score}`}>{hud.score}</span>
          )}
          {storm ? (
            <span className="pb-chip pb-chip--dark" aria-label={`${hud.lanterns} pearls`}><i className="pb-pearl" aria-hidden="true" /> {hud.lanterns}</span>
          ) : (
            <span className="pb-chip pb-chip--dark" aria-label={`${hud.lanterns} lanterns`}><i className="pb-lan" aria-hidden="true" /> {hud.lanterns}</span>
          )}
          <span className="pb-drops" aria-label={`${3 - hud.soak} of 3 dry`}>
            {[0, 1, 2].map((i) => <b key={i} className={i < hud.soak ? 'pb-drop pb-drop--wet' : 'pb-drop'} aria-hidden="true" />)}
          </span>
        </div>
      )}

      {ready && sailing?.sunk && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-dead" role="dialog" aria-modal="true" aria-labelledby="pb-dead-title">
            <h2 id="pb-dead-title" className="pb-dead__words">Soaked through!</h2>
            <p>Answer a question to bail out the water and keep sailing.</p>
            
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => river.current?.endSail()}>{sailing.level ? 'Stop this voyage' : 'End the sail'}</button>
              <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => void bailOut()} autoFocus>🪣 Bail out</button>
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'done' && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-done" role="dialog" aria-modal="true" aria-labelledby="pb-done-title">
            <h2 id="pb-done-title">{screen.best ? 'New Storm best!' : 'What a storm!'}</h2>
            <p className="pb-done__score">{screen.end.score}</p>
            <dl className="pb-done__stats">
              <div><dt>Pearls</dt><dd>+{screen.pearls}</dd></div>
              <div><dt>Sailed</dt><dd>{screen.end.seconds}s</dd></div>
              <div><dt>Best</dt><dd>{Math.max(stash.best, screen.end.score)}</dd></div>
            </dl>
            {screen.bonus === 'ready' && <p className="pb-done__note">Pearl bonus: a right answer doubles these {screen.end.lanterns} pearls.</p>}
            {screen.bonus === 'won' && <p className="pb-done__note">Bonus won! Double pearls.</p>}
            <p className="pb-done__note pb-done__note--quiet">Pearls buy flags and wakes in the Boat Shed.</p>
            {screen.bonus === 'ready' && (
              <button type="button" className="double-offer" onClick={() => void bonusAsk()} autoFocus>
                <span>✨ Double my pearls!<small>Answer a question</small></span>
              </button>
            )}
            <div className="pb-card__btns">
              <button type="button" className={screen.bonus === 'ready' ? 'pb-hbtn double-skip' : 'pb-hbtn'} onClick={() => setScreen({ kind: 'shed', tab: 'flags' })}>🎨 Boat Shed</button>
              {screen.bonus === 'ready' ? (
                <button type="button" className="pb-hbtn double-skip" onClick={() => setSail(null)}>Sail again</button>
              ) : (
                <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => setSail(null)} autoFocus>Sail again</button>
              )}
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'home' && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-done" role="dialog" aria-modal="true" aria-labelledby="pb-home-title">
            <h2 id="pb-home-title">Harbour reached!</h2>
            <p className="pb-done__level">{screen.level.n}. {screen.level.name}</p>
            <p className="pb-done__stars" aria-label={`${screen.stars} of 3 stars`}>
              {[1, 2, 3].map((k) => <b key={k} className={screen.stars >= k ? 'pb-star pb-star--on' : 'pb-star'} aria-hidden="true">★</b>)}
            </p>
            <ul className="pb-done__why">
              <li className="pb-ok">Reached the harbour</li>
              <li className={screen.end.caught >= Math.ceil(screen.end.spawned * LANTERN_SHARE) ? 'pb-ok' : ''}>Caught {screen.end.caught} of {screen.end.spawned} lanterns (half is {Math.ceil(screen.end.spawned * LANTERN_SHARE)})</li>
              <li className={screen.end.bumps <= MOST_BUMPS ? 'pb-ok' : ''}>{screen.end.bumps === 0 ? 'No bumps' : `${screen.end.bumps} bump${screen.end.bumps === 1 ? '' : 's'}`} (1 or none for a star)</li>
            </ul>
            <dl className="pb-done__stats">
              <div><dt>Lanterns earned</dt><dd>+{screen.pay}</dd></div>
              <div><dt>New stars</dt><dd>{screen.newStars}</dd></div>
            </dl>
            {screen.pay === 0 && <p className="pb-done__note pb-done__note--quiet">Beat your best lanterns or win a new star on this voyage to earn more.</p>}
            {screen.bonus === 'ready' && <p className="pb-done__note">🏮 Lantern bonus: a right answer doubles these {screen.pay} lanterns.</p>}
            {screen.bonus === 'won' && <p className="pb-done__note">🏮 Bonus won! Double lanterns.</p>}
            {screen.opened && <p className="pb-done__note">⛵ Voyage {screen.level.n + 1} is open!</p>}
            {screen.tomorrow && <p className="pb-done__note">⛵ Voyage {screen.level.n + 1} opens tomorrow.</p>}
            {screen.bonus === 'ready' && (
              <button type="button" className="double-offer" onClick={() => void bonusAsk()} autoFocus>
                <span>🏮 Double my lanterns!<small>Answer a question</small></span>
              </button>
            )}
            <div className="pb-card__btns">
              <button type="button" className={screen.bonus === 'ready' ? 'pb-hbtn double-skip' : 'pb-hbtn'} onClick={() => { river.current?.toTitle(); setScreen({ kind: 'voyages' }); }}>Voyages</button>
              <button type="button" className={screen.bonus === 'ready' ? 'pb-hbtn double-skip' : 'pb-hbtn'} onClick={() => setSail(screen.level)}>Sail again</button>
              {screen.bonus === 'ready' ? null : screen.opened ? (
                <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => setSail(LEVELS[screen.level.n] ?? null)} autoFocus>Next voyage</button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'lost' && !asking && (
        <div className="pb-cover pb-cover--soft">
          <div className="pb-card pb-done" role="dialog" aria-modal="true" aria-labelledby="pb-lost-title">
            <h2 id="pb-lost-title">So close!</h2>
            <p className="pb-done__level">{screen.level.n}. {screen.level.name}</p>
            <p>You sailed {screen.far}% of the way to the harbour. The water is the same every try, so you can learn the way.</p>
            <div className="pb-card__btns">
              <button type="button" className="pb-hbtn" onClick={() => { river.current?.toTitle(); setScreen({ kind: 'voyages' }); }}>Voyages</button>
              <button type="button" className="pb-hbtn pb-hbtn--main" onClick={() => setSail(screen.level)} autoFocus>Try again</button>
            </div>
          </div>
        </div>
      )}

      {ready && (
        <>
          <div className="pb-top">
            <HubButtons
              onHelp={() => setHelp(true)} onGoals={() => setGoals(true)}
              onBack={screen.kind === 'shed' || screen.kind === 'voyages' || screen.kind === 'done' || screen.kind === 'home' || screen.kind === 'lost' ? toHarbour : null}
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
          note={storm && (asking.activity === 'lock' || asking.activity === 'bonus') ? STORM_LINE[asking.activity] : MOMENT_LINE[asking.activity]}
          spot="boat"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onShowMe={() => backend.show(asking.seed, asking.question.slot)}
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
              the sounds are from that game; the voyages, harbours, lock gates, pearls, the Boat Shed and the pictures were added
              for Games Hub.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/** The Storm run's lines where pearls stand in for lanterns. */
const STORM_LINE = {
  lock: `Answer right to open the gate, for ${LOCK_LANTERNS} pearls and calmer water.`,
  bonus: 'Answer right to double the pearls from this storm.',
} as const;

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'bail': return 'Bailed out! Keep sailing.';
    case 'lock': return `The gate opens! +${LOCK_LANTERNS} and calmer water.`;
    case 'bonus': return 'Bonus! Doubled.';
    case 'shop': return 'Bought! Set sail in style.';
  }
}

/** A shop flag, drawn like the one on the mast. */
function FlagPic({ flag }: { flag: Flag | null }) {
  const c = flag?.colours ?? ['#ffe066'];
  const id = `pbf-${flag?.id ?? 'own'}`;
  return (
    <svg viewBox="0 0 60 60" className="pb-flagpic">
      <defs><clipPath id={id}><path d="M18 10 L50 22 L18 34 Z" /></clipPath></defs>
      <rect x="15" y="8" width="3" height="44" rx="1.5" fill="#5b4632" />
      <g clipPath={`url(#${id})`}>
        <rect x="18" y="10" width="32" height="24" fill={c[0]} />
        {flag?.style === 'split' && <rect x="18" y="22" width="32" height="12" fill={c[1]} />}
        {flag?.style === 'stripes' && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x="18" y={10 + i * 4} width="32" height="4" fill={c[i % c.length]} />)}
        {flag?.style === 'check' && [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [0, 1, 2, 3, 4, 5].map((j) => (i + j) % 2 ? null : <rect key={`${i}-${j}`} x={18 + i * 4} y={10 + j * 4} width="4" height="4" fill={c[1]} />))}
        {flag?.style === 'bolt' && <path d="M22 12 L32 12 L27 20 L33 20 L21 33 L25 23 L20 23 Z" fill={c[1]} />}
        {flag?.style === 'star' && <path d="M27 15 L28.8 20 L34 20 L29.8 23 L31.4 28 L27 25 L22.6 28 L24.2 23 L20 20 L25.2 20 Z" fill={c[1]} />}
      </g>
    </svg>
  );
}

/** A shop wake: a curl of foam in its colours. */
function WakePic({ wake }: { wake: Wake | null }) {
  const cols = wake ? wake.colours.map(([r, g, b]) => `rgb(${r},${g},${b})`) : ['rgb(210,225,240)'];
  return (
    <svg viewBox="0 0 60 60" className="pb-wakepic">
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={30 + Math.sin(i * 0.9) * 9} cy={12 + i * 5} r={2.2 + i * 0.45} fill={cols[i % cols.length]} opacity={1 - i * 0.08} />
      ))}
      <path d="M30 4 L36 14 L34 20 L26 20 L24 14 Z" fill="#efe6d2" stroke="#3a2f25" strokeWidth="1" />
    </svg>
  );
}
