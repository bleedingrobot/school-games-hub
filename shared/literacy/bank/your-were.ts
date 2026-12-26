import type { BankSkill } from './bank';

/** NZC English 2026 p. 68: your or you’re, we’re or where */
export const YOUR_WERE: BankSkill = {
  id: 'your-were',
  help: { title: 'The mark ’ shows letters are left out', steps: ['you’re means you are, and we’re means we are.', 'your shows something belongs to you. where is about a place.'] },
  types: [
    { id: 'your-gap', ask: 'Which word fits?', sound: true, tip: 'Try saying “you are” in the gap. If it sounds wrong, pick the other one.', lines: [
      'Is this __ hat?|your|you’re',
      'Please hang up __ wet coat.|your|you’re',
      'I really like __ drawing of a kea.|your|you’re',
      'Did you bring __ lunch today?|your|you’re',
      '__ dog is digging in the garden!|Your|You’re',
    ] },
    { id: 'youre-gap', ask: 'Which word fits?', sound: true, tip: 'Try saying “you are” in the gap.', lines: [
      '__ very good at this game.|You’re|Your',
      'I think __ going to love it.|you’re|your',
      'If __ cold, put on a jersey.|you’re|your',
      '__ next in line for the slide.|You’re|Your',
      'Tell me when __ ready to start.|you’re|your',
    ] },
    { id: 'were-gap', ask: 'Which word fits?', sound: true, tip: 'Try saying “we are” in the gap.', lines: [
      '__ going to be late!|We’re|Where',
      '__ having soup for tea tonight.|We’re|Where',
      'Mum says __ moving to Nelson.|we’re|where',
      'Hurry up, because __ all waiting.|we’re|where',
      'I hope __ in the same team.|we’re|where',
    ] },
    { id: 'where-gap', ask: 'Which word fits?', sound: true, tip: 'This word is often about a place.', lines: [
      '__ is my other sock?|Where|We’re',
      'Do you know __ the glue is?|where|we’re',
      'This is the park __ I learnt to bike.|where|we’re',
      '__ did you put the scissors?|Where|We’re',
      'I forgot __ I left my library book.|where|we’re',
    ] },
    { id: 'right-one', ask: '', sound: true, tip: 'Say the long form, two words, and see which sentence still works.', lines: [
      'Which one is right?|You’re in my team.|Your in my team.',
      'Which sentence uses the right word?|I found your pen.|I found you’re pen.',
      'Which one is written well?|We’re nearly there.|Where nearly there.',
      'Which one has the correct word?|Where is the cat?|We’re is the cat?',
      'Which sentence would a teacher tick?|Is that your bike?|Is that you’re bike?',
    ] },
    { id: 'stands-for', ask: '', tip: 'The mark ’ takes the place of a missing letter.', lines: [
      '“You’re so funny.” What does “you’re” stand for?|you are|you were|yes you are',
      '“We’re at the beach.” What does “we’re” stand for?|we are|we were|we will',
      'In “I hope you’re well”, what do the letters “you’re” stand for?|you are|you have|you will',
      '“I think we’re lost.” What could you say instead of “we’re”?|we are|we have|we will',
      '“Call me if you’re stuck.” What could you say instead of “you’re”?|you are|you have|you would',
    ] },
    { id: 'find-mistake', ask: 'Which one has a mistake?', quiet: true, tip: 'Test each one by saying the long form.', lines: [
      'Check the words with care.|Your my best friend.|You’re my best friend.|I am your best friend.',
      'One word is wrong in one of these.|Where going fishing.|We’re going fishing.|Where are we going?',
      'Look for the wrong word.|I like you’re shoes.|I like your shoes.|You’re wearing shoes.',
      'Which needs fixing?|Show me we’re you live.|Show me where you live.|We’re near where you live.',
      'Find the slip.|Thank you for you’re help.|Thank you for your help.|You’re a big help.',
    ] },
    { id: 'meaning', ask: '', sound: true, tip: 'Think about whether it is about owning, a place, or two words joined.', lines: [
      'Which word shows that something belongs to you?|your|you’re|where',
      'Which word is a short way to write “we are”?|we’re|where|your',
      'Which word would you use to ask about a place?|where|we’re|you’re',
      'Which word is a short way to write “you are”?|you’re|your|we’re',
      'Which word goes with places, like here and there?|where|we’re|your',
    ] },
  ],
};
