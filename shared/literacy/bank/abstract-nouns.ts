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
    ], whys: [
      'Courage is a brave feeling. A kettle and a tiger are solid.',
      'Friendship is a bond between people. You cannot pick it up.',
      'Kindness is a quality in a person, not a solid thing.',
      'Freedom is an idea. You cannot bump into it.',
      'Patience is being able to wait calmly. It has no shape.',
    ] },
    { id: 'from-describing', ask: 'Which word fits?', tip: 'You need a naming word. Try each word after “a lot of”. Which one sounds right?', lines: [
      'She was brave. She showed great __.|bravery|bravely|brave',
      'He was kind. We thanked him for his __.|kindness|kindly|kind',
      'I was happy. My face showed my __.|happiness|happily|happy',
      'Mia is honest. We all admire her __.|honesty|honestly|honest',
      'The hall was silent. The __ went on and on.|silence|silently|silent',
    ], whys: [
      '“great” needs a naming word after it, and bravery names being brave.',
      '“his” needs a naming word, and kindness names being kind.',
      '“my” needs a naming word, and happiness names the happy feeling.',
      '“her” needs a naming word, and honesty names being honest.',
      '“The” needs a naming word, and silence names the quiet.',
    ] },
    { id: 'from-doing', ask: 'Which word fits?', tip: 'You need a naming word. Which choice sounds right after “a good” or “her”?', lines: [
      'Sione had to decide. He made a good __.|decision|decide|decided',
      'They began to argue. The __ was about a ball.|argument|argue|argued',
      'Tama likes to imagine. He has a great __.|imagination|imagine|imagined',
      'We enjoyed the show. It gave us much __.|enjoyment|enjoy|enjoyed',
      'Ana began to improve. We were proud of her __.|improvement|improve|improved',
    ], whys: [
      '“a good” needs a noun. A decision is what you make when you decide.',
      '“The” needs a noun. An argument is what people have when they argue.',
      '“a great” needs a noun, and imagination names the skill of imagining.',
      '“much” needs a noun, and enjoyment names the good feeling.',
      '“her” needs a noun, and improvement names getting better.',
    ] },
    { id: 'find-it', ask: '', tip: 'First find the nouns, the naming words. Then pick the one you cannot see or pick up.', lines: [
      '“The dog showed great loyalty.” Which word is an abstract noun?|loyalty|dog|great',
      '“Nan’s advice helped Leo.” Which word is an abstract noun?|advice|Nan|helped',
      '“Her curiosity led her into the shed.” Which word is an abstract noun?|curiosity|shed|led',
      '“The team felt pride.” Which word is an abstract noun?|pride|team|felt',
      '“Koro told us about his childhood.” Which word is an abstract noun?|childhood|Koro|told',
    ], whys: [
      'Loyalty is sticking by someone. It is a quality you cannot hold.',
      'Advice is the helpful ideas someone gives. You cannot pick it up.',
      'Curiosity is wanting to find out. It is a feeling inside.',
      'Pride is a feeling, so you cannot see or hold it.',
      'Childhood is a time of life. You cannot touch it.',
    ] },
    { id: 'can-touch', ask: '', tip: 'This time you want a solid thing.', lines: [
      'Which one names something you can touch?|pencil|courage|luck',
      'Which one names something you can touch?|gumboot|kindness|joy',
      'Which one names something you can touch?|drum|friendship|skill',
      'Which one names something you can touch?|shell|happiness|truth',
      'Which one names something you can touch?|apple|patience|fun',
    ], why: 'It is a solid object you can hold. The other words name feelings or ideas.' },
    { id: 'quality-shown', ask: 'Which noun names what is shown?', tip: 'Say what the person is doing. Then think how someone with each of these would act.', lines: [
      'Tama keeps trying and never gives up.|determination|disappointment|forgetfulness',
      'Mei shares her lunch with the new girl.|generosity|selfishness|jealousy',
      'Ana waits calmly for her turn.|patience|excitement|greed',
      'Leo wants to find out how clocks work.|curiosity|tiredness|loneliness',
      'Priya owns up after she breaks a cup.|honesty|jealousy|laziness',
    ], whys: [
      'Never giving up is determination. Your mind is made up.',
      'Sharing your things with others shows generosity.',
      'Waiting calmly, without fuss, is patience.',
      'Wanting to find out how things work is curiosity.',
      'Owning up is telling the truth, and that is honesty.',
    ] },
    { id: 'only-abstract', ask: '', tip: 'Check all three words in each list. One solid thing spoils it.', lines: [
      'Which list has only abstract nouns?|love, hope, luck|cup, hat, shoe|dog, love, tree',
      'Which list has only abstract nouns?|joy, trust, peace|joy, train, peach|desk, trust, rug',
      'Which list has only abstract nouns?|fear, skill, truth|fork, skin, tooth|fern, skill, tent',
      'Which list has only abstract nouns?|pride, honour, calm|pram, horse, comb|pride, house, cat',
      'Which list has only abstract nouns?|envy, wisdom, fun|egg, window, fan|envy, wagon, bun',
    ], whys: [
      'You cannot touch love, hope or luck.',
      'Joy, trust and peace are all feelings or ideas.',
      'Fear, skill and truth cannot be picked up.',
      'Pride, honour and calm have no shape you can hold.',
      'Envy, wisdom and fun are not solid things.',
    ] },
    { id: 'sense-noun', ask: 'Which word fits?', tip: 'Find the clue. What would someone need or feel there? Look for a part you know in each word.', lines: [
      'It takes __ to speak in front of the school.|courage|forgetfulness|jealousy',
      'Learning to knit takes plenty of __.|patience|clumsiness|greed',
      'After a dry summer, the rain was a great __.|relief|argument|insult',
      'With some __, a box can become a castle.|imagination|forgetfulness|hunger',
      'The two girls have had a strong __ for years.|friendship|tiredness|boredom',
    ], whys: [
      'Speaking to a big group can be scary, so it takes courage.',
      'Learning slowly and trying again takes patience.',
      'Rain ends the worry of a dry summer, and that feeling is relief.',
      'Seeing a castle in a box means using your imagination.',
      'Being close for years is called friendship.',
    ] },
  ],
};
