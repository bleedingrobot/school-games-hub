/**
 * Potion Shop's screen (docs/POTION-PLAN.md sections 4 and 5). Full window: one painting of the wizard's workshop, where
 * every kind the pupil owns stands and sends up its coins, the big cauldron whose bubbles bring questions, the coins and
 * magic in a corner, and the "All makers" list over the top. The server is the boss: every reply replaces the shop; between replies
 * the same rules (shared/potion/engine.ts) animate it from the server's clock. Buys go with the next answer, or on their
 * own a moment later.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ALL_BUBBLES, CUSTOMERS, GAME_BUBBLES, LAB_BONUS, LAB_POTIONS, PETS, PET_BONUS, PET_LEVELS, SUN_UPGRADES, type GameBubble, CRYSTAL_AT, FAST_MAX, FAST_TAPS, SHOP_SPELLS, DECOR, FRONTS, RARE_BUBBLES, RARE_STAY, CRAZY_MAX, CRAZY_TIMES, RUSH_TIMES, STREAK_STAY, RECIPE_AT, MAKERS, MAX_OWNED, RIGHT_PER_DAY, STONE_BONUS } from '../../../shared/potion/config';
import {
  advance,
  applyActions,
  bulkCost,
  burstOf,
  magicPerRight,
  fastPrize,
  canOpenNewShop,
  coinsForNewShop,
  coinWords,
  costOf,
  kindOpen,
  kindSpeed,
  maxAfford,
  newShopGain,
  nextBrew,
  nextRecipe,
  nextCrystal,
  rateWords,
  shopStopped,
  speed,
  stonesToSpend,
  wizardHere,
  wizardLeft,
  wizardPrize,
  magicCap,
  type Shop,
  type ShopAction,
  bookCount,
  crazyLevelAt,
  rarePrize,
  rushLeft,
  streakPrize,
  timesFound,
  bubbleStay,
  burstWait,
  callReady,
  netReady,
  rareStay,
  spellLevel,
  senseSeconds,
  crazyStart,
  NET_SECONDS,
  timeWords,
  crazySeconds,
  luckyAnswers,
  eggWarmth,
  fastSeconds,
  rushSeconds,
  labPotion,
  sunLevel,
  sunHas,
  slowSpeed,
} from '../../../shared/potion/engine';
import { nzDate } from '../../../shared/kit/dayArc';
import { QuestionModal, type MarkedAnswer } from '../../maths/QuestionModal';
import { endOf, factOr, shown as shownQuestion } from '../../maths/shownQuestion';
import { AchievementPop } from '../../achievements/AchievementPop';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { useSound } from '../../sound';
import { speak } from '../../speech';
import { playSound } from '../sounds';
import { useCenturyDays } from '../../century/unlocks';
import { frontBack, gameArt, petArt, GOLD_CAULDRON, TOWER_BACK, TOWER_BACK_SMALL, MakerArt, MoonstoneArt, PipArt } from './art';
import { DecoratePanel, decorToBuy, newToBuy, RoomDecor } from './Decorate';
import { BubbleBook, BubbleFound, RareBubbleButton } from './Bubbles';
import { PotionError, type ActReply, type BubblePop, type PotionBackend, type ShopView } from './backend';
import { FloaterLayer, useFloaters } from './Floaters';
import { HowToPlay } from './HowToPlay';
import { GameBox } from './Games';
import { ExtrasPanel, ordersReady, type WorkshopTab } from './Extras';
import type { CauldronView } from '../../../shared/potion/handle';
import { HubButtons } from './HubButtons';
import { LANTERN, TOWER, useLooks } from './looks';
import { TurnPhoneCard } from '../../components/PhoneKit';
import { factText } from './factText';
import { VOICE_FOLDER } from './voiceLines';
import { SAY_LUCKY, SAY_RUSH, SAY_SHINY, SAY_STREAK, SAY_CRAZY, SAY_NEW_RARE_UP, sayNewBubble, GUIDE, GUIDE_DONE, magicLine, makersWord, SAY_DECORATE, SAY_NEW_KIND, SAY_NEW_SHOP, SAY_RECIPE, SAY_SLOW, SAY_WIZARD, type GuideStep } from './words';
import './potion.css';

/** Buys wait this long for an answer to travel with, then go on their own. */
const BUY_SEND_MS = 1500;

/** The bubbles rising from the cauldron: where each starts (% across), how big (% of the room's width), and how long it takes to float up. */
const BUBBLES = [
  { x: 22, size: 4.2, secs: 6.5, delay: 0, hue: 0 },
  { x: 58, size: 5, secs: 7.5, delay: -2.4, hue: 170 },
  { x: 38, size: 3.6, secs: 6, delay: -4.1, hue: 260 },
  { x: 70, size: 3.9, secs: 7, delay: -5.6, hue: 300 },
  { x: 12, size: 3.4, secs: 8, delay: -3.2, hue: 60 },
];

/**
 * Where each maker stands in the workshop painting, in MAKERS order: x and y (its feet) as % of the room, h its height as
 * % of the room's width. x/y/h for a wide screen (the whole painting, above the shop shelf); px/py/ph for an upright phone or iPad, where only
 * the middle of the painting shows.
 */
const SPOTS = [
  // In price order round the room like a clock (James, 5 Dec 2026: "order the makers in a more logical way"): from beside
  // the big cauldron, up the left wall, across the top and down the right to the dearest, back by the cauldron. Upright:
  // up the left side (cheapest at the bottom), then down the right.
  { x: 36, y: 72, h: 5.8, px: 16, py: 72, ph: 13 }, // little cauldron
  { x: 25, y: 81, h: 6.3, px: 16, py: 60, ph: 15 }, // herb garden
  { x: 12, y: 79, h: 8.1, px: 16, py: 49, ph: 16 }, // mushroom cellar
  { x: 26, y: 58, h: 7.5, px: 16, py: 37, ph: 15 }, // crystal well
  { x: 10, y: 48, h: 8.5, px: 16, py: 25, ph: 17 }, // bubbling still
  { x: 34, y: 40, h: 11, px: 84, py: 25, ph: 17 }, // spell library
  { x: 20, y: 24, h: 8, px: 84, py: 37, ph: 16 }, // dragon furnace
  { x: 71, y: 28, h: 8, px: 84, py: 49, ph: 16 }, // floating tower
  { x: 77, y: 43, h: 8, px: 84, py: 60, ph: 15 }, // moon brewery
  { x: 79, y: 71, h: 8.5, px: 84, py: 72, ph: 16 }, // galaxy cauldron
];

/** A landscape screen big enough to keep the makers list open beside the room. */
// Tall enough too: a big phone on its side (932×430) used to count as wide, so the makers list stayed open over the
// game and never paused it (James, 6 Dec 2026 NZ). Now it gets the makers button, and the list pauses the game.
const WIDE = '(min-aspect-ratio: 3/2) and (min-width: 900px) and (min-height: 560px)';
/** localStorage: decorations and shop fronts already looked at on Decorate (see newToBuy). */
const DECOR_SEEN_KEY = 'potion-decor-seen';
function useWide(): boolean {
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.(WIDE).matches);
  useEffect(() => {
    const m = window.matchMedia?.(WIDE);
    if (!m) return;
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

export interface PotionGameProps {
  backend: PotionBackend;
  /** Extra tools under the shop (the preview's). */
  extra?: (h: { reload(): void }) => ReactNode;
  /** The preview: no school server, so no achievements or trophies to ask about. */
  trial?: boolean;
}

/** Which guide step the pupil is on, from their shop. */
function guideStepOf(shop: Shop): GuideStep {
  if (shop.kinds > 0) return 'magic';
  if (shop.coins >= MAKERS[0].cost) return 'buy';
  if (shop.right > 0) return 'save';
  return 'answer';
}

export function PotionGame({ backend, extra, trial = false }: PotionGameProps) {
  const { soundOn } = useSound();
  // Music: the hub's game page plays game-potion.mp3 with its own 🎵 corner button (src/games/GameMusic.tsx).
  const [view, setView] = useState<ShopView | null>(null);
  const [problem, setProblem] = useState('');
  const [awayCoins, setAwayCoins] = useState(0);
  const [howTo, setHowTo] = useState(false);
  const [confirmShop, setConfirmShop] = useState(false);
  const [toast, setToast] = useState('');
  const [replayGuide, setReplayGuide] = useState<number | null>(null);
  const [guideSkipped, setGuideSkipped] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);
  /** The pupil took the wizard's challenge: the question on screen is his. */
  const [wizardOn, setWizardOn] = useState(false);
  /** A bubble was popped: its question is up (James, 29 Nov 2026: pop bubbles from the cauldron for questions). */
  const [asking, setAsking] = useState(false);
  /** The full makers list ("More" on the shelf), over the workshop. Was always open on wide screens until the shelf (21 Dec 2026). */
  const [drawer, setDrawer] = useState(false);
  /** The Decorate panel (moonstone decorations, docs/POTION-DECOR-PLAN.md), and the one that just moved in (it sparkles). */
  /** The Workshop tab to open on (Decorate now lives in the Workshop, James 14 Dec 2026 NZ). */
  const [extrasTab, setExtrasTab] = useState<WorkshopTab>('orders');
  const openWorkshop = (tab: WorkshopTab) => { setExtrasTab(tab); setExtrasOpen(true); };
  // Decorations and fronts already looked at on Decorate: they no longer light the gold dot (newToBuy). Kept on this device.
  const [decorSeen, setDecorSeen] = useState<string[]>(() => { try { const v = JSON.parse(localStorage.getItem(DECOR_SEEN_KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } });
  const [decorLooked, setDecorLooked] = useState<string[]>([]);
  const closeWorkshop = () => {
    setExtrasOpen(false);
    if (!decorLooked.length || !view) return;
    const fronts = decorLooked.includes('fronts');
    const decor = decorLooked.includes('decorate');
    setDecorLooked([]);
    const next = [...new Set([...decorSeen, ...decorToBuy(view.shop).filter((id) => (id.startsWith('front:') ? fronts : decor))])];
    setDecorSeen(next);
    try { localStorage.setItem(DECOR_SEEN_KEY, JSON.stringify(next)); } catch { /* private mode: it just won't be kept */ }
  };
  /** A game bubble's game open over the room (docs/plans/potion-games/PLAN.md). */
  const [gameKind, setGameKind] = useState<GameBubble['id'] | null>(null);
  const [freshDecor, setFreshDecor] = useState<string | null>(null);
  /** Moving into a new shop front: the room fades in and everything hops into place. */
  const [movingIn, setMovingIn] = useState(0);
  /** Pip's Decorate tip, put away for this visit. */
  const [decorTipOff, setDecorTipOff] = useState(false);
  /** The Bubble Book (rare bubbles, docs/plans/potion-bubbles/PLAN.md), and the rare bubble just popped (celebrated). */
  const [bookOpen, setBookOpen] = useState(false);
  /** The Workshop panel (orders, pets, lab, class cauldron, sunstones) and the class cauldron as last seen. */
  const [extrasOpen, setExtrasOpen] = useState(false);
  const [cauldron, setCauldron] = useState<CauldronView | null>(null);
  const [found, setFound] = useState<{ tier: number; first: boolean; shiny?: boolean; key: number } | null>(null);
  const closeFound = useCallback(() => setFound(null), []);
  /** Century Club looks (free, local, never in the shop save). */
  const days = useCenturyDays();
  const looks = useLooks(days);
  const wide = useWide();
  const [, setTick] = useState(0);

  // The server's shop at its reply, and how far the server's clock is from this one.
  const base = useRef<Shop | null>(null);
  const offset = useRef(0);
  /** Slow speed doesn't stop before this (the server's clock): the end of a day with all its right answers done. */
  const freeUntil = useRef(0);
  // Buys not yet sent, and the one request that may be on its way (requests go one at a time, in order).
  const queued = useRef<ShopAction[]>([]);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  const version = useRef(0);
  const sendTimer = useRef<number | null>(null);
  const nextQuestion = useRef<ShopView['question'] | null>(null);

  const say = useCallback((text: string) => { if (soundOn) speak(text, VOICE_FOLDER); }, [soundOn]);

  const take = useCallback((reply: ShopView, sent: number) => {
    base.current = reply.shop;
    offset.current = reply.serverNow - Date.now();
    freeUntil.current = reply.freeUntil ?? 0;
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
      setAwayCoins(r.awayCoins);
      setCauldron(r.cauldron ?? null);
      setQuestionKey((k) => k + 1);
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'The potion shop couldn’t open just now.');
    }
  }, [backend, take]);

  useEffect(() => { void load(); }, [load]);

  /** Sends the queued buys (and an answer, if given), after any request already on its way. */
  const send = useCallback((answer?: { slot: number; value: number; wizard?: boolean }, open: boolean | number = false, pop?: BubblePop): Promise<ActReply> => {
    if (sendTimer.current !== null) {
      window.clearTimeout(sendTimer.current);
      sendTimer.current = null;
    }
    const run = chain.current.catch(() => undefined).then(async () => {
      const actions = [...queued.current];
      try {
        const reply = await backend.act(version.current, actions, answer, open, pop);
        take(reply, actions.length);
        if (reply.cauldron !== undefined) setCauldron(reply.cauldron);
        setView((v) => (v ? { ...reply, question: answer ? v.question : reply.question } : reply));
        return reply;
      } catch (e) {
        if (e instanceof PotionError && e.code === 'moved') void load();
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
      send().catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
    }, BUY_SEND_MS);
  }, [send]);

  // Anything bought but not yet sent goes when the pupil leaves.
  useEffect(() => () => { if (queued.current.length) void send().catch(() => undefined); }, [send]);

  // The shop moves on four times a second.
  useEffect(() => {
    const t = window.setInterval(() => setTick((n) => n + 1), 250);
    return () => window.clearInterval(t);
  }, []);

  const shop = base.current ? applyActions(advance(base.current, Date.now() + offset.current, freeUntil.current), queued.current).shop : null;
  /** No magic and the slow hours are used up: nothing sells until the next right answer. */
  const stopped = !!shop && shopStopped(shop, freeUntil.current);
  const { floaters, burst } = useFloaters();
  /** A right answer's coins, shown as a burst when its question closes. */
  const pendingBurst = useRef(0);
  const [bump, setBump] = useState(0);

  // Celebrations when a new kind or a new shop arrives.
  const seen = useRef<{ kinds: number; shops: number } | null>(null);
  useEffect(() => {
    if (!shop) return;
    const was = seen.current;
    seen.current = { kinds: shop.kinds, shops: shop.shops };
    if (!was) return;
    if (shop.shops > was.shops) {
      setToast(`A new shop! ${shop.stones} moonstones make everything ${Math.round(shop.stones * STONE_BONUS * 100)}% faster.`);
      say(SAY_NEW_SHOP);
      playSound('win');
    } else if (shop.kinds > was.kinds && shop.kinds > 1) {
      setToast(`New! ${MAKERS[shop.kinds - 1].name}`);
      say(SAY_NEW_KIND);
      playSound('badge');
    }
  });
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(''), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  // The guided first go: one thing lit up at a time, read aloud.
  const guideOn = !!view && !!shop && ((!view.guideSeen && !guideSkipped) || replayGuide !== null);
  /** Changes only when a saved count an achievement or the trophy uses moves (kinds, new shops, a million in one shop, decorations, shop fronts). */
  const earnKey = view ? `${view.shop.kinds}|${view.shop.shops}|${view.shop.best >= 1e6}|${view.shop.decor.length}|${view.shop.fronts.length}|${bookCount(view.shop)}` : null;
  // The wizard's challenge: he pops in now and then (by the server's clock) and waits a little while.
  const now = Date.now() + offset.current;
  /**
   * Game time: the bubbles' clock (server time less the time questions were open). It stands still while a question is
   * open (the pause, James 4 Dec 2026 NZ), and the server moves it on by the same amount when the question ends.
   */
  const askG = useRef<number | null>(null);
  /**
   * A menu over the room (Decorate, the Bubble Book, How to play, or the makers list where it covers the room) pauses
   * the game the same way (James, 5 Dec 2026: "could the game pause when a menu is open too?").
   */
  const menuOpen = bookOpen || extrasOpen || howTo || drawer || gameKind !== null;
  const menuPause = useRef(false);
  const gnow = (asking || menuOpen) && askG.current !== null ? askG.current : now - (view?.paused ?? 0);
  useEffect(() => {
    if (!view || asking) return;
    if (menuOpen && !menuPause.current) {
      menuPause.current = true;
      askG.current = now - view.paused;
      send(undefined, true).catch(() => undefined);
    } else if (!menuOpen && menuPause.current) {
      menuPause.current = false;
      askG.current = null;
      send(undefined, false, { close: true }).catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a menu opens or closes
  }, [menuOpen, !!view]);
  /** 100 right answers today: no more bubbles until tomorrow (James, 29 Nov 2026). The shop keeps selling. */
  const dayFull = !!view && view.rightToday >= RIGHT_PER_DAY;
  const wizardIn = !!shop && !guideOn && !dayFull && wizardHere(shop, now);
  // Bella calls out a rare bubble the pupil hasn't got in their book yet as it floats up (at most once each 20 s).
  const calledOut = useRef<{ at: number; when: number }>({ at: 0, when: 0 });
  const newRareUp = !!view && !dayFull && !asking && (view.rares ?? []).find((r) => gnow >= r.at && gnow < r.at + 3000 && timesFound(view.shop, r.tier) === 0);
  useEffect(() => {
    if (!newRareUp || newRareUp.at === calledOut.current.at || Date.now() - calledOut.current.when < 20_000) return;
    calledOut.current = { at: newRareUp.at, when: Date.now() };
    say(SAY_NEW_RARE_UP);
    playSound('badge');
  });
  /** A crazy spell running: how many times as many bubbles, and seconds left. */
  const crazyLevel = view ? crazyLevelAt(view.crazy ?? [], gnow) : 1;
  const crazyLeft = view ? Math.ceil(Math.max(0, ...(view.crazy ?? []).filter((s) => s.from <= gnow && s.until > gnow).map((s) => s.until - gnow)) / 1000) : 0;
  const saidWizard = useRef(0);
  useEffect(() => {
    if (!wizardIn || !shop || saidWizard.current === shop.wizardAt) return;
    saidWizard.current = shop.wizardAt;
    // A chime as well as Bella: phones (iPhones above all) won't start a voice clip without a tap, so on its own the
    // wizard came in silently there (James, 6 Dec 2026 NZ). The chime plays through the game's sound, already unlocked.
    if (soundOn) playSound('win');
    say(SAY_WIZARD);
  }, [wizardIn, shop?.wizardAt, say, soundOn]);
  const guideStep: GuideStep | null = !guideOn || !shop ? null : replayGuide !== null ? GUIDE[replayGuide].id : guideStepOf(shop);
  const guideLine = guideStep ? GUIDE.find((g) => g.id === guideStep)!.say : '';
  useEffect(() => { if (guideLine) say(guideLine); }, [guideLine, say]);
  const finishGuide = () => {
    setReplayGuide(null);
    setGuideSkipped(true);
    if (view && !view.guideSeen) {
      chain.current = chain.current.catch(() => undefined).then(async () => {
        try {
          const r = await backend.guideSeen();
          take(r, 0);
          setView((v) => (v ? { ...v, guideSeen: true, version: r.version } : v));
        } catch {
          // The guide just shows again next time.
        }
      });
    }
    say(GUIDE_DONE);
  };

  // Pip's tip: moonstones to spend and nothing bought with them yet (said once a visit).
  const decorTip = !!shop && !guideOn && !decorTipOff && !extrasOpen && !asking && shop.stones > 0 && shop.decor.length === 0 && shop.fronts.length === 0;
  const saidDecorTip = useRef(false);
  useEffect(() => {
    if (decorTip && !saidDecorTip.current) {
      saidDecorTip.current = true;
      say(SAY_DECORATE);
    }
  }, [decorTip, say]);

  // Slow speed: say so once each time the magic runs out. Not on a full day: there are no bubbles left to answer
  // (James, 1 Dec 2026).
  const slow = !!shop && shop.magic <= 0 && shop.kinds > 0;
  const saidSlow = useRef(false);
  useEffect(() => {
    if (slow && !saidSlow.current && !guideOn && !dayFull) say(SAY_SLOW);
    saidSlow.current = slow;
  }, [slow, guideOn, dayFull, say]);

  const buy = (action: ShopAction) => {
    if (!shop) return;
    const next = applyActions(shop, [action]);
    if (!next.done) return;
    queued.current = [...queued.current, action];
    if ('crystal' in action) {
      setToast(`💎 ${nextCrystal(shop, action.crystal)!.name}! Your ${makersWord(action.crystal)} now make ${nextCrystal(shop, action.crystal)!.times} times as much, for good.`);
      playSound('win');
    } else if ('recipe' in action) {
      setToast(`Recipe ${shop.recipes[action.recipe] + 1}! Your ${makersWord(action.recipe)} now make ${nextRecipe(shop, action.recipe)!.times} times as much.`);
      say(SAY_RECIPE);
      playSound('badge');
    } else playSound('chest');
    setTick((n) => n + 1);
    sendSoon();
  };

  const buyDecor = (id: string) => {
    if (!shop) return;
    if (!applyActions(shop, [{ decor: id }]).done) return;
    buy({ decor: id });
    playSound('badge');
    setFreshDecor(id);
    window.setTimeout(() => setFreshDecor((f) => (f === id ? null : f)), 2200);
    setToast(`The ${DECOR.find((d) => d.id === id)!.name.toLowerCase()} has moved in!`);
  };

  const buySpell = (id: string) => {
    if (!shop || !applyActions(shop, [{ spell: id }]).done) return;
    buy({ spell: id });
    playSound('win');
    const sp = SHOP_SPELLS.find((x) => x.id === id)!;
    setToast(`✨ ${sp.name}: ${sp.levels[spellLevel(shop, id)]}!`);
  };

  /** Potion lab: two ingredients mixed (docs/plans/potion-more/PLAN.md). */
  const mixLab = (a: number, b: number) => {
    if (!shop || !applyActions(shop, [{ mix: [a, b] }]).done) return;
    const i = labPotion(a, b);
    buy({ mix: [a, b] });
    playSound('win');
    setToast(`⚗️ You found ${LAB_POTIONS[i].name}! Your whole shop is ${Math.round(LAB_BONUS * 100)}% faster, for good.`);
  };
  const buySunUp = (id: string) => {
    if (!shop || !applyActions(shop, [{ sun: id }]).done) return;
    buy({ sun: id });
    playSound('win');
    setToast(`☀️ ${SUN_UPGRADES.find((u) => u.id === id)!.name} level ${sunLevel(shop, id) + 1}!`);
  };
  /** A finished order tapped: its tip is collected (James, 14 Dec 2026 NZ). */
  const collectTip = (i: number) => {
    if (!shop) return;
    const o = shop.orders?.list[i];
    const after = applyActions(shop, [{ collect: i }]);
    if (!o || !after.done) return;
    const coins = after.shop.coins - shop.coins;
    buy({ collect: i });
    pendingBurst.current += coins;
    showBurst();
    playSound('win');
    setToast(`🧾 ${CUSTOMERS[o.who].name} tipped you ${coinWords(coins)} coins!`);
  };
  /** The class cauldron is full: take its prize (the server checks the class's count). */
  const claimCauldron = () => {
    send(undefined, false, { cauldron: true }).then((r) => {
      if (!r.cauldronPaid) return;
      pendingBurst.current += r.cauldronPaid;
      showBurst();
      playSound('win');
      setToast(`🫕 Your class filled the cauldron! +${coinWords(r.cauldronPaid)} coins.`);
    }).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
  };

  const moveIn = (action: ShopAction, id: string) => {
    if (!shop || !applyActions(shop, [action]).done) return;
    // The Ladder Tower look covers every shop front: moving into a front takes it off, or the new front never shows
    // (James, 6 Dec 2026 NZ: "buying shop fronts is not working").
    if (looks.worn(TOWER)) looks.toggle(TOWER);
    buy(action);
    playSound('win');
    setMovingIn((n) => n + 1);
    setExtrasOpen(false);
    setToast(`Welcome to your ${FRONTS.find((f) => f.id === id)!.name.toLowerCase()}!`);
  };

  const onSubmit = (value: number): Promise<MarkedAnswer> => {
    const q = view!.question;
    /** The rare bubble whose question this is (popped earlier), for the reward line. */
    const rareName = view!.rare !== null && view!.rare !== undefined ? `${view!.rareShiny ? 'shiny ' : ''}${ALL_BUBBLES[view!.rare]?.name}` : undefined;
    return send({ slot: q.slot, value, wizard: wizardOn }).then((r) => {
      nextQuestion.current = r.question;
      const m = r.marked!;
      if (r.hatched !== undefined && PETS[r.hatched]) {
        playSound('win');
        setToast(`🐣 Your Dragon egg hatched! A ${PETS[r.hatched].name} ${PETS[r.hatched].emoji} joins your shop: everything ${Math.round(PET_BONUS * 100)}% faster for each kind of pet.`);
      }
      // Workshop news (docs/plans/potion-more/PLAN.md): the daily gift, a finished order, a pet growing up.
      const news: string[] = [];
      if (r.giftPaid) news.push(`🎁 Daily gift: +${coinWords(r.giftPaid.coins)} coins${r.giftPaid.run > 1 ? ` (${r.giftPaid.run} days in a row!)` : ''}`);
      const order = r.orderReady !== undefined ? r.shop.orders?.list[r.orderReady] : undefined;
      if (order) news.push(`🧾 ${CUSTOMERS[order.who].name}'s order is ready! Open the Workshop to collect your tip.`);
      if (r.petGrew && PETS[r.petGrew.pet]) news.push(r.petGrew.level >= PET_LEVELS.length ? `🌟 Your ${PETS[r.petGrew.pet].name} is fully grown!` : `🐾 Your ${PETS[r.petGrew.pet].name} grew to level ${r.petGrew.level}!`);
      if (news.length) setToast(news.join(' '));
      if (m.correct && !m.quick) {
        playSound(m.wizard || order || r.petGrew ? 'win' : 'item');
        pendingBurst.current += burstOf(r.shop) + (m.wizard ?? 0) + (m.rare ?? 0) + (m.lucky ?? 0) + (m.fast ?? 0) + (m.shower ?? 0) + (r.giftPaid?.coins ?? 0);
        if (m.rare) playSound('win');
      }
      const fromWizard = (m.wizard ? ` and +${coinWords(m.wizard)} from the wizard!` : '') + (m.rare && (m.rares ?? 0) > 1 ? ` and +${coinWords(m.rare)} from ${m.rares} rare bubbles!` : m.rare && rareName ? ` and +${coinWords(m.rare)} from the ${rareName}!` : '') + (m.lucky ? ` 🍀 Lucky: +${coinWords(m.lucky)} more!` : '') + (m.shower ? ` 🌦️ Sun shower: +${coinWords(m.shower)}!` : '') + (m.fast ? ` 👆 Fast fingers: +${coinWords(m.fast)} for ${m.fastBubbles} bubble${m.fastBubbles === 1 ? '' : 's'}!` : '');
      const reward = m.correct ? (m.quick ? 'A little too quick to count: take your time.' : `+${coinWords(burstOf(r.shop))} coins and ${magicPerRight(r.shop)} s of magic${fromWizard}`) : undefined;
      return { ...endOf(m), correct: m.correct, fact: factOr(q, m.answer, factText(q, m.answer)), boxBefore: 0, boxAfter: 0, answer: m.answer, ...(reward ? { reward } : {}) };
    });
  };
  /** Pops a bubble: the question comes up, and the server starts its clock now (with any buys waiting). */
  const popBubble = (wizard: boolean, rareAt?: number, extra?: BubblePop) => {
    playSound('blip');
    setWizardOn(wizard);
    askG.current = gnow;
    setAsking(true);
    send(undefined, rareAt ?? true, extra).then((r) => {
      if (!r.found) return;
      // A rare bubble into the Bubble Book: Bella and a fanfare for a new one, a small sparkle for a repeat.
      setFound({ ...r.found, key: Date.now() });
      if (r.twin) setToast('👯 Twin bubbles! Two of them: two finds, and two prizes for a right answer.');
      const b = ALL_BUBBLES[r.found.tier];
      if (r.found.first && b) {
        playSound('win');
        say(sayNewBubble(b.name));
      } else if (r.found.shiny) {
        playSound('win');
        say(SAY_SHINY);
      } else {
        playSound('badge');
      }
    }).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
  };
  /**
   * Pops a bubble that asks no question (James, 3-4 Dec 2026): a crazy one (every bubble twice as often for a minute, it
   * stacks), a lucky one (the next right answers pay double), a rush one (makers 3 times as fast) or the streak bubble.
   */
  const [poppedCrazy, setPoppedCrazy] = useState<string[]>([]);
  const popSpecial = (pop: BubblePop) => {
    const [kind, at] = Object.entries(pop)[0] as [string, number];
    playSound('win');
    setPoppedCrazy((p) => [...p.slice(-9), `${kind}${at}`]);
    send(undefined, false, pop).then((r) => {
      if (r.crazyPop) {
        say(SAY_CRAZY);
        setToast(`Crazy bubbles! ${r.crazyPop} times as many bubbles for ${crazySeconds(view?.shop ?? {})} seconds!`);
      } else if (r.luckyPop) {
        say(SAY_LUCKY);
        setToast(`🍀 Lucky! Your next ${r.luckyPop} right answers pay double!`);
      } else if (r.rushPop) {
        say(SAY_RUSH);
        setToast(`⚡ Rush! Every maker works ${RUSH_TIMES} times as fast for ${Math.round(r.rushPop)} seconds!`);
      } else if (r.goldenPop) {
        say(SAY_RUSH);
        setToast(`🌅 Golden hour! Everything ×${RUSH_TIMES} for ${Math.round(r.goldenPop / 60)} minutes!`);
      } else if (r.fastPop) {
        fastCount.current = 0;
        setFastShown(0);
        setToast(`👆 Fast fingers! Pop as many bubbles as you can in ${r.fastPop} seconds. Special bubbles need ${FAST_TAPS} taps!`);
      }
      if (r.found) {
        // A rare bubble caught during fast fingers: into the book now, paid by the question at the end.
        setFound({ ...r.found, key: Date.now() });
        playSound(r.found.first || r.found.shiny ? 'win' : 'badge');
      }
      if (r.burstPop) {
        playSound('win');
        const n = r.burstPop.rares.length;
        const firstNew = r.burstPop.rares.find((x) => x.first);
        if (firstNew) setFound({ ...firstNew, key: Date.now() });
        setToast(`💥 Burst! Every bubble popped${n ? `, ${n} rare one${n === 1 ? '' : 's'} caught` : ''}. Answer this question to collect ${n ? 'them all' : 'it'}!`);
        // One question collects everything the burst popped (James, 5 Dec 2026).
        if (!dayFull) popBubble(false);
      } else if (r.streakPop) {
        pendingBurst.current += r.streakPop;
        showBurst();
        setToast(`🔥 Streak bubble: +${coinWords(r.streakPop)} coins!`);
      }
    }).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
  };
  const popped = (kind: string, at: number) => poppedCrazy.includes(`${kind}${at}`);
  /** A game bubble popped: its game opens over the room (it pauses like a menu); the Dragon egg lands in the nest. */
  const popGame = (kind: GameBubble['id'], at: number) => {
    playSound('win');
    setPoppedCrazy((p) => [...p.slice(-9), `game${kind}${at}`]);
    send(undefined, false, { gameAt: { kind, at } }).then((r) => {
      if (r.gamePop !== kind) return;
      if (kind === 'egg') setToast(`🥚 A Dragon egg landed in your nest! Get ${eggWarmth(view?.shop ?? {})} answers right today to hatch it.`);
      else setGameKind(kind);
    }).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
  };
  /** A game is over: its score goes to the server, which pays the prize. */
  const endGame = (kind: GameBubble['id'], score: number) => {
    send(undefined, false, { gameEnd: { kind, score } }).then((r) => {
      if (r.gamePaid && r.gamePaid.coins > 0) {
        pendingBurst.current += r.gamePaid.coins;
        showBurst();
        playSound('win');
      }
    }).catch(() => setProblem('Your shop couldn’t be saved just now. It will try again with your next answer.'));
    setGameKind(null);
  };
  /**
   * Fast fingers (James, 6 Dec 2026 NZ): FAST_SECONDS of popping. Ordinary bubbles pop with one tap and are counted (no
   * question each); special and rare ones need FAST_TAPS taps. When time is up, one question pays for them all.
   */
  const fastCount = useRef(0);
  const [fastShown, setFastShown] = useState(0);
  const [fastRe, setFastRe] = useState<Record<string, number>>({});
  const [taps, setTaps] = useState<Record<string, number>>({});
  const fastOn = !!view?.fast && !view.fast.asked && gnow < view.fast.until && !dayFull;
  /** Lots of ordinary bubbles drawn: more with crazy spells, and at least 3 during fast fingers. */
  const lots = fastOn ? Math.max(3, Math.min(8, crazyLevel)) : Math.min(8, crazyLevel);
  const fastLeft = fastOn ? Math.ceil((view!.fast!.until - gnow) / 1000) : 0;
  /** A tap on an ordinary bubble during fast fingers: counted, and it starts rising again from the bottom. */
  const fastTap = (key: string) => {
    playSound('blip');
    fastCount.current = Math.min(FAST_MAX, fastCount.current + 1);
    setFastShown(fastCount.current);
    setFastRe((r) => ({ ...r, [key]: (r[key] ?? 0) + 1 }));
  };
  /** A special or rare bubble during fast fingers: it does its thing on the FAST_TAPS-th tap. */
  const tapOr = (key: string, pop: () => void) => () => {
    if (!fastOn) return pop();
    const n = (taps[key] ?? 0) + 1;
    if (n < FAST_TAPS) {
      playSound('blip');
      setTaps((t) => ({ ...t, [key]: n }));
    } else pop();
  };
  const tapsLeft = (key: string) => (fastOn ? FAST_TAPS - (taps[key] ?? 0) : 0);
  // Time's up: one question pays for every bubble popped (and collects the rare ones caught).
  const fastEnded = useRef(0);
  useEffect(() => {
    const f = view?.fast;
    if (!f || f.asked || asking || menuOpen || gnow < f.until || fastEnded.current === f.until || dayFull) return;
    fastEnded.current = f.until;
    const n = fastCount.current;
    setToast(`⏱️ Time! ${n} bubble${n === 1 ? '' : 's'} popped. Answer this question to collect them all!`);
    popBubble(false, undefined, { fastBubbles: n });
    setTaps({});
  });
  /** Bubbles that ask no question floating now (server time). */
  const floating = (list: readonly number[] | undefined, stay = shop ? bubbleStay(shop) : RARE_STAY) => (list ?? []).filter((at) => gnow >= at && gnow < at + stay * 1000);
  /** Seconds a rare bubble shows: its stay (slow-mo, frost), and the net's 30 s more when the net is ready. */
  const rareShown = (tier: number) => (shop ? rareStay(shop, tier) + (netReady(shop, gnow) ? NET_SECONDS : 0) : RARE_STAY);
  const burstOwned = !!shop && spellLevel(shop, 'burst') > 0;
  const burstLeft = shop && burstOwned ? burstWait(shop, gnow) : Infinity;
  const callOwned = !!shop && spellLevel(shop, 'call') > 0;
  const nzToday = nzDate(new Date(now));
  /** Golden hour (sunstone spell): its button shows once a NZ day until used. */
  const goldenReady = !!shop && sunHas(shop, 'golden') && shop.goldenDay !== nzToday;
  // A game left open (the page was reloaded): open it again, once.
  const gameResumed = useRef(false);
  useEffect(() => {
    if (!view || gameResumed.current) return;
    gameResumed.current = true;
    if (view.game && view.game !== 'egg') setGameKind(view.game);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the first view
  }, [!!view]);
  const eggToday = !!view?.shop.egg && view.shop.egg.day === nzToday;
  const petsOwned = PETS.filter((_, i) => (view?.shop.pets?.[i] ?? 0) > 0);
  /**
   * Bubble sense: the big cauldron shimmers in the last SENSE_SECONDS before a rare bubble floats up, without saying which
   * one or when (James, 5 Dec 2026). Level 2: the colour hints how rare it is.
   */
  const sense = (() => {
    if (!shop || !view || dayFull) return undefined;
    const l = spellLevel(shop, 'farsight');
    if (!l) return undefined;
    const next = (view.rares ?? []).find((r) => r.at > gnow && r.at - gnow <= senseSeconds(shop) * 1000 && ALL_BUBBLES[r.tier]);
    if (!next) return undefined;
    if (l < 2) return 'on';
    const odds = ALL_BUBBLES[next.tier].odds;
    return odds >= 5000 ? 'gold' : odds >= 250 ? 'purple' : 'blue';
  })();
  const streakUp = view?.streakBubble && gnow >= view.streakBubble.at && gnow < view.streakBubble.at + STREAK_STAY * 1000 && !popped('streakAt', view.streakBubble.at) ? view.streakBubble : null;
  const saidStreak = useRef(0);
  useEffect(() => {
    if (!streakUp || saidStreak.current === streakUp.at) return;
    saidStreak.current = streakUp.at;
    say(SAY_STREAK);
  });
  const rushNow = shop ? Math.ceil(rushLeft(shop, now)) : 0;
  const hasBadges = !!view && (eggToday || petsOwned.length > 0 || crazyLevel > 1 || rushNow > 0 || (view.lucky ?? 0) > 0 || (view.streak ?? 0) >= 2);
  const showBurst = () => {
    if (pendingBurst.current <= 0) return;
    burst(pendingBurst.current);
    setBump((n) => n + 1);
    pendingBurst.current = 0;
  };
  const closeQuestion = () => {
    showBurst();
    setAsking(false);
    setWizardOn(false);
    askG.current = null;
    // Closed without an answer: tell the server, so the pause ends now (an answer ends it by itself).
    if (!nextQuestion.current) send(undefined, false, { close: true }).catch(() => undefined);
  };
  /** A ladder question answered inside a game bubble's game: the coins burst out and the next question comes. */
  const gameQuestionDone = () => {
    showBurst();
    const q = nextQuestion.current;
    nextQuestion.current = null;
    if (q) setView((v) => (v ? { ...v, question: q } : v));
  };
  const onDone = () => {
    showBurst();
    setAsking(false);
    setWizardOn(false);
    askG.current = null;
    const q = nextQuestion.current;
    nextQuestion.current = null;
    if (q) setView((v) => (v ? { ...v, question: q } : v));
    setQuestionKey((k) => k + 1);
  };

  if (howTo) {
    return (
      <div className="ps-window">
        <HowToPlay onBack={() => setHowTo(false)} onReplayGuide={() => { setHowTo(false); setReplayGuide(0); }} />
      </div>
    );
  }

  if (!view || !shop) {
    return (
      <div className="ps-window">
        <div className="ps-top"><HubButtons /></div>
        <div className="ps-loading" role="status">
          {problem ? (
            <>
              <p>{problem}</p>
              <button type="button" className="ps-btn" onClick={() => void load()}>Try again</button>
            </>
          ) : (
            <p>Opening the potion shop…</p>
          )}
        </div>
      </div>
    );
  }

  const perSecond = speed(shop);
  const shown = perSecond * (shop.magic > 0 ? 1 : stopped ? 0 : slowSpeed(shop));
  const stonesNext = coinsForNewShop(shop);
  const lit = (spot: string) => (guideStep && GUIDE.find((g) => g.id === guideStep)?.spot === spot ? ' ps-lit' : '');

  const nextKind = shop.kinds < MAKERS.length && kindOpen(shop, shop.kinds) ? shop.kinds : -1;
  /** The golden cauldron decoration turns the big cauldron gold. */
  const goldPot = !!GOLD_CAULDRON && shop.decor.includes('goldcauldron') && !shop.hidden.includes('goldcauldron');
  /** The shop front showing (docs/POTION-DECOR-PLAN.md section 3): every one keeps the workshop's layout. */
  const tower = looks.worn(TOWER);
  const back = tower && TOWER_BACK ? { big: TOWER_BACK, small: TOWER_BACK_SMALL } : frontBack(shop.front);
  const backs = back.big ? { ['--back' as string]: `url(${back.big})`, ['--back-small' as string]: `url(${back.small ?? back.big})` } : undefined;

  return (
    <div className="ps-window ps-window--workshop" style={backs}>
      {/* The cauldron is tall and the bubbles rise: on a phone it plays best upright (James, 30 Nov 2026). */}
      <TurnPhoneCard want="portrait" game="potion" />
      {/* One big picture of the wizard's workshop (James, 29 Nov 2026): what the pupil builds stands in the room, and each
          maker sends up its own "+coins". The cauldron in the middle bubbles with questions. */}
      <div className="ps-workshop" data-painted={back.big ? true : undefined} data-front={tower ? 'century-tower' : shop.front} data-tower={tower && !TOWER_BACK ? true : undefined}>
        {movingIn > 0 && <span key={movingIn} className="ps-movein" aria-hidden="true" />}
        <section key={`room-${movingIn}`} className="ps-room" data-moving={movingIn > 0 || undefined} aria-label="Your workshop">
          <FloaterLayer floaters={floaters} />
          <RoomDecor shop={shop} fresh={freshDecor} lantern={looks.worn(LANTERN)} />
          {MAKERS.map((m, i) => {
            const s = SPOTS[i];
            // On a phone each maker is a small button (tiny picture, count, price): up the left side, then down the right (James, 5 Dec 2026).
            const spot = { ['--x' as string]: s.x, ['--y' as string]: s.y, ['--h' as string]: s.h, ['--px' as string]: s.px, ['--py' as string]: s.py, ['--ph' as string]: s.ph, ['--row' as string]: i < 5 ? i : 9 - i };
            const owned = shop.owned[i];
            if (owned === 0 && i !== nextKind) return null;
            // The room only shows what the pupil has built and how many; buying is on the shelf below (James, 21 Dec 2026:
            // the Buy buttons, badges and floating "+coins" round each maker looked messy late in the game).
            const rec = nextRecipe(shop, i);
            const cry = nextCrystal(shop, i);
            const upReady = (!!rec && rec.open && rec.cost <= shop.coins) || (!!cry && cry.open && cry.cost <= shop.coins);
            return (
              <span key={m.id} className={owned > 0 ? 'ps-spot' : 'ps-spot ps-spot--ghost'} style={spot} data-side={i < 5 ? 'l' : 'r'} data-busy={(owned > 0 && shop.magic > 0) || undefined} data-recipe={upReady || undefined}>
                <span className="ps-spot__art" role="img" aria-label={owned > 0 ? `${m.name}: ${owned}` : `${m.name}, not bought yet`}><MakerArt kind={i} size={96} /></span>
                {owned > 0 && <span className="ps-spot__count" aria-hidden="true">{owned}</span>}
              </span>
            );
          })}

          <div className={`ps-brewzone${lit('question')}`} data-crazy={crazyLevel > 1 ? crazyLevel : undefined} data-paused={asking || menuOpen || undefined}>
            {/* Crazy spells (James, 3 Dec 2026): CRAZY_TIMES as many bubbles for each crazy bubble popped (drawn up to 8 lots). */}
            {!dayFull && Array.from({ length: lots }, (_, c) => BUBBLES.map((b, i) => {
              const key = `${c}-${i}`;
              const again = fastRe[key] ?? 0;
              return (
                <button
                  key={`${key}-${again}`} type="button" className="ps-bubble"
                  style={{ left: `${c === 0 ? b.x : (b.x + c * 23) % 82 + 4}%`, animationDelay: `${again ? 0 : b.delay - (c * b.secs) / lots}s`, animationDuration: `${b.secs}s`, ['--s' as string]: b.size, filter: `hue-rotate(${b.hue + c * 47}deg) saturate(1.6)` }}
                  aria-label={fastOn ? 'Pop this bubble' : 'Pop a bubble for a maths question'} onClick={() => (fastOn ? fastTap(key) : popBubble(false))} disabled={asking}
                />
              );
            }))}
            {fastOn && <p className="ps-fastbar" aria-live="polite">👆 Fast fingers! {fastLeft} s · {fastShown} popped</p>}
            {!dayFull && !view.fast && floating(view.fasts).filter((at) => !popped('fastAt', at)).map((at) => (
              <button
                key={`fast-${at}`} type="button" className="ps-bubble ps-bubble--special ps-bubble--fast" style={{ animationDuration: `${bubbleStay(view.shop)}s`, animationDelay: `${-(gnow - at) / 1000}s` }}
                onClick={() => popSpecial({ fastAt: at })} disabled={asking} aria-label={`A fast fingers bubble! Pop it, then pop as many bubbles as you can in ${fastSeconds(view.shop)} seconds`}
              >
                <span aria-hidden="true">👆</span>
              </button>
            ))}
            {/* Game bubbles (James's Yes votes, 6 Dec 2026 NZ): one game at a time, never during fast fingers. */}
            {!dayFull && !fastOn && !view.game && GAME_BUBBLES.flatMap((g) => (g.id === 'egg' && eggToday ? [] : floating(view.games?.[g.id]).filter((at) => !popped(`game${g.id}`, at)).map((at) => (
              <button
                key={`game-${g.id}-${at}`} type="button" className={`ps-bubble ps-bubble--special ps-bubble--game ps-bubble--game-${g.id}${gameArt(g.id) ? ' ps-bubble--painted' : ''}`} style={{ animationDuration: `${bubbleStay(view.shop)}s`, animationDelay: `${-(gnow - at) / 1000}s` }}
                onClick={tapOr(`game${g.id}${at}`, () => popGame(g.id, at))} data-taps={tapsLeft(`game${g.id}${at}`) || undefined} disabled={asking} aria-label={g.id === 'egg' ? 'A Dragon egg bubble! Pop it and the egg lands in your nest' : `A ${g.name} bubble! Pop it to play`}
              >
                {gameArt(g.id) ? <img className="ps-bubble__art" src={gameArt(g.id)} alt="" draggable={false} /> : <span aria-hidden="true">{g.emoji}</span>}
              </button>
            ))))}
            {!dayFull && floating(view.crazies).filter((at) => !popped('crazyAt', at)).map((at) => (
              <button
                key={`crazy-${at}`} type="button" className="ps-bubble ps-bubble--crazy" style={{ animationDuration: `${bubbleStay(view.shop)}s`, animationDelay: `${-(gnow - at) / 1000}s` }}
                onClick={tapOr(`crazy${at}`, () => popSpecial({ crazyAt: at }))} data-taps={tapsLeft(`crazy${at}`) || undefined} disabled={asking} aria-label={`A crazy bubble! Pop it for ${Math.min(CRAZY_MAX, Math.max(crazyStart(shop), crazyLevel * CRAZY_TIMES))} times as many bubbles`}
              >
                <span aria-hidden="true">×{Math.min(CRAZY_MAX, Math.max(crazyStart(shop), crazyLevel * CRAZY_TIMES))}</span>
              </button>
            ))}
            {/* Lucky, rush and streak bubbles (James, 4 Dec 2026 NZ): popped with no question. */}
            {!dayFull && floating(view.luckies).filter((at) => !popped('luckyAt', at)).map((at) => (
              <button
                key={`lucky-${at}`} type="button" className="ps-bubble ps-bubble--special ps-bubble--lucky" style={{ animationDuration: `${bubbleStay(view.shop)}s`, animationDelay: `${-(gnow - at) / 1000}s` }}
                onClick={tapOr(`lucky${at}`, () => popSpecial({ luckyAt: at }))} data-taps={tapsLeft(`lucky${at}`) || undefined} disabled={asking} aria-label={`A lucky bubble! Pop it and your next ${luckyAnswers(view.shop)} right answers pay double`}
              >
                <span aria-hidden="true">🍀</span>
              </button>
            ))}
            {!dayFull && floating(view.rushes).filter((at) => !popped('rushAt', at)).map((at) => (
              <button
                key={`rush-${at}`} type="button" className="ps-bubble ps-bubble--special ps-bubble--rush" style={{ animationDuration: `${bubbleStay(view.shop)}s`, animationDelay: `${-(gnow - at) / 1000}s` }}
                onClick={tapOr(`rush${at}`, () => popSpecial({ rushAt: at }))} data-taps={tapsLeft(`rush${at}`) || undefined} disabled={asking} aria-label={`A rush bubble! Pop it and every maker works ${RUSH_TIMES} times as fast for ${rushSeconds(view.shop)} seconds`}
              >
                <span aria-hidden="true">⚡×{RUSH_TIMES}</span>
              </button>
            ))}
            {streakUp && (
              <button
                key={`streak-${streakUp.at}`} type="button" className="ps-bubble ps-bubble--special ps-bubble--streak" style={{ animationDuration: `${STREAK_STAY}s`, animationDelay: `${-(gnow - streakUp.at) / 1000}s` }}
                onClick={tapOr(`streak${streakUp.at}`, () => popSpecial({ streakAt: streakUp.at }))} data-taps={tapsLeft(`streak${streakUp.at}`) || undefined} disabled={asking} aria-label={`A streak bubble for ${streakUp.size} right in a row! Pop it for ${coinWords(streakPrize(shop, streakUp.size))} coins`}
              >
                <span aria-hidden="true">🔥{streakUp.size}</span>
              </button>
            )}
            {/* Rare bubbles float up by chance on the server's clock and drift off if nobody pops them (James, 3 Dec 2026). */}
            {!dayFull && (view.rares ?? []).filter((r) => ALL_BUBBLES[r.tier] && gnow >= r.at && gnow < r.at + rareShown(r.tier) * 1000 && !popped('catchAt', r.at)).map((r) => {
              const stay = rareStay(view.shop, r.tier);
              const since = (gnow - r.at) / 1000;
              return (
                <RareBubbleButton key={r.at} tier={r.tier} shiny={!!r.shiny} since={since} stay={stay} frozen={stay > bubbleStay(view.shop)} netted={since >= stay} hold={netReady(view.shop, gnow)} onPop={tapOr(`rare${r.at}`, () => (fastOn ? popSpecial({ catchAt: r.at }) : popBubble(false, r.at)))} tapsLeft={tapsLeft(`rare${r.at}`)} disabled={asking} />
              );
            })}
            {wizardIn && !fastOn && (
              <button type="button" className="ps-bubble ps-bubble--wizard" aria-label="The wizard's bubble: take his challenge" onClick={() => popBubble(true)} disabled={asking}>
                <span aria-hidden="true">🧙</span>
              </button>
            )}
          </div>
          {/* Spells the pupil owns that have a button or a line (docs/plans/potion-spells/PLAN.md). */}
          {/* The effects running now share the strip with the spells, on their own row above them, so neither covers the
              other or the bubbles (James, 4-5 Dec 2026). */}
          {!guideOn && (hasBadges || goldenReady || (!dayFull && (burstOwned || callOwned))) && (
            <div className={wide ? 'ps-spellbar' : 'ps-spellbar ps-spellbar--side'}>
              {hasBadges && (
                <div className="ps-badges" role="status">
                  {crazyLevel > 1 && <p className="ps-crazybadge">Crazy bubbles ×{crazyLevel} · {crazyLeft} s</p>}
                  {rushNow > 0 && <p className="ps-crazybadge ps-crazybadge--rush">⚡ Rush ×{RUSH_TIMES} · {rushNow} s</p>}
                  {(view.lucky ?? 0) > 0 && <p className="ps-crazybadge ps-crazybadge--lucky">🍀 Lucky ×2 · {view.lucky} left</p>}
                  {(view.streak ?? 0) >= 2 && <p className="ps-crazybadge ps-crazybadge--streak">🔥 {view.streak} in a row</p>}
                  {eggToday && <p className="ps-crazybadge ps-crazybadge--egg">🥚 Egg {view.shop.egg!.warm}/{eggWarmth(view.shop)} warm</p>}
                  {petsOwned.length > 0 && <p className="ps-crazybadge ps-crazybadge--pets" title={petsOwned.map((p) => p.name).join(', ')}>{petsOwned.map((p) => (petArt(p.id) ? <img key={p.id} className="ps-pet" src={petArt(p.id)} alt={p.name} /> : p.emoji))} +{Math.round(petsOwned.length * PET_BONUS * 100)}%</p>}
                </div>
              )}
              {!dayFull && burstOwned && (
                <button type="button" className="ps-btn ps-btn--small ps-btn--buy" disabled={asking || fastOn || burstLeft > 0} onClick={() => popSpecial({ burst: true })}
                  aria-label={burstLeft > 0 ? `Bubble burst ready in ${timeWords(burstLeft)}` : 'Bubble burst: pop every bubble now'}>
                  💥 {burstLeft > 0 ? `Burst in ${Math.floor(burstLeft / 60)}:${String(Math.ceil(burstLeft % 60) % 60).padStart(2, '0')}` : 'Bubble burst!'}
                </button>
              )}
              {!dayFull && callOwned && shop && callReady(shop, nzToday) && !wizardIn && (
                <button type="button" className="ps-btn ps-btn--small" disabled={asking || fastOn} onClick={() => popSpecial({ call: true })}>🔔 Call the wizard</button>
              )}
              {goldenReady && (
                <button type="button" className="ps-btn ps-btn--small ps-btn--buy" disabled={asking || fastOn} onClick={() => popSpecial({ golden: true })}>🌅 Golden hour</button>
              )}
            </div>
          )}
          <span className="ps-bigpot" data-gold={goldPot || undefined} data-sense={sense} aria-hidden="true">
            {goldPot ? <img src={GOLD_CAULDRON} height={260} alt="" draggable={false} /> : <MakerArt kind={0} size={260} />}
          </span>

      <header className="ps-top">
        <HubButtons />
        <h1 className="ps-title">Potion Shop <span className="ps-level" title="Your shop level: it goes up each time you open a new shop">Shop {shop.shops + 1}</span></h1>
        <button type="button" className="ps-btn ps-btn--glass ps-btn--book" onClick={() => setBookOpen(true)} aria-label={`Bubble Book: ${bookCount(shop)} of ${RARE_BUBBLES.length} rare bubbles found`}>
          <span aria-hidden="true">📖</span> <span className="ps-btn__word">Bubble Book</span> <small>{bookCount(shop)}/{RARE_BUBBLES.length}</small>
        </button>
        <button type="button" className="ps-btn ps-btn--glass ps-btn--extras" data-ready={ordersReady(shop) > 0 || undefined} onClick={() => openWorkshop(ordersReady(shop) > 0 ? 'orders' : extrasTab)} aria-label={ordersReady(shop) > 0 ? `Workshop: ${ordersReady(shop)} order${ordersReady(shop) === 1 ? '' : 's'} ready to collect` : 'Workshop'}>
          <span aria-hidden="true">🧾</span> <span className="ps-btn__word">Workshop</span>{(ordersReady(shop) > 0 || newToBuy(shop, decorSeen).length > 0 || (cauldron && !cauldron.claimed && cauldron.filled >= cauldron.goal)) && <span className="ps-dot" aria-hidden="true" />}
          {ordersReady(shop) > 0 && <span className="ps-btn__ready">Order ready!</span>}
        </button>
        <button type="button" className="ps-btn ps-btn--glass" onClick={() => setHowTo(true)} aria-label="How to play"><span className="ps-btn__word ps-btn__word--howto">How to play</span><span className="ps-btn__q" aria-hidden="true">?</span></button>
      </header>


      {/* The shop's numbers, painted onto the big cauldron (James, 3 Dec 2026: "get rid of the box"). */}
      <div className="ps-hud">
        <div className="ps-coins">
          <span key={bump} className={`ps-coins__n${bump ? ' ps-coins__n--bump' : ''}`} aria-live="off">{coinWords(shop.coins)}</span>
          <span className="ps-coins__w">coins</span>
        </div>
        <p className="ps-rate">{rateWords(shown)} a second{shop.magic > 0 || perSecond === 0 ? '' : stopped ? ' (stopped)' : ' (slow)'}{shop.stones > 0 && <span className="ps-rate__stones"> · {shop.stones} moonstones</span>}</p>
        <div className={`ps-magic${lit('magic')}`} data-slow={(shop.magic <= 0 && perSecond > 0) || undefined}>
          <div className="ps-magic__bottle" aria-hidden="true"><span style={{ width: `${(shop.magic / magicCap(shop)) * 100}%` }} /></div>
          <p className="ps-magic__line">{perSecond === 0 ? 'Right answers fill this with magic.' : magicLine(shop.magic, stopped, dayFull)}</p>
        </div>
        {!dayFull && <p className="ps-hudhint">Each bubble +{coinWords(burstOf(shop))} · <span className="ps-today">{view.rightToday}/{RIGHT_PER_DAY} today</span></p>}
      </div>
      {shop.stones > 0 && !wide && (
        <p className="ps-stonebadge" data-stones={shop.stones}><MoonstoneArt size={30} /> {shop.stones} moonstones</p>
      )}

      <div className="ps-notes">
        {dayFull ? (
          <p className="ps-hint ps-dayfull">That’s {RIGHT_PER_DAY} right answers today, the most for one day! Your shop keeps selling. New bubbles come tomorrow.</p>
        ) : wizardIn && !asking ? (
          <p className="ps-hint ps-hint--wizard"><b>The wizard is here!</b> Pop his gold bubble: +{coinWords(wizardPrize(shop))} coins. He leaves in {Math.ceil(wizardLeft(shop, now))} s.</p>
        ) : null}
        {problem && <p className="ps-problem" role="alert">{problem} <button type="button" className="ps-link" onClick={() => setProblem('')}>OK</button></p>}
        {toast && <p className="ps-toast" role="status">{toast}</p>}
        {/* Achievements and the trophy come from what the server saved: ask only when a count they use moves. */}
        <AchievementPop games={['potion']} watch={earnKey} off={trial} />
        <TrophyWonLine games={['potion']} watch={earnKey} off={trial} />
      </div>


      {awayCoins >= 1 && (
        <div className="ps-awaybox" role="dialog" aria-modal="true" aria-label="While you were away" onClick={(e) => { if (e.target === e.currentTarget) setAwayCoins(0); }}>
          <div className="ps-away">
            <p className="ps-away__title">While you were away</p>
            <p>your shop made</p>
            <p className="ps-away__coins">{coinWords(awayCoins)} coins</p>
            <button type="button" className="ps-btn ps-away__ok" autoFocus onClick={() => setAwayCoins(0)}>Nice!</button>
          </div>
        </div>
      )}

      {drawer && (
        <section className="ps-drawer" aria-label="Potion-makers">
          <div className="ps-drawer__top">
            <h2 className="ps-h2">Potion-makers</h2>
            <span className="ps-drawer__coins"><b>{coinWords(shop.coins)}</b> coins</span>
            {shop.stones > 0 && <span className="ps-drawer__stones"><MoonstoneArt size={22} /> {shop.stones}</span>}
            <button type="button" className="ps-btn ps-btn--small" onClick={() => setDrawer(false)}>Close</button>
          </div>
          <ul className="ps-makers">
            {MAKERS.map((m, i) => {
              const open = kindOpen(shop, i);
              if (!open && !(i > 0 && kindOpen(shop, i - 1))) return null;
              const owned = shop.owned[i];
              const price = costOf(i, owned);
              const ten = bulkCost(i, owned, 10);
              const most = maxAfford(i, owned, shop.coins);
              return (
                <li key={m.id} className="ps-maker" data-locked={!open || undefined}>
                  <span className="ps-maker__art"><MakerArt kind={i} size={40} /></span>
                  <span className="ps-maker__text">
                    <b>{open ? m.name : 'A new kind'}</b> {open && <span className="ps-maker__owned">× {owned}</span>}
                    <small>{open ? `${m.blurb} Each makes ${rateWords(owned > 0 ? kindSpeed(shop, i) / owned : m.rate * (1 + shop.stones * STONE_BONUS))} a second.` : `Own a ${MAKERS[i - 1].name.toLowerCase()} first.`}</small>
                    {open && owned > 0 && <RecipeRow shop={shop} kind={i} onBuy={() => buy({ recipe: i })} />}
                    {open && owned > 0 && <CrystalRow shop={shop} kind={i} onBuy={() => buy({ crystal: i })} />}
                  </span>
                  {open && (
                    <span className="ps-maker__buy">
                      <button type="button" className="ps-btn ps-btn--buy" disabled={price > shop.coins || owned >= MAX_OWNED} onClick={() => buy({ buy: i, n: 1 })}>
                        Buy · {coinWords(Math.ceil(price))}
                      </button>
                      {owned >= 1 && <button type="button" className="ps-btn ps-btn--small" disabled={ten > shop.coins || owned + 10 > MAX_OWNED} onClick={() => buy({ buy: i, n: 10 })}>×10 · {coinWords(Math.ceil(ten))}</button>}
                      {most > 1 && <button type="button" className="ps-btn ps-btn--small" onClick={() => buy({ buy: i, n: most })}>Max ({most})</button>}
                      {price > shop.coins && <small className="ps-need">Need {coinWords(Math.ceil(price - shop.coins))} more</small>}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {nextBrew(shop) && shop.kinds > 0 && (
            <div className="ps-brew">
              <b>Quick brew {shop.brew + 1}</b>
              <small>Every right answer brings more coins.</small>
              <button type="button" className="ps-btn ps-btn--buy ps-btn--fill ps-btn--fillgreen" disabled={nextBrew(shop)!.cost > shop.coins} onClick={() => buy({ brew: true })} style={fillStyle(shop.coins, nextBrew(shop)!.cost)}>
                Buy · {coinWords(nextBrew(shop)!.cost)}
              </button>
            </div>
          )}

          <div className="ps-stones">
            <p><MoonstoneArt /> <b>{shop.stones}</b> moonstones{shop.stones > 0 ? ` earned: everything ${Math.round(shop.stones * STONE_BONUS * 100)}% faster` : ''}</p>
            {shop.stones > 0 && (
              <p className="ps-stones__spend">
                <span><b>{stonesToSpend(shop)}</b> to spend on decorations</span>
                <button type="button" className="ps-btn ps-btn--small" onClick={() => openWorkshop('decorate')}>Decorate</button>
              </p>
            )}
            {canOpenNewShop(shop) ? (
              <button type="button" className="ps-btn ps-btn--buy" onClick={() => setConfirmShop(true)}>Open a new shop (+{coinWords(newShopGain(shop))} moonstones)</button>
            ) : (
              <>
                <div className="ps-bar" role="progressbar" aria-label="Towards a new shop" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(Math.min(100, (shop.allTime / stonesNext) * 100))}>
                  <span style={{ width: `${Math.min(100, (shop.allTime / stonesNext) * 100)}%` }} />
                </div>
                <small>A new shop opens at {coinWords(stonesNext)} coins made in all ({coinWords(shop.allTime)} so far).</small>
              </>
            )}
          </div>
          {extra?.({ reload: () => void load() })}
        </section>
      )}
        </section>
      </div>

      {/* The shop shelf (James, 21 Dec 2026): one card per maker along the bottom. Tap a card to buy one; the gold arrow
          buys its next Recipe or crystal; "More" opens the full makers list (×10, Max, quick brews). When a new shop can be
          opened, its card comes first and stays in view as the shelf scrolls (James, 23 Dec 2026). */}
      {!drawer && <nav className={`ps-shelf${lit('shop')}`} aria-label="Buy potion-makers">
        {canOpenNewShop(shop) && (
          <button type="button" className="ps-shelf__card ps-shelf__newshop" onClick={() => setConfirmShop(true)} aria-label={`Open a new shop for ${coinWords(newShopGain(shop))} more moonstones`}>
            <span className="ps-shelf__art"><MoonstoneArt size={34} /></span>
            <span className="ps-shelf__price">New shop</span>
          </button>
        )}
        {MAKERS.map((m, i) => {
          const owned = shop.owned[i];
          if (owned === 0 && i !== nextKind) return null;
          const price = costOf(i, owned);
          const rec = nextRecipe(shop, i);
          const cry = nextCrystal(shop, i);
          const crystalReady = !!cry && cry.open && cry.cost <= shop.coins;
          const recipeReady = !!rec && rec.open && rec.cost <= shop.coins;
          return (
            <span key={m.id} className="ps-shelf__item">
              <button
                type="button" className="ps-shelf__card" data-ghost={owned === 0 || undefined} disabled={price > shop.coins || owned >= MAX_OWNED}
                onClick={() => buy({ buy: i, n: 1 })} aria-label={`Buy a ${m.name.toLowerCase()} for ${coinWords(Math.ceil(price))} coins${owned > 0 ? ` (you have ${owned})` : ''}`}
              >
                <span className="ps-shelf__art"><MakerArt kind={i} size={44} /></span>
                {owned > 0 && <span className="ps-shelf__n" aria-hidden="true">{owned}</span>}
                <span className="ps-shelf__price">🪙 {coinWords(Math.ceil(price))}</span>
              </button>
              {crystalReady ? (
                <button type="button" className="ps-shelf__up ps-shelf__up--crystal" onClick={() => buy({ crystal: i })} aria-label={`Buy the ${cry!.name} for ${makersWord(i)}: ${cry!.times} times as much for good, ${coinWords(cry!.cost)} coins`} title={`${cry!.name} · ${cry!.times}×`}>💎</button>
              ) : recipeReady && (
                <button type="button" className="ps-shelf__up" onClick={() => buy({ recipe: i })} aria-label={`Buy Recipe ${rec!.j + 1} for ${makersWord(i)}: ${rec!.times} times as much, ${coinWords(rec!.cost)} coins`} title={`Recipe · ${rec!.times}×`}>📜</button>
              )}
            </span>
          );
        })}
        <button type="button" className="ps-shelf__card ps-shelf__more" onClick={() => setDrawer(true)}>
          <span className="ps-shelf__art" aria-hidden="true">🧪</span>
          <span className="ps-shelf__price">More</span>
        </button>
      </nav>}

      {/* The new-shop question pops up in the middle, wherever "Open it" was tapped (James, 30 Nov 2026: on a phone it was
          at the bottom of the list, out of sight, so the button seemed to do nothing). */}
      {confirmShop && canOpenNewShop(shop) && (
        <div className="ps-confirmbox" role="dialog" aria-modal="true" aria-label="Open a new shop">
          <div className="ps-confirm">
            <MoonstoneArt size={48} />
            <p>Open a new shop with <b>{coinWords(newShopGain(shop))} more moonstones</b>? Your coins, makers, quick brews and recipes go. Your moonstones{shop.crystals.some((n) => n > 0) ? ' and Crystals' : ''} stay, and the new shop grows faster.</p>
            <button type="button" className="ps-btn ps-btn--buy" onClick={() => { setConfirmShop(false); setDrawer(false); buy({ newShop: true }); }}>Yes, open it</button>
            <button type="button" className="ps-btn" onClick={() => setConfirmShop(false)}>Not yet</button>
          </div>
        </div>
      )}

      {bookOpen && <BubbleBook shop={shop} onClose={() => setBookOpen(false)} />}
      {extrasOpen && <ExtrasPanel shop={shop} cauldron={cauldron} onMix={mixLab} onSun={buySunUp} onClaim={claimCauldron} onCollect={collectTip} onClose={closeWorkshop} initialTab={extrasTab} decorateDot={newToBuy(shop, decorSeen).some((id) => !id.startsWith('front:'))} frontsDot={newToBuy(shop, decorSeen).some((id) => id.startsWith('front:'))} onTab={(t) => { setExtrasTab(t); if (t === 'decorate' || t === 'fronts') setDecorLooked((was) => [...new Set([...was, t])]); }}
        decorate={(only) => <DecoratePanel embedded only={only} shop={shop} onBuy={buyDecor} onHide={(id, on) => buy({ hide: id, on })} onBuyFront={(id) => moveIn({ front: id }, id)} onShowFront={(id) => moveIn({ show: id }, id)} onSpell={buySpell} onClose={closeWorkshop} days={days} worn={looks.worn} onLook={looks.toggle} seen={decorSeen} />} />}
      {gameKind && <GameBox kind={gameKind} shop={shop} onDone={(score) => endGame(gameKind, score)} ladder={{ question: shownQuestion(view.question), open: () => void send(undefined, true).catch(() => undefined), submit: onSubmit, done: gameQuestionDone }} />}


      {decorTip && !guideStep && (
        <aside className="ps-guide ps-guide--decor" aria-live="polite">
          <PipArt size={56} />
          <p>{SAY_DECORATE}</p>
          <span className="ps-guide__buttons">
            <button type="button" className="ps-btn ps-btn--buy" onClick={() => { setDecorTipOff(true); openWorkshop('decorate'); }}>Decorate</button>
            <button type="button" className="ps-link" onClick={() => setDecorTipOff(true)}>Not now</button>
          </span>
        </aside>
      )}

      {guideStep && (
        <aside className="ps-guide" aria-live="polite">
          <PipArt size={56} />
          <p>{guideLine}</p>
          <span className="ps-guide__buttons">
            {replayGuide !== null ? (
              replayGuide < GUIDE.length - 1
                ? <button type="button" className="ps-btn" onClick={() => setReplayGuide(replayGuide + 1)}>Next</button>
                : <button type="button" className="ps-btn ps-btn--buy" onClick={finishGuide}>Got it</button>
            ) : guideStep === 'magic' ? (
              <button type="button" className="ps-btn ps-btn--buy" onClick={finishGuide}>Got it</button>
            ) : (
              <button type="button" className="ps-link" onClick={finishGuide}>Skip the guide</button>
            )}
          </span>
        </aside>
      )}

      {asking && (
        <QuestionModal
          key={questionKey}
          question={shownQuestion(view.question)}
          title={wizardOn ? 'Wizard’s challenge' : view.fast?.asked ? 'Fast fingers!' : view.rare != null && ALL_BUBBLES[view.rare] ? `${view.rareShiny ? '✨ Shiny ' : ''}${ALL_BUBBLES[view.rare].name}!` : view.question.literacy ? 'Brew with words' : 'Brew with maths'}
          note={wizardOn
            ? `Get it right for +${coinWords(burstOf(shop) + wizardPrize(shop))} coins. A miss costs nothing.`
            : view.fast?.asked
              ? `👆 Get it right to collect all ${fastShown} bubble${fastShown === 1 ? '' : 's'} you popped: +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1) + fastPrize(shop, fastShown) + (view.rare != null ? rarePrize(shop, view.rare, view.rareShiny) : 0))} coins${view.queued ? ` and ${view.queued} more rare bubble${view.queued === 1 ? '' : 's'}` : ''}.`
              : view.rare != null && ALL_BUBBLES[view.rare]
              ? `Get it right for +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1) + rarePrize(shop, view.rare, view.rareShiny))} coins and ${magicPerRight(shop)} seconds of full speed.`
              : `A right answer: +${coinWords(burstOf(shop) * ((view.lucky ?? 0) > 0 ? 2 : 1))} coins and ${magicPerRight(shop)} seconds of full speed.`}
          onSubmit={onSubmit}
          onDone={onDone}
          onClose={closeQuestion}
          closeLabel="Back to the shop"
          spot="Potion Shop"
        />
      )}
      {found && <BubbleFound key={found.key} tier={found.tier} first={found.first} shiny={!!found.shiny} onClose={closeFound} />}

    </div>
  );
}

/** How far the coins are towards a price, as the `--fill` a greyed-out Recipe/Crystal/Quick brew button fills to from the left (James 30 Dec 2026 NZ). */
function fillStyle(coins: number, cost: number): CSSProperties {
  const share = cost > 0 ? Math.max(0, Math.min(1, coins / cost)) : 1;
  return { '--fill': `${(share * 100).toFixed(1)}%` } as CSSProperties;
}

/**
 * A maker row's Crystal part (from shop CRYSTAL_SHOPS, James 6 Dec 2026 NZ): a bar to the next Crystal's count, then its
 * Buy button. Crystals stay through new shops.
 */
function CrystalRow({ shop, kind, onBuy }: { shop: Shop; kind: number; onBuy: () => void }) {
  const have = shop.crystals[kind] ?? 0;
  const cry = nextCrystal(shop, kind);
  if (!cry) return have > 0 ? <span className="ps-recipe ps-crystal"><small>💎 Diamond ✓ ({2 ** have}× for good)</small></span> : null;
  const owned = shop.owned[kind];
  const from = cry.j > 0 ? CRYSTAL_AT[cry.j - 1] * (cry.at / CRYSTAL_AT[cry.j]) : 0; // Crystal glow halves both
  const share = Math.max(0, Math.min(1, (owned - from) / (cry.at - from)));
  const ready = cry.open && cry.cost <= shop.coins;
  return (
    <span className="ps-recipe ps-crystal" data-ready={ready || undefined}>
      {!cry.open ? (
        <>
          <small>💎 {owned} / {cry.at} to {cry.name} ({cry.times}× as much, kept for good)</small>
          <span className="ps-bar ps-bar--recipe ps-bar--crystal" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
        </>
      ) : (
        <>
          <button type="button" className="ps-btn ps-btn--buy ps-btn--recipe ps-btn--crystal ps-btn--fill" disabled={!ready} onClick={onBuy} style={fillStyle(shop.coins, cry.cost)}>
            💎 {cry.name} · {cry.times}× · {coinWords(cry.cost)}
          </button>
          {!ready && <small className="ps-need">Need {coinWords(Math.ceil(cry.cost - shop.coins))} more</small>}
        </>
      )}
    </span>
  );
}

/** A maker row's Recipe part: a bar to the next Recipe's count, then its Buy button (sparkles when it can be bought). */
function RecipeRow({ shop, kind, onBuy }: { shop: Shop; kind: number; onBuy: () => void }) {
  const rec = nextRecipe(shop, kind);
  const owned = shop.owned[kind];
  if (!rec) return <span className="ps-recipe"><small>📜 All {shop.recipes[kind]} Recipes ✓</small></span>;
  const from = rec.j > 0 ? RECIPE_AT[rec.j - 1] : 0;
  const share = Math.min(1, (owned - from) / (rec.at - from));
  const ready = rec.open && rec.cost <= shop.coins;
  return (
    <span className="ps-recipe" data-ready={ready || undefined}>
      {!rec.open ? (
        <>
          <small>📜 {owned} / {rec.at} to Recipe {rec.j + 1} ({rec.times}× as much)</small>
          <span className="ps-bar ps-bar--recipe" aria-hidden="true"><span style={{ width: `${share * 100}%` }} /></span>
        </>
      ) : (
        <>
          <button type="button" className="ps-btn ps-btn--buy ps-btn--recipe ps-btn--fill" disabled={!ready} onClick={onBuy} style={fillStyle(shop.coins, rec.cost)}>
            📜 Recipe {rec.j + 1} · {rec.times}× · {coinWords(rec.cost)}
          </button>
          {!ready && <small className="ps-need">Need {coinWords(Math.ceil(rec.cost - shop.coins))} more</small>}
        </>
      )}
    </span>
  );
}
