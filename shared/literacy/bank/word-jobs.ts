import type { BankSkill } from './bank';

/** NZC English 2026 p. 81: The job a word does */
export const WORD_JOBS: BankSkill = {
  id: 'word-jobs',
  help: { title: 'Ask what the word is doing', steps: ['A gerund ends in ing and names an activity, so it is a noun.', 'The same ing word can also be part of a verb or describe something.'] },
  types: [
    { id: 'who-got', ask: 'Who got something?', tip: 'Find who did the giving, then who it went to.', lines: [
      '“Mia gave Ben a book.”|Ben|Mia',
      '“Aroha sent Leo a postcard.”|Leo|Aroha',
      '“Sione was handed the ball by Ana.”|Sione|Ana',
      '“Priya baked her koro a cake.”|her koro|Priya',
      '“Hana was sent a letter by Tama.”|Hana|Tama',
    ] },
    { id: 'job', ask: 'What job does the ing word do here?', tip: 'Does it name an activity, show an action, or describe something?', lines: [
      '“Swimming is fun.”|a noun|an adjective|a verb',
      '“The crying baby woke up.”|an adjective|a noun|a verb',
      '“Ben is painting the fence.”|a verb|a noun|an adjective',
      '“I enjoy baking.”|a noun|a verb|an adjective',
      '“We saw a shining star.”|an adjective|a verb|a noun',
    ] },
    { id: 'which-gerund', ask: 'Which sentence uses the word as a noun?', tip: 'Try putting “that activity” in place of the ing word.', lines: [
      'running|Running keeps me fit.|Tama is running home.|The running water was cold.',
      'singing|I love singing.|The kids are singing.|The singing bird flew off.',
      'reading|Reading helps me relax.|Mum is reading the news.|We were reading all day.',
      'cooking|Dad’s hobby is cooking.|Dad is cooking tea.|Dad was cooking rice.',
      'sailing|We talked about sailing.|The boat is sailing away.|She was sailing home.',
    ] },
    { id: 'find-gerund', ask: 'Which word is a gerund?', tip: 'A gerund names an activity. Look past the other ing words.', lines: [
      '“Gardening is calming.”|Gardening|calming|is',
      '“Digging left us aching.”|Digging|aching|left',
      '“The smiling girl likes drawing.”|drawing|smiling|likes',
      '“The barking dog hates bathing.”|bathing|barking|hates',
      '“Laughing loudly, Ana praised our acting.”|acting|Laughing|loudly',
    ] },
    { id: 'thing-given', ask: 'What was given, sent or made?', tip: 'Find the thing, not the person who receives it.', lines: [
      '“Mei showed Wiremu a shell.”|a shell|Wiremu|Mei',
      '“Nan knitted Leo a warm hat.”|a warm hat|Leo|Nan',
      '“The coach gave the team new bibs.”|new bibs|the team|The coach',
      '“Ben told his sister a joke.”|a joke|his sister|Ben',
      '“Mum posted Aunty Ana some seeds.”|some seeds|Aunty Ana|Mum',
    ] },
    { id: 'doer', ask: 'Who or what does the action?', tip: 'Find the verb, then ask who or what is doing it. The first name is not always it.', lines: [
      '“Behind the shed sat a hedgehog.”|a hedgehog|the shed|Behind',
      '“The kite was chased by Mia.”|Mia|The kite',
      '“Into the room ran Sione.”|Sione|the room',
      '“Ben was splashed by a big wave.”|a big wave|Ben',
      '“Under the bridge swam two ducks.”|two ducks|the bridge',
    ] },
    { id: 'noun-job', ask: 'What job does the gerund do in this sentence?', tip: 'Find the main verb. Is the gerund before it, or after it receiving the action?', lines: [
      '“Skating is hard.”|the subject|the object|the verb',
      '“Priya enjoys skating.”|the object|the subject|the verb',
      '“Knitting calms my nan.”|the subject|the object|the verb',
      '“We finished packing.”|the object|the subject|the verb',
      '“Tramping builds strong legs.”|the subject|the object|the verb',
    ] },
    { id: 'word-role', ask: '', tip: 'Read the sentence and ask what the named word tells you.', lines: [
      '“Mia sings sweetly.” What does “sweetly” do?|tells how she sings|names a thing|describes Mia’s hair',
      '“The old dog slept.” What does “old” do?|describes the dog|shows an action|joins two ideas',
      '“We sat and waited.” What does “and” do?|joins two actions|names a place|describes the seat',
      '“The keys are under the mat.” What does “under” do?|shows where they are|shows an action|names a thing',
      '“Wow, that was quick!” What does “Wow” do?|shows a feeling|names a person|joins two ideas',
    ] },
  ],
};
