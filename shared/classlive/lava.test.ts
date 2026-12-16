import { describe, expect, it } from 'vitest';
import { advanceLava, buildTarget, colsOf, fireballAt, freshLavaMine, GRID, isLava, LAVA_W, lavaAnswered, lavaBuild, lavaDone, lavaQuestionFor, lavaRescue, lavaUse, MAX_BRICKS, makeLavaRound, newLava, PATTERNS, patternTiles, sinking, stepLava, tileAt, tileCentre, tilesOf, type LavaGame } from './lava';
import { PRETEND_CLASS, PRETEND_TEACHER, pretendClass, pretendClock, rng } from './pretendClass';
import { classLiveStep } from './server';

describe('Floor is Lava', () => {
  it('has power-up time before rounds 1, 4, 7 (bricks earned, none in the run, a tap switches on power-ups, a stopped round scores nothing), glows and sinks tiles, walls off lava, bricks rebuild and rescue, and a pretend class plays a timed game to the end', async () => {
    // Rules: the floor glows a share, always leaves room, sunk tiles are walls and cool back after two rounds.
    const g: LavaGame = newLava('volcano', 6);
    // The floor is wide (LAVA_W): 13 columns of square tiles by 8 rows.
    const cols = colsOf(g.w);
    const TILES = tilesOf(g.w);
    expect([g.w, cols, g.sunk.length]).toEqual([LAVA_W, 13, 104]);
    const r1 = makeLavaRound(g, 1, 0, rng(1), 25);
    // Round 1 begins with power-up time (20 s by default), then a short ready, then the run.
    expect([r1.readyAt, r1.askTo, r1.startAt, r1.runEnd]).toEqual([0, 20_000, 23_500, 29_500]);
    expect(r1.glow.length).toBeGreaterThan(5);
    expect(TILES - sinking(r1).length).toBeGreaterThanOrEqual(17);
    for (const i of sinking(r1)) g.sunk[i] = 3;
    g.round = { ...r1, n: 2 };
    const lava = sinking(r1)[0];
    const c = tileCentre(lava, cols);
    // Walking from a rock tile next to it into the lava is blocked (unless Fire boots).
    const side = [1, -1].map((d) => lava + d).find((i) => i >= 0 && i < TILES && !isLava(g, i, 2) && Math.floor(i / cols) === Math.floor(lava / cols));
    if (side !== undefined) {
      const from = tileCentre(side, cols);
      const dir = { x: Math.sign(c.x - from.x), y: 0 };
      let m = { p: from, v: { x: 0, y: 0 } };
      for (let k = 0; k < 8; k++) m = stepLava(m, dir, 50, g, 0, { boost: false, boots: false });
      expect(tileAt(m.p, cols)).not.toBe(lava);
      let b = { p: from, v: { x: 0, y: 0 } };
      for (let k = 0; k < 8; k++) b = stepLava(b, dir, 50, g, 0, { boost: false, boots: true });
      expect(tileAt(b.p, cols)).toBe(lava);
    }
    expect([isLava(g, lava, 3), isLava(g, lava, 4)]).toEqual([true, false]);
    // Every pattern stays on the floor, uses the whole width, and the round's things stay inside 0..w.
    expect(r1.w).toBe(LAVA_W);
    for (const pat of PATTERNS) {
      const tiles = patternTiles(pat, 6, rng(3), cols);
      expect(tiles.every((i) => i >= 0 && i < TILES)).toBe(true);
      expect(Math.max(...tiles.map((i) => i % cols))).toBeGreaterThan(GRID);
    }
    for (let n = 1; n <= 12; n++) {
      const rg = newLava('forge', 7);
      const r = makeLavaRound(rg, n, 0, rng(n), 25);
      expect([...r.bubbles, ...r.crust, ...r.items].every((c) => c.x > 0 && c.x < LAVA_W && c.y > 0 && c.y < 1)).toBe(true);
      expect([...r.glow, ...r.late].every((i) => i >= 0 && i < TILES)).toBe(true);
      if (r.fireball) expect(r.fireball.span).toBe(r.fireball.axis === 'x' ? LAVA_W : 1);
    }
    // The pupils' avatars can run right across it and stop at its edge (0 to w), and a square old game stays square.
    const run = stepLava({ p: { x: 1.5, y: 0.5 }, v: { x: 0, y: 0 } }, { x: 1, y: 0 }, 100, { sunk: g.sunk, w: g.w, round: null }, 0, { boost: true, boots: false });
    expect(run.p.x).toBeGreaterThan(1.5);
    let edge = { p: { x: 1.5, y: 0.5 }, v: { x: 0, y: 0 } };
    for (let k = 0; k < 40; k++) edge = stepLava(edge, { x: 1, y: 0 }, 100, { sunk: g.sunk, w: g.w, round: null }, 0, { boost: true, boots: false });
    expect(edge.p.x).toBeCloseTo(LAVA_W - 0.03, 5);
    let old = { p: { x: 0.5, y: 0.5 }, v: { x: 0, y: 0 } };
    for (let k = 0; k < 40; k++) old = stepLava(old, { x: 1, y: 0 }, 100, { sunk: Array(64).fill(0), round: null }, 0, { boost: true, boots: false });
    expect(old.p.x).toBeCloseTo(0.97, 5);
    expect(tileAt({ x: 1.6, y: 0.99 }, cols)).toBe(TILES - 1);
    expect(fireballAt({ axis: 'x', at: 0.5, r: 0.06, periodMs: 1000, span: LAVA_W }, 500).x).toBeCloseTo(LAVA_W + 0.1, 5);
    const sq: LavaGame = { ...newLava('volcano', 6), w: undefined, sunk: Array(64).fill(0) };
    const rs = makeLavaRound(sq, 5, 0, rng(2), 20);
    expect([rs.w, ...[...rs.bubbles, ...rs.crust, ...rs.items].map((c) => c.x < 1)]).not.toContain(false);
    expect(rs.glow.every((i) => i < 64)).toBe(true);
    // A right answer earns a brick; a brick rebuilds lava within reach; two bricks pull a friend off the raft.
    g.mine.a = freshLavaMine(0);
    g.mine.b = { ...freshLavaMine(1), raftIn: 1 };
    g.mine.a.spot = c;
    expect(lavaAnswered(g, 'a', true, ['a', 'b'], 100)).toMatchObject({ ok: true, purpose: 'brick' });
    expect(lavaAnswered(g, 'a', true, ['a', 'b'], 200)).toEqual({ ok: false, reason: 'too_soon' });
    expect(buildTarget(g, g.round, c)).toBe(lava);
    expect(lavaBuild(g, 'a', lava, { x: c.x + 0.5, y: c.y }, 300)).toEqual({ ok: false, reason: 'far' });
    expect(lavaBuild(g, 'a', lava, c, 300)).toMatchObject({ ok: true });
    expect(isLava(g, lava, 2)).toBe(false);
    g.mine.a.bricks = 2;
    expect(lavaRescue(g, 'a', ['a', 'b'], 400)).toMatchObject({ ok: true, friend: 'b' });
    expect(g.mine.b.raftRight).toBe(5);

    // Power-up time: only rounds 1, 4, 7 have it; each right answer earns a brick (a wrong one costs nothing), at most
    // MAX_BRICKS, and the big screen gets no event for it. An answer asked in time still counts until the run starts.
    const e: LavaGame = newLava('dragon', 7, 15);
    const who = ['p', 'q', 'r'];
    e.mine.p = freshLavaMine(0);
    e.mine.q = freshLavaMine(1);
    e.mine.r = { ...freshLavaMine(2), raftIn: 1 };
    expect([1, 2, 3, 4, 5, 7].map((n) => makeLavaRound(e, n, 0, rng(n), 3).askTo !== undefined)).toEqual([true, false, false, true, false, true]);
    const e1 = (e.round = makeLavaRound(e, 1, 4000, rng(4), 3));
    expect([e.askMs, e1.readyAt, e1.askTo, e1.startAt, e1.runEnd]).toEqual([15_000, 4000, 19_000, 22_500, 29_500]);
    expect([lavaQuestionFor(e, 'p', 5000), lavaQuestionFor(e, 'p', 19_000), lavaQuestionFor(e, 'p', 20_000, true), lavaQuestionFor(e, 'p', 22_600, true)]).toEqual(['brick', null, 'brick', null]);
    expect(lavaAnswered(e, 'p', false, who, 5000)).toEqual({ ok: true, purpose: 'brick', events: [] });
    expect(e.mine.p.bricks).toBe(0);
    for (let i = 0; i < MAX_BRICKS; i++) expect(lavaAnswered(e, 'p', true, who, 7000 + i * 2000)).toEqual({ ok: true, purpose: 'brick', events: [] });
    expect([e.mine.p.bricks, lavaQuestionFor(e, 'p', 14_000), lavaAnswered(e, 'p', true, who, 15_000)]).toEqual([MAX_BRICKS, null, { ok: false, reason: 'not_now' }]);
    expect(lavaAnswered(e, 'q', true, who, 20_000)).toMatchObject({ ok: true, purpose: 'brick' });
    // No questions during the inRun, except for a pupil on the raft (out of play, so they have time).
    const inRun = e1.startAt + 1000;
    expect([lavaQuestionFor(e, 'q', inRun, true), lavaAnswered(e, 'q', true, who, inRun), lavaQuestionFor(e, 'r', inRun)]).toEqual([null, { ok: false, reason: 'not_now' }, 'raft']);
    // A tap switches on a power-up that was inRun over, not before the inRun, and only if they hold one.
    expect(lavaUse(e, 'q', who, inRun)).toEqual({ ok: false, reason: 'none' });
    e.mine.q.held = 'boots';
    expect([lavaUse(e, 'q', who, e1.startAt - 1), lavaUse(e, 'r', who, inRun)]).toEqual([{ ok: false, reason: 'not_now' }, { ok: false, reason: 'not_now' }]);
    expect(lavaUse(e, 'q', who, inRun)).toMatchObject({ ok: true, events: [{ type: 'lava_power', power: 'boots' }] });
    expect([e.mine.q.held, e.mine.q.bootsIn, lavaUse(e, 'q', who, inRun + 100)]).toEqual([null, 1, { ok: false, reason: 'none' }]);
    // Games made before power-up time keep asking during the inRun.
    const pre = newLava('volcano', 7);
    delete pre.askMs;
    pre.mine.p = freshLavaMine(0);
    pre.round = makeLavaRound(pre, 1, 0, rng(6), 1);
    expect([pre.round.askTo, lavaQuestionFor(pre, 'p', 2000), lavaUse(pre, 'p', ['p'], 2000)]).toEqual([undefined, 'brick', { ok: false, reason: 'not_now' }]);
    // The session's time runs out in power-up time: the round stops and nobody scores.
    const st = newLava('forge', 7, 15);
    st.mine.p = freshLavaMine(0);
    advanceLava(st, 4000, ['p'], {}, rng(5));
    expect(st.round!.askTo).toBe(19_000);
    advanceLava(st, 9000, ['p'], {}, rng(5), true);
    expect([st.round!.stopped, st.mine.p.score, st.mine.p.up, lavaDone(st, 9000)]).toEqual([true, 0, 0, true]);

    // A pretend class of 20 plays 3 minutes; the projector asks every half second.
    const clock = pretendClock();
    const pc = pretendClass({ size: 20, seed: 5, clock, later: clock.later });
    const room = (await classLiveStep(pc.services, PRETEND_TEACHER, { action: 'open', classId: PRETEND_CLASS, activity: 'lava', map: 'forge', length: 3, run: 7, ask: 15 })).body.room as number;
    await pc.joinAll();
    await classLiveStep(pc.services, PRETEND_TEACHER, { action: 'start', room });
    pc.play(room);
    for (let s = 0; s < 3 * 60 + 30; s += 0.5) {
      await clock.run(clock.now() + 500);
      await classLiveStep(pc.services, PRETEND_TEACHER, { action: 'view', room });
    }
    const done = pc.db.rooms.get(room)!;
    expect(done.session.state).toBe('over');
    const lg = done.session.game as LavaGame;
    expect([lg.map, lg.runS, lg.askMs]).toEqual(['forge', 7, 15_000]);
    expect(lg.round!.n).toBeGreaterThan(8);
    expect(lg.w).toBe(LAVA_W);
    expect(Object.values(lg.mine).every((m) => m.spot.x > 0 && m.spot.x < LAVA_W && m.spot.y > 0 && m.spot.y < 1)).toBe(true);
    expect(Math.max(...Object.values(lg.mine).map((m) => m.spot.x))).toBeGreaterThan(1.1);
    const mines = Object.values(lg.mine);
    expect(mines.some((m) => m.up > 0) && mines.some((m) => m.falls > 0) && mines.some((m) => m.climbs > 0)).toBe(true);
    expect(lg.builtAll).toBeGreaterThan(0);
    // Bricks came from power-up time, and some pupils tapped to switch on a power-up. The big screen never hears who earned a brick.
    expect(mines.some((m) => m.right > 0) && mines.some((m) => m.powersUsed > 0)).toBe(true);
    expect(done.screen.events.some((e) => e.type === 'lava_power')).toBe(true);
    const paid = [...pc.db.paid.values()].find((p) => p.activity === 'lava')!;
    expect(paid.players.every((p) => p.points >= 1 && p.points <= 10)).toBe(true);
    expect(paid.players.some((p) => (p.extra?.lava_rounds ?? 0) > 0)).toBe(true);
    expect(paid.players.filter((p) => p.champion).length).toBeGreaterThan(0);
  }, 60_000);
});
