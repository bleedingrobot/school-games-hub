import type { BankSkill } from './bank';

/** NZC English 2026 p. 51: Pronouns */
export const PRONOUNS: BankSkill = {
  id: 'pronouns',
  help: { title: 'A pronoun stands in for a noun', steps: ['Words like he, she, it, they and we are pronouns.', 'A pronoun saves you saying the same noun again and again.', 'Swap the noun back in to check it.'] },
  types: [
    { id: 'meaning', ask: '', tip: 'Think of Mia is here, and she is here.', lines: [
      'What does a pronoun do?|takes the place of a noun|describes a noun|joins two ideas',
      'Which word is a pronoun?|they|there|girl',
      'Which word is a pronoun?|he|boy|happy',
      'Which word is a pronoun?|us|bus|use',
      'Why do writers use pronouns?|to avoid repeating a noun|to end a sentence|to show an action',
    ], whys: [
      '“she” can stand in for a name like Mia.',
      '“they” can stand in for a noun like the girls.',
      '“he” can stand in for a noun like the boy.',
      '“us” stands in for a group with me in it.',
      'Without them we would say the same noun over and over.',
    ] },
    { id: 'find', ask: 'Which word is a pronoun?', tip: 'Which word stands in for a person or a thing?', lines: [
      '“Hana was cold, so she went inside.”|she|Hana|cold',
      '“The dog barked when it saw the cat.”|it|dog|cat',
      '“Eli waved, but Max missed him.”|him|Eli|waved',
      '“The boys ran until they were tired.”|they|boys|tired',
      '“Nan rang and asked for me.”|me|Nan|rang',
    ], whys: [
      '“she” stands in for Hana.',
      '“it” stands in for the dog.',
      '“him” stands in for Eli.',
      '“they” stands in for the boys.',
      '“me” stands in for the person speaking.',
    ] },
    { id: 'swap', ask: '', tip: 'Is it one or more than one? Is it doing the action or not?', lines: [
      '“The girls won.” Which pronoun can replace “The girls”?|They|Them|She',
      '“I like that song.” Which pronoun can replace “that song”?|it|he|they',
      '“Ben and I cooked tea.” Which pronoun can replace “Ben and I”?|We|Us|They',
      '“Mum thanked the nurses.” Which pronoun can replace “the nurses”?|them|they|it',
      '“My uncle fixed the bike.” Which pronoun can replace “My uncle”?|He|Him|It',
    ], whys: [
      '“They” is for more than one, doing the action.',
      '“it” is for one thing.',
      '“We” is for a group with me in it, doing the action.',
      '“them” is for more than one, having the action done to them.',
      '“He” is for one man, doing the action.',
    ] },
    { id: 'subject-gap', ask: 'Which pronoun fits?', tip: 'It comes before the verb and does the action.', lines: [
      'Ben and Ari are late. __ both missed the bus.|They|He|Them',
      'My aunty is a pilot. __ flies jets.|She|Her|They',
      'This kite is broken. __ won’t fly.|It|He|Them',
      'Leo and I made a hut. __ used sticks.|We|Us|He',
      'My grandad is funny. __ tells good jokes.|He|Him|It',
    ], whys: [
      'Ben and Ari are more than one, and they did the action.',
      'An aunty is one woman, and she does the action.',
      'A kite is one thing.',
      'A group with me in it did the action.',
      'A grandad is one man, and he does the action.',
    ] },
    { id: 'after-gap', ask: 'Which pronoun fits?', tip: 'Take the other person out. What would you say?', lines: [
      'Dad gave the book to Mia and __.|me|I',
      'Mia and __ went to the shop.|I|me',
      'The coach picked Tama and __.|me|I',
      'Koro took Ana and __ fishing.|me|I',
      'Sione and __ built a raft.|I|me',
    ], whys: [
      'You would say Dad gave the book to me.',
      'You would say I went to the shop.',
      'You would say the coach picked me.',
      'You would say Koro took me fishing.',
      'You would say I built a raft.',
    ] },
    { id: 'owner', ask: 'Which pronoun fits?', tip: 'It tells who owns it, and no noun comes after it.', lines: [
      'This bike belongs to me. It is __.|mine|my|me',
      'That house belongs to them. It is __.|theirs|their|them',
      'The hat belongs to you. It is __.|yours|your|you',
      'The prize belongs to us. It is __.|ours|our|us',
      'The coat belongs to her. It is __.|hers|her|she',
    ], whys: [
      '“mine” stands in for my bike.',
      '“theirs” stands in for their house.',
      '“yours” stands in for your hat.',
      '“ours” stands in for our prize.',
      '“hers” stands in for her coat.',
    ] },
    { id: 'self', ask: 'Which pronoun fits?', tip: 'The same person does it and has it done to them.', lines: [
      'I cut __ on the glass.|myself|himself|itself',
      'The cat washed __.|itself|myself|themselves',
      'The boy looked at __ in the mirror.|himself|hisself|themselves',
      'We made lunch by __.|ourselves|themselves|myself',
      'The players blamed __.|themselves|theirselves|himself',
    ], whys: [
      'The word I goes with “myself”.',
      'One cat goes with “itself”.',
      'One boy goes with “himself”.',
      'The word we goes with “ourselves”.',
      'Players means more than one, so it needs “themselves”.',
    ] },
    { id: 'clear', ask: '', tip: 'Try each person the pronoun might mean. Is there only one?', lines: [
      'Which one makes it clear who was hungry?|Tom was hungry. Ben was not.|Tom met Ben. He was hungry.',
      'Which one makes it clear who won?|Mia raced Zoe, and Mia won.|Mia raced Zoe, and she won.',
      'Which one makes it clear what broke?|The jar broke when I hit it.|A cup hit a jar. It broke.',
      'Which one makes it clear who was sick?|Sam rang Max, who was sick.|Sam told Max he was sick.',
      'Which one makes it clear who has the ball?|Lucy saw Ana. Ana had a ball.|Lucy saw Ana. She had a ball.',
    ], whys: [
      'In the other one, “he” could be Tom or Ben.',
      'In the other one, “she” could be Mia or Zoe.',
      'In the other one, “It” could be the cup or the jar.',
      'In the other one, “he” could be Sam or Max.',
      'In the other one, “She” could be Lucy or Ana.',
    ] },
  ],
};
