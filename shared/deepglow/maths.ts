/**
 * Deepglow's maths plan (docs/DEEPGLOW-PLAN.md section 4, way A). The server makes and marks every question; this file says
 * how many a run keeps and which slot is which. The slots are in a fixed order:
 *   chests 0 .. c−1 (by chest index: Course.chests position, not opening order),
 *   doors c .. c + 3d − 1 (door k's tries are c + 3k + try, try 0..2),
 *   boss weak spots after that (phases − 1 of them: one per phase line, in order).
 * The Smith's questions are separate (one per purchase, kept in `progress.ask`, see server.ts).
 *
 * Exports (keep stable):
 *   SlotPlan { chests, doors, doorTries, boss, total }, planFor(chests, doors, bossPhases) -> SlotPlan, slotPlan(course) -> SlotPlan
 *   SlotKind, slotOf(plan, kind, index, try?) -> slot number
 *   rightFrom(marks, total, maths) -> boolean[]   a slot marked right counts; wrong or never answered counts wrong; maths off: all right
 */
import { DOOR_TRIES } from './config';
import type { Course } from './floors';

export interface SlotPlan {
  chests: number;
  doors: number;
  doorTries: number;
  boss: number;
  total: number;
}

export type SlotKind = 'chest' | 'door' | 'boss';

/** The plan for a floor with these chests, doors and boss phases (0: no boss). */
export function planFor(chests: number, doors: number, bossPhases: number): SlotPlan {
  const boss = bossPhases > 1 ? bossPhases - 1 : 0;
  return { chests, doors, doorTries: DOOR_TRIES, boss, total: chests + doors * DOOR_TRIES + boss };
}

export const slotPlan = (course: Pick<Course, 'slots'>): SlotPlan => course.slots;

export function slotOf(plan: SlotPlan, kind: SlotKind, index: number, tryN = 0): number {
  if (kind === 'chest') return index;
  if (kind === 'door') return plan.chests + plan.doorTries * index + Math.min(tryN, plan.doorTries - 1);
  return plan.chests + plan.doorTries * plan.doors + index;
}

/** The rights the replay plays with. `marks` is the kept run's answers by slot (`"0": true`, …). */
export function rightFrom(marks: Readonly<Record<string, boolean>>, total: number, maths: boolean): boolean[] {
  return Array.from({ length: total }, (_, i) => !maths || marks[String(i)] === true);
}
