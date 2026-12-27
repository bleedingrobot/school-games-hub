/**
 * Star Trader's talking to the server (docs/TRADER-PLAN.md, section 10).
 *
 * The `trader` server function keeps each pupil's game and works out every move itself; the browser asks and shows what
 * comes back. Every request carries the game version it was made from and a request id: one sent twice counts once (so a
 * flaky connection can safely try again), and one made from an old version (another tab or device moved the game on) is
 * refused with a hint to reload. The same requests work with the browser-only trial server for the preview.
 */
import { callGameFunction } from '../lib/gameFunction';
import { supabase } from '../lib/supabase';
import { readSettings } from './classSettings';
import { FriendlyError } from './profile';
import { forgetSettings } from './settingsMemory';
import type { PublicQuestion } from '../../shared/maths/serverQuestions';
import type { Encounter } from '../../shared/trader/encounter';
import type { NewsItem } from '../../shared/trader/news';
import type { Fight } from '../../shared/trader/fight';
import type { Action, Ask, FightExtra, FightMove, Game, Marked, Outcome } from '../../shared/trader/server';
import type { GalleryEntry, StickerId } from '../../shared/trader/gallery';
import type { GiftMate, GiftWaiting } from '../../shared/trader/gifts';
import type { SystemDesign } from '../../shared/trader/system';

/** Sends one request: the reply's status and body, or null if the server couldn't be reached. */
export type Transport = (body: Record<string, unknown>, options?: { keepalive?: boolean }) => Promise<{ status: number; body: Record<string, unknown> } | null>;

/** The real school server. */
export const serverTransport: Transport = async (body, options) => {
  try {
    const reply = await callGameFunction('trader', body, { keepalive: options?.keepalive === true });
    return typeof reply === 'string' ? null : reply;
  } catch {
    return null;
  }
};

export interface Loaded {
  galaxySeed: string;
  season: number;
  game: Game;
  version: number;
  day: number;
  /**
   * Set instead of the game when the pupil built a system last season and has not chosen yet: `game`, `version` and
   * `questions` are then missing. Show the choice, then call `chooseSeason` (nothing else works until they do).
   */
  seasonChoice?: SeasonChoice;
  /** Today's questions, in the order they are used, without their answers. */
  questions: PublicQuestion[];
  settings: { jumpsPerDay: number; loans: boolean; maths: boolean; /** The Star Forge is open for this class. */ forge?: boolean; /** Pupils may type names in the Forge (missing: yes). */ forgeTyping?: boolean; /** The teacher's switch: unlimited jumps today. */ unlimited?: boolean; /** A teacher's own game: every quest open to try. */ allQuests?: boolean };
  /** The school news today (biggest first). */
  news?: NewsItem[];
  /** The school's pushes on prices right now: [planet, good, push]. */
  prices?: [number, number, number][];
  /** The Quest Log: quests ever finished (keepsakes kept through a New Season). Missing from an older server. */
  questLog?: string[];
  /** A quest's Game Coins pouch, opened as the game loaded: the credits it added (already in `game`). */
  pouch?: { amount: number };
  /** While a junk run waits: the numbers on its answer gates, by question slot (F.1). */
  gates?: JunkGates;
}

/** The numbers on a junk run's answer gates, for the next few questions (the right one and two near misses each). */
export type JunkGates = { slot: number; options: number[]; question?: PublicQuestion }[];

/** The New Season choice (docs/TRADER-SYSTEM-PLAN.md, 1.2): last season's system, and what starting fresh would keep (credits already capped). */
export interface SeasonChoice {
  name: string;
  worth: number;
  carry: { ship: number; credits: number };
}

/** What a move came to. */
export interface MoveReply {
  game: Game;
  version: number;
  answers: Marked[];
  /** After a Star Forge change: what it cost (positive: paid) and what the system is worth now. */
  forge?: { total: number; worth: number };
  trade?: { spent: number; earned: number; sharp: boolean };
  encounter?: Encounter;
  customs?: { taken: number; fine: number };
  fight?: { fight: Fight; tier: number; over: boolean };
  junk?: MoveReplyJunk;
  /** After a jump that met space junk: the numbers on its answer gates. */
  gates?: JunkGates;
  deal?: { took: boolean };
  /** A quest just finished: which one, the credits it paid and the leaderboard points. */
  quest?: { finished: string; reward: number; points: number };
  /** A daily job just delivered (Q.6): which one and what it paid. */
  job?: { done: number; reward: number };
  /** Queen Coralia's float on a jump: came along, or left behind. */
  float?: 'moved' | 'left';
  /** All fifteen quests done: the Golden Comet joined the pupil's system. */
  golden?: true;
  /** All twenty quests done: the Rainbow Ring joined the pupil's system. */
  rainbow?: true;
  /** Doctor Ziggy's survey: a new planet went in the atlas on this jump. */
  explored?: number;
  /** Ma Burrow's crates loaded or unloaded. */
  crates?: { loaded?: number; unloaded?: number };
  /** After a jump: the school news and pushes, read as the ship landed. */
  news?: NewsItem[];
  prices?: [number, number, number][];
  /** A new captain rank (A.2): its number (1 ... 10) and the pet it gave. */
  rankUp?: { rank: number; pet?: string };
  /** A pet found in a junk run (A.2). */
  pet?: string;
  /** A Star navy patrol chase (A.3). */
  patrol?: { escaped: boolean };
  /** The Space Kraken (A.4). */
  kraken?: { right?: boolean; left?: number; won?: boolean; over?: boolean };
  /** A.6: a wreck room searched, a drill, a relic found. */
  wreck?: Outcome['wreck'];
  mine?: Outcome['mine'];
  relic?: string;
  /** A siege fight won (A.7). */
  siege?: Outcome['siege'];
  /** The Alien Invasion (B.1): the signal, a Decode fragment, Arrival day. */
  invasion?: Outcome['invasion'];
  /** An alien met or fought, and the Watcher probe zapped (B.2). */
  alien?: Outcome['alien'];
  probe?: Outcome['probe'];
  /** A planet freed from the Hive (B.3). */
  freed?: number;
  /** B.4: a Rift planet reached, a Glim joining, a convoy brought home. */
  rift?: Outcome['rift'];
  glim?: true;
  convoy?: Outcome['convoy'];
  /** B.5: alien parts picked up, alien tech built or used, new codex entries, the alien ship captured. */
  parts?: number[];
  built?: Outcome['built'];
  alienTech?: Outcome['alienTech'];
  codex?: string[];
  captured?: true;
  /** B.6: the ending just picked. */
  ending?: Outcome['ending'];
}

/** Space junk: Bolt flying (steered well or not), an answer gate in a junk run, or the run's end (F.1). */
export interface MoveReplyJunk {
  steeredWell: boolean;
  gate?: boolean;
  done?: boolean;
  hullLost?: number;
  crates?: number;
  good?: number;
}

export type ApiResult<T> =
  | { ok: true; value: T }
  | { ok: false; kind: 'offline' | 'off' | 'stale' | 'refused' | 'busy' | 'signin'; message: string; game?: Game; version?: number };

export interface TraderApi {
  load(): Promise<ApiResult<Loaded>>;
  act(version: number, actions: Action[], options?: { keepalive?: boolean }): Promise<ApiResult<MoveReply>>;
  /** A fight move (F.2 to F.5): a round, a banked charge, the chase boost, a used special, or a dogfight's report. */
  fight(version: number, move: FightMove, ask?: Ask, extra?: FightExtra): Promise<ApiResult<MoveReply>>;
  /** Space junk: Bolt flies it (`run` missing), an answer gate, or the run's end with bumps and crates (F.1). */
  junk(version: number, ask?: Ask, run?: { kind: 'gate' } | { kind: 'finish'; bumps: number; crates: number }): Promise<ApiResult<MoveReply>>;
  deal(version: number, take: boolean): Promise<ApiResult<MoveReply>>;
  /**
   * New Season: keep last season's system (and start the ship again) or start fresh (keeping the ship and capped
   * credits). `picture` (fresh only) is the path of the saved picture, which must start with the pupil's own id and a slash.
   */
  chooseSeason(choice: 'keep' | 'fresh', picture?: string): Promise<ApiResult<Loaded>>;
  /** The class gallery: classmates' built systems, own first (docs/TRADER-SYSTEM-PLAN.md, section 7). */
  gallery(): Promise<ApiResult<{ systems: GalleryEntry[] }>>;
  /** The cargo gift box (A.9): classmates to send to, and gifts waiting to be opened. */
  gifts(): Promise<ApiResult<{ classmates: GiftMate[]; waiting: GiftWaiting[] }>>;
  /** Leave, change or (null) take back a sticker on a classmate's system. */
  sticker(owner: string, sticker: StickerId | null): Promise<ApiResult<{ sticker: StickerId | null }>>;
  /** Save the gallery picture (a base64 .webp). `saved` is false if the last one was too recent. */
  savePicture(webp: string): Promise<ApiResult<{ saved: boolean }>>;
}

const newRequestId = (): string => (typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export function traderApi(send: Transport): TraderApi {
  async function call<T>(body: Record<string, unknown>, options?: { keepalive?: boolean }): Promise<ApiResult<T>> {
    // One more try on a dropped connection: the same request id means the server counts it once.
    const res = (await send(body, options)) ?? (await send(body, options));
    if (!res) return { ok: false, kind: 'offline', message: "We couldn't reach the school server. Check your Wi-Fi and try again." };
    const message = typeof res.body.error === 'string' ? res.body.error : 'Something went wrong. Please try again.';
    if (res.status === 200) return { ok: true, value: res.body as unknown as T };
    if (res.status === 401) return { ok: false, kind: 'signin', message };
    if (res.status === 403) return { ok: false, kind: 'off', message };
    if (res.status === 409) return { ok: false, kind: 'stale', message };
    if (res.status === 400) return { ok: false, kind: 'refused', message, game: res.body.game as Game | undefined, version: res.body.version as number | undefined };
    return { ok: false, kind: 'busy', message };
  }
  return {
    load: () => call<Loaded>({ action: 'load' }),
    act: (version, actions, options) => call<MoveReply>({ action: 'act', requestId: newRequestId(), version, actions }, options),
    fight: (version, move, ask, extra) => call<MoveReply>({ action: 'fight', requestId: newRequestId(), version, move, ...(ask ? { ask } : {}), ...(extra?.perfect ? { perfect: true } : {}), ...(extra?.report ? { report: extra.report } : {}) }),
    junk: (version, ask, run) => call<MoveReply>({ action: 'junk', requestId: newRequestId(), version, ...(ask ? { ask } : {}), ...(run ? (run.kind === 'gate' ? { run: 'gate' } : { run: 'finish', bumps: run.bumps, crates: run.crates }) : {}) }),
    deal: (version, take) => call<MoveReply>({ action: 'deal', requestId: newRequestId(), version, take }),
    chooseSeason: (choice, picture) => call<Loaded>({ action: 'load', seasonChoice: choice, ...(picture ? { picture } : {}) }),
    gallery: () => call({ action: 'gallery' }),
    gifts: () => call({ action: 'gifts' }),
    sticker: (owner, sticker) => call({ action: 'sticker', owner, sticker }),
    savePicture: (webp) => call({ action: 'picture', picture: webp }),
  };
}

/** Is Star Trader switched on for this class? (Teachers use this, and the dashboard card.) */
export async function fetchTraderEnabled(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['trader_enabled'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Star Trader setting.');
  return row.trader_enabled === true;
}

export interface TraderSettings {
  enabled: boolean;
  jumps: number;
  loans: boolean;
  maths: 'off' | 'choose' | 'on';
}

export async function fetchTraderSettings(classId?: string | null): Promise<TraderSettings> {
  const row = await readSettings(['trader_enabled', 'trader_jumps', 'trader_loans', 'trader_maths'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Star Trader settings.');
  return {
    enabled: row.trader_enabled === true,
    jumps: typeof row.trader_jumps === 'number' ? row.trader_jumps : 10,
    loans: row.trader_loans !== false,
    maths: row.trader_maths === 'off' || row.trader_maths === 'on' ? row.trader_maths : 'choose',
  };
}

export async function saveTraderSettings(s: TraderSettings, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_trader', { enabled: s.enabled, jumps: s.jumps, loans: s.loans, maths: s.maths, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** Teacher: put one pupil's ship back at the start. */
export async function resetTraderShip(student: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_reset_trader', { student });
  if (error) throw new FriendlyError('We couldn’t reset that ship.');
}

/** Teacher: is the Star Forge open for this class? */
export async function fetchTraderForge(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['trader_forge'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Star Forge setting.');
  return row.trader_forge === true;
}

/** Teacher: open or close the Star Forge for a class (or the whole school's default). */
export async function saveTraderForge(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_trader_forge', { enabled, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** Teacher: can pupils type their own names in the Star Forge? (On unless switched off.) */
export async function fetchTraderForgeTyping(classId?: string | null): Promise<boolean> {
  const row = await readSettings(['trader_forge_typing'], classId);
  if (!row) throw new FriendlyError('We couldn’t load the Forge names setting.');
  return row.trader_forge_typing !== false;
}

/** Teacher: let pupils type Forge names, or use only the word lists, for a class (or the whole school's default). */
export async function saveTraderForgeTyping(enabled: boolean, classId: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_set_trader_forge_typing', { enabled, target_class: classId });
  forgetSettings();
  if (error) throw new FriendlyError('We couldn’t change that.');
}

/** Teacher: take away every name one pupil typed in the Star Forge (the word-list names stay). */
export async function clearTraderForgeNames(student: string): Promise<void> {
  const { error } = await supabase.rpc('teacher_clear_trader_names', { target: student });
  if (error) throw new FriendlyError('We couldn’t clear those names.');
}

/** Teacher: the built systems of one class's pupils, for the projector tour (system names only, never pupils'). */
export async function fetchClassSystems(classId: string): Promise<SystemDesign[]> {
  const { data, error } = await supabase.rpc('teacher_trader_class_systems', { target_class: classId });
  if (error) throw new FriendlyError('We couldn’t load the class’s systems.');
  return Array.isArray(data) ? (data as SystemDesign[]) : [];
}
