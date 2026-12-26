/**
 * How a literacy skill's questions are written down. Server only: nothing in src/ may import from this folder (literacy.test.ts
 * checks), so the answers never reach the browser.
 *
 * One line is one question: `sentence|right answer|wrong|wrong`. `__` in the sentence is the gap. The choices are shuffled when
 * the question is asked, so the right one always comes first here.
 */
export interface BankType {
  id: string;
  /** The question under the sentence: "Which letters are missing?" Empty when the line asks it itself. */
  ask: string;
  /** A last step for Help me, for this type: what to look for. Never the answer. */
  tip: string;
  /**
   * The choices sound the same or are letters to pick (igh / ie / y, their / there), so Hear it reads the finished sentence
   * and leaves the choices out. Otherwise it says "blank" for the gap and reads the choices.
   */
  sound?: boolean;
  /** Reading the choices is the skill itself (coat / cot / cut), or they can't be said (? / !): Hear it leaves them out and says "blank". */
  quiet?: boolean;
  /** The child hears the line's text (a word or a letter's name) and finds it: it is said, and never shown. */
  hear?: boolean;
  /** The word with the gap is enough by itself (br__t: igh, ie or y), so Neon Jump may put it on its answer doors. */
  door?: boolean;
  lines: readonly string[];
}

export interface BankSkill {
  id: string;
  /** The Help me card: the rule in a few words, then one to three short steps. */
  help: { title: string; steps: readonly string[] };
  types: readonly BankType[];
  /**
   * Short texts to read, by name, with ¶ between lines or paragraphs. Every line then starts with the name of its text:
   * `kiwi: Where does it sleep?|in a burrow|in a nest`. Hear it reads the question, never the text: reading it is the skill.
   */
  texts?: Readonly<Record<string, string>>;
  /** Stories for the first years, listened to rather than read: Hear it reads the text as well. */
  readTexts?: boolean;
}

export interface BankLine {
  text: string;
  right: string;
  wrong: string[];
}

/** A line about one of the skill's short texts, taken apart. A skill without texts has only the question. */
export function readText(skill: BankSkill, text: string): { passage?: string[]; question: string } {
  if (!skill.texts) return { question: text };
  const at = text.indexOf(': ');
  return { passage: skill.texts[text.slice(0, at)]?.split('¶').map((p) => p.trim()), question: text.slice(at + 2) };
}

export function readLine(line: string): BankLine {
  const [text, right, ...wrong] = line.split('|').map((s) => s.trim());
  return { text, right, wrong };
}
