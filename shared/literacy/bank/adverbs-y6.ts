import type { BankSkill } from './bank';

/** NZC English 2026 p. 69: Adverbs: how, when, where and how much */
export const ADVERBS_Y6: BankSkill = {
  id: 'adverbs-y6',
  help: { title: 'What adverbs tell you', steps: ['How? When? How often? Where? How much?', 'An adverb can add to a verb, an adjective or another adverb.', 'Not every adverb ends in “ly”.'] },
  types: [
    { id: 'when', ask: '', tip: 'Look for the word about time.', lines: [
      '“Yesterday, we swam slowly.” Which adverb tells you when?|Yesterday|slowly',
      '“I will gladly help you later.” Which adverb tells you when?|later|gladly',
      '“The parcel finally came here.” Which adverb tells you when?|finally|here',
      '“We quickly packed and left soon.” Which adverb tells you when?|soon|quickly',
      '“Now stand quietly.” Which adverb tells you when?|Now|quietly',
    ], whys: [
      '“Yesterday” is a time. “slowly” tells how.',
      '“later” is a time. “gladly” tells how.',
      '“finally” means at last. “here” tells where.',
      '“soon” means in a short time. “quickly” tells how.',
      '“Now” is a time. “quietly” tells how.',
    ] },
    { id: 'where', ask: '', tip: 'Look for the word about a place or a direction.', lines: [
      '“The children happily played outside.” Which adverb tells you where?|outside|happily',
      '“Come here now.” Which adverb tells you where?|here|now',
      '“We looked everywhere yesterday.” Which adverb tells you where?|everywhere|yesterday',
      '“She slowly walked upstairs.” Which adverb tells you where?|upstairs|slowly',
      '“Soon the bird flew away.” Which adverb tells you where?|away|Soon',
    ], whys: [
      '“outside” is a place. “happily” tells how.',
      '“here” is a place. “now” tells when.',
      '“everywhere” means in every place. “yesterday” tells when.',
      '“upstairs” is a place. “slowly” tells how.',
      '“away” is a direction. “Soon” tells when.',
    ] },
    { id: 'how-much', ask: '', tip: 'Look for the word that makes another word stronger or weaker.', lines: [
      '“The very old ferry left late.” Which adverb tells you how old?|very|ferry|late',
      '“I am almost ready now.” Which adverb tells you how ready?|almost|now',
      '“The soup is too hot today.” Which adverb tells you how hot?|too|today',
      '“Yesterday the path was quite steep.” Which adverb tells you how steep?|quite|Yesterday',
      '“She was extremely brave yesterday.” Which adverb tells you how brave?|extremely|yesterday',
    ], whys: [
      '“very” makes “old” stronger.',
      '“almost” means not quite.',
      '“too” means more than it should be.',
      '“quite” tells the amount. “Yesterday” tells when.',
      '“extremely” means very, very.',
    ] },
    { id: 'how-often', ask: 'Which adverb tells how often?', tip: 'Look for a word like always, never or sometimes.', lines: [
      '“We often play outside.”|often|outside',
      '“He rarely speaks loudly.”|rarely|loudly',
      '“Sometimes the lift stops here.”|Sometimes|here',
      '“They never argue now.”|never|now',
      '“I usually wake early.”|usually|early',
    ], whys: [
      '“often” means many times. “outside” tells where.',
      '“rarely” means not many times. “loudly” tells how.',
      '“Sometimes” means now and then. “here” tells where.',
      '“never” means not at any time. “now” tells when.',
      '“usually” means most times. “early” tells when.',
    ] },
    { id: 'adds-to', ask: '', tip: 'Ask which word it makes stronger, weaker or clearer.', lines: [
      '“The river is really deep.” Which word does “really” add to?|deep|river',
      '“The snail moved very slowly.” Which word does “very” add to?|slowly|moved',
      '“The crowd cheered wildly.” Which word does “wildly” add to?|cheered|crowd',
      '“That is a truly strange hat.” Which word does “truly” add to?|strange|hat',
      '“You sang so well.” Which word does “so” add to?|well|sang',
    ], whys: [
      'It tells how deep, and “deep” is an adjective.',
      'It tells how slowly, and “slowly” is an adverb.',
      'It tells how they cheered, and “cheered” is a verb.',
      'It tells how strange, and “strange” is an adjective.',
      'It tells how well, and “well” is an adverb.',
    ] },
    { id: 'no-ly', ask: '', tip: 'Not every adverb ends in “ly”. Which word tells more about the verb?', lines: [
      '“Ari ran fast.” What is “fast” here?|an adverb|an adjective|a verb',
      '“The team trained hard.” Which word is an adverb?|hard|team|trained',
      '“The guests arrived late.” Which word is an adverb?|late|guests|arrived',
      '“She plays the piano well.” Which word is an adverb?|well|plays|piano',
      '“The kite rose high.” Which word is an adverb?|high|kite|rose',
    ], whys: [
      '“fast” tells how Ari ran.',
      '“hard” tells how the team trained.',
      '“late” tells when they arrived.',
      '“well” tells how she plays.',
      '“high” tells where the kite rose to.',
    ] },
    { id: 'form-gap', ask: 'Which word fits?', tip: 'Does the gap describe a noun, or add to a verb or an adjective?', lines: [
      'The road is __ narrow.|dangerously|dangerous|danger',
      'He plays the drums __.|well|good|goodness',
      'The bridge was __ damaged.|badly|bad|badness',
      'They won the game __.|easily|easy|easiness',
      'The room fell __ quiet.|strangely|strange|stranger',
    ], whys: [
      'It adds to the adjective “narrow”, so it is an adverb.',
      'It tells how he plays, so it is an adverb.',
      'It tells how damaged it was, so it is an adverb.',
      'It tells how they won, so it is an adverb.',
      'It adds to the adjective “quiet”, so it is an adverb.',
    ] },
    { id: 'which-question', ask: 'Which question does the adverb answer?', tip: 'Swap the adverb for each question word.', lines: [
      '“Leave your boots there.” The adverb is “there”.|Where?|When?|How?',
      '“We leave tomorrow.” The adverb is “tomorrow”.|When?|Where?|How?',
      '“The cat stretched lazily.” The adverb is “lazily”.|How?|When?|Where?',
      '“The jar is nearly full.” The adverb is “nearly”.|How much?|When?|Where?',
      '“The ball rolled downhill.” The adverb is “downhill”.|Where?|When?|How much?',
    ], whys: [
      '“there” is a place.',
      '“tomorrow” is a time.',
      '“lazily” is the way the cat stretched.',
      '“nearly” tells how full the jar is.',
      '“downhill” is a direction.',
    ] },
  ],
};
