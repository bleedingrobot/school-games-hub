import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: The job a word does */
export const WORD_JOBS: BankSkill = {
  id: 'word-jobs',
  help: { title: 'Ask what each word is doing', steps: ['Find the action word.', 'Ask who did it, what it was done to, and what other words add.', 'A gerund is an “ing” word that names an activity, so it is a noun.'] },
  types: [
    { id: 'who-got', ask: 'Who got something?', tip: 'Find who did it, then who it was done for or sent to.', lines: [
      '“Mia gave Ben a book.”|Ben|Mia',
      '“Aroha sent Leo a postcard.”|Leo|Aroha',
      '“Sione was handed the ball by Ana.”|Sione|Ana',
      '“Priya baked her koro a cake.”|her koro|Priya',
      '“Hana was sent a letter by Tama.”|Hana|Tama',
    ], whys: [
      'Mia gave the book, and it went to Ben.',
      'Aroha sent the card, and it went to Leo.',
      'Ana did the handing, and Sione got the ball.',
      'Priya did the baking, and the cake was for her koro.',
      'Tama sent the letter, and it went to Hana.',
    ] },
    { id: 'job', ask: 'What job does the ing word do here?', tip: 'Does the “ing” word name an activity, show an action or describe something?', lines: [
      '“Swimming is fun.”|a noun|an adjective|a verb',
      '“The crying baby woke up.”|an adjective|a noun|a verb',
      '“Ben is painting the fence.”|a verb|a noun|an adjective',
      '“I enjoy baking.”|a noun|a verb|an adjective',
      '“We saw a shining star.”|an adjective|a verb|a noun',
    ], whys: [
      '“Swimming” names the activity that is fun, so it is a noun.',
      '“crying” describes the baby, so it is an adjective.',
      '“is painting” shows what Ben is doing, so it is a verb.',
      '“baking” names what is enjoyed, so it is a noun.',
      '“shining” describes the star, so it is an adjective.',
    ], also: { title: 'What the names mean', steps: ['Noun: a naming word for a person, place, thing or activity.', 'Adjective: a word that describes a noun.', 'Verb: a word for doing or being.'] } },
    { id: 'which-gerund', ask: 'Which sentence uses the word as a noun?', tip: 'Try putting “that activity” in place of the “ing” word.', lines: [
      'running|Running keeps me fit.|Tama is running home.|The running water was cold.',
      'singing|I love singing.|The kids are singing.|The singing bird flew off.',
      'reading|Reading helps me relax.|Mum is reading the news.|We were reading all day.',
      'cooking|Dad’s hobby is cooking.|Dad is cooking tea.|Dad was cooking rice.',
      'sailing|We talked about sailing.|The boat is sailing away.|She was sailing home.',
    ], whys: [
      '“Running” names the thing that keeps you fit.',
      '“singing” names what is loved, so it is a noun.',
      '“Reading” names the activity that helps.',
      '“cooking” names Dad’s hobby, so it is a noun.',
      '“sailing” names what was talked about.',
    ] },
    { id: 'find-gerund', ask: 'Which word is a gerund?', tip: 'Which word names a thing you could like or talk about, not what someone is doing right then?', lines: [
      '“Gardening is calming.”|Gardening|calming|is',
      '“Digging left us aching.”|Digging|aching|left',
      '“The smiling girl likes drawing.”|drawing|smiling|likes',
      '“The barking dog hates bathing.”|bathing|barking|hates',
      '“Laughing loudly, Ana praised our acting.”|acting|Laughing|loudly',
    ], whys: [
      '“Gardening” names the activity that is calming.',
      '“Digging” names the activity that left us sore.',
      '“drawing” is what the girl likes. “smiling” describes the girl.',
      '“bathing” is what the dog hates. “barking” describes the dog.',
      '“acting” names the thing that Ana praised.',
    ] },
    { id: 'thing-given', ask: 'What was given, sent or made?', tip: 'Find the thing, not the person who receives it.', lines: [
      '“Mei showed Wiremu a shell.”|a shell|Wiremu|Mei',
      '“Nan knitted Leo a warm hat.”|a warm hat|Leo|Nan',
      '“The coach gave the team new bibs.”|new bibs|the team|The coach',
      '“Ben told his sister a joke.”|a joke|his sister|Ben',
      '“Mum posted Aunty Ana some seeds.”|some seeds|Aunty Ana|Mum',
    ], whys: [
      'The shell is the thing that Mei showed.',
      'The hat is what Nan knitted, and Leo got it.',
      'The bibs are what was given, and the team got them.',
      'The joke is what Ben told.',
      'The seeds are what Mum posted.',
    ] },
    { id: 'doer', ask: 'Who or what does the action?', tip: 'Find the verb, then ask who or what is doing it. The first name is not always it.', lines: [
      '“Behind the shed sat a hedgehog.”|a hedgehog|the shed|Behind',
      '“The kite was chased by Mia.”|Mia|The kite',
      '“Into the room ran Sione.”|Sione|the room',
      '“Ben was splashed by a big wave.”|a big wave|Ben',
      '“Under the bridge swam two ducks.”|two ducks|the bridge',
    ], whys: [
      'The hedgehog is the one that sat.',
      'Mia did the chasing, as “by Mia” shows.',
      'Sione is the one who ran.',
      'The wave did the splashing, as “by a big wave” shows.',
      'The ducks are the ones that swam.',
    ] },
    { id: 'noun-job', ask: 'What job does the gerund do in this sentence?', tip: 'The subject does the verb or is described. The object has the verb done to it.', lines: [
      '“Skating is hard.”|the subject|the object|the verb',
      '“Priya enjoys skating.”|the object|the subject|the verb',
      '“Knitting calms my nan.”|the subject|the object|the verb',
      '“We finished packing.”|the object|the subject|the verb',
      '“Tramping builds strong legs.”|the subject|the object|the verb',
    ], whys: [
      '“Skating” is what is called hard, so it is the subject.',
      'Skating is the thing being enjoyed, so it is the object.',
      '“Knitting” does the calming, so it is the subject.',
      '“packing” is what got finished, so it is the object.',
      '“Tramping” does the building, so it is the subject.',
    ], also: { title: 'What the names mean', steps: ['Subject: who or what does the verb, or is described.', 'Object: who or what the verb is done to.', 'Verb: a word for doing or being.'] } },
    { id: 'word-role', ask: '', tip: 'Read the sentence without that word. What is missing now?', lines: [
      '“Mia sings sweetly.” What does “sweetly” do?|tells how she sings|names a thing|describes Mia’s hair',
      '“The old dog slept.” What does “old” do?|describes the dog|shows an action|joins two ideas',
      '“We sat and waited.” What does “and” do?|joins two actions|names a place|describes the seat',
      '“The keys are under the mat.” What does “under” do?|shows where they are|shows an action|names a thing',
      '“Wow, that was quick!” What does “Wow” do?|shows a feeling|names a person|joins two ideas',
    ], whys: [
      '“sweetly” adds to “sings” and tells the way Mia sings.',
      '“old” tells what kind of dog it is.',
      '“and” links the sitting and the waiting.',
      '“under” tells where the keys are compared with the mat.',
      '“Wow” is a burst of surprise or wonder.',
    ] },
  ],
};
