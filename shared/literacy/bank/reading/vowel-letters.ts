import type { BankSkill } from '../bank';

/** RS.Y1.WRD.PHO.K2: Vowels and consonants */
export const VOWEL_LETTERS: BankSkill = {
  id: 'vowel-letters',
  help: { title: 'Vowels and consonants', steps: ['The vowel letters are a, e, i, o and u.', 'All the other letters here are consonants.'] },
  types: [
    { id: 'middle-vowel', ask: '', tip: 'Say the word slowly. Listen for the open sound.', lines: [
      'Which letter in “dog” makes the vowel sound?|o|d|g',
      'Which letter in “cat” makes the vowel sound?|a|c|t',
      'Which letter in “pen” makes the vowel sound?|e|p|n',
      'Which letter in “sit” makes the vowel sound?|i|s|t',
      'Which letter in “cup” makes the vowel sound?|u|c|p',
    ] },
    { id: 'which-vowel', ask: '', tip: 'Think of the five special letters.', lines: [
      'Which one is a vowel?|e|t|b',
      'Which letter is a vowel?|a|m|s',
      'Can you find the vowel?|i|l|k',
      'Which of these is a vowel letter?|o|p|r',
      'Tap the vowel. Which is it?|u|n|v',
    ] },
    { id: 'which-consonant', ask: '', tip: 'It is not a, e, i, o or u.', lines: [
      'Which one is a consonant?|m|a|e',
      'Which letter is a consonant?|t|o|i',
      'Can you find the consonant?|s|u|a',
      'Which of these is not a vowel?|f|e|o',
      'Tap the consonant. Which is it?|d|i|u',
    ] },
    { id: 'fill-vowel', ask: 'Which letter goes in the gap?', sound: true, door: true, tip: 'Say the word. It needs a sound in the middle.', lines: [
      'The c__t sat on a mat.|a|b|m',
      'A h__n can lay an egg.|e|k|t',
      'Put the lid on the t__n.|i|m|s',
      'The f__x ran up the hill.|o|d|n',
      'The b__s is big and red.|u|f|p',
    ] },
    { id: 'first-kind', ask: 'What kind of letter does the word start with?', tip: 'Look at the very first letter.', lines: [
      '“sun”|consonant|vowel',
      '“egg”|vowel|consonant',
      '“map”|consonant|vowel',
      '“ant”|vowel|consonant',
      '“up”|vowel|consonant',
    ] },
    { id: 'starts-vowel', ask: '', tip: 'Check the first letter of each word.', lines: [
      'Which word starts with a vowel?|ant|bat|cat',
      'Which word begins with a vowel?|egg|leg|peg',
      'Which one has a vowel first?|ink|pink|sink',
      'Find the word with a vowel first. Which is it?|on|no|so',
      'Which of these starts with a vowel?|us|bus|fun',
    ] },
    { id: 'count-vowels', ask: 'How many vowel letters are in the word?', tip: 'Point to each letter and count the vowels.', lines: [
      '“cat”|one|two|three',
      '“sunset”|two|one|three',
      '“pig”|one|two|three',
      '“robot”|two|one|three',
      '“banana”|three|one|two',
    ] },
    { id: 'swap-vowel', ask: '', tip: 'Only the middle sound changes.', lines: [
      'Change the vowel in “hat”. Which word can you make?|hot|ham|bat',
      'Change the vowel in “pin”. Which word can you make?|pen|pig|win',
      'Change the vowel in “cup”. Which word can you make?|cap|cut|pup',
      'Change the vowel in “bed”. Which word can you make?|bud|beg|red',
      'Change the vowel in “dig”. Which word can you make?|dog|dip|big',
    ] },
  ],
};
