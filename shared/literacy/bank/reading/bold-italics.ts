import type { BankSkill } from '../bank';

/** RS.Y3.WRD.PRT.P2: Bold and italics */
export const BOLD_ITALICS: BankSkill = {
  id: 'bold-italics',
  help: { title: 'Why does it look different?', steps: ['Bold words are thick and dark.', 'Italic words lean over.', 'Ask what the writer wants you to notice.'] },
  types: [
    { id: 'which-word', ask: 'Which word is in bold?', tip: 'Bold letters are thicker and darker.', lines: [
      'We saw **three** seals on the rocks.|three|seals|rocks',
      'Please walk, **never** run, by the pool.|never|walk|pool',
      'The *Tama Star* sails at **noon** today.|noon|Star|sails',
      'Wash your **hands** before *lunch*.|hands|lunch|Wash',
      'The race is on **Friday** at *ten*.|Friday|ten|race',
    ] },
    { id: 'which-italic', ask: 'Which word is in italics?', tip: 'Italic letters lean over.', lines: [
      'That is *my* hat, not yours.|my|hat|yours',
      'I can’t believe you ate it *all* up.|all|ate|can’t',
      '**Stop** and look *both* ways.|both|Stop|ways',
      'It was *so* cold in the **tent**.|so|tent|cold',
      'Is it *really* a **real** gold ring?|really|real|gold',
    ] },
    { id: 'why-bold', ask: 'Why is one word in bold?', tip: 'What could go wrong if you missed that word?', lines: [
      'Do **not** touch the stove.|to make it stand out|to show who is talking|to show it is a joke',
      'Meet us at the **back** gate.|so you go to the right gate|to show the gate is heavy|to show it is a question',
      'Add **one** spoon of salt.|so you don’t add too much|to show salt is tasty|to show who is cooking',
      'Bring your togs on **Tuesday**.|so you remember the day|to show it is a name|to show the water is cold',
      'Keep the lid **shut**.|to show it matters|to show it rhymes|to end the sentence',
    ] },
    { id: 'key-word', ask: 'Why is this word in bold?', tip: 'Fact books use bold for words you may need to learn.', lines: [
      'A baby eel is called an **elver**.|It is a new word to learn.|It is being shouted.|It is someone’s name.',
      'The hard outside of a crab is its **shell**.|It is the key word.|It is a joke.|It is the end of a list.',
      'Water turning to gas is called **evaporation**.|It is a science word to learn.|It is a loud noise.|It is a mistake.',
      'A group of whales is a **pod**.|It is the word being taught.|It is a person talking.|It is a question.',
      'The place where an animal lives is its **habitat**.|It is an important new word.|It is a place in a story.|It is a very quiet word.',
    ] },
    { id: 'say-it', ask: 'Which word would you say more strongly?', tip: 'Slanted words are often said with more voice.', lines: [
      'I said the *blue* cup, not the red one.|blue|cup|said',
      'Nana made *two* cakes just for us!|two|cakes|made',
      'You ate *what* for breakfast?|what|ate|breakfast',
      'It was *Mia* who found the keys.|Mia|found|keys',
      'We are *never* going there again.|never|going|again',
    ] },
    { id: 'title', ask: 'Why are these words in italics?', tip: 'Names of books, films and ships often lean over.', lines: [
      'We read *The Lost Kiwi* at school.|It is the name of a book.|It is a loud noise.|It is a warning.',
      'They sailed on the *Sea Star*.|It is the name of a ship.|It is a question.|It is what someone said.',
      'Have you seen the film *Moon Dogs*?|It is the name of a film.|It is a rule.|It is a new science word.',
      'Koro’s old boat, the *Hine*, still floats.|It is the name of the boat.|It is what Koro said.|It is a place to swim.',
      'My poem is in our book, *Room 6 Writes*.|It is the title of the book.|It is an angry voice.|It is the end of the poem.',
    ] },
    { id: 'meaning-change', ask: 'What does the word in italics tell you?', tip: 'Say the sentence out loud, with that word stronger.', lines: [
      '*Tom* didn’t eat the pie.|Someone else ate it.|Tom ate something else.|There was no pie.',
      'Tom didn’t eat the *pie*.|He ate something else.|Someone else ate the pie.|He threw it away.',
      'I wanted the *big* one.|not the small one|not you, but me|not now, but later',
      'We’re going *today*.|not tomorrow|not by car|not with you',
      'That’s *her* bike.|It isn’t someone else’s.|It isn’t a car.|It isn’t broken.',
    ] },
    { id: 'heading', ask: '', tip: 'Bold can show where to look on a page.', lines: [
      '**What kiwi eat** Kiwi eat worms and bugs. What are the bold words?|a heading|a speech|a question to answer',
      '**You will need:** a cup and some string. What do the bold words tell you?|what the list is for|how to tie string|who wrote it',
      '**Mum:** Dinner! **Ana:** Coming! What do the bold words show in this play?|who is talking|who is angry|where they are',
      '**Open** 9 to 5. **Shut** Sunday. What do the bold words help you find?|when you can go in|what is for sale|where the shop is',
      '**1.** Fill the pot. **2.** Add a seed. What do the bold numbers show?|the order of the steps|how many pots to buy|how old the seed is',
    ] },
  ],
};
