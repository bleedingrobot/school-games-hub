import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Names for ideas and feelings */
export const ABSTRACT_NOUNS: BankSkill = {
  id: 'abstract-nouns',
  help: { title: 'Nouns you cannot touch', steps: ['An abstract noun names an idea, a feeling or a quality.', 'If you can’t see it or pick it up, it may be abstract.'] },
  types: [
    { id: 'no-touch', ask: '', tip: 'Could you pick it up or bump into it?', lines: [
      'Which one names something you can’t touch?|courage|kettle|tiger',
      'Which one names something you can’t touch?|friendship|sandwich|ladder',
      'Which one names something you can’t touch?|kindness|pineapple|pebble',
      'Which one names something you can’t touch?|freedom|trampoline|window',
      'Which one names something you can’t touch?|patience|saucepan|feather',
    ] },
    { id: 'from-describing', ask: 'Which word fits?', tip: 'You need a naming word, the kind that can follow “the”.', lines: [
      'She was brave. She showed great __.|bravery|bravely|brave',
      'He was kind. We thanked him for his __.|kindness|kindly|kind',
      'I was happy. My face showed my __.|happiness|happily|happy',
      'Mia is honest. We all admire her __.|honesty|honestly|honest',
      'The hall was silent. The __ went on and on.|silence|silently|silent',
    ] },
    { id: 'from-doing', ask: 'Which word fits?', tip: 'You need the name of the thing, not the action.', lines: [
      'Sione had to decide. He made a good __.|decision|decide|decided',
      'They began to argue. The __ was about a ball.|argument|argue|argued',
      'Tama likes to imagine. He has a great __.|imagination|imagine|imagined',
      'We enjoyed the show. It gave us much __.|enjoyment|enjoy|enjoyed',
      'Ana began to improve. We were proud of her __.|improvement|improve|improved',
    ] },
    { id: 'find-it', ask: '', tip: 'Look for the word that names something you can’t see or pick up.', lines: [
      '“The dog showed great loyalty.” Which word is an abstract noun?|loyalty|dog|great',
      '“Nan’s advice helped Leo.” Which word is an abstract noun?|advice|Nan|helped',
      '“Her curiosity led her into the shed.” Which word is an abstract noun?|curiosity|shed|led',
      '“The team felt pride.” Which word is an abstract noun?|pride|team|felt',
      '“Koro told us about his childhood.” Which word is an abstract noun?|childhood|Koro|told',
    ] },
    { id: 'can-touch', ask: '', tip: 'This time you want a solid thing.', lines: [
      'Which one names something you can touch?|pencil|courage|luck',
      'Which one names something you can touch?|gumboot|kindness|joy',
      'Which one names something you can touch?|drum|friendship|skill',
      'Which one names something you can touch?|shell|happiness|truth',
      'Which one names something you can touch?|apple|patience|fun',
    ] },
    { id: 'quality-shown', ask: 'Which noun names what is shown?', tip: 'Think about how the person acts or feels.', lines: [
      'Tama keeps trying and never gives up.|determination|disappointment|forgetfulness',
      'Mei shares her lunch with the new girl.|generosity|selfishness|jealousy',
      'Ana waits calmly for her turn.|patience|excitement|greed',
      'Leo wants to find out how clocks work.|curiosity|tiredness|loneliness',
      'Priya owns up after she breaks a cup.|honesty|jealousy|laziness',
    ] },
    { id: 'only-abstract', ask: '', tip: 'Check all three words in each list. One solid thing spoils it.', lines: [
      'Which list has only abstract nouns?|love, hope, luck|cup, hat, shoe|dog, love, tree',
      'Which list has only abstract nouns?|joy, trust, peace|joy, train, peach|desk, trust, rug',
      'Which list has only abstract nouns?|fear, skill, truth|fork, skin, tooth|fern, skill, tent',
      'Which list has only abstract nouns?|pride, honour, calm|pram, horse, comb|pride, house, cat',
      'Which list has only abstract nouns?|envy, wisdom, fun|egg, window, fan|envy, wagon, bun',
    ] },
    { id: 'sense-noun', ask: 'Which word fits?', tip: 'Put each word in the gap and see which makes sense.', lines: [
      'It takes __ to speak in front of the school.|courage|forgetfulness|jealousy',
      'Learning to knit takes plenty of __.|patience|clumsiness|greed',
      'After a dry summer, the rain was a great __.|relief|argument|insult',
      'With some __, a box can become a castle.|imagination|forgetfulness|hunger',
      'The two girls have had a strong __ for years.|friendship|tiredness|boredom',
    ] },
  ],
};
