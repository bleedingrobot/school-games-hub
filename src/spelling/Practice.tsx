/** Practising the words a student missed in their first try: the Word Wizards steps, up to six words at a time (about ten minutes). */
import { useMemo, useState } from 'react';
import { tileDecoys } from '../../shared/spelling/decoys';
import { WizardSession } from '../literacy/word-wizards/WordWizards';
import type { SpellingWord, WizardSet } from '../literacy/word-wizards/words';
import { notePractised, type PracticeWord } from './data';
import { sayInPractice } from './say';

const AT_ONCE = 6;

/** The sentence with the word taken out, and what comes on each side of it. */
export function gapOf(sentence: string, word: string): [string, string] {
  const safe = word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
  const m = new RegExp(`(?<![\\p{L}'-])${safe}(?![\\p{L}'-])`, 'u').exec(sentence);
  return m ? [sentence.slice(0, m.index).trimEnd(), sentence.slice(m.index + word.length).trimStart()] : ['', ''];
}

export function Practice({ week, words, back }: { week: number; words: PracticeWord[]; back: string }) {
  const [trouble, setTrouble] = useState(false);
  const set = useMemo((): WizardSet => {
    // The least practised words first, so a second session brings the others round.
    const pick = [...words].sort((a, b) => a.times - b.times).slice(0, AT_ONCE);
    const clips = new Map(pick.map((w) => [w.word, w]));
    return {
      words: pick.map((w): SpellingWord => ({ word: w.word, parts: w.parts, extras: tileDecoys(w.parts), heard: w.sentence, gap: gapOf(w.sentence, w.word) })),
      say: (w) => {
        setTrouble(false);
        sayInPractice(clips.get(w.word)!, () => setTrouble(true));
      },
      use: 'spell',
      back: { to: back, label: 'Back to Spelling' },
      // Not being able to note it never stops the practice.
      onSpelled: (w) => {
        setTrouble(false);
        void notePractised(week, w.word).catch(() => {});
      },
    };
    // The words are fixed when the session opens, so noting one as practised doesn't shuffle the rest.
  }, [week]);
  return (
    <>
      <WizardSession set={set} />
      {trouble && <p className="sp-trouble" role="alert">The sound didn’t play. Check the internet, then tap Hear it again.</p>}
    </>
  );
}
