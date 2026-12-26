/** Every literacy question (server only, see bank.ts). One file per skill. */
import type { BankSkill } from './bank';
import { CONTRACTIONS_Y4 } from './contractions-y4';
import { HOMOPHONES_Y4 } from './homophones-y4';
import { LINKING_Y4 } from './linking-y4';
import { LONG_I } from './long-i';
import { PREFIX_UN_DIS_RE } from './prefix-un-dis-re';
import { SENTENCE_FRAGMENT } from './sentence-fragment';

const ALL: readonly BankSkill[] = [LONG_I, PREFIX_UN_DIS_RE, CONTRACTIONS_Y4, HOMOPHONES_Y4, SENTENCE_FRAGMENT, LINKING_Y4];

export const BANK: ReadonlyMap<string, BankSkill> = new Map(ALL.map((s) => [s.id, s]));
