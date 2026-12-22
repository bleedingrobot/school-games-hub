import { describe, expect, it } from 'vitest';
import { NESTS } from './config';
import egg, { type EggState, type EggView } from './duo';
import { afterNest, afterWatch, canPlay, familyOf, mergeSaves, newSave, nextNest, openNests, readSave } from './nests';
import { spawn } from './sim';

const start = (nest: number, bots: [boolean, boolean], seed = 5, soft = 0): EggState =>
  egg.start({ seed, setup: { nest, soft }, bots, picks: [egg.readPick(null, 0, { nest, soft }), egg.readPick(null, 1, { nest, soft })] });
const look = (s: EggState, seat: 0 | 1 = 0) => egg.view(s, seat) as EggView;
/** Both answer the break's questions right and close them, then the countdown runs. */
const answer = (s: EggState) => {
  for (const seat of [0, 1] as const) for (const id of ['a', 'b']) egg.boost(s, seat, { id, right: true, quick: false });
  egg.tick(s, 50);
  egg.input(s, 0, 'go');
  egg.input(s, 1, 'go');
  for (let ms = 0; ms < 2600; ms += 50) egg.tick(s, 50);
};

describe('Egg Attack', () => {
  it('ends every nest and the Egg Watch, nearly always saved by two computers, with small pictures, even from a saved copy', () => {
    let saved = 0;
    for (let nest = -1; nest < NESTS.length; nest++) {
      let s = start(nest, [true, true], 11 + nest);
      let biggest = 0;
      for (let ms = 0; !egg.over(s) && ms < 8 * 60_000; ms += 50) {
        egg.tick(s, 50);
        if (ms % 1000) continue;
        biggest = Math.max(biggest, JSON.stringify(look(s)).length);
        if (ms % 9000 === 0) s = JSON.parse(JSON.stringify(s)) as EggState;
      }
      const end = egg.over(s);
      expect(end, `nest ${nest + 1}`).toMatchObject({ winner: null });
      expect(biggest).toBeLessThan(760);
      if (nest >= 0) saved += end?.add?.[0].won ?? 0;
      else expect(end?.best?.[0].waves).toBeGreaterThan(3);
    }
    expect(saved).toBeGreaterThanOrEqual(NESTS.length - 4);
  }, 60_000);

  it('gives a bubble and a roar for right answers; a chomp shoos a dinosaur, and food brought home feeds the baby', () => {
    const s = start(1, [false, false]);
    answer(s);
    expect(look(s).p).toBe('play');
    expect(look(s).r[0].slice(6)).toEqual([3, 1]);
    const p = s.w.players[0];
    s.w.beasts = [];
    const b = spawn(s.w, 'compsognathus', p.x + 24, { raid: true });
    b.hp = 1;
    egg.input(s, 0, { x: p.x, y: p.y, v: 0.01, t: s.w.t, n: p.fix, b: 1 });
    expect(p.shooed).toBe(1);
    Object.assign(p, { x: 0, carry: 1 });
    egg.tick(s, 50);
    expect(look(s).g[0]).toBe(1);
    expect(p.fed).toBe(1);
  });

  it('judges a pupil on slow wifi by what their own screen showed: a jump they see is a jump', () => {
    const hit = (y: number) => {
      const s = start(0, [false, false]);
      answer(s);
      const p = s.w.players[0];
      Object.assign(p, { x: 200, bubble: 0, sx: 200 });
      const b = spawn(s.w, 'allosaurus', 225, { raid: true });
      Object.assign(b, { face: -1, atk: 'strike', move: 'bite', left: 6, n: 1, aim: 0 });
      const seen = s.w.t;
      for (let i = 0; i < 5; i++) egg.tick(s, 50);
      expect(p.hp).toBe(p.max);
      egg.input(s, 0, { x: 200, y, v: 0, t: seen, n: p.fix });
      egg.input(s, 0, { x: 200, y, v: 0, t: s.w.t - 2, n: p.fix });
      return p.max - p.hp;
    };
    expect(hit(216)).toBeGreaterThan(0);
    expect(hit(150)).toBe(0);
  });

  it('shrugs off junk and moves that are too fast, and the computer takes a seat over and gives it back', () => {
    const s = start(3, [false, false]);
    answer(s);
    const p = s.w.players[0];
    const was = [p.x, p.y];
    for (const junk of [null, 'win', {}, { x: 1 }, { x: NaN, y: 216, v: 0, t: 1, n: p.fix }, { x: 900, y: 216, v: 0, t: 1, n: p.fix + 1 }, [1, 2]]) egg.input(s, 0, junk);
    expect([p.x, p.y]).toEqual(was);
    egg.input(s, 0, { x: 900, y: 216, v: 2, t: 1, n: p.fix });
    expect(p.x).toBeLessThan(200);
    egg.computer(s, 0, true);
    for (let i = 0; i < 300; i++) egg.tick(s, 50);
    egg.computer(s, 0, false);
    const at = p.x;
    egg.input(s, 0, { x: at + 1, y: 216, v: 2, t: s.w.t, n: p.fix });
    for (let i = 0; i < 4; i++) egg.tick(s, 50);
    egg.input(s, 0, { x: at + 3, y: 216, v: 2, t: s.w.t, n: p.fix });
    expect(p.x).toBeCloseTo(at + 3, 0);
  });

  it('keeps a save safe: stars, the family, a new nest a day, softer after a loss, and the best of two devices', () => {
    const day = (today: string) => ({ today, unlimited: false, double: false });
    const win = { won: true, low: 90, fed: 9, shooed: 20, downs: 0, secs: 40 };
    let s = openNests(newSave(), day('2027-02-01'));
    expect([canPlay(s, 0), canPlay(s, 1), canPlay(s, -1), nextNest(s)]).toEqual([true, false, false, 0]);
    s = afterNest(s, 0, { ...win, won: false }).save;
    expect([s.lost[0], s.board.nests]).toEqual([1, 0]);
    for (let i = 0; i < 4; i++) {
      const r = afterNest(s, i, win);
      expect([r.mark, r.rex]).toEqual([7, i === 2 ? 'brick' : null]);
      s = openNests(r.save, day('2027-02-01'));
    }
    expect([s.lost[0], canPlay(s, -1), canPlay(s, 4), openNests(s, day('2027-02-02')).open]).toEqual([0, true, false, 5]);
    expect(familyOf(s)).toEqual(['rex', 'dash', 'brick']);
    expect(s.board).toEqual({ nests: 4, stars: 12, watch: 0, fast: 40 });
    expect(mergeSaves(newSave(), afterWatch(s, 7)).board).toEqual({ nests: 4, stars: 12, watch: 7, fast: 40 });
    expect(readSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(readSave({ stars: 'x', rex: 'goldie', hat: 'crown', board: { watch: -4 } })).toEqual(newSave());
  });
});
