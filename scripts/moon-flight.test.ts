import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { createRng, hashSeed } from '../src/games/moon/flight/src/kit/prng';
import { commanderOpen, emptyProgress, isUnlocked, recordRun, sanitizeProgress } from '../src/games/moon/flight/src/progress';
import { Flight, IDLE_INPUT, type PilotInput } from '../src/games/moon/flight/src/sim/flight';
import { hoverThrottle } from '../src/games/moon/flight/src/sim/lander';
import { ALL_SITES, COMMANDER_SITES, SITES, startConditions } from '../src/games/moon/flight/src/sim/sites';
import { Terrain } from '../src/games/moon/flight/src/sim/terrain';
// @ts-expect-error a plain node script with no types
import { licence, sourceList, OUT } from './moon-flight.mjs';

// Moon Touchdown's flight is built from src/games/moon/flight/ into public/moon/. After changing the flight, run
//   node scripts/moon-flight.mjs
it('has public/moon/ built from the flight as it is now, with the MIT notices kept', () => {
  expect(readFileSync(join(OUT, 'build/SOURCE.txt'), 'utf8') === sourceList(), 'public/moon/ is out of date: run node scripts/moon-flight.mjs').toBe(true);
  expect(readFileSync(join(OUT, 'LICENSE.txt'), 'utf8')).toBe(licence());
  expect(licence()).toMatch(/MIT License[\s\S]*499apps[\s\S]*three\.js/);
  expect(readFileSync(join(OUT, 'index.html'), 'utf8')).toContain('Based on Moon Touchdown by 499apps');
});

/** A careful pilot: falls free up high, brakes late (`brake`, m/s²) and leans toward the ring (at most `top` m/s).
 *  No Help, no maths fuel. A good player picks how hard to brake and how fast to cross, so the test tries a few. */
const PLANS = [1.5, 2.5, 4, 6].flatMap((brake) => [10, 14, 18, 22, 28].map((top) => ({ brake, top })));
function pilot(f: Flight, { brake, top }: (typeof PLANS)[number]): PilotInput {
  const s = f.state;
  const h = f.altitude;
  const want = -Math.sqrt(1.4 * 1.4 + 2 * brake * Math.max(0, h - 4));
  const throttle = s.vel.y > want + 3 ? 0 : hoverThrottle(s) * (h > 4 ? 1 + brake / 1.62 : 1) + 0.35 * (want - s.vel.y);
  const d = Math.hypot(s.pos.x, s.pos.z);
  const speed = Math.min(top, 0.12 * d, h < 30 ? h * 0.08 : top);
  const ex = (d > 1 ? (-s.pos.x / d) * speed : 0) - s.vel.x;
  const ez = (d > 1 ? (-s.pos.z / d) * speed : 0) - s.vel.z;
  const lean = Math.min(1, ((h < 12 ? 4 : 25) * Math.PI) / 180 / (0.12 * Math.hypot(ex, ez) || 1));
  const steering = Math.hypot(ex, ez) > 1.5 && h > 25 ? 0.25 : 0;
  return { ...IDLE_INPUT, throttle: Math.max(steering, Math.min(1, throttle)), tiltX: 0.12 * ex * lean, tiltZ: 0.12 * ez * lean, tiltActive: true };
}

it('has Commander flights a careful pilot can land, on the same real sites, with their own stars', () => {
  COMMANDER_SITES.forEach((c, i) => {
    const site = SITES[i];
    expect([c.base, c.facts, c.lat], c.slug).toEqual([site.slug, site.facts, site.lat]);
    expect(c.fuel).toBeLessThan(site.fuel);
    const ground = Terrain.fromInt16(new Uint8Array(readFileSync(join(OUT, `data/terrain/${site.slug}.bin`))).buffer, 256, 60, 0.5);
    let good = 0;
    for (let n = 0; n < 20; n++) {
      const start = startConditions(c, createRng(hashSeed(`${n}:${c.slug}`)), ground);
      const lands = PLANS.some((plan) => {
        const f = new Flight(ground, start);
        while (f.phase === 'flying' && f.tick < 60 * 300) f.step(pilot(f, plan));
        return !!f.result?.stars.soft && f.result.stars.close && f.result.touchdown.fuel > 0;
      });
      if (lands) good++;
    }
    // Soft, in the small ring, without running dry: nearly every start.
    expect(good, c.slug).toBeGreaterThanOrEqual(18);
  });

  // Commander flights open after a soft landing on all six; their stars sit in the same `best` map (the hub's star total).
  let p = emptyProgress();
  for (let i = 0; i < SITES.length - 1; i++) p = recordRun(p, i, true, 2);
  expect([commanderOpen(p), isUnlocked(p, SITES.length)]).toEqual([false, false]);
  p = recordRun(p, SITES.length - 1, true, 1);
  expect([commanderOpen(p), isUnlocked(p, SITES.length), isUnlocked(p, ALL_SITES.length)]).toEqual([true, true, false]);
  p = recordRun(p, ALL_SITES.length - 1, true, 3);
  expect([p.unlocked, p.best['hadley-commander'], p.best['hadley']]).toEqual([SITES.length, 3, 1]);
  expect(sanitizeProgress(JSON.parse(JSON.stringify(p)))).toEqual(p);
});
