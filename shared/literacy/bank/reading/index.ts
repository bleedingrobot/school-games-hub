/** The reading ladders' questions (server only, see ../bank.ts). One file per skill. */
import type { BankSkill } from '../bank';
import { ACADEMIC_Y7 } from './academic-y7';
import { ACADEMIC_Y8 } from './academic-y8';
import { ACROSS_SENTENCES } from './across-sentences';
import { AFFIX_Y4 } from './affix-y4';
import { AFFIX_Y5 } from './affix-y5';
import { AFFIX_Y6 } from './affix-y6';
import { BEATS } from './beats';
import { BECAUSE_WHEN_IF } from './because-when-if';
import { CONTEXT_Y3 } from './context-y3';
import { ED_ING } from './ed-ing';
import { END_MARKS } from './end-marks';
import { FIGURATIVE_Y4 } from './figurative-y4';
import { IDIOMS_Y6 } from './idioms-y6';
import { JOINED_SENTENCES } from './joined-sentences';
import { LANGUAGE_Y7 } from './language-y7';
import { LONGER_WORDS_Y2 } from './longer-words-y2';
import { MAKES_SENSE } from './makes-sense';
import { MANY_BEATS } from './many-beats';
import { ODD_WORDS } from './odd-words';
import { PARTS_Y2 } from './parts-y2';
import { PARTS_Y3 } from './parts-y3';
import { PERSUASION_Y6 } from './persuasion-y6';
import { PUNCTUATION_Y2 } from './punctuation-y2';
import { PUNCTUATION_Y3 } from './punctuation-y3';
import { RARE_SPELLING_WORDS } from './rare-spelling-words';
import { RARE_SPELLINGS } from './rare-spellings';
import { ROOTS_Y7 } from './roots-y7';
import { ROOTS_Y8 } from './roots-y8';
import { SENTENCE_START_END } from './sentence-start-end';
import { TOPIC_Y4 } from './topic-y4';
import { TOPIC_Y5 } from './topic-y5';
import { TOPIC_Y6 } from './topic-y6';
import { VOWEL_WORDS } from './vowel-words';
import { WHO_IS_HE } from './who-is-he';
import { WHO_SAID_IT } from './who-said-it';
import { WORD_PARTS_Y4 } from './word-parts-y4';
import { WORD_PARTS_Y5 } from './word-parts-y5';
import { WORD_PARTS_Y6 } from './word-parts-y6';

export const READING_BANK: readonly BankSkill[] = [
  ACADEMIC_Y7,
  ACADEMIC_Y8,
  ACROSS_SENTENCES,
  AFFIX_Y4,
  AFFIX_Y5,
  AFFIX_Y6,
  BEATS,
  BECAUSE_WHEN_IF,
  CONTEXT_Y3,
  ED_ING,
  END_MARKS,
  FIGURATIVE_Y4,
  IDIOMS_Y6,
  JOINED_SENTENCES,
  LANGUAGE_Y7,
  LONGER_WORDS_Y2,
  MAKES_SENSE,
  MANY_BEATS,
  ODD_WORDS,
  PARTS_Y2,
  PARTS_Y3,
  PERSUASION_Y6,
  PUNCTUATION_Y2,
  PUNCTUATION_Y3,
  RARE_SPELLING_WORDS,
  RARE_SPELLINGS,
  ROOTS_Y7,
  ROOTS_Y8,
  SENTENCE_START_END,
  TOPIC_Y4,
  TOPIC_Y5,
  TOPIC_Y6,
  VOWEL_WORDS,
  WHO_IS_HE,
  WHO_SAID_IT,
  WORD_PARTS_Y4,
  WORD_PARTS_Y5,
  WORD_PARTS_Y6,
];
