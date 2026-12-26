/**
 * The literacy ladder: its skills in climbing order (Years 1 to 8; James said yes to the first 58, 80 more and
 * five on kinds of sentence, all on 26 Dec 2026). Its own list with its own records, never mixed with the maths ladder. The questions are in bank/ (server only); `types` is how many question
 * types a skill has there, so a screen can work out progress without loading them (literacy.test.ts checks they agree).
 */
import { READING_SKILLS } from './reading';
import { literacySkillOf } from './show';

/** The ladders a player climbs side by side, each with its own current skill. */
export type LadderId = 'writing' | 'sounds' | 'words' | 'vocab' | 'sentences' | 'texts' | 'talk';
export const LITERACY_LADDERS: readonly { id: LadderId; name: string }[] = [
  { id: 'writing', name: 'Spelling and writing' },
  { id: 'sounds', name: 'Sounds and letters' },
  { id: 'words', name: 'Reading words' },
  { id: 'vocab', name: 'Word parts and vocabulary' },
  { id: 'sentences', name: 'Punctuation and sentences' },
  { id: 'texts', name: 'Short texts' },
  { id: 'talk', name: 'Talking and listening' },
];

export interface LiteracySkill {
  id: string;
  label: string;
  /** 0 is the first six months of school. */
  year: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  /** The writing practice codes it covers, without "WS." and "TRA.", a reading item's whole id ("RS.Y2.WRD.DEC.P2"),
   *  or the page of the 2026 English curriculum, which gives these no codes ("NZC English 2026 p. 54"). */
  practice: string;
  types: number;
  /** Left out: the writing ladder. */
  ladder?: LadderId;
}

const WRITING_SKILLS: readonly LiteracySkill[] = [
  { id: 'spell-cvc', label: 'Spell short words', year: 1, practice: 'NZC English 2026 p. 54', types: 8 },
  { id: 'spell-sh-ch-th-ng', label: 'Spell sh, ch, th and ng', year: 1, practice: 'NZC English 2026 p. 54', types: 8 },
  { id: 'spell-two-together', label: 'Spell two consonants together', year: 1, practice: 'NZC English 2026 p. 54', types: 8 },
  { id: 'tricky-words', label: 'Tricky words we use a lot', year: 1, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'naming-doing', label: 'Naming words and doing words', year: 1, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'now-before-later', label: 'Now, before or later', year: 1, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'spell-ss-dge-tch', label: 'Spell ff, ss, dge and tch', year: 2, practice: 'NZC English 2026 p. 54', types: 8 },
  { id: 'spell-three-together', label: 'Spell three consonants together', year: 2, practice: 'NZC English 2026 p. 54', types: 8 },
  { id: 'spell-ai-ay', label: 'Spell a_e, ai and ay', year: 2, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'spell-ee-oa', label: 'Spell ee, ea, oa and ow', year: 2, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'silent-e', label: 'Silent e: bike, home, cube', year: 2, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'spell-oi-ow-oo', label: 'Spell oi, oy, ou, ow and oo', year: 2, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'spell-ar-or-er', label: 'Spell ar, or, er, ir and ur', year: 2, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'nouns-verbs', label: 'Nouns and verbs', year: 2, practice: 'NZC English 2026 p. 47', types: 8 },
  { id: 'join-and-but-so', label: 'Join two sentences: and, but, so', year: 2, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'describing-words', label: 'Words that describe', year: 2, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'adjectives', label: 'Adjectives', year: 2, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'sound-words', label: 'Rhymes and sound words', year: 2, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'who-is-it-for', label: 'Who is it for?', year: 2, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'give-a-reason', label: 'Give a reason', year: 2, practice: 'NZC English 2026 p. 57', types: 8 },
  { id: 'add-er-ly-ing', label: 'Add -er, -ly and -ing', year: 3, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'adverbs', label: 'Adverbs that tell how', year: 3, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'easy-short-forms', label: 'Easy short forms', year: 3, practice: 'NZC English 2026 p. 55', types: 8 },
  { id: 'being-verbs', label: 'Verbs that aren’t actions: is, are, have', year: 3, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'proper-nouns', label: 'Common and proper nouns', year: 3, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'join-because-when-if', label: 'Join with because, when, if', year: 3, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'conjunctions', label: 'Conjunctions', year: 3, practice: 'NZC English 2026 p. 56', types: 8 },
  { id: 'fix-run-ons', label: 'Fix a run-on sentence', year: 3, practice: 'NZC English 2026 p. 58', types: 8 },
  { id: 'instruction-words', label: 'Words that give instructions', year: 3, practice: 'NZC English 2026 p. 57', types: 8 },
  { id: 'add-details', label: 'Add who, when, where and feelings', year: 3, practice: 'NZC English 2026 p. 57', types: 8 },
  { id: 'long-a', label: 'Long a: ea and ey', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-e', label: 'Long e at the end: y and ey', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-i', label: 'Long i: igh, y and ie', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'long-o-oo', label: 'Long o and oo: oe, ew and ue', year: 4, practice: 'Y4 SPL.P1', types: 8 },
  { id: 'soft-c-g', label: 'Soft c and soft g', year: 4, practice: 'Y4 SPL.P2', types: 8 },
  { id: 'prefix-un-dis-re', label: 'Word beginnings: un-, dis- and re-', year: 4, practice: 'Y4 SPL.P3', types: 8 },
  { id: 'suffix-est-ful-less', label: 'Word endings: -est, -ful and -less', year: 4, practice: 'Y4 SPL.P3', types: 8 },
  { id: 'contractions-y4', label: 'Short forms with have, would and will', year: 4, practice: 'Y4 SPL.P4', types: 8 },
  { id: 'owner-one', label: 'Apostrophe for one owner', year: 4, practice: 'Y4 SPL.P5', types: 8 },
  { id: 'homophones-y4', label: 'Words that sound the same', year: 4, practice: 'Y4 SPL.P6', types: 8 },
  { id: 'your-were', label: 'your or you’re, we’re or where', year: 4, practice: 'NZC English 2026 p. 68', types: 8 },
  { id: 'doubling', label: 'Doubling the last letter', year: 4, practice: 'Y4 SPL.P7', types: 8 },
  { id: 'ends-le', label: 'Words ending in -le', year: 4, practice: 'Y4 SPL.P8', types: 8 },
  { id: 'find-in-dictionary', label: 'Find a word in the dictionary', year: 4, practice: 'NZC English 2026 p. 72', types: 8 },
  { id: 'pronouns', label: 'Pronouns', year: 4, practice: 'NZC English 2026 p. 51', types: 8 },
  { id: 'prepositions', label: 'Prepositions', year: 4, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'sentence-fragment', label: 'Sentence, fragment or run-on', year: 4, practice: 'Y4 SGP.P1', types: 8 },
  { id: 'sentence-kinds', label: 'Statement, question, command or exclamation', year: 4, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'simple-compound', label: 'Simple or compound sentence', year: 4, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'when-where-how', label: 'Words that tell when, where and how', year: 4, practice: 'Y4 SGP.P4', types: 8 },
  { id: 'combine-y4', label: 'Join sentences and move phrases', year: 4, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'start-end', label: 'Starting and ending sentences', year: 4, practice: 'Y4 SGP.P5', types: 8 },
  { id: 'commas-y4', label: 'Commas in lists and after an opener', year: 4, practice: 'Y4 SGP.P6', types: 8 },
  { id: 'comma-joiner', label: 'Comma before a joining word', year: 4, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'speech-marks', label: 'Speech marks', year: 4, practice: 'Y4 SGP.P7', types: 8 },
  { id: 'dialogue', label: 'What speech does in a story', year: 4, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'purpose-y4', label: 'Who it is for, and why', year: 4, practice: 'Y4 APL.P1', types: 8 },
  { id: 'strong-words', label: 'Choosing the right word', year: 4, practice: 'Y4 APL.P3', types: 8 },
  { id: 'senses', label: 'Sights, sounds and smells', year: 4, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'simile-metaphor', label: 'Similes and metaphors', year: 4, practice: 'Y4 APL.P4', types: 8 },
  { id: 'stanzas', label: 'Lines and stanzas', year: 4, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'linking-y4', label: 'Linking words: because, but, or', year: 4, practice: 'Y4 PER.P1', types: 8 },
  { id: 'time-words', label: 'Time words', year: 4, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'key-words', label: 'Pick the key words', year: 4, practice: 'NZC English 2026 p. 71', types: 8 },
  { id: 'paragraph-parts', label: 'Parts of a paragraph', year: 4, practice: 'Y4 DRF.P2', types: 8 },
  { id: 'new-paragraph', label: 'Where a new paragraph starts', year: 4, practice: 'NZC English 2026 p. 72', types: 8 },
  { id: 'story-parts', label: 'Parts of a story', year: 4, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'mistake-y4', label: 'Find the mistake', year: 4, practice: 'Y4 REV.P3', types: 8 },
  { id: 'eigh-ie', label: 'Spelling with eigh and ie', year: 5, practice: 'Y5 SPL.P1', types: 8 },
  { id: 'ough-ue-aw-au', label: 'Spelling with ough, ue, aw and au', year: 5, practice: 'Y5 SPL.P1', types: 8 },
  { id: 'prefix-y5', label: 'Word beginnings: semi-, sub-, mis-, multi- and pre-', year: 5, practice: 'Y5 SPL.P2', types: 8 },
  { id: 'tion-sion-cian', label: 'Word endings: -tion, -sion and -cian', year: 5, practice: 'Y5 SPL.P2', types: 8 },
  { id: 'contractions-y5', label: 'All short forms', year: 5, practice: 'Y5 SPL.P3', types: 8 },
  { id: 'owner-many', label: 'Apostrophe for many owners', year: 5, practice: 'Y5 SPL.P4', types: 8 },
  { id: 'homophones-y5', label: 'Trickier words that sound the same', year: 5, practice: 'Y5 SPL.P5', types: 8 },
  { id: 'y-to-i', label: 'Keep the y or change it to i', year: 5, practice: 'Y5 SPL.P6', types: 8 },
  { id: 'word-type-endings', label: 'Endings that change the word type', year: 5, practice: 'NZC English 2026 p. 67', types: 8 },
  { id: 'one-word-two-jobs', label: 'One word, two jobs', year: 5, practice: 'NZC English 2026 p. 67', types: 8 },
  { id: 'stand-alone', label: 'Clauses that can stand alone', year: 5, practice: 'Y5 SGP.P1', types: 8 },
  { id: 'complex-sentences', label: 'Complex sentences', year: 5, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'pick-sentence-kind', label: 'Pick the right kind of sentence', year: 5, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'extra-detail', label: 'Extra detail about a noun', year: 5, practice: 'Y5 SGP.P4', types: 8 },
  { id: 'combine-y5', label: 'Why this sentence shape?', year: 5, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'sentence-ends-y5', label: 'Sentence punctuation in a paragraph', year: 5, practice: 'Y5 SGP.P5', types: 8 },
  { id: 'commas-y5', label: 'Commas around extra detail', year: 5, practice: 'Y5 SGP.P6', types: 8 },
  { id: 'speech-y5', label: 'Punctuating speech', year: 5, practice: 'Y5 SGP.P7', types: 8 },
  { id: 'show-feelings', label: 'Words that show actions and feelings', year: 5, practice: 'Y5 APL.P4', types: 8 },
  { id: 'personification', label: 'Simile, metaphor or personification', year: 5, practice: 'Y5 APL.P5', types: 8 },
  { id: 'linking-y5', label: 'Linking words, Year 5', year: 5, practice: 'NZC English 2026 p. 71', types: 8 },
  { id: 'text-type', label: 'The best kind of writing for the job', year: 5, practice: 'Y5 APL.P1', types: 8 },
  { id: 'sort-notes', label: 'Sorting notes for a plan', year: 5, practice: 'Y5 PLN.P2', types: 8 },
  { id: 'mistake-y5', label: 'Find the mistake', year: 5, practice: 'Y5 REV.P3, Y5 REV.P4', types: 8 },
  { id: 'augh-aigh', label: 'Spelling with ough, eigh, aigh and augh', year: 6, practice: 'Y6 SPL.P1', types: 8 },
  { id: 'silent-letters', label: 'Silent letters: kn, mb, sc and wr', year: 6, practice: 'Y6 SPL.P1', types: 8 },
  { id: 'air-are-ear', label: 'The air sound: air, are and ear', year: 6, practice: 'Y6 SPL.P2', types: 8 },
  { id: 'number-prefixes', label: 'Word beginnings that are numbers', year: 6, practice: 'Y6 SPL.P3', types: 8 },
  { id: 'noun-suffixes', label: 'Word endings: -ment, -ism and -logy', year: 6, practice: 'Y6 SPL.P3', types: 8 },
  { id: 'apostrophes-all', label: 'Apostrophes for owners, all kinds', year: 6, practice: 'Y6 SPL.P4', types: 8 },
  { id: 'f-to-ves', label: 'Changing f to ves', year: 6, practice: 'Y6 SPL.P5', types: 8 },
  { id: 'adverbs-y6', label: 'Adverbs: how, when, where and how much', year: 6, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'clause-phrase', label: 'Clause or phrase', year: 6, practice: 'Y6 SGP.P1', types: 8 },
  { id: 'sentence-types', label: 'Simple, compound or complex', year: 6, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'describing-phrases', label: 'Describing phrases', year: 6, practice: 'Y6 SGP.P4', types: 8 },
  { id: 'parts-of-speech', label: 'Name the part of speech', year: 6, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'combine-y6', label: 'Change the order for effect', year: 6, practice: 'NZC English 2026 p. 69', types: 8 },
  { id: 'sentence-ends-y6', label: 'Sentence punctuation in longer writing', year: 6, practice: 'Y6 SGP.P5', types: 8 },
  { id: 'commas-y6', label: 'Commas with no help', year: 6, practice: 'Y6 SGP.P6', types: 8 },
  { id: 'speech-y6', label: 'Speech with no help', year: 6, practice: 'Y6 SGP.P7', types: 8 },
  { id: 'linking-y6', label: 'Linking words for difference and addition', year: 6, practice: 'Y6 APL.P3', types: 8 },
  { id: 'clarify-words', label: 'especially, in contrast, consequently', year: 6, practice: 'NZC English 2026 p. 70', types: 8 },
  { id: 'idioms', label: 'Idioms, alliteration and word pictures', year: 6, practice: 'Y6 APL.P4', types: 8 },
  { id: 'formal-casual', label: 'Formal or casual', year: 6, practice: 'Y6 APL.P1', types: 8 },
  { id: 'strongest-reason', label: 'Strongest reason first', year: 6, practice: 'NZC English 2026 p. 71', types: 8 },
  { id: 'best-planner', label: 'The best planner for the job', year: 6, practice: 'Y6 PLN.P1', types: 8 },
  { id: 'mistake-y6', label: 'Find the mistake', year: 6, practice: 'Y6 REV.P3', types: 8 },
  { id: 'spell-ei-ou-wa', label: 'Spell ei, ou and a after w', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'spell-gh-ch', label: 'Spell gh as f, and ch three ways', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'silent-letters-y7', label: 'More silent letters', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'prefix-y7', label: 'inter-, over-, anti- and more', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'able-ible-ure', label: '-able, -ible and -ure', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'who-which-that', label: 'who, which and that', year: 7, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'abstract-nouns', label: 'Names for ideas and feelings', year: 7, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'keep-the-tense', label: 'Keep the tense right', year: 7, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'active-passive', label: 'Active and passive', year: 7, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'colons-semicolons', label: 'Colons and semicolons', year: 7, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'exact-word', label: 'Pick the exact word', year: 7, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'organise-it', label: 'Pick the best way to organise it', year: 7, practice: 'NZC English 2026 p. 83', types: 8 },
  { id: 'name-the-source', label: 'Say where it came from', year: 7, practice: 'NZC English 2026 p. 82', types: 8 },
  { id: 'quiet-vowel', label: 'The quiet vowel, and wor', year: 8, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'homophones-y8', label: 'Harder sound-alikes', year: 8, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'changing-prefixes', label: 'Prefixes that change', year: 8, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'letters-that-change', label: 'Letters that change', year: 8, practice: 'NZC English 2026 p. 80', types: 8 },
  { id: 'longer-sentences', label: 'Longer sentences', year: 8, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'word-jobs', label: 'The job a word does', year: 8, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'after-is', label: 'Nouns and adjectives after “is”', year: 8, practice: 'NZC English 2026 p. 81', types: 8 },
  { id: 'linking-y8', label: 'similarly, consequently, conversely', year: 8, practice: 'NZC English 2026 p. 82', types: 8 },
  { id: 'other-side', label: 'Answer the other side', year: 8, practice: 'NZC English 2026 p. 82', types: 8 },
];

/** The talking part of English, as far as a tap can practise it. */
const TALK_SKILLS: readonly LiteracySkill[] = [
  { id: 'question-words', label: 'Question words', year: 1, practice: 'NZC English 2026 p. 44', types: 8, ladder: 'talk' },
  { id: 'ask-when-unsure', label: 'Ask when you’re not sure', year: 1, practice: 'NZC English 2026 p. 44', types: 8, ladder: 'talk' },
  { id: 'if-unless', label: 'if, unless and as long as', year: 2, practice: 'NZC English 2026 p. 44', types: 8, ladder: 'talk' },
  { id: 'open-closed', label: 'Open and closed questions', year: 3, practice: 'NZC English 2026 p. 44', types: 8, ladder: 'talk' },
  { id: 'might-could', label: 'might, could and maybe', year: 3, practice: 'NZC English 2026 p. 44', types: 8, ladder: 'talk' },
  { id: 'on-topic', label: 'Stay on topic, and say it back', year: 5, practice: 'NZC English 2026 p. 63', types: 8, ladder: 'talk' },
  { id: 'disagree-kindly', label: 'Disagree kindly', year: 6, practice: 'NZC English 2026 p. 63', types: 8, ladder: 'talk' },
  { id: 'assumption', label: 'Assumption or evidence', year: 7, practice: 'NZC English 2026 p. 76', types: 8, ladder: 'talk' },
  { id: 'how-sure', label: 'How sure is that?', year: 8, practice: 'NZC English 2026 p. 76', types: 8, ladder: 'talk' },
];

/** Every literacy skill: the writing ladder, the reading ones, then talking. */
export const LITERACY_SKILLS: readonly LiteracySkill[] = [...WRITING_SKILLS, ...READING_SKILLS, ...TALK_SKILLS];

export const ladderOf = (skill: LiteracySkill): LadderId => skill.ladder ?? 'writing';

/** One question type's record, as the database keeps it. Literacy is never timed. */
export interface LiteracyFact {
  key: string;
  attempts: number;
  correct: number;
  /** 0 new or just missed, 1 on the way, 2 secure, 3 and 4 surer (record_literacy_answers in the database moves it). */
  box: number;
  /** When it was last answered, ms since 1970. */
  lastSeen: number;
}

/** A skill ticks off when this share of its question types is secure, the same as on the maths ladder. */
export const TICK_SHARE = 0.7;
/** A type is secure from this box: three right in a row. */
export const SECURE = 2;

export interface SkillProgress {
  skill: LiteracySkill;
  secure: number;
  /** Types that must be secure for the tick. */
  need: number;
  started: boolean;
  done: boolean;
}

/** How each skill is going, in ladder order. */
export function literacyProgress(facts: Iterable<Pick<LiteracyFact, 'key' | 'box' | 'attempts'>>, skills: readonly LiteracySkill[] = LITERACY_SKILLS): SkillProgress[] {
  const secure = new Map<string, number>();
  const seen = new Set<string>();
  for (const f of facts) {
    const id = literacySkillOf(f.key);
    if (!id) continue;
    if (f.attempts > 0) seen.add(id);
    if (f.box >= SECURE) secure.set(id, (secure.get(id) ?? 0) + 1);
  }
  return skills.map((skill) => {
    const need = Math.ceil(skill.types * TICK_SHARE);
    const n = secure.get(skill.id) ?? 0;
    return { skill, secure: n, need, started: seen.has(skill.id), done: n >= need };
  });
}
