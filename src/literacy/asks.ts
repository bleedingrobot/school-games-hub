/**
 * Literacy questions for the games that ask in the browser (Gem Keep, Maths Monsters, Wormholes & Black Holes). It stands in for
 * their maths pack: a few questions are fetched ahead, so one is ready at once, and each answer is marked and saved by the server
 * (supabase/functions/literacy).
 */
import type { AskedQuestion, MarkReply } from '../../shared/literacy/ask';
import { literacyFact, type LiteracyEnd } from '../../shared/literacy/show';
import type { AnswerResult, Question, SkillPack } from '../../shared/maths/skillPack';
import { shown } from '../maths/shownQuestion';

export interface AskPorts {
  ask(count: number): Promise<AskedQuestion[]>;
  /** Marks an answer. Rejects with words for the player when it can't. `practice`: marked, never saved. */
  mark(token: string, value: number, practice: boolean): Promise<MarkReply>;
}

export interface LiteracyResult extends AnswerResult {
  answer: number;
  end?: LiteracyEnd;
  receipt: string;
}

const BATCH = 12;
const TOP_UP_AT = 6;

export class LiteracyAsks implements SkillPack {
  readonly id = 'literacy';
  readonly label = 'Literacy';
  readonly curriculumTags: string[] = [];
  private waiting: AskedQuestion[] = [];
  private loading: Promise<void> | null = null;
  private tokens = new Map<number, AskedQuestion>();
  private n = 0;
  /** Answers marked this visit. */
  asked = 0;
  right = 0;
  /** People taking turns on one device: nobody's answers are saved. */
  practice = false;

  constructor(private ports: AskPorts) {}

  /** Resolves once a question is ready to ask; rejects when none could be fetched. */
  async ready(): Promise<void> {
    if (this.waiting.length <= TOP_UP_AT) {
      this.loading ??= this.ports
        .ask(BATCH)
        .then((more) => void this.waiting.push(...more))
        .finally(() => (this.loading = null));
      if (!this.waiting.length) await this.loading;
      else this.loading.catch(() => undefined);
    }
    if (!this.waiting.length) throw new Error('No questions.');
  }

  nextQuestion(): Question | null {
    const q = this.waiting.shift();
    this.ready().catch(() => undefined);
    if (!q) return null;
    const id = ++this.n;
    this.tokens.set(id, q);
    // The browser never knows the answer or the record.
    return { ...shown(q), id, skill: 'literacy', factKey: '', kind: 'literacy', answer: NaN, band: 'focus' };
  }

  async mark(question: Question, value: number): Promise<LiteracyResult> {
    const q = this.tokens.get(question.id)!;
    const { correct, answer, end, receipt } = await this.ports.mark(q.token, value, this.practice);
    this.tokens.delete(question.id);
    this.asked += 1;
    this.right += correct ? 1 : 0;
    return { correct, answer, receipt, ...(end ? { end } : {}), fact: literacyFact(q.parts[0], q.choiceLabels?.[answer] ?? ''), boxBefore: 0, boxAfter: 0 };
  }

  recordAnswer(): AnswerResult {
    throw new Error('Literacy is marked by the server: use markAnswer().');
  }
  stats() {
    return [];
  }
  onAnswer() {
    return () => undefined;
  }
}

/** The literacy asks behind a game's pack, or null when it asks maths. */
export const asksOf = (pack: SkillPack | undefined): LiteracyAsks | null => (pack instanceof LiteracyAsks ? pack : null);

/** Marks an answer whichever subject the pack asks: maths at once, literacy by the server. */
export const markAnswer = (pack: SkillPack, question: Question, value: number, ms: number): AnswerResult | Promise<LiteracyResult> =>
  asksOf(pack)?.mark(question, value) ?? pack.recordAnswer(question, value, ms);
