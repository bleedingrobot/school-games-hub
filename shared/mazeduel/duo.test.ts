import { describe, expect, it } from 'vitest';
import type { Seat } from '../duo/types';
import { LEVELS, WORLDS, rivalSkill, readSetup } from './config';
import mazeduel, { type MazeState, type MazeView } from './duo';
import { bestRoute, makeMaze, stepTo, type Dir } from './maze';

const start = (setup: unknown, bots: [boolean, boolean], seed = 5) => mazeduel.start({ seed, setup: readSetup(setup), bots, picks: ['fox', 'panda'] });
const look = (s: MazeState, seat: Seat = 0) => mazeduel.view(s, seat) as MazeView;
const until = (s: MazeState, ph: MazeView['ph']) => {
  for (let i = 0; i < 4000 && look(s).ph !== ph; i++) mazeduel.tick(s, 50);
};

describe('Maze Duel', () => {
  it('grows mazes that are fair to both corners, the same every time from the same seed', () => {
    for (const world of WORLDS) {
      for (let seed = 1; seed < 6; seed++) {
        const maze = makeMaze(seed * 91, world);
        const way = [0, 1].map((s) => bestRoute({ maze, dug: [], shut: [] }, maze.starts[s], maze.keys[s]).steps);
        expect(way[0]).toBe(way[1]);
        expect(way[0]).toBeLessThan(200);
      }
    }
  });

  it('plays a rival in every place to a result, with small pictures for slow wifi', () => {
    for (let level = 4; level < LEVELS.length; level += 5) {
      const s = start({ level }, [true, true], level + 1);
      let biggest = 0;
      let ms = 0;
      while (!mazeduel.over(s) && ms < 15 * 60_000) {
        mazeduel.tick(s, 50);
        ms += 50;
        if (ms % 2000 === 0) biggest = Math.max(biggest, JSON.stringify(look(s)).length);
      }
      expect(mazeduel.over(s), LEVELS[level].rival).not.toBeNull();
      expect(biggest).toBeLessThan(1100);
    }
  });

  it('puts right answers in the bag, and shrugs off junk', () => {
    const s = start({ world: 0 }, [false, true]);
    for (const id of ['a', 'b']) mazeduel.boost(s, 0, { id, right: true, quick: false } as never);
    until(s, 'run');
    expect(look(s).bag).toHaveLength(3);
    const still = JSON.stringify(s.bodies[0]);
    for (const junk of [null, 'win', { d: 9 }, { use: 'rocket' }, { d: '1' }, [1], { pull: 1 }]) mazeduel.input(s, 0, junk);
    expect(JSON.stringify(s.bodies[0])).toBe(still);
  });

  it('counts a turn at the corner where the pupil made it, though the message came late', () => {
    const s = start({ world: 0 }, [false, false]);
    for (const seat of [0, 1] as Seat[]) for (const id of ['a', 'b']) mazeduel.boost(s, seat, { id: `${seat}${id}`, right: false, quick: false } as never);
    until(s, 'run');
    const maze = makeMaze(look(s).seed, WORLDS[0]);
    const open = (at: number, d: Dir) => maze.cells[stepTo(maze.size, at, d)] === 1 && stepTo(maze.size, at, d) !== maze.exit;
    // Run until a corner with a side turning is one tile behind, then ask for that turning.
    const b = s.bodies[0];
    b.want = ([0, 1, 2, 3] as Dir[]).find((d) => open(b.at, d)) ?? -1;
    let corner = -1;
    let side: Dir = 0;
    for (let i = 0; i < 400 && corner < 0; i++) {
      const at = b.at;
      const from = b.dir;
      mazeduel.tick(s, 50);
      if (b.to === -1) b.want = ([0, 1, 2, 3] as Dir[]).find((d) => open(b.at, d) && d !== (b.dir + 2) % 4) ?? (((b.dir + 2) % 4) as Dir);
      const turning = ([0, 1, 2, 3] as Dir[]).find((d) => open(at, d) && stepTo(maze.size, at, d) !== b.at && d !== (from + 2) % 4);
      if (b.at !== at && from !== -1 && turning !== undefined) [corner, side] = [at, turning];
    }
    expect(corner).toBeGreaterThan(0);
    mazeduel.input(s, 0, { d: side, at: corner });
    const next = stepTo(maze.size, corner, side);
    expect([b.at, b.to]).toContain(next);
  });

  it('makes a rival a little easier after each loss', () => {
    const hard = rivalSkill(readSetup({ level: 29 }));
    const eased = rivalSkill(readSetup({ level: 29, ease: 4 }));
    expect(eased.pace).toBeLessThan(hard.pace);
    expect(eased.think).toBeGreaterThan(hard.think);
    expect(readSetup({ level: 29, ease: 99 }).ease).toBe(0);
  });
});
