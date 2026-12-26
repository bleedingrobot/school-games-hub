import type { BankSkill } from './bank';

/** NZC English 2026 p. 55: Easy short forms */
export const EASY_SHORT_FORMS: BankSkill = {
  id: 'easy-short-forms',
  help: { title: 'Two words squeezed into one', steps: ['A short form joins two words and leaves some letters out.', 'The mark ’ goes where the letters were.'] },
  types: [
    { id: 'short-way', ask: '', tip: 'Keep letters from both words. The apostrophe goes where letters are missing.', lines: [
      'What is the short way to write “do not”?|don’t|didn’t|doesn’t',
      'What is the short way to write “she is”?|she’s|she’d|she’ll',
      'What is the short way to write “I am”?|I’m|I’d|I’ve',
      'What is the short way to write “we will”?|we’ll|we’re|we’ve',
      'What is the short way to write “they are”?|they’re|they’ll|they’d',
    ], whys: [
      'The “o” in not is left out, and ’ takes its place.',
      '“is” loses its “i”. The “s” stays.',
      'The “a” in am is left out. The “m” stays.',
      'The “wi” in will is left out. The “ll” stays.',
      'The “a” in are is left out. The “re” stays.',
    ] },
    { id: 'long-way', ask: '', tip: 'Look at the letters after the mark.', lines: [
      'What two words make “I’ll”?|I will|I have|I am',
      'What two words make “you’re”?|you are|you will|you have',
      'What two words make “isn’t”?|is not|it is|I am',
      'What two words make “we’ve”?|we have|we are|we will',
      'What two words make “it’s”?|it is|it was|it will',
    ], whys: [
      '“ll” is what is left of will.',
      '“re” is what is left of are.',
      '“n’t” is short for not, joined to is.',
      '“ve” is what is left of have.',
      '“s” here is what is left of is.',
    ] },
    { id: 'not-gap', ask: 'Which short word fits?', tip: 'Say the sentence with both words in full.', lines: [
      'I __ like cold porridge.|don’t|isn’t|aren’t',
      'My dog __ like baths.|doesn’t|don’t|aren’t',
      'We __ find our ball yesterday.|didn’t|don’t|isn’t',
      'The shop __ open today.|isn’t|aren’t|don’t',
      'Those boots __ mine.|aren’t|isn’t|doesn’t',
    ], whys: [
      'With “I” we say do not.',
      'My dog is one dog, so we say does not.',
      '“yesterday” is in the past, so use did not.',
      'The shop is one thing, so we say is not.',
      '“boots” means more than one, so use are not.',
    ] },
    { id: 'be-gap', ask: 'Which short word fits?', tip: 'Read it with the two full words and see if it makes sense.', lines: [
      '__ going to feed the hens now.|I’m|I’ve|I’ll',
      'Look at Ben. __ on the swing.|He’s|He’ll|He’d',
      'Mia and I are a team. __ both in red.|We’re|We’ve|We’ll',
      'The twins are tired. __ yawning.|They’re|They’ve|They’ll',
      'Thank you, Aroha. __ very kind.|You’re|You’ve|You’ll',
    ], whys: [
      '“I am going” makes sense.',
      '“He is on the swing” makes sense.',
      '“We are both in red” makes sense.',
      '“They are yawning” makes sense.',
      '“You are very kind” makes sense.',
    ] },
    { id: 'left-out', ask: 'Which letter or letters are left out?', quiet: true, tip: 'Say the two full words, then compare them with the short one.', lines: [
      'isn’t, from is not|o|i|n',
      'I’m, from I am|a|m|I',
      'we’re, from we are|a|e|w',
      'you’ll, from you will|wi|ll|ou',
      'they’ve, from they have|ha|ve|th',
    ], whys: [
      'Not loses its “o” when it shrinks.',
      'Am loses its “a”, and ’ sits there.',
      'Are loses its “a”, and ’ sits there.',
      'Will keeps only “ll”.',
      'Have keeps only “ve”.',
    ], also: { title: 'Cross them off', steps: ['Picture both words in your head.', 'Cross off each letter you can see in the short word.'] } },
    { id: 'swap', ask: 'Which short word can take their place?', tip: 'Match the start to the first word. Match the end to the second.', lines: [
      '“We are” going to the park.|We’re|We’ve|We’ll',
      '“I have” got a new hat.|I’ve|I’m|I’d',
      '“He will” be here soon.|He’ll|He’s|He’d',
      '“That is” a big wave!|That’s|That’ll|That’d',
      '“Do not” touch the wet paint.|Don’t|Didn’t|Doesn’t',
    ], whys: [
      '“re” after the mark comes from are.',
      '“ve” after the mark comes from have.',
      '“ll” after the mark comes from will.',
      '“s” after the mark comes from is.',
      '“n’t” comes from not, joined to do.',
    ] },
    { id: 'end-letters', ask: 'Which letters finish the short word?', sound: true, tip: 'Say the two words the short word stands for.', lines: [
      'I can’__ reach the top shelf.|t|s|d',
      'I’__ so happy to see you.|m|s|re',
      'We’__ all going to the hall.|re|s|m',
      'Look, it’__ starting to rain.|s|m|re',
      'I think you’__ love this game next week.|ll|m|s',
    ], whys: [
      'Can’t is short for cannot. The “t” at the end stays.',
      'In “I’m”, only the last letter of am is left.',
      '“We’re” keeps the last two letters of “are”.',
      '“it’s” keeps only the last letter of “is”.',
      'In “you’ll”, the last two letters of will are left.',
    ], also: { title: 'Say both words', steps: ['Say the two words out slowly.', 'The short word ends like the second one.'] } },
    { id: 'same-meaning', ask: '', tip: 'Change the short word back into two words.', lines: [
      'Which means the same as “She’s here.”?|She is here.|She was here.|She will be here.',
      'Which means the same as “I can’t swim.”?|I cannot swim.|I could not swim.|I will not swim.',
      'Which means the same as “We’ll help.”?|We will help.|We did help.|We have helped.',
      'Which means the same as “They’re late.”?|They are late.|They were late.|They will be late.',
      'Which means the same as “Let’s go.”?|Let us go.|Lets it go.|Let him go.',
    ], whys: [
      'Here “’s” is short for is, which means now.',
      '“can’t” is short for cannot.',
      '“’ll” is short for will.',
      '“’re” is short for are, which means now.',
      '“’s” in let’s is short for us.',
    ] },
  ],
};
