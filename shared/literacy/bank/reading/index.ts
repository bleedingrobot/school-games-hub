/** The reading ladders' questions (server only, see ../bank.ts). One file per skill. */
import type { BankSkill } from '../bank';
import { ACADEMIC_Y7 } from './academic-y7';
import { ACADEMIC_Y8 } from './academic-y8';
import { ACROSS_SENTENCES } from './across-sentences';
import { ACROSS_TEXTS_Y8 } from './across-texts-y8';
import { AFFIX_Y4 } from './affix-y4';
import { AFFIX_Y5 } from './affix-y5';
import { AFFIX_Y6 } from './affix-y6';
import { BEATS } from './beats';
import { BECAUSE_WHEN_IF } from './because-when-if';
import { BIAS_Y6 } from './bias-y6';
import { BLENDED_Y8 } from './blended-y8';
import { BOLD_ITALICS } from './bold-italics';
import { CLICHE_PUN } from './cliche-pun';
import { CLOSED_SYLLABLES } from './closed-syllables';
import { CLUES_Y3 } from './clues-y3';
import { COMMON_6M } from './common-6m';
import { COMMON_Y1 } from './common-y1';
import { COMMON_Y2 } from './common-y2';
import { COMPARE_TWO_Y5 } from './compare-two-y5';
import { CONCLUSION_Y4 } from './conclusion-y4';
import { CONCLUSION_Y5 } from './conclusion-y5';
import { CONCLUSION_Y6 } from './conclusion-y6';
import { CONCLUSION_Y8 } from './conclusion-y8';
import { CONTEXT_Y3 } from './context-y3';
import { CVC } from './cvc';
import { CVC_S } from './cvc-s';
import { DICTIONARY_Y7 } from './dictionary-y7';
import { DICTIONARY_Y8 } from './dictionary-y8';
import { ED_ING } from './ed-ing';
import { END_MARKS } from './end-marks';
import { EVIDENCE_Y5 } from './evidence-y5';
import { EVIDENCE_Y6 } from './evidence-y6';
import { FACT_OPINION } from './fact-opinion';
import { FEATURES_Y4 } from './features-y4';
import { FEELING_WORDS_6M } from './feeling-words-6m';
import { FEELING_WORDS_Y1 } from './feeling-words-y1';
import { FIGURATIVE_Y4 } from './figurative-y4';
import { FIND_IN_BOOK } from './find-in-book';
import { FIRST_LAST_MIDDLE } from './first-last-middle';
import { FIX_MEANING } from './fix-meaning';
import { HELPS_US_KNOW_Y2 } from './helps-us-know-y2';
import { IDIOMS_Y6 } from './idioms-y6';
import { INFERENCE_Y4 } from './inference-y4';
import { INFERENCE_Y7 } from './inference-y7';
import { JOINED_CONSONANTS } from './joined-consonants';
import { JOINED_SENTENCES } from './joined-sentences';
import { LANGUAGE_Y7 } from './language-y7';
import { LETTER_NAMES } from './letter-names';
import { LONGER_WORDS_Y2 } from './longer-words-y2';
import { MAKES_SENSE } from './makes-sense';
import { MANY_BEATS } from './many-beats';
import { MESSAGE_Y3 } from './message-y3';
import { MISSING_VOICE_Y8 } from './missing-voice-y8';
import { ODD_WORDS } from './odd-words';
import { PARAGRAPH_IDEA_Y3 } from './paragraph-idea-y3';
import { PARAPHRASE_Y2 } from './paraphrase-y2';
import { PARTS_Y2 } from './parts-y2';
import { PARTS_Y3 } from './parts-y3';
import { PARTS_Y7 } from './parts-y7';
import { PERSPECTIVE_Y7 } from './perspective-y7';
import { PERSUASION_Y6 } from './persuasion-y6';
import { PICTURES_HELP_Y2 } from './pictures-help-y2';
import { POEM_STORY_6M } from './poem-story-6m';
import { POEM_STORY_Y1 } from './poem-story-y1';
import { POSITIONS_Y8 } from './positions-y8';
import { PUNCTUATION_Y2 } from './punctuation-y2';
import { PUNCTUATION_Y3 } from './punctuation-y3';
import { PURPOSE_EVIDENCE_Y7 } from './purpose-evidence-y7';
import { PURPOSE_Y5 } from './purpose-y5';
import { RARE_SPELLING_WORDS } from './rare-spelling-words';
import { RARE_SPELLINGS } from './rare-spellings';
import { ROOTS_Y7 } from './roots-y7';
import { ROOTS_Y8 } from './roots-y8';
import { SENTENCE_START_END } from './sentence-start-end';
import { SEQUENCE_Y2 } from './sequence-y2';
import { SHORT_LONG } from './short-long';
import { SHOWN_AS_Y4 } from './shown-as-y4';
import { SIMPLE_SENTENCES } from './simple-sentences';
import { STORY_DETAILS_Y1 } from './story-details-y1';
import { STORY_ORDER_6M } from './story-order-6m';
import { STORY_QUESTIONS_6M } from './story-questions-6m';
import { STORY_TOOLS } from './story-tools';
import { STORY_WORDS_Y1 } from './story-words-y1';
import { STORY_WORDS_Y2 } from './story-words-y2';
import { STRUCTURE_Y4 } from './structure-y4';
import { SUMMARY_Y4 } from './summary-y4';
import { SUMMARY_Y5 } from './summary-y5';
import { SUMMARY_Y6 } from './summary-y6';
import { TEXT_FEATURES_Y3 } from './text-features-y3';
import { TEXT_FORMS_Y7 } from './text-forms-y7';
import { TEXT_KINDS_Y2 } from './text-kinds-y2';
import { THEMES_Y7 } from './themes-y7';
import { TOPIC_Y4 } from './topic-y4';
import { TOPIC_Y5 } from './topic-y5';
import { TOPIC_Y6 } from './topic-y6';
import { TRUST_Y6 } from './trust-y6';
import { TWO_POSTS } from './two-posts';
import { TWO_TEXTS_JOBS } from './two-texts-jobs';
import { TWO_TEXTS_SUMMARY_Y8 } from './two-texts-summary-y8';
import { VISUAL_Y7 } from './visual-y7';
import { VOWEL_LETTERS } from './vowel-letters';
import { VOWEL_TEAMS } from './vowel-teams';
import { VOWEL_WORDS } from './vowel-words';
import { WEB_FEATURES } from './web-features';
import { WHAT_NEXT_6M } from './what-next-6m';
import { WHAT_NEXT_Y1 } from './what-next-y1';
import { WHAT_NEXT_Y2 } from './what-next-y2';
import { WHO_IS_HE } from './who-is-he';
import { WHO_SAID_IT } from './who-said-it';
import { WORD_CHOICE_EFFECT } from './word-choice-effect';
import { WORD_PARTS_Y4 } from './word-parts-y4';
import { WORD_PARTS_Y5 } from './word-parts-y5';
import { WORD_PARTS_Y6 } from './word-parts-y6';

export const READING_BANK: readonly BankSkill[] = [
  ACADEMIC_Y7,
  ACADEMIC_Y8,
  ACROSS_SENTENCES,
  ACROSS_TEXTS_Y8,
  AFFIX_Y4,
  AFFIX_Y5,
  AFFIX_Y6,
  BEATS,
  BECAUSE_WHEN_IF,
  BIAS_Y6,
  BLENDED_Y8,
  BOLD_ITALICS,
  CLICHE_PUN,
  CLOSED_SYLLABLES,
  CLUES_Y3,
  COMMON_6M,
  COMMON_Y1,
  COMMON_Y2,
  COMPARE_TWO_Y5,
  CONCLUSION_Y4,
  CONCLUSION_Y5,
  CONCLUSION_Y6,
  CONCLUSION_Y8,
  CONTEXT_Y3,
  CVC,
  CVC_S,
  DICTIONARY_Y7,
  DICTIONARY_Y8,
  ED_ING,
  END_MARKS,
  EVIDENCE_Y5,
  EVIDENCE_Y6,
  FACT_OPINION,
  FEATURES_Y4,
  FEELING_WORDS_6M,
  FEELING_WORDS_Y1,
  FIGURATIVE_Y4,
  FIND_IN_BOOK,
  FIRST_LAST_MIDDLE,
  FIX_MEANING,
  HELPS_US_KNOW_Y2,
  IDIOMS_Y6,
  INFERENCE_Y4,
  INFERENCE_Y7,
  JOINED_CONSONANTS,
  JOINED_SENTENCES,
  LANGUAGE_Y7,
  LETTER_NAMES,
  LONGER_WORDS_Y2,
  MAKES_SENSE,
  MANY_BEATS,
  MESSAGE_Y3,
  MISSING_VOICE_Y8,
  ODD_WORDS,
  PARAGRAPH_IDEA_Y3,
  PARAPHRASE_Y2,
  PARTS_Y2,
  PARTS_Y3,
  PARTS_Y7,
  PERSPECTIVE_Y7,
  PERSUASION_Y6,
  PICTURES_HELP_Y2,
  POEM_STORY_6M,
  POEM_STORY_Y1,
  POSITIONS_Y8,
  PUNCTUATION_Y2,
  PUNCTUATION_Y3,
  PURPOSE_EVIDENCE_Y7,
  PURPOSE_Y5,
  RARE_SPELLINGS,
  RARE_SPELLING_WORDS,
  ROOTS_Y7,
  ROOTS_Y8,
  SENTENCE_START_END,
  SEQUENCE_Y2,
  SHORT_LONG,
  SHOWN_AS_Y4,
  SIMPLE_SENTENCES,
  STORY_DETAILS_Y1,
  STORY_ORDER_6M,
  STORY_QUESTIONS_6M,
  STORY_TOOLS,
  STORY_WORDS_Y1,
  STORY_WORDS_Y2,
  STRUCTURE_Y4,
  SUMMARY_Y4,
  SUMMARY_Y5,
  SUMMARY_Y6,
  TEXT_FEATURES_Y3,
  TEXT_FORMS_Y7,
  TEXT_KINDS_Y2,
  THEMES_Y7,
  TOPIC_Y4,
  TOPIC_Y5,
  TOPIC_Y6,
  TRUST_Y6,
  TWO_POSTS,
  TWO_TEXTS_JOBS,
  TWO_TEXTS_SUMMARY_Y8,
  VISUAL_Y7,
  VOWEL_LETTERS,
  VOWEL_TEAMS,
  VOWEL_WORDS,
  WEB_FEATURES,
  WHAT_NEXT_6M,
  WHAT_NEXT_Y1,
  WHAT_NEXT_Y2,
  WHO_IS_HE,
  WHO_SAID_IT,
  WORD_CHOICE_EFFECT,
  WORD_PARTS_Y4,
  WORD_PARTS_Y5,
  WORD_PARTS_Y6,
];
