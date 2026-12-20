import { describe, expect, it } from 'vitest';
import { SIZE } from '../config/balance';
import { HINT_BIG, HINT_FIT, HINT_NEXT, countPlotsLeft, inLastPlots, lastPlotsLimit, plotHint } from '../render/plotMarks';
import { buildRoundConfig } from './economy';
import { generateMap } from './mapgen';
import { defaultSave } from './save';
import { BUILT, MV_NONE, PLOT, RISE_TIME, RISING, World, type WObj } from './world';

/** A Suburb round with no helpers or random events in the way (offerOvertime off: the clock just runs). */
function suburbWorld(): World {
  const save = defaultSave(0);
  const cfg = { ...buildRoundConfig(save, 'suburb'), goldChance: 0, helpers: 0 };
  return new World(generateMap('suburb'), cfg, { demo: true, seed: 7 });
}

/** The smallest static plot on the map, with the spout parked on it. */
function parkOnSmallestPlot(w: World): WObj {
  const o = w.objects.filter((p) => p.mv === MV_NONE && !p.event).sort((a, b) => a.f - b.f)[0];
  w.main.x = o.x;
  w.main.z = o.z;
  w.main.vx = w.main.vz = 0;
  return o;
}

describe('Spout Town plots', () => {
  it('builds a plot that fits once: plot, rising, built, paid like a swallow, never built again', () => {
    const w = suburbWorld();
    expect(w.objects.every((o) => o.state === PLOT || o.event)).toBe(true);
    const o = parkOnSmallestPlot(w);
    expect(o.f).toBeLessThanOrEqual(SIZE.fit * w.main.r);

    w.step(1 / 60);
    expect(o.state).toBe(RISING);
    const builds = w.events.filter((e) => e.k === 'build' && e.o === o);
    expect(builds).toHaveLength(1);
    expect(w.eaten).toBe(1);
    expect(w.cash).toBeGreaterThan(0);
    expect(w.eatenByType.get(o.t)).toBe(1);
    expect(o.y).toBeLessThan(o.baseY);

    // It rises for RISE_TIME, then stands built at its own height and stays.
    for (let t = 0; t < RISE_TIME + 0.2; t += 1 / 60) w.step(1 / 60);
    expect(o.state).toBe(BUILT);
    expect(o.y).toBe(o.baseY);
    expect(w.events.filter((e) => e.k === 'build' && e.o === o)).toHaveLength(1);
    expect(w.eatenByType.get(o.t)).toBe(1);

    // Movers stay parked until they are built.
    const mover = w.objects.find((p) => p.mv !== MV_NONE && p.state === PLOT);
    if (mover) {
      const at = [mover.x, mover.z];
      for (let i = 0; i < 60; i++) w.step(1 / 60);
      if (mover.state === PLOT) expect([mover.x, mover.z]).toEqual(at);
    }
  });

  it('gives each plot the right fit hint colour', () => {
    expect(plotHint(1, 1.2, 2)).toBe(HINT_FIT);
    expect(plotHint(1.2, 1.2, 2)).toBe(HINT_FIT);
    expect(plotHint(1.5, 1.2, 2)).toBe(HINT_NEXT);
    expect(plotHint(2.5, 1.2, 2)).toBe(HINT_BIG);
  });

  it('the last-10% help: 10% of the plots, at least one, never when nothing is left', () => {
    expect(lastPlotsLimit(200)).toBe(20);
    expect(lastPlotsLimit(30)).toBe(3);
    expect(lastPlotsLimit(4)).toBe(1);
    expect(inLastPlots(20, 200)).toBe(true);
    expect(inLastPlots(21, 200)).toBe(false);
    expect(inLastPlots(0, 200)).toBe(false);
    expect(inLastPlots(1, 4)).toBe(true);
    const w = suburbWorld();
    const total = w.objects.filter((o) => o.w > 0).length;
    expect(countPlotsLeft(w)).toBe(total);
    const o = parkOnSmallestPlot(w);
    w.step(1 / 60);
    expect(o.state).toBe(RISING);
    expect(countPlotsLeft(w)).toBe(total - 1);
  });
});
