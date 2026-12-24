/**
 * Where a student is, worked out from their answers (oldest first). Nothing about a student's
 * stage is stored separately: replay the answers and you get the same result every time.
 *
 * Finishing a stage stays finished. Answers after that can make the next pictures easier for a
 * while (stepping back) but never take a finished stage away.
 */
import { nzDay } from '../maths/leitner';
import { STAGES, SUBITISING_CONFIG, TWO_DAY_FROM, slotOf, slotsOf, stageOf, type StageNumber, type SubitisingConfig } from './config';
import { parseKey } from './keys';

/** One saved answer, as far as Quick looks cares. Guided answers (picture stayed on screen with help) aren't counted. */
export interface SubAnswer {
  key: string;
  correct: boolean;
  /** Milliseconds since 1970. */
  at: number;
  /** True when the picture was shown with help (after a struggle), so it says nothing about the stage. */
  helped?: boolean;
}

export interface StageProgress {
  id: StageNumber;
  finished: boolean;
  /** Good enough to flower, but only looked at on one day so far. */
  ready: boolean;
  /** Ready, and that one day is today: it opens with the first good picture tomorrow. */
  waiting: boolean;
  /** Counted answers in this stage, newest last. */
  answers: boolean[];
  /** Right answers with the picture kept on screen (practice): they grow the plant a little but never finish a stage. */
  helpedRight: number;
  /** Answers per slot (`flash:ten`, `gap:ten`: a picture type in one activity) among the last `typeLookback` counted answers. */
  seen: Record<string, number>;
}

export interface Progress {
  stages: StageProgress[];
  /** The stage the next pictures come from: the first one not finished (the last stage when all are). */
  current: StageNumber;
  /** True when recent answers say the next pictures should be easier. */
  stepBack: boolean;
  /** The last answers in the current stage, newest last (right or wrong). */
  recent: boolean[];
}

export const share = (answers: readonly boolean[]) => (answers.length ? answers.filter(Boolean).length / answers.length : 0);

/** Does this run of answers finish a stage? */
export function stageDone(
  stage: StageNumber,
  answers: readonly { correct: boolean; slot: string }[],
  config: SubitisingConfig = SUBITISING_CONFIG,
): boolean {
  if (answers.length < config.window) return false;
  const lastWindow = answers.slice(-config.window).map((a) => a.correct);
  if (share(lastWindow) < config.masteryAccuracy) return false;
  const lookback = answers.slice(-config.typeLookback);
  return slotsOf(stageOf(stage)).every((t) => lookback.filter((a) => a.slot === t).length >= config.minPerType);
}

/**
 * Starting stage: stages below it are counted as finished (the starting check put the student
 * higher up), though they still come back as review.
 * `finishedBefore`: this many stages from the first are finished already (kept with the student, so a stage
 * finished long ago stays finished even when its old answers are no longer saved).
 * From stage TWO_DAY_FROM a stage also needs answers on two different days. `today` (YYYY-MM-DD, New Zealand) only
 * decides `waiting`: without it nothing is said to be waiting.
 */
export function progressFrom(
  answers: readonly SubAnswer[],
  startStage: StageNumber = 1,
  config: SubitisingConfig = SUBITISING_CONFIG,
  finishedBefore = 0,
  today = '',
): Progress {
  const finished = new Set<StageNumber>(STAGES.filter((s) => s.id < startStage || s.id <= finishedBefore).map((s) => s.id));
  const byStage = new Map<StageNumber, { correct: boolean; slot: string }[]>(STAGES.map((s) => [s.id, []]));

  const helpedRight = new Map<StageNumber, number>();
  /** The first and newest day each two-day stage was looked at. */
  const days = new Map<StageNumber, { first: string; last: string }>();
  for (const a of answers) {
    const key = parseKey(a.key);
    if (!key) continue;
    if (a.helped || key.helped) {
      if (a.correct) helpedRight.set(key.stage, (helpedRight.get(key.stage) ?? 0) + 1);
      continue;
    }
    const list = byStage.get(key.stage)!;
    list.push({ correct: a.correct, slot: slotOf(key.activity, key.type) });
    if (finished.has(key.stage)) continue;
    if (key.stage >= TWO_DAY_FROM) {
      const day = nzDay(a.at);
      const seen = days.get(key.stage);
      days.set(key.stage, { first: seen?.first ?? day, last: day });
      if (!seen || seen.first === day) continue;
    }
    if (stageDone(key.stage, list, config)) finished.add(key.stage);
  }

  const stages: StageProgress[] = STAGES.map((s) => {
    const list = byStage.get(s.id)!;
    const seen: Record<string, number> = {};
    for (const a of list.slice(-config.typeLookback)) seen[a.slot] = (seen[a.slot] ?? 0) + 1;
    const ready = !finished.has(s.id) && s.id >= TWO_DAY_FROM && stageDone(s.id, list, config);
    return { id: s.id, finished: finished.has(s.id), ready, waiting: ready && days.get(s.id)?.last === today, answers: list.map((a) => a.correct), helpedRight: helpedRight.get(s.id) ?? 0, seen };
  });

  const open = stages.find((s) => !s.finished);
  const current = (open ? open.id : STAGES[STAGES.length - 1].id) as StageNumber;
  const recent = stages[current - 1].answers.slice(-config.stepBackWindow);
  const stepBack = recent.length >= config.stepBackWindow && share(recent) < config.stepBackBelow;
  return { stages, current, stepBack, recent };
}

/** Is this student struggling right now? Two wrong in a row. Thinking for a long time is not a fault. */
export function isStruggling(recentCorrect: readonly boolean[], config: SubitisingConfig = SUBITISING_CONFIG): boolean {
  const n = config.struggleWrongInARow;
  return recentCorrect.length >= n && recentCorrect.slice(-n).every((c) => !c);
}

/** How long a picture shows at this stage: the starting time at first, shorter once the stage is going well. */
export function flashMs(stage: StageNumber, stageAnswers: readonly boolean[], config: SubitisingConfig = SUBITISING_CONFIG): number {
  const s = stageOf(stage);
  const recent = stageAnswers.slice(-config.window);
  if (recent.length < config.window || share(recent) < config.masteryAccuracy) return s.flashStartMs;
  return s.flashGoodMs;
}

/** How much each stage has grown, 0 (a seed) to 4 (in flower), for the garden. */
export function growth(stage: StageProgress): 0 | 1 | 2 | 3 | 4 {
  if (stage.finished) return 4;
  if (stage.ready) return 3;
  const right = stage.answers.filter(Boolean).length;
  // A right answer with the picture kept on is worth half a flashed one, and can never reach "in flower".
  return Math.min(3, Math.floor((2 * right + stage.helpedRight) / 8)) as 0 | 1 | 2 | 3;
}
