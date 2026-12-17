/**
 * Bolt Brawlers' maths plan (docs/BRAWL-PLAN.md section 4, way A). The server makes and marks every question; this file says
 * how many a fight keeps and which slot is which. A fight's slots are its Super asks, in order: slot 0 is the first time the
 * pupil presses SUPER with a full bar, slot 1 the next … (the engine's `super-ask` event `index`). A fight keeps SUPER_SLOTS
 * questions whether or not they are all used; asks past them count as right (the engine does that). The Garage's questions are
 * separate (one per purchase, kept in `progress.ask`, see server.ts).
 *
 * Exports (keep stable):
 *   SUPER_SLOTS
 *   superRightFrom(marks, maths) -> boolean[]   the replay's `superRight`: a slot marked right counts, any other (wrong or never
 *                                              answered) counts wrong; maths off: every Super counts right
 */
import { SUPER_SLOTS } from './config';

export { SUPER_SLOTS };

/** The marks the replay plays with. `marks` is the kept fight's answers by slot (`"0": true`, …). */
export function superRightFrom(marks: Readonly<Record<string, boolean>>, maths: boolean): boolean[] {
  return Array.from({ length: SUPER_SLOTS }, (_, i) => !maths || marks[String(i)] === true);
}
