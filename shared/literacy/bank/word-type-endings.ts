import type { BankSkill } from './bank';

/** NZC English 2026 p. 67: Endings that change the word type */
export const WORD_TYPE_ENDINGS: BankSkill = {
  id: 'word-type-endings',
  help: { title: 'The ending gives a clue', steps: ['A new ending can turn one word type into another.', '“er”, “ment” and “ness” often make nouns.', '“ful” and “ous” often make adjectives. “ly” often makes adverbs.'] },
  types: [
    { id: 'verb-to-person', ask: 'Which word is a noun for a person?', tip: 'Who does this? Look for the ending that makes a person.', lines: [
      '“teach” is a verb.|teacher|taught|teaches',
      '“farm” is a verb here.|farmer|farmed|farming',
      '“act” is a verb here.|actor|acted|active',
      '“invent” is a verb.|inventor|invented|inventive',
      '“drive” is a verb.|driver|drove|driven',
    ], whys: [
      'The ending turns teach into the person who does it.',
      'The ending turns farm into the person who does it.',
      'The ending “or” turns act into the person who does it.',
      'The ending “or” turns invent into the person who does it.',
      'The ending turns drive into the person who does it.',
    ] },
    { id: 'verb-to-noun', ask: 'Which word is a noun?', tip: 'Try “the” in front, or “a lot of”. Which one names a thing?', lines: [
      '“agree” is a verb.|agreement|agreed|agrees',
      '“decide” is a verb.|decision|decided|decides',
      '“move” is a verb here.|movement|moved|movable',
      '“collect” is a verb.|collection|collected|collects',
      '“enjoy” is a verb.|enjoyment|enjoyed|enjoyable',
    ], whys: [
      'An agreement is what you have when people agree.',
      'A decision is what you make when you decide.',
      'The ending “ment” makes a noun.',
      'A collection is what you have when you collect things.',
      'The ending “ment” makes a noun.',
    ] },
    { id: 'adjective-to-noun', ask: 'Which word is a noun?', tip: 'Which one names the feeling or the quality?', lines: [
      '“kind” is an adjective here.|kindness|kindly|kinder',
      '“sad” is an adjective.|sadness|sadly|saddest',
      '“dark” is an adjective here.|darkness|darkly|darker',
      '“honest” is an adjective.|honesty|honestly|dishonest',
      '“able” is an adjective.|ability|ably|unable',
    ], whys: [
      'The ending “ness” makes a noun.',
      'The ending “ness” makes a noun.',
      'The ending “ness” makes a noun.',
      'Honesty is the name of the quality.',
      'An ability is something you are able to do.',
    ] },
    { id: 'noun-to-adjective', ask: 'Which word is an adjective?', tip: 'Which one could describe a noun? Try it in front of “day” or “thing”.', lines: [
      '“danger” is a noun.|dangerous|dangers|dangerously',
      '“rain” is a noun here.|rainy|rained|rains',
      '“beauty” is a noun.|beautiful|beautifully|beauties',
      '“fame” is a noun.|famous|famously|fames',
      '“wool” is a noun.|woolly|wools|woolliness',
    ], whys: [
      'The ending “ous” makes an adjective, as in a dangerous road.',
      'The ending “y” makes an adjective, as in a rainy day.',
      'The ending “ful” makes an adjective, as in a beautiful view.',
      'The ending “ous” makes an adjective, as in a famous singer.',
      'The ending “y” makes an adjective, as in a woolly hat.',
    ] },
    { id: 'adjective-to-adverb', ask: 'Which word is an adverb?', tip: 'Which one could tell how something is done?', lines: [
      '“careful” is an adjective.|carefully|careless|cares',
      '“easy” is an adjective.|easily|ease|easier',
      '“quiet” is an adjective here.|quietly|quietness|quieten',
      '“polite” is an adjective.|politely|politeness|impolite',
      '“lazy” is an adjective.|lazily|laziness|lazier',
    ], whys: [
      'The ending “ly” makes an adverb, as in walk carefully.',
      'The y changes to i before “ly”, as in win easily.',
      'The ending “ly” makes an adverb, as in sit quietly.',
      'The ending “ly” makes an adverb, as in ask politely.',
      'The y changes to i before “ly”, as in stretch lazily.',
    ] },
    { id: 'type-now', ask: '', tip: 'Look at the ending. Then try the word in a sentence.', lines: [
      '“help” + “ful” makes “helpful”. What is “helpful”?|an adjective|an adverb|a verb',
      '“weak” + “ness” makes “weakness”. What is “weakness”?|a noun|an adjective|an adverb',
      '“loud” + “ly” makes “loudly”. What is “loudly”?|an adverb|a noun|an adjective',
      '“pay” + “ment” makes “payment”. What is “payment”?|a noun|a verb|an adjective',
      '“wind” + “y” makes “windy”. What is “windy”?|an adjective|an adverb|a verb',
    ], whys: [
      'It can describe a noun, as in a helpful friend.',
      'It names a thing, as in one weakness.',
      'It tells how, as in sing loudly.',
      'It names a thing, as in the last payment.',
      'It can describe a noun, as in a windy hill.',
    ] },
    { id: 'fits', ask: 'Which word fits?', tip: 'Work out what the gap needs: a noun, an adjective or an adverb.', lines: [
      'We admired the __ of the singer.|skill|skilful|skilfully',
      'The storm caused a lot of __.|damage|damaged|damagingly',
      'It was a __ mistake.|foolish|foolishly|foolishness',
      'The nurse spoke __ to the child.|calmly|calmness|calming',
      'Her __ helped her keep trying.|bravery|brave|bravely',
    ], whys: [
      '“the” needs a noun after it here.',
      '“a lot of” needs a noun here.',
      'The word describes the noun “mistake”, so it is an adjective.',
      'The word tells how the nurse spoke, so it is an adverb.',
      '“Her” needs a noun after it here.',
    ] },
    { id: 'into-verb', ask: 'Which word is a verb?', tip: 'Which one could you do? Try “to” in front.', lines: [
      '“strength” is a noun.|strengthen|strong|strongly',
      '“short” is an adjective here.|shorten|shortly|shortness',
      '“simple” is an adjective.|simplify|simply|simplicity',
      '“apology” is a noun.|apologise|apologetic|apologies',
      '“deep” is an adjective.|deepen|deeply|depth',
    ], whys: [
      'To strengthen something is to make it strong.',
      'To shorten something is to make it short.',
      'To simplify something is to make it simple.',
      'To apologise is to say sorry.',
      'To deepen something is to make it deep.',
    ] },
  ],
};
