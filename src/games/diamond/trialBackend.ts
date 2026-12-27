/**
 * A browser-only stand-in for Diamond Drop's server, so the preview (and the tests) can play the whole game with no
 * sign-in. It runs the server's own rules (shared/diamond/server.ts) on an in-memory copy of the database
 * (shared/diamond/memoryServices.ts), with a fixed pretend maths focus. Nothing leaves the browser.
 */
import { AUTO_FOCUS, type MathsFocus } from '../../../shared/maths/focus';
import type { MathsContext } from '../../../shared/maths/serverQuestions';
import { ASTEROIDS, BEDS, BOSS_IDS, CAVERNS, FIRST_ASTEROID, FIRST_BED, FIRST_CAVERN, GEMS, LAST_LEVEL, RARE_GEMS } from '../../../shared/diamond/config';
import { SPACE_FINDS } from '../../../shared/diamond/space';
import { DIG_MONSTERS } from '../../../shared/diamond/caverns';
import { RARE_FINDS, SKELETONS, boneId, type Museum } from '../../../shared/diamond/fossils';
import { emptyData, memoryServices, PICKED, type MemoryData } from '../../../shared/diamond/memoryServices';
import { nzDate, newPlayer } from '../../../shared/diamond/progress';
import { handleDiamond } from '../../../shared/diamond/server';
import { EGG_LEVEL, PET_LEVEL_XP } from '../../../shared/diamond/pets';
import { fromServer, type DiamondBackend, type HallRow } from './backend';

/** The preview's pretend pupil works on times tables (with a little review), whatever the real class does. */
export const PREVIEW_FOCUS: MathsFocus = { ...AUTO_FOCUS, source: 'teacher-class', skills: ['times-tables'], onlyThese: false };
const PREVIEW_MATHS: MathsContext = { facts: [], settings: { multipleChoice: false }, focus: PICKED.focus ?? PREVIEW_FOCUS };

/** The pretend pupil, and some pretend classmates for the Hall. */
const ME = 'preview-pupil';
const CLASSMATES: HallRow[] = [
  { name: 'Brave Kea', found: '2026-10-28', worn: { head: 'dino-jaw', hat: 'pirate-hat' }, me: false },
  { name: 'Swift Tui', found: '2026-10-21', worn: { head: 'golden-claw', rope: 'rainbow-rope' }, me: false },
];

export interface TrialOptions {
  /** A fixed clock for tests (milliseconds); the preview uses the real one plus any "pretend tomorrow". */
  now?: () => number;
  /** Keep the pretend pupil in this browser's storage under this key, so the preview remembers them. */
  storageKey?: string;
  /** Seeds for new levels (tests pass a fixed list), as a random number from 0 to 1. */
  random?: () => number;
}

export interface Trial {
  backend: DiamondBackend;
  /** Every request, for tests. */
  log: { type: string; body: unknown }[];
  /** Preview tools (never in the real game). Reload the game after each. */
  tools: {
    give(coins: number): void;
    /** Pretend it is tomorrow, so the next level opens now. */
    nextDay(): void;
    /** Pretend every level above this one is passed (and today's new level not yet used). */
    jumpTo(level: number): void;
    /** Pretend this many rare gems have been caught (the commonest first), to see the Gem Book. */
    rareBook(kinds: number): void;
    /** Pretend the Heart Diamond was found and caverns above this one passed (Monster Dig, 11 to 20). */
    digTo(level: number): void;
    /** Pretend this many Monster Book pages are filled (book order), some shiny. */
    monsterBook(kinds: number): void;
    /** Pretend the Heart Diamond was found and levels, caverns and beds above this one passed (Fossil Dig, 21 to 30). */
    bedTo(level: number): void;
    /** Pretend bones of this many skeletons are in the Fossil Museum (some fitted, some waiting, some spare). */
    museum(skeletons: number): void;
    /** Pretend every level, cavern and bed is passed and asteroids above this one too (Asteroid Mine, 31 to 40). */
    rockTo(level: number): void;
    /** Pretend this many Star Chart pages are filled (chart order). */
    starChart(kinds: number): void;
    /** Pretend every part is passed, so all four Burrow Bosses are awake, and this many of them beaten (in order). */
    bosses(beaten: number): void;
    /** Pretend this many rare finds are in the Rare Bone Book (commonest first), with some bed goes dug. */
    rareBoneBook(kinds: number): void;
    /** Pretend the Gem Pouch holds this many of every gem (rare gems and the Heart Diamond too), with coins to make things. */
    gemPouch(each: number): void;
    /** Pretend level 5 is passed (the Pet Egg) and, for a level above 0, a kiwi has hatched at that pet level. */
    pet(level: number): void;
    restart(): void;
  };
}

interface Stored {
  db: MemoryData;
  skippedDays: number;
}

export function trialBackend(options: TrialOptions = {}): Trial {
  const read = (): Stored => {
    try {
      const raw = options.storageKey ? localStorage.getItem(options.storageKey) : null;
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Stored>;
        if (parsed.db?.players && parsed.db.levels) return { db: { ...parsed.db, finds: parsed.db.finds ?? [] }, skippedDays: parsed.skippedDays ?? 0 };
      }
    } catch {
      // Start fresh.
    }
    return { db: emptyData(), skippedDays: 0 };
  };
  const stored = read();
  const save = () => {
    try {
      if (options.storageKey) localStorage.setItem(options.storageKey, JSON.stringify(stored));
    } catch {
      // Not remembered, that's all.
    }
  };
  const clock = options.now ?? (() => Date.now());
  const now = () => clock() + stored.skippedDays * 86_400_000;
  const services = memoryServices({ data: stored.db, now, random: options.random, maths: () => PREVIEW_MATHS, changed: save });
  const log: Trial['log'] = [];

  const backend = fromServer(
    async (body) => {
      log.push({ type: String(body.action), body });
      // The preview's pretend pupil is in Year 5, for the Museum's Fit the bone questions.
      return handleDiamond({ ...services, year: async () => 5 }, ME, body);
    },
    async () => {
      const mine = stored.db.finds.find((f) => f.player === ME);
      const me: HallRow[] = mine ? [{ name: 'You', found: nzDate(new Date(mine.at)), worn: stored.db.players[ME]?.player.worn ?? {}, me: true }] : [];
      return { ok: true, value: [...me, ...CLASSMATES] };
    },
  );

  const player = () => {
    const saved = (stored.db.players[ME] ??= { player: newPlayer(), version: 0 });
    saved.version++;
    return saved.player;
  };

  return {
    backend,
    log,
    tools: {
      give(coins) {
        player().coins += coins;
        save();
      },
      nextDay() {
        stored.skippedDays++;
        save();
      },
      rareBook(kinds) {
        const p = player();
        p.lifetime.rare = {};
        RARE_GEMS.slice(0, kinds).forEach((g, i) => { p.lifetime.rare![g.id] = { count: 7 - i, first: '2026-11-18' }; });
        save();
      },
      digTo(level) {
        const p = player();
        p.lifetime.found = Math.max(1, p.lifetime.found);
        p.lifetime.plays = Math.max(p.lifetime.plays, 1);
        const deepest = Math.max(0, Math.min(CAVERNS.length, level - FIRST_CAVERN));
        p.caves = { deepest, newDate: null, stars: CAVERNS.map((_, i) => (i < deepest ? 1 : 0)) };
        save();
      },
      monsterBook(kinds) {
        const p = player();
        p.lifetime.monsters = {};
        DIG_MONSTERS.slice(0, kinds).forEach((m, i) => { p.lifetime.monsters![m.id] = { count: 1 + (i % 4), first: '2026-11-25', ...(i % 9 === 0 ? { shiny: 1, shinyFirst: '2026-11-25' } : {}) }; });
        save();
      },
      bedTo(level) {
        const p = player();
        p.lifetime.found = Math.max(1, p.lifetime.found);
        p.lifetime.plays = Math.max(p.lifetime.plays, 1);
        // Every level above is passed too, so the bed is the one the map picks.
        p.deepest = LAST_LEVEL;
        p.newLevelDate = null;
        p.stars = p.stars.map((st) => Math.max(st, 1));
        p.caves = { deepest: CAVERNS.length, newDate: null, stars: CAVERNS.map(() => 1) };
        p.lifetime.caveBest = CAVERNS.length;
        const deepest = Math.max(0, Math.min(BEDS.length, level - FIRST_BED));
        p.beds = { deepest, newDate: null, stars: BEDS.map((_, i) => (i < deepest ? 1 : 0)) };
        save();
      },
      rockTo(level) {
        const p = player();
        p.lifetime.found = Math.max(1, p.lifetime.found);
        p.lifetime.plays = Math.max(p.lifetime.plays, 1);
        p.deepest = LAST_LEVEL;
        p.newLevelDate = null;
        p.stars = p.stars.map((st) => Math.max(st, 1));
        p.caves = { deepest: CAVERNS.length, newDate: null, stars: CAVERNS.map(() => 1) };
        p.lifetime.caveBest = CAVERNS.length;
        p.beds = { deepest: BEDS.length, newDate: null, stars: BEDS.map(() => 1) };
        p.lifetime.bedBest = BEDS.length;
        const deepest = Math.max(0, Math.min(ASTEROIDS.length, level - FIRST_ASTEROID));
        p.rocks = { deepest, newDate: null, stars: ASTEROIDS.map((_, i) => (i < deepest ? 1 : 0)) };
        save();
      },
      bosses(beaten) {
        this.rockTo(FIRST_ASTEROID + ASTEROIDS.length);
        const p = player();
        p.lifetime.rockBest = ASTEROIDS.length;
        p.lifetime.bosses = Object.fromEntries(BOSS_IDS.slice(0, beaten).map((id, i) => [id, { wins: 1 + i, best: 50 + i * 9, last: '2026-12-16' }]));
        save();
      },
      starChart(kinds) {
        const p = player();
        p.lifetime.space = Object.fromEntries(SPACE_FINDS.slice(0, kinds).map((f, i) => [f.id, { count: 1 + (i % 3), first: '2026-12-17' }]));
        p.lifetime.shootingStars = kinds > 6 ? 1 : 0;
        save();
      },
      museum(skeletons) {
        const p = player();
        const m: Museum = {};
        SKELETONS.slice(0, skeletons).forEach((s, i) => {
          const found = Math.min(s.bones, Math.ceil(s.bones * (0.5 + (i % 3) * 0.25)));
          for (let n = 1; n <= found; n++) {
            const waiting = i % 2 === 0 && n === found;
            m[boneId(s.id, n)] = { count: n === 1 && i % 2 === 0 ? 3 : 1, first: '2026-12-04', ...(waiting ? {} : { fit: n % 4 !== 0 }) };
          }
        });
        p.lifetime.fossils = m;
        p.lifetime.ammonites = skeletons > 0 ? 1 : 0;
        save();
      },
      rareBoneBook(kinds) {
        const p = player();
        p.lifetime.finds = {};
        RARE_FINDS.slice(0, kinds).forEach((f, i) => { p.lifetime.finds![f.id] = { count: 4 - (i % 4), first: '2026-12-04' }; });
        p.lifetime.bedGoes = [6, 8, 7, 5, 9, 4, 3, 2, 1, 0];
        save();
      },
      gemPouch(each) {
        const p = player();
        p.lifetime.pouch = Object.fromEntries([...GEMS, ...RARE_GEMS].map((g) => [g.id, g.id === 'heartDiamond' ? Math.min(each, 1) : each]));
        p.coins = Math.max(p.coins, each * 100);
        save();
      },
      pet(level) {
        const p = player();
        p.deepest = Math.max(p.deepest, EGG_LEVEL);
        p.stars = p.stars.map((s, i) => (i < p.deepest ? Math.max(s, 1) : s));
        p.lifetime.bestLevel = Math.max(p.lifetime.bestLevel, EGG_LEVEL);
        p.lifetime.plays = Math.max(p.lifetime.plays, 1);
        delete p.treatDate;
        if (level > 0) {
          p.lifetime.pets = { kiwi: { xp: PET_LEVEL_XP[Math.min(level, PET_LEVEL_XP.length) - 1], hatched: '2026-12-17' } };
          p.petActive = 'kiwi';
        } else {
          delete p.lifetime.pets;
          delete p.petActive;
        }
        save();
      },
      jumpTo(level) {
        const p = player();
        p.deepest = Math.max(0, Math.min(LAST_LEVEL, level - 1));
        p.newLevelDate = null;
        p.stars = p.stars.map((s, i) => (i < p.deepest ? Math.max(s, 1) : 0));
        p.lifetime.plays = Math.max(p.lifetime.plays, 1);
        save();
      },
      restart() {
        Object.assign(stored.db, emptyData());
        stored.skippedDays = 0;
        save();
      },
    },
  };
}
