import type { BankSkill } from '../bank';

/** RS.Y5.WRE.DEC.P1: Beats in English words and kupu Māori */
export const WORD_PARTS_Y5: BankSkill = {
  id: 'word-parts-y5',
  help: { title: 'Use the right rules for each language', steps: ['In te reo Māori, a beat ends with a vowel. “ng” and “wh” are one sound each.', 'In English, look for the base word, the beginning and the ending.', 'Say each part, then join them.'] },
  types: [
    { id: 'maori-long', ask: '', quiet: true, tip: 'Every beat ends with a vowel. Keep “ng” and “wh” together.', lines: [
      'Which one shows the beats in “whakarongo”?|wha-ka-ro-ngo|whak-a-ron-go|wh-aka-rong-o',
      'Which one shows the beats in “manuhiri”?|ma-nu-hi-ri|man-uh-ir-i|ma-nuh-iri',
      'Which one shows the beats in “kaitiaki”?|kai-ti-a-ki|ka-it-iak-i|kait-i-aki',
      'Which one shows the beats in “whakapapa”?|wha-ka-pa-pa|whak-ap-ap-a|w-haka-pa-pa',
      'Which one shows the beats in “rangatira”?|ra-nga-ti-ra|ran-ga-ti-ra|rang-at-ir-a',
    ], whys: [
      'Each beat ends with a vowel. “wh” and “ng” each stay together: wha, ka, ro, ngo.',
      'Each beat ends with a vowel: ma, nu, hi, ri.',
      'Each beat ends with a vowel. The vowels in kai are said as one beat.',
      'Each beat ends with a vowel, and “wh” stays together: wha, ka, pa, pa.',
      'Each beat ends with a vowel, and “ng” stays together: ra, nga, ti, ra.',
    ] },
    { id: 'maori-digraph', ask: '', quiet: true, tip: '“ng” and “wh” each make one sound, so they stay together.', lines: [
      'Which two letters make one sound in “whenua”?|wh|he|nu',
      'Which two letters make one sound in “ngeru”?|ng|ge|ru',
      'Which two letters make one sound in “tangi”?|ng|ta|an',
      'Which two letters make one sound in “whero”?|wh|er|ro',
      'How many beats are in “ngahere”?|3|2|4',
    ], whys: [
      'In te reo Māori, “wh” is one sound, often said like “f”.',
      'In te reo Māori, “ng” is one sound, like the end of sing.',
      'The “ng” in the middle is one sound, like the one in singer.',
      'In te reo Māori, “wh” is one sound, so those two letters stay together.',
      'The beats are nga, he and re. Each one ends with a vowel.',
    ] },
    { id: 'macron', ask: '', quiet: true, tip: 'Look for a little line over a vowel, called a macron. Check each vowel, one at a time.', lines: [
      'Which vowel is long in “kākā”?|both of them|only the first|neither one',
      'Which vowel is long in “wētā”?|both of them|only the e|neither one',
      'Which vowel is long in “pāua”?|the first a|the u|the last a',
      'Which vowel is long in “tūī”?|both of them|only the u|neither one',
      'What does the line in “mātua” tell you?|Hold the vowel for longer.|Say it louder.|Skip the vowel.',
    ], whys: [
      'Both letters “a” have a line on top, so both are held longer.',
      'The “e” and the “a” both have a line on top.',
      'Only the first “a” has a line on top. The other vowels are short.',
      'The “u” and the “i” both have a line on top.',
      'The line is a macron. It shows a long vowel sound.',
    ] },
    { id: 'english-parts', ask: '', quiet: true, tip: 'Find the base word. Then find what was added.', lines: [
      'Which one shows the parts of “irregularly”?|ir + regular + ly|irre + gular + ly|i + rregu + larly',
      'Which one shows the parts of “uncomfortable”?|un + comfort + able|unc + omfor + table|un + com + fortable',
      'Which one shows the parts of “misunderstanding”?|mis + understand + ing|miss + under + standing|misun + der + standing',
      'Which one shows the parts of “reappearance”?|re + appear + ance|reap + pear + ance|re + app + earance',
      'Which one shows the parts of “submarines”?|sub + marine + s|subm + arin + es|su + bmarine + s',
    ], whys: [
      'The base word is regular. “ir” means not, and “ly” tells how.',
      'The base word is comfort. “un” means not, and “able” is the ending.',
      'The base word is understand. “mis” means wrongly, and “ing” is the ending.',
      'The base word is appear. “re” means again, and “ance” makes it a naming word.',
      '“sub” means under, marine is about the sea, and “s” means more than one.',
    ] },
    { id: 'english-beats', ask: '', tip: 'Clap each beat, including the quiet ones.', lines: [
      'How many beats are in “information”?|4|3|5',
      'How many beats are in “responsibility”?|6|5|4',
      'How many beats are in “encyclopedia”?|6|4|3',
      'How many beats are in “photograph”?|3|2|4',
      'How many beats are in “photography”?|4|3|5',
    ], whys: [
      'The beats are in, for, ma and tion.',
      'The beats are re, spon, si, bil, i and ty.',
      'The beats are en, cy, clo, pe, di and a.',
      'The beats are pho, to and graph.',
      'The beats are pho, tog, ra and phy. Adding “y” makes one more beat.',
    ] },
    { id: 'schwa', ask: 'Which vowel is weak and quiet?', quiet: true, tip: 'Say it as you would in a sentence. Which vowel nearly vanishes?', lines: [
      'about|a|ou',
      'pencil|i|e',
      'problem|e|o',
      'doctor|the second o|the first o',
      'animal|the last a|the first a',
    ], whys: [
      'The push is on the second beat, so the first vowel goes soft.',
      'The push is on pen, so the vowel in the last beat is barely heard.',
      'The push is on prob, so the vowel in the last beat goes weak.',
      'The push is on doc, so the vowel after the “t” goes soft.',
      'The push is on an, and the vowel before the last “l” nearly disappears.',
    ] },
    { id: 'origin', ask: '', quiet: true, tip: 'Say the word slowly, the way you usually hear it. Listen to the part you are asked about.', lines: [
      '“Ballet” is from French. How does it end when you say it?|with an ay sound|with a t sound|with an et sound',
      '“Pizza” is from Italian. How do you say the zz?|like ts|like z in zoo|like sh',
      '“Whānau” is from te reo Māori. How do most people say the wh?|like f|like h|like v',
      '“Chef” is from French. How do you say the ch?|like sh|like ch in chip|like k',
      '“Chorus” is from Greek. How do you say the ch?|like k|like sh|like ch in chip',
    ], whys: [
      'French often leaves the last “t” silent, so ballet ends like the word day.',
      'Italian says “zz” like a quick “t” and “s” together.',
      'The “wh” in te reo Māori is mostly said like the start of fish.',
      'In words from French, “ch” often sounds like the start of ship.',
      'In words from Greek, “ch” often makes the sound at the start of kite.',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The storm caused a lot of __.|destruction|instruction|construction',
      'We thanked the hosts for their __.|hospitality|hospital|hostility',
      'He spoke with great __ about whales.|enthusiasm|entrance|environment',
      'The two teams were in fierce __.|competition|composition|completion',
      'The judge made a fair __.|decision|direction|description',
    ], whys: [
      'A storm breaks and wrecks things, and this word means wrecking.',
      'Hosts welcome and look after guests, so guests thank them for that.',
      'Great excitement about a thing you love is what this word names.',
      'Two teams trying to beat each other are having a contest.',
      'A judge makes up their mind, and this word names that choice.',
    ] },
  ],
};
