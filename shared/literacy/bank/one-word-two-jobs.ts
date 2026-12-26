import type { BankSkill } from './bank';

/** NZC English 2026 p. 67: One word, two jobs */
export const ONE_WORD_TWO_JOBS: BankSkill = {
  id: 'one-word-two-jobs',
  help: { title: 'Look at the job, not just the word', steps: ['Many words can be more than one part of speech.', 'Naming something: a noun. Doing or being: a verb.', 'Describing a noun: an adjective. Telling how or when: an adverb.'] },
  types: [
    { id: 'noun-or-verb', ask: 'What is the word doing here?', tip: 'If “a” or “the” is just before it, it may be a noun.', lines: [
      '“We went for a walk.” Look at “walk”.|a noun|a verb',
      '“I water the plants.” Look at “water”.|a verb|a noun',
      '“The play starts at six.” Look at “play”.|a noun|a verb',
      '“They fish off the wharf.” Look at “fish”.|a verb|a noun',
      '“Dad needs a rest.” Look at “rest”.|a noun|a verb',
    ], whys: [
      'A walk is the name of a thing we went for.',
      '“water” is what I do to the plants.',
      'The play is a show, so it names a thing.',
      '“fish” is what they do.',
      'A rest is the name of what Dad needs.',
    ] },
    { id: 'noun-or-adjective', ask: 'What is the word doing here?', tip: 'Does it describe the word after it, or does it name something?', lines: [
      '“She wore an orange scarf.” Look at “orange”.|an adjective|a noun',
      '“She peeled an orange.” Look at “orange”.|a noun|an adjective',
      '“The cold water made me gasp.” Look at “cold”.|an adjective|a noun',
      '“I caught a cold.” Look at “cold”.|a noun|an adjective',
      '“We had a light lunch.” Look at “light”.|an adjective|a noun',
    ], whys: [
      '“orange” describes the scarf.',
      'The orange is the fruit she peeled.',
      '“cold” describes the water.',
      'A cold is an illness, so it names a thing.',
      '“light” describes the lunch.',
    ] },
    { id: 'verb-or-adjective', ask: 'What is the word doing here?', tip: 'Does it say what someone does, or what something is like?', lines: [
      '“Please open the window.” Look at “open”.|a verb|an adjective',
      '“An open gate let the sheep out.” Look at “open”.|an adjective|a verb',
      '“I clean my teeth twice a day.” Look at “clean”.|a verb|an adjective',
      '“Put on a clean shirt.” Look at “clean”.|an adjective|a verb',
      '“We dry the dishes.” Look at “dry”.|a verb|an adjective',
    ], whys: [
      '“open” is what to do to the window.',
      '“open” describes the gate.',
      '“clean” is what I do to my teeth.',
      '“clean” describes the shirt.',
      '“dry” is what we do to the dishes.',
    ] },
    { id: 'adjective-or-adverb', ask: 'What is the word doing here?', tip: 'Does it describe a noun, or tell more about the verb?', lines: [
      '“It was a hard test.” Look at “hard”.|an adjective|an adverb',
      '“The team worked hard.” Look at “hard”.|an adverb|an adjective',
      '“A fast car passed us.” Look at “fast”.|an adjective|an adverb',
      '“Lola can run fast.” Look at “fast”.|an adverb|an adjective',
      '“We caught an early train.” Look at “early”.|an adjective|an adverb',
    ], whys: [
      '“hard” describes the test.',
      '“hard” tells how the team worked.',
      '“fast” describes the car.',
      '“fast” tells how Lola can run.',
      '“early” describes the train.',
    ] },
    { id: 'which-noun', ask: '', tip: 'In which one does the word name a thing?', lines: [
      'Which one uses “park” as a noun?|We played in the park.|Park the car here.|Mum can park the van.',
      'Which one uses “dance” as a noun?|The dance was long.|They dance every day.|Dance with me!',
      'Which one uses “paint” as a noun?|The paint is wet.|I paint on Sundays.|Paint the fence red.',
      'Which one uses “cook” as a noun?|The cook made soup.|I cook on Fridays.|Cook the rice first.',
      'Which one uses “watch” as a noun?|My watch has stopped.|We watch the birds.|Watch your step.',
    ], whys: [
      'The park is a place we played in.',
      '“The dance” is the name of a thing.',
      '“The paint” is the name of a thing.',
      'The cook is a person.',
      'A watch is a thing you wear.',
    ] },
    { id: 'which-verb', ask: '', tip: 'In which one is somebody doing it?', lines: [
      'Which one uses “plant” as a verb?|We plant trees in winter.|That plant needs water.|The plant has grown.',
      'Which one uses “hand” as a verb?|Please hand me the cup.|My hand is sore.|Hold my hand.',
      'Which one uses “colour” as a verb?|Colour the sky blue.|Blue is a nice colour.|What colour is it?',
      'Which one uses “phone” as a verb?|I will phone Nan.|My phone is flat.|Where is the phone?',
      'Which one uses “post” as a verb?|Can you post this letter?|The post is late today.|The fence post fell.',
    ], whys: [
      '“plant” is what we do.',
      'To hand something is to pass it.',
      '“Colour” is what to do to the sky.',
      '“phone” is what I will do.',
      '“post” is what to do with the letter.',
    ] },
    { id: 'which-adjective', ask: '', tip: 'In which one does the word describe a noun?', lines: [
      'Which one uses “light” as an adjective?|My bag is light.|Turn on the light.|Please light the fire.',
      'Which one uses “warm” as an adjective?|The bread is warm.|Warm the milk first.|We warm our hands.',
      'Which one uses “empty” as an adjective?|An empty tin rolled past.|Empty the bin, please.|I empty my bag.',
      'Which one uses “kind” as an adjective?|A kind man helped us.|What kind of bird is it?|I like this kind best.',
      'Which one uses “flat” as an adjective?|The tyre is flat.|Her flat has two rooms.|I rent a flat.',
    ], whys: [
      '“light” describes the bag.',
      '“warm” describes the bread.',
      '“empty” describes the tin.',
      '“kind” describes the man.',
      '“flat” describes the tyre.',
    ] },
    { id: 'same-word', ask: '', tip: 'Try “a” in front, then “I can”. Which word works both ways?', lines: [
      'Which word can be a noun and a verb?|dream|sing|pillow',
      'Which word can be a noun and a verb?|joke|bring|music',
      'Which word can be a noun and a verb?|swim|arrive|river',
      'Which word can be a noun and a verb?|hug|forget|sister',
      'Which word can be a noun and a verb?|sneeze|write|teacher',
    ], whys: [
      'I had a dream, and I dream about flying.',
      'He told a joke, and we joke around.',
      'We went for a swim, and I swim every day.',
      'Give me a hug, and I will hug you.',
      'That was a loud sneeze, and I sneeze a lot.',
    ] },
  ],
};
