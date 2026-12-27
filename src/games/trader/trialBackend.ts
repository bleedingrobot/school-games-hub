/**
 * A browser-only stand-in for the school's database, so the preview (and tests) can play the whole game with no sign-in.
 * It runs the REAL server function logic (supabase/functions/trader/handler.ts) against a pretend database kept in this
 * page, so the preview behaves exactly like the real game: the same checks, the same questions, the same refusals.
 * Nothing leaves the browser.
 */
import { DEFAULT_SETTINGS, type Game } from '../../../shared/trader/server';
import { startFight } from '../../../shared/trader/fight';
import type { MathsContext } from '../../../shared/trader/questions';
import { SHIPS } from '../../../shared/trader/config';
import { makeGalaxy } from '../../../shared/trader/galaxy';
import { marketFor } from '../../../shared/trader/market';
import { nextStop } from './questGuide';
import { QUESTS } from '../../../shared/trader/quests';
import { SchoolMarket } from '../../../shared/trader/schoolMarket';
import { busyLunchtime } from '../../../shared/trader/sim';
import { PICTURE_GAP_MINUTES, type StickerId } from '../../../shared/trader/gallery';
import { PRETEND_CLASSMATES, type PretendClassmate } from './trialClassmates';
import { meetAlien } from '../../../shared/trader/aliens';
import { riftGate } from '../../../shared/trader/invasion';
import { RAID_DRONES } from '../../../shared/trader/alientech';
import { forgeDefence, type SystemDesign } from '../../../shared/trader/system';
import { makeHandler, type ClassSettings, type GalleryRow, type Saved, type SaveArgs, type SeasonSystem, type Services, type StoredDay } from '../../../supabase/functions/trader/handler';
import type { Transport } from '../../data/trader';

export interface TrialOptions {
  /** The school's galaxy seed. */
  seed?: string;
  settings?: Partial<ClassSettings>;
  /** A fixed clock for tests (milliseconds); the preview uses the real one plus any "pretend tomorrow". */
  now?: () => number;
  /** The pupil's maths records and focus (the preview has none). */
  maths?: MathsContext;
}

export interface Trial {
  transport: Transport;
  /** The pretend database. */
  data: { game: Saved | null; days: Map<number, StoredDay>; requests: Map<string, unknown>; records: { once: string }[]; settings: ClassSettings; skippedDays: number; market: SchoolMarket; /** Last season's system, waiting for its owner's choice (see tools.endSeason). */ waiting: SeasonSystem | null;
    /** Pretend classmates in the gallery (see tools.classmates), the stickers the pupil gave them, and the ones they gave the pupil. */
    classmates: PretendClassmate[]; given: Map<string, StickerId>; mine: Partial<Record<StickerId, number>>;
    /** Saved gallery pictures (as links), and when the pupil's was last saved. */
    pictures: Map<string, string>; drawnAt: number | null;
    /** The Quest Log (the database's trader_quest_log): quests ever finished, kept through restart and New Season. */
    questLog: string[];
    /** Cargo gifts (A.9): sent and waiting, as trader_gifts holds them. */
    gifts: { id: number; from: string; to: string; good: number; qty: number; day: number; opened: boolean }[] };
  /** Test tools for the preview (never in the real game). Each changes the pretend database; reload the game after. */
  tools: {
    give(credits: number): void;
    setShip(ship: number): void;
    forcePirates(tier: number): void;
    /** Space junk on the planet now (a junk run, F.1). */
    forceJunk(): void;
    nextDay(): void;
    /** Put the ship on this planet (to try a quest stop without flying there). */
    moveTo(planet: number): void;
    /** Put the ship on the open quest's next stop (nothing if no quest is open). */
    toQuestStop(): void;
    /** Open this quest as if the ones before it were finished (to try a later quest without playing the rest). */
    openQuest(id: string): void;
    /** Finish every quest (as if all five were done), to see the Quest Log full and the Star Quest Master line. */
    finishAllQuests(): void;
    /** Pretend classmates trade all day on the school's market, so the news and moved prices can be seen. */
    busySchool(pupils?: number): void;
    restart(): void;
    /** Pretend classmates with built systems join the class gallery, and some leave stickers on the pupil's system. */
    classmates(): void;
    /** Give the pupil this solar system (as if built). */
    setSystem(design: SystemDesign): void;
    /** Give a pretend classmate a gallery picture (a link to it). */
    classmatePicture(id: string, link: string): void;
    /** The Alien Invasion (B.1): at this Decode step (0-4), or 5 for after Arrival day. */
    invasion(step: number): void;
    /** An alien waits on the planet (B.2): drones, abductor, mothership or mimic. Needs the invasion arrived. */
    alien(kind: 'drones' | 'abductor' | 'mothership' | 'mimic' | 'crystal'): void;
    /** B.4: fly the ship to the rift gate with credits, fuel, a Universal translator and (B.5) alien parts. Needs the invasion arrived. */
    rift(): void;
    /** B.5: aliens raid the pupil's Forge system today (needs a built system). */
    raid(): void;
    /** B.6: at The Far Gate in the Rift with all three alien tech built (beaten: the Queen already beaten, ending not picked). */
    homeworld(beaten?: boolean): void;
    /** A pretend classmate sends the pupil a cargo gift (A.9). */
    giftFromClassmate(): void;
    /** Pretend a New Season has started: a built system waits for the keep-or-fresh choice, and the game is cleared. Reload after. */
    endSeason(): void;
  };
}

export function trialBackend(options: TrialOptions = {}): Trial {
  const data: Trial['data'] = {
    game: null,
    days: new Map(),
    requests: new Map(),
    records: [],
    // The Star Forge is open in the preview so pupils can build; pass settings: { forge: false } to test it closed.
    settings: { enabled: true, ...DEFAULT_SETTINGS, forge: true, forgeTyping: true, ...options.settings },
    skippedDays: 0,
    market: new SchoolMarket(),
    waiting: null,
    classmates: [],
    given: new Map(),
    mine: {},
    pictures: new Map(),
    drawnAt: null,
    questLog: [],
    gifts: [],
  };
  /** A pretend classmate's id in the gift box (gift ids must look like real ones). */
const trialMateId = (i: number): string => `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
/** The preview's pretend school: the pupil plus this many classmates (the market's depth). */
  const SCHOOL_SIZE = 30;
  const seed = options.seed ?? 'preview-season';
  const context: MathsContext = options.maths ?? { facts: [], settings: {} };
  const clock = options.now ?? (() => Date.now());
  const services: Services = {
    userIdFor: async (token) => (token === 'pupil' ? 'pupil' : null),
    now: () => clock() + data.skippedDays * 86_400_000,
    random: Math.random,
    randomHex: (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join(''),
    settings: async () => data.settings,
    schoolSeed: async () => ({ seed, season: 1 }),
    loadGame: async () => (data.game ? structuredClone(data.game) : null),
    request: async (_p, id) => data.requests.get(id) ?? null,
    loadDay: async (_p, day) => structuredClone(data.days.get(day) ?? null),
    storeDay: async (_p, day, questions) => {
      if (!data.days.has(day)) data.days.set(day, { questions, answered: {} });
      return true;
    },
    mathsContext: async () => context,
    literacyOn: async () => !!context.focus?.makePack,
    seasonSystem: async () => structuredClone(data.waiting),
    chooseSeason: async () => {
      data.waiting = null;
      return true;
    },
    market: async (_p, day) => data.market.view(day),
    openPouches: async () => null,
    questLog: async () => [...data.questLog],
    save: async (_p, a: SaveArgs) => {
      if ((data.game?.version ?? 0) !== a.expectedVersion) return null;
      // As trader_save does: a quest finished in this save goes into the Quest Log.
      for (const id of a.game.quests?.finished ?? []) if (!data.questLog.includes(id)) data.questLog.push(id);
      const version = a.expectedVersion + 1;
      data.game = { game: structuredClone(a.game), version, season: a.season };
      const day = data.days.get(a.day);
      if (day) Object.assign(day.answered, a.claims);
      data.requests.set(a.requestId, a.reply);
      if (a.market.length) data.market.apply(a.day, a.market, SCHOOL_SIZE);
      // As the trader_gifts_sync trigger does: today's gift becomes a row, and newly opened gifts are marked.
      const out = a.game.giftOut;
      if (out && !data.gifts.some((x) => x.from === 'pupil' && x.day === out.day)) data.gifts.push({ id: data.gifts.length + 1, from: 'pupil', ...out, opened: false });
      for (const id of a.game.giftsOpened ?? []) {
        const x = data.gifts.find((y) => y.id === id && y.to === 'pupil');
        if (x) x.opened = true;
      }
      return version;
    },
    recordAnswers: async (_p, once) => {
      data.records.push({ once });
    },
    giftBox: async () => ({
      classmates: PRETEND_CLASSMATES.map((c, i) => ({ id: trialMateId(i), name: c.name })),
      waiting: data.gifts.filter((x) => x.to === 'pupil' && !x.opened).map((x) => ({ id: x.id, from: x.from, good: x.good, qty: x.qty, day: x.day })),
    }),
    giftOf: async (_p, id) => {
      const x = data.gifts.find((y) => y.id === id && y.to === 'pupil' && !y.opened);
      return x ? { good: x.good, qty: x.qty } : null;
    },
    gallery: async () => {
      const own = data.game?.game.system;
      const rows: GalleryRow[] = own?.sun?.built ? [{ id: 'pupil', name: 'You', design: structuredClone(own), mine: true, drawn: data.pictures.has('pupil'), stickers: { ...data.mine } }] : [];
      for (const c of data.classmates) rows.push({ id: c.id, name: c.name, design: structuredClone(c.design), mine: false, drawn: data.pictures.has(c.id), stickers: data.given.get(c.id) ?? null });
      return rows;
    },
    pictureLinks: async (players) => Object.fromEntries(players.flatMap((p) => (data.pictures.has(p) ? [[p, data.pictures.get(p)!]] : []))),
    giveSticker: async (visitor, owner, sticker) => {
      if (visitor === owner) return 'own';
      if (!data.classmates.some((c) => c.id === owner)) return 'class';
      if (sticker) data.given.set(owner, sticker);
      else data.given.delete(owner);
      return 'ok';
    },
    mayDraw: async () => {
      const now = services.now();
      if (!data.game?.game.system?.sun?.built || (data.drawnAt !== null && now - data.drawnAt < PICTURE_GAP_MINUTES * 60_000)) return false;
      data.drawnAt = now;
      return true;
    },
    storePicture: async (player, webp) => {
      let text = '';
      for (const b of webp) text += String.fromCharCode(b);
      data.pictures.set(player, `data:image/webp;base64,${btoa(text)}`);
      return true;
    },
  };
  const handler = makeHandler(services);
  const transport: Transport = async (body) => {
    const response = await handler(
      new Request('https://trial.invalid/trader', {
        method: 'POST',
        headers: { Authorization: 'Bearer pupil', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    );
    return { status: response.status, body: (await response.json()) as Record<string, unknown> };
  };

  /** Change the saved game the way a database edit would (and bump the version, so an open game must reload). */
  const edit = (change: (g: Game) => void) => {
    if (!data.game) return;
    const next = structuredClone(data.game);
    change(next.game);
    data.game = { ...next, version: next.version + 1 };
  };
  const moveTo = (planet: number) =>
    edit((g) => {
      g.t.location = planet;
      g.t.market = marketFor(makeGalaxy(seed), planet, g.t.day);
      g.pending = null;
    });
  return {
    transport,
    data,
    tools: {
      give: (credits) => edit((g) => void (g.t.credits += credits)),
      setShip: (ship) =>
        edit((g) => {
          g.t.ship = ship;
          g.t.hull = SHIPS[ship].hull;
          g.t.fuel = SHIPS[ship].fuelTank;
          g.t.cargo = g.t.cargo.map(() => 0);
          g.t.paid = g.t.cargo.map(() => 0);
          g.t.pods = 0;
          g.t.tank = 0;
          // A test ship comes fitted with the best gear that fits, so fights can be tried straight away.
          g.t.weapons = Array.from({ length: SHIPS[ship].weaponSlots }, () => 1);
          g.t.shields = Array.from({ length: SHIPS[ship].shieldSlots }, () => 0);
          g.pending = null;
        }),
      forcePirates: (tier) => edit((g) => void (g.pending = { kind: 'fight', tier, fight: startFight(g.t, tier, `forced:${g.t.jumpNo}:${tier}`) })),
      forceJunk: () => edit((g) => void (g.pending = { kind: 'junk' })),
      nextDay: () => {
        data.skippedDays += 1;
      },
      moveTo,
      toQuestStop: () => {
        const g = data.game?.game;
        const stop = g ? nextStop(makeGalaxy(seed), g.t, g.quests) : null;
        if (stop) moveTo(stop.planet);
      },
      openQuest: (id) =>
        edit((g) => {
          const at = QUESTS.findIndex((q) => q.id === id);
          if (at >= 0) g.quests = { open: id, done: [], finished: QUESTS.slice(0, at).map((q) => q.id), lastDay: null };
        }),
      finishAllQuests: () => {
        edit((g) => void (g.quests = { open: null, done: [], finished: QUESTS.map((q) => q.id), lastDay: g.t.day }));
        for (const q of QUESTS) if (!data.questLog.includes(q.id)) data.questLog.push(q.id);
      },
      busySchool: (pupils = SCHOOL_SIZE) => {
        const day = data.game?.game.t.day;
        if (day !== undefined) busyLunchtime(makeGalaxy(seed), data.market, day, pupils, `busy-${data.skippedDays}`);
      },
      classmates: () => {
        data.classmates = structuredClone(PRETEND_CLASSMATES);
        data.mine = { wow: 3, planets: 2, amazing: 1 };
      },
      setSystem: (design) => edit((g) => void (g.system = structuredClone(design))),
      invasion: (step) => edit((g) => {
        g.invasion = step >= 5
          ? { step: 5, arrived: g.t.day, news: [{ day: g.t.day, text: 'BREAKING: a purple rift tears open at the edge of the galaxy. The aliens are here! Red alert!' }] }
          : { step, news: [{ day: g.t.day, text: 'Your ship picks up a crackly signal from beyond the stars.' }] };
      }),
      alien: (kind) => edit((g) => {
        const cargo = g.t.cargo.some((q) => q > 0) ? g.t.cargo : g.t.cargo.map((_, i) => (i === 0 ? 3 : 0));
        if (cargo !== g.t.cargo) g.t.cargo = cargo;
        g.pending = meetAlien(kind, `preview:${Date.now()}`, cargo);
      }),
      rift: () => edit((g) => {
        g.pending = null;
        const galaxy = makeGalaxy(seed);
        g.t = { ...g.t, location: riftGate(galaxy), market: marketFor(galaxy, riftGate(galaxy), g.t.day), credits: Math.max(g.t.credits, 20000), fuel: Math.max(g.t.fuel, 40), jumpsLeft: Math.max(g.t.jumpsLeft, 10) };
        if (g.invasion) g.invasion = { ...g.invasion, translator: true, alienCargo: [3, 1, 0], parts: [3, 3, 4] };
      }),
      homeworld: (beaten) => edit((g) => {
        g.pending = null;
        if (g.invasion) g.invasion = { ...g.invasion, rift: 7, riftSeen: [1, 7], translator: true, tech: ['plasma', 'phase', 'warp'], ...(beaten ? { queen: true as const } : {}) };
      }),
      raid: () => edit((g) => {
        if (g.invasion) g.invasion = { ...g.invasion, raid: { day: g.t.day, defended: Math.min(RAID_DRONES - 2, forgeDefence(g.system)) } };
      }),
      giftFromClassmate: () => {
        const n = data.gifts.length;
        data.gifts.push({ id: n + 1, from: PRETEND_CLASSMATES[n % PRETEND_CLASSMATES.length].name, to: 'pupil', good: n % 10, qty: 1 + (n % 5), day: data.game?.game.t.day ?? 0, opened: false });
      },
      classmatePicture: (id, link) => {
        data.pictures.set(id, link);
      },
      endSeason: () => {
        const g = data.game?.game;
        if (!g?.system?.sun?.built) return;
        data.waiting = { design: structuredClone(g.system), carry: { ship: g.t.ship, credits: g.t.credits, weapons: [...g.t.weapons], shields: [...g.t.shields], pods: g.t.pods } };
        data.game = null;
        data.requests.clear();
        data.days.clear();
      },
      restart: () => {
        data.waiting = null;
        data.market.clear();
        data.game = null;
        data.requests.clear();
        data.days.clear();
      },
    },
  };
}
