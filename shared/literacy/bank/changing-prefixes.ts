import type { BankSkill } from './bank';

/** NZC English 2026 p. 80: Prefixes that change */
export const CHANGING_PREFIXES: BankSkill = {
  id: 'changing-prefixes',
  help: { title: 'Some prefixes change to suit the next letter', steps: ['“in” can turn into “il”, “im” or “ir”, as in immortal.', '“con” and “ad” change too, often to double the next letter.', 'Say the word aloud and check the join.'] },
  types: [
    { id: 'not', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Look after the gap. Before “l” or “r”, the beginning copies it. Before “m” or “p”, it ends in “m”.', lines: [
      'Not legal is __legal.|il|ir|im',
      'Not possible is __possible.|im|ir|in',
      'Not regular is __regular.|ir|il|in',
      'Not logical is __logical.|il|im|ir',
      'Not patient is __patient.|im|il|ir',
    ], whys: [
      'Before “l”, “in” turns into “il”, giving a double “l”.',
      'Before “p”, “in” turns into “im”.',
      'Before “r”, “in” turns into “ir”, giving a double “r”.',
      'Before “l”, “in” turns into “il”, giving a double “l”.',
      'Before “p”, “in” turns into “im”.',
    ], also: { title: 'Or try this', steps: ['Immature, irrational and illiterate change in the same way.'] } },
    { id: 'together', ask: 'Which letters are missing?', sound: true, door: true, tip: 'Look after the gap. The beginning copies “l” or “r”, and ends in “m” before “b” or “p”.', lines: [
      'We will __bine the two teams.|com|col|cor',
      'Can you help me __lect the shells?|col|com|cor',
      'Ben and I often __respond by letter.|cor|col|com',
      'The class will __laborate on a mural.|col|cor|com',
      'Please __pare these two maps.|com|col|cor',
    ], whys: [
      'Before “b”, “con” turns into “com”.',
      'Before “l”, “con” turns into “col”, giving a double “l”.',
      'Before “r”, “con” turns into “cor”, giving a double “r”.',
      'Before “l”, “con” turns into “col”, giving a double “l”.',
      'Before “p”, “con” turns into “com”.',
    ], also: { title: 'Or try this', steps: ['Collide, commit and correlate all carry the idea of together.'] } },
    { id: 'towards', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These began as “ad”, meaning to or towards. It changes to match the next letter.', lines: [
      'The bus will __rive at noon.|ar|ap|as',
      'Please __tend the meeting.|at|al|ac',
      'We __plauded the dancers.|ap|at|af',
      'Can you __sist me with this box?|as|ac|al',
      'The club will __cept new members.|ac|af|al',
    ], why: '“ad” changes to match the next letter, which makes a double.', also: { title: 'Or try this', steps: ['Arrange, attach and appoint are built the same way.'] } },
    { id: 'under', ask: 'Which letters are missing?', sound: true, door: true, tip: 'These began as “sub” or “syn”. The end often changes to suit the next letter.', lines: [
      'I hope your plan will __ceed.|suc|sup|sub',
      'Hay will __ply the horses with food.|sup|suf|suc',
      'The two sides of the leaf show __metry.|sym|syn|syl',
      'Clap once for each __lable.|syl|sym|syn',
      'A blanket should __fice on a warm night.|suf|sup|suc',
    ], whys: [
      '“sub” turns into “suc” before “c”, giving a double “c”.',
      '“sub” turns into “sup” before “p”, giving a double “p”.',
      '“syn” turns into “sym” before “m”, giving a double “m”.',
      '“syn” turns into “syl” before “l”, giving a double “l”.',
      '“sub” turns into “suf” before “f”, giving a double “f”.',
    ], also: { title: 'Or try this', steps: ['Suggest, suffer and sympathy change in the same way.'] } },
    { id: 'which-form', ask: 'Which prefix joins this root?', quiet: true, tip: 'Say each one with the root and listen for a real word.', lines: [
      '__ + mobile, meaning not able to move|im|in|il',
      '__ + responsible, meaning not responsible|ir|in|il',
      '__ + literate, meaning not able to read|il|in|ir',
      '__ + mature, meaning not yet grown up|im|il|ir',
      '__ + relevant, meaning not to the point|ir|im|il',
    ], whys: [
      '“in” turns into “im” before “m”, giving immobile.',
      '“in” turns into “ir” before “r”, giving irresponsible.',
      '“in” turns into “il” before “l”, giving illiterate.',
      '“in” turns into “im” before “m”, giving immature.',
      '“in” turns into “ir” before “r”, giving irrelevant.',
    ] },
    { id: 'came-from', ask: 'Which prefix did this word’s first part come from?', tip: 'Think about what the first part means in the word.', lines: [
      'illegible, hard to read|in (not)|ad (to)|sub (under)',
      'collect, to bring together|con (together)|in (not)|ad (to)',
      'arrive, to come to a place|ad (to)|con (together)|sub (under)',
      'support, to hold up from below|sub (under)|in (not)|con (together)',
      'irregular, not regular|in (not)|con (together)|ad (to)',
    ], whys: [
      'Illegible means not able to be read, so it came from “in”.',
      'To collect is to bring things together, so it came from “con”.',
      'To arrive is to come to a place, so it came from “ad”.',
      'To support is to hold from under, so it came from “sub”.',
      'Irregular means not regular, so it came from “in”.',
    ] },
    { id: 'why-change', ask: 'What does the prefix turn into?', quiet: true, tip: 'Say the join out loud. The prefix changes to suit the next letter.', lines: [
      'in + legible|il|im|ir',
      'in + rational|ir|il|im',
      'con + mit|com|col|cor',
      'ad + prove|ap|al|as',
      'sub + fix|suf|sup|suc',
    ], whys: [
      'Before “l”, “in” copies that letter and becomes “il”.',
      'Before “r”, “in” copies that letter and becomes “ir”.',
      'Before “m”, “con” becomes “com”.',
      'Before “p”, “ad” copies that letter and becomes “ap”.',
      'Before “f”, “sub” copies that letter and becomes “suf”.',
    ] },
    { id: 'right-word', ask: 'Which word fits?', tip: 'Cover the beginning of each word and read the rest. Which meaning fits the clue?', lines: [
      'It is __ to park across a driveway.|illegal|illogical|illegible',
      'His messy writing was almost __.|illegible|illegal|immobile',
      'The clock ticks at __ times, so fix it.|irregular|irrelevant|irresponsible',
      'Leaving the tap running is __.|irresponsible|irregular|illegible',
      'With a sore leg, the pony was __.|immobile|immature|impolite',
    ], whys: [
      'Parking there is against the law, so it is illegal.',
      'Messy writing is hard to read, which is illegible.',
      'A clock that ticks at uneven times is irregular.',
      'Wasting water shows no care, which is irresponsible.',
      'A sore leg can stop a pony moving, so it is immobile.',
    ] },
  ],
};
