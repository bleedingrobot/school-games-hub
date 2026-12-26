/**
 * The reading ladders' skills in climbing order, Years 0 to 8 (James, 26 Dec 2026: "Do the 38, then the 72"). `practice` is the
 * reading curriculum's own practice id. Which progress marker each one is practice towards is in shared/report/reading-markers.json.
 * Year 0 is the first six months of school (6M in the ids).
 */
import type { LiteracySkill } from './skills';

export const READING_SKILLS: readonly LiteracySkill[] = [
  { id: 'rare-spellings', label: 'Less common spellings', year: 3, practice: 'RS.Y3.WRD.PHO.P1', types: 8, ladder: 'sounds' },
  { id: 'ed-ing', label: 'Endings -ed and -ing', year: 1, practice: 'RS.Y1.WRD.DEC.P2', types: 8, ladder: 'words' },
  { id: 'beats', label: 'Counting beats', year: 1, practice: 'RS.Y1.WRD.DEC.P3', types: 8, ladder: 'words' },
  { id: 'vowel-words', label: 'Words with long vowels and r', year: 2, practice: 'RS.Y2.WRD.DEC.P1', types: 8, ladder: 'words' },
  { id: 'longer-words-y2', label: 'Two- and three-beat words', year: 2, practice: 'RS.Y2.WRD.DEC.P3', types: 8, ladder: 'words' },
  { id: 'rare-spelling-words', label: 'Words with less common spellings', year: 3, practice: 'RS.Y3.WRD.DEC.P1', types: 8, ladder: 'words' },
  { id: 'many-beats', label: 'Words with many beats', year: 3, practice: 'RS.Y3.WRD.DEC.P3', types: 8, ladder: 'words' },
  { id: 'odd-words', label: 'Words that break the pattern', year: 3, practice: 'RS.Y3.WRD.DEC.P4', types: 8, ladder: 'words' },
  { id: 'word-parts-y4', label: 'Splitting long words into parts', year: 4, practice: 'RS.Y4.WRE.DEC.P1', types: 8, ladder: 'words' },
  { id: 'word-parts-y5', label: 'Beats in English words and kupu Māori', year: 5, practice: 'RS.Y5.WRE.DEC.P1', types: 8, ladder: 'words' },
  { id: 'word-parts-y6', label: 'Word parts and where words come from', year: 6, practice: 'RS.Y6.WRE.DEC.P1', types: 8, ladder: 'words' },
  { id: 'parts-y2', label: 're-, un-, -er, -est and -ly', year: 2, practice: 'RS.Y2.WRD.DEC.P2', types: 8, ladder: 'vocab' },
  { id: 'parts-y3', label: 'in-, dis-, -less and -ful', year: 3, practice: 'RS.Y3.WRD.DEC.P2', types: 8, ladder: 'vocab' },
  { id: 'context-y3', label: 'Working out a new word', year: 3, practice: 'RS.Y3.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'affix-y4', label: 'Words with one beginning or ending', year: 4, practice: 'RS.Y4.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'topic-y4', label: 'Topic words, Year 4', year: 4, practice: 'RS.Y4.CMP.VOC.P2', types: 8, ladder: 'vocab' },
  { id: 'affix-y5', label: 'Words with two parts added', year: 5, practice: 'RS.Y5.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'topic-y5', label: 'Topic words, Year 5', year: 5, practice: 'RS.Y5.CMP.VOC.P2', types: 8, ladder: 'vocab' },
  { id: 'affix-y6', label: 'Challenging words, no help', year: 6, practice: 'RS.Y6.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'topic-y6', label: 'Topic words, Year 6', year: 6, practice: 'RS.Y6.CMP.VOC.P2', types: 8, ladder: 'vocab' },
  { id: 'idioms-y6', label: 'Idioms from many cultures', year: 6, practice: 'RS.Y6.CMP.VOC.P3', types: 8, ladder: 'vocab' },
  { id: 'roots-y7', label: 'Greek and Latin roots', year: 7, practice: 'RS.Y7.CMP.VOC.P2', types: 8, ladder: 'vocab' },
  { id: 'academic-y7', label: 'Academic words, Year 7', year: 7, practice: 'RS.Y7.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'roots-y8', label: 'Roots in unfamiliar words', year: 8, practice: 'RS.Y8.CMP.VOC.P2', types: 8, ladder: 'vocab' },
  { id: 'academic-y8', label: 'Academic words, Year 8', year: 8, practice: 'RS.Y8.CMP.VOC.P1', types: 8, ladder: 'vocab' },
  { id: 'sentence-start-end', label: 'Where a sentence starts and ends', year: 0, practice: 'RS.6M.WRD.PRT.P3', types: 8, ladder: 'sentences' },
  { id: 'end-marks', label: 'Full stops and exclamation marks', year: 1, practice: 'RS.Y1.WRD.PRT.P3', types: 8, ladder: 'sentences' },
  { id: 'who-said-it', label: 'What did they say?', year: 1, practice: 'RS.Y1.WRD.PRT.P4', types: 8, ladder: 'sentences' },
  { id: 'joined-sentences', label: 'Longer sentences with and, but and so', year: 1, practice: 'RS.Y1.CMP.SEN.P1', types: 8, ladder: 'sentences' },
  { id: 'makes-sense', label: 'Which word doesn’t make sense?', year: 1, practice: 'RS.Y1.CMP.STR.P2', types: 8, ladder: 'sentences' },
  { id: 'punctuation-y2', label: 'What punctuation tells you', year: 2, practice: 'RS.Y2.WRD.PRT.P1', types: 8, ladder: 'sentences' },
  { id: 'because-when-if', label: 'Because, when, although and if', year: 2, practice: 'RS.Y2.CMP.SEN.P1', types: 8, ladder: 'sentences' },
  { id: 'who-is-he', label: 'Who does “he” mean?', year: 2, practice: 'RS.Y2.CMP.SEN.P2', types: 8, ladder: 'sentences' },
  { id: 'punctuation-y3', label: 'Brackets and other punctuation', year: 3, practice: 'RS.Y3.WRD.PRT.P1', types: 8, ladder: 'sentences' },
  { id: 'across-sentences', label: 'Meaning across sentences', year: 3, practice: 'RS.Y3.CMP.SEN.P1', types: 8, ladder: 'sentences' },
  { id: 'figurative-y4', label: 'Literal or figurative?', year: 4, practice: 'RS.Y4.CMP.TXT.P2', types: 8, ladder: 'texts' },
  { id: 'persuasion-y6', label: 'Persuasive techniques', year: 6, practice: 'RS.Y6.CMP.TXT.P5', types: 8, ladder: 'texts' },
  { id: 'language-y7', label: 'Language features', year: 7, practice: 'RS.Y7.CMP.TXT.P4', types: 8, ladder: 'texts' },
];
