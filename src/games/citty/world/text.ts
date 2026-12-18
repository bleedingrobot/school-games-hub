/** English-only text helpers for the ported Citty world (the original was German/English). */
export type BiText = { de: string; en: string };

export const pick = (t: BiText): string => t.en;

/** The original's maths branch names; the hub just passes them along as plain strings. */
export type MathBranch = string;
