/**
 * Reel Bay's maths plan (docs/REEL-PLAN.md section 3, way A). The server makes and marks every question; this file says how many a
 * trip needs and which slot is which. A trip's slots are its casts: slot 0 is the first bite, slot 1 the next, and so on (one
 * question per cast slot, kept with the trip, whether or not the cast gets a bite that is answered). The tackle shed's questions
 * are separate (one per purchase, kept in `progress.ask`, see server.ts).
 *
 * Exports (keep stable):
 *   slotPlan(casts) -> SlotPlan   { slots, total }
 *   castRightFrom(marks, casts, maths) -> boolean[]   a slot marked right counts, any other (wrong or never answered) counts wrong;
 *                                  maths off: every bite hooks
 */
export interface SlotPlan {
  slots: number;
  total: number;
}

export function slotPlan(casts: number): SlotPlan {
  return { slots: casts, total: casts };
}

/** Which casts got a right answer, from the kept trip's marks (`"0": true`, …). */
export function castRightFrom(marks: Readonly<Record<string, boolean>>, casts: number, maths: boolean): boolean[] {
  return Array.from({ length: casts }, (_, i) => !maths || marks[String(i)] === true);
}
