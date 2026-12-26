import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Adjectives */
export const ADJECTIVES: BankSkill = {
  id: 'adjectives',
  help: { title: 'Adjectives describe nouns', steps: ['An adjective tells what a person, a place or a thing is like.', 'Find the noun, then ask: what is it like?'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of the word red in a red ball.', lines: [
      'What does an adjective do?|describes a noun|names a thing|joins two words',
      '“a red ball” Which word is the adjective?|red|ball|a',
      '“a sleepy cat” Which word is the adjective?|sleepy|cat|a',
      'Which question does an adjective answer?|What is it like?|What did it do?',
      'What sort of word does an adjective describe?|a noun|a verb',
    ], whys: [
      'An adjective tells what something is like.',
      '“red” tells what the ball is like.',
      '“sleepy” tells what the cat is like.',
      'An adjective describes, so it tells what something is like.',
      'Adjectives describe people, places and things, and those are nouns.',
    ] },
    { id: 'find', ask: 'Which word is an adjective?', tip: 'Find the thing first. Which word tells what it is like?', lines: [
      '“I patted the soft kitten.”|soft|patted|kitten',
      '“The tall man waved.”|tall|man|waved',
      '“We ate sticky buns.”|sticky|ate|buns',
      '“A noisy truck went past.”|noisy|truck|went',
      '“She wore a blue jersey.”|blue|wore|jersey',
    ], whys: [
      '“soft” tells what the kitten is like.',
      '“tall” tells what the man is like.',
      '“sticky” tells what the buns are like.',
      '“noisy” tells what the truck is like.',
      '“blue” tells what the jersey is like.',
    ] },
    { id: 'after-is', ask: 'Which word is an adjective?', tip: 'An adjective can come after the noun. What is it like?', lines: [
      '“The soup was hot.”|hot|soup|was',
      '“My shoes are dirty.”|dirty|shoes|are',
      '“The baby is happy.”|happy|baby|is',
      '“The road was bumpy.”|bumpy|road|was',
      '“These chips are salty.”|salty|chips|are',
    ], whys: [
      '“hot” tells what the soup was like.',
      '“dirty” tells what the shoes are like.',
      '“happy” tells how the baby feels.',
      '“bumpy” tells what the road was like.',
      '“salty” tells what the chips are like.',
    ] },
    { id: 'which-noun', ask: '', tip: 'Ask what is like that.', lines: [
      '“The spider has long legs.” Which noun does “long” describe?|legs|spider',
      '“The boy had a heavy bag.” Which noun does “heavy” describe?|bag|boy',
      '“The angry goose chased the car.” Which noun does “angry” describe?|goose|car',
      '“Mum made a warm drink.” Which noun does “warm” describe?|drink|Mum',
      '“The girl found a shiny coin.” Which noun does “shiny” describe?|coin|girl',
    ], whys: [
      'The legs are long.',
      'The bag is heavy.',
      'The goose is angry.',
      'The drink is warm.',
      'The coin is shiny.',
    ] },
    { id: 'pick', ask: '', tip: 'Which one tells what something is like?', lines: [
      'Which word is an adjective?|tiny|mouse|squeaked',
      'Which word is an adjective for a lemon?|sour|peel|squeezed',
      'Which word is an adjective for a pillow?|fluffy|bed|slept',
      'Which word is an adjective for a giant?|huge|castle|stomped',
      'Which word is an adjective for the sea?|wavy|boat|sailed',
    ], whys: [
      '“tiny” tells what something is like. A mouse is a thing.',
      '“sour” tells what a lemon is like.',
      '“fluffy” tells what a pillow is like.',
      '“huge” tells what a giant is like.',
      '“wavy” tells what the sea is like.',
    ] },
    { id: 'gap', ask: 'Which adjective fits?', tip: 'You need a word that tells what it is like.', lines: [
      'The __ ice made my hands numb.|cold|melt|glove',
      'A __ elephant blocked the road.|big|sat|trunk',
      'I dried off with a __ towel.|dry|sang|tree',
      'The __ clown made us laugh.|funny|nose|laughed',
      'Be careful with that __ knife.|sharp|cut|fork',
    ], whys: [
      '“cold” tells what the ice is like.',
      '“big” tells what the elephant is like.',
      '“dry” tells what the towel is like.',
      '“funny” tells what the clown is like.',
      '“sharp” tells what the knife is like.',
    ] },
    { id: 'has-one', ask: '', tip: 'Look for a word that tells what something is like.', lines: [
      'Which one has an adjective?|a green frog|a frog and a bird|the frog jumped',
      'Which one has an adjective?|the old house|the house and shed|we saw the house',
      'Which one has an adjective?|a new bike|a bike and a helmet|I rode the bike',
      'Which one has an adjective?|a loud drum|a drum and a flute|Eli hit the drum',
      'Which one has an adjective?|sweet plums|plums and pears|we picked plums',
    ], whys: [
      '“green” tells what the frog is like.',
      '“old” tells what the house is like.',
      '“new” tells what the bike is like.',
      '“loud” tells what the drum is like.',
      '“sweet” tells what the plums are like.',
    ] },
    { id: 'job', ask: '', tip: 'Does it name something, tell what someone did, or tell what something is like?', lines: [
      '“The brave girl jumped.” What is “brave”?|an adjective|a noun|a verb',
      '“The brave girl jumped.” What is “girl”?|a noun|an adjective|a verb',
      '“The brave girl jumped.” What is “jumped”?|a verb|an adjective|a noun',
      '“A rusty gate creaked.” What is “rusty”?|an adjective|a noun|a verb',
      '“The wet dog shivered.” What is “wet”?|an adjective|a noun|a verb',
    ], whys: [
      '“brave” tells what the girl is like.',
      '“girl” names a person.',
      '“jumped” tells what the girl did.',
      '“rusty” tells what the gate is like.',
      '“wet” tells what the dog is like.',
    ] },
  ],
};
