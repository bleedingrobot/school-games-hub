/** Every literacy question (server only, see bank.ts). One file per skill. */
import type { BankSkill } from './bank';
import { READING_BANK } from './reading';
import { AIR_ARE_EAR } from './air-are-ear';
import { APOSTROPHES_ALL } from './apostrophes-all';
import { AUGH_AIGH } from './augh-aigh';
import { BEST_PLANNER } from './best-planner';
import { CLAUSE_PHRASE } from './clause-phrase';
import { COMMAS_Y4 } from './commas-y4';
import { COMMAS_Y5 } from './commas-y5';
import { COMMAS_Y6 } from './commas-y6';
import { CONTRACTIONS_Y4 } from './contractions-y4';
import { CONTRACTIONS_Y5 } from './contractions-y5';
import { DESCRIBING_PHRASES } from './describing-phrases';
import { DOUBLING } from './doubling';
import { EIGH_IE } from './eigh-ie';
import { ENDS_LE } from './ends-le';
import { EXTRA_DETAIL } from './extra-detail';
import { F_TO_VES } from './f-to-ves';
import { FORMAL_CASUAL } from './formal-casual';
import { HOMOPHONES_Y4 } from './homophones-y4';
import { HOMOPHONES_Y5 } from './homophones-y5';
import { IDIOMS } from './idioms';
import { LINKING_Y4 } from './linking-y4';
import { LINKING_Y6 } from './linking-y6';
import { LONG_A } from './long-a';
import { LONG_E } from './long-e';
import { LONG_I } from './long-i';
import { LONG_O_OO } from './long-o-oo';
import { MISTAKE_Y4 } from './mistake-y4';
import { MISTAKE_Y5 } from './mistake-y5';
import { MISTAKE_Y6 } from './mistake-y6';
import { NOUN_SUFFIXES } from './noun-suffixes';
import { NUMBER_PREFIXES } from './number-prefixes';
import { OUGH_UE_AW_AU } from './ough-ue-aw-au';
import { OWNER_MANY } from './owner-many';
import { OWNER_ONE } from './owner-one';
import { PARAGRAPH_PARTS } from './paragraph-parts';
import { PERSONIFICATION } from './personification';
import { PREFIX_UN_DIS_RE } from './prefix-un-dis-re';
import { PREFIX_Y5 } from './prefix-y5';
import { PURPOSE_Y4 } from './purpose-y4';
import { SENTENCE_ENDS_Y5 } from './sentence-ends-y5';
import { SENTENCE_ENDS_Y6 } from './sentence-ends-y6';
import { SENTENCE_FRAGMENT } from './sentence-fragment';
import { SHOW_FEELINGS } from './show-feelings';
import { SILENT_LETTERS } from './silent-letters';
import { SIMILE_METAPHOR } from './simile-metaphor';
import { SOFT_C_G } from './soft-c-g';
import { SORT_NOTES } from './sort-notes';
import { SPEECH_MARKS } from './speech-marks';
import { SPEECH_Y5 } from './speech-y5';
import { SPEECH_Y6 } from './speech-y6';
import { STAND_ALONE } from './stand-alone';
import { START_END } from './start-end';
import { STRONG_WORDS } from './strong-words';
import { SUFFIX_EST_FUL_LESS } from './suffix-est-ful-less';
import { TEXT_TYPE } from './text-type';
import { TION_SION_CIAN } from './tion-sion-cian';
import { WHEN_WHERE_HOW } from './when-where-how';
import { Y_TO_I } from './y-to-i';

const ALL: readonly BankSkill[] = [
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
  DOUBLING,
  ENDS_LE,
  SENTENCE_FRAGMENT,
  WHEN_WHERE_HOW,
  START_END,
  COMMAS_Y4,
  SPEECH_MARKS,
  PURPOSE_Y4,
  STRONG_WORDS,
  SIMILE_METAPHOR,
  LINKING_Y4,
  PARAGRAPH_PARTS,
  MISTAKE_Y4,
  EIGH_IE,
  OUGH_UE_AW_AU,
  PREFIX_Y5,
  TION_SION_CIAN,
  CONTRACTIONS_Y5,
  OWNER_MANY,
  HOMOPHONES_Y5,
  Y_TO_I,
  STAND_ALONE,
  EXTRA_DETAIL,
  SENTENCE_ENDS_Y5,
  COMMAS_Y5,
  SPEECH_Y5,
  SHOW_FEELINGS,
  PERSONIFICATION,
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
  CLAUSE_PHRASE,
  DESCRIBING_PHRASES,
  SENTENCE_ENDS_Y6,
  COMMAS_Y6,
  SPEECH_Y6,
  LINKING_Y6,
  IDIOMS,
  FORMAL_CASUAL,
  BEST_PLANNER,
  MISTAKE_Y6,
];

export const BANK: ReadonlyMap<string, BankSkill> = new Map([...ALL, ...READING_BANK].map((s) => [s.id, s]));
