/**
 * KleptoKitty (docs/KLEPTO-PLAN.md): the whole game screen. The mansions (./heist, ported from Eoin McGrath's MIT
 * KleptoKitty with the same rules and the same seven mansions, then thirteen more made for the hub) run on a full-window canvas; at each maths moment (a second
 * chance when caught, extra time when the clock runs out, cracking the safe after a mansion, a Wardrobe buy) the game asks
 * here, and the shared question pop-up shows the next question of the heist, which the server made from the pupil's own
 * focus and marks (way A). A right answer gives the reward; a wrong one shows the right answer and the game carries on
 * without it.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, SAFE_MULTIPLIER, VISIT_QUESTIONS, CLOCK_SECONDS, type Activity } from '../../../shared/klepto/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { KleptoError, type KleptoBackend, type LoadReply, type VisitReply } from './backend';
import { Goals } from './Goals';
import { HubButtons } from './HubButtons';
import { DEATH_WORDS, Mansion, type Death, type Results } from './heist/engine';
import { HeistCanvas } from './heist/HeistCanvas';
import { MANSIONS, mansionId, mansionPalette, paletteOf, type Palette } from './heist/levels';
import { nightMansion } from './heist/nights';
import { paintingUrl } from './heist/render';
import { LOOKS, afterEscape, better, diamondsFor, levelOf, mansionsOpen, nightOpen, nightsOpen, nzToday, readStash, starsFor, writeStash, type Stash } from './heist/stash';
import { GUIDE, GUIDE_DONE, HOW_TO_PLAY, RHYME, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './klepto.css';

/** The painted home card behind the title and "Opening KleptoKitty…" (docs/klepto-art/config.json), if it's painted yet. */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/klepto.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** What each mansion is called on its card (the original numbers them only). */
/** Names by mansion id (see PLAY_ORDER in heist/levels.ts for the order they are played). */
export const MANSION_NAMES = [
  'The Green Room', 'The Blue Hall', 'The Long Gallery', 'The Copper Study', 'The Tall Tower', 'The Garden Wing', 'The Red Chimney',
  'The Library', 'The Ballroom', 'The Spiral Stair', 'The Laser Gallery', 'The Kennels', 'The Vault', 'The Clock Tower',
  'The Garden Maze', 'The Greenhouse', 'The Long Hall', 'The Attic', 'The Treasure Tower', 'The Moonlit Palace',
];
const PALETTE_WORD: Record<Palette, string> = { G: 'green', B: 'blue', S: 'stone', R: 'red' };

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

/** The moments that can open by themselves: each can be closed with "Not now", which costs no skip and marks nothing. */
const SELF_OPENS: readonly Activity[] = ['safe'];

/** After a mansion the safe's question opens by itself, at most one every 2 minutes (James, 23 Dec 2026). */
const AUTO_OFFER_GAP_MS = 120_000;
let offeredAt = -Infinity;

interface Asking {
  activity: Activity;
  seed: string;
  question: PublicQuestion;
}

type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready'; data: LoadReply };

/** Which mansion: an original (1..7) or night heist n. */
type Which = { kind: 'mansion'; n: number } | { kind: 'night'; n: number };

type Screen =
  | { kind: 'title' }
  | { kind: 'map' }
  | { kind: 'wardrobe' }
  | { kind: 'play'; which: Which; mansion: Mansion; dead: Death | null; usedLife: number }
  | { kind: 'done'; which: Which; mansion: Mansion; results: Results; stars: number; safe: 'ready' | 'cracked' | 'tried'; diamonds: number; tomorrow: boolean };

const nameOf = (n: number) => MANSION_NAMES[mansionId(n) - 1];
const keyOf = (n: number) => String(mansionId(n));
const whichName = (w: Which) => (w.kind === 'mansion' ? `Mansion ${w.n}: ${nameOf(w.n)}` : `Night heist ${w.n}`);
const rowsOf = (w: Which) => (w.kind === 'mansion' ? MANSIONS[w.n - 1] : nightMansion(w.n));
const paletteFor = (w: Which): Palette => (w.kind === 'mansion' ? mansionPalette(w.n) : paletteOf(w.n + 2));

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function KleptoGame({ backend, trial = false }: { backend: KleptoBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [help, setHelp] = useState(false);
  const [goals, setGoals] = useState(false);
  const [screen, setScreen] = useState<Screen>({ kind: 'title' });
  const [stash, setStash] = useState<Stash>(() => readStash(null));
  const [hud, setHud] = useState({ seconds: 30, loot: 0, hasKey: false });
  /** The words shown big for a moment as a mansion starts (the original's "Level n" and first-go tips). */
  const [banner, setBanner] = useState<string | null>(null);
  /** Goes up when a question closes after the server marked it, so the achievement pop-up and Trophy won line look again. */
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const marked = useRef(false);
  const { soundOn } = useSound();

  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean | null) => void) | null>(null);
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
      setStash(readStash(typeof data.stash?.text === 'string' ? data.stash.text : null));
      setStatus({ kind: 'ready', data });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof KleptoError ? e.message : 'KleptoKitty couldn’t be reached. Check the internet and try again.' });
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
        flash(e instanceof KleptoError ? e.message : 'KleptoKitty couldn’t get a question. Try again in a moment.');
        return false;
      }
      const question = v.questions[v.answered];
      if (!question) return false;
      return new Promise<boolean | null>((resolve) => {
        resolver.current = resolve;
        setAsking({ activity, seed: v.seed, question });
      });
    },
    [backend, flash],
  );

  useEffect(() => () => stopSpeaking(), []);

  function finishAsk(right: boolean | null) {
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
      // Not marked (the heist moved on, or no internet): it counts as not right, and a fresh heist is fetched next time.
      if (e instanceof KleptoError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- the game's own flow

  const startPlay = useCallback((which: Which) => {
    setHud({ seconds: 30, loot: 0, hasKey: false });
    setScreen({ kind: 'play', which, mansion: new Mansion(rowsOf(which)), dead: null, usedLife: 0 });
    const first = which.kind === 'mansion' && which.n === 1;
    const lines = first
      ? [window.matchMedia('(pointer: coarse)').matches ? 'Swipe to move' : 'Arrows to move', 'Find the key', 'Grab loot', 'Escape']
      : [which.kind === 'mansion' ? `Mansion ${which.n}` : `Night ${which.n}`];
    lines.forEach((line, i) => window.setTimeout(() => setBanner(line), i * 1600));
    window.setTimeout(() => setBanner(null), lines.length * 1600);
  }, []);

  const onEnd = useCallback(
    (end: { out: true; results: Results } | { out: false; why: Death }) => {
      setScreen((s) => {
        if (s.kind !== 'play') return s;
        if (!end.out) return { ...s, dead: end.why };
        const stars = starsFor(end.results);
        const diamonds = diamondsFor(end.results.loot);
        // Save the escape now (the safe, if cracked, adds the same again).
        const next: Stash = { ...stash, diamonds: stash.diamonds + diamonds, escapes: stash.escapes + 1, best: { ...stash.best } };
        if (s.which.kind === 'mansion') {
          next.best[keyOf(s.which.n)] = better(stash.best[keyOf(s.which.n)], { stars, loot: end.results.loot, seconds: end.results.seconds, moves: end.results.moves });
        } else next.nights = Math.max(stash.nights, s.which.n);
        const opened = afterEscape(next, levelOf(s.which), nzToday());
        save(opened.stash);
        return { kind: 'done', which: s.which, mansion: s.mansion, results: end.results, stars, safe: end.results.loot > 0 ? 'ready' : 'tried', diamonds, tomorrow: opened.tomorrow };
      });
    },
    [save, stash],
  );

  async function secondChance() {
    if (screen.kind !== 'play' || !screen.dead) return;
    const s = screen;
    const right = await ask(s.dead === 'time' ? 'clock' : 'life');
    if (!right) return;
    if (s.dead === 'time') s.mansion.addTime(CLOCK_SECONDS);
    else s.mansion.secondChance();
    setScreen({ ...s, dead: null, usedLife: s.usedLife + 1 });
  }

  async function crackSafe() {
    if (screen.kind !== 'done' || screen.safe !== 'ready') return;
    const s = screen;
    const right = await ask('safe');
    if (right === null) return; // "Not now": the button stays
    const extra = right ? diamondsFor(s.results.loot, SAFE_MULTIPLIER - 1) : 0;
    if (right) save({ ...stash, diamonds: stash.diamonds + extra });
    setScreen({ ...s, safe: right ? 'cracked' : 'tried', diamonds: s.diamonds + extra });
  }

  async function buy(id: string) {
    const look = LOOKS.find((l) => l.id === id);
    if (!look || stash.looks.includes(id) || stash.diamonds < look.price) return;
    const right = await ask('shop');
    if (!right) return;
    save({ ...stash, diamonds: stash.diamonds - look.price, looks: [...stash.looks, id], wear: id });
  }

  const wear = (id: string | null) => save({ ...stash, wear: id });

  // The next level, once it is open (one new level opens a day).
  const nextAfter = (w: Which): Which | null => {
    const next: Which = w.kind === 'night' ? { kind: 'night', n: w.n + 1 } : w.n < MANSIONS.length ? { kind: 'mansion', n: w.n + 1 } : { kind: 'night', n: 1 };
    return levelOf(next) <= stash.open ? next : null;
  };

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
  const paused = asking !== null || guide !== null || help || goals;

  const offeredFor = useRef<Screen | null>(null);
  useEffect(() => {
    if (status.kind !== 'ready' || paused || screen.kind !== 'done' || screen.safe !== 'ready' || offeredFor.current === screen) return;
    const t = window.setTimeout(() => {
      if (document.hidden || Date.now() - offeredAt < AUTO_OFFER_GAP_MS) return;
      offeredAt = Date.now();
      offeredFor.current = screen;
      void crackSafe();
    }, 1000);
    return () => window.clearTimeout(t);
    // crackSafe is made afresh each render: only a new card (or a closed pop-up) should start the wait again.
  }, [status.kind, paused, screen]);
  const playing = screen.kind === 'play' ? screen : null;
  const shownMansion = screen.kind === 'play' || screen.kind === 'done' ? screen : null;
  const open = mansionsOpen(stash);
  const totalStars = useMemo(() => Object.values(stash.best).reduce((n, b) => n + b.stars, 0), [stash]);

  return (
    <div className={`kk-window${playing ? ' kk-window--playing' : ''}`}>
      {shownMansion && (
        <HeistCanvas
          mansion={shownMansion.mansion}
          palette={paletteFor(shownMansion.which)}
          hat={LOOKS.find((l) => l.id === stash.wear) ?? null}
          paused={paused || !playing || playing.dead !== null}
          sound={soundOn}
          onTick={setHud}
          onEnd={onEnd}
        />
      )}
      {status.kind !== 'ready' && (
        <div className="kk-cover kk-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="kk-card" role="status">
            {status.kind === 'loading' && <p>Opening KleptoKitty…</p>}
            {status.kind === 'off' && <p>Your teacher has turned KleptoKitty off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="kk-hbtn kk-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="kk-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      )}

      {ready && screen.kind === 'title' && (
        <div className="kk-title" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="kk-title__box">
            <h1 className="kk-logo">KleptoKitty</h1>
            <p className="kk-rhyme">“{RHYME}”</p>
            <button type="button" className="kk-big" onClick={() => setScreen({ kind: 'map' })} autoFocus>Start the heist</button>
          </div>
        </div>
      )}

      {ready && screen.kind === 'map' && (
        <div className="kk-menu">
          <div className="kk-menu__inner">
            <h1 className="kk-menu__title">Pick a mansion</h1>
            <p className="kk-menu__sub">
              <span className="kk-chip">💎 {stash.diamonds} diamonds</span>
              <span className="kk-chip">⭐ {totalStars} of {MANSIONS.length * 3} stars</span>
              <button type="button" className="kk-chip kk-chip--btn" onClick={() => setScreen({ kind: 'wardrobe' })}>🎩 Wardrobe</button>
            </p>
            <ol className="kk-mansions">
              {MANSIONS.map((rows, i) => {
                const n = i + 1;
                const best = stash.best[keyOf(n)];
                // Locked past the newest open one; a mansion with stars from before the new order stays playable.
                const locked = n > open && !best;
                const tomorrow = n === open + 1 && stash.openedOn === nzToday() && (stash.best[keyOf(open)]?.stars ?? 0) > 0;
                const pal = mansionPalette(n);
                return (
                  <li key={n}>
                    <button
                      type="button" className={`kk-mansion kk-mansion--${PALETTE_WORD[pal]}`} disabled={locked}
                      onClick={() => startPlay({ kind: 'mansion', n })}
                      aria-label={locked ? `Mansion ${n}: locked. ${tomorrow ? 'Opens tomorrow.' : `Escape mansion ${n - 1} first.`}` : `Mansion ${n}: ${nameOf(n)}, ${best?.stars ?? 0} stars`}
                    >
                      <span className="kk-mansion__n">{locked ? '🔒' : n}</span>
                      <span className="kk-mansion__name">{nameOf(n)}</span>
                      <span className="kk-mansion__size">{locked && tomorrow ? 'Opens tomorrow' : `${rows[0].length} × ${rows.length}`}</span>
                      <span className="kk-stars" aria-hidden="true">{[0, 1, 2].map((k) => (k < (best?.stars ?? 0) ? '★' : '☆')).join('')}</span>
                    </button>
                  </li>
                );
              })}
              <li>
                <button
                  type="button" className="kk-mansion kk-mansion--night" disabled={!nightsOpen(stash)}
                  onClick={() => startPlay({ kind: 'night', n: nightOpen(stash) })}
                >
                  <span className="kk-mansion__n">{nightsOpen(stash) ? '🌙' : '🔒'}</span>
                  <span className="kk-mansion__name">{nightsOpen(stash) ? `Night heist ${nightOpen(stash)}` : 'Night heists'}</span>
                  <span className="kk-mansion__size">{nightsOpen(stash) ? `${stash.nights} done` : (stash.best[keyOf(MANSIONS.length)]?.stars ?? 0) > 0 ? 'Open tomorrow' : `Escape all ${MANSIONS.length} first`}</span>
                </button>
              </li>
            </ol>
          </div>
        </div>
      )}

      {ready && screen.kind === 'wardrobe' && (
        <div className="kk-menu">
          <div className="kk-menu__inner">
            <h1 className="kk-menu__title">The Wardrobe</h1>
            <p className="kk-menu__sub">
              <span className="kk-chip">💎 {stash.diamonds} diamonds</span>
              <span className="kk-chip kk-chip--quiet">Every buy needs a right answer. A wrong answer keeps your diamonds.</span>
            </p>
            <ul className="kk-looks">
              <li>
                <button type="button" className={`kk-look${stash.wear === null ? ' kk-look--on' : ''}`} onClick={() => wear(null)}>
                  <span className="kk-look__pic" aria-hidden="true">🐈‍⬛</span>
                  <span className="kk-look__name">No hat</span>
                  <span className="kk-look__price">{stash.wear === null ? 'Wearing' : 'Wear'}</span>
                </button>
              </li>
              {LOOKS.map((l) => {
                const have = stash.looks.includes(l.id);
                const pic = paintingUrl(`looks/${l.id}`);
                const afford = stash.diamonds >= l.price;
                return (
                  <li key={l.id}>
                    <button
                      type="button" className={`kk-look${stash.wear === l.id ? ' kk-look--on' : ''}`} disabled={!have && !afford}
                      onClick={() => (have ? wear(l.id) : void buy(l.id))}
                    >
                      <span className="kk-look__pic" aria-hidden="true">{pic ? <img src={pic} alt="" /> : l.emoji}</span>
                      <span className="kk-look__name">{l.name}</span>
                      <span className="kk-look__price">{have ? (stash.wear === l.id ? 'Wearing' : 'Wear') : `💎 ${l.price}`}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="kk-row">
              <button type="button" className="kk-big kk-big--quiet" onClick={() => setScreen({ kind: 'map' })}>Back to the mansions</button>
            </div>
          </div>
        </div>
      )}

      {ready && playing && (
        <div className="kk-hud" aria-live="off">
          <span className="kk-chip kk-chip--dark">{whichName(playing.which)}</span>
          <span className="kk-chip kk-chip--dark">💎 {hud.loot}/{playing.mansion.levelLoot}</span>
          <span className={`kk-chip kk-chip--dark${hud.hasKey ? ' kk-chip--key' : ''}`}>{hud.hasKey ? '🗝️ Got the key' : '🗝️ Find the key'}</span>
          <span className={`kk-clock${hud.seconds <= 5 ? ' kk-clock--low' : ''}`} aria-label={`${hud.seconds} seconds left`}>{hud.seconds}</span>
        </div>
      )}

      {ready && playing && banner && !playing.dead && <p className="kk-banner" aria-live="polite">{banner}</p>}

      {ready && playing?.dead && !asking && (
        <div className="kk-cover kk-cover--soft">
          <div className="kk-card kk-dead" role="dialog" aria-modal="true" aria-labelledby="kk-dead-title">
            <h2 id="kk-dead-title" className="kk-dead__words">{DEATH_WORDS[playing.dead]}</h2>
            <p>{playing.dead === 'time' ? `Answer a maths question for ${CLOCK_SECONDS} more seconds.` : 'Answer a maths question to slip away and carry on from your last stop.'}</p>
            <div className="kk-card__btns">
              <button type="button" className="kk-hbtn" onClick={() => setScreen({ kind: 'map' })}>Mansions</button>
              <button type="button" className="kk-hbtn" onClick={() => startPlay(playing.which)}>Start again</button>
              <button type="button" className="kk-hbtn kk-hbtn--main" onClick={() => void secondChance()} autoFocus>
                {playing.dead === 'time' ? '⏱️ Extra time' : '😺 Nine lives'}
              </button>
            </div>
          </div>
        </div>
      )}

      {ready && screen.kind === 'done' && !asking && (
        <div className="kk-cover kk-cover--soft">
          <div className="kk-card kk-done" role="dialog" aria-modal="true" aria-labelledby="kk-done-title">
            <h2 id="kk-done-title">{screen.which.kind === 'mansion' && screen.which.n === MANSIONS.length ? 'Victory!' : 'Mansion complete!'}</h2>
            <p className="kk-done__name">{whichName(screen.which)}</p>
            <p className="kk-stars kk-stars--big" aria-label={`${screen.stars} stars`}>{[0, 1, 2].map((k) => (k < screen.stars ? '★' : '☆')).join('')}</p>
            <dl className="kk-done__stats">
              <div><dt>Time</dt><dd>{screen.results.seconds}s</dd></div>
              <div><dt>Loot</dt><dd>{Math.floor((screen.results.loot / Math.max(1, screen.results.levelLoot)) * 100)}%</dd></div>
              <div><dt>Moves</dt><dd>{screen.results.moves}</dd></div>
              <div><dt>Diamonds</dt><dd>+{screen.diamonds}</dd></div>
            </dl>
            {screen.safe === 'ready' && <p className="kk-done__safe">🔐 Crack the safe: a right answer doubles these diamonds.</p>}
            {screen.safe === 'cracked' && <p className="kk-done__safe">🔓 Safe cracked! Double diamonds.</p>}
            {screen.safe === 'ready' && (
              <button type="button" className="double-offer" onClick={() => void crackSafe()} autoFocus>
                <span>🔐 Double my diamonds!<small>Crack the safe with a maths question</small></span>
              </button>
            )}
            <div className="kk-card__btns">
              <button type="button" className={screen.safe === 'ready' ? 'kk-hbtn double-skip' : 'kk-hbtn'} onClick={() => setScreen({ kind: 'map' })}>Mansions</button>
              <button type="button" className={screen.safe === 'ready' ? 'kk-hbtn double-skip' : 'kk-hbtn'} onClick={() => startPlay(screen.which)}>Play again</button>
              {screen.safe === 'ready' ? null : (
                (() => {
                  const next = nextAfter(screen.which);
                  return next ? (
                    <button type="button" className="kk-hbtn kk-hbtn--main" onClick={() => startPlay(next)} autoFocus>
                      {next.kind === 'night' && screen.which.kind === 'mansion' ? '🌙 Night heists' : 'Next mansion'}
                    </button>
                  ) : screen.tomorrow ? (
                    <p className="kk-done__safe">🌙 {screen.which.kind === 'mansion' && screen.which.n < MANSIONS.length ? `Mansion ${screen.which.n + 1}` : 'The next night heist'} opens tomorrow. One new mansion a day!</p>
                  ) : null;
                })()
              )}
            </div>
          </div>
        </div>
      )}

      {ready && (
        <>
          <div className="kk-top">
            <HubButtons
              onHelp={() => setHelp(true)} onGoals={() => setGoals(true)}
              onBack={screen.kind === 'play' || screen.kind === 'done' || screen.kind === 'wardrobe' ? () => setScreen({ kind: 'map' }) : null}
            />
            <span className="kk-visit" aria-label={visitLine(answered)}>
              {Array.from({ length: VISIT_QUESTIONS }, (_, i) => (
                <span key={i} className={`kk-dot ${i < answered ? 'kk-dot--done' : ''}`} aria-hidden="true" />
              ))}
              <span className="kk-visit__words">{visitLine(answered)}</span>
            </span>
          </div>
          {toast && <p className="kk-toast" role="status">{toast}</p>}
          <AchievementPop games={['klepto']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['klepto']} watch={earnKey} off={trial} />
        </>
      )}
      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="klepto"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onClose={SELF_OPENS.includes(asking.activity) ? () => { finishAsk(null); } : undefined}
          closeLabel="Not now"
          closeIsSkip={false}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="kk-cover kk-cover--soft">
          <div className="kk-card kk-guide" role="dialog" aria-modal="true" aria-labelledby="kk-guide-title">
            <p className="kk-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="kk-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="kk-card__btns">
              <button type="button" className="kk-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="kk-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="kk-hbtn kk-hbtn--main" onClick={guideNext} autoFocus>
                {guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} onClose={() => setGoals(false)} />}
      {help && (
        <div className="kk-cover kk-cover--soft" onClick={() => setHelp(false)}>
          <div className="kk-card kk-help" role="dialog" aria-modal="true" aria-labelledby="kk-help-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="kk-help-title">How to play</h2>
            <ul>
              {HOW_TO_PLAY.map((line) => (
                <li key={line}>
                  <button type="button" className="kk-say" onClick={() => speak(line, VOICE_FOLDER)} aria-label="Hear it">🔈</button>
                  {line}
                </li>
              ))}
            </ul>
            <div className="kk-card__btns">
              <button type="button" className="kk-hbtn" onClick={() => { setHelp(false); setGuide(0); }}>Replay the guide</button>
              <button type="button" className="kk-hbtn kk-hbtn--main" onClick={() => setHelp(false)} autoFocus>Close</button>
            </div>
            <p className="kk-credit">
              KleptoKitty is by Eoin McGrath (eoinmcg), made for the js13kGames 2025 game jam with LittleJS, MIT licence:
              github.com/eoinmcg/kleptokitty. Seven of the mansions, the rules and the sounds are his (the other thirteen are new, made in the same style); the pictures are painted for
              Games Hub.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function rewardLine(activity: Activity): string {
  switch (activity) {
    case 'life': return 'Slipped away! Keep sneaking.';
    case 'clock': return `+${CLOCK_SECONDS} seconds!`;
    case 'safe': return 'Safe cracked! Double diamonds.';
    case 'shop': return 'Bought! Looking sharp.';
  }
}
