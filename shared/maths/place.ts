/**
 * A student's place on the ladder (docs/MATHS-FOCUS-PLAN.md section 5). Two things set the floor under it:
 *  - the placement check (about 10 questions that jump up while they answer right and quickly, climb one at a time when they are slow and step back when they are wrong);
 *  - the furthest place they have ever reached, kept on the server so it only ever moves forward.
 * Without either, a student starts at the first skill. A class's year level plays no part (it is only a label for the teacher).
 * Skills before the floor count as passed. Forgetting ×7 gives more ×7 review, but never drops the place.
 *
 * The server keeps the furthest place and the placement; the database cannot see the ladder, so the server functions that save
 * answers work the place out with this file (`placeToStore`) and the database only checks that it never goes back.
 */
import { PLACEMENT_JUMP, PLACEMENT_QUESTIONS, quickMsForPack } from "./config";
import { quickMsForKey } from "./slow";
import type { FactStats } from "./leitner";
import {
  currentPlaceId,
  LADDER,
  ladderProgress,
  packIdOfKey,
  questionForKey,
  type LadderOptions,
  type LadderProgress,
  type LadderSkill,
  offY78,
} from "./ladder";
import type { Question } from "./skillPack";

/** What the database tells a game about a student's ladder. Anything odd counts as "auto is off". */
export interface LadderInfo {
  /** The games follow the ladder (always, since 23 Nov 2026; false only when the focus couldn't be read). */
  on: boolean;
  /** The class's year level, when the teacher set one (only used to leave juniors out of the warm-up). */
  yearLevel?: number | null;
  /** Placement: 'done' (with `placement` saying where to start), 'skipped', or not yet. */
  placed: "done" | "skipped" | null;
  placement: string | null;
  /** The furthest skill they have reached. */
  furthest: string | null;
  /** "Stop at Year 6": the teacher keeps Year 7 and 8 skills off auto for this pupil (ladder.ts `capAtYear6`). */
  capped?: boolean;
  /** The Year 7-8 skills the pupil's class has been taught (ladder.ts `y78Taught`). Missing = none. */
  taught?: string[];
}

export const NO_LADDER: LadderInfo = {
  on: false,
  placed: null,
  placement: null,
  furthest: null,
};

const ID = /^[a-z0-9-]{1,40}$/;
/** A saved skill id, read as it is now (a place saved on "tables-6-9" is on "tables-6"). Null if it isn't a built skill. */
const skillId = (v: unknown) => {
  if (typeof v !== "string" || !ID.test(v)) return null;
  const id = currentPlaceId(v);
  return LADDER.some((s) => s.id === id && s.built) ? id : null;
};

export function parseLadderInfo(raw: unknown): LadderInfo {
  if (!raw || typeof raw !== "object") return NO_LADDER;
  const r = raw as Record<string, unknown>;
  const placement = skillId(r.placement);
  const placed =
    r.placed === "skipped"
      ? "skipped"
      : r.placed === "done" && placement
        ? "done"
        : null;
  const yearLevel =
    typeof r.yearLevel === "number" && Number.isInteger(r.yearLevel)
      ? r.yearLevel
      : null;
  return {
    on: r.on === true,
    placed,
    placement: placed === "done" ? placement : null,
    furthest: skillId(r.furthest),
    ...(yearLevel !== null ? { yearLevel } : {}),
    ...(r.capped === true ? { capped: true } : {}),
    ...(Array.isArray(r.taught) ? { taught: r.taught.filter((t): t is string => typeof t === "string" && ID.test(t)).slice(0, 60) } : {}),
  };
}

const builtSkills = () => LADDER.filter((s) => s.built);
/**
 * The skills the placement warm-up walks over: up to one past the first times table, and no further (James, 1 Dec 2026: the
 * tables come first). A pupil is placed just below the highest skill they get right, so the furthest the warm-up can place
 * anyone is the first times table; every table is then proven in the games, in order.
 */
const warmUpSkills = () => {
  const walk = builtSkills().filter((s) => s.inWarmUp !== false);
  const firstTable = walk.findIndex((s) => s.stage === "times-tables");
  return firstTable < 0 ? walk : walk.slice(0, firstTable + 2);
};
const indexOfSkill = (id: string | null) =>
  id ? LADDER.findIndex((s) => s.id === id) : -1;

/**
 * The options a pupil's ladder facts give: stopped at Year 6, what their class has been taught, and whether they can test out of
 * a skill (they did the warm-up, which only Years 4 to 8 get).
 */
export const y78Options = (info: LadderInfo): Pick<LadderOptions, "capAtYear6" | "y78Taught" | "testOut"> => ({
  ...(info.placed === "done" ? { testOut: true } : {}),
  ...(info.capped ? { capAtYear6: true } : {}),
  y78Taught: info.taught ?? [],
});

/** The floor under a student's place: an index into `LADDER`. */
export function floorRank(info: LadderInfo): number {
  const start = info.placed === "done" ? indexOfSkill(info.placement) : -1;
  return Math.max(0, start, indexOfSkill(info.furthest));
}

/** The student's place on the ladder, with the floor applied. */
export function placeProgress(
  stats: Iterable<FactStats>,
  info: LadderInfo,
  opts: LadderOptions = {},
): LadderProgress {
  return ladderProgress(stats, { ...opts, floor: floorRank(info), ...y78Options(info) });
}

/** The furthest place to keep: where they are now, or the last built skill once all of them are secure. */
export function placeToStore(
  stats: Iterable<FactStats>,
  info: LadderInfo,
  opts: LadderOptions = {},
): { skill: string; rank: number } | null {
  const progress = placeProgress(stats, info, opts);
  // All done: the last skill they can reach (a pupil stopped at Year 6 tops out at the Year 6 top, so un-ticking it later
  // doesn't count the Year 7 and 8 skills as passed).
  const skill = progress.current ?? builtSkills().filter((s) => !offY78(s, y78Options(info))).at(-1) ?? null;
  return skill ? { skill: skill.id, rank: LADDER.indexOf(skill) } : null;
}

// ---------------------------------------------------------------- the placement check

/** One answer in the placement check. `skill` is the ladder skill the question was asked from. */
export interface PlacementStep {
  skill: string;
  correct: boolean;
  /** Right and within the quick time. */
  quick: boolean;
}

/**
 * Where the check goes next, given the answers so far: the skill to ask about, or null when it is finished.
 * It starts at the first skill and moves up three skills (`PLACEMENT_JUMP`) after a right, quick answer (one after it has missed
 * once), one after a right but slow one (James, 24 Dec 2026: slow right answers count), and back one when the answer is wrong.
 * All steps are over the built skills in the warm-up only.
 */
export function placementNext(
  steps: readonly PlacementStep[],
): LadderSkill | null {
  const built = warmUpSkills();
  const top = built.length - 1;
  let level = 0;
  let jump = PLACEMENT_JUMP;
  for (const step of steps) {
    if (step.correct && step.quick) level = Math.min(top, level + jump);
    else if (step.correct) {
      level = Math.min(top, level + 1);
      jump = 1;
    } else {
      level = Math.max(0, level - 1);
      jump = 1;
    }
  }
  return steps.length >= PLACEMENT_QUESTIONS ? null : built[level];
}

/** Where to start: just below the highest skill they answered right. A student who got nothing right starts at the first skill. */
export function placementResult(steps: readonly PlacementStep[]): LadderSkill {
  const built = warmUpSkills();
  let best = -1;
  for (const step of steps) {
    const at = built.findIndex((s) => s.id === step.skill);
    if (step.correct && at > best) best = at;
  }
  return built[Math.max(0, best - 1)];
}

/** A question for the placement check about a ladder skill (a random fact from it; division is left out). */
export function placementQuestion(
  skill: LadderSkill,
  id: number,
  random: () => number = Math.random,
  avoid: readonly string[] = [],
): Question | null {
  const keys = skill.keys.filter((k) => !k.startsWith("div:"));
  const fresh = keys.filter((k) => !avoid.includes(k));
  const pool = fresh.length ? fresh : keys;
  if (pool.length === 0) return null;
  return questionForKey(pool[Math.floor(random() * pool.length)], id, random);
}

/**
 * Quick enough for the question: its records' own quick time (a rounding or order-of-operations question gets longer than a fact),
 * and 12 seconds for a two-step type (slow.ts) when the question's key is given.
 */
export const isQuick = (ms: number, skill?: LadderSkill | null, key?: string) => {
  const pack = quickMsForPack(skill?.keys[0] ? packIdOfKey(skill.keys[0]) : null);
  return ms <= (key ? quickMsForKey(key, pack) : pack);
};
