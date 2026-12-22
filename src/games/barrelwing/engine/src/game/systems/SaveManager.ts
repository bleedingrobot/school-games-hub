import type { SprintClass } from '../data/sprint';
import { getLevel, LEVELS, MAIN_LEVELS } from '../data/levels';
import { emptyMastery, STAMPS, type Mastery } from '../data/mastery';
import { emptyBrawlRecord, type BrawlRecord, type BrawlPreset } from '../data/brawl';
import { CHARACTERS, characterId, COURIERS, type CharacterId } from '../data/characters';
import { emptyUpgrades, TRAILS, UPGRADES, UPGRADE_COSTS, upgradeStats, type TrailId, type UpgradeKind, type Upgrades } from '../data/upgrades';
import { keep, kept } from '../hub/bridge';

export interface LevelRecord {
  completed: boolean;
  bestScore: number;
  bestTimeMs: number;
  gems: [boolean, boolean, boolean];
  rating: 0 | 1 | 2 | 3;
  mastery: Mastery;
  /** Won the double with a right answer: a gold seal on the map. */
  seal: boolean;
}

export interface Settings {
  music: number;
  sfx: number;
  /** Follows the hub's sound switch. */
  muted: boolean;
  shake: number;
  reducedMotion: boolean;
  touchScale: number;
  touchOpacity: number;
  leftHanded: boolean;
}

export interface RunSnapshot {
  levelId: number;
  checkpoint: { x: number; y: number };
  lives: number;
  hearts: number;
  score: number;
  coins: number;
  elapsedMs: number;
  gems: [boolean, boolean, boolean];
  collected: number[];
  defeated: number[];
  switches: string[];
  bossDefeated: boolean;
  bossHp: number;
  bossPhase: number;
  character: CharacterId;
  deaths: number;
  damageTaken: number;
  continues: number;
  /** Which maths moments this run has had. */
  powerUsed: boolean;
  rescueUsed: boolean;
}

export interface SaveData {
  version: 1;
  levels: Record<number, LevelRecord>;
  /** Shards from doubles and bonuses, on top of the ones the stages show. */
  bonusShards: number;
  upgrades: Upgrades;
  couriers: CharacterId[];
  trails: TrailId[];
  selectedCharacter: CharacterId;
  trail: TrailId;
  run: RunSnapshot | null;
  /** Best Sky Sprint: points, metres, and points in a Gale. The leaderboard reads score and far. */
  sprint: { score: number; far: number; gale: number };
  brawl: BrawlRecord;
  brawlPreset: BrawlPreset | null;
  /** Sky gems found in all (the leaderboard reads it). */
  gems: number;
  /** Quickest clean go at Acorn Trail, in milliseconds (the leaderboard reads it); absent until there is one. */
  trailMs?: number;
  /** New stages cleared on this NZ day. */
  day: { date: string; cleared: number };
  seen: string[];
  settings: Settings;
}

/** The first few stages have no daily wait. */
export const FREE_STAGES = 3;

const KEY = 'save';
const finite = (v: unknown, fallback = 0, max = Number.MAX_SAFE_INTEGER): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : fallback;
const whole = (v: unknown, fallback = 0, max?: number): number => Math.floor(finite(v, fallback, max));
const ids = (v: unknown): number[] => Array.isArray(v) ? [...new Set(v.filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 0xffffffff))] : [];

const emptyLevel = (): LevelRecord => ({ completed: false, bestScore: 0, bestTimeMs: 0, gems: [false, false, false], rating: 0, mastery: emptyMastery(), seal: false });
export const defaultSettings = (): Settings => ({ music: 0.45, sfx: 0.8, muted: false, shake: 1, reducedMotion: false, touchScale: 1, touchOpacity: 0.8, leftHanded: false });

function emptySave(): SaveData {
  const levels: Record<number, LevelRecord> = {};
  for (const stage of LEVELS) levels[stage.id] = emptyLevel();
  return {
    version: 1, levels, bonusShards: 0, upgrades: emptyUpgrades(), couriers: ['pip'], trails: ['breeze'],
    selectedCharacter: 'pip', trail: 'breeze', run: null, sprint: { score: 0, far: 0, gale: 0 },
    brawl: emptyBrawlRecord(), brawlPreset: null, gems: 0, day: { date: '', cleared: 0 }, seen: [], settings: defaultSettings(),
  };
}

function cleanSettings(raw: Partial<Settings> | undefined): Settings {
  const d = defaultSettings();
  return {
    music: finite(raw?.music, d.music, 1), sfx: finite(raw?.sfx, d.sfx, 1), shake: finite(raw?.shake, d.shake, 1),
    muted: raw?.muted === true, reducedMotion: raw?.reducedMotion === true, leftHanded: raw?.leftHanded === true,
    touchScale: Math.max(0.75, finite(raw?.touchScale, 1, 1.5)), touchOpacity: Math.max(0.25, finite(raw?.touchOpacity, d.touchOpacity, 1)),
  };
}

function cleanRun(raw: Partial<RunSnapshot> | null | undefined): RunSnapshot | null {
  if (!raw || !getLevel(raw.levelId ?? 0) || finite(raw.lives) < 1) return null;
  if (!Number.isFinite(raw.checkpoint?.x) || !Number.isFinite(raw.checkpoint?.y)) return null;
  return {
    levelId: raw.levelId!, checkpoint: { x: finite(raw.checkpoint!.x, 0, 10000), y: finite(raw.checkpoint!.y, 0, 10000) },
    lives: whole(raw.lives, 3, 99), hearts: whole(raw.hearts, 3, 9), score: finite(raw.score), coins: whole(raw.coins), elapsedMs: finite(raw.elapsedMs),
    gems: [raw.gems?.[0] === true, raw.gems?.[1] === true, raw.gems?.[2] === true],
    collected: ids(raw.collected), defeated: ids(raw.defeated),
    switches: Array.isArray(raw.switches) ? raw.switches.filter(s => typeof s === 'string').slice(0, 100) : [],
    bossDefeated: raw.bossDefeated === true, bossHp: whole(raw.bossHp, 6, 6), bossPhase: Math.max(1, whole(raw.bossPhase, 1, 3)),
    character: characterId(raw.character), deaths: whole(raw.deaths), damageTaken: whole(raw.damageTaken), continues: whole(raw.continues),
    powerUsed: raw.powerUsed === true, rescueUsed: raw.rescueUsed === true,
  };
}

/** Anything odd in a kept save is dropped rather than trusted: a broken save must never stop the game opening. */
function clean(raw: Partial<SaveData>): SaveData {
  const s = emptySave();
  for (const { id } of LEVELS) {
    const r = raw.levels?.[id];
    if (!r || typeof r !== 'object') continue;
    s.levels[id] = {
      completed: r.completed === true, bestScore: finite(r.bestScore), bestTimeMs: finite(r.bestTimeMs),
      gems: [r.gems?.[0] === true, r.gems?.[1] === true, r.gems?.[2] === true],
      rating: whole(r.rating, 0, 3) as LevelRecord['rating'],
      mastery: Object.fromEntries(STAMPS.map(key => [key, r.mastery?.[key] === true])) as Mastery,
      seal: r.seal === true,
    };
  }
  s.bonusShards = whole(raw.bonusShards, 0, 9999);
  for (const key of Object.keys(UPGRADES) as UpgradeKind[]) s.upgrades[key] = whole(raw.upgrades?.[key], 0, UPGRADE_COSTS.length);
  s.couriers = COURIERS.filter(id => id === 'pip' || raw.couriers?.includes(id));
  s.trails = (Object.keys(TRAILS) as TrailId[]).filter(id => id === 'breeze' || raw.trails?.includes(id));
  s.selectedCharacter = s.couriers.includes(raw.selectedCharacter as CharacterId) ? raw.selectedCharacter! : 'pip';
  s.trail = s.trails.includes(raw.trail as TrailId) ? raw.trail! : 'breeze';
  s.run = cleanRun(raw.run);
  s.sprint = { score: whole(raw.sprint?.score), far: whole(raw.sprint?.far), gale: whole(raw.sprint?.gale) };
  s.brawl = { wins: whole(raw.brawl?.wins), losses: whole(raw.brawl?.losses), streak: whole(raw.brawl?.streak), bestStreak: whole(raw.brawl?.bestStreak), knockouts: whole(raw.brawl?.knockouts) };
  const p = raw.brawlPreset;
  if (p && ['forest', 'factory', 'storm'].includes(p.arena) && ['easy', 'normal', 'hard'].includes(p.difficulty)) {
    s.brawlPreset = { arena: p.arena, difficulty: p.difficulty, player: s.selectedCharacter, cpu: characterId(p.cpu), rules: p.rules === 'timed' ? 'timed' : 'stock' };
  }
  s.gems = LEVELS.reduce((n, l) => n + s.levels[l.id].gems.filter(Boolean).length, 0);
  if (finite(raw.trailMs) > 0) s.trailMs = whole(raw.trailMs);
  s.day = { date: typeof raw.day?.date === 'string' ? raw.day.date : '', cleared: whole(raw.day?.cleared) };
  s.seen = Array.isArray(raw.seen) ? raw.seen.filter(x => typeof x === 'string').slice(0, 60) : [];
  s.settings = cleanSettings(raw.settings);
  return s;
}

/** Why a stage can't be played yet. */
export type StageLock = 'open' | 'tomorrow' | 'locked';

export class SaveManager {
  private static data: SaveData | null = null;
  /** The hub's NZ date and today's allowance of new stages (null: no limit). On its own, the game has no limit. */
  static today = { date: '', newStages: null as number | null };

  static get(): SaveData {
    if (!this.data) {
      try { this.data = clean(JSON.parse(kept(KEY) ?? '{}') as Partial<SaveData>); } catch { this.data = emptySave(); }
    }
    return this.data;
  }

  static save(): void {
    const d = this.get();
    // Only stages with something in them, so the save stays small.
    const levels = Object.fromEntries(Object.entries(d.levels).filter(([, r]) => r.completed || r.gems.some(Boolean)));
    keep(KEY, JSON.stringify({ ...d, levels }));
  }

  static setToday(date: string, newStages: number | null): void {
    this.today = { date, newStages };
    const d = this.get();
    if (d.day.date !== date) d.day = { date, cleared: 0 };
  }

  static saw(what: string): boolean {
    const d = this.get();
    if (d.seen.includes(what)) return true;
    d.seen.push(what);
    this.save();
    return false;
  }

  // ---------------------------------------------------------------- shards and what they buy

  static get earnedShards(): number {
    const d = this.get();
    return d.bonusShards + Object.values(d.levels).reduce((n, r) => n + r.gems.filter(Boolean).length + r.rating + STAMPS.filter(key => r.mastery[key]).length, 0);
  }

  static get shards(): number {
    const d = this.get();
    const spent = Object.values(d.upgrades).reduce((n, tier) => n + UPGRADE_COSTS.slice(0, tier).reduce((sum: number, cost) => sum + cost, 0), 0)
      + d.couriers.reduce((n, id) => n + CHARACTERS[id].cost, 0) + d.trails.reduce((n, id) => n + TRAILS[id].cost, 0);
    return Math.max(0, this.earnedShards - spent);
  }

  static addShards(n: number): void { this.get().bonusShards += n; this.save(); }

  static upgradeCost(kind: UpgradeKind): number | undefined { return UPGRADE_COSTS[this.get().upgrades[kind]]; }
  static buyUpgrade(kind: UpgradeKind): boolean {
    const cost = this.upgradeCost(kind);
    if (cost === undefined || this.shards < cost) return false;
    this.get().upgrades[kind]++;
    this.save();
    return true;
  }
  static winCourier(id: CharacterId): boolean {
    const d = this.get();
    if (d.couriers.includes(id) || this.shards < CHARACTERS[id].cost) return false;
    d.couriers.push(id);
    d.selectedCharacter = id;
    this.save();
    return true;
  }
  static winTrail(id: TrailId): boolean {
    const d = this.get();
    if (d.trails.includes(id) || this.shards < TRAILS[id].cost) return false;
    d.trails.push(id);
    d.trail = id;
    this.save();
    return true;
  }
  static selectCharacter(id: CharacterId): void {
    if (!this.get().couriers.includes(id)) return;
    this.get().selectedCharacter = id;
    this.save();
  }
  static selectTrail(id: TrailId): void {
    if (!this.get().trails.includes(id)) return;
    this.get().trail = id;
    this.save();
  }

  static get stats() { return upgradeStats(this.get().upgrades); }

  static patchSettings(patch: Partial<Settings>): void {
    this.get().settings = cleanSettings({ ...this.get().settings, ...patch });
    this.save();
  }

  // ---------------------------------------------------------------- stages

  static get cleared(): number { return LEVELS.filter(l => this.get().levels[l.id].completed).length; }
  static get completedGame(): boolean { return MAIN_LEVELS.every(l => this.get().levels[l.id].completed); }
  static get sprintOpen(): boolean { return this.get().levels[MAIN_LEVELS[1].id].completed; }
  static get brawlOpen(): boolean { return this.get().levels[MAIN_LEVELS[0].id].completed; }

  /** Stages open one after another (the Sky Trials follow the story); after the first few, a day's allowance of new ones. */
  static lockOf(id: number): StageLock {
    const d = this.get();
    if (d.levels[id].completed) return 'open';
    const index = LEVELS.findIndex(l => l.id === id);
    if (index > 0 && !d.levels[LEVELS[index - 1].id].completed) return 'locked';
    if (this.today.newStages === null || index < FREE_STAGES) return 'open';
    return d.day.cleared < this.today.newStages ? 'open' : 'tomorrow';
  }

  static saveRun(run: RunSnapshot | null): void {
    this.get().run = run;
    this.save();
  }

  static recordLevel(id: number, result: { score: number; timeMs: number; gems: [boolean, boolean, boolean]; mastery: Mastery; rating: 1 | 2 | 3; ranked: boolean }): void {
    const d = this.get();
    const prev = d.levels[id];
    if (!prev.completed && LEVELS.findIndex(l => l.id === id) >= FREE_STAGES) d.day.cleared++;
    d.levels[id] = {
      completed: true,
      bestScore: Math.max(prev.bestScore, result.score),
      bestTimeMs: result.ranked && (prev.bestTimeMs === 0 || result.timeMs < prev.bestTimeMs) ? Math.round(result.timeMs) : prev.bestTimeMs,
      gems: [prev.gems[0] || result.gems[0], prev.gems[1] || result.gems[1], prev.gems[2] || result.gems[2]],
      rating: Math.max(prev.rating, result.rating) as LevelRecord['rating'],
      mastery: Object.fromEntries(STAMPS.map(key => [key, prev.mastery[key] || result.mastery[key]])) as Mastery,
      seal: prev.seal,
    };
    d.gems = LEVELS.reduce((n, l) => n + d.levels[l.id].gems.filter(Boolean).length, 0);
    if (id === MAIN_LEVELS[0].id && d.levels[id].bestTimeMs) d.trailMs = d.levels[id].bestTimeMs;
    if (d.run?.levelId === id) d.run = null;
    this.save();
  }

  static seal(id: number): void { this.get().levels[id].seal = true; this.save(); }

  // ---------------------------------------------------------------- Sky Sprint and Barrel Brawl

  /** Keeps a sprint's bests. True for a new best score. */
  static recordSprint(sprintClass: SprintClass, score: number, metres: number): boolean {
    const s = this.get().sprint;
    const key = sprintClass === 'gale' ? 'gale' : 'score';
    const best = score > s[key];
    s[key] = Math.max(s[key], score);
    s.far = Math.max(s.far, Math.floor(metres));
    this.save();
    return best;
  }

  static setBrawlPreset(preset: BrawlPreset): void { this.get().brawlPreset = preset; this.save(); }
  static recordBrawl(won: boolean, knockouts: number): void {
    const r = this.get().brawl;
    if (won) { r.wins++; r.streak++; r.bestStreak = Math.max(r.bestStreak, r.streak); }
    else { r.losses++; r.streak = 0; }
    r.knockouts += whole(knockouts);
    this.save();
  }
}
