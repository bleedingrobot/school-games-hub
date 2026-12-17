/**
 * Falcon Flight's maths plan (docs/FALCON-PLAN.md section 4, way A). The server makes and marks every question; this file says
 * how many a flight needs and which slot is which. A flight's slots are its supply crates, in the order they are opened:
 * slot 0 is the first crate you shoot open, slot 1 the next … (the engine's `crate` event `index`). A wave has 3 or 4 crates, so
 * a flight keeps one question per crate in the wave (`maxCrates`), whether or not every crate gets opened. The Hangar's questions
 * are separate (one per purchase, kept in `progress.ask`, see server.ts).
 *
 * Exports (keep stable):
 *   slotPlan(course) -> SlotPlan   { crates, total }
 *   maxCrates(course) -> number    crates the wave has (from waves.ts)
 *   crateRightFrom(marks, crates, maths) -> boolean[]   the replay's `crateRight`: a slot marked right counts, any other (wrong or
 *                                  never answered) counts wrong; maths off: every crate counts right
 */
import { maxCrates, type Course } from './waves';

export { maxCrates };

export interface SlotPlan {
  crates: number;
  total: number;
}

export function slotPlan(course: Course): SlotPlan {
  const crates = maxCrates(course);
  return { crates, total: crates };
}

/** The marks the replay plays with. `marks` is the kept run's answers by slot (`"0": true`, …). */
export function crateRightFrom(marks: Readonly<Record<string, boolean>>, crates: number, maths: boolean): boolean[] {
  return Array.from({ length: crates }, (_, i) => !maths || marks[String(i)] === true);
}
