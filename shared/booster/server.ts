/**
 * Booster Draft's own server steps (docs/BOOSTER-PLAN.md): the way into a class's table and counting a finished one. Questions,
 * saves and games at home are the shared `duo` function's. Run by supabase/functions/booster, the tests and the preview.
 */
import { readNote, signNote } from '../duo/signed';
import type { TableEnd, TableTicket } from './room';

/** Counted only for a pupil who played at least this much of it themselves. */
export const PLAYED_SHARE = 0.5;

export interface Rooms { name: string; teacher: boolean; rooms: { id: string; name: string }[] }
export interface BoosterServices {
  now(): number;
  secret: string;
  /** The rooms' address, https. */
  rooms: string;
  settings(player: string): Promise<{ enabled: boolean; friends: boolean } | null>;
  /** The class tables this player may sit at: a pupil's own class, a teacher's classes. Null: none. */
  roomsFor(player: string): Promise<Rooms | null | 'busy'>;
  peek(url: string): Promise<{ here: number; playing: boolean } | null>;
  finish(player: string, end: { key: string; won: boolean; add: Record<string, number>; best: Record<string, number> }): Promise<boolean | 'busy'>;
  progressChanged(player: string): Promise<void>;
}
export interface Reply { status: number; body: Record<string, unknown> }
export interface RoomLine { id: string; name: string; here: number; playing: boolean }

const ok = (body: object): Reply => ({ status: 200, body: body as Record<string, unknown> });
const no = (error: string, code: string, status = 403): Reply => ({ status, body: { error, code } });

export async function handleBooster(s: BoosterServices, player: string, body: Record<string, unknown>): Promise<Reply> {
  const set = await s.settings(player);
  if (!set) return no('The game is busy. Try again soon.', 'busy', 503);
  if (!set.enabled) return no('Your teacher has turned this game off for now.', 'off');

  if (body.type === 'finish') {
    const e = await readNote<TableEnd>(s.secret, 'end', body.end, s.now());
    if (!e || e.game !== 'booster' || e.p !== player || typeof e.key !== 'string') return no('That game couldn’t be counted.', 'end');
    if (e.mine < PLAYED_SHARE) return ok({ counted: false });
    // Winning means first among at least three pupils, or two when only two came.
    const counted = await s.finish(player, {
      key: e.key, won: e.pupils >= 2 && e.place === 1,
      add: { battles: e.wins, podium: e.pupils >= 4 && e.place <= 3 ? 1 : 0, class: e.pupils >= 2 ? 1 : 0 }, best: { crowns: e.crowns, table: e.pupils },
    });
    if (counted === 'busy') return no('The game is busy. Try again soon.', 'busy', 503);
    if (counted) await s.progressChanged(player);
    return ok({ counted });
  }
  if (!set.friends || !s.secret || !s.rooms) return ok({ rooms: [] });
  const mine = await s.roomsFor(player);
  if (mine === 'busy') return no('The game is busy. Try again soon.', 'busy', 503);
  if (!mine) return ok({ rooms: [] });
  const ticket = (table: string, watch: boolean) => signNote(s.secret, 'ticket', { game: 'booster', table, p: player, name: mine.name, teacher: mine.teacher, watch } satisfies TableTicket, s.now());

  if (body.type === 'rooms') {
    const rooms = await Promise.all(mine.rooms.slice(0, 8).map(async (r): Promise<RoomLine> => {
      const p = await s.peek(`${s.rooms}/table/${r.id}/peek?ticket=${await ticket(r.id, true)}`);
      return { ...r, here: p?.here ?? 0, playing: p?.playing ?? false };
    }));
    return ok({ rooms, teacher: mine.teacher });
  }
  if (body.type === 'join') {
    const r = mine.rooms.find((x) => x.id === body.room);
    if (!r) return no('That isn’t your class’s table.', 'room');
    const url = `${s.rooms.replace(/^http/, 'ws')}/table/${r.id}/ws?ticket=${await ticket(r.id, mine.teacher && body.watch === true)}`;
    return ok({ url, name: mine.name });
  }
  return no('That couldn’t be read.', 'bad', 400);
}
