/**
 * Harvest Hollow's screen (docs/HOLLOW-PLAN.md sections 4 and 5). Full window: the 3D farm (scene.ts) fills it, with the
 * coins, level and rain in the top corner, seeds along the bottom and the rain cloud that brings a question. The server
 * is the boss: every reply replaces the farm; between replies the same rules (shared/hollow/engine.ts) grow it from the
 * server's clock. Taps on the farm go with the next answer, or on their own a moment later.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { BUILDINGS, CROPS, GOLDEN_PAY, MAX_LEVEL, MAX_PLOTS, PLACES, RAIN_PER_RIGHT, RIGHT_PER_DAY, TOWNSFOLK, itemName, levelOrders, levelXp, plotCost } from '../../../shared/hollow/config';
import { advance, applyActions, cropOf, isRipe, orderCoins, ordersLeftToday, perks, placeDone, placesDone, rainLeft, recipeOf, ribbonsOf, seedCost, sellPrice, tipOf, type Action, type Farm, type Order } from '../../../shared/hollow/engine';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { endOf, shown } from '../../maths/shownQuestion';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { MusicButton } from '../GameMusic';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { HollowError, type FarmView, type HollowBackend } from './backend';
import { FarmScene, type Pick } from './scene';
import { ItemPic } from './ItemPic';
import { FairPanel, FriendsPanel, GoldenPanel } from './TownPanels';
import { ValleyPanel, canGive } from './ValleyPanel';
import { sfx } from './sfx';
import { HowToPlay } from './HowToPlay';
import { factText } from './factText';
import { VOICE_FOLDER } from './voiceLines';
import { GUIDE, GUIDE_DONE, SAY_BUILT, SAY_DRY, SAY_FULL_DAY, SAY_GOLD, SAY_HEART, SAY_LEVEL, SAY_ORDER, SAY_PLACE, SAY_RIBBON, SAY_VALLEY, type GuideStep } from './words';
import './hollow.css';

const PORTRAITS = import.meta.glob('./art/npc-*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const portrait = (id: string) => PORTRAITS[`./art/npc-${id}.webp`];

/** Taps wait this long for an answer to travel with, then go on their own. */
const SEND_MS = 1500;

type Panel = null | 'orders' | 'market' | 'barn' | 'shop' | 'valley' | { building: string };

type Tab = 'places' | 'friends' | 'golden' | 'fair';
const TABS: readonly [Tab, string, string][] = [['places', '🏘️', 'Places'], ['friends', '💛', 'Friends'], ['golden', '✨', 'Golden book'], ['fair', '🎪', 'Fair']];

export const secondsWords = (s: number) => (s >= 90 ? `${Math.ceil(s / 60)} min` : `${Math.ceil(s)} s`);

export function HollowGame({ backend, trial = false, tools }: { backend: HollowBackend; trial?: boolean; tools?: React.ReactNode }) {
  const { soundOn, setSoundOn } = useSound();
  const [view, setView] = useState<FarmView | null>(null);
  const [problem, setProblem] = useState('');
  const [, setTick] = useState(0);
  const [asking, setAsking] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  const [seed, setSeed] = useState('wheat');
  const [panel, setPanel] = useState<Panel>(null);
  const [tab, setTab] = useState<Tab>('places');
  const [toast, setToast] = useState('');
  const [howTo, setHowTo] = useState(false);
  const [guide, setGuide] = useState<GuideStep | 'done' | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [earnKey, setEarnKey] = useState(0);

  const host = useRef<HTMLDivElement | null>(null);
  const scene = useRef<FarmScene | null>(null);
  const base = useRef<Farm | null>(null);
  const offset = useRef(0);
  const queued = useRef<Action[]>([]);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const version = useRef(0);
  const sendTimer = useRef<number | null>(null);
  const nextQuestion = useRef<FarmView['question'] | null>(null);
  const lastLevel = useRef(0);
  const lastTown = useRef<{ friends: Farm['friends']; hearts: number; golden: Farm['golden']; found: number; ribbons: number; week: string } | null>(null);
  const scrolled = useRef(false);
  const lastPlaces = useRef(-1);
  const shownPlaces = useRef(new Set<string>());
  const wasRaining = useRef(false);

  const say = useCallback((text: string) => { if (soundOn) speak(text, VOICE_FOLDER); }, [soundOn]);
  const now = () => Date.now() + offset.current;

  const take = useCallback((reply: FarmView, sent: number) => {
    base.current = reply.farm;
    offset.current = reply.serverNow - Date.now();
    version.current = reply.version;
    queued.current = queued.current.slice(sent);
  }, []);

  const load = useCallback(async () => {
    setProblem('');
    try {
      const r = await backend.load();
      queued.current = [];
      take(r, 0);
      setView(r);
      lastLevel.current = r.farm.level;
      // A grown farm opens with its newest seeds picked, not wheat.
      if (r.farm.level >= 5) setSeed(CROPS.filter((c) => c.level <= r.farm.level).at(-1)!.id);
      setQuestionKey((k) => k + 1);
      if (!r.guideSeen) setGuide('harvest');
      else if (r.awayGrown > 0) setToast(`🌱 While you were away, ${r.awayGrown} plot${r.awayGrown === 1 ? '' : 's'} kept growing slowly.`);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'The farm couldn’t open just now.');
    }
  }, [backend, take]);

  useEffect(() => { void load(); }, [load]);

  /** Sends the queued taps (and an answer, if given), after any request already on its way. */
  const send = useCallback((answer?: { slot: number; value: number }, open = false) => {
    if (sendTimer.current !== null) {
      window.clearTimeout(sendTimer.current);
      sendTimer.current = null;
    }
    const run = chain.current.catch(() => undefined).then(async () => {
      const actions = [...queued.current];
      try {
        const reply = await backend.act(version.current, actions, answer, open);
        take(reply, actions.length);
        setView((v) => (v ? { ...reply, question: answer ? v.question : reply.question } : reply));
        setEarnKey((k) => k + 1);
        return reply;
      } catch (e) {
        if (e instanceof HollowError && e.code === 'moved') void load();
        throw e;
      }
    });
    chain.current = run;
    return run;
  }, [backend, load, take]);

  const sendSoon = useCallback(() => {
    if (sendTimer.current !== null) window.clearTimeout(sendTimer.current);
    sendTimer.current = window.setTimeout(() => {
      sendTimer.current = null;
      send().catch(() => setProblem('Your farm couldn’t be saved just now. It will try again with your next answer.'));
    }, SEND_MS);
  }, [send]);

  // Anything not yet sent goes when the pupil leaves.
  useEffect(() => () => { if (queued.current.length) void send().catch(() => undefined); }, [send]);

  // The farm grows on screen four times a second.
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 250);
    return () => window.clearInterval(t);
  }, []);

  const farm = base.current ? applyActions(advance(base.current, now()), queued.current).farm : null;

  // The 3D farm: made once the page has a place for it.
  useEffect(() => {
    if (!host.current || scene.current) return;
    const s = new FarmScene(host.current);
    scene.current = s;
    void s.whenReady().then(() => setLoaded(true));
    return () => {
      s.dispose();
      scene.current = null;
    };
  }, [view === null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (farm && scene.current) scene.current.show(farm, now());
  });

  // Level ups and the rain stopping.
  useEffect(() => {
    if (!farm) return;
    if (lastLevel.current && farm.level > lastLevel.current) {
      sfx('levelup');
      setToast(`🎉 Level ${farm.level}! ${unlockWords(farm.level)}`);
      say(SAY_LEVEL);
    }
    lastLevel.current = farm.level;
    const fixed = placesDone(farm);
    if (lastPlaces.current >= 0 && fixed > lastPlaces.current) {
      const p = PLACES.find((x) => placeDone(farm, x.id) && !shownPlaces.current.has(x.id));
      sfx('levelup');
      say(SAY_PLACE);
      if (p) {
        setPanel(null);
        setToast(`🎉 The ${p.name.toLowerCase()} is fixed! ${p.perk}`);
        scene.current?.lookAt(p.id);
      }
    }
    lastPlaces.current = fixed;
    // New hearts, golden crops and ribbons.
    const town = {
      friends: farm.friends, hearts: farm.hearts, golden: farm.golden, found: Object.values(farm.golden).reduce((a, b) => a + b, 0),
      ribbons: farm.fair ? farm.fair.stalls.reduce((n, s) => n + ribbonsOf(s), 0) : 0, week: farm.fair?.week ?? '',
    };
    const was = lastTown.current;
    if (was && town.hearts > was.hearts) {
      const who = TOWNSFOLK.find((t) => (farm.friends[t.id] ?? 0) > (was.friends[t.id] ?? 0));
      sfx('done');
      say(SAY_HEART);
      setToast(`💛 A heart from ${who?.name ?? 'a friend'}! They left you a gift of coins and a new story.`);
    } else if (was && town.found > was.found) {
      const c = CROPS.find((x) => (farm.golden[x.id] ?? 0) > (was.golden[x.id] ?? 0));
      sfx('levelup');
      say(SAY_GOLD);
      if (c) setToast(`✨ A golden ${c.name.toLowerCase()} find! +${(c.sell * GOLDEN_PAY).toLocaleString('en-NZ')} coins.`);
    } else if (was && town.week === was.week && town.ribbons > was.ribbons) {
      sfx('levelup');
      say(SAY_RIBBON);
      setToast('🎀 You won a ribbon at the fair, and a prize of coins!');
    }
    lastTown.current = town;
    shownPlaces.current = new Set(PLACES.filter((x) => placeDone(farm, x.id)).map((x) => x.id));
    const raining = farm.rainUntil > now();
    if (wasRaining.current && !raining && !asking) say(SAY_DRY);
    wasRaining.current = raining;
  });

  // The guide moves on when its step is done.
  useEffect(() => {
    if (!farm || !guide || guide === 'done') return;
    const next: GuideStep | 'done' | null =
      guide === 'harvest' && farm.harvested > 0 ? 'plant'
        : guide === 'plant' && farm.plots.some((p) => p.crop && p.grown < (cropOf(p.crop)?.grow ?? 0)) ? 'rain'
          : guide === 'rain' && farm.rainUntil > now() ? 'order'
            : guide === 'order' && farm.ordersDone > 0 ? 'done' : null;
    if (next) setGuide(next);
  });
  useEffect(() => {
    if (!guide) return;
    if (guide === 'done') {
      say(GUIDE_DONE);
      void backend.guideSeen().catch(() => undefined);
      const t = window.setTimeout(() => setGuide(null), 7000);
      return () => window.clearTimeout(t);
    }
    say(GUIDE.find((g) => g.id === guide)?.say ?? '');
    return undefined;
  }, [guide]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  /** Does an action now (on screen at once) and sends it soon. False if it can't be done. */
  const doAction = (a: Action): boolean => {
    if (!farm) return false;
    const { done } = applyActions(farm, [a]);
    if (!done) return false;
    queued.current = [...queued.current, a];
    sendSoon();
    setTick((n) => n + 1);
    return true;
  };

  const ask = () => {
    if (!view?.question) return;
    if (view.rightToday >= RIGHT_PER_DAY) {
      setToast('That’s 100 right answers today. Your farm keeps growing: come back tomorrow!');
      say(SAY_FULL_DAY);
      return;
    }
    if (farm && rainLeft(farm, now()) > perks(farm).rainMax - RAIN_PER_RIGHT) {
      setToast(`The rain store is full (${perks(farm).rainMax / 60} minutes). Come back when it runs low.`);
      return;
    }
    sfx('click');
    setPanel(null);
    setAsking(true);
    send(undefined, true).catch(() => undefined);
  };

  const openValley = () => {
    setTab('places');
    setPanel('valley');
    if (farm && !Object.keys(farm.valley).length) say(SAY_VALLEY);
  };

  const plantAll = () => {
    if (!farm) return;
    let f = farm;
    let n = 0;
    farm.plots.forEach((p, i) => {
      if (p.crop) return;
      const a: Action = { t: 'plant', plot: i, crop: seed };
      const r = applyActions(f, [a]);
      if (r.done) {
        f = r.farm;
        queued.current = [...queued.current, a];
        n++;
      }
    });
    if (n) {
      sfx('plant');
      sendSoon();
      setTick((k) => k + 1);
    } else setToast(farm.plots.some((p) => !p.crop) ? `Not enough coins for ${cropOf(seed)?.name.toLowerCase()} seeds.` : 'Every plot is planted.');
  };

  const harvestAll = () => {
    if (!farm) return;
    let n = 0;
    farm.plots.forEach((p, i) => {
      if (isRipe(p)) {
        queued.current = [...queued.current, { t: 'harvest', plot: i }];
        n++;
      }
    });
    if (n) {
      sfx('pluck');
      sendSoon();
      setTick((k) => k + 1);
    } else setToast('Nothing is ripe yet. Make it rain to grow faster!');
  };

  const onPick = (p: Pick) => {
    if (!farm || asking) return;
    if (p.kind === 'plot') {
      const plot = farm.plots[p.i];
      const c = cropOf(plot.crop);
      if (c && isRipe(plot)) {
        if (doAction({ t: 'harvest', plot: p.i })) sfx('pluck');
      } else if (c) {
        const left = c.grow - plot.grown;
        setToast(`${c.name}: ${secondsWords(left)} more in the rain${farm.rainUntil > now() ? '' : ' (slow without rain)'}.`);
      } else {
        const s = cropOf(seed);
        if (s && doAction({ t: 'plant', plot: p.i, crop: s.id })) {
          sfx('plant');
          setToast(`🌱 ${s.name} planted! It grows fastest in the rain.`);
        }
        else setToast(s ? `${s.name} seeds cost ${seedCost(farm, s)} coins. Sell crops or fill orders for more.` : 'Pick a seed first.');
      }
    } else if (p.kind === 'well') ask();
    else if (p.kind === 'market') setPanel('market');
    else if (p.kind === 'orders') setPanel('orders');
    else if (p.kind === 'barn') setPanel('barn');
    else if (p.kind === 'buyplot') setPanel('shop');
    else if (p.kind === 'building') setPanel(farm.buildings[p.id] ? { building: p.id } : 'shop');
    else if (p.kind === 'place') openValley();
  };
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  useEffect(() => {
    if (scene.current) scene.current.onPick = (p) => pickRef.current(p);
  });

  const onSubmit = (value: number): Promise<MarkedAnswer> => {
    const q = view!.question!;
    return send({ slot: q.slot, value }).then((r) => {
      nextQuestion.current = r.question;
      const m = r.marked!;
      if (m.correct && !m.quick) sfx('water');
      const reward = m.correct ? (m.quick ? 'A little too quick to count: take your time.' : `🌧️ +${RAIN_PER_RIGHT} s of rain and +${m.tip} coins`) : undefined;
      return { ...endOf(m), correct: m.correct, fact: factText(q, m.answer), boxBefore: 0, boxAfter: 0, answer: m.answer, ...(reward ? { reward } : {}) };
    });
  };
  // Questions keep coming in a row until the store is full (James, 18 Dec 2026 NZ: "queue 20 min of rain");
  // "Back to the farm" stops any time, so one tap can still be one question.
  const onDone = () => {
    const q = nextQuestion.current;
    const full = !farm || rainLeft(farm, now()) > perks(farm).rainMax - RAIN_PER_RIGHT;
    if (!q || full || (view?.rightToday ?? 0) >= RIGHT_PER_DAY) return closeQuestion();
    nextQuestion.current = null;
    setView((v) => (v ? { ...v, question: q } : v));
    setQuestionKey((k) => k + 1);
  };
  const closeQuestion = () => {
    setAsking(false);
    const q = nextQuestion.current;
    nextQuestion.current = null;
    if (q) {
      setView((v) => (v ? { ...v, question: q } : v));
      setQuestionKey((k) => k + 1);
    }
  };

  if (!view || !farm) {
    return (
      <div className="hh-window hh-window--text">
        <div className="hh-loading">
          {problem ? (
            <>
              <p>{problem}</p>
              <button type="button" className="hh-btn" onClick={() => void load()}>Try again</button>
              <a className="hh-btn hh-btn--plain" href="#/">⌂ Back to the hub</a>
            </>
          ) : <p>🌾 Opening the farm gate…</p>}
        </div>
      </div>
    );
  }

  const rain = rainLeft(farm, now());
  const need = levelXp(farm.level);
  const ripe = farm.plots.filter(isRipe).length;
  const empty = farm.plots.filter((p) => !p.crop).length;
  const ordersReady = ordersLeftToday(farm, now()) > 0 ? farm.orders.filter((o) => o && canFill(farm, o)).length : 0;
  const readyJobs = Object.entries(farm.buildings).reduce((s, [b, jobs]) => s + jobs.filter((j) => j.grown >= (recipeOf(b, j.recipe)?.time ?? Infinity)).length, 0);
  const gives = PLACES.filter((p) => canGive(farm, p)).length;
  const guideLine = guide && guide !== 'done' ? GUIDE.find((g) => g.id === guide)?.say : guide === 'done' ? GUIDE_DONE : null;

  return (
    <div className="hh-window">
      <div className="hh-stage" ref={host} />
      {!loaded && <div className="hh-curtain">🌾 Opening the farm gate…</div>}

      <div className="hh-top">
        <span className="hh-hubbtns">
          <a className="hh-btn hh-btn--glass" href="#/"><span aria-hidden="true">⌂</span> Hub</a>
          <MusicButton className="hh-btn hh-btn--glass" />
          <button type="button" className="hh-btn hh-btn--glass" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)} title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}>
            <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="hh-sr">Sound</span>
          </button>
          <PhoneFullScreenButton className="hh-btn hh-btn--glass" />
          <button type="button" className="hh-btn hh-btn--glass" onClick={() => setHowTo(true)}>❔<span className="hh-sr">How to play</span></button>
        </span>
        <div className="hh-stats">
          <span className="hh-coins" title="Coins">🪙 {farm.coins.toLocaleString('en-NZ')}</span>
          <span className="hh-level" title={`${Math.min(farm.xp, need)} of ${need} XP${levelOrders(farm.level) ? ` and ${Math.min(farm.lvOrders, levelOrders(farm.level))} of ${levelOrders(farm.level)} orders` : ''} to the next level`}>
            ⭐ Level {farm.level}
            {farm.level < MAX_LEVEL && farm.xp >= need && farm.lvOrders < levelOrders(farm.level)
              ? <small>📋 {farm.lvOrders} of {levelOrders(farm.level)} orders</small>
              : null}
            {farm.level < MAX_LEVEL && <span className="hh-bar"><span style={{ width: `${Math.min(100, (farm.xp / need) * 100)}%` }} /></span>}
          </span>
        </div>
      </div>

      <div className="hh-side">
        <button type="button" className="hh-side__btn" onClick={() => setPanel('orders')}>📋<span>Orders</span>{ordersReady > 0 && <b>{ordersReady}</b>}</button>
        <button type="button" className="hh-side__btn" onClick={() => setPanel('market')}>🧺<span>Market</span></button>
        <button type="button" className="hh-side__btn" onClick={() => setPanel('barn')}>🏠<span>Barn</span>{readyJobs > 0 && <b>{readyJobs}</b>}</button>
        <button type="button" className="hh-side__btn" onClick={() => setPanel('shop')}>🔨<span>Build</span></button>
        <button type="button" className="hh-side__btn" onClick={openValley}>🏘️<span>Valley</span>{gives > 0 && <b>{gives}</b>}</button>
        <button type="button" className="hh-side__btn" onClick={() => scene.current?.home()}>🎯<span>Centre</span></button>
      </div>

      <button type="button" className={`hh-cloud${rain > 0 ? ' hh-cloud--wet' : ''}${guide === 'rain' ? ' hh-glow' : ''}`} onClick={ask}>
        <span className="hh-cloud__icon" aria-hidden="true">{rain > 0 ? '🌧️' : '☁️'}</span>
        <span className="hh-cloud__words">{rain > 0 ? `Raining: ${secondsWords(rain)}` : 'Make it rain!'}</span>
        <span className="hh-cloud__bar"><span style={{ width: `${(rain / perks(farm).rainMax) * 100}%` }} /></span>
        <span className="hh-cloud__small">Answer for {RAIN_PER_RIGHT} s of rain</span>
      </button>

      <div className="hh-tray">
        <div className="hh-seeds" role="radiogroup" aria-label="Seeds">
          {CROPS.map((c) => {
            const open = c.level <= farm.level;
            return (
              <button
                key={c.id} ref={seed === c.id ? (el) => { if (el && !scrolled.current) { scrolled.current = true; el.scrollIntoView({ inline: 'center', block: 'nearest' }); } } : undefined}
                type="button" role="radio" aria-checked={seed === c.id} disabled={!open}
                className={`hh-seed${seed === c.id ? ' hh-seed--on' : ''}`} onClick={() => setSeed(c.id)}
                title={open ? `${c.name}: seeds ${seedCost(farm, c)} coins, grows in ${secondsWords(c.grow)} of rain, gives ${c.yield}` : `${c.name}: level ${c.level}`}
              >
                <span className="hh-seed__emoji" aria-hidden="true">{open ? <ItemPic id={c.id} /> : '🔒'}</span>
                <span className="hh-seed__name">{c.name}</span>
                <span className="hh-seed__cost">{open ? `🪙${seedCost(farm, c)}` : `Lv ${c.level}`}</span>
              </button>
            );
          })}
        </div>
        <div className="hh-tray__btns">
          <button type="button" className={`hh-btn${guide === 'harvest' ? ' hh-glow' : ''}`} onClick={harvestAll} disabled={!ripe}>✂️ Harvest {ripe || ''}</button>
          <button type="button" className={`hh-btn${guide === 'plant' ? ' hh-glow' : ''}`} onClick={plantAll} disabled={!empty}>🌱 Plant {empty || ''}</button>
        </div>
      </div>

      {guideLine && (
        <div className="hh-guide" role="status">
          <img src={portrait('hazel')} alt="" />
          <p>{guideLine}</p>
          {guide === 'done' && <button type="button" className="hh-btn" onClick={() => setGuide(null)}>OK</button>}
          {guide === 'order' && <button type="button" className="hh-btn hh-btn--plain" onClick={() => setGuide('done')}>Skip</button>}
        </div>
      )}
      {toast && <div className="hh-toast" role="status">{toast}</div>}
      {problem && <div className="hh-toast hh-toast--bad" role="alert">{problem} <button type="button" className="hh-btn hh-btn--plain" onClick={() => setProblem('')}>OK</button></div>}

      {panel && (
        <div className="hh-sheet" role="dialog" aria-modal="true" onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}>
          <div className="hh-sheet__box">
            <button type="button" className="hh-sheet__close" onClick={() => setPanel(null)} aria-label="Close">✕</button>
            {panel === 'orders' && <OrdersPanel farm={farm} now={now()} glow={guide === 'order'} onFill={(slot) => { if (doAction({ t: 'fill', slot })) { sfx('order'); say(SAY_ORDER); } }} onSkip={(slot) => doAction({ t: 'skip', slot })} />}
            {panel === 'market' && <MarketPanel farm={farm} onSell={(item, n) => { if (doAction({ t: 'sell', item, n })) sfx('register'); }} />}
            {panel === 'barn' && <BarnPanel farm={farm} open={(b) => setPanel({ building: b })} />}
            {panel === 'shop' && <ShopPanel farm={farm} onPlot={() => { if (doAction({ t: 'plot' })) sfx('build'); }} onBuild={(id) => { if (doAction({ t: 'build', id })) { sfx('build'); say(SAY_BUILT); setPanel({ building: id }); } }} />}
            {panel === 'valley' && (
              <div className="hh-tabs" role="tablist" aria-label="The valley">
                {TABS.map(([id, emoji, name]) => (
                  <button key={id} type="button" role="tab" aria-selected={tab === id} className="hh-tab" onClick={() => setTab(id)}>{emoji} {name}</button>
                ))}
              </div>
            )}
            {panel === 'valley' && tab === 'friends' && <FriendsPanel farm={farm} portrait={portrait} onRead={(text) => speak(text, VOICE_FOLDER)} />}
            {panel === 'valley' && tab === 'golden' && <GoldenPanel farm={farm} />}
            {panel === 'valley' && tab === 'fair' && <FairPanel farm={farm} now={now()} onShow={(week, stall, n) => { if (doAction({ t: 'show', week, stall, n })) sfx('pluck'); }} />}
            {panel === 'valley' && tab === 'places' && <ValleyPanel farm={farm} onGive={(place, item, n) => { if (doAction({ t: 'give', place, item, n })) sfx(item === 'coins' ? 'register' : 'pluck'); }} onShow={(id) => { setPanel(null); scene.current?.lookAt(id); }} />}
            {typeof panel === 'object' && <BuildingPanel farm={farm} id={panel.building} onMake={(recipe) => { if (doAction({ t: 'make', b: panel.building, recipe })) sfx(panel.building === 'coop' ? 'cluck' : panel.building === 'cowshed' ? 'moo' : 'click'); }} onCollect={() => { if (doAction({ t: 'collect', b: panel.building })) sfx('done'); }} />}
          </div>
        </div>
      )}

      {howTo && (
        <div className="hh-sheet" role="dialog" aria-modal="true">
          <div className="hh-sheet__box hh-sheet__box--wide"><HowToPlay onClose={() => setHowTo(false)} /></div>
        </div>
      )}
      {tools}
      <AchievementPop games={['hollow']} watch={earnKey} off={trial} />
      <TrophyWonLine games={['hollow']} watch={earnKey} off={trial} />

      {asking && view.question && (
        <QuestionModal
          key={questionKey}
          question={shown(view.question)}
          title="Make it rain"
          note={`A right answer: ${RAIN_PER_RIGHT} seconds of rain and +${tipOf(farm)} coins. Rain stored: ${secondsWords(rain)} of ${perks(farm).rainMax / 60} minutes. Keep answering to store more.`}
          onSubmit={onSubmit}
          onDone={onDone}
          onClose={closeQuestion}
          closeLabel="Back to the farm"
          spot="Harvest Hollow"
        />
      )}
    </div>
  );
}

export const canFill = (farm: Farm, o: Order): boolean => Object.entries(o.items).every(([id, n]) => (farm.barn[id] ?? 0) >= n);

/** What a new level opens, in words. */
export function unlockWords(level: number): string {
  const things = [
    ...PLACES.filter((p) => p.level === level).map((p) => `the ${p.name.toLowerCase()} can be fixed`),
    ...CROPS.filter((c) => c.level === level).map((c) => `${c.name} seeds`),
    ...BUILDINGS.filter((b) => b.level === level).map((b) => `the ${b.name.toLowerCase()}`),
    ...BUILDINGS.flatMap((b) => b.recipes.filter((r) => r.level === level && r.level !== b.level).map((r) => itemName(r.makes).toLowerCase())),
  ];
  return things.length ? `New: ${things.join(', ')}.` : 'Orders get bigger and pay more.';
}

function OrdersPanel({ farm, now, glow, onFill, onSkip }: { farm: Farm; now: number; glow: boolean; onFill: (slot: number) => void; onSkip: (slot: number) => void }) {
  const left = ordersLeftToday(farm, now);
  return (
    <div>
      <h2 className="hh-h">📋 Orders</h2>
      {left > 0
        ? <p className="hh-note">Fill an order with things from your barn. It pays more than the market. {left === 1 ? '1 order' : `${left} orders`} left today.</p>
        : <p className="hh-note hh-note--done">🌙 You filled {perks(farm).ordersPerDay} orders today. Great farming! Come back tomorrow for more orders. You can still grow, sell and make things.</p>}
      <div className="hh-orders">
        {farm.orders.map((o, slot) => {
          if (!o) {
            const wait = Math.max(0, ((farm.orderWait[slot] ?? 0) - now) / 1000);
            return <div key={slot} className="hh-order hh-order--wait">A new order comes in {secondsWords(wait)}.</div>;
          }
          const person = TOWNSFOLK.find((t) => t.id === o.who) ?? TOWNSFOLK[0];
          const ok = left > 0 && canFill(farm, o);
          return (
            <div key={slot} className={`hh-order${ok ? ' hh-order--ok' : ''}`}>
              <div className="hh-order__who">
                <img src={portrait(person.id)} alt="" />
                <b>{person.name}</b>
              </div>
              <ul className="hh-order__items">
                {Object.entries(o.items).map(([id, n]) => {
                  const have = farm.barn[id] ?? 0;
                  return (
                    <li key={id} className={have >= n ? 'hh-have' : ''}>
                      <ItemPic id={id} /> {n} {itemName(id).toLowerCase()} <small>({Math.min(have, n)} of {n})</small>
                    </li>
                  );
                })}
              </ul>
              <div className="hh-order__pay">🪙 {orderCoins(farm, o)} · ⭐ {o.xp} XP</div>
              <div className="hh-order__btns">
                <button type="button" className={`hh-btn${glow && ok ? ' hh-glow' : ''}`} disabled={!ok} onClick={() => onFill(slot)}>Fill order</button>
                <button type="button" className="hh-btn hh-btn--plain" onClick={() => onSkip(slot)}>Skip</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MarketPanel({ farm, onSell }: { farm: Farm; onSell: (item: string, n: number) => void }) {
  const items = Object.entries(farm.barn).filter(([, n]) => n > 0);
  return (
    <div>
      <h2 className="hh-h">🧺 Market stand</h2>
      <p className="hh-note">Sell what you don’t need for coins. Orders pay more!</p>
      {!items.length && <p className="hh-note">Your barn is empty. Harvest some crops first.</p>}
      <ul className="hh-list">
        {items.map(([id, n]) => (
          <li key={id} className="hh-row">
            <span className="hh-row__what"><ItemPic id={id} /> {itemName(id)} <small>× {n}</small></span>
            <span className="hh-row__price">🪙 {sellPrice(farm, id)} each</span>
            <button type="button" className="hh-btn" onClick={() => onSell(id, 1)}>Sell 1</button>
            {n > 1 && <button type="button" className="hh-btn" onClick={() => onSell(id, n)}>Sell {n}: {n} × {sellPrice(farm, id)} = 🪙{n * sellPrice(farm, id)}</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarnPanel({ farm, open }: { farm: Farm; open: (b: string) => void }) {
  const items = Object.entries(farm.barn).filter(([, n]) => n > 0);
  const owned = BUILDINGS.filter((b) => farm.buildings[b.id]);
  return (
    <div>
      <h2 className="hh-h">🏠 Barn</h2>
      {!items.length ? <p className="hh-note">Nothing stored yet. Harvest crops to fill your barn.</p> : (
        <div className="hh-grid">
          {items.map(([id, n]) => (
            <div key={id} className="hh-tile"><ItemPic id={id} /><b>{n}</b><small>{itemName(id)}</small></div>
          ))}
        </div>
      )}
      {owned.length > 0 && (
        <>
          <h3 className="hh-h3">Animals and workshops</h3>
          <div className="hh-grid">
            {owned.map((b) => {
              const jobs = farm.buildings[b.id];
              const ready = jobs.filter((j) => j.grown >= (recipeOf(b.id, j.recipe)?.time ?? Infinity)).length;
              return (
                <button key={b.id} type="button" className="hh-tile hh-tile--btn" onClick={() => open(b.id)}>
                  <span aria-hidden="true">{b.emoji}</span><small>{b.name}</small>{ready > 0 && <b>{ready} ready</b>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function ShopPanel({ farm, onPlot, onBuild }: { farm: Farm; onPlot: () => void; onBuild: (id: string) => void }) {
  const cost = plotCost(farm.plots.length);
  return (
    <div>
      <h2 className="hh-h">🔨 Build</h2>
      <ul className="hh-list">
        <li className="hh-row">
          <span className="hh-row__what">🟫 A new plot <small>({farm.plots.length} of {MAX_PLOTS})</small></span>
          {farm.plots.length < MAX_PLOTS
            ? <button type="button" className="hh-btn" disabled={farm.coins < cost} onClick={onPlot}>Buy for 🪙{cost.toLocaleString('en-NZ')}</button>
            : <span className="hh-note">Your field is full!</span>}
        </li>
        {BUILDINGS.map((b) => (
          <li key={b.id} className="hh-row">
            <span className="hh-row__what"><span aria-hidden="true">{b.emoji}</span> {b.name} <small>{b.blurb}</small></span>
            {farm.buildings[b.id]
              ? <span className="hh-note">✓ Built</span>
              : farm.level < b.level
                ? <span className="hh-note">🔒 Level {b.level}</span>
                : <button type="button" className="hh-btn" disabled={farm.coins < b.cost} onClick={() => onBuild(b.id)}>Build for 🪙{b.cost.toLocaleString('en-NZ')}</button>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BuildingPanel({ farm, id, onMake, onCollect }: { farm: Farm; id: string; onMake: (recipe: string) => void; onCollect: () => void }) {
  const b = BUILDINGS.find((x) => x.id === id);
  const jobs = farm.buildings[id];
  if (!b || !jobs) return null;
  const ready = jobs.filter((j) => j.grown >= (recipeOf(id, j.recipe)?.time ?? Infinity)).length;
  return (
    <div>
      <h2 className="hh-h"><span aria-hidden="true">{b.emoji}</span> {b.name}</h2>
      <p className="hh-note">{b.blurb} It works {b.slots} at a time, at full speed in the rain.</p>
      <div className="hh-jobs">
        {Array.from({ length: b.slots }, (_, i) => {
          const j = jobs[i];
          const r = j && recipeOf(id, j.recipe);
          if (!j || !r) return <div key={i} className="hh-job hh-job--free">Free</div>;
          const done = j.grown >= r.time;
          return (
            <div key={i} className={`hh-job${done ? ' hh-job--done' : ''}`}>
              <ItemPic id={r.makes} /> {itemName(r.makes)}
              <span className="hh-bar"><span style={{ width: `${Math.min(100, (j.grown / r.time) * 100)}%` }} /></span>
              <small>{done ? 'Ready!' : `${secondsWords((r.time - j.grown) / perks(farm).workSpeed)} in the rain`}</small>
            </div>
          );
        })}
      </div>
      {ready > 0 && <button type="button" className="hh-btn hh-btn--big" onClick={onCollect}>Collect {ready}</button>}
      <h3 className="hh-h3">Make</h3>
      <ul className="hh-list">
        {b.recipes.map((r) => {
          const open = r.level <= farm.level;
          const can = open && jobs.length < b.slots && Object.entries(r.needs).every(([k, n]) => (farm.barn[k] ?? 0) >= n);
          return (
            <li key={r.id} className="hh-row">
              <span className="hh-row__what"><ItemPic id={r.makes} /> {itemName(r.makes)}</span>
              <span className="hh-row__needs">
                {open ? Object.entries(r.needs).map(([k, n]) => <span key={k} className={(farm.barn[k] ?? 0) >= n ? 'hh-have' : ''}><ItemPic id={k} /> {Math.min(farm.barn[k] ?? 0, n)}/{n}</span>) : `🔒 Level ${r.level}`}
              </span>
              <button type="button" className="hh-btn" disabled={!can} onClick={() => onMake(r.id)}>Make</button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
