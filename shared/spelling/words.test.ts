/** The spelling words: every word can be read out, built and typed, and every word on the school's lists is here. */
import { expect, it } from 'vitest';
import { tileDecoys } from './decoys';
import { CAN_BE_TYPED, nzSpelling, slipOf, wordsIn } from './marks';
import { COLOURS, SCHOOL_WEEKS, SPELLING_YEARS } from './weeks';
import { WORDS, bankWord } from './words';

it('has parts that make the word, and a sentence with the word in it once', () => {
  const bad = WORDS.filter((w) => {
    const inSentence = w.sentence.split(new RegExp(`(?<![\\p{L}'-])${w.word}(?![\\p{L}'-])`, 'u')).length - 1;
    return w.parts.join('') !== w.word || inSentence !== 1 || !CAN_BE_TYPED.test(w.word) || nzSpelling(w.word) !== null;
  });
  expect(bad.map((w) => w.word)).toEqual([]);
  expect(new Set(WORDS.map((w) => w.word)).size).toBe(WORDS.length);
});

it('has every word on the school’s lists, 30 weeks a year, and says nothing false with a wrong tile', () => {
  for (const year of SPELLING_YEARS) {
    expect(SCHOOL_WEEKS[year]).toHaveLength(30);
    expect(SCHOOL_WEEKS[year].flatMap((w) => [...COLOURS.flatMap((c) => w[c]), ...w.tricky]).filter((w) => !bankWord(w))).toEqual([]);
  }
  for (const w of WORDS) for (const d of tileDecoys(w.parts)) expect(w.parts).not.toContain(d);
});

it('explains a slip, reads a pasted list and spots American spellings', () => {
  expect([slipOf('whānau', 'whanau'), slipOf("can't", 'cant'), slipOf('knight', 'night'), slipOf('August', 'august'), slipOf('knight', 'nite')])
    .toEqual(['macron', 'apostrophe', 'same-sound', 'capital', 'spelling']);
  expect(wordsIn('1. knee\n2) Knight, gnome;  knee.\n• August')).toEqual(['knee', 'Knight', 'gnome', 'August']);
  expect(['color', 'neighborhood', 'organized', 'center', 'traveled', 'pediatrician', 'counselor', 'analyze', 'gray'].map(nzSpelling))
    .toEqual(['colour', 'neighbourhood', 'organised', 'centre', 'travelled', 'paediatrician', 'counsellor', 'analyse', 'grey']);
  expect(['size', 'prize', 'doctor', 'laboratory', 'hero', 'horizon', 'meter', 'councillor'].map(nzSpelling)).toEqual([null, null, null, null, null, null, 'metre', null]);
});
