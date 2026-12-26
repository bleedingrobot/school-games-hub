/** Every literacy question (server only, see bank.ts). One file per skill. */
import type { BankSkill } from './bank';
import { READING_BANK } from './reading';
import { ABLE_IBLE_URE } from './able-ible-ure';
import { ABSTRACT_NOUNS } from './abstract-nouns';
import { ACTIVE_PASSIVE } from './active-passive';
import { ADD_DETAILS } from './add-details';
import { ADD_ER_LY_ING } from './add-er-ly-ing';
import { ADJECTIVES } from './adjectives';
import { ADVERBS } from './adverbs';
import { ADVERBS_Y6 } from './adverbs-y6';
import { AFTER_IS } from './after-is';
import { AIR_ARE_EAR } from './air-are-ear';
import { APOSTROPHES_ALL } from './apostrophes-all';
import { ASK_WHEN_UNSURE } from './ask-when-unsure';
import { ASSUMPTION } from './assumption';
import { AUGH_AIGH } from './augh-aigh';
import { BEING_VERBS } from './being-verbs';
import { BEST_PLANNER } from './best-planner';
import { CHANGING_PREFIXES } from './changing-prefixes';
import { CLARIFY_WORDS } from './clarify-words';
import { CLAUSE_PHRASE } from './clause-phrase';
import { COLONS_SEMICOLONS } from './colons-semicolons';
import { COMBINE_Y4 } from './combine-y4';
import { COMBINE_Y5 } from './combine-y5';
import { COMBINE_Y6 } from './combine-y6';
import { COMMA_JOINER } from './comma-joiner';
import { COMMAS_Y4 } from './commas-y4';
import { COMMAS_Y5 } from './commas-y5';
import { COMMAS_Y6 } from './commas-y6';
import { COMPLEX_SENTENCES } from './complex-sentences';
import { CONJUNCTIONS } from './conjunctions';
import { CONTRACTIONS_Y4 } from './contractions-y4';
import { CONTRACTIONS_Y5 } from './contractions-y5';
import { DESCRIBING_PHRASES } from './describing-phrases';
import { DESCRIBING_WORDS } from './describing-words';
import { DIALOGUE } from './dialogue';
import { DISAGREE_KINDLY } from './disagree-kindly';
import { DOUBLING } from './doubling';
import { EASY_SHORT_FORMS } from './easy-short-forms';
import { EIGH_IE } from './eigh-ie';
import { ENDS_LE } from './ends-le';
import { EXACT_WORD } from './exact-word';
import { EXTRA_DETAIL } from './extra-detail';
import { F_TO_VES } from './f-to-ves';
import { FIND_IN_DICTIONARY } from './find-in-dictionary';
import { FIX_RUN_ONS } from './fix-run-ons';
import { FORMAL_CASUAL } from './formal-casual';
import { GIVE_A_REASON } from './give-a-reason';
import { HOMOPHONES_Y4 } from './homophones-y4';
import { HOMOPHONES_Y5 } from './homophones-y5';
import { HOMOPHONES_Y8 } from './homophones-y8';
import { HOW_SURE } from './how-sure';
import { IDIOMS } from './idioms';
import { IF_UNLESS } from './if-unless';
import { INSTRUCTION_WORDS } from './instruction-words';
import { JOIN_AND_BUT_SO } from './join-and-but-so';
import { JOIN_BECAUSE_WHEN_IF } from './join-because-when-if';
import { KEEP_THE_TENSE } from './keep-the-tense';
import { KEY_WORDS } from './key-words';
import { LETTERS_THAT_CHANGE } from './letters-that-change';
import { LINKING_Y4 } from './linking-y4';
import { LINKING_Y5 } from './linking-y5';
import { LINKING_Y6 } from './linking-y6';
import { LINKING_Y8 } from './linking-y8';
import { LONG_A } from './long-a';
import { LONG_E } from './long-e';
import { LONG_I } from './long-i';
import { LONG_O_OO } from './long-o-oo';
import { LONGER_SENTENCES } from './longer-sentences';
import { MIGHT_COULD } from './might-could';
import { MISTAKE_Y4 } from './mistake-y4';
import { MISTAKE_Y5 } from './mistake-y5';
import { MISTAKE_Y6 } from './mistake-y6';
import { NAME_THE_SOURCE } from './name-the-source';
import { NAMING_DOING } from './naming-doing';
import { NEW_PARAGRAPH } from './new-paragraph';
import { NOUN_SUFFIXES } from './noun-suffixes';
import { NOUNS_VERBS } from './nouns-verbs';
import { NOW_BEFORE_LATER } from './now-before-later';
import { NUMBER_PREFIXES } from './number-prefixes';
import { ON_TOPIC } from './on-topic';
import { ONE_WORD_TWO_JOBS } from './one-word-two-jobs';
import { OPEN_CLOSED } from './open-closed';
import { ORGANISE_IT } from './organise-it';
import { OTHER_SIDE } from './other-side';
import { OUGH_UE_AW_AU } from './ough-ue-aw-au';
import { OWNER_MANY } from './owner-many';
import { OWNER_ONE } from './owner-one';
import { PARAGRAPH_PARTS } from './paragraph-parts';
import { PARTS_OF_SPEECH } from './parts-of-speech';
import { PERSONIFICATION } from './personification';
import { PICK_SENTENCE_KIND } from './pick-sentence-kind';
import { PREFIX_UN_DIS_RE } from './prefix-un-dis-re';
import { PREFIX_Y5 } from './prefix-y5';
import { PREFIX_Y7 } from './prefix-y7';
import { PREPOSITIONS } from './prepositions';
import { PRONOUNS } from './pronouns';
import { PROPER_NOUNS } from './proper-nouns';
import { PURPOSE_Y4 } from './purpose-y4';
import { QUESTION_WORDS } from './question-words';
import { QUIET_VOWEL } from './quiet-vowel';
import { SENSES } from './senses';
import { SENTENCE_ENDS_Y5 } from './sentence-ends-y5';
import { SENTENCE_ENDS_Y6 } from './sentence-ends-y6';
import { SENTENCE_FRAGMENT } from './sentence-fragment';
import { SENTENCE_KINDS } from './sentence-kinds';
import { SENTENCE_TYPES } from './sentence-types';
import { SHOW_FEELINGS } from './show-feelings';
import { SILENT_E } from './silent-e';
import { SILENT_LETTERS } from './silent-letters';
import { SILENT_LETTERS_Y7 } from './silent-letters-y7';
import { SIMILE_METAPHOR } from './simile-metaphor';
import { SIMPLE_COMPOUND } from './simple-compound';
import { SOFT_C_G } from './soft-c-g';
import { SORT_NOTES } from './sort-notes';
import { SOUND_WORDS } from './sound-words';
import { SPEECH_MARKS } from './speech-marks';
import { SPEECH_Y5 } from './speech-y5';
import { SPEECH_Y6 } from './speech-y6';
import { SPELL_AI_AY } from './spell-ai-ay';
import { SPELL_AR_OR_ER } from './spell-ar-or-er';
import { SPELL_CVC } from './spell-cvc';
import { SPELL_EE_OA } from './spell-ee-oa';
import { SPELL_EI_OU_WA } from './spell-ei-ou-wa';
import { SPELL_GH_CH } from './spell-gh-ch';
import { SPELL_OI_OW_OO } from './spell-oi-ow-oo';
import { SPELL_SH_CH_TH_NG } from './spell-sh-ch-th-ng';
import { SPELL_SS_DGE_TCH } from './spell-ss-dge-tch';
import { SPELL_THREE_TOGETHER } from './spell-three-together';
import { SPELL_TWO_TOGETHER } from './spell-two-together';
import { STAND_ALONE } from './stand-alone';
import { STANZAS } from './stanzas';
import { START_END } from './start-end';
import { STORY_PARTS } from './story-parts';
import { STRONG_WORDS } from './strong-words';
import { STRONGEST_REASON } from './strongest-reason';
import { SUFFIX_EST_FUL_LESS } from './suffix-est-ful-less';
import { TEXT_TYPE } from './text-type';
import { TIME_WORDS } from './time-words';
import { TION_SION_CIAN } from './tion-sion-cian';
import { TRICKY_WORDS } from './tricky-words';
import { WHEN_WHERE_HOW } from './when-where-how';
import { WHO_IS_IT_FOR } from './who-is-it-for';
import { WHO_WHICH_THAT } from './who-which-that';
import { WORD_JOBS } from './word-jobs';
import { WORD_TYPE_ENDINGS } from './word-type-endings';
import { Y_TO_I } from './y-to-i';
import { YOUR_WERE } from './your-were';

const ALL: readonly BankSkill[] = [
  SPELL_CVC,
  SPELL_SH_CH_TH_NG,
  SPELL_TWO_TOGETHER,
  TRICKY_WORDS,
  NAMING_DOING,
  NOW_BEFORE_LATER,
  SPELL_SS_DGE_TCH,
  SPELL_THREE_TOGETHER,
  SPELL_AI_AY,
  SPELL_EE_OA,
  SILENT_E,
  SPELL_OI_OW_OO,
  SPELL_AR_OR_ER,
  NOUNS_VERBS,
  JOIN_AND_BUT_SO,
  DESCRIBING_WORDS,
  ADJECTIVES,
  SOUND_WORDS,
  WHO_IS_IT_FOR,
  GIVE_A_REASON,
  ADD_ER_LY_ING,
  ADVERBS,
  EASY_SHORT_FORMS,
  BEING_VERBS,
  PROPER_NOUNS,
  JOIN_BECAUSE_WHEN_IF,
  CONJUNCTIONS,
  FIX_RUN_ONS,
  INSTRUCTION_WORDS,
  ADD_DETAILS,
  LONG_A,
  LONG_E,
  LONG_I,
  LONG_O_OO,
  SOFT_C_G,
  PREFIX_UN_DIS_RE,
  SUFFIX_EST_FUL_LESS,
  CONTRACTIONS_Y4,
  OWNER_ONE,
  HOMOPHONES_Y4,
  YOUR_WERE,
  DOUBLING,
  ENDS_LE,
  FIND_IN_DICTIONARY,
  PRONOUNS,
  PREPOSITIONS,
  SENTENCE_FRAGMENT,
  SENTENCE_KINDS,
  SIMPLE_COMPOUND,
  WHEN_WHERE_HOW,
  COMBINE_Y4,
  START_END,
  COMMAS_Y4,
  COMMA_JOINER,
  SPEECH_MARKS,
  DIALOGUE,
  PURPOSE_Y4,
  STRONG_WORDS,
  SENSES,
  SIMILE_METAPHOR,
  STANZAS,
  LINKING_Y4,
  TIME_WORDS,
  KEY_WORDS,
  PARAGRAPH_PARTS,
  NEW_PARAGRAPH,
  STORY_PARTS,
  MISTAKE_Y4,
  EIGH_IE,
  OUGH_UE_AW_AU,
  PREFIX_Y5,
  TION_SION_CIAN,
  CONTRACTIONS_Y5,
  OWNER_MANY,
  HOMOPHONES_Y5,
  Y_TO_I,
  WORD_TYPE_ENDINGS,
  ONE_WORD_TWO_JOBS,
  STAND_ALONE,
  COMPLEX_SENTENCES,
  PICK_SENTENCE_KIND,
  EXTRA_DETAIL,
  COMBINE_Y5,
  SENTENCE_ENDS_Y5,
  COMMAS_Y5,
  SPEECH_Y5,
  SHOW_FEELINGS,
  PERSONIFICATION,
  LINKING_Y5,
  TEXT_TYPE,
  SORT_NOTES,
  MISTAKE_Y5,
  AUGH_AIGH,
  SILENT_LETTERS,
  AIR_ARE_EAR,
  NUMBER_PREFIXES,
  NOUN_SUFFIXES,
  APOSTROPHES_ALL,
  F_TO_VES,
  ADVERBS_Y6,
  CLAUSE_PHRASE,
  SENTENCE_TYPES,
  DESCRIBING_PHRASES,
  PARTS_OF_SPEECH,
  COMBINE_Y6,
  SENTENCE_ENDS_Y6,
  COMMAS_Y6,
  SPEECH_Y6,
  LINKING_Y6,
  CLARIFY_WORDS,
  IDIOMS,
  FORMAL_CASUAL,
  STRONGEST_REASON,
  BEST_PLANNER,
  MISTAKE_Y6,
  SPELL_EI_OU_WA,
  SPELL_GH_CH,
  SILENT_LETTERS_Y7,
  PREFIX_Y7,
  ABLE_IBLE_URE,
  WHO_WHICH_THAT,
  ABSTRACT_NOUNS,
  KEEP_THE_TENSE,
  ACTIVE_PASSIVE,
  COLONS_SEMICOLONS,
  EXACT_WORD,
  ORGANISE_IT,
  NAME_THE_SOURCE,
  QUIET_VOWEL,
  HOMOPHONES_Y8,
  CHANGING_PREFIXES,
  LETTERS_THAT_CHANGE,
  LONGER_SENTENCES,
  WORD_JOBS,
  AFTER_IS,
  LINKING_Y8,
  OTHER_SIDE,
  QUESTION_WORDS,
  ASK_WHEN_UNSURE,
  IF_UNLESS,
  OPEN_CLOSED,
  MIGHT_COULD,
  ON_TOPIC,
  DISAGREE_KINDLY,
  ASSUMPTION,
  HOW_SURE,
];

export const BANK: ReadonlyMap<string, BankSkill> = new Map([...ALL, ...READING_BANK].map((s) => [s.id, s]));
