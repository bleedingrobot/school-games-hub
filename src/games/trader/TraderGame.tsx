/**
 * The whole Star Trader game screen (docs/TRADER-PLAN.md): a full-screen picture of space with the cockpit panels over
 * it. The server keeps the game and works out every move (`api`); the screens run the very same shared rules
 * (`shared/trader/`) to show what is about to happen, queue the quiet moves (fuel, the shipyard, the bank, trades with no
 * maths check), and send them together with the next trade that has a check, the next jump, or when the pupil leaves.
 * Maths questions come from the pupil's own focus, in order, and the server marks each answer.
 */
import { KRAKEN_PEARL, cutlassPlanet } from '../../../shared/trader/bosses';
import { coveMarket, covePlanet, wormholeTwin } from '../../../shared/trader/frontier';
import { MINE_DEPTH, ROBOT_ZAP, WRECK_RANK, WRECK_ROOMS, canMine } from '../../../shared/trader/salvage';
import { RELICS } from '../../../shared/trader/relics';
import { SIEGE_WINS } from '../../../shared/trader/events';
import { EventsStrip } from './Events';
import { GiftsBox } from './Gifts';
import { ArrivalScene, EndingScene, InvasionStrip, invaded } from './Invasion';
import { AlienPanel } from './Aliens';
import { DECODE_STEPS, HIVE_PANELS, arrived, decodeTarget, decoded, inRift, isOccupied, occupiedPlanets } from '../../../shared/trader/invasion';
import { RIFT_PLANETS } from '../../../shared/trader/rift';
import { ALIEN_PARTS, ALIEN_TECH, CODEX } from '../../../shared/trader/alientech';
import { DEFENDER_TITLE, ENDINGS, QUEEN_PHASES, type Ending } from '../../../shared/trader/queen';
import { RiftGalaxyCard, RiftPanel } from './Rift';
import { featOf } from '../../../shared/trader/feats';
import { CrewSection, PetIcon, RankBadge } from './Crew';
import { PETS, RANKS, rankOf } from '../../../shared/trader/crew';
import { setShipLooks } from './art/ships';
import { MusicButton } from '../GameMusic';
import { trackUrl, useMusic } from '../classlive/music';
import { PhoneFullScreenButton } from '../../components/PhoneKit';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTraderKeys } from './keys';
import { useSound } from '../../sound';
import { playSound } from '../sounds';
import { ASK_EVERY, BIG_TRADE_CREDITS, GOODS, GOVERNMENTS, MOON_PRICE, PIRATE_TIERS, SHIPS, WANTED_BOUNTY_MULT } from '../../../shared/trader/config';
import type { FightAction, FightItem } from '../../../shared/trader/fight';
import { bankSize, chasePlan, dogfightPlan, junkRun, junkSeed, type LiveReport } from '../../../shared/trader/flight';
import { wantedById } from '../../../shared/trader/bounty';
import { Dogfight, JunkRun } from './flight';
import { BountyBoard } from './BountyBoard';
import { coordText, makeGalaxy, type Galaxy } from '../../../shared/trader/galaxy';
import type { NewsItem } from '../../../shared/trader/news';
import { schoolPushes } from '../../../shared/trader/priceGuide';
import { runPlan } from '../../../shared/trader/plan';
import { HoldView } from './HoldView';
import { A3_RANK, applyBatch, coveOpen, cutlassReady, type Action, type Game, type Mark, type Settings } from '../../../shared/trader/server';
import { emptyDesign, type SystemDesign } from '../../../shared/trader/system';
import { type ApiResult, type JunkGates, type Loaded, type MoveReply, type TraderApi } from '../../data/trader';
import { useAsk } from './Ask';
import { CaptainFace, CaptainPicker } from './Captain';
import { StoryBook, useStoryOnce } from '../../kit';
import { OPENING, questClips, questStoryPart } from './stories';
import { DealPanel, FightPanel, JunkPanel, KrakenPanel, MinePanel, WreckPanel, PatrolPanel, SummaryPanel } from './Encounter';
import { fightPower, laserPower, pirateBounty, pirateMaxHull, shieldPower as shieldPowerOf } from '../../../shared/trader/fight';
import { hasShipyard, holdsOf, tankOf, usedHolds } from '../../../shared/trader/state';
import { allPrices, borrowSure, fightAdvice, loanNotNeeded, nextUpgrade, starterTrade, tradeIdeas, tripSummary, upgradeGain } from './coach/advice';
import { BoltFace, CoachBar, lightUp } from './coach/CoachBar';
import { flightStep } from './coach/flight';
import { FlightBubble, holdLight } from './coach/FlightBubble';
import { HelpPanel } from './coach/HelpPanel';
import { HELP_LEVELS, helpLevel, type HelpLevel } from './coach/level';
import { forSeason, loadCoach, noteHold, saveCoach, type CoachMemory } from './coach/memory';
import { TipCard } from './coach/TipCard';
import { MATHS_TIP, nextTip, TIP_IDS, tipsFor, tipStops, type TipId, type TipMoment } from './coach/tips';
import { nextStep, type CoachTab } from './coach/nextStep';
import { Forge } from './forge/Forge';
import { Gallery } from './forge/Gallery';
import { forgeStep, goalOf, type Goal } from './forge/parts';
import { SeasonChoice } from './forge/SeasonChoice';
import { BankPanel, ShipPanel, TradePanel } from './Panels';
import { loadPrefs, savePrefs, wantsLessMotion } from './prefs';
import type { Scene, SpaceView } from './renderer';
import { SpaceCanvas } from './SpaceCanvas';
import { MapPanel } from './StarMap';
import { QuestClue, QuestCorner, QuestDone, QuestLanding, QuestPirate, QuestsPanel, QuestWaiting } from './QuestsPanel';
import { clueNow, witnessLine, doableHere, leftBehind, nextStop, pirateHere, questCargoNames, questFightWords, questPlanetMarks, RACE_RESET_NOTE, trailName, waitingHere, type Shown } from './questGuide';
import { BossBanner, RaceMoment, type RaceMomentKind } from './QuestFx';
import { ACE_SET, FIFTEEN, FIRST_SET, FLOAT_JUMP, HERO_SET, NIBS_PARTS, jobIndex, openQuestOf, openQuestView, QUESTS, questById } from '../../../shared/trader/quests';
import { UNLIMITED_LABEL } from '../../../shared/unlimited';
import { COACH_NAME, pirateName } from './text';
import { TrophyWonLine } from '../../trophies/TrophyWonLine';
import { AchievementPop } from '../../achievements/AchievementPop';
import './trader.css';

type Tab = CoachTab;
type Phase = { k: 'title' } | { k: 'planet' } | { k: 'warp' } | { k: 'after'; title: string; lines: string[]; tip?: 'customs' | 'wrecked' | 'robbed' } | { k: 'moon' } | { k: 'quest'; id: string; reward: number; points?: number };

const cr = (n: number): string => `${n.toLocaleString('en-NZ')} cr`;
const nebulaOf = (planetId: number): number => (planetId * 5 + 2) % 6;
const noMark: Mark = () => null;

/** What the preview's test tools can do (never shown in the real game). */
export interface PreviewHelpers {
  /** Read the game again from the server (after a tool changed it). */
  reload: () => void;
}

export function TraderGame({ api, onExit, extra, startAt = 'title', onServer = false }: {
  api: TraderApi;
  /** The school's server is behind `api` (not the preview's pretend one), so trophies can be won. */
  onServer?: boolean;
  onExit?: () => void;
  extra?: (h: PreviewHelpers) => ReactNode;
  startAt?: 'title' | 'planet';
}) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [problem, setProblem] = useState<{ kind: string; message: string } | null>(null);
  const [queue, setQueue] = useState<Action[]>([]);
  const [phase, setPhase] = useState<Phase>({ k: startAt === 'title' ? 'title' : 'planet' });
  const [tab, setTab] = useState<Tab>('trade');
  // H.4: a planet the hold card asked to see on the star chart (`n` counts, so asking again pulses again).
  const [mapFocus, setMapFocus] = useState<{ planet: number; n: number } | null>(null);
  const showOnMap = useCallback((planet: number) => {
    setMapFocus((f) => ({ planet, n: (f?.n ?? 0) + 1 }));
    setTab('map');
  }, []);
  useEffect(() => {
    if (tab !== 'map') setMapFocus(null);
  }, [tab]);
  const [prefs, setPrefs] = useState(loadPrefs);
  const [note, setNote] = useState('');
  /** A rank-up, a pet found or a pet's cheer (A.2): a banner that stays until closed. */
  const [cheer, setCheer] = useState<string | null>(null);
  /** Arrival day (B.1): the rift scene, shown once when it happens. */
  const [arrival, setArrival] = useState(false);
  const [ending, setEnding] = useState<Ending | null>(null);
  /** The Pirate cove's market is showing on the Trade screen (A.5). */
  const [coveShown, setCoveOpen] = useState(false);
  const { soundOn } = useSound();
  const [busy, setBusy] = useState(false);
  /** The pupil's working copy of their solar system in the Forge (null: just what the game has saved). */
  const [draft, setDraft] = useState<SystemDesign | null>(null);
  const planOnly = useRef(new WeakSet<Action>());
  const [fightLog, setFightLog] = useState<string[]>([]);
  const [fightBusy, setFightBusy] = useState(false);
  /** A junk run's answer gates, as the server sent them (F.1). */
  const [gates, setGates] = useState<JunkGates>([]);
  /** Storing laser charges before a fight (F.2): the questions are being asked. */
  const [charging, setCharging] = useState(false);
  /** The game version for flying moves that follow each other quickly (gates, top-ups), kept from each reply. */
  const flyVersion = useRef(0);
  const flyChain = useRef<Promise<unknown>>(Promise.resolve());
  const [news, setNews] = useState<NewsItem[]>([]);
  const [prices, setPrices] = useState<[number, number, number][]>([]);
  const pushes = useMemo(() => schoolPushes(prices), [prices]);
  const view = useRef<SpaceView | null>(null);
  const heading = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [aimed, setAimed] = useState<number | null>(null);
  const [marketPlan, setMarketPlan] = useState<number[] | null>(null);
  const [coach, setCoach] = useState<CoachMemory>(loadCoach);
  const [bubbleTop, setBubbleTop] = useState(false);
  /** The first-time tip showing (section 4), and which of its stops. */
  const [tip, setTip] = useState<{ id: TipId; stop: number } | null>(null);
  /** A new day's welcome is due (worked out once when the game loads). */
  const [welcome, setWelcome] = useState(false);
  /** Bolt's help panel is open. */
  const [helpOpen, setHelpOpen] = useState(false);
  /** The "Choose your captain" picker is open. */
  const [picking, setPicking] = useState(false);
  const helpButton = useRef<HTMLButtonElement>(null);
  /** The opening story: once per pupil on the title screen, and again from its "📖 The story" button. Skippable. */
  const [storyAgain, setStoryAgain] = useState(false);
  /** A quest story playing: its first pages on taking the quest, its last two on finishing (then the reward), or all again from the shelf. */
  const [questStory, setQuestStory] = useState<{ id: string; part: 'start' | 'end' | 'all'; reward?: number; points?: number } | null>(null);
  /** Lumi's trail steps the pupil asked to see with Show me (Q.4). Only in the browser: clues are never marked or recorded. */
  const [revealed, setRevealed] = useState<{ quest: string | null; steps: number[] }>({ quest: null, steps: [] });
  /** The Comet Cup's big painted moment playing (start lamps, checkpoint, finish line), or null. */
  const [raceFx, setRaceFx] = useState<RaceMomentKind | null>(null);
  const lock = useRef(false);
  const latest = useRef({ loaded, queue });
  latest.current = { loaded, queue };
  const { ask, modal, asking } = useAsk();
  const lessMotion = wantsLessMotion(prefs);
  const autopilot = prefs.autopilot === true;

  const reload = useCallback(async () => {
    const r = await api.load();
    if (r.ok) {
      setLoaded(r.value);
      setGates(r.value.gates ?? []);
      setNews(r.value.news ?? []);
      setPrices(r.value.prices ?? []);
      setQueue([]);
      setProblem(null);
      if (r.value.pouch) setNote(`💰 Quest pouch: +${r.value.pouch.amount.toLocaleString()} credits!`);
    } else setProblem({ kind: r.kind, message: r.message });
  }, [api]);
  useEffect(() => {
    void reload();
  }, [reload]);
  // The top strip wraps onto more rows on narrower screens: start the panels just below it, however tall it is.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let hud: HTMLElement | null = null;
    const fit = () => {
      const next = el.querySelector<HTMLElement>('.st-hud');
      if (next !== hud) {
        if (hud) sizes.unobserve(hud);
        hud = next;
        if (hud) sizes.observe(hud);
      }
      if (hud) el.style.setProperty('--st-top', `${Math.ceil(hud.getBoundingClientRect().height)}px`);
      else el.style.removeProperty('--st-top');
    };
    const sizes = new ResizeObserver(fit);
    const kids = new MutationObserver(fit);
    kids.observe(el, { childList: true });
    fit();
    return () => {
      sizes.disconnect();
      kids.disconnect();
    };
  }, []);

  const galaxy: Galaxy | null = useMemo(() => (loaded ? makeGalaxy(loaded.galaxySeed) : null), [loaded?.galaxySeed]); // eslint-disable-line react-hooks/exhaustive-deps
  const forgeOn = loaded?.settings.forge === true;
  const settings: Settings | null = loaded ? { jumpsPerDay: loaded.settings.jumpsPerDay, loans: loaded.settings.loans, maths: loaded.settings.maths, forge: forgeOn, forgeTyping: loaded.settings.forgeTyping !== false, unlimited: loaded.settings.unlimited === true, allQuests: loaded.settings.allQuests === true } : null;

  /** The game as the screen shows it: the server's game with the queued quiet moves applied on top. */
  const game: Game | null = useMemo(() => {
    if (!loaded || !galaxy || !settings || !loaded.game) return null;
    if (!queue.length) return loaded.game;
    const r = applyBatch(galaxy, loaded.galaxySeed, loaded.game, queue, settings, noMark);
    return r.ok ? r.game : loaded.game;
  }, [loaded, galaxy, queue]); // eslint-disable-line react-hooks/exhaustive-deps

  // The Quest Log: quests ever finished (from the load, kept through a New Season) and any finished since.
  const keepsakes = useMemo(() => [...new Set([...(loaded?.questLog ?? []), ...(game?.quests?.finished ?? [])])], [loaded?.questLog, game?.quests?.finished]);

  const t = game?.t;
  setShipLooks(t?.looks);
  const savedSystem = useMemo(() => game?.system ?? emptyDesign(), [game?.system]);
  const design = draft ?? savedSystem;
  const openId = game?.quests?.open ?? null;
  // With Bolt Off the coordinates are hidden, so Lumi's trail planets are shown straight away.
  const trailShown: Shown = useMemo(
    () => (helpLevel(coach.level, game?.stats.jumps ?? 0) === 'off' ? 'all' : revealed.quest === openId ? revealed.steps : []),
    [coach.level, game?.stats.jumps, revealed, openId],
  );
  // Bolt's next step, worked out fresh from the game each time it changes.
  const step = useMemo(
    () => (galaxy && t ? (tab === 'forge' ? forgeStep(design, t.credits, t.moon) : nextStep({ galaxy, t: loaded?.settings.unlimited && t.jumpsLeft < 1 ? { ...t, jumpsLeft: 1 } : t, pushes, tab, aimed: tab === 'map' ? aimed : null, loans: loaded?.settings.loans, forge: forgeOn, quests: game?.quests, shown: trailShown })) : null),
    [galaxy, t, pushes, tab, aimed, loaded?.settings.loans, forgeOn, design, game?.quests, trailShown],
  );
  const here = galaxy && t ? galaxy.planets[t.location] : null;
  const pending = game?.pending ?? null;
  // The invasion's own track while the aliens are here (B.1), over the game's usual one; nothing until it's made.
  useMusic(invaded(game?.invasion) && trackUrl('game-trader-invasion') ? 'game-trader-invasion' : null, true);
  // Sirens when aliens show up (B.2): once for each new alien encounter.
  const alienKey = pending?.kind === 'alien' ? `${game?.t.day}-${game?.t.location}-${pending.alien}` : null;
  useEffect(() => {
    if (alienKey && soundOn) playSound('siren');
  }, [alienKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const jumpsMade = game?.stats.jumps ?? 0;
  // How much Bolt helps (section 6): the pupil's pick, or Lots for the first 30 jumps and Some after.
  const level = helpLevel(coach.level, jumpsMade);
  const bolt = level !== 'off';

  const remember = useCallback((change: (m: CoachMemory) => CoachMemory) => {
    setCoach((m) => {
      const next = change(m);
      saveCoach(next);
      return next;
    });
  }, []);
  // Bolt's memory belongs to this season; and the first load of a new day (after the first) gets a welcome back.
  useEffect(() => {
    if (!loaded) return;
    const m = forSeason(coach, loaded.season);
    if (m.day !== null && loaded.day > m.day) setWelcome(true);
    if (m !== coach || m.day !== loaded.day) remember(() => ({ ...m, day: loaded.day }));
  }, [loaded?.season, loaded?.day]); // eslint-disable-line react-hooks/exhaustive-deps
  // Forget what goods cost once they've all gone (sold, taken by pirates or customs, or lost in a wreck).
  const holdKey = t?.cargo.join(',') ?? '';
  useEffect(() => {
    if (!t || !Object.keys(coach.boughtAt).some((g) => (t.cargo[Number(g)] ?? 0) < 1)) return;
    remember((m) => ({ ...m, boughtAt: noteHold(m.boughtAt, t.cargo, t.cargo, {}, t.location) }));
  }, [holdKey]); // eslint-disable-line react-hooks/exhaustive-deps
  // Bolt's sums for the screens' helpers (section 5): the trips from here.
  const allLines = useMemo(() => (galaxy && t ? allPrices(galaxy, t.day, pushes) : []), [galaxy, t?.day, pushes]); // eslint-disable-line react-hooks/exhaustive-deps
  const trips = useMemo(() => (galaxy && t ? tradeIdeas(galaxy, t, allLines) : []), [galaxy, t, allLines]);

  // First Flight: for a pupil who has never jumped (the server's count, so it follows them to any device), unless it was
  // done or skipped on this device or help is Off; or when it is replayed. It begins on the planet, with Bolt's trade
  // picked once so the numbers he quotes stay the same all the way through.
  const flightWanted = coach.flight === null && (coach.run !== null || (jumpsMade === 0 && bolt));
  useEffect(() => {
    if (!flightWanted || coach.run || !galaxy || !t || phase.k !== 'planet') return;
    const trip = starterTrade(galaxy, t, pushes);
    if (trip) remember((m) => ({ ...m, run: { good: trip.good, planet: trip.planet, credits: t.credits, jumps: jumpsMade, acks: [] } }));
  }, [flightWanted, coach.run, galaxy, t, pushes, jumpsMade, phase.k, remember]);
  const flight = useMemo(
    () => (flightWanted && coach.run && galaxy && t
      ? flightStep({ galaxy, t, pushes, tab, aimed: tab === 'map' ? aimed : null, jumps: jumpsMade, plan: tab === 'trade' ? marketPlan : null, run: coach.run })
      : null),
    [flightWanted, coach.run, galaxy, t, pushes, tab, aimed, jumpsMade, marketPlan],
  );
  const fightTier = pending?.kind === 'fight' ? pending.tier : -1;
  // A new fight straight after one ends (Queen Coralia's waves) needs a fresh pirate on screen.
  const fightKey = pending?.kind === 'fight' ? `${pending.quest ?? ''}` : '';
  const scene: Scene | null = useMemo(
    () =>
      here && t
        ? fightTier >= 0
          ? { kind: 'fight', planet: here.name, ship: t.ship, pirate: fightTier, nebula: nebulaOf(here.id), lights: 0, hull: 1 }
          : { kind: 'planet', planet: phase.k === 'moon' ? 'Your moon' : here.name, ship: t.ship, nebula: nebulaOf(here.id), lights: Math.min(1, here.tech / 7) }
        : { kind: 'planet', planet: 'Saturn', ship: 0, nebula: 0, lights: 0.3 },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fightTier, fightKey, here?.name, here?.id, t?.ship, phase.k === 'moon'],
  );

  // Move keyboard focus to each new screen's heading.
  useEffect(() => {
    heading.current?.focus();
  }, [phase.k, tab, pending?.kind]);

  /** Send the queued moves, then `extra` moves after them, as one request. */
  async function flush(extraActions: Action[] = [], options?: { keepalive?: boolean }): Promise<ApiResult<MoveReply>> {
    const { loaded: L, queue: Q } = latest.current;
    if (!L) return { ok: false, kind: 'busy', message: 'The game is still loading.' };
    const r = await api.act(L.version, [...Q, ...extraActions], options);
    return settle(r);
  }

  /** Take the server's answer into the game: its game replaces ours; a stale or refused request puts us right. */
  function settle(r: ApiResult<MoveReply>): ApiResult<MoveReply> {
    if (r.ok) {
      setLoaded((L) => (L ? { ...L, game: r.value.game, version: r.value.version } : L));
      flyVersion.current = r.value.version;
      if (r.value.gates) setGates(r.value.gates);
      if (r.value.news) setNews(r.value.news);
      if (r.value.prices) setPrices(r.value.prices);
      const v = r.value;
      const petName = (id?: string) => PETS.find((p) => p.id === id);
      if (v.invasion?.arrival) {
        setArrival(true);
        if (soundOn) playSound('siren');
      }
      if (v.captured) {
        setCheer('🛸 The Resistance rebuilt a captured Hive ship for you: the Glim Skimmer! Swap to it in your Hangar (Ship screen).');
      } else if (v.built) {
        setCheer(`${ALIEN_TECH[v.built].emoji} ${ALIEN_TECH[v.built].name} fitted! ${ALIEN_TECH[v.built].what}`);
      } else if (v.codex?.length) {
        const c = CODEX.find((x) => x.id === v.codex![0]);
        if (c) setCheer(`📖 New alien codex entry: ${c.emoji} ${c.name}! Read it in the Alien codex on the Trade screen.`);
      } else if (v.glim) {
        setCheer('🫧 A Glim called Pibbli has joined your crew! Alien goods now sell for 10% more.');
      } else if (v.alien?.kind === 'probe') {
        setCheer('📡 A Watcher probe has started following your ship! Zap it on the Trade screen within 3 jumps, or it calls a mothership.');
      } else if (v.invasion?.signal) {
        setCheer('📡 Your ship picked up a crackly signal from beyond the stars! Dr Ione Quill wants to decode it (see the Trade screen).');
      } else if (v.invasion?.fragment !== undefined && !v.invasion.arrival) {
        setCheer(`📡 Signal fragment ${v.invasion.fragment + 1} of ${DECODE_STEPS.length} found! ${DECODE_STEPS[v.invasion.fragment].found}`);
      } else if (v.rankUp) {
        const p = petName(v.rankUp.pet);
        setCheer(`${RANKS[v.rankUp.rank - 1]?.badge ?? '⭐'} Promoted! You are now ${RANKS[v.rankUp.rank - 1]?.name}.${p ? ` A ${p.name} ${p.icon} joins your ship!` : ''}`);
      } else if (v.relic && !v.wreck && !v.mine) {
        const rel = RELICS.find((x) => x.id === v.relic);
        if (rel) setCheer(`${rel.icon} You found an alien relic: ${rel.name}! It is on your Relic shelf (Ship screen).`);
      } else if (v.pet) {
        const p = petName(v.pet);
        if (p) setCheer(`${p.icon} You found a ${p.name} hiding in the junk! It joins your ship.`);
      } else if (v.fight?.over && v.fight.fight.outcome === 'won' && v.game.pet) {
        const p = petName(v.game.pet);
        if (p) setCheer(`${p.icon} Your ${p.name} ${p.cheer}!`);
      }
      setQueue([]);
      return r;
    }
    if (r.kind === 'stale') {
      setNote('Your game was changed on another screen, so it has been reloaded.');
      void reload();
    } else if (r.kind === 'refused' && r.game && r.version !== undefined) {
      const { game: g, version } = r;
      setLoaded((L) => (L ? { ...L, game: g, version } : L));
      setQueue([]);
      setNote(r.message);
    } else if (r.kind === 'off') {
      setProblem({ kind: r.kind, message: r.message });
    }
    return r;
  }

  // Quiet moves wait in the queue; send them after a pause, and when the page is hidden or closed.
  useEffect(() => {
    if (!queue.length) return;
    const timer = window.setTimeout(() => void flush(), 30_000);
    return () => window.clearTimeout(timer);
  }, [queue]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const away = () => {
      if (document.visibilityState === 'hidden' && latest.current.queue.length && !lock.current) void flush([], { keepalive: true });
    };
    document.addEventListener('visibilitychange', away);
    window.addEventListener('pagehide', away);
    return () => {
      document.removeEventListener('visibilitychange', away);
      window.removeEventListener('pagehide', away);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** A quiet move: checked now with the shared rules, shown at once, and sent with the next request. */
  function act(action: Action, done: string): boolean {
    if (!loaded || !galaxy || !settings || !game) return false;
    const r = applyBatch(galaxy, loaded.galaxySeed, game, [action], settings, noMark);
    if (!r.ok) {
      setNote(r.reason);
      return false;
    }
    setQueue((q) => [...q, action]);
    // The Comet Cup is flown on one tank: fuel bought after the start line sends it back there (gently).
    setNote(r.raceReset ? RACE_RESET_NOTE : done);
    return true;
  }

  /** A free change to the pupil's system plan: checked now, shown at once and sent with the next request (a newer plan replaces an older one waiting). */
  function planForge(d: SystemDesign) {
    if (!loaded || !galaxy || !settings || !loaded.game) return;
    const action: Action = { type: 'forge', design: d };
    planOnly.current.add(action);
    const last = queue[queue.length - 1];
    const next = [...(last && planOnly.current.has(last) ? queue.slice(0, -1) : queue), action];
    const r = applyBatch(galaxy, loaded.galaxySeed, loaded.game, next, settings, noMark);
    if (!r.ok) return setNote(r.reason);
    setQueue(next);
  }

  /** Pay for a change to the system now. Null when it worked, else the reason it didn't. */
  /** The class gallery's picture of the pupil's system (drawn by the Forge). A refusal is quiet: the next build tries again. */
  async function savePicture(webp: string): Promise<boolean> {
    const r = await api.savePicture(webp);
    return r.ok && r.value.saved;
  }

  async function applyForge(target: SystemDesign): Promise<string | null> {
    if (lock.current || !loaded) return 'One moment…';
    lock.current = true;
    setBusy(true);
    const r = await flush([{ type: 'forge', design: target }]);
    setBusy(false);
    lock.current = false;
    if (!r.ok) return r.message;
    setDraft(null);
    return null;
  }

  /** The New Season choice: keep the system, or save a picture and start a new one. */
  async function chooseSeason(pick: 'keep' | 'fresh'): Promise<string | null> {
    // TODO: for 'fresh', take a photo with the viewer (needs last season's design, which the reply does not carry yet) and send it as the picture.
    const r = await api.chooseSeason(pick, undefined);
    if (!r.ok) return r.message;
    setLoaded(r.value);
    setNews(r.value.news ?? []);
    setPrices(r.value.prices ?? []);
    setQueue([]);
    setDraft(null);
    setProblem(null);
    if (r.value.pouch) setNote(`💰 Quest pouch: +${r.value.pouch.amount.toLocaleString()} credits!`);
    return null;
  }

  /** The next question to ask, if there is one (maths is on and today's list is not used up). */
  const nextQuestion = () => (loaded && loaded.settings.maths ? loaded.questions[loaded.game.asked] ?? null : null);

  async function doTrade(plan: number[]): Promise<string | null> {
    if (!t) return null;
    const base = runPlan(t, plan);
    if (!base.ok) return base.reason;
    const worth = base.out.spent + base.out.earned;
    const question = nextQuestion();
    // A maths check on about 1 trade in 3, and always on a big one. Right = a small discount. Wrong or skipped = nothing lost.
    const checked = question && (worth >= BIG_TRADE_CREDITS || (t.jumpNo + worth) % ASK_EVERY === 0);
    // What the trade does to the hold, for Bolt's trip summary and the buy prices he keeps (5.6).
    const sold = plan.map((q) => (q < 0 ? -q : 0));
    const boughtGoods = plan.map((q, good) => (q > 0 ? good : -1)).filter((g) => g >= 0);
    const after = (cargo: readonly number[], spent: number, earned: number): string => {
      const summary = galaxy && bolt ? tripSummary(galaxy, t, sold, earned, coach.boughtAt) : null;
      const prices: Record<number, number> = {};
      for (const g of boughtGoods) prices[g] = boughtGoods.length === 1 ? spent / plan[g] : t.market[g].buy;
      remember((m) => ({ ...m, boughtAt: noteHold(m.boughtAt, t.cargo, cargo, prices, t.location) }));
      return summary ? ` ${summary}` : '';
    };
    if (checked && question) {
      let reply: MoveReply | null = null;
      // The first time, Bolt's tip goes in the box's own note line.
      const firstCheck = bolt && !coach.tips.includes('maths');
      if (firstCheck) remember((m) => ({ ...m, tips: [...m.tips, 'maths'] }));
      const note = firstCheck ? `${COACH_NAME}: ${MATHS_TIP}` : 'Get it right for a small discount on this trade.';
      const outcome = await ask(question, 'Sharp trader check', note, async (value, ms) => {
        const r = await flush([{ type: 'trade', plan, ask: { slot: question.slot, value, ms } }]);
        if (!r.ok) throw new Error(r.message);
        reply = r.value;
        const a = r.value.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'answered' && reply) {
        const done = reply as MoveReply;
        const summary = after(done.game.t.cargo, done.trade?.spent ?? base.out.spent, done.trade?.earned ?? base.out.earned);
        return `Trade done.${done.trade?.spent ? ` Spent ${cr(done.trade.spent)}.` : ''}${done.trade?.earned ? ` Earned ${cr(done.trade.earned)}.` : ''}${done.trade?.sharp ? ' Sharp trader! ✨ Small discount earned.' : ''}${summary}`;
      }
    }
    const summary = after(base.out.state.cargo, base.out.spent, base.out.earned);
    act({ type: 'trade', plan }, `Trade done.${base.out.spent ? ` Spent ${cr(base.out.spent)}.` : ''}${base.out.earned ? ` Earned ${cr(base.out.earned)}.` : ''}${summary}`);
    return null;
  }

  async function jump(dest: number) {
    if (lock.current || !loaded) return;
    lock.current = true;
    setBusy(true);
    setNote('');
    setPhase({ k: 'warp' });
    if (soundOn) playSound('warp');
    const skipped = openQuest && questHere.steps.length ? { quest: openQuest, step: questHere.steps[0], planet: here?.name ?? '' } : null;
    const [r] = await Promise.all([flush([{ type: 'jump', dest }]), view.current?.warp(1500) ?? Promise.resolve()]);
    setTab('trade');
    if (!r.ok) {
      setNote(r.message);
      setPhase({ k: 'planet' });
    } else if (r.value.customs && r.value.customs.taken > 0) {
      setPhase({ k: 'after', tip: 'customs', title: 'Customs patrol! 🛃', lines: [`They found banned goods and took ${r.value.customs.taken}. Fine: ${cr(r.value.customs.fine)}.`, 'Check what a planet bans on the star chart before you buy.'] });
    } else {
      setPhase({ k: 'planet' });
      if (r.value.game.pending?.kind === 'fight') {
        setFightLog(['They are coming right at you!']);
        void chargeUp(r.value.game);
      }
      if (skipped) setNote(leftBehind(skipped.quest, skipped.step, skipped.planet));
      // Queen Coralia's float: it only jumps FLOAT_JUMP, so a longer jump leaves it behind.
      if (r.value.float === 'left') setNote(`🎠 That jump was too far for the Queen's float (it can only jump ${FLOAT_JUMP}). It's waiting where you left it: go back for it.`);
      else if (r.value.explored !== undefined && galaxy) setNote(r.value.game.quests?.done.includes(0) ? `📘 ${galaxy.planets[r.value.explored]?.name} goes in the atlas! That's all four new planets: visit Doctor Ziggy.` : `📘 A new planet! ${galaxy.planets[r.value.explored]?.name} goes in Doctor Ziggy's atlas (${r.value.game.quests?.explored?.length ?? 0} of 4).`);
      else if (r.value.float === 'moved' && r.value.game.quests?.open === 'coralia' && !game?.quests?.done.includes(1) && r.value.game.quests.done.includes(1)) setNote("🎉 The float is at the parade planet! Watch out for pirates...");
    }
    setBusy(false);
    lock.current = false;
  }

  /** Flying moves go to the server one after another, each from the version the last one made. */
  function inOrder<T>(job: (version: number) => Promise<T>): Promise<T> {
    const run = flyChain.current.then(() => job(flyVersion.current || latest.current.loaded?.version || 0));
    flyChain.current = run.catch(() => undefined);
    return run;
  }

  const setAutopilot = (on: boolean) => {
    const p = { ...prefs, autopilot: on };
    setPrefs(p);
    savePrefs(p);
  };

  /** Bolt flies the junk the old way: one question, right steers safely, wrong is a bump. */
  async function steer() {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    const question = nextQuestion();
    let reply: MoveReply | null = null;
    const finish = (r: ApiResult<MoveReply>) => {
      settle(r);
      return r.ok ? r.value : null;
    };
    if (question) {
      const outcome = await ask(question, 'Steering', 'A right answer gets you through safely.', async (value, ms) => {
        const r = await api.junk(loaded.version, { slot: question.slot, value, ms });
        const v = finish(r);
        if (!v) throw new Error(r.ok ? 'Something went wrong.' : r.message);
        reply = v;
        const a = v.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') reply = finish(await api.junk(loaded.version));
    } else reply = finish(await api.junk(loaded.version));
    const done = reply as MoveReply | null;
    if (done?.junk) {
      setPhase({ k: 'after', title: done.junk.steeredWell ? 'Smooth flying! 🚀' : 'Bump! 🪨', lines: [done.junk.steeredWell ? 'You steered round all of it.' : 'A rock scraped the hull. A little damage, nothing serious.', ...nibsLines(game, done.game)] });
    }
    setBusy(false);
    lock.current = false;
  }

  /** A junk run's gate (F.1): the number flown through goes to the server, which marks it. The run doesn't wait. */
  function junkGate(index: number, value: number, ms: number): Promise<{ right: boolean; answer: number } | null> {
    const start = latest.current.loaded?.game.asked ?? 0;
    const slot = gates.find((g) => g.slot === start + index)?.slot ?? start + index;
    return inOrder(async (version) => {
      const r = settle(await api.junk(version, { slot, value, ms }, { kind: 'gate' }));
      const a = r.ok ? r.value.answers[0] : undefined;
      return a ? { right: a.right, answer: a.answer } : null;
    });
  }

  async function junkDone(result: { bumps: number; crates: number }) {
    const r = await inOrder((version) => api.junk(version, undefined, { kind: 'finish', bumps: result.bumps, crates: result.crates }));
    settle(r);
    if (!r.ok || !r.value.junk) return;
    const j = r.value.junk;
    const lines = [(j.hullLost ?? 0) === 0 ? 'Not a scratch on the hull!' : `The hull took ${j.hullLost} damage. Mend it at a shipyard if you need to.`];
    if (j.crates) lines.push(`Salvage: +${j.crates} ${GOODS[j.good ?? 0]} in the hold.`);
    lines.push(...nibsLines(latest.current.loaded?.game ?? null, r.value.game));
    setPhase({ k: 'after', title: (j.hullLost ?? 0) === 0 ? 'Through the junk! 🚀' : 'Through the junk, with bumps 🪨', lines });
  }

  /** The question for the next flying move, from the server's own count (the screen's copy can lag a reply behind). */
  const questionAt = (asked: number) => (loaded && loaded.settings.maths ? loaded.questions[asked] ?? null : null);

  /**
   * Charging the lasers before a fight (F.2): up to the store's size, each answer stores a charge (wrong is a half
   * charge). Skipping stops it. Maths off or no lasers: nothing to ask.
   */
  async function chargeUp(game0: Game) {
    if (!loaded?.settings.maths || game0.pending?.kind !== 'fight' || fightPower(game0.t, game0.pending.fight) <= 0) return;
    setCharging(true);
    let asked = game0.asked;
    const size = bankSize(game0.t);
    for (let i = 0; i < size; i++) {
      const question = questionAt(asked);
      if (!question) break;
      const outcome = await ask(question, `Charging the lasers… (${i + 1} of ${size})`, 'Each right answer stores a full laser charge for the fight. Wrong stores a half charge.', async (value, ms) => {
        const r = await inOrder(async (version) => settle(await api.fight(version, 'bank', { slot: question.slot, value, ms })));
        if (!r.ok) throw new Error(r.message);
        asked = r.value.game.asked;
        const a = r.value.answers[0];
        if (soundOn) playSound('cosmic');
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') break;
    }
    setCharging(false);
  }

  /** A dogfight top-up (F.3) at a wave break: a right answer is a full charge, wrong a half. Null: skipped. */
  async function topUp(): Promise<number | null> {
    const g = latest.current.loaded?.game;
    if (!loaded || !g) return null;
    if (!loaded.settings.maths) return 100;
    const question = questionAt(g.asked);
    if (!question) return null;
    let added: number | null = null;
    await ask(question, 'Top up a laser charge', 'The fight is in slow motion. Right is a full charge, wrong is half.', async (value, ms) => {
      const r = await inOrder(async (version) => settle(await api.fight(version, 'bank', { slot: question.slot, value, ms })));
      if (!r.ok) throw new Error(r.message);
      const a = r.value.answers[0];
      added = a?.right ? 100 : 50;
      return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
    });
    return added;
  }

  /** The chase boost (F.4): a right answer cuts the chase short. Maths off: always a boost. */
  async function boost(): Promise<boolean> {
    const g = latest.current.loaded?.game;
    if (!loaded || !g) return false;
    if (!loaded.settings.maths) {
      const r = await inOrder(async (version) => settle(await api.fight(version, 'boost')));
      return r.ok;
    }
    const question = questionAt(g.asked);
    if (!question) return false;
    let right = false;
    await ask(question, 'Boost to the warp gate!', 'Right answer: a speed boost and a shorter chase.', async (value, ms) => {
      const r = await inOrder(async (version) => settle(await api.fight(version, 'boost', { slot: question.slot, value, ms })));
      if (!r.ok) throw new Error(r.message);
      const a = r.value.answers[0];
      right = a?.right === true;
      return { right, answer: a?.answer ?? 0, end: a?.end };
    });
    return right;
  }

  /** The end of a dogfight (F.3, F.4): the report goes to the server, which works out what really happened. */
  async function liveDone(report: LiveReport) {
    const before = latest.current.loaded?.game;
    if (!before || before.pending?.kind !== 'fight') return;
    const pend = before.pending;
    setFightBusy(true);
    const r = settle(await inOrder((version) => api.fight(version, 'live', undefined, { report })));
    setFightBusy(false);
    if (r.ok && r.value.fight) fightOver(r.value, pend, before);
  }

  async function fightItem(item: FightItem) {
    if (!loaded || !game || game.pending?.kind !== 'fight' || lock.current) return;
    lock.current = true;
    setFightBusy(true);
    const before = game.pending;
    const r = settle(await api.fight(loaded.version, item));
    if (r.ok && r.value.fight) {
      if (soundOn) playSound(item === 'missile' ? 'zap' : item === 'emp' ? 'flash' : 'item');
      if (r.value.fight.over) fightOver(r.value, before, game);
      else setFightLog(r.value.fight.fight.log);
    }
    setFightBusy(false);
    lock.current = false;
  }

  async function fightAct(move: FightAction, perfect = false) {
    if (!loaded || !game || game.pending?.kind !== 'fight' || lock.current) return;
    lock.current = true;
    setFightBusy(true);
    const before = game.pending;
    const version = loaded.version;
    let result: ApiResult<MoveReply> | null = null;
    // A banked charge (F.2) fires with no question.
    const question = move === 'charge' && !before.fight.bank?.length ? nextQuestion() : null;
    if (question) {
      const outcome = await ask(question, 'Charge the lasers', 'A right answer is a full-power shot. Wrong is half power.', async (value, ms) => {
        const r = await api.fight(version, 'charge', { slot: question.slot, value, ms });
        if (!r.ok) throw new Error(r.message);
        result = r;
        const a = r.value.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') result = await api.fight(version, 'charge');
    } else result = await api.fight(version, move, undefined, perfect ? { perfect: true } : undefined);
    const r = result as ApiResult<MoveReply> | null;
    if (!r || !r.ok || !r.value.fight) {
      if (r && !r.ok) {
        setNote(r.message);
        settle(r);
      }
      setFightBusy(false);
      lock.current = false;
      return;
    }
    const next = r.value.fight.fight;
    const v = view.current;
    const cur = game.t;
    if (next.log.includes('PERFECT BLOCK!') && soundOn) playSound('badge');
    if (v) {
      if (move === 'shield') v.raiseShields(true);
      const answered = r.value.answers[0];
      const weak = move === 'charge' && ((question !== null && answered?.right !== true) || (question === null && (before.fight.bank?.[0] ?? 100) < 100));
      if (move === 'charge') {
        await v.shoot('you', { weak });
        v.setHull('pirate', next.pirateHull / pirateMaxHull(next));
      }
      if (next.outcome === 'won') await v.explode('pirate');
      else if (next.outcome === 'fled') await v.flee();
      else {
        await v.shoot('pirate', { shield: before.fight.shield > 0 || move === 'shield' });
        v.setHull('you', next.hull / SHIPS[cur.ship].hull);
        if (next.outcome === 'destroyed') await v.explode('you');
        else if (next.outcome === 'robbed') await v.robbed();
      }
      v.raiseShields(false);
    }
    settle(r);
    if (!r.value.fight.over) setFightLog(next.log);
    else fightOver(r.value, before, game);
    setFightBusy(false);
    lock.current = false;
  }

  /** A fight has ended: the summary, with the bounty, a quest tick, the next parade wave or a wanted pirate caught. */
  function fightOver(reply: MoveReply, before: Extract<NonNullable<Game['pending']>, { kind: 'fight' }>, game: Game) {
    const next = reply.fight!.fight;
    const tier = reply.fight!.tier;
    const lines = [...next.log];
    const wanted = wantedById(before.fight.wanted);
    if (next.outcome === 'won' && wanted) lines.push(`🎯 You caught ${wanted.name}! Wanted bounty: ${cr(PIRATE_TIERS[tier].bounty * WANTED_BOUNTY_MULT)}.`);
    else if (next.outcome === 'won' && next.boss === 'cutlass') lines.push(`👑 Reward: ${cr(pirateBounty(next))}, and her Cutlass laser is yours. It fits on any ship without a slot!`);
    else if (next.outcome === 'won' && next.style === 'armada') lines.push(`⚓ The whole armada is beaten! Bounty for all three ships: ${cr(pirateBounty(next))}.`);
    else if (next.outcome === 'won') lines.push(`You earned a bounty of ${cr(PIRATE_TIERS[tier].bounty)}.`);
    if (reply.siege?.broken) lines.push(`🏰 You broke the siege! Reward crate: ${cr(reply.siege.crate ?? 0)}.`);
    else if (reply.siege) lines.push(`🏰 Siege fight won: ${reply.siege.wins} of ${SIEGE_WINS}. Land here again to fight the next pirate.`);
    if (next.outcome === 'robbed') lines.push('Some of your cargo is gone, but you still have your ship and your credits.');
    if (next.outcome === 'destroyed') lines.push('You lost your cargo and your ship, but you kept your credits. A free Flea is waiting for you.');
    if (next.outcome === 'knocked') lines.push('Fix your hull at a shipyard if you need to, then fight them again from the Trade screen.');
    const questWho = before.quest !== undefined && game.quests?.open ? questById(game.quests.open)?.giver : undefined;
    if (next.outcome === 'won' && questWho) lines.push(`✓ Ticked off for ${questWho} on the Quests screen.`);
    // Queen Coralia's parade: the next wave comes straight in (the server has started it), or a loss starts the waves again.
    const nextWave = reply.game.pending?.kind === 'fight' && reply.game.pending.quest !== undefined;
    if (nextWave) lines.push(`⚔️ Here comes the next pirate! The Queen's crew patched your hull. Wave ${(reply.game.pending as { quest: number }).quest - 1} of 3.`);
    else if (next.outcome !== 'won' && before.quest !== undefined && game.quests?.open === 'coralia') lines.push('The parade pirates are back to full strength: beat all three in a row to save the parade.');
    if (nextWave) void chargeUp(reply.game);
    setPhase({
      k: 'after',
      ...(next.outcome === 'destroyed' ? { tip: 'wrecked' as const } : next.outcome === 'robbed' ? { tip: 'robbed' as const } : {}),
      title: next.outcome === 'won' ? (before.fight.boss === 'rustbeard' ? 'You beat Rust-Beard! 🏴‍☠️🎉' : before.fight.boss === 'cutlass' ? 'You beat Queen Cutlass! 👑🎉' : wanted ? `${wanted.name} caught! 🎯` : 'You beat the pirates! 🎉') : next.outcome === 'fled' ? 'You got away! 💨' : next.outcome === 'destroyed' ? 'Escape pod! 🛟' : next.outcome === 'knocked' ? 'Knocked about, but nothing taken' : 'The pirates took some cargo',
      lines,
    });
  }

  async function deal(take: boolean) {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    const offer = game?.pending?.kind === 'deal' ? game.pending.offer : null;
    const before = t?.cargo ?? [];
    const r = settle(await api.deal(loaded.version, take));
    // Count the deal (after 3, Bolt's verdict waits behind "Help me decide"), and keep the price of goods bought from it.
    remember((m) => ({
      ...m,
      deals: m.deals + 1,
      boughtAt: r.ok && offer?.sells && t ? noteHold(m.boughtAt, before, r.value.game.t.cargo, { [offer.good]: offer.price }, t.location) : m.boughtAt,
    }));
    setNote(r.ok ? (take ? 'Deal done!' : '') : r.message);
    setBusy(false);
    lock.current = false;
  }

  /** A.6: one question for a wreck room or a drill (or none: leave, stop, start), then what it came to. */
  async function salvage(action: Extract<Action, { type: 'wreck' } | { type: 'mine' }>, title: string, why: string) {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    let reply: MoveReply | null = null;
    const finish = (r: ApiResult<MoveReply>) => {
      settle(r);
      if (!r.ok) setNote(r.message);
      return r.ok ? r.value : null;
    };
    const asks = (action.type === 'wreck' && action.room !== undefined) || (action.type === 'mine' && !action.start && !action.stop);
    const question = asks ? nextQuestion() : null;
    if (question) {
      const outcome = await ask(question, title, why, async (value, ms) => {
        const r = await flush([{ ...action, ask: { slot: question.slot, value, ms } }]);
        const v = finish(r);
        if (!v) throw new Error(r.ok ? 'Something went wrong.' : r.message);
        reply = v;
        const a = v.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') reply = finish(await flush([action]));
    } else reply = finish(await flush([action]));
    const v = reply as MoveReply | null;
    const w = v?.wreck;
    if (w) {
      const room = WRECK_ROOMS[w.room].name;
      const l = w.loot;
      const found = !w.right ? (w.robot ? `🤖 A robot woke up and zapped you (-${ROBOT_ZAP} hull)! You found nothing.` : `You found nothing in the ${room}.`)
        : w.relic ? `🗿 A relic: ${RELICS.find((r) => r.id === w.relic)?.name}! It goes on your Relic shelf.`
        : w.pet ? `🐾 A ship pet was hiding in the ${room}!`
        : l?.kind === 'goods' ? `📦 ${l.qty} ${GOODS[l.good]}!` : l?.kind === 'credits' ? `💰 ${cr(l.amount)}!` : l?.kind === 'fuel' ? '⛽ Fuel: your tank is full!' : '';
      const robotOff = w.right && w.robot ? '🤖 A robot woke up, but your right answer switched it off. ' : '';
      if (w.over) setPhase({ k: 'after', title: 'Wreck searched 🛸', lines: [`${robotOff}${found}`] });
      else setNote(`${room}: ${robotOff}${found}`);
    }
    const m = v?.mine;
    if (m && action.type === 'mine' && !action.start) {
      const got = m.relic ? '💎 A Star diamond! It goes on your Relic shelf.' : m.ore ? `⛏️ ${m.ore} Ore!` : m.credits ? `💎 Crystals: ${cr(m.credits)}!` : '';
      if (m.over) setPhase({ k: 'after', title: m.right === false ? 'The drill jammed ⛏️' : 'Mining done ⛏️', lines: [got || 'You keep everything you dug up.', `You reached depth ${m.depth} of ${MINE_DEPTH}.`] });
      else setNote(got);
    }
    setBusy(false);
    lock.current = false;
  }

  /** A trade at the Pirate cove (A.5): no maths check, no discount. */
  async function coveTrade(plan: number[]): Promise<string | null> {
    if (!loaded || lock.current) return null;
    lock.current = true;
    setBusy(true);
    const r = await flush([{ type: 'coveTrade', plan }]);
    setBusy(false);
    lock.current = false;
    return r.ok ? null : r.message;
  }

  /** A Star navy patrol (A.3): run for it (a question helps) or pay the fine. */
  async function patrol(run: boolean) {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    let reply: MoveReply | null = null;
    const finish = (r: ApiResult<MoveReply>) => {
      settle(r);
      if (!r.ok) setNote(r.message);
      return r.ok ? r.value : null;
    };
    const question = run ? nextQuestion() : null;
    if (question) {
      const outcome = await ask(question, 'Full speed!', 'A right answer gives your engines a big boost.', async (value, ms) => {
        const r = await flush([{ type: 'patrol', run: true, ask: { slot: question.slot, value, ms } }]);
        const v = finish(r);
        if (!v) throw new Error(r.ok ? 'Something went wrong.' : r.message);
        reply = v;
        const a = v.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') reply = finish(await flush([{ type: 'patrol', run: true }]));
    } else reply = finish(await flush([{ type: 'patrol', run }]));
    const done = reply as MoveReply | null;
    if (done) {
      const c = done.customs;
      if (done.patrol?.escaped) setPhase({ k: 'after', title: 'You outran the Star navy! 💨', lines: ['The patrol ship falls behind. Your cargo is safe, this time.'] });
      else setPhase({ k: 'after', tip: 'customs', title: run ? 'Caught by the Star navy! 🚓' : 'Fine paid 🛃', lines: [c ? `They took ${c.taken} banned goods. Fine: ${cr(c.fine)}.` : '', 'Check what a planet bans on the star chart before you buy.'].filter(Boolean) });
    }
    setBusy(false);
    lock.current = false;
  }

  /** The Space Kraken (A.4): each right answer pries a tentacle off; or let it win and fly off. */
  async function kraken(letGo: boolean) {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    let reply: MoveReply | null = null;
    const finish = (r: ApiResult<MoveReply>) => {
      settle(r);
      if (!r.ok) setNote(r.message);
      return r.ok ? r.value : null;
    };
    const question = letGo ? null : nextQuestion();
    if (question) {
      const outcome = await ask(question, 'Pry a tentacle off!', 'A right answer pulls one tentacle off. A wrong one and it squeezes.', async (value, ms) => {
        const r = await flush([{ type: 'kraken', ask: { slot: question.slot, value, ms } }]);
        const v = finish(r);
        if (!v) throw new Error(r.ok ? 'Something went wrong.' : r.message);
        reply = v;
        const a = v.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') reply = finish(await flush([{ type: 'kraken' }]));
    } else reply = finish(await flush([{ type: 'kraken', ...(letGo ? { letGo: true } : {}) }]));
    const k = (reply as MoveReply | null)?.kraken;
    if (k?.over) {
      if (k.won) setPhase({ k: 'after', title: 'You tamed the Space Kraken! 🦑🎉', lines: ['Every tentacle is off. It swims away and leaves a shining Kraken pearl behind.', `Sell the pearl for ${cr(KRAKEN_PEARL)} on the Ship screen, or keep it.`] });
      else setPhase({ k: 'after', title: 'The Kraken let go', lines: ['It knocked your ship about and swam off. Nothing was taken.'] });
    } else if (k) setNote(k.right ? `🦑 A tentacle is off! ${k.left} to go.` : `🦑 Squeeze! It still has ${k.left} tentacles on.`);
    setBusy(false);
    lock.current = false;
  }

  /** An alien encounter (B.2): an answer (drones, mothership, abductor), running away, or a pick of the Mimic. */
  async function alien(move: { flee?: boolean; pick?: 0 | 1 }) {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    let reply: MoveReply | null = null;
    const finish = (r: ApiResult<MoveReply>) => {
      settle(r);
      if (!r.ok) setNote(r.message);
      return r.ok ? r.value : null;
    };
    const question = move.flee || move.pick !== undefined ? null : nextQuestion();
    if (question) {
      const outcome = await ask(question, 'Zap it!', 'A right answer is a hit. A wrong one and the aliens hit back.', async (value, ms) => {
        const r = await flush([{ type: 'alien', ask: { slot: question.slot, value, ms } }]);
        const v = finish(r);
        if (!v) throw new Error(r.ok ? 'Something went wrong.' : r.message);
        reply = v;
        const a = v.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
      if (outcome === 'skipped') reply = finish(await flush([{ type: 'alien' }]));
    } else reply = finish(await flush([{ type: 'alien', ...(move.flee ? { flee: true } : {}), ...(move.pick !== undefined ? { pick: move.pick } : {}) }]));
    const a = (reply as MoveReply | null)?.alien;
    if (a?.over) {
      const lost = a.lost && a.lost.qty > 0 ? `The saucer took ${a.lost.qty} ${GOODS[a.lost.good]}.` : 'It got nothing.';
      if (a.kind === 'mimic') setPhase({ k: 'after', title: a.caught ? 'You caught a Mimic! 👽' : 'The Mimic fooled you!', lines: [a.caught ? `It turns purple and wobbles off. The real trader gives you ${cr(a.credits ?? 0)} for spotting it.` : `It grabbed ${cr(a.credits ?? 0)} and zoomed away. Look for the odd thing next time.`] });
      else if (a.kind === 'abductor') setPhase({ k: 'after', title: a.won ? 'Pod saved! 🛸' : 'The Abductor got away', lines: [a.won ? `You broke free of the beam. Star navy pays ${cr(a.credits ?? 0)} for the saucer's flight data.` : lost] });
      else if (a.kind === 'convoy') setPhase({ k: 'after', title: a.won ? 'Refugees safe! 🚢🎉' : 'The convoy was scattered', lines: [a.won ? `${(reply as MoveReply | null)?.convoy?.ships ?? 0} refugee ships reached safety. They pay you ${cr(a.credits ?? 0)} and thank you on the news.` : 'No ships made it this time. Take another convoy from Haven-7.'] });
      else if (a.kind === 'hive' && a.won) {
        const v = reply as MoveReply | null;
        const at = v?.game.t.location ?? 0;
        setPhase({ k: 'after', title: v?.freed !== undefined ? `${galaxy?.planets[at].name ?? 'The planet'} is free! 🎉` : 'Shield panel broken! 💔', lines: v?.freed !== undefined ? [`The last panel fell and the Hive fled. Its people thank you with ${cr(a.credits ?? 0)}.`, 'Its market opens on your next visit. Build a defence grid here so the Hive can never take it back.'] : [`Bounty: ${cr(a.credits ?? 0)}. ${HIVE_PANELS - (v?.game.invasion?.panels?.[String(at)] ?? 0)} panels to go: come back another time for the next one.`] });
      } else if (a.kind === 'queen') setPhase({ k: 'after', title: a.won ? 'The Hive Queen is beaten! 👑🎉' : 'The Queen pulled back to rest', lines: a.won ? [`The galaxy is saved! The Resistance pays you ${cr(a.credits ?? 0)}, and you are now a ${DEFENDER_TITLE}.`, 'Now choose how the invasion ends, on the Trade screen: Peace or Victory.'] : ['Nothing is lost. Mend your ship and try again when you are ready.'] });
      else if (a.kind === 'raid') setPhase({ k: 'after', title: a.won ? 'Your system is safe! 🌟' : 'The raiders flew off', lines: [a.won ? `Every raider is zapped. Your people thank you with ${cr(a.credits ?? 0)}.` : 'They did no harm this time. Build more tech in the Forge: each piece zaps a raider for you.'] });
      else if (a.kind === 'crystal') setPhase({ k: 'after', title: a.won ? 'Crystal walker shattered! 💎✨' : 'You flew around the crystal walker', lines: [a.won ? `It shatters into singing pieces. Bounty: ${cr(a.credits ?? 0)}.` : 'Your ship is a bit scratched, but it is safe.'] });
      else setPhase({ k: 'after', title: a.won ? (a.kind === 'mothership' ? 'Mothership driven off! 👾🎉' : 'Swarm zapped! 👾🎉') : 'The aliens flew off', lines: [a.won ? `Every drone is zapped. Bounty: ${cr(a.credits ?? 0)}.` : 'Your ship is a bit scorched, but it is safe.'] });
      const got = (reply as MoveReply | null)?.parts;
      if (got?.some((n) => n > 0)) setNote(`🔧 Alien parts picked up: ${ALIEN_PARTS.map((p, i) => (got[i] ? `${got[i]} ${p.emoji} ${p.name}` : '')).filter(Boolean).join(', ')}. Build alien tech at Haven-7 in the Rift.`);
    } else if (a && a.kind === 'queen') setNote(a.right ? (a.phase !== undefined && a.left === QUEEN_PHASES[a.phase]?.hits ? `💥 Phase cleared! Now: ${QUEEN_PHASES[a.phase].emoji} ${QUEEN_PHASES[a.phase].name}.` : `💥 Hit! ${a.left} more in this phase.`) : '👑 The Queen strikes back! Your hull took a hit.');
    else if (a) setNote(a.right ? (a.kind === 'abductor' ? `🛸 Thrusters! ${a.left} more to break free.` : a.kind === 'crystal' ? `💎 Crack! ${a.left} more to shatter it.` : `👾 Zap! ${a.left} left.`) : a.kind === 'abductor' ? '🛸 The beam pulls harder!' : '👾 Ouch! They stung the hull.');
    setBusy(false);
    lock.current = false;
  }

  /** Zap the Watcher probe following the ship (B.2). */
  async function zapProbe() {
    if (!loaded || lock.current) return;
    lock.current = true;
    setBusy(true);
    const question = nextQuestion();
    let zapped = false;
    if (question) {
      await ask(question, 'Zap the probe!', 'A right answer destroys it. Otherwise try again before it calls its mothership.', async (value, ms) => {
        const r = settle(await flush([{ type: 'probe', ask: { slot: question.slot, value, ms } }]));
        if (!r.ok) throw new Error(r.message);
        zapped = r.value.probe?.zapped === true;
        const a = r.value.answers[0];
        return { right: a?.right === true, answer: a?.answer ?? 0, end: a?.end };
      });
    } else {
      const r = settle(await flush([{ type: 'probe' }]));
      zapped = r.ok && r.value.probe?.zapped === true;
    }
    setNote(zapped ? '💥 Probe destroyed! No mothership this time.' : '📡 Missed! The probe is still following you.');
    setBusy(false);
    lock.current = false;
  }

  async function buyMoon() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    const r = await flush([{ type: 'moon' }]);
    if (r.ok) setPhase({ k: 'moon' });
    else setNote(r.message);
    setBusy(false);
    lock.current = false;
  }

  /** Quest moves go to the server at once (they can pay a reward), with any quiet moves waiting. */
  async function questMove(actions: Action[]) {
    if (lock.current || !actions.length) return;
    lock.current = true;
    setBusy(true);
    const wasJob = jobIndex(game?.quests?.open) !== null;
    const raceBefore = game?.quests?.open === 'zip' ? game.quests.done : null;
    const r = await flush(actions);
    const a = actions[actions.length - 1];
    // The Comet Cup's painted moments: the start lamps, the checkpoint whoosh, the finish line.
    if (r.ok && raceBefore) {
      const after = r.value.game.quests;
      const ticked = (i: number) => !raceBefore.includes(i) && after?.open === 'zip' && after.done.includes(i);
      if (r.value.quest?.finished === 'zip') setRaceFx('finish');
      else if (ticked(1)) setRaceFx('checkpoint');
      else if (ticked(0)) setRaceFx('start');
    }
    if (!r.ok) setNote(r.message);
    else if (a?.type === 'quest-fight' && r.value.game.pending?.kind === 'fight') void chargeUp(r.value.game);
    // The reward is the server's: the last two pages play, then the Quest complete moment shows what it paid.
    else if (r.value.quest) {
      const { finished: id, reward, points } = r.value.quest;
      // Points only count in the real game (the try-out has no hub).
      const shownPoints = onServer ? points : 0;
      if (questStoryPart(id, 'end')) setQuestStory({ id, part: 'end', reward, points: shownPoints });
      else setPhase({ k: 'quest', id, reward, points: shownPoints });
    }
    // A daily job (Q.6): a short thank-you line with the pay, no story or moment.
    else if (r.value.job) setNote(`📦 Job done! +${r.value.job.reward.toLocaleString('en-NZ')} credits from the Star Post.`);
    else if (a.type === 'quest-fight') setFightLog(['They are coming right at you!']);
    else if (a.type === 'quest-pickup' && galaxy && r.value.game.quests?.open === 'hoot' && r.value.game.quests.done.includes(a.step)) {
      const open = openQuestOf(galaxy, r.value.game.quests);
      const line = open ? witnessLine(galaxy, open.quest, open.planets, a.step) : null;
      setNote(line ? `🗣️ The witness says: “${line}”` : 'Done! ✓ Ticked off on the Quests screen.');
    } else if (r.value.crates?.loaded) setNote(`📦 ${r.value.crates.loaded} crates loaded for Ma Burrow. Fly them to the new home and unload.`);
    else if (r.value.crates?.unloaded !== undefined) setNote(r.value.game.quests?.done.includes(0) ? '📦 Every crate is moved! Tell Ma Burrow.' : `📦 ${r.value.crates.unloaded} crates unloaded. Go back for more!`);
    else {
      const job = a.type === 'quest-take' ? jobIndex(a.id) !== null : wasJob;
      if (a.type === 'quest-take' && !job && questStoryPart(a.id, 'start')) setQuestStory({ id: a.id, part: 'start' });
      const what = job ? 'Job' : 'Quest';
      setNote(a.type === 'quest-take' ? `${what} taken! Gold rings on the star chart show where to go.` : a.type === 'quest-drop' ? `${what} dropped. You can take it again any time${job ? ' today' : ''}.` : 'Done! ✓ Ticked off on the Quests screen.');
    }
    setBusy(false);
    lock.current = false;
  }

  // Quest steps that can be done right here (the landing card), checked with the server's own rules.
  const questHere = useMemo(
    () => (galaxy && game && settings && loaded && game.quests?.open && !game.pending ? doableHere(galaxy, loaded.galaxySeed, game, settings) : { actions: [], steps: [] }),
    [galaxy, game], // eslint-disable-line react-hooks/exhaustive-deps
  );
  /** Show me on Lumi's trail: the step's planet is shown (gold ring and name) and lit up on the star chart. */
  const reveal = useCallback(
    (index: number) => {
      if (!galaxy || !t || !openId) return;
      setRevealed((r) => ({ quest: openId, steps: [...new Set([...(r.quest === openId ? r.steps : []), index])] }));
      const planet = openQuestView(galaxy, t, game?.quests)?.steps[index]?.planet;
      if (planet !== undefined) showOnMap(planet);
    },
    [galaxy, t, openId, game?.quests, showOnMap],
  );
  const questMap = useMemo(
    () => (galaxy && t && game?.quests?.open ? { marks: questPlanetMarks(galaxy, t, game.quests, trailShown), stop: nextStop(galaxy, t, game.quests, trailShown), onReveal: reveal, job: jobIndex(game.quests.open) !== null, trail: openQuestOf(galaxy, game.quests) ? trailName(openQuestOf(galaxy, game.quests)!.quest) : undefined } : null),
    [galaxy, t, game?.quests, trailShown, reveal],
  );
  const questPirate = galaxy && game ? pirateHere(galaxy, game) : null;
  const questWaiting = galaxy && t && game?.quests?.open && !game.pending ? waitingHere(galaxy, t, game.quests, questHere.steps, trailShown) : [];
  const questClue = galaxy && t && game?.quests?.open ? clueNow(galaxy, t, game.quests) : null;
  const openQuest = galaxy && game?.quests?.open ? openQuestOf(galaxy, game.quests)?.quest ?? null : null;

  const showFlight = !!flight && bolt && phase.k === 'planet' && !pending && !asking;

  // First-time tips (section 4): the first one that fits now and hasn't been seen shows, and is remembered at once, so it
  // shows only once. It stays until closed or until the moment passes. On the planet they wait for First Flight's bubble.
  const moment: TipMoment = {
    // Vex's quest fights (gentle) skip the pirate tip: it says they take cargo, which they don't. The fight says so itself.
    pending: phase.k === 'planet' && pending && !(pending.kind === 'fight' && pending.fight.gentle) ? (pending.kind === 'deal' || pending.kind === 'patrol' ? 'deal' : pending.kind === 'kraken' || pending.kind === 'wreck' || pending.kind === 'mine' || pending.kind === 'alien' ? 'fight' : pending.kind) : null,
    armed: t ? (pending?.kind === 'fight' ? fightPower(t, pending.fight) : laserPower(t)) > 0 : false,
    after: phase.k === 'after' ? phase.tip ?? null : null,
    planet: phase.k === 'planet' && !pending && !flight,
    tab,
    shipyard: galaxy && t ? hasShipyard(galaxy, t) : false,
    loans: loaded?.settings.loans ?? false,
    hasNews: news.length > 0,
    jumpsLeft: loaded?.settings.unlimited ? 1 : t?.jumpsLeft ?? 1,
    welcome,
  };
  const fitting = tipsFor(moment);
  const fitKey = fitting.join(',');
  const candidate = bolt ? nextTip(moment, coach.tips) : null;
  useEffect(() => {
    if (tip) {
      if (!fitting.includes(tip.id) || !bolt) setTip(null);
      return;
    }
    if (!candidate) return;
    setTip({ id: candidate, stop: 0 });
    if (candidate === 'newday') setWelcome(false);
    else remember((m) => (m.tips.includes(candidate) ? m : { ...m, tips: [...m.tips, candidate] }));
  }, [fitKey, candidate, tip, bolt]); // eslint-disable-line react-hooks/exhaustive-deps
  const stops = tip && galaxy && t && loaded ? tipStops(tip.id, { galaxy, t, jumpsPerDay: loaded.settings.jumpsPerDay, news, forge: forgeOn }) : [];
  const tipStop = tip ? stops[tip.stop] ?? null : null;
  const closeTip = useCallback(() => setTip(null), []);
  // A junk run or dogfight on screen (F.1, F.3): the scene fills the panel side. It starts once Bolt's tip is closed.
  const flying = phase.k === 'planet' && !autopilot && (pending?.kind === 'junk' || (pending?.kind === 'fight' && pending.fight.round === 0 && !charging));
  const tipCard = tip && tipStop && !asking
    ? <TipCard stop={tipStop} n={tip.stop} of={stops.length} inline={phase.k !== 'planet' || !!pending} onNext={() => setTip({ ...tip, stop: tip.stop + 1 })} onClose={closeTip} />
    : null;

  // Keep First Flight's thing (or the tip's) lit while its step lasts, and move Bolt's bubble to the top if it would cover it.
  const flightTarget = showFlight ? flight?.target : undefined;
  const litTarget = flightTarget ?? (tipCard ? tipStop?.target : undefined);
  useEffect(() => {
    const el = holdLight(root.current, litTarget);
    if (!el || !flightTarget) return setBubbleTop(false);
    el.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    const box = el.getBoundingClientRect();
    setBubbleTop(box.bottom > window.innerHeight * 0.62 && box.top > 160);
  }, [litTarget, flightTarget, tab, flight?.id, pending?.kind]);
  useEffect(() => {
    if (tipCard && !flightTarget && litTarget) root.current?.querySelector(`[data-coach="${litTarget}"]`)?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [litTarget]); // eslint-disable-line react-hooks/exhaustive-deps
  // "Show me": the market first opens the step that has the button (Sell all is on 1, Buy max on 2), then it lights up.
  const [shown, setShown] = useState<{ target: string; n: number } | null>(null);
  const showMe = useCallback((target: string) => setShown((s) => ({ target, n: (s?.n ?? 0) + 1 })), []);
  const closeHelp = useCallback(() => {
    setHelpOpen(false);
    helpButton.current?.focus();
  }, []);
  // The first-time tips already shown, to read again in the help panel ("borrow" is only a "Sure?").
  const tipsAgain = galaxy && t && loaded && helpOpen
    ? coach.tips.filter((id): id is TipId => id !== 'borrow' && TIP_IDS.includes(id as TipId)).map((id) => tipStops(id, { galaxy, t, jumpsPerDay: loaded.settings.jumpsPerDay, news, forge: forgeOn }).map((s) => s.say).join(' '))
    : [];
  useEffect(() => {
    if (shown) lightUp(root.current, shown.target, lessMotion);
  }, [shown]); // eslint-disable-line react-hooks/exhaustive-deps
  const marketWant = litTarget ?? (shown ? `${shown.target}#${shown.n}` : undefined);

  // Bolt's suggestions on the Ship tab and in the bank (5.2, 5.7).
  const upgrade = galaxy && t ? nextUpgrade(galaxy, t, trips) : null;
  const gain = upgrade && galaxy && t ? upgradeGain(galaxy, t, upgrade, allLines) : null;
  const suggest = upgrade && bolt ? { target: upgrade.target, why: upgrade.kind === 'pod' ? `${gain ?? upgrade.why}` : `${upgrade.why}${gain ? ` ${gain}.` : ''}` } : null;

  const marketRun = t && marketPlan?.some((n) => n !== 0) ? runPlan(t, marketPlan) : null;
  const marketAfter = marketRun?.ok ? marketRun.out.state : null;
  const playing = phase.k !== 'title';
  const panelBusy = busy || asking || phase.k === 'warp';
  // A junk run's gates: the question and the numbers on its arches for each gate, slot by slot from the next question.
  const runGates = useMemo(() => {
    if (!loaded || !game || game.pending?.kind !== 'junk') return [];
    const start = game.asked - (game.pending.rights?.length ?? 0);
    const out: { question: NonNullable<ReturnType<typeof questionAt>>; options: number[] }[] = [];
    for (let i = 0; i < 3; i++) {
      const g = gates.find((x) => x.slot === start + i);
      const q = loaded.questions[start + i];
      if (!g || !q) break;
      out.push({ question: g.question ?? q, options: g.options });
    }
    return out;
  }, [loaded?.questions, gates, game?.pending?.kind, t?.jumpNo]); // eslint-disable-line react-hooks/exhaustive-deps
  const opening = useStoryOnce(OPENING.id, phase.k === 'title' && !!game && !loaded?.seasonChoice);
  const storyOpen = opening.open || storyAgain || !!questStory;
  const questBook = questStory ? questStoryPart(questStory.id, questStory.part) : null;
  useTraderKeys(root, !asking && !picking && !problem && !storyOpen);
  const tabs: [Tab, string][] = [['trade', 'Trade'], ['ship', 'Ship'], ['bank', 'Bank'], ['map', 'Star chart'], ['quests', openQuest ? '⭐ Quests' : 'Quests'], ['bounties', '🏴‍☠️ Bounties'], ...(forgeOn ? [['forge', '🌟 Forge'], ['gallery', '🌌 Gallery']] as [Tab, string][] : [])];
  const riftHere = game?.invasion?.rift !== undefined ? RIFT_PLANETS[game.invasion.rift] : null;
  const label = here && t && galaxy ? `${here.name}, a ${GOVERNMENTS[here.government].name.toLowerCase()} world. Your ${SHIPS[t.ship].name} is in orbit.` : 'Star Trader';

  return (
    <div ref={root} className={`st-root ${lessMotion ? 'st-root--still' : ''} ${invaded(game?.invasion) ? 'st-root--invaded' : ''}`} data-phase={pending?.kind === 'fight' ? 'fight' : phase.k} data-fly={flying ? '' : undefined}>
      <SpaceCanvas ref={view} scene={scene as Scene} lessMotion={lessMotion} simple={prefs.simple} label={label} />
      {problem ? (
        <Problem problem={problem} onRetry={() => void reload()} onExit={onExit} />
      ) : loaded?.seasonChoice ? (
        <SeasonChoice choice={loaded.seasonChoice} bolt={level !== 'off'} onPick={chooseSeason} onExit={onExit} />
      ) : !loaded || !game || !t || !here || !galaxy || !settings ? (
        <div className="st-title"><div className="st-title__box" role="status"><h1 className="st-title__h">Star Trader</h1><p className="st-title__p">Getting your ship ready…</p></div></div>
      ) : phase.k === 'title' ? (
        <Title
          heading={heading}
          prefs={prefs}
          lessMotion={lessMotion}
          onPrefs={(p) => {
            setPrefs(p);
            savePrefs(p);
          }}
          onStart={() => setPhase({ k: 'planet' })}
          firstTime={coach.flight === null && jumpsMade === 0 && bolt}
          level={level}
          onLevel={(l) => remember((m) => ({ ...m, level: l }))}
          onExit={onExit}
          onStory={() => setStoryAgain(true)}
        />
      ) : (
        <>
          <Hud goal={forgeOn ? goalOf(design, t.credits, t.moon) : null} t={t} holdAfter={tab === 'trade' && marketAfter ? usedHolds(marketAfter) : null} jumpsPerDay={loaded.settings.jumpsPerDay} unlimited={loaded.settings.unlimited === true} planet={riftHere ? `${riftHere.emoji} ${riftHere.name}` : `${here.name} ${coordText(here)}`} government={riftHere ? 'In the Rift' : GOVERNMENTS[here.government].name} onExit={onExit} help={helpButton} helpOpen={helpOpen} onHelp={() => (helpOpen ? closeHelp() : setHelpOpen(true))} captain={game?.captain} onCaptain={phase.k === 'planet' && !pending ? () => setPicking(true) : undefined} rank={game ? rankOf(game) : 0} pet={game?.pet} />
          {phase.k === 'planet' && !pending && tab === 'trade' && (
            // On a wide screen the hold sits over the planet, on the right (the market's own copy is hidden by CSS).
            <div className="st-holdside">
              <HoldView t={t} after={marketAfter} galaxy={galaxy} pushes={pushes} onShowMap={showOnMap} want={marketWant} quest={questCargoNames(galaxy, game.quests, t)} />
            </div>
          )}
          <div className={`st-main ${phase.k === 'planet' && !pending && (tab === 'map' || tab === 'forge' || tab === 'gallery') ? 'st-main--wide' : ''} ${phase.k === 'planet' && !pending && tab === 'forge' ? 'st-main--forge' : ''} ${phase.k === 'planet' && !pending && tab === 'map' ? 'st-main--map' : ''}`}>
            {phase.k === 'planet' && !pending && (
              <>
                <div role="tablist" aria-label="Where to go on the planet" className="st-tabs">
                  {tabs.map(([id, text]) => (
                    <button key={id} type="button" role="tab" aria-selected={tab === id} className={`st-tab ${tab === id ? 'st-tab--on' : ''}`} data-coach={`tab-${id}`} onClick={() => setTab(id)}>
                      {text}
                    </button>
                  ))}
                </div>
                {tipCard ?? (step && !flight && bolt && !riftHere && <CoachBar step={step} onShow={showMe} />)}
                <div className="st-focus" ref={heading} tabIndex={-1} aria-label={`${tabs.find((x) => x[0] === tab)?.[1]} screen`} />
                {tab === 'trade' && openQuest && questHere.steps.length > 0 && <QuestLanding quest={openQuest} steps={questHere.steps} busy={panelBusy} onDo={() => void questMove(questHere.actions)} />}
                {tab === 'trade' && openQuest && questWaiting.length > 0 && <QuestWaiting quest={openQuest} items={questWaiting} onNext={questMap?.stop && questMap.stop.planet !== t.location ? () => showOnMap(questMap.stop!.planet) : undefined} />}
                {tab === 'trade' && openQuest && questPirate && <QuestPirate quest={openQuest} busy={panelBusy} onFight={() => void questMove([{ type: 'quest-fight', step: questPirate.index }])} />}
                {tab === 'trade' && openQuest && questClue && !questHere.steps.length && questClue.step.planet !== t.location && <QuestClue quest={openQuest} text={questClue.text} onReveal={() => reveal(questClue.step.index)} />}
                {tab === 'quests' && <QuestsPanel galaxy={galaxy} t={t} quests={game.quests} keepsakes={keepsakes} allQuests={settings.allQuests === true} busy={panelBusy} showXY={level !== 'off'} shown={trailShown} onReveal={reveal} onQuest={(a) => void questMove(a)} onTab={setTab} onShowMap={showOnMap} onStory={(id, part) => setQuestStory({ id, part })} />}
                {tab === 'bounties' && <BountyBoard galaxy={galaxy} seed={loaded.galaxySeed} day={t.day} bounties={game.bounties} showXY={level !== 'off'} onShowMap={showOnMap} cutlass={cutlassReady(galaxy, game) || featOf(game, 'cutlass') > 0 ? { planet: cutlassPlanet(galaxy), beaten: featOf(game, 'cutlass') > 0 } : null} />}
                {tab === 'trade' && <EventsStrip galaxy={galaxy} game={game} onShowMap={showOnMap} />}
                {tab === 'trade' && <InvasionStrip galaxy={galaxy} invasion={game.invasion} here={t.location} day={t.day} onEnding={(pick) => { if (act({ type: 'ending', pick }, `${ENDINGS[pick].emoji} You chose ${ENDINGS[pick].name}.`)) setEnding(pick); }} onDefend={() => act({ type: 'defend' }, '👾 Raiders incoming! Zap them to save your system.')} credits={t.credits} onShowMap={showOnMap} busy={panelBusy} onZapProbe={() => void zapProbe()} onGrid={() => act({ type: 'grid' }, '🛡️ Your defence grid is up! The Hive can never take this planet back.')} />}
                {tab === 'trade' && !inRift(game.invasion) && <RiftGalaxyCard galaxy={galaxy} inv={game.invasion} t={t} busy={panelBusy} onAct={act} />}
                {tab === 'trade' && !inRift(game.invasion) && <GiftsBox api={api} game={game} busy={panelBusy} onAct={act} />}
                {tab === 'trade' && game.visitors ? (
                  <p className="st-note st-visitors">🔭 {game.visitors.people} tourists visited your star system this morning and paid {game.visitors.credits.toLocaleString('en-NZ')} credits to see it.</p>
                ) : null}
                {tab === 'trade' && canMine(galaxy, t.location) && rankOf(game) >= WRECK_RANK && !(game.mined?.day === t.day && game.mined.planets.includes(t.location)) && (
                  <div className="st-wormcard">
                    <span>⛏️ This planet has an asteroid mine. Drill for Ore, crystals and maybe a Star diamond! (Once a day.)</span>
                    <button type="button" className="st-btn st-btn--small" disabled={panelBusy} onClick={() => void salvage({ type: 'mine', start: true }, '', '')}>Start mining</button>
                  </div>
                )}
                {tab === 'trade' && wormholeTwin(galaxy, t.day, t.location) !== null && (rankOf(game) >= A3_RANK || coveOpen(game)) && (
                  <div className="st-wormcard">
                    <span>🌀 A wormhole! It goes to <strong>{galaxy.planets[wormholeTwin(galaxy, t.day, t.location)!].name}</strong>. It uses a jump but no fuel, and nothing can stop you on the way. (Wormholes move every week.)</span>
                    <button type="button" className="st-btn st-btn--small" disabled={panelBusy || (t.jumpsLeft < 1 && !settings.unlimited)} onClick={() => act({ type: 'wormhole' }, `Whoosh! Through the wormhole to ${galaxy.planets[wormholeTwin(galaxy, t.day, t.location)!].name}.`)}>Go through</button>
                  </div>
                )}
                {tab === 'trade' && coveOpen(game) && t.location === covePlanet(galaxy) && (
                  <div className="st-covecard">
                    <p>🏴‍☠️ <strong>The Pirate cove.</strong> You know the password! The cove buys and sells everything, even banned goods, and there are no customs here. Prices swing a lot every day.</p>
                    <button type="button" className="st-btn st-btn--small" onClick={() => setCoveOpen((o) => !o)}>{coveShown ? 'Back to the normal market' : 'Trade at the cove'}</button>
                  </div>
                )}
                {tab === 'trade' && coveShown && coveOpen(game) && t.location === covePlanet(galaxy) ? (
                  <TradePanel galaxy={galaxy} t={{ ...t, market: coveMarket(galaxy, t.day, game.cove?.day === t.day ? game.cove.bought : []) }} busy={panelBusy} level="off" onTrade={coveTrade} />
                ) : tab === 'trade' && inRift(game.invasion) ? (
                  <RiftPanel inv={game.invasion!} t={t} drones={featOf(game, 'drones_zapped')} busy={panelBusy} onAct={act} onQueen={() => act({ type: 'queen' }, '👑 Your alien tech parts the shield... The Hive Queen rises to meet you!')} />
                ) : tab === 'trade' && <TradePanel galaxy={galaxy} t={t} busy={panelBusy} news={news} pushes={pushes} want={marketWant} level={level} quest={questCargoNames(galaxy, game.quests, t)} onTrade={doTrade} onPlan={setMarketPlan} onShowMap={showOnMap} />}
                {tab === 'ship' && <ShipPanel galaxy={galaxy} t={t} busy={panelBusy} suggest={suggest} askFirst={level === 'some'} forge={forgeOn} onForge={() => setTab('forge')} onAct={act} onMoon={() => void buyMoon()} captain={game?.captain} onCaptain={() => setPicking(true)} />}
                {tab === 'ship' && <section className="st-panel"><CrewSection galaxy={galaxy} game={game} busy={panelBusy} onAct={act} /></section>}
                {tab === 'forge' && forgeOn && <Forge saved={savedSystem} draft={design} alienPack={arrived(game?.invasion)} credits={t.credits} ownsMoon={t.moon} busy={panelBusy} lessMotion={lessMotion} level={level} typing={loaded.settings.forgeTyping !== false} onDraft={setDraft} onPlan={planForge} onApply={applyForge} onPicture={savePicture} />}
                {tab === 'gallery' && forgeOn && <Gallery api={api} lessMotion={lessMotion} />}
                {tab === 'bank' && (
                  <BankPanel
                    t={t}
                    busy={panelBusy}
                    loans={settings.loans}
                    onAct={act}
                    sure={!bolt || coach.tips.includes('borrow') ? undefined : (n) => borrowSure(t, n)}
                    onSure={() => remember((m) => (m.tips.includes('borrow') ? m : { ...m, tips: [...m.tips, 'borrow'] }))}
                    askFirst={level === 'some'}
                    bolt={bolt && loanNotNeeded(t, trips) ? "You can already fill your hold with the best buy here. You don't need a loan right now." : null}
                  />
                )}
                {tab === 'map' && <MapPanel galaxy={galaxy} t={t} busy={panelBusy} focus={mapFocus} news={news} pushes={pushes} guide={showFlight ? flight?.guide ?? null : null} level={level} unlimited={settings.unlimited} quest={questMap} onAim={setAimed} onJump={(d) => void jump(d)} onRefuel={(units) => act({ type: 'refuel', units }, 'Fuel bought.')} frontier={rankOf(game) >= A3_RANK || coveOpen(game) ? { visited: game.visited ?? [], cove: coveOpen(game) ? covePlanet(galaxy) : null, signal: game.invasion && !decoded(game.invasion) ? decodeTarget(galaxy, game.invasion.step) : null, occupied: occupiedPlanets(galaxy).filter((p) => isOccupied(galaxy, game.invasion, p)), grids: game.invasion?.grids ?? [] } : null} />}
                {arrival && <ArrivalScene onClose={() => setArrival(false)} />}
                {ending && <EndingScene pick={ending} onClose={() => setEnding(null)} />}
                {cheer && (
                  <p className="st-note st-note--float st-cheer" role="status">
                    {cheer} <button type="button" className="st-btn st-btn--small" onClick={() => setCheer(null)} aria-label="Close">✕</button>
                  </p>
                )}
                {note && <p className="st-note st-note--float" role="status">{note}</p>}
                {t.jumpsLeft < 1 && !settings.unlimited && <p className="st-note st-note--float">That is all your jumps for today. You can still trade here. Come back tomorrow!</p>}
              </>
            )}
            {phase.k === 'warp' && <div className="st-warp" role="status">Jumping…</div>}
            {(phase.k === 'after' || (phase.k === 'planet' && pending)) && tipCard}
            {phase.k === 'planet' && pending?.kind === 'junk' && tipCard && !autopilot ? null : phase.k === 'planet' && pending?.kind === 'junk' && (autopilot || !t ? (
              <JunkPanel busy={panelBusy} onSteer={() => void steer()} onFly={autopilot && !pending.rights?.length ? () => setAutopilot(false) : undefined} />
            ) : (
              <div className="stb-stage">
                <JunkRun
                  key={`junk-${t.jumpNo}`}
                  plan={junkRun(junkSeed(t), t.ship, settings?.maths === true)}
                  ship={t.ship}
                  gates={runGates}
                  reducedMotion={lessMotion}
                  sound={soundOn}
                  onGate={junkGate}
                  onDone={(res) => void junkDone(res)}
                  onBolt={() => setAutopilot(true)}
                />
              </div>
            ))}
            {phase.k === 'planet' && pending?.kind === 'wreck' && <WreckPanel searched={pending.searched} busy={panelBusy} onRoom={(room) => void salvage({ type: 'wreck', room }, `Searching the ${WRECK_ROOMS[room].name}`, 'A right answer finds what is there.')} onLeave={() => void salvage({ type: 'wreck', leave: true }, '', '')} />}
            {phase.k === 'planet' && pending?.kind === 'mine' && <MinePanel depth={pending.depth} busy={panelBusy} onDrill={() => void salvage({ type: 'mine' }, 'Drilling deeper', 'A right answer drills deeper. Wrong jams the drill.')} onStop={() => void salvage({ type: 'mine', stop: true }, '', '')} />}
            {phase.k === 'planet' && (pending?.kind === 'patrol' || (pending?.kind === 'fight' && pending.fight.round === 0 && !pending.fight.gentle && pending.quest === undefined && !pending.fight.boss)) && (t.specials ?? []).includes('cloak') && t.cloakDay !== t.day && (
              <div className="st-wormcard"><span>🫥 Your Cloaking device is charged. Slip past unseen? (Once a day.)</span><button type="button" className="st-btn st-btn--small" disabled={panelBusy} onClick={() => act({ type: 'cloak' }, '🫥 You slipped past unseen!')}>Cloak!</button></div>
            )}
            {phase.k === 'planet' && pending?.kind === 'alien' && <AlienPanel alien={pending} busy={panelBusy} sonic={!!game.invasion?.sonic} hive={pending.alien === 'hive' && pending.planet !== undefined ? { name: galaxy.planets[pending.planet].name, panels: game.invasion?.panels?.[String(pending.planet)] ?? 0 } : undefined} onAnswer={() => void alien({})} onFlee={() => void alien({ flee: true })} onPick={(n) => void alien({ pick: n })} />}
            {phase.k === 'planet' && pending?.kind === 'kraken' && <KrakenPanel left={pending.left} tries={pending.tries} busy={panelBusy} onPry={() => void kraken(false)} onLetGo={() => void kraken(true)} />}
            {phase.k === 'planet' && pending?.kind === 'patrol' && <PatrolPanel banned={pending.banned} t={t} busy={panelBusy} maths={settings.maths} onRun={() => void patrol(true)} onPay={() => void patrol(false)} />}
            {phase.k === 'planet' && pending?.kind === 'deal' && <DealPanel key={`${t.jumpNo}`} offer={pending.offer} here={t} busy={panelBusy} level={level} hideVerdict={coach.deals >= 3 || level === 'some'} onAccept={() => void deal(true)} onDecline={() => void deal(false)} />}
            {phase.k === 'planet' && pending?.kind === 'fight' && pending.quest !== undefined && openQuest?.steps[pending.quest]?.tier === 2 && <BossBanner still={lessMotion} />}
            {phase.k === 'planet' && pending?.kind === 'fight' && charging && <div className="st-warp" role="status">⚡ Charging the lasers…</div>}
            {phase.k === 'planet' && pending?.kind === 'fight' && !charging && !(flying && tipCard) && (autopilot || pending.fight.round > 0 ? (
              <FightPanel t={t} fight={pending.fight} tier={pending.tier} quest={pending.quest !== undefined && openQuest ? questFightWords(openQuest) : undefined} advice={bolt ? fightAdvice(t, pending.fight) : null} askFirst={level === 'some'} log={fightLog.length ? fightLog : ['They are coming right at you!']} busy={fightBusy || asking} slow={lessMotion} bolt={level === 'lots'} onAct={(m, perfect) => void fightAct(m, perfect)} onItem={(i) => void fightItem(i)} onFly={pending.fight.round === 0 ? () => setAutopilot(false) : undefined} />
            ) : (
              <div className="stb-stage">
                <Dogfight
                  key={`fight-${pending.fight.seed}`}
                  plan={dogfightPlan(t, pending.fight)}
                  fight={settings?.maths ? pending.fight : { ...pending.fight, bank: Array.from({ length: bankSize(t) }, () => 100) }}
                  ship={t.ship}
                  shipHullMax={SHIPS[t.ship].hull}
                  shieldMax={t.shields.length ? shieldPowerOf(t) : 0}
                  items={(['missile', 'emp', 'decoy'] as const).filter((i) => (t.specials ?? []).includes(i) && !(pending.fight.used ?? []).includes(i))}
                  chase={(boosted) => chasePlan(pending.fight.seed, t.ship, pending.tier, boosted)}
                  reducedMotion={lessMotion}
                  sound={soundOn}
                  pirateName={pending.fight.boss === 'rustbeard' ? 'Rust-Beard' : pending.fight.boss === 'cutlass' ? 'Queen Cutlass' : wantedById(pending.fight.wanted)?.name ?? pirateName(pending.tier, pending.fight.style)}
                  askCharge={fightPower(t, pending.fight) > 0 ? topUp : null}
                  askBoost={boost}
                  onDone={(report) => void liveDone(report)}
                  onBolt={() => setAutopilot(true)}
                />
              </div>
            ))}
            {phase.k === 'after' && <SummaryPanel title={phase.title} lines={phase.lines} button="Carry on" onDone={() => { setTab('trade'); setPhase({ k: 'planet' }); }} />}
            {phase.k === 'quest' && questById(phase.id) && (
              <QuestDone quest={questById(phase.id)!} reward={phase.reward} points={phase.points} master={FIRST_SET.includes(phase.id) && FIRST_SET.every((id) => keepsakes.includes(id)) && !(loaded?.questLog ?? []).includes(phase.id)} legend={!HERO_SET.includes(phase.id) && !ACE_SET.includes(phase.id) && QUESTS.filter((c) => !HERO_SET.includes(c.id) && !ACE_SET.includes(c.id)).every((c) => keepsakes.includes(c.id)) && !(loaded?.questLog ?? []).includes(phase.id)} hero={HERO_SET.includes(phase.id) && FIFTEEN.every((id) => keepsakes.includes(id)) && !(loaded?.questLog ?? []).includes(phase.id)} ace={ACE_SET.includes(phase.id) && QUESTS.every((c) => keepsakes.includes(c.id)) && !(loaded?.questLog ?? []).includes(phase.id)} still={lessMotion} next={QUESTS.find((c) => !game.quests?.finished.includes(c.id)) ?? null} onDone={() => setPhase({ k: 'planet' })} />
            )}
            {phase.k === 'moon' && (
              <SummaryPanel
                title="You own a moon! 🌙"
                lines={[`You saved up ${cr(MOON_PRICE)} and bought your very own moon. Congratulations, Star Trader!`, 'Your name goes on the Moon Owners list.']}
                button="Keep trading"
                onDone={() => setPhase({ k: 'planet' })}
              />
            )}
          </div>
          {helpOpen && (
            <HelpPanel
              step={showFlight && flight ? { say: `First Flight, step ${flight.n}: ${flight.say}`, target: flight.target } : phase.k === 'planet' && !pending ? step : null}
              screen={phase.k === 'planet' ? (pending ? (pending.kind === 'deal' || pending.kind === 'patrol' ? 'deal' : pending.kind === 'kraken' || pending.kind === 'wreck' || pending.kind === 'mine' || pending.kind === 'alien' ? 'fight' : pending.kind) : tab) : 'other'}
              jumpsPerDay={loaded.settings.jumpsPerDay}
              tips={tipsAgain}
              level={level}
              picked={coach.level}
              onLevel={(l: HelpLevel | null) => remember((m) => ({ ...m, level: l }))}
              onShow={(target) => {
                setHelpOpen(false);
                showMe(target);
              }}
              onClose={closeHelp}
            />
          )}
          {picking && phase.k === 'planet' && !pending && (
            <CaptainPicker
              current={game?.captain}
              busy={panelBusy}
              onPick={(id) => {
                act({ type: 'captain', id }, 'Welcome aboard, Captain!');
                setPicking(false);
              }}
              onClose={() => setPicking(false)}
            />
          )}
          {extra && playing && <div className="st-tools">{extra({ reload: () => void reload() })}</div>}
        </>
      )}
      {showFlight && flight && !helpOpen && !picking && (
        <FlightBubble
          step={flight}
          top={bubbleTop}
          onAck={(id) => remember((m) => (id === 'profit' ? { ...m, flight: 'done', run: null } : m.run ? { ...m, run: { ...m.run, acks: [...m.run.acks, id] } } : m))}
          onShow={showMe}
          onSkip={() => remember((m) => ({ ...m, flight: 'skipped', run: null }))}
        />
      )}
      {raceFx && <RaceMoment kind={raceFx} still={lessMotion} onDone={() => setRaceFx(null)} />}
      {/* The Comet Cup's finish line plays first; its last two pages follow once it has gone (they share a painting). */}
      {questStory && questBook && !raceFx && (
        <StoryBook
          key={`${questStory.id}-${questStory.part}`}
          story={questBook}
          clips={questClips(questStory.id)}
          onClose={() => {
            const done = questStory;
            setQuestStory(null);
            if (done.reward !== undefined) setPhase({ k: 'quest', id: done.id, reward: done.reward, points: done.points });
            else if (done.part === 'start') setTab('quests');
          }}
          endLabel={questStory.part === 'start' ? "Let's go!" : questStory.reward !== undefined ? 'My reward' : 'The end'}
          className="st-storybook"
          corner={(page) => <QuestCorner id={questStory.id} title={questBook.title} page={page} />}
        />
      )}
      {storyOpen && !questStory && (
        <StoryBook
          story={OPENING}
          onClose={() => { opening.close(); setStoryAgain(false); }}
          endLabel="Let's fly!"
          className="st-storybook"
          corner={game?.captain ? <CaptainFace id={game.captain} size={72} /> : undefined}
        />
      )}
      {modal}
      <TrophyWonLine games={['trader']} watch={`${trophyPieces(loaded?.game?.system)}|${keepsakes.length}`} off={!onServer} />
      <AchievementPop games={['trader']} watch={keepsakes.length} off={!onServer} />
    </div>
  );
}

function Problem({ problem, onRetry, onExit }: { problem: { kind: string; message: string }; onRetry: () => void; onExit?: () => void }) {
  return (
    <div className="st-title">
      <div className="st-title__box" role="alert">
        <h1 className="st-title__h">Star Trader</h1>
        <p className="st-title__p">{problem.message}</p>
        <div className="st-actions st-actions--centre">
          {problem.kind !== 'off' && <button type="button" className="st-btn st-btn--primary st-btn--big" onClick={onRetry}>Try again</button>}
          {onExit && <button type="button" className="st-btn st-btn--big" onClick={onExit}>Back to the hub</button>}
        </div>
      </div>
    </div>
  );
}

function Hud({ goal, t, holdAfter, jumpsPerDay, unlimited, planet, government, onExit, help, helpOpen, onHelp, captain, onCaptain, rank, pet }: {
  /** The captain's rank (A.2, 0 Cadet ...) and the pet on the bridge. */
  rank: number;
  pet?: string;
  /** The Forge goal (replaces the moon bar when the Forge is open). */
  goal: Goal | null;
  t: Game['t'];
  /** Holds full after the trade being picked on the market, when it changes them. */
  holdAfter?: number | null;
  jumpsPerDay: number;
  unlimited: boolean;
  planet: string;
  government: string;
  onExit?: () => void;
  help: React.RefObject<HTMLButtonElement | null>;
  helpOpen: boolean;
  onHelp: () => void;
  /** The pupil's captain (shown by the planet's name), and opening the picker when it can be used. */
  captain?: string;
  onCaptain?: () => void;
}) {
  const ship = SHIPS[t.ship];
  const { soundOn, setSoundOn } = useSound();
  return (
    <header className="st-hud" data-coach="hud">
      {onExit && <button type="button" className="st-btn st-btn--small" onClick={onExit}>← Hub</button>}
      <MusicButton className="st-btn st-btn--small" />
      <button
        type="button" className="st-btn st-btn--small" aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
        title={soundOn ? 'Sound is on: click to mute' : 'Sound is off: click to turn on'}
      >
        <span aria-hidden="true">{soundOn ? '🔊' : '🔇'}</span><span className="st-sr">Sound</span>
      </button>
      <PhoneFullScreenButton className="st-btn st-btn--small" />
      {captain ? (
        <button type="button" className="st-hud__cap" onClick={onCaptain} disabled={!onCaptain} aria-label="Your captain: change captain">
          <CaptainFace id={captain} size={40} />
        </button>
      ) : onCaptain ? (
        <button type="button" className="st-btn st-btn--small" onClick={onCaptain}>🧑‍✈️ Choose your captain</button>
      ) : null}
      <div className="st-hud__item" title={`Captain rank: ${RANKS[rank].name}`}><RankBadge rank={rank} size={26} /><span className="st-sr">Rank {RANKS[rank].name}</span>{pet && <PetIcon id={pet} size={24} />}</div>
      <div className="st-hud__place"><strong>{planet}</strong><span className="st-soft">{government}</span></div>
      <div className="st-hud__item" title="Your credits" data-coach="hud-credits"><span aria-hidden="true">💰</span><strong>{t.credits.toLocaleString('en-NZ')}</strong><span className="st-sr">credits</span></div>
      <div className="st-hud__item" title="Fuel: each square you fly uses 1"><span aria-hidden="true">⛽</span><strong>{t.fuel}/{tankOf(t)}</strong><span className="st-sr">fuel</span></div>
      <div className="st-hud__item" title="Hull: your ship's health"><span aria-hidden="true">🛠️</span><strong>{t.hull}/{ship.hull}</strong><span className="st-sr">hull</span></div>
      <div className="st-hud__item" title="Your hold: holds full of all your holds" data-coach="hud-hold">
        <span aria-hidden="true">📦</span>
        <strong>{usedHolds(t)}/{holdsOf(t)}</strong>
        {holdAfter != null && holdAfter !== usedHolds(t) && <span className="st-soft">→ {holdAfter} after trade</span>}
        <span className="st-sr">holds full</span>
      </div>
      <div className="st-hud__item" title="Jumps left today" data-coach="hud-jumps">
        <span aria-hidden="true">🚀</span>
        <span className="st-dots" aria-label={unlimited && t.jumpsLeft < 1 ? UNLIMITED_LABEL : `${t.jumpsLeft} of ${jumpsPerDay} jumps left today`}>
          {Array.from({ length: jumpsPerDay }, (_, i) => (
            <i key={i} className={i < t.jumpsLeft ? 'on' : ''} />
          ))}
        </span>
        {unlimited && t.jumpsLeft < 1 && <strong>{UNLIMITED_LABEL}</strong>}
      </div>
      {goal ? <ForgeGoal goal={goal} /> : <MoonProgress t={t} />}
      {t.loan.owed > 0 && <div className="st-hud__item" title="You owe the bank"><span aria-hidden="true">🏦</span><strong>−{t.loan.owed}</strong></div>}
      {/* Bolt's help button never goes away, whatever the help level. */}
      <button ref={help} type="button" className="st-btn st-btn--small st-hud__help" aria-expanded={helpOpen} aria-label={`${COACH_NAME}'s help`} onClick={onHelp} data-coach="help">
        <BoltFace size={22} /> Help
      </button>
    </header>
  );
}

/** How close the pupil is to the goal: the next piece of their solar system. */
function ForgeGoal({ goal }: { goal: Goal }) {
  return (
    <div className="st-hud__item st-hud__moon stf-goal" title={goal.text}>
      <span aria-hidden="true">🌟</span>
      <span className="stf-goal__text" aria-hidden="true">{goal.text}</span>
      <span className="stf-goal__short" aria-hidden="true">Forge goal</span>
      {goal.need > 0 && <span className="st-moonbar" aria-hidden="true"><i style={{ width: `${goal.pct}%` }} /></span>}
      <span className="st-sr">{goal.text}</span>
    </div>
  );
}

/** How close the pupil is to the goal: the moon. */
function MoonProgress({ t }: { t: Game['t'] }) {
  const pct = Math.min(100, Math.floor((t.credits * 100) / MOON_PRICE));
  const say = t.moon ? 'You own a moon!' : `${t.credits.toLocaleString('en-NZ')} of ${MOON_PRICE.toLocaleString('en-NZ')} credits saved for your moon`;
  return (
    <div className="st-hud__item st-hud__moon" title={say}>
      <span aria-hidden="true">🌙</span>
      {t.moon ? <strong>Yours!</strong> : (
        <>
          <span className="st-moonbar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
          <strong>{pct}%</strong>
        </>
      )}
      <span className="st-sr">{say}</span>
    </div>
  );
}

function Title({ heading, prefs, lessMotion, onPrefs, onStart, firstTime, level, onLevel, onExit, onStory }: {
  heading: React.RefObject<HTMLDivElement | null>;
  prefs: ReturnType<typeof loadPrefs>;
  lessMotion: boolean;
  onPrefs: (p: ReturnType<typeof loadPrefs>) => void;
  onStart: () => void;
  /** A new pupil: Bolt will fly with them. */
  firstTime: boolean;
  level: HelpLevel;
  onLevel: (level: HelpLevel) => void;
  onExit?: () => void;
  onStory: () => void;
}) {
  return (
    <div className="st-title">
      <div ref={heading} tabIndex={-1} className="st-title__box">
        <h1 className="st-title__h">Star Trader</h1>
        <p className="st-title__p">Fly a small ship between the planets. Buy cargo where it is cheap and sell it where it is dear. Upgrade your ship, outsmart the pirates, and save up to buy a moon of your very own.</p>
        <div className="st-actions st-actions--centre">
          <button type="button" className="st-btn st-btn--primary st-btn--big" onClick={onStart} data-key="go">Start trading</button>
          {onExit && <button type="button" className="st-btn st-btn--big" onClick={onExit}>Back to the hub</button>}
          <button type="button" className="st-btn st-btn--big" onClick={onStory}>📖 The story</button>
        </div>
        {firstTime && <p className="st-soft">New here? {COACH_NAME}, your ship's robot, will fly with you on your first trip.</p>}
        <div className="st-title__opts">
          <label><input type="checkbox" checked={lessMotion} onChange={(e) => onPrefs({ ...prefs, lessMotion: e.target.checked })} /> Less movement</label>
          <label><input type="checkbox" checked={prefs.simple} onChange={(e) => onPrefs({ ...prefs, simple: e.target.checked })} /> Simpler graphics</label>
        </div>
        <fieldset className="st-title__level">
          <legend>{COACH_NAME}'s help</legend>
          {HELP_LEVELS.map((l) => (
            <label key={l.id}><input type="radio" name="st-title-level" value={l.id} checked={level === l.id} onChange={() => onLevel(l.id)} /> {l.name}</label>
          ))}
        </fieldset>
        <p className="st-soft st-title__tiny">The planets and moons have real names and look like the real thing. Where they sit on our map is made up.</p>
      </div>
    </div>
  );
}

/** The Star Forge pieces that win trophies (the Dyson ring, a black hole sun), built or not: the "Trophy won!" line checks
 * again only when one of them changes. */
function trophyPieces(system: SystemDesign | undefined): string | null {
  if (!system) return null;
  const ring = system.tech.some((t) => t.kind === 'dyson' && t.built);
  const hole = system.sun?.kind === 'blackhole' && !!system.sun.built;
  return `${ring ? 'ring' : ''}|${hole ? 'hole' : ''}`;
}

/** Nibs's parts bin after a junk run flown for his quest (quests 16-20): how full it is now, or nothing. */
function nibsLines(before: Game | null | undefined, after: Game): string[] {
  const q = after.quests;
  if (q?.open !== 'nibs' || (after.quests?.parts ?? 0) === (before?.quests?.parts ?? 0)) return [];
  const parts = Math.min(q.parts ?? 0, NIBS_PARTS);
  return [parts >= NIBS_PARTS ? `🔧 Nibs's parts bin is full (${NIBS_PARTS} of ${NIBS_PARTS})!` : `🔧 Parts for Nibs: ${parts} of ${NIBS_PARTS} in the bin.`];
}
