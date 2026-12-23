/**
 * Sky Bashers (docs/BASHERS-PLAN.md): the whole game screen, on this page (no frame). The fighting is ours (./engine/, drawn
 * with three.js) and runs in FightScreen; this file is everything round it: loading and saving, the home screen, the
 * world map, the heroes, quick battles, results and the maths moments (the server makes and marks each question, way A):
 *
 * - Super power (`power`): a gold button eight seconds into a fight, once a fight.
 * - Comeback (`heal`): when the last life is lost, once a fight; right gives one more life.
 * - Double coins (`bonus`): after a win.
 * - New hero (`hero`): each locked hero, once enough maths days are done.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { MOMENT_LINE, MOMENT_TITLE, REWARD, VISIT_QUESTIONS, type Activity } from '../../../shared/bashers/config';
import type { PublicQuestion } from '../../../shared/maths/serverQuestions';
import { AchievementPop } from '../../achievements/AchievementPop';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { QuestionModal, type MarkedAnswer, type ShownQuestion } from '../../maths/QuestionModal';
import { useSound } from '../../sound';
import { speak, stopSpeaking } from '../../speech';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { MusicButton } from '../GameMusic';
import { BashersError, type BashersBackend, type VisitReply } from './backend';
import { SKIES, SMALL_SKIES } from './art/skies';
import { ARENAS, WORLD_ORDER } from './engine/arenas';
import { COLOUR_PRICES, HEROES, HERO_IDS, type HeroId } from './engine/heroes';
import { LEVELS, MODE_WORDS, levelOpen, setupFor, whyLocked, worldOpen, type Level } from './engine/levels';
import { portrait } from './engine/portraits';
import type { FightSetup, Result } from './engine/sim';
import { chime, setBashSound } from './engine/sounds';
import { FightScreen } from './FightScreen';
import { Goals } from './Goals';
import { bestAfter, colourOf, fresh, heroDaysToGo, nextLevel, readProgress, totalStars, type Progress } from './progress';
import { QUICK_MODES, QUICK_START, SKILLS, fewestRivals, mostRivals, quickSetup, type Quick } from './quick';
import { GUIDE, GUIDE_DONE, OPENING, SAY_VISIT_DONE, VOICE_FOLDER, visitDone, visitLine } from './words';
import './bashers.css';

/** The painted home card behind the first screen (docs/bashers-art/config.json). */
const COVER = Object.values(import.meta.glob<string>('../../assets/home/bashers.webp', { eager: true, query: '?url', import: 'default' }))[0] ?? null;

/** Two players need a keyboard: a device with a mouse or trackpad has one. A tablet or phone on its own doesn't. */
const KEYBOARD = typeof matchMedia === 'function' && matchMedia('(any-pointer: fine)').matches;

const shown = (q: PublicQuestion): ShownQuestion => ({
  id: q.slot, parts: q.parts, spoken: q.spoken, prompt: q.prompt, choices: q.choices, choiceLabels: q.choiceLabels,
  maxLength: q.maxLength, input: q.input, figure: q.figure,
});

/** "6 × 7 = 42" from the question's parts, putting the answer where the question mark was. */
export function factText(parts: readonly string[], answer: number): string {
  if (!Number.isFinite(answer)) return '';
  return parts.some((p) => p.includes('?')) ? parts.map((p) => p.replace('?', String(answer))).join(' ') : `${parts.join(' ')} = ${answer}`;
}

interface Asking { activity: Activity; seed: string; question: PublicQuestion }
type Status = { kind: 'loading' } | { kind: 'off' } | { kind: 'failed'; why: string } | { kind: 'ready' };
type Screen = 'home' | 'map' | 'heroes' | 'quick';
interface Fight { key: number; setup: FightSetup; title: string; goal: string; level?: Level; people: number }
interface Done { fight: Fight; result: Result; coins: number; doubled: boolean; offer: boolean; best: number; opened?: string }

const days = (n: number) => `${n} more maths ${n === 1 ? 'day' : 'days'}`;

/** The double coins question opens by itself about a second after its card shows, at most once every two minutes. */
const AUTO_OFFER_GAP_MS = 120_000;
let lastAutoOffer = 0;
/** Sits on the card beside the gold button: leaving the card (or tapping first) cancels it. */
function AutoOffer({ when, open }: { when: boolean; open: () => void }) {
  const run = useRef(open);
  run.current = open;
  useEffect(() => {
    if (!when) return;
    const t = window.setTimeout(() => {
      if (Date.now() - lastAutoOffer < AUTO_OFFER_GAP_MS) return;
      lastAutoOffer = Date.now();
      run.current();
    }, 1000);
    return () => window.clearTimeout(t);
  }, [when]);
  return null;
}

/** `trial`: the preview's own pretend backend, so nothing is asked of the server for new achievements or trophies. */
export function BashersGame({ backend, trial = false }: { backend: BashersBackend; trial?: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [progress, setProgressState] = useState<Progress>(fresh);
  const [mathsDays, setMathsDays] = useState(0);
  const [screen, setScreen] = useState<Screen>('home');
  const [world, setWorld] = useState(0);
  const [looking, setLooking] = useState<HeroId>('kiwi');
  const [quick, setQuick] = useState<Quick>(QUICK_START);
  const [fight, setFight] = useState<Fight | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [asking, setAsking] = useState<Asking | null>(null);
  const [answered, setAnswered] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [guide, setGuide] = useState<number | null>(null);
  const [goals, setGoals] = useState(false);
  const [earnKey, setEarnKey] = useState<number | null>(null);
  const { soundOn, setSoundOn } = useSound();

  const marked = useRef(false);
  const visit = useRef<VisitReply | null>(null);
  const resolver = useRef<((right: boolean) => void) | null>(null);
  const kept = useRef<Progress>(progress);
  const version = useRef(0);
  const saving = useRef<Promise<void>>(Promise.resolve());
  const fights = useRef(0);

  useEffect(() => setBashSound(soundOn), [soundOn]);
  useEffect(() => () => stopSpeaking(), []);

  const flash = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast((t) => (t === text ? null : t)), 3500);
  }, []);

  const loadTallies = useCallback(async () => (await backend.load()).tallies ?? null, [backend]);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const data = await backend.load();
      if (!data.enabled) return setStatus({ kind: 'off' });
      version.current = data.version;
      visit.current = data.visit;
      setAnswered(data.visit?.answered ?? 0);
      const p = readProgress(data.stash?.text);
      kept.current = p;
      setProgressState(p);
      setLooking(p.hero);
      setMathsDays(data.tallies.days);
      const next = nextLevel(p);
      setWorld(worldOpen(p.stars, next.world, data.tallies.days) ? next.world : Math.max(0, next.world - 1));
      setStatus({ kind: 'ready' });
      if (!data.stash && data.tallies.visits === 0) setGuide(0);
    } catch (e) {
      setStatus({ kind: 'failed', why: e instanceof BashersError ? e.message : 'Sky Bashers couldn’t be reached. Check the internet and try again.' });
    }
  }, [backend]);
  useEffect(() => void load(), [load]);

  /** Changes the pupil's save and sends it, one save at a time and in order; a clash takes the version kept and sends again. */
  const change = useCallback((edit: (p: Progress) => Progress) => {
    const next = edit(kept.current);
    kept.current = next;
    setProgressState(next);
    saving.current = saving.current.then(async () => {
      if (kept.current !== next) return; // A newer change is already waiting: it holds this one too.
      for (let tries = 0; tries < 3; tries++) {
        try {
          const r = await backend.save(version.current, { text: JSON.stringify(next) });
          version.current = r.version;
          if (r.ok) return;
        } catch {
          await new Promise((ok) => window.setTimeout(ok, 1500));
        }
      }
    });
  }, [backend]);

  // ---------------------------------------------------------------- the maths moments

  /** The last question was closed without an answer ("Not now"). */
  const closed = useRef(false);
  const ask = useCallback(async (activity: Activity): Promise<boolean> => {
    let v = visit.current;
    try {
      if (!v || v.answered >= v.questions.length) {
        v = await backend.start();
        visit.current = v;
        setAnswered(v.answered);
      }
    } catch (e) {
      flash(e instanceof BashersError ? e.message : 'Sky Bashers couldn’t get a question. Try again in a moment.');
      closed.current = true;
      return false;
    }
    const question = v.questions[v.answered];
    if (!question) { closed.current = true; return false; }
    const seed = v.seed;
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setAsking({ activity, seed, question });
    });
  }, [backend, flash]);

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
        // A new maths day may open a world or a hero.
        void loadTallies().then((t) => { if (t) setMathsDays(t.days); }).catch(() => {});
      }
      return {
        correct: r.correct, fact: factText(a.question.parts, r.answer), boxBefore: 0, boxAfter: 0, answer: r.answer,
        ...(r.correct ? { reward: REWARD[a.activity] } : {}),
      };
    } catch (e) {
      // Not marked (the set moved on, or no internet): it counts as not right, and a fresh set is fetched next time.
      if (e instanceof BashersError && e.code === 'ended') visit.current = null;
      return { correct: false, fact: '', boxBefore: 0, boxAfter: 0 };
    }
  }

  // ---------------------------------------------------------------- fights

  const start = (f: Omit<Fight, 'key'>) => {
    chime('tap');
    setDone(null);
    setFight({ ...f, key: ++fights.current });
  };
  const seed = () => (Date.now() ^ (fights.current * 7919)) >>> 0;
  const startLevel = (level: Level) => {
    const p = kept.current;
    start({ level, title: level.title, goal: level.goal, people: 1, setup: setupFor(level, p.hero, colourOf(p, p.hero), p.losses[level.id] ?? 0, seed()) });
  };
  const startQuick = (q: Quick) => {
    const p = kept.current;
    start({ title: MODE_WORDS[q.mode].name, goal: MODE_WORDS[q.mode].goal, people: q.players, setup: quickSetup(q, p.hero, colourOf(p, p.hero), colourOf(p, q.second), seed()) });
  };

  const fightDone = (result: Result) => {
    if (!fight) return;
    const p = kept.current;
    const level = fight.level;
    const had = level ? p.stars[level.id] ?? 0 : 0;
    const coins = level
      ? (result.win ? Math.round(level.coins * (had ? 1 / 3 : 1)) + (had ? 0 : result.stars * 5) : 3)
      : result.win ? 6 + Math.min(10, result.kos * 2) : 3;
    const before = level ? worldOpen(p.stars, level.world + 1, mathsDays) : true;
    change((q) => {
      const stars = { ...q.stars };
      const losses = { ...q.losses };
      if (level && result.win) {
        stars[level.id] = Math.max(had, result.stars);
        delete losses[level.id];
      } else if (level) losses[level.id] = Math.min(9, (losses[level.id] ?? 0) + 1);
      return { ...q, stars, losses, best: fight.people === 1 ? bestAfter(q.best, result, level?.id) : q.best, coins: Math.min(99_999, q.coins + coins) };
    });
    const next = level && level.fight === 3 && level.world < WORLD_ORDER.length - 1 ? level.world + 1 : null;
    setDone({
      fight, result, coins, doubled: false, offer: result.win && fight.people === 1, best: had,
      ...(next !== null && result.win && !before ? { opened: worldOpen(kept.current.stars, next, mathsDays) ? `${ARENAS[WORLD_ORDER[next]].name} is open!` : `Next world: ${ARENAS[WORLD_ORDER[next]].name}. ${whyLocked(kept.current.stars, next, mathsDays)}.` } : {}),
    });
    setFight(null);
  };

  const offering = useRef(false);
  const doubleCoins = async () => {
    if (!done || offering.current) return;
    offering.current = true; // A tap and the self-opened question never both ask.
    closed.current = false;
    const right = await ask('bonus');
    offering.current = false;
    if (!right && closed.current) return; // "Not now": the gold button stays
    if (right) {
      chime('coin');
      change((p) => ({ ...p, coins: Math.min(99_999, p.coins + done.coins) }));
    }
    setDone((d) => (d ? { ...d, offer: false, doubled: right } : d));
  };

  const afterLevel = done?.fight.level && done.result.win ? LEVELS[LEVELS.indexOf(done.fight.level) + 1] : undefined;
  const nextOpen = afterLevel && levelOpen(progress.stars, afterLevel, mathsDays) ? afterLevel : undefined;
  const again = () => {
    if (!done) return;
    if (done.fight.level) startLevel(done.fight.level);
    else startQuick(quick);
  };
  const leaveResult = () => {
    if (done?.fight.level) {
      setWorld(nextOpen?.world ?? done.fight.level.world);
      setScreen('map');
    }
    setDone(null);
  };

  // ---------------------------------------------------------------- heroes and colours

  const joinHero = async (h: HeroId) => {
    if (!(await ask('hero'))) return;
    chime('win');
    change((p) => ({ ...p, heroes: HERO_IDS.filter((x) => x === h || p.heroes.includes(x)), hero: h }));
    flash(`${HEROES[h].name} joined your team!`);
  };
  const wearColour = (h: HeroId, c: number) => {
    const owned = c === 0 || progress.colours[h]?.includes(c);
    if (!owned && progress.coins < COLOUR_PRICES[c]) return flash(`You need ${COLOUR_PRICES[c] - progress.coins} more coins.`);
    chime(owned ? 'tap' : 'coin');
    change((p) => ({
      ...p, coins: owned ? p.coins : p.coins - COLOUR_PRICES[c], wear: { ...p.wear, [h]: c },
      colours: owned || c === 0 ? p.colours : { ...p.colours, [h]: [...(p.colours[h] ?? []), c] },
    }));
  };

  // The preview's test hook: start any fight, whatever is open.
  useEffect(() => {
    if (trial) (window as unknown as Record<string, unknown>).__bashersHub = { play: (id: string) => startLevel(LEVELS.find((l) => l.id === id) ?? LEVELS[0]), edit: change, quick: startQuick };
  });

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

  // ---------------------------------------------------------------- the screens

  if (status.kind !== 'ready') {
    return (
      <div className="skb-window">
        <div className="skb-cover skb-cover--painted" style={COVER ? { backgroundImage: `url(${COVER})` } : undefined}>
          <div className="skb-card skb-card--mid" role="status">
            <h1 className="skb-logo">Sky Bashers</h1>
            {status.kind === 'loading' && <><p>{OPENING}</p><p className="skb-wait">Opening Sky Bashers…</p></>}
            {status.kind === 'off' && <p>Your teacher has turned Sky Bashers off for now.</p>}
            {status.kind === 'failed' && (
              <>
                <p>{status.why}</p>
                <button type="button" className="skb-hbtn skb-hbtn--main" onClick={() => void load()}>Try again</button>
              </>
            )}
            <a className="skb-hbtn" href="#/"><span aria-hidden="true">⌂</span> Back to the hub</a>
          </div>
        </div>
      </div>
    );
  }

  const next = nextLevel(progress);
  const canNext = levelOpen(progress.stars, next, mathsDays);
  const hero = HEROES[looking];
  const own = progress.heroes.includes(looking);
  const wait = heroDaysToGo(looking, mathsDays);
  const wid = WORLD_ORDER[world];
  const sky = screen === 'map' ? SKIES[wid] : screen === 'quick' ? SKIES[quick.arena] : COVER;

  const top = (
    <header className="skb-top">
      {screen === 'home'
        ? <a className="skb-hbtn" href="#/" aria-label="Back to the hub"><span aria-hidden="true">⌂</span> <span className="skb-hbtn__word">Hub</span></a>
        : <button type="button" className="skb-hbtn" onClick={() => setScreen('home')}>← Back</button>}
      <span className="skb-visit" aria-label={visitLine(answered)}>
        <span className="skb-hbtn__word">Maths set</span>
        <span className="skb-dots" aria-hidden="true">{Array.from({ length: VISIT_QUESTIONS }, (_, i) => <i key={i} className={i < answered ? 'skb-dot skb-dot--on' : 'skb-dot'} />)}</span>
      </span>
      <span className="skb-top__gap" />
      <span className="skb-visit" aria-label={`${progress.coins} coins`}>🪙 {progress.coins}</span>
      <span className="skb-visit" aria-label={`${totalStars(progress)} stars`}>⭐ {totalStars(progress)}</span>
      <button type="button" className="skb-hbtn" onClick={() => setGoals(true)}>🏆 <span className="skb-hbtn__word">Goals</span></button>
      <button type="button" className="skb-hbtn skb-hbtn--round" onClick={() => setSoundOn(!soundOn)} aria-pressed={soundOn} aria-label="Sound">{soundOn ? '🔊' : '🔇'}</button>
      <MusicButton className="skb-hbtn skb-hbtn--round" />
      <PhoneFullScreenButton className="skb-hbtn skb-hbtn--round" />
    </header>
  );

  return (
    <div className="skb-window">
      {!fight && (
        <div className={`skb-room skb-room--${screen}`} style={sky ? { backgroundImage: `url(${sky})` } : undefined}>
          {top}
          {screen === 'home' && (
            <main className="skb-home">
              <h1 className="skb-logo skb-logo--big">Sky Bashers</h1>
              <div className="skb-home__btns">
                <button type="button" className="skb-big skb-big--gold" onClick={() => {
                  if (canNext) startLevel(next);
                  else { setWorld(next.world); setScreen('map'); }
                }}>
                  <b>▶ Play</b><small>{ARENAS[WORLD_ORDER[next.world]].name}, fight {next.fight + 1}</small>
                </button>
                <button type="button" className="skb-big" onClick={() => setScreen('map')}><b>🗺️ Worlds</b><small>{LEVELS.filter((l) => progress.stars[l.id]).length} of {LEVELS.length} fights won</small></button>
                <button type="button" className="skb-big" onClick={() => { setLooking(progress.hero); setScreen('heroes'); }}><b>🦸 Heroes</b><small>{progress.heroes.length} of {HERO_IDS.length} on your team</small></button>
                <button type="button" className="skb-big" onClick={() => setScreen('quick')}><b>⚔️ Quick battle</b><small>You choose the rules</small></button>
              </div>
            </main>
          )}

          {screen === 'map' && (
            <main className="skb-map">
              <div className="skb-worlds" role="tablist" aria-label="Worlds">
                {WORLD_ORDER.map((id, i) => {
                  const open = worldOpen(progress.stars, i, mathsDays);
                  const got = LEVELS.slice(i * 4, i * 4 + 4).reduce((n, l) => n + (progress.stars[l.id] ?? 0), 0);
                  return (
                    <button key={id} type="button" role="tab" aria-selected={i === world} className={`skb-world${i === world ? ' skb-world--on' : ''}${open ? '' : ' skb-world--shut'}`}
                      style={{ backgroundImage: SMALL_SKIES[id] ? `url(${SMALL_SKIES[id]})` : undefined }} onClick={() => setWorld(i)}>
                      <b>{open ? '' : '🔒 '}{ARENAS[id].name}</b><small>⭐ {got}/12</small>
                    </button>
                  );
                })}
              </div>
              <section className="skb-card skb-world-card" aria-label={ARENAS[wid].name}>
                <h2>{world + 1}. {ARENAS[wid].name}</h2>
                <p>{worldOpen(progress.stars, world, mathsDays) ? ARENAS[wid].tip : `🔒 ${whyLocked(progress.stars, world, mathsDays)}`}</p>
                <div className="skb-fights">
                  {LEVELS.slice(world * 4, world * 4 + 4).map((l) => {
                    const open = levelOpen(progress.stars, l, mathsDays);
                    const s = progress.stars[l.id] ?? 0;
                    return (
                      <button key={l.id} type="button" className={`skb-fightbtn${l === next && open ? ' skb-fightbtn--next' : ''}${l.boss ? ' skb-fightbtn--boss' : ''}`} disabled={!open} onClick={() => startLevel(l)}>
                        <span className="skb-fightbtn__faces" aria-hidden="true">
                          {l.foes.slice(0, 3).map((h, i) => <img key={i} src={portrait(h, l.boss ? 3 : 0)} alt="" />)}
                          {l.foes.length > 3 && <i>+{l.foes.length - 3}</i>}
                        </span>
                        <b>{l.boss ? `Boss: ${l.title}` : l.title}</b>
                        <span className="skb-stars" aria-label={open ? `${s} of 3 stars` : 'Locked'}>{open ? '⭐'.repeat(s) + '☆'.repeat(3 - s) : '🔒'}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            </main>
          )}

          {screen === 'heroes' && (
            <main className="skb-heroes">
              <div className="skb-roster">
                {HERO_IDS.map((h) => {
                  const mine = progress.heroes.includes(h);
                  return (
                    <button key={h} type="button" aria-pressed={h === looking} className={`skb-face${h === looking ? ' skb-face--on' : ''}${mine ? '' : ' skb-face--shut'}`}
                      onClick={() => { chime('tap'); setLooking(h); if (mine) change((p) => ({ ...p, hero: h })); }}>
                      <img src={portrait(h, colourOf(progress, h))} alt="" />
                      <b>{mine ? '' : '🔒 '}{HEROES[h].name}</b>
                      {h === progress.hero && <small>Playing</small>}
                    </button>
                  );
                })}
              </div>
              <section className="skb-card skb-hero-card" aria-label={hero.name}>
                <div className="skb-hero-card__top">
                  <img src={portrait(looking, colourOf(progress, looking))} alt="" />
                  <div>
                    <h2>{hero.name} <small>{hero.kind}</small></h2>
                    <p><b>{hero.special.name}:</b> {hero.special.how}</p>
                    <dl className="skb-bars">
                      {([['Speed', (hero.speed - 5.5) / 4], ['Strength', (hero.power - 0.75) / 0.45], ['Toughness', (hero.weight - 0.65) / 0.75]] as const).map(([n, v]) => (
                        <div key={n}><dt>{n}</dt><dd><i style={{ width: `${Math.round(Math.min(1, Math.max(0.1, v)) * 100)}%` }} /></dd></div>
                      ))}
                    </dl>
                  </div>
                </div>
                {own ? (
                  <div className="skb-colours" role="group" aria-label="Colours">
                    {hero.colours.map((c, i) => {
                      const got = i === 0 || progress.colours[looking]?.includes(i);
                      return (
                        <button key={c.name} type="button" className={`skb-colour${colourOf(progress, looking) === i ? ' skb-colour--on' : ''}`} aria-pressed={colourOf(progress, looking) === i} onClick={() => wearColour(looking, i)}>
                          <span aria-hidden="true" style={{ background: `linear-gradient(135deg, ${c.body} 0 45%, ${c.light} 45% 62%, ${c.cape} 62%)` }} />
                          <b>{c.name}</b><small>{got ? (colourOf(progress, looking) === i ? 'On' : 'Yours') : `🪙 ${COLOUR_PRICES[i]}`}</small>
                        </button>
                      );
                    })}
                  </div>
                ) : wait > 0 ? (
                  <p className="skb-locked">🔒 {hero.name} is free to join after {days(wait)}.</p>
                ) : (
                  <button type="button" className="double-offer" onClick={() => void joinHero(looking)}>🦸 Get {hero.name}!</button>
                )}
              </section>
            </main>
          )}

          {screen === 'quick' && (
            <main className="skb-quick">
              <section className="skb-card skb-quick__card" aria-label="Quick battle">
                <h2>Quick battle</h2>
                <Row name="Island">
                  {WORLD_ORDER.map((id, i) => (
                    <Pick key={id} on={quick.arena === id} off={!worldOpen(progress.stars, i, mathsDays)} pick={() => setQuick({ ...quick, arena: id })}>{ARENAS[id].name}</Pick>
                  ))}
                </Row>
                <Row name="Fight">
                  {QUICK_MODES.map((m) => <Pick key={m} on={quick.mode === m} pick={() => setQuick(tidy({ ...quick, mode: m }))}>{MODE_WORDS[m].name}</Pick>)}
                </Row>
                <Row name="Rivals">
                  {Array.from({ length: mostRivals(quick) - fewestRivals(quick) + 1 }, (_, i) => i + fewestRivals(quick)).map((n) => (
                    <Pick key={n} on={quick.rivals === n} pick={() => setQuick({ ...quick, rivals: n })}>{n}</Pick>
                  ))}
                </Row>
                <Row name="They are">
                  {SKILLS.map((s, i) => <Pick key={s.name} on={quick.skill === i} pick={() => setQuick({ ...quick, skill: i })}>{s.name}</Pick>)}
                </Row>
                {KEYBOARD && (
                  <Row name="Players">
                    <Pick on={quick.players === 1} pick={() => setQuick(tidy({ ...quick, players: 1 }))}>Just me</Pick>
                    <Pick on={quick.players === 2} pick={() => setQuick(tidy({ ...quick, players: 2 }))}>Two on one computer</Pick>
                  </Row>
                )}
                {quick.players === 2 && (
                  <>
                    <Row name="Player 2">
                      {progress.heroes.map((h) => <Pick key={h} on={quick.second === h} pick={() => setQuick({ ...quick, second: h })}>{HEROES[h].name}</Pick>)}
                    </Row>
                    <p className="skb-keys">Player 1: W A S D to move, F bash, G power, H shield. Player 2: arrow keys, J bash, K power, L shield. Game controllers work too.</p>
                  </>
                )}
                <div className="skb-card__btns">
                  <button type="button" className="skb-hbtn" onClick={() => { setLooking(progress.hero); setScreen('heroes'); }}>Hero: {HEROES[progress.hero].name}</button>
                  <button type="button" className="skb-hbtn skb-hbtn--main skb-hbtn--wide" onClick={() => startQuick(quick)}>▶ Fight!</button>
                </div>
              </section>
            </main>
          )}
        </div>
      )}

      {fight && (
        <FightScreen key={fight.key} setup={fight.setup} title={fight.title} goal={fight.goal} moments={fight.people === 1} debug={trial}
          first={!!fight.level && fight.level === LEVELS[0] && !progress.stars[LEVELS[0].id]} paused={guide !== null || goals || !!asking} soundOn={soundOn} onSound={setSoundOn}
          ask={ask} onDone={fightDone} onQuit={() => setFight(null)} />
      )}

      {done && (
        <div className="skb-cover skb-cover--soft">
          <div className="skb-card skb-card--mid skb-result" role="dialog" aria-modal="true" aria-labelledby="skb-result">
            <h2 id="skb-result">{done.fight.people === 2
              ? (done.fight.setup.mode === 'team' ? (done.result.win ? 'Your team wins!' : 'So close! Try again.') : done.result.winner === 0 ? 'Player 1 wins!' : done.result.winner === 1 ? 'Player 2 wins!' : 'The rivals win this one!')
              : done.result.win ? 'You win!' : 'So close!'}</h2>
            {done.fight.level && done.result.win && (
              <p className="skb-result__stars" aria-label={`${done.result.stars} of 3 stars`}>{[1, 2, 3].map((n) => <span key={n} className={n <= done.result.stars ? 'on' : ''}>★</span>)}</p>
            )}
            {done.fight.people === 1 && <p>{done.result.kos} knock-{done.result.kos === 1 ? 'out' : 'outs'}, knocked off {done.result.falls} {done.result.falls === 1 ? 'time' : 'times'}.</p>}
            {!done.result.win && done.fight.level && <p>Your rivals will go a little easier next time.</p>}
            <p className="skb-result__coins">🪙 +{done.doubled ? done.coins * 2 : done.coins}</p>
            {done.opened && <p className="skb-result__open">{done.opened}</p>}
            {done.offer ? (
              <>
                <button type="button" className="double-offer" onClick={() => void doubleCoins()} autoFocus>💰 Double coins!</button>
                <AutoOffer when={!asking && guide === null && !goals} open={() => void doubleCoins()} />
                <button type="button" className="double-skip" onClick={() => setDone({ ...done, offer: false })}>No thanks</button>
              </>
            ) : (
              <div className="skb-card__btns">
                <button type="button" className="skb-hbtn" onClick={leaveResult}>{done.fight.level ? 'Worlds' : 'Back'}</button>
                <button type="button" className={`skb-hbtn${nextOpen ? '' : ' skb-hbtn--main'}`} onClick={again} autoFocus={!nextOpen}>{done.result.win ? 'Play again' : 'Try again'}</button>
                {nextOpen && <button type="button" className="skb-hbtn skb-hbtn--main" onClick={() => startLevel(nextOpen)} autoFocus>Next fight ▶</button>}
              </div>
            )}
          </div>
        </div>
      )}

      {earnKey !== null && !asking && !fight && (
        <div className="skb-earn">
          <AchievementPop games={['bashers']} watch={earnKey} off={trial} />
          <TrophyWonLine games={['bashers']} watch={earnKey} off={trial} />
        </div>
      )}
      {toast && <div className="skb-toast" role="status">{toast}</div>}

      {asking && (
        <QuestionModal
          question={shown(asking.question)}
          title={MOMENT_TITLE[asking.activity]}
          note={MOMENT_LINE[asking.activity]}
          spot="bashers"
          onSubmit={(value, ms) => mark(asking, value, ms)}
          onClose={asking.activity === 'bonus' ? () => { closed.current = true; finishAsk(false); } : undefined}
          closeLabel="Not now"
          closeIsSkip={false}
          onDone={(res) => finishAsk(res.correct)}
        />
      )}
      {guide !== null && (
        <div className="skb-cover skb-cover--soft">
          <div className="skb-card skb-guide" role="dialog" aria-modal="true" aria-labelledby="skb-guide-title">
            <p className="skb-guide__count">{guide + 1} of {GUIDE.length}</p>
            <h2 id="skb-guide-title">{GUIDE[guide].title}</h2>
            <p>{GUIDE[guide].say}</p>
            <div className="skb-card__btns">
              <button type="button" className="skb-hbtn" onClick={() => speak(GUIDE[guide].say, VOICE_FOLDER)}>Hear it</button>
              <button type="button" className="skb-hbtn" onClick={() => setGuide(null)}>Skip</button>
              <button type="button" className="skb-hbtn skb-hbtn--main" onClick={guideNext} autoFocus>{guide >= GUIDE.length - 1 ? 'Let’s go!' : 'Next'}</button>
            </div>
          </div>
        </div>
      )}
      {goals && <Goals load={loadTallies} best={progress.best} stars={totalStars(progress)} onClose={() => setGoals(false)} onGuide={() => { setGoals(false); setGuide(0); }} />}
    </div>
  );
}

/** Keeps the number of rivals inside what this kind of fight allows. */
const tidy = (q: Quick): Quick => ({ ...q, rivals: Math.max(fewestRivals(q), Math.min(mostRivals(q), q.rivals)) });

function Row({ name, children }: { name: string; children: React.ReactNode }) {
  return <div className="skb-row" role="group" aria-label={name}><b>{name}</b><div>{children}</div></div>;
}
function Pick({ on, off = false, pick, children }: { on: boolean; off?: boolean; pick: () => void; children: React.ReactNode }) {
  return <button type="button" className={`skb-pick${on ? ' skb-pick--on' : ''}`} aria-pressed={on} disabled={off} onClick={pick}>{off ? '🔒 ' : ''}{children}</button>;
}
