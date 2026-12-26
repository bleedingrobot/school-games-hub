import type { BankSkill } from '../bank';

/** RS.Y1.CRA.INT.K1: Fact or opinion */
export const FACT_OPINION: BankSkill = {
  id: 'fact-opinion',
  help: { title: 'Fact or opinion?', steps: ['A fact is true and you can check it.', 'An opinion is what someone thinks or feels.'] },
  types: [
    { id: 'which-opinion', ask: '', tip: 'Look for what someone thinks or likes.', lines: [
      'Which one is an opinion?|Cats are the best pets.|Cats can purr.|Cats have fur.',
      'Which is what someone thinks?|Rain is boring.|Rain is wet.|Rain can fill pots.',
      'Which one tells a feeling?|Swimming is fun.|Fish can swim.|A pool has water.',
      'Can you find the opinion?|Red is the nicest.|A rose can be red.|Red is a colour.',
      'Which sentence is an opinion?|Peas taste yucky.|Peas are green.|Peas grow in pods.',
    ] },
    { id: 'which-fact', ask: '', tip: 'Which one can you check?', lines: [
      'Which one is a fact?|A dog has a nose.|Dogs are so cute.|Dogs are the best.',
      'Which one is true for all of us?|Ice is cold.|Ice is fun.|Ice is pretty.',
      'Can you find the fact?|A kiwi is a bird.|Kiwi are the coolest.|Kiwi look funny.',
      'Which sentence is a fact?|A week has 7 days.|Monday is the worst.|Friday is great.',
      'Which one can you check?|Bees can fly.|Bees are scary.|Bees are sweet.',
    ] },
    { id: 'fact-or-not', ask: '', tip: 'Could someone else think a different thing?', lines: [
      '“Plums are yummy.” Is this a fact or an opinion?|an opinion|a fact',
      '“Cows eat grass.” Is this a fact or an opinion?|a fact|an opinion',
      '“Blue is pretty.” Is this a fact or an opinion?|an opinion|a fact',
      '“Snow is cold.” Is this a fact or an opinion?|a fact|an opinion',
      '“Maths is fun.” Is this a fact or an opinion?|an opinion|a fact',
    ] },
    { id: 'feeling-word', ask: 'Which word shows it is an opinion?', tip: 'Find the word that tells what someone feels.', lines: [
      'The blue bag is ugly.|ugly|blue|bag',
      'My mum makes the best soup.|best|mum|soup',
      'That red book is boring.|boring|red|book',
      'The black cat is lovely.|lovely|black|cat',
      'Our red bus is cool.|cool|red|bus',
    ] },
    { id: 'give-reason', ask: 'Which is a reason for the opinion?', tip: 'A reason tells why someone thinks it.', lines: [
      'Dogs are great.|They play with me.|I have a hat.|The sky is up.',
      'Summer is the best.|We can swim a lot.|It has six letters.|My bag is blue.',
      'Apples are good.|They are crunchy.|I sit on a mat.|A bus is big.',
      'The park is fun.|It has a big slide.|Dad has a car.|Today is Monday.',
      'Books are the best.|They tell fun tales.|My sock is wet.|A cow says moo.',
    ] },
    { id: 'make-opinion', ask: 'Which ending makes it an opinion?', tip: 'An opinion says what you think of it.', lines: [
      'Apples are __.|the best|fruit|food',
      'A frog is __.|so funny|an animal|alive',
      'Milk is __.|yucky|a drink|in the cup',
      'The sea is __.|so pretty|salty|water',
      'A drum is __.|too noisy|round|a thing',
    ] },
    { id: 'friend-may-not', ask: '', tip: 'Friends can like different things.', lines: [
      'Which one might your friend not agree with?|Soup is yummy.|Soup is a food.|Soup can be hot.',
      'Ben may say no to one. Which one?|Green is nice.|Grass can be green.|Green is a colour.',
      'Which could two people argue about?|Rats make good pets.|Rats have tails.|Rats can run.',
      'Mia may not think the same. Which one?|Camping is fun.|A tent has a door.|You can camp.',
      'Which one is not true for everyone?|Hats look silly.|Hats go on heads.|Some hats are red.',
    ] },
    { id: 'who-opinion', ask: '', tip: 'Listen for who says what they like.', lines: [
      'Who is giving an opinion?|Leo: “Red is best.”|Mia: “Red is a colour.”',
      'Who tells what they think?|Ana: “Eels are icky.”|Ben: “Eels can swim.”',
      'Who said an opinion?|Tama: “Rain is fun.”|Hana: “Rain is water.”',
      'Who is saying how they feel?|Mei: “Kites are cool.”|Sione: “Kites can fly.”',
      'Who gave their own view?|Priya: “Figs are yum.”|Aroha: “Figs are fruit.”',
    ] },
  ],
};
