/** Where a leg goes: the start line and its gates or stops, worked out from a seed the same way in the room and on both devices. */
import { CITY_SEED, LEG, placeOf, type Kind, type PlaceId } from './config';
import { CITY_ZONES, GRID_SIZE, PITCH, generateCity, roadCenter, type City, type Pos2 } from './city/city';
import { mulberry32 } from './city/rng';
import { lengthOf, route } from './route';

export interface Course {
  kind: Kind;
  /** The start line: its middle and the way it faces. */
  start: { x: number; z: number; yaw: number };
  goals: { x: number; z: number; yaw: number; name: string }[];
}

let city: City | null = null;
/** The one city, built the first time it is needed (about a tenth of a second). */
export const theCity = (): City => (city ??= generateCity(CITY_SEED));

/** The middle of every block's street near a landmark, each with the way its street runs. */
function middles(zone: { x: number; z: number }, reach: number) {
  const out: { x: number; z: number; yaw: number }[] = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE - 1; j++) {
      const cross = roadCenter(i);
      const mid = roadCenter(j) + PITCH / 2;
      out.push({ x: cross, z: mid, yaw: 0 }, { x: mid, z: cross, yaw: Math.PI / 2 });
    }
  }
  return out.filter((p) => Math.hypot(p.x - zone.x, p.z - zone.z) < reach);
}

const kept = new Map<string, Course>();
export function courseFor(kind: Kind, place: PlaceId, seed: number): Course {
  const key = `${kind}:${place}:${seed}`;
  let course = kept.get(key);
  if (!course) {
    if (kept.size > 40) kept.clear();
    kept.set(key, (course = make(kind, place, seed)));
  }
  return course;
}

function make(kind: Kind, place: PlaceId, seed: number): Course {
  const c = theCity();
  const zone = CITY_ZONES.find((z) => z.id === placeOf(place).zone) ?? CITY_ZONES[0];
  const random = mulberry32(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const spots = middles(zone, 265);
  const from = (a: Pos2, b: { x: number; z: number }) => lengthOf(route(c, a, [b.x, b.z]));
  const stops = [...c.restaurants.map((p) => ({ ...p, shop: true })), ...c.houses.map((p) => ({ ...p, shop: false }))]
    .map((p) => ({ x: p.stop[0], z: p.stop[1], yaw: 0, name: p.name, shop: p.shop }))
    .filter((p) => Math.hypot(p.x - zone.x, p.z - zone.z) < 330);
  const ways: Pos2[] = [];
  // Far enough for a good run, near enough to stay in this part of the city.
  const next = <T extends { x: number; z: number }>(list: readonly T[], at: Pos2, low: number, high: number): T | null => {
    for (let wide = 0; wide < 5; wide++) {
      const fits = list.filter((p) => {
        const near = Math.abs(p.x - at[0]) + Math.abs(p.z - at[1]);
        return near > low * 0.5 && near < high + wide * 60 && !ways.some((w) => Math.hypot(w[0] - p.x, w[1] - p.z) < 45);
      });
      for (let tries = 0; tries < 12 && fits.length; tries++) {
        const p = pick(fits);
        const far = from(at, p);
        if (far >= low && far <= high + wide * 60) return p;
      }
    }
    return null;
  };

  if (kind === 'stunts') {
    // The start looks straight at a ramp, so the show opens with a jump.
    const clear = c.ramps.filter((r) => r.kind === 'kicker' && Math.hypot(r.x - zone.x, r.z - zone.z) < 270)
      .map((r) => ({ x: r.x - Math.sin(r.yaw) * 52, z: r.z - Math.cos(r.yaw) * 52, yaw: r.yaw }))
      .filter((r) => {
        const [on] = route(c, [r.x, r.z], [r.x, r.z]);
        return !on || Math.hypot(on[0] - r.x, on[1] - r.z) < 6;
      });
    if (clear.length) return { kind, start: pick(clear), goals: [] };
  }
  for (let tries = 0; ; tries++) {
    ways.length = 0;
    const line = pick(spots);
    const at: Pos2 = [line.x, line.z];
    const goals: Course['goals'] = [];
    ways.push(at);
    const need = kind === 'gates' ? LEG.gates : kind === 'parcels' ? LEG.stops : 1;
    while (goals.length < need) {
      const last = ways[ways.length - 1];
      const p = kind === 'parcels'
        ? next(stops.filter((s) => s.shop === (goals.length % 2 === 0)), last, 90, 230)
        : next(spots, last, 80, 160);
      if (!p) break;
      goals.push({ x: p.x, z: p.z, yaw: p.yaw, name: 'name' in p ? String(p.name) : '' });
      ways.push([p.x, p.z]);
    }
    const first = goals[0] && route(c, at, [goals[0].x, goals[0].z]);
    if (goals.length < need || !first || first.length < 2 || Math.hypot(first[0][0] - at[0], first[0][1] - at[1]) > 3) {
      if (tries < 200) continue;
      throw new Error(`no course for ${kind} at ${place}`);
    }
    // The start faces the way the race goes, so nobody begins with a turn round.
    const yaw = Math.atan2(first[1][0] - first[0][0], first[1][1] - first[0][1]);
    return { kind, start: { x: first[0][0], z: first[0][1], yaw }, goals: kind === 'stunts' ? [] : goals };
  }
}

/** Where a seat's car waits on the start line: side by side. */
export function gridOf(course: Course, seat: 0 | 1) {
  const { x, z, yaw } = course.start;
  const side = seat ? -2.6 : 2.6;
  return { x: x + Math.cos(yaw) * side, z: z - Math.sin(yaw) * side, yaw };
}
