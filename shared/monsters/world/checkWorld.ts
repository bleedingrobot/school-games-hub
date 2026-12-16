/**
 * Checks all the maps together: every door leads somewhere real, and you can walk from the
 * start to every door, sign, person, trainer, chest, gate and patch of grass (nothing is walled in
 * or blocks the way). `badges` is what you hold while walking: all of them by default, so the whole
 * world must be reachable; pass fewer to see how far you get. A sleeping giant counts as woken once
 * you hold its badge, because from then on a pupil can make its item and wake it.
 */
import { GIANTS } from '../quests/giants';
import { GATE_KEYS } from './mapLoader';
import { LAUNCH, WORLD_DONE_KEY } from './planet';
import { DIRS, DELTA, type GameMap } from './types';
import { inMap, isBlocked, warpAt } from './walking';

export function checkWorld(maps: Record<string, GameMap>, start: { map: string; spot: string }, badges: readonly string[] = GATE_KEYS): string[] {
  const problems: string[] = [];
  const keys = [...badges, ...GIANTS.filter((g) => badges.includes(g.badge)).map((g) => `woke:${g.id}`), ...(badges.includes('rocket-built') ? [WORLD_DONE_KEY] : [])];
  for (const m of Object.values(maps)) {
    for (const w of m.warps) {
      const to = maps[w.to];
      if (!to) {
        problems.push(`${w.id} leads to "${w.to}", which isn't a map`);
        continue;
      }
      if (!inMap(to, w.toX, w.toY)) problems.push(`${w.id} lands outside "${w.to}" (${w.toX},${w.toY})`);
      else if (isBlocked(to, w.toX, w.toY, GATE_KEYS)) problems.push(`${w.id} lands on a blocked tile of "${w.to}" (${w.toX},${w.toY})`);
      else if (warpAt(to, w.toX, w.toY)) problems.push(`${w.id} lands on another door (${w.toX},${w.toY}), you'd be sent straight back`);
    }
  }
  if (problems.length) return problems;

  const first = maps[start.map]?.spots.find((s) => s.name === start.spot);
  if (!first) return [`the start spot "${start.spot}" is missing from "${start.map}"`];

  // Walk everywhere you can reach, going through doors, like a student would.
  const reached = new Map<string, Set<number>>();
  const doors = new Set<string>();
  const queue: [string, number, number][] = [[start.map, first.x, first.y]];
  while (queue.length) {
    const [id, x, y] = queue.pop()!;
    const map = maps[id];
    const seen = reached.get(id) ?? reached.set(id, new Set()).get(id)!;
    const k = y * map.width + x;
    if (seen.has(k)) continue;
    seen.add(k);
    const w = warpAt(map, x, y);
    if (w) {
      doors.add(w.id);
      queue.push([w.to, w.toX, w.toY]);
      continue; // stepping on a door takes you through it
    }
    for (const d of DIRS) {
      const nx = x + DELTA[d][0];
      const ny = y + DELTA[d][1];
      if (!isBlocked(map, nx, ny, keys)) queue.push([id, nx, ny]);
      // The rocket (Planet Numora) is a door between the worlds once it is built.
      const rocket = map.things.find((t) => t.kind === 'rocket' && t.x === nx && t.y === ny);
      if (rocket && keys.includes('rocket-built')) {
        const to = LAUNCH[id === LAUNCH.numora.map ? 'earth' : 'numora'];
        const spot = maps[to.map]?.spots.find((sp) => sp.name === to.spot);
        if (spot) queue.push([to.map, spot.x, spot.y]);
        else problems.push(`the rocket on "${id}" has nowhere to land ("${to.spot}" on "${to.map}")`);
      }
    }
  }

  for (const m of Object.values(maps)) {
    const seen = reached.get(m.id);
    if (!seen) {
      problems.push(`you can never get to "${m.id}"`);
      continue;
    }
    for (const g of m.gates) {
      const beside = DIRS.some((d) => seen.has((g.y + DELTA[d][1]) * m.width + g.x + DELTA[d][0]));
      if (!beside) problems.push(`you can't get next to the gate "${g.id}"`);
    }
    for (const w of m.warps) if (!doors.has(w.id)) problems.push(`you can't reach the door ${w.id}`);
    for (const t of m.things) {
      const beside = DIRS.some((d) => seen.has((t.y + DELTA[d][1]) * m.width + t.x + DELTA[d][0]));
      if (!beside) problems.push(`you can't get next to ${t.kind} "${t.name || t.id}" in "${m.id}"`);
    }
    if (m.wild.length && !m.isGrass.some((g, i) => g && seen.has(i))) problems.push(`you can't reach any long grass in "${m.id}"`);
    for (const g of m.grass.keys()) if (m.isGrass[g] && m.walls[g] !== 0) problems.push(`long grass under a wall in "${m.id}" at ${g % m.width},${Math.floor(g / m.width)}`);
  }
  return problems;
}
