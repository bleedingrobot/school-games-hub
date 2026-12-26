import type { BankSkill } from './bank';

/** NZC English 2026 p. 47: Nouns and verbs */
export const NOUNS_VERBS: BankSkill = {
  id: 'nouns-verbs',
  help: { title: 'Noun and verb', steps: ['A noun is a naming word: a person, a place or a thing.', 'A verb is a doing word: it tells what someone does.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of dog and run. One is a noun and one is a verb.', lines: [
      'What is a noun?|a naming word|a doing word|a joining word',
      'What is a verb?|a doing word|a naming word|a joining word',
      'What can a noun name?|a person, place or thing|how something is done',
      'Which word tells you what someone does?|a verb|a noun',
      'Which word names a thing you can see, like a chair?|a noun|a verb',
    ], whys: [
      'A noun names a person, a place or a thing.',
      'A verb tells what someone does.',
      'Nouns are naming words, like nana, beach and ball.',
      'Verbs are doing words, like jump and eat.',
      'A chair is a thing, and a noun names a thing.',
    ] },
    { id: 'find-noun', ask: 'Which word is a noun?', tip: 'Look for a person, an animal, a place or a thing.', lines: [
      '“The bird sang loudly.”|bird|sang|loudly',
      '“Mia climbed up the ladder.”|ladder|climbed|up',
      '“We went to the beach.”|beach|went|to',
      '“They ate the pizza.”|pizza|ate|the',
      '“The nurse is kind.”|nurse|kind|is',
    ], whys: [
      '“bird” names an animal.',
      '“ladder” names a thing.',
      '“beach” names a place.',
      '“pizza” names a thing.',
      '“nurse” names a person.',
    ] },
    { id: 'find-verb', ask: 'Which word is a verb?', tip: 'Ask what someone does or did.', lines: [
      '“The girl kicked the ball.”|kicked|girl|ball',
      '“Dad cooked the eggs.”|cooked|Dad|eggs',
      '“A kiwi digs in the mud.”|digs|kiwi|mud',
      '“The horse ate the grass.”|ate|horse|grass',
      '“Our team won the game.”|won|team|game',
    ], whys: [
      '“kicked” tells what the girl did.',
      '“cooked” tells what Dad did.',
      '“digs” tells what the kiwi does.',
      '“ate” tells what the horse did.',
      '“won” tells what the team did.',
    ] },
    { id: 'pick-noun', ask: '', tip: 'Which one is a person, a place or a thing?', lines: [
      'Which word is a noun?|pencil|wrote|happy',
      'Which word is a noun for a place?|library|quiet|reads',
      'Which word is a noun for a person?|farmer|muddy|grew',
      'Which word is a noun for an animal?|sheep|woolly|ate',
      'Which word is a noun for something you eat?|sandwich|chewed|yummy',
    ], whys: [
      'A pencil is a thing.',
      'A library is a place.',
      'A farmer is a person.',
      'A sheep is an animal.',
      'A sandwich is a thing you eat.',
    ] },
    { id: 'pick-verb', ask: '', tip: 'Which one could someone do?', lines: [
      'Which word is a verb?|throw|ball|round',
      'Which word is a verb for moving fast?|run|leg|fast',
      'Which word is a verb for using a pencil?|write|paper|neat',
      'Which word is a verb for using your ears?|listen|ear|noisy',
      'Which word is a verb for making food?|bake|oven|tasty',
    ], whys: [
      'You can throw. It is something you do.',
      'You can run. “fast” tells how you do it.',
      'You can write. Paper is a thing.',
      'You can listen. An ear is a thing.',
      'You can bake. An oven is a thing.',
    ] },
    { id: 'which-is-it', ask: '', tip: 'Does it name something, or tell what someone does?', lines: [
      '“The shark swam away.” What is “shark”?|a noun|a verb',
      '“The shark swam away.” What is “swam”?|a verb|a noun',
      '“Lina drew a map.” What is “map”?|a noun|a verb',
      '“Lina drew a map.” What is “drew”?|a verb|a noun',
      '“The clown fell over.” What is “clown”?|a noun|a verb',
    ], whys: [
      '“shark” names an animal.',
      '“swam” tells what the shark did.',
      '“map” names a thing.',
      '“drew” tells what Lina did.',
      '“clown” names a person.',
    ] },
    { id: 'noun-gap', ask: 'Which noun fits?', tip: 'You need a word that names something.', lines: [
      'The __ is in the pond.|frog|jumped|green',
      'Put your __ on your head.|hat|wear|warm',
      'The __ helped me read.|teacher|taught|kind',
      'We got on the __.|bus|drove|big',
      'I sleep in a __.|bed|slept|soft',
    ], whys: [
      '“frog” names an animal that can be in a pond.',
      '“hat” names a thing you wear on your head.',
      '“teacher” names a person.',
      '“bus” names a thing you get on.',
      '“bed” names a thing you sleep in.',
    ] },
    { id: 'verb-gap', ask: 'Which verb fits?', tip: 'You need a word that tells what someone did.', lines: [
      'The monkey __ the tree.|climbed|branch|tall',
      'Nan __ me a story.|told|book|long',
      'The dog __ a hole.|dug|bone|deep',
      'We __ our hands.|washed|fingers|soapy',
      'Sam __ the window.|broke|glass|loud',
    ], whys: [
      '“climbed” tells what the monkey did.',
      '“told” tells what Nan did.',
      '“dug” tells what the dog did.',
      '“washed” tells what we did.',
      '“broke” tells what Sam did.',
    ] },
  ],
};
