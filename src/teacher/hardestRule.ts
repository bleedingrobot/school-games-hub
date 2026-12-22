/** When a question counts as one of the class's hardest: enough pupils have tried it, and they often get it wrong. */
export const HARDEST_MIN_PUPILS = 3;
export const HARDEST_UNDER_SHARE = 0.75;

export const standsOut = (r: { attempts: number; correct: number; students: number }): boolean =>
  r.students >= HARDEST_MIN_PUPILS && r.attempts > 0 && r.correct / r.attempts < HARDEST_UNDER_SHARE;
