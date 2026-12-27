/**
 * The preview's pretend pupil (it makes its questions in the browser: src/games/mine/trialMaths.ts). The literacy preview
 * swaps the `null` below for a literacy focus (vite.game-preview.config.ts, PREVIEW_LITERACY).
 */
import type { MathsFocus } from '../maths/focus';
import type { Question, SkillPack } from '../maths/skillPack';

const PICKED: { focus: MathsFocus | null } = { focus: null };
let pack: SkillPack | undefined;

/** A literacy question when the literacy preview is on, else null (the trial sums). */
export function previewQuestion(random: () => number): Question | null {
  pack ??= PICKED.focus?.makePack?.([], random);
  return pack?.nextQuestion({}) ?? null;
}
