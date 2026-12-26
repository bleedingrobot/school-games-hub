import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: Nouns and adjectives after “is” */
export const AFTER_IS: BankSkill = {
  id: 'after-is',
  help: { title: 'What comes after a linking verb', steps: ['A linking verb, like is, seems or became, joins the subject to a word about it.', 'If that word names the subject, it is a predicate noun.', 'If it describes the subject, it is a predicate adjective.'] },
  types: [
    { id: 'linking-verb', ask: 'Which word is the linking verb?', tip: 'Swap in “is” or “was”. Does it still make sense?', lines: [
      '“Tama became captain.”|became|Tama|captain',
      '“The milk smells sour.”|smells|milk|sour',
      '“Those hills look purple.”|look|hills|purple',
      '“The crowd grew restless.”|grew|crowd|restless',
      '“My fingers felt numb.”|felt|fingers|numb',
    ], whys: [
      'You could say Tama was captain, so “became” links the two.',
      'You could say the milk is sour, so “smells” links the two.',
      'You could say the hills are purple, so “look” links the two.',
      'You could say the crowd was restless, so “grew” links the two.',
      'You could say my fingers were numb, so “felt” links the two.',
    ] },
    { id: 'adjective-or-noun', ask: '', tip: 'Does the word name the subject, or describe it?', lines: [
      '“The water looks cold.” What is “cold” here?|a predicate adjective|a predicate noun|a linking verb',
      '“My aunty is a pilot.” What is “pilot” here?|a predicate noun|a predicate adjective|a linking verb',
      '“The path became slippery.” What is “slippery” here?|a predicate adjective|a predicate noun|a linking verb',
      '“Whales are mammals.” What is “mammals” here?|a predicate noun|a predicate adjective|a linking verb',
      '“The judges were fair.” What is “fair” here?|a predicate adjective|a predicate noun|a linking verb',
    ], whys: [
      '“cold” describes the water, after the linking verb “looks”.',
      '“pilot” names who the aunty is.',
      '“slippery” describes the path, after the linking verb “became”.',
      '“mammals” names what whales are.',
      '“fair” describes the judges.',
    ] },
    { id: 'find-adjective', ask: 'Which word is the predicate adjective?', tip: 'Find the linking verb, then the word after it that describes the subject.', lines: [
      '“The small room was silent.”|silent|small|room',
      '“Our new puppy seems clever.”|clever|new|puppy',
      '“The green mango tasted bitter.”|bitter|green|mango',
      '“That long speech was dull.”|dull|long|speech',
      '“The tired hikers felt proud.”|proud|tired|hikers',
    ], whys: [
      '“silent” comes after “was”. “small” sits in front of its noun.',
      '“clever” comes after “seems”. “new” sits in front of its noun.',
      '“bitter” comes after “tasted”. “green” sits in front of its noun.',
      '“dull” comes after “was”. “long” sits in front of its noun.',
      '“proud” comes after “felt”. “tired” sits in front of its noun.',
    ] },
    { id: 'find-noun', ask: 'Which word is the predicate noun?', tip: 'Find the linking verb, then the noun after it that names the subject.', lines: [
      '“Mia is our best goalie.”|goalie|best|Mia',
      '“That bird was a rare falcon.”|falcon|rare|bird',
      '“Her brother became a chef.”|chef|brother|became',
      '“Honesty is a great strength.”|strength|great|Honesty',
      '“The winner was my cousin.”|cousin|winner|was',
    ], whys: [
      '“goalie” names who Mia is. “best” only describes the goalie.',
      '“falcon” names what the bird was.',
      '“chef” names what the brother became.',
      '“strength” names what honesty is.',
      '“cousin” names who the winner was.',
    ] },
    { id: 'which-word-form', ask: 'Which word fits?', tip: 'Does the word tell what the subject is like, or how something is done?', lines: [
      'The soup smells __.|delicious|deliciously',
      'The violin sounds __.|beautiful|beautifully',
      'Rua seemed __ about the news.|angry|angrily',
      'The blanket feels __.|soft|softly',
      'The sea looks __ today.|calm|calmly',
    ], whys: [
      'It describes the soup, so it needs the adjective.',
      'It describes the violin, so it needs the adjective.',
      'It describes Rua, so it needs the adjective.',
      'It describes the blanket, so it needs the adjective.',
      'It describes the sea, so it needs the adjective.',
    ] },
    { id: 'link-or-action', ask: '', tip: 'Swap in “is” or “was”. If it still makes sense, the verb is linking. If not, it is an action.', lines: [
      'In which one is “tasted” a linking verb?|The pie tasted sweet.|Ana tasted the pie.',
      'In which one is “felt” a linking verb?|Sam felt tired.|Sam felt the wall.',
      'In which one is “looked” an action verb?|Lily looked at the map.|Lily looked worried.',
      'In which one is “grew” an action verb?|Koro grew beans.|Koro grew sleepy.',
      'In which one is “smelled” a linking verb?|The bin smelled awful.|The dog smelled the bin.',
    ], whys: [
      'The pie was sweet. In the other one, Ana does an action.',
      'Sam was tired. In the other one, Sam touches the wall.',
      'Looking at a map is an action. The other one means Lily was worried.',
      'Growing beans is an action. The other one means Koro was sleepy.',
      'The bin was awful. In the other one, the dog does an action.',
    ] },
    { id: 'about-whom', ask: '', tip: 'The word after a linking verb tells about the subject.', lines: [
      '“The boy beside the horses was nervous.” Who or what was nervous?|the boy|the horses',
      '“The box of old tools is heavy.” What is heavy?|the box|the old tools',
      '“The smell from the drains was foul.” What was foul?|the smell|the drains',
      '“The owner of the dogs is a vet.” Who is a vet?|the owner|the dogs',
      '“The road through the hills is icy.” What is icy?|the road|the hills',
    ], whys: [
      'The subject is “The boy”. “beside the horses” only tells where he was.',
      'The subject is “The box”, and “is” links it to “heavy”.',
      'The subject is “The smell”, and “was” links it to “foul”.',
      'The subject is “The owner”, and “vet” names that person.',
      'The subject is “The road”, and “is” links it to “icy”.',
    ] },
    { id: 'which-sentence', ask: '', tip: 'Find the linking verb. Does the next part name the subject or describe it?', lines: [
      'Which one has a predicate noun?|My uncle is a builder.|My uncle is tall.|My uncle builds sheds.',
      'Which one has a predicate adjective?|The lake is shallow.|The lake is a reserve.|The lake froze over.',
      'Which one has a predicate noun?|Kai became the leader.|Kai became bored.|Kai led the group.',
      'Which one has a predicate adjective?|The bread was stale.|The bread was a gift.|We sliced the bread.',
      'Which one has a predicate adjective?|The old gate seems loose.|The old gate has a lock.|We fixed the old gate.',
    ], whys: [
      '“builder” names what my uncle is.',
      '“shallow” describes the lake.',
      '“leader” names what Kai became.',
      '“stale” describes the bread.',
      '“loose” describes the gate, after the linking verb “seems”.',
    ] },
  ],
};
