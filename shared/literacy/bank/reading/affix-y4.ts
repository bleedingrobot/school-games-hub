import type { BankSkill } from '../bank';

/** RS.Y4.CMP.VOC.P1: Words with one beginning or ending */
export const AFFIX_Y4: BankSkill = {
  id: 'affix-y4',
  help: { title: 'Take the word apart', steps: ['Find the base word.', 'Think what the beginning or ending adds.', 'Check your meaning in the sentence.'] },
  types: [
    { id: 'im-ir-il', ask: '', tip: 'im-, ir- and il- can all mean not.', lines: [
      '“The road was impassable after the slip.” What does impassable mean?|no one can get through|wide and smooth|open to everyone',
      '“It is impolite to push in.” What does impolite mean?|rude|kind|clever',
      '“Parking on the footpath is illegal.” What does illegal mean?|against the law|free of charge|very common',
      '“His irregular heartbeat worried the doctor.” What does irregular mean?|not steady|very loud|just right',
      '“She was impatient and kept asking if it was time.” What does impatient mean?|not good at waiting|happy to wait|fast asleep',
    ] },
    { id: 'able', ask: '', tip: '-able means can be, or easy to.', lines: [
      '“This jacket is washable.” What does washable mean?|can be washed|needs no washing|was washed today',
      '“The old bike was still rideable.” What does rideable mean?|could be ridden|too broken to ride|never ridden',
      '“Bring a drink bottle that is refillable.” What does refillable mean?|can be filled again|is always full|cannot be opened',
      '“The sign was readable from the road.” What does readable mean?|could be read|was too small|was upside down',
      '“The chair is foldable, so it fits in the car.” What does foldable mean?|can be folded|is very heavy|has soft arms',
    ] },
    { id: 'ness-ment', ask: '', tip: '-ness and -ment turn a word into the name of a feeling, a state or a thing.', lines: [
      '“Her kindness helped me settle in.” What is kindness?|being kind|a kind of food|a new friend',
      '“The darkness made it hard to see.” What is darkness?|having no light|a black cat|a deep hole',
      '“We felt great excitement before the match.” What is excitement?|being excited|being bored|being late',
      '“His sadness lasted all day.” What is sadness?|being sad|a sad song|a rainy day',
      '“They signed an agreement about sharing the field.” What is an agreement?|something both sides agree to|a loud argument|a type of field',
    ] },
    { id: 'over-under', ask: '', tip: 'over- can mean too much. under- can mean not enough.', lines: [
      '“The pie was overcooked and black.” What does overcooked mean?|cooked too much|cooked too little|cooked outside',
      '“The kitten was underfed and thin.” What does underfed mean?|not given enough food|given too much food|fed at night',
      '“I overslept and missed the bus.” What does overslept mean?|slept too long|did not sleep|slept on top',
      '“We underestimated the hill and got tired.” What does underestimated mean?|thought it was easier|measured it exactly|walked beneath it',
      '“The bus was overcrowded, so we stood.” What does overcrowded mean?|too full of people|nearly empty|running late',
    ] },
    { id: 'ous-y', ask: '', tip: '-ous and -y can mean full of, or like.', lines: [
      '“It was a dangerous river to cross.” What does dangerous mean?|full of danger|free of danger|near danger',
      '“The famous singer waved.” What does famous mean?|known by many people|known by no one|very young',
      '“We walked on the rocky shore.” What does rocky mean?|covered in rocks|made of sand|next to a rock pool',
      '“The poisonous berries were bright red.” What does poisonous mean?|containing poison|good to eat|easy to pick',
      '“It was a stormy night.” What does stormy mean?|with storms|with stars|with visitors',
    ] },
    { id: 'non-anti', ask: '', tip: 'non- means not. anti- means against.', lines: [
      '“They sell non-fiction books.” What is non-fiction?|writing about real things|made-up stories|picture puzzles',
      '“Use the non-slip mat.” What does non-slip mean?|stops you sliding|helps you slide|is easy to lose',
      '“Dad put antifreeze in the car.” What does antifreeze do?|stops freezing|makes ice|cleans windows',
      '“The rain was non-stop all day.” What does non-stop mean?|never ending|very short|very light',
      '“The antiseptic cream kept the cut clean.” What does antiseptic cream work against?|germs|sunburn|water',
    ] },
    { id: 'base-word', ask: '', tip: 'Take off the beginning or ending. The spelling may change a little.', lines: [
      'What is the base word in “happiness”?|happy|happen|ness',
      'What is the base word in “impossible”?|possible|possum|impose',
      'What is the base word in “enjoyment”?|enjoy|join|meant',
      'What is the base word in “adventurous”?|adventure|advert|venue',
      'What is the base word in “valuable”?|value|valley|able',
    ] },
    { id: 'pick-word', ask: 'Which word fits?', tip: 'Which ending or beginning does the sentence need?', lines: [
      'The bridge was __, so we found another way.|impassable|passing|passed',
      'Her __ made everyone laugh.|silliness|sillier|silliest',
      'The glue is __ if it touches your eyes.|harmful|harmless|unharmed',
      'It is __ to swim up a waterfall.|impossible|possible|possibly',
      'The teacher gave us __ when we got stuck.|encouragement|encouraged|courage',
    ] },
  ],
};
