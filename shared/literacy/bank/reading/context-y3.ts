import type { BankSkill } from '../bank';

/** RS.Y3.CMP.VOC.P1: Working out a new word */
export const CONTEXT_Y3: BankSkill = {
  id: 'context-y3',
  help: { title: 'Use the word and the sentence', steps: ['Look inside the word for a part you know.', 'Read the words around it for clues.', 'Try your meaning in the sentence. Does it make sense?'] },
  types: [
    { id: 'in-un', ask: '', tip: 'in- and un- can mean not. Check it with the clue in the sentence.', lines: [
      '“The puzzle was incomplete. One piece was lost.” What does incomplete mean?|not finished|very hard|brand new',
      '“The path was uneven, so I tripped.” What does uneven mean?|not flat|very short|made of glass',
      '“The story was untrue. He made it up.” What does untrue mean?|false|funny|long',
      '“Ben was unwilling to share, so he hid the chips.” What does unwilling mean?|not wanting to|happy to|too tired to',
      '“An insect was almost invisible on the bark.” What does invisible mean?|unable to be seen|very noisy|brightly coloured',
    ] },
    { id: 're-pre', ask: '', tip: 're- means again. pre- means before.', lines: [
      '“The first try failed, so we had to rethink the plan.” What does rethink mean?|think about again|forget about|be proud of',
      '“Preheat the oven, then put the cake in.” What does preheat mean?|heat before|cool down|heat too much',
      '“We replanted the trees after the storm.” What does replanted mean?|planted again|cut down|painted',
      '“The museum rebuilt the old canoe.” What does rebuilt mean?|built again|sold|sank',
      '“We watched a preview before the film came out.” What is a preview?|a look before|a long nap|the very end',
    ] },
    { id: 'dis-mis', ask: '', tip: 'dis- can mean not. mis- means wrongly.', lines: [
      '“I misread the sign and went the wrong way.” What does misread mean?|read wrongly|read twice|read aloud',
      '“Lina disliked the soup and left it.” What does disliked mean?|did not like|loved|cooked',
      '“He misplaced his shoe and looked all day.” What does misplaced mean?|put in the wrong place|cleaned well|gave away',
      '“I misheard you. I thought you said cat!” What does misheard mean?|heard wrongly|did not listen|heard before',
      '“The dog disobeyed and ran off.” What does disobeyed mean?|did not do as told|sat still|came when called',
    ] },
    { id: 'next-sentence', ask: '', tip: 'The next sentence helps you. What does it tell you?', lines: [
      '“The hut was tiny. Only one person could fit.” What does tiny mean?|very small|very old|very dark',
      '“Tūī are noisy. You can hear them all morning.” What does noisy mean?|making lots of sound|hard to find|good at flying',
      '“The rope was sturdy. It held all of us.” What does sturdy mean?|strong|wet|thin',
      '“Rua was exhausted. He fell asleep at once.” What does exhausted mean?|very tired|very angry|very hungry',
      '“The water was shallow. It only reached my ankles.” What does shallow mean?|not deep|not clean|not cold',
    ] },
    { id: 'same-sentence', ask: '', tip: 'Look at the words after because, so or and.', lines: [
      '“The track was slippery because of the mud.” What does slippery mean?|easy to slide on|easy to see|long and flat',
      '“She whispered so the baby would not wake.” What does whispered mean?|spoke very softly|sang loudly|ran away',
      '“The bread was stale and as hard as wood.” What does stale mean?|old and dry|soft and warm|sweet and sticky',
      '“He grinned because he had won.” What does grinned mean?|smiled widely|cried a lot|sat down',
      '“We were famished, so we ate six pies.” What does famished mean?|very hungry|very full|very late',
    ] },
    { id: 'root-word', ask: '', tip: 'Find a smaller word that you know inside it.', lines: [
      '“The windowless room was dark.” What does windowless mean?|with no windows|with big windows|near a window',
      '“The breakable cups went on the top shelf.” What does breakable mean?|easy to break|hard to wash|good to drink from',
      '“The muddy boots stayed outside.” What does muddy mean?|covered in mud|made of rubber|brand new',
      '“It was a sleepless night with all that thunder.” What does sleepless mean?|with no sleep|with lots of sleep|with a nap',
      '“A leader walked at the front.” What does a leader do?|shows the way|comes last|stays home',
    ] },
    { id: 'not-this', ask: '', tip: 'But and not show you an opposite.', lines: [
      '“Hana is timid, but her sister is brave.” What does timid mean?|shy and easily scared|loud and bold|quick and strong',
      '“The hill is steep, not flat.” What does steep mean?|going up sharply|wide and low|covered in grass',
      '“One shoe was filthy, but the other was clean.” What does filthy mean?|very dirty|very new|very small',
      '“The first box was hollow, not full.” What does hollow mean?|empty inside|heavy|locked',
      '“My soup is bland, but yours has lots of taste.” What does bland mean?|with little taste|too hot|full of salt',
    ] },
    { id: 'pick-word', ask: 'Which word fits best?', tip: 'Use the clue in the sentence, then check each word’s parts.', lines: [
      'The clue made no sense. It was __.|unclear|clearly|clearer',
      'Mum had to __ my drink bottle because it was empty again.|refill|filling|filler',
      'The toy had no batteries, so it was __.|useless|useful|user',
      'We __ the word, so our teacher fixed it.|misspelled|speller|spelling',
      'The puppy was __ and chewed every shoe.|naughty|knotted|nightly',
    ] },
  ],
};
