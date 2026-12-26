/**
 * The literacy ladders as a game asks them: they take turns, and within each about 60% from the first skill that isn't ticked, 30% review of the skills before it and
 * 10% a look at the next one, weaker question types more often, and a type missed comes back a few questions later (the maths
 * ladder's own picking rules, shared/maths/selector.ts). Server only: it holds the question bank.
 */
import { AUTO_FOCUS, type MathsFocus } from '../maths/focus';
import { newStats, type FactAnswer, type FactStats } from '../maths/leitner';
import { newMemory, pickFromPools, scheduleRepeat, type Pools, type SessionMemory } from '../maths/selector';
import type { AnswerResult, Question, QuestionContext, SkillPack } from '../maths/skillPack';
import { BANK } from './bank';
import { readLine, readText, type BankCard, type BankSkill, type BankType } from './bank/bank';
import { fillGap, GAP, isLiteracyKey, literacyFact, unmarked, type LiteracyEnd } from './show';
import type { LiteracyFocus } from './focus';
import { ladderOf, literacyProgress, LITERACY_LADDERS, LITERACY_SKILLS, SECURE, type LadderId } from './skills';
import { blankAloud, joiningWords, letterNames, helpWords, sayWords } from './voice';

export const keyOf = (skill: string, type: string) => `lit:${skill}:${type}`;
const keysOf = (skill: BankSkill) => skill.types.map((t) => keyOf(skill.id, t.id));

/** The ladders with something to climb, and which one a question type is on. */
const LADDERS = LITERACY_LADDERS.map((l) => l.id).filter((id) => LITERACY_SKILLS.some((s) => ladderOf(s) === id && BANK.has(s.id)));
/** With a teacher's focus that isn't "only these", this share of the questions is on it; the rest come from the ladders. */
const FOCUS_SHARE = 0.7;

const LADDER_OF = new Map(LITERACY_SKILLS.flatMap((s) => (BANK.has(s.id) ? keysOf(BANK.get(s.id)!) : []).map((key) => [key, ladderOf(s)] as const)));

const FOUND = new Map<string, { skill: BankSkill; type: BankType }>();
for (const skill of BANK.values()) for (const type of skill.types) FOUND.set(keyOf(skill.id, type.id), { skill, type });

function shuffled<T>(list: readonly T[], random: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const spoken = (label: string, all: readonly string[]) => (label === 'or' && joiningWords(all) ? 'or.' : sayWords(/[.?!]$/.test(label) ? label : `${label}.`, true));
/** The answer and why. A choice that is only a mark ("?") can't be said, so the speaker goes straight to why. */
const endOf = (type: BankType, line: number, text: string, labels: readonly string[]): LiteracyEnd => {
  const { right } = readLine(type.lines[line]);
  const why = type.why ?? type.whys![line];
  // Letters that finish a word ("br__t") are said by name.
  const said = /[\p{L}’]__|__\p{L}/u.test(text) && right.length < 5 ? `${letterNames(right)}.` : /^[a-z]{2,4}$/.test(right) && !(right === 'or' && joiningWords(labels)) ? helpWords(`“${right}”.`) : spoken(right, labels);
  return { answer: right, why, say: [...(/[\p{L}\d]/u.test(right) ? ['The answer is:', said] : []), helpWords(why)] };
};
const card = ({ title, steps }: BankCard, more: readonly string[] = []) => ({ title, steps: [...steps, ...more] });

/** One line of the bank as a question. Its choices are numbered as shown, like every pick-one question on the hub. `order`: the choices in this order. */
export function literacyQuestion(key: string, line: number, random: () => number, order?: readonly string[]): Question {
  const found = FOUND.get(key);
  if (!found) throw new Error(`literacy: no question type "${key}"`);
  const { skill, type } = found;
  const { text: whole, right, wrong, picture, pictures } = readLine(type.lines[line]);
  const { passage, question: text } = readText(skill, whole);
  const labels = order ? [...order] : shuffled([right, ...wrong], random);
  const heard = sayWords(unmarked(type.sound && !type.quiet ? (fillGap(text, right) ?? text) : blankAloud(text)));
  const ask = type.ask ? [sayWords(type.ask)] : [];
  const more = [type.also, skill.help.also].flatMap((c) => (c ? [card(c)] : []));
  return {
    id: 0,
    skill: skill.id,
    factKey: key,
    kind: 'literacy',
    parts: [type.hear ? '' : text],
    spoken: type.hear || type.silent ? type.ask : heard,
    ...(type.ask ? { prompt: type.ask } : {}),
    answer: labels.indexOf(right),
    choices: labels.map((_, i) => i),
    choiceLabels: labels,
    literacy: {
      ...(passage ? { passage } : {}),
      ...(picture ? { picture } : {}),
      ...(pictures ? { pictures } : {}),
      ...(type.hear ? { listen: true as const } : {}),
      say: [...(skill.readTexts && passage ? [sayWords(passage.join(' '))] : []), ...(type.silent ? ask : type.hear ? [...ask, heard] : [heard, ...ask]), ...(type.sound || type.quiet || type.hear || type.silent ? [] : labels.map((l) => spoken(l, labels)))],
      help: card(skill.help, [type.tip, ...(type.clues ? [type.clues[line]] : [])]),
      ...(more.length ? { more } : {}),
      ...(skill.letters ? { letters: true as const } : {}),
    },
    end: endOf(type, line, text, labels),
    band: 'focus',
  };
}

/** What a question asks besides its choices. One to listen to shows no words: the one it says is its last line. */
const seen = ({ parts, literacy }: Question) => JSON.stringify([parts[0] || literacy?.say.at(-1), literacy?.passage, literacy?.picture, literacy?.pictures]);

/**
 * Questions a game kept with an open visit, with today's help, reasons and read-aloud lines. An old one had help nobody had
 * recorded, so the phone read "long a" as "long uh", and no answer to show (James, 27 Dec 2026). The question and the order of
 * its choices stay as they were. Null when one of them is no longer in the bank as it was: the game then starts a fresh visit.
 */
export function refreshQuestions(questions: readonly Question[]): Question[] | null {
  const out: Question[] = [];
  for (const q of questions) {
    if (!isLiteracyKey(q.factKey)) {
      out.push(q);
      continue;
    }
    const order = q.choiceLabels ?? [];
    const right = order[q.answer];
    const now = (FOUND.get(q.factKey)?.type.lines ?? []).flatMap((text, line) => {
      const { right: answer, wrong } = readLine(text);
      if (answer !== right || [answer, ...wrong].sort().join('|') !== [...order].sort().join('|')) return [];
      const fresh = literacyQuestion(q.factKey, line, Math.random, order);
      return seen(fresh) === seen(q) ? [fresh] : [];
    })[0];
    if (!now) return null;
    out.push({ ...now, id: q.id, band: q.band });
  }
  return out;
}

export class LiteracyPack implements SkillPack {
  readonly id = 'literacy';
  readonly label = 'Literacy';
  readonly curriculumTags = LITERACY_SKILLS.map((s) => s.practice);
  private byKey: Map<string, FactStats>;
  private memory: SessionMemory = newMemory();
  private used = new Set<string>();
  /** The ladders still to have a turn this time round. */
  private turns: LadderId[] = [];
  private asked = 0;
  /** The question types of a teacher's focus; empty when there is none. */
  private focusKeys: string[];
  private onlyFocus: boolean;
  private listeners = new Set<(answer: FactAnswer) => void>();

  constructor(
    saved: readonly FactStats[] = [],
    private random: () => number = Math.random,
    focus: Pick<LiteracyFocus, 'skills' | 'onlyThese'> | null = null,
  ) {
    this.byKey = new Map(saved.filter((s) => isLiteracyKey(s.key)).map((s) => [s.key, s]));
    this.focusKeys = (focus?.skills ?? []).flatMap((id) => (BANK.has(id) ? keysOf(BANK.get(id)!) : []));
    this.onlyFocus = focus?.onlyThese === true;
  }

  onAnswer(listener: (answer: FactAnswer) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  stats(): FactStats[] {
    return [...this.byKey.values()];
  }

  /** Whose turn it is: every ladder once, in a mixed order, before any comes up again. A missed question that is due goes first. */
  private nextLadder(): LadderId {
    const due = this.memory.repeats.find((r) => r.due <= this.memory.asked + 1);
    if (due) return LADDER_OF.get(due.key)!;
    if (!this.turns.length) this.turns = shuffled(LADDERS, this.random);
    return this.turns.pop()!;
  }

  /** One ladder's question types to draw from: the first skill without its tick, the ones ticked before it, and the next one up. */
  private pools(ladder: LadderId): Pools {
    const progress = literacyProgress(this.byKey.values()).filter((p) => ladderOf(p.skill) === ladder && BANK.has(p.skill.id));
    const keys = (p: (typeof progress)[number]) => keysOf(BANK.get(p.skill.id)!);
    const todo = progress.filter((p) => !p.done);
    return { focus: todo[0] ? keys(todo[0]) : [], review: progress.filter((p) => p.done).flatMap(keys), stretch: todo[1] ? keys(todo[1]) : [] };
  }

  /** Is the next question from the teacher's focus? A missed question that is due comes from wherever it was asked. */
  private focusTurn(): boolean {
    if (!this.focusKeys.length || this.onlyFocus) return this.focusKeys.length > 0;
    const due = this.memory.repeats.find((r) => r.due <= this.memory.asked + 1);
    return due ? this.focusKeys.includes(due.key) : this.random() < FOCUS_SHARE;
  }

  private focusPools(): Pools {
    const secure = (key: string) => (this.byKey.get(key)?.box ?? 0) >= SECURE;
    return { focus: this.focusKeys.filter((k) => !secure(k)), review: this.focusKeys.filter(secure), stretch: [] };
  }

  private ask(key: string, band: Question['band']): Question {
    // A line not asked yet this visit, while there is one.
    const all = FOUND.get(key)!.type.lines.map((_, i) => i);
    let left = all.filter((i) => !this.used.has(`${key}:${i}`));
    if (!left.length) {
      all.forEach((i) => this.used.delete(`${key}:${i}`));
      left = all;
    }
    const line = left[Math.floor(this.random() * left.length)];
    this.used.add(`${key}:${line}`);
    return { ...literacyQuestion(key, line, this.random), band, id: ++this.asked };
  }

  nextQuestion(ctx: QuestionContext = {}): Question | null {
    const picked = pickFromPools(this.focusTurn() ? this.focusPools() : this.pools(this.nextLadder()), ctx, this.byKey, this.memory, this.random);
    return picked && this.ask(picked.key, picked.band);
  }

  /**
   * A question for a Neon Jump answer door, read while running: only a word with a gap ("br__t") on the sign, so only the types
   * marked for it. From skills they have started or ticked where there are any, or else the lowest skill that has some.
   */
  doorQuestion(lanes: number): Question {
    const fits = (keys: string[]) => keys.filter((k) => FOUND.get(k)!.type.door && FOUND.get(k)!.type.lines.every((l) => l.split('|').length > lanes));
    let keys = fits(LADDERS.map((l) => this.pools(l)).flatMap((p) => [...p.review, ...p.focus]));
    if (!keys.length) keys = fits([...FOUND.keys()]);
    const q = this.ask(keys[Math.floor(this.random() * keys.length)], 'review');
    const word = q.parts[0].split(' ').find((w) => w.includes(GAP)) ?? q.parts[0];
    return { ...q, parts: [word.replace(/[.,?!“”]/g, '')], prompt: undefined };
  }

  recordAnswer(q: Question, answer: number): AnswerResult {
    const correct = answer === q.answer;
    const stats = this.byKey.get(q.factKey) ?? newStats(q.factKey);
    this.byKey.set(q.factKey, { ...stats, attempts: stats.attempts + 1, correct: stats.correct + (correct ? 1 : 0) });
    if (!correct) scheduleRepeat(this.memory, q.factKey, this.random);
    this.listeners.forEach((l) => l({ key: q.factKey, correct, ms: 0, at: Date.now() }));
    return { correct, fact: literacyFact(q.parts[0], q.choiceLabels?.[q.answer] ?? ''), boxBefore: stats.box, boxAfter: stats.box };
  }
}

/** What a game's server uses in place of a maths focus when the player has picked Literacy: every question then comes from here. */
export const literacyFocus = (focus: LiteracyFocus | null = null): MathsFocus => ({ ...AUTO_FOCUS, makePack: (stats, random) => new LiteracyPack(stats, random, focus) });
