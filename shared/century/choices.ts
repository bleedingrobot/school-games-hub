/**
 * What a Century Club set can ask, worked out from the pupil's records the same way in the browser (to show the choices)
 * and on the server (to check the choice and make the questions):
 *
 *   step  the current ladder step, or a teacher's focus when one is running;
 *   past  a skill behind the pupil (secure, skipped or checked), or a mix of the weakest ones;
 *   new   one of the next few steps after the current one.
 *
 * Speed only asks timed skills (recall facts); Chill asks any skill.
 */
import { activeKeys, ladderProgress, LADDER, PICTURE_ONLY_SKILLS, type LadderProgress, type SkillProgress } from '../maths/ladder';
import { hasFocus, isTeacherFocus, ladderOf, type MathsFocus } from '../maths/focus';
import type { FactStats } from '../maths/leitner';
import { floorRank, y78Options } from '../maths/place';
import { makeRunQuestions, seededRandom, type MathsContext } from '../maths/serverQuestions';
import type { Question } from '../maths/skillPack';
import { isSkillUntimed, ladderSkillOf } from '../maths/untimed';
import { NEW_CHOICES, PAST_MIX, SET_SIZE, type Mode, type Pick } from './config';

export interface SkillChoice {
  id: string;
  label: string;
  /** Has a clock (recall facts): can be done in Speed. */
  timed: boolean;
  /** Share of its facts secure (0 to 1). */
  share: number;
  /** Behind the pupil but never secured (skipped by the warm-up or the tables jump). */
  skipped?: boolean;
  /** Literacy only (literacy.ts): which of its ladders the skill is on. */
  ladder?: string;
}

export interface CenturyView {
  /** What "My step" asks: the current step, or a teacher focus's skills. Empty when the whole ladder is secure. */
  step: SkillChoice[];
  /** True when "My step" is a teacher's focus. */
  teacherFocus: boolean;
  /** Skills behind the pupil, weakest first. */
  past: SkillChoice[];
  /** The next few steps after the current one. */
  next: SkillChoice[];
}

export interface Settings {
  enabledTables?: readonly number[];
  division?: boolean;
}

const labelOf = (id: string) => LADDER.find((s) => s.id === id)?.label ?? id;
export const isTimedSkill = (id: string) => !isSkillUntimed(id);
const choice = (id: string, share: number, skipped = false): SkillChoice => ({
  id,
  label: labelOf(id),
  timed: isTimedSkill(id),
  share,
  ...(skipped ? { skipped } : {}),
});

/** Where the pupil is, with their floor and Year 7-8 options, as the games see it. */
export function progressOf(facts: readonly FactStats[], focus: MathsFocus | null | undefined, settings: Settings): LadderProgress {
  const info = ladderOf(focus);
  return ladderProgress(facts, { enabledTables: settings.enabledTables, division: settings.division, floor: floorRank(info), ...y78Options(info) });
}

export function centuryView(facts: readonly FactStats[], focus: MathsFocus | null | undefined, settings: Settings): CenturyView {
  const progress = progressOf(facts, focus, settings);
  const asks = (id: string) => {
    const skill = LADDER.find((s) => s.id === id);
    return !!skill && !PICTURE_ONLY_SKILLS.has(id) && activeKeys(skill, settings.enabledTables ?? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], settings.division !== false).length > 0;
  };
  const shareOf = new Map(progress.skills.map((p) => [p.skill.id, p.share]));
  const teacher = !!focus && hasFocus(focus) && isTeacherFocus(focus);
  const step = teacher
    ? (focus as MathsFocus).skills.filter(asks).map((id) => choice(id, shareOf.get(id) ?? 0))
    : progress.current
      ? [choice(progress.current.id, shareOf.get(progress.current.id) ?? 0)]
      : [];
  const at = progress.skills.findIndex((p) => p.status === 'current');
  // A skill beside the ladder (inAuto false) never counts towards the place, but it can be practised once the pupil is past
  // it (James, 3 Dec 2026): it isn't "skipped", just not asked by auto.
  const beside = (p: SkillProgress, i: number) => p.skill.inAuto === false && (at < 0 || i < at);
  const past = progress.skills
    .filter((p, i) => p.status === 'secure' && p.skill.built && (p.skill.inAuto !== false || beside(p, i)) && asks(p.skill.id))
    .map((p) => choice(p.skill.id, p.share, p.passedOver === true && p.skill.inAuto !== false))
    .sort((a, b) => a.share - b.share);
  const next =
    at < 0
      ? []
      : progress.skills
          .slice(at + 1)
          .filter((p) => p.status === 'upcoming' && p.skill.built && p.skill.inAuto !== false && asks(p.skill.id))
          .slice(0, NEW_CHOICES)
          .map((p) => choice(p.skill.id, p.share));
  return { step, teacherFocus: teacher, past, next };
}

/**
 * The skills a set asks, or null if the choice isn't allowed (a past skill that isn't behind the pupil, a new skill that
 * isn't one of the next few, or Speed with nothing timed to ask). `skill` left out means "the whole choice" (My step, or
 * Mix my weakest, or the first new step). Literacy's My step is several skills, so it can name one of them.
 */
export function skillsFor(view: CenturyView, mode: Mode, pick: Pick, skill?: string): string[] | null {
  const ok = (c: SkillChoice) => mode === 'chill' || c.timed;
  let pool: SkillChoice[];
  if (pick === 'step') pool = view.step.filter((c) => ok(c) && (skill === undefined || c.id === skill));
  else if (pick === 'past') {
    const allowed = view.past.filter(ok);
    if (skill !== undefined) pool = allowed.filter((c) => c.id === skill);
    else pool = allowed.slice(0, PAST_MIX);
  } else {
    const allowed = view.next.filter(ok);
    pool = skill !== undefined ? allowed.filter((c) => c.id === skill) : allowed.slice(0, 1);
  }
  return pool.length ? pool.map((c) => c.id) : null;
}

/**
 * One set of questions on these skills, from the pupil's records, different facts where the skills allow. Speed drops any
 * question that turned out untimed (a fact shared with an untimed skill).
 */
export function makeSet(context: MathsContext, skills: readonly string[], mode: Mode, seed: string): Question[] {
  const focus: MathsFocus = {
    source: 'student',
    skills: [...skills],
    onlyThese: true,
    endsAt: null,
    canChoose: true,
    own: null,
    ladder: ladderOf(context.focus),
  };
  const random = seededRandom(`century:${seed}`);
  const list = makeRunQuestions({ ...context, focus }, mode === 'speed' ? SET_SIZE * 2 : SET_SIZE, random);
  // Only facts of the chosen skills (the pack falls back to the times tables when a focus has nothing left to ask).
  const wanted = new Set(LADDER.filter((s) => skills.includes(s.id)).flatMap((s) => s.keys));
  const keep = list.filter((q) => {
    const skill = ladderSkillOf(q.factKey);
    if (!skill || !wanted.has(q.factKey)) return false;
    return mode === 'chill' || isTimedSkill(skill);
  });
  return keep.slice(0, SET_SIZE).map((q, i) => ({ ...q, id: i }));
}

/**
 * For Speed: the answer, scrambled, so the browser can flash right or wrong at once without a trip to the server. The
 * server still marks every answer itself from the questions it kept; this only drives the flash.
 */
export function hideAnswer(seed: string, slot: number, answer: number): string {
  const random = seededRandom(`century-hide:${seed}:${slot}`);
  return [...String(answer)].map((ch) => (ch.charCodeAt(0) ^ Math.floor(random() * 256)).toString(16).padStart(2, '0')).join('');
}

export function showAnswer(seed: string, slot: number, hidden: string): number | null {
  if (!/^([0-9a-f]{2}){1,24}$/.test(hidden)) return null;
  const random = seededRandom(`century-hide:${seed}:${slot}`);
  const text = (hidden.match(/../g) ?? []).map((h) => String.fromCharCode(parseInt(h, 16) ^ Math.floor(random() * 256))).join('');
  const n = Number(text);
  return Number.isFinite(n) && text.trim() !== '' ? n : null;
}
