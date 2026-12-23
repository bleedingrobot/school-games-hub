import { describe, expect, it } from 'vitest';
import { readNote, signNote } from '../duo/signed';
import { battle } from './battle';
import { TOUR } from './config';
import { ClassRoom, TABLE_MATCH, TICK_MS, type RoomSaved } from './room';
import { handleBooster, type BoosterServices } from './server';
import { inputTable, places, startTable, tickTable, viewTable, type Table } from './table';

const seats = (n: number, bot: number | null = 0.6) => Array.from({ length: n }, (_, i) => ({ name: `P${i}`, bot }));

describe('Booster Draft', () => {
  it('plays every Tour table to a result, the same after a restart, with nobody over the line’s length', () => {
    TOUR.forEach((stop, k) => {
      const open = () => startTable({ seed: k + 1, seats: seats(stop.seats), twist: stop.twist, clocks: true });
      let t: Table = open();
      const twin = open();
      let n = 0;
      for (; t.phase !== 'over' && n < 12_000; n++) {
        tickTable(t, 100);
        tickTable(twin, 100);
        if (n % 200 === 0) t = JSON.parse(JSON.stringify(t)) as Table;
        if (n % 50 === 0) for (const s of t.seats) expect(s.line.length).toBeLessThanOrEqual(stop.twist.line ?? 6);
      }
      expect(t.phase, stop.name).toBe('over');
      expect(t).toEqual(twin);
      expect(Math.min(...places(t))).toBe(1);
    });
  });

  it('gives both sides the same battle, and swapping sides swaps the winner of a plain one', () => {
    const [big, small] = [[{ c: 6, l: 2, b: 3, h: 3 }], [{ c: 0, l: 1, b: 0, h: 0 }]];
    expect(battle(big, small, 9)).toEqual(battle(big, small, 9));
    expect([battle(big, small, 9).winner, battle(small, big, 9).winner]).toEqual([0, 1]);
  });

  it('takes a keep once, whatever wifi repeats, and never shows anyone else’s pack', () => {
    const t = startTable({ seed: 4, seats: [{ name: 'Ana', bot: null }, { name: 'Ben', bot: null }], clocks: true });
    const before = viewTable(t, 0).me?.pack as number[];
    inputTable(t, 0, { keep: 1, at: 0 });
    inputTable(t, 0, { keep: 0, at: 0 });
    for (const bad of [null, 'x', { keep: 99, at: 1 }, { feed: -1 }, { line: [0, 0] }]) inputTable(t, 0, bad);
    const me = viewTable(t, 0).me;
    expect(me?.kept).toBe(1);
    expect(me?.line.map((p) => p[0])).toEqual([before[1] % 100]);
    // Ben has not passed theirs on yet.
    expect(me?.pack).toBeNull();
    expect(JSON.stringify(viewTable(t, null))).not.toContain('"pack"');
  });

  it('runs a class in one room: a drop, a sleep and a latecomer, and signs a result for each', () => {
    const got: Record<string, string[]> = {};
    const send = (id: string, text: string) => { (got[id] ??= []).push(text); };
    const pupil = (id: string) => ({ id, name: id, teacher: false, watch: false });
    let now = 1000;
    let room = new ClassRoom('room', () => 7, send, now);
    for (const id of ['ana', 'ben', 'cy']) room.join(pupil(id), now);
    room.message('ana', JSON.stringify({ go: 1 }), now);
    expect(room.phase).toBe('play');
    room.drop('ben', now);
    for (let n = 0; room.phase === 'play' && n < 6000; n++) {
      now += TICK_MS;
      if (n === 400) room.join(pupil('dee'), now);
      if (n === 500) {
        // The room slept and woke up: everyone comes back.
        room = new ClassRoom('room', () => 7, send, now, JSON.parse(JSON.stringify(room.saved())) as RoomSaved);
        for (const id of ['ana', 'cy', 'dee']) room.join(pupil(id), now);
      }
      if (n % 20 === 0) for (const id of ['ana', 'cy', 'dee']) room.message(id, '{"p":1}', now);
      room.tick(now);
    }
    expect(room.phase).toBe('over');
    expect(room.unsigned.map((e) => e.p).sort()).toEqual(expect.arrayContaining(['ana', 'cy']));
    expect(room.unsigned.every((e) => e.pupils >= 2 && e.place >= 1)).toBe(true);
  });

  it('lets a pupil sit only at their own class’s table, and counts a class draft once, from the room’s own note', async () => {
    const counted: unknown[] = [];
    const s: BoosterServices = {
      now: () => 5000, secret: 'sh', rooms: 'https://rooms.test',
      settings: async () => ({ enabled: true, friends: true }),
      roomsFor: async () => ({ name: 'Ana', teacher: false, rooms: [{ id: 'mine', name: 'Room 1' }] }),
      peek: async () => ({ here: 3, playing: false }),
      finish: async (_, end) => { counted.push(end); return counted.length === 1; },
      progressChanged: async () => undefined,
    };
    expect((await handleBooster(s, 'ana', { type: 'rooms' })).body.rooms).toEqual([{ id: 'mine', name: 'Room 1', here: 3, playing: false }]);
    expect((await handleBooster(s, 'ana', { type: 'join', room: 'theirs' })).status).toBe(403);
    const { url } = (await handleBooster(s, 'ana', { type: 'join', room: 'mine', watch: true })).body;
    const ticket = await readNote<{ watch: boolean; p: string }>('sh', 'ticket', new URL(url as string).searchParams.get('ticket'), 5000);
    expect(ticket).toMatchObject({ p: 'ana', watch: false });
    const end = { m: 0, game: 'booster', p: 'ana', key: 'k', place: 1, seats: 6, pupils: 3, wins: 4, crowns: 10, seen: 9, mine: 1, secs: 600 };
    const note = await signNote('sh', 'end', end, 5000);
    expect((await handleBooster(s, 'ben', { type: 'finish', end: note })).status).toBe(403);
    expect((await handleBooster(s, 'ana', { type: 'finish', end: await signNote('no', 'end', end, 5000) })).status).toBe(403);
    expect((await handleBooster(s, 'ana', { type: 'finish', end: note })).body).toEqual({ counted: true });
    expect((await handleBooster(s, 'ana', { type: 'finish', end: note })).body).toEqual({ counted: false });
    expect(counted[0]).toMatchObject({ key: 'k', won: true });
    expect(TABLE_MATCH).toBeGreaterThan(1e11);
  });
});
