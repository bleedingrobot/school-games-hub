/**
 * Every question comes from the pupil's own ladder place (James, 20 Dec 2026: "all questions come from the ladder").
 * The world never makes its own maths: it only asks the ladder for a question and checks the answer on the server.
 *
 * Prototype stand-in: there is no sign-in yet, so each player gets a random ladder skill as their "place". The real
 * game reads the pupil's place and records answers like every other game (docs/plans/mmo/PLAN.md, P1 and P2).
 */
import { LADDER, PICTURE_ONLY_SKILLS, questionForKey } from '../../shared/maths/ladder';
import type { Question } from '../../shared/maths/skillPack';

type Rng = () => number;

/** Skills a typed or picked question can ask (no picture-only skills: the prototype draws no pictures yet). */
export const PROTOTYPE_SKILLS = LADDER.filter((s) => s.built && s.inAuto !== false && s.keys.length > 0 && !PICTURE_ONLY_SKILLS.has(s.id)).map((s) => s.id);

export function randomPlace(rng: Rng): string {
  return PROTOTYPE_SKILLS[Math.floor(rng() * PROTOTYPE_SKILLS.length)];
}

export interface Ask {
  skill: string;
  /** What the dialog shows. */
  text: string;
  /** Up to four choices; `value` is the index into the answers, never the answer itself. */
  choices: { text: string; value: number }[];
  /** Index of the right choice. Kept on the server. */
  right: number;
  question: Question;
}

const show = (n: number) => String(Math.round(n * 1000) / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** One question for a ladder skill, as a choice question (the real game uses the site's question box). */
export function askFor(skillId: string, rng: Rng, id = 0): Ask | null {
  const skill = LADDER.find((s) => s.id === skillId);
  if (!skill) return null;
  for (let tries = 0; tries < 20; tries++) {
    const key = skill.keys[Math.floor(rng() * skill.keys.length)];
    const q = questionForKey(key, id, rng);
    if (!q || q.figure || !Number.isFinite(q.answer)) continue;
    const sum = q.parts.join(' ');
    const text = q.prompt ? `${q.prompt} ${sum}` : sum;
    let values: number[];
    let labels: string[];
    if (q.choices?.length) {
      values = q.choices.slice(0, 4);
      if (!values.includes(q.answer)) continue;
      labels = values.map((v, i) => q.choiceLabels?.[q.choices!.indexOf(v)] ?? show(v) ?? String(i));
    } else {
      values = nearMisses(q.answer, rng);
      labels = values.map(show);
    }
    const right = values.indexOf(q.answer);
    return { skill: skillId, text, choices: labels.map((t, i) => ({ text: t, value: i })), right, question: q };
  }
  return null;
}

/** The answer and three close wrong answers, shuffled. */
export function nearMisses(answer: number, rng: Rng): number[] {
  const step = Number.isInteger(answer) ? (Math.abs(answer) >= 100 ? 10 : 1) : 0.1;
  const set = new Set<number>([answer]);
  const offsets = [1, -1, 2, -2, 10, -10, 3, -3];
  for (const o of offsets) {
    if (set.size >= 4) break;
    const v = Math.round((answer + o * step) * 1000) / 1000;
    if (v >= 0) set.add(v);
  }
  const out = [...set];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The class gate opens when everyone here has answered their own question right (at least one player). */
export function gateOpens(here: Iterable<string>, ready: ReadonlySet<string>): boolean {
  const ids = [...here];
  return ids.length > 0 && ids.every((id) => ready.has(id));
}

/** Kid-safe generated names: no typing, so no names that carry messages. */
const ADJECTIVES = ['Bright', 'Brave', 'Happy', 'Swift', 'Clever', 'Sunny', 'Kind', 'Lucky', 'Jolly', 'Calm'];
const ANIMALS = ['Kiwi', 'Tūī', 'Weka', 'Kererū', 'Pīwakawaka', 'Ruru', 'Kea', 'Takahē', 'Pūkeko', 'Kōtare'];
export function makeName(rng: Rng): string {
  return `${ADJECTIVES[Math.floor(rng() * ADJECTIVES.length)]} ${ANIMALS[Math.floor(rng() * ANIMALS.length)]}`;
}
