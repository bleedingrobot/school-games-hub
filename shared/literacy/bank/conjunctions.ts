import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Conjunctions */
export const CONJUNCTIONS: BankSkill = {
  id: 'conjunctions',
  help: { title: 'A conjunction joins', steps: ['A conjunction is a joining word.', 'and, but, or and so are conjunctions.', 'because, when, if and although are conjunctions too.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of the word and in salt and pepper.', lines: [
      'What does a conjunction do?|joins words or ideas|names a thing|describes a thing',
      'What is another name for a joining word?|a conjunction|a noun|an adjective',
      '“fish and chips” Which word is the conjunction?|and|fish|chips',
      '“tea or juice” Which word is the conjunction?|or|tea|juice',
      '“small but strong” Which word is the conjunction?|but|small|strong',
    ], whys: [
      'A conjunction is a joining word.',
      'Words like and, but and because are conjunctions.',
      '“and” joins fish to chips.',
      '“or” joins two things to pick from.',
      '“but” joins two words that are a surprise together.',
    ] },
    { id: 'find-and-but', ask: 'Which word is a conjunction?', tip: 'Find the word that joins the two parts.', lines: [
      '“I ran, but I missed the bus.”|but|ran|missed',
      '“It was hot, so we swam.”|so|hot|swam',
      '“Hana sang and Leo danced.”|and|sang|danced',
      '“We can walk or we can bike.”|or|walk|can',
      '“The cat hissed and the dog ran.”|and|hissed|ran',
    ], whys: [
      '“but” joins the two ideas.',
      '“so” joins what happened to why.',
      '“and” joins the two ideas.',
      '“or” joins the two things we can do.',
      '“and” joins the two ideas.',
    ] },
    { id: 'find-because', ask: 'Which word is a conjunction?', tip: 'Find the word that joins the two parts. It may tell why, when or if, or show a surprise.', lines: [
      '“We went home because it rained.”|because|home|rained',
      '“I smile when I see Nan.”|when|smile|see',
      '“You can play if you tidy up.”|if|play|tidy',
      '“Tama slept although it was noisy.”|although|slept|noisy',
      '“Ana clapped because we won.”|because|clapped|won',
    ], whys: [
      '“because” joins what we did to why.',
      '“when” joins the two parts and tells the time.',
      '“if” joins the two parts and tells what must happen first.',
      '“although” joins two ideas that are a surprise together.',
      '“because” joins what Ana did to why.',
    ] },
    { id: 'at-the-start', ask: 'Which word is the conjunction?', tip: 'A conjunction can come first and still join the two parts.', lines: [
      '“If it rains, we will stay in.”|If|rains|stay',
      '“When the bell rang, we lined up.”|When|bell|lined',
      '“Because I was cold, I got a coat.”|Because|cold|got',
      '“Although he was tired, Sam ran.”|Although|tired|ran',
      '“If you are lost, ask a teacher.”|If|lost|ask',
    ], whys: [
      '“If” joins the rain to what we will do.',
      '“When” joins the bell to what we did.',
      '“Because” joins the reason to what I did.',
      '“Although” joins two ideas that are a surprise together.',
      '“If” joins being lost to what to do.',
    ] },
    { id: 'gap', ask: 'Which conjunction fits?', tip: 'Read both parts. How do they go together?', lines: [
      'I wanted a turn, __ the swing was broken.|but|because|if',
      'Put on a hat __ you don’t get burnt.|so|but|or',
      'Do you want an apple __ a pear?|or|but|so',
      'We were late __ the car broke down.|because|or|but',
      'Call me __ you get home.|when|or|but',
    ], whys: [
      'The second part gets in the way of the first.',
      'The second part is what the hat is for.',
      'You are picking one of two.',
      'The second part tells why we were late.',
      'The second part tells the time to call.',
    ] },
    { id: 'what-it-does', ask: '', tip: 'Think about how the two parts go together.', lines: [
      '“I fell, but I got up.” What does “but” show?|a change or surprise|a reason|a choice',
      '“I ate because I was hungry.” What does “because” show?|a reason|a choice|a surprise',
      '“We can read or draw.” What does “or” show?|a choice|a reason|a surprise',
      '“Mia has a cat and a dog.” What does “and” show?|one more thing|a reason|a choice',
      '“I will come if I can.” What does “if” show?|it might not happen|it already happened|one more thing',
    ], whys: [
      'Getting up is different from falling.',
      'Being hungry is why I ate.',
      'We pick one of the two.',
      'The dog is added to the cat.',
      'We don’t know yet if I can come.',
    ] },
    { id: 'pick', ask: '', tip: 'Which one could join two ideas?', lines: [
      'Which word is a conjunction?|because|quickly|table',
      'Which word is a conjunction?|but|big|bat',
      'Which word is a conjunction?|although|always|apple',
      'Which word is a conjunction?|and|ant|ate',
      'Which word is a conjunction?|if|fish|fast',
    ], whys: [
      '“because” joins an idea to its reason.',
      '“but” joins two ideas that are different.',
      '“although” joins two ideas that are a surprise together.',
      '“and” joins words and ideas.',
      '“if” joins an idea to what must happen first.',
    ] },
    { id: 'joined-sentence', ask: '', tip: 'Look for a joining word between two parts.', lines: [
      'Which one has a conjunction?|I hid, but he saw me.|I hid behind the big tree.|He saw me by the shed.',
      'Which one has a conjunction?|Stop if you see a red light.|Stop at the red light.|The light is red.',
      'Which one has a conjunction?|We ran and we hid.|We ran very fast.|We hid under the bed.',
      'Which one has a conjunction?|I cried because it hurt.|I cried very loudly.|My knee hurt a lot.',
      'Which one has a conjunction?|It was wet, so we left.|It was a very wet day.|We left at two o’clock.',
    ], whys: [
      '“but” joins the two ideas.',
      '“if” joins the two parts.',
      '“and” joins the two ideas.',
      '“because” joins crying to the reason.',
      '“so” joins the rain to what we did.',
    ] },
  ],
};
