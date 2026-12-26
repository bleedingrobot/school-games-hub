/**
 * Practising a student's words: one day of the week's plan (build them, the Word Eater game, or write them in sentences), or all the
 * Word Wizards steps. Up to six words at a time, about ten minutes at most.
 */
import { useMemo, useState } from 'react';
import type { Activity } from '../../shared/spelling/days';
import { tileDecoys } from '../../shared/spelling/decoys';
import type { StepKind } from '../literacy/word-wizards/rules';
import { WizardSession } from '../literacy/word-wizards/WordWizards';
import type { SpellingWord, WizardSet } from '../literacy/word-wizards/words';
import { notePractised, type MyWeek, type PracticeWord } from './data';
import { sayInPractice } from './say';
import { WordEater } from './WordEater';

const AT_ONCE = 6;
const STEPS: Partial<Record<Activity, StepKind[]>> = { build: ['hear', 'build', 'spell'], sentence: ['use'] };
const BOOK = 'Now pick two of these words. Write a sentence of your own for each one in your book.';

/** The sentence with the word taken out, and what comes on each side of it. */
export function gapOf(sentence: string, word: string): [string, string] {
  const safe = word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
  const m = new RegExp(`(?<![\\p{L}'-])${safe}(?![\\p{L}'-])`, 'u').exec(sentence);
  return m ? [sentence.slice(0, m.index).trimEnd(), sentence.slice(m.index + word.length).trimStart()] : ['', ''];
}

/** The words missed in the first try come first, then the least practised, so the next day brings the others round. */
export const wordsForNow = (words: PracticeWord[]) => [...words].sort((a, b) => Number(b.missed) - Number(a.missed) || a.times - b.times).slice(0, AT_ONCE);

interface Props {
  week: Pick<MyWeek, 'id' | 'rule' | 'practice'>;
  activity: Activity;
  back: string;
  /** The day's activity is finished. Rejects if that couldn't be saved. */
  onDone: () => Promise<void>;
}
export function Practice({ week, activity, back, onDone }: Props) {
  const [trouble, setTrouble] = useState(false);
  const [unsaved, setUnsaved] = useState(false);
  // The words are fixed when the session opens, so noting one as practised doesn't shuffle the rest.
  const pick = useMemo(() => wordsForNow(week.practice), [week.id, activity]);
  const done = () => {
    setUnsaved(false);
    onDone().catch(() => setUnsaved(true));
  };
  const say = (w: PracticeWord) => {
    setTrouble(false);
    sayInPractice(w, () => setTrouble(true));
  };
  // Not being able to note it never stops the practice.
  const spelled = (word: string) => {
    setTrouble(false);
    void notePractised(week.id, word).catch(() => {});
  };
  const set = useMemo((): WizardSet => {
    const clips = new Map(pick.map((w) => [w.word, w]));
    return {
      words: pick.map((w): SpellingWord => ({ word: w.word, parts: w.parts, extras: tileDecoys(w.parts), heard: w.sentence, gap: gapOf(w.sentence, w.word) })),
      say: (w) => say(clips.get(w.word)!),
      use: 'spell',
      steps: STEPS[activity],
      intro: activity === 'build' && week.rule ? { title: 'This week’s rule', text: week.rule } : undefined,
      after: activity === 'sentence' ? BOOK : undefined,
      back: { to: back, label: 'Back to Spelling' },
      onSpelled: (w) => spelled(w.word),
      onDone: done,
    };
  }, [pick]);
  return (
    <>
      {activity === 'game' ? <WordEater words={pick} say={say} back={set.back} onSpelled={(w) => spelled(w.word)} onDone={done} /> : <WizardSession set={set} />}
      {unsaved ? (
        <p className="sp-trouble" role="alert">We couldn’t save that you finished. <button type="button" className="sp-again" onClick={done}>Try again</button></p>
      ) : trouble && <p className="sp-trouble" role="alert">The sound didn’t play. Check the internet, then tap Hear it again.</p>}
    </>
  );
}
