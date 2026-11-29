/**
 * Neon Jump's maths plan (docs/NEONJUMP-PLAN.md section 4, way A). The server makes and marks every question; this file
 * says how many a run needs, in which slots, which lane of each answer door group is right (from the run's seed, like
 * Toon Flap's gaps) and what each door is labelled.
 *
 * Exports (keep stable):
 *   slotPlan(course) -> SlotPlan      { stations, doors, boss, bossBase, total }: slots are stations first
 *                                     (0 … stations−1), then one per door group, then the boss questions
 *   rightLanes(course, seed) -> number[]    the right lane (0 = top) of each door group
 *   doorsRight(picks, right) -> number      door groups crossed in the right lane
 *   doorLabels(answer, count, right, seed, choices?) -> number[]   the number on each door, top to bottom
 */
import { seededRandom } from '../maths/serverQuestions';
import type { Course } from './levels';

export interface SlotPlan {
  stations: number;
  doors: number;
  boss: number;
  bossBase: number;
  total: number;
}

export function slotPlan(course: Course): SlotPlan {
  const stations = course.stations.length;
  const doors = course.doors.length;
  const boss = course.boss?.slots ?? 0;
  return { stations, doors, boss, bossBase: stations + doors, total: stations + doors + boss };
}

/** For each door group, which lane (0 = top) holds the right answer. Fixed by the run's seed. */
export function rightLanes(course: Course, seed: string): number[] {
  return course.doors.map((d) => {
    const n = d.lanes.length;
    return Math.floor(seededRandom(`${seed}:lane:${d.i}`)() * n) % n;
  });
}

/** How many door groups were crossed in the right lane. */
export const doorsRight = (picks: ReadonlyArray<number | null>, right: readonly number[]): number =>
  picks.reduce<number>((n, p, i) => (p !== null && p === right[i] ? n + 1 : n), 0);

/**
 * The numbers on a door group's doors (top to bottom), the right answer at `right`. Wrong ones come from the question's
 * own choices when it has them (the pack's likely mistakes), otherwise close numbers. Always different, never below 0.
 */
export function doorLabels(answer: number, count: number, right: number, seed: string, choices?: readonly number[]): number[] {
  const random = seededRandom(`${seed}:labels:${answer}`);
  const wrong: number[] = [];
  const add = (v: number) => {
    const r = Math.round(v * 1000) / 1000;
    if (r >= 0 && r !== answer && !wrong.includes(r)) wrong.push(r);
  };
  for (const c of choices ?? []) add(c);
  const near = Number.isInteger(answer) ? [1, -1, 2, -2, 10, -10, 3, -3] : [0.1, -0.1, 1, -1, 0.2, -0.2];
  const order = near.map((d) => ({ d, r: random() })).sort((a, b) => a.r - b.r).map((o) => o.d);
  for (const d of order) add(answer + d);
  const pick = wrong.slice(0, count - 1);
  const out: number[] = [];
  for (let i = 0, w = 0; i < count; i++) out.push(i === right ? answer : pick[w++]);
  return out;
}
