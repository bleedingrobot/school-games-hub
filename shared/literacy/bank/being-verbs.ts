import type { BankSkill } from './bank';

/** NZC English 2026 p. 56: Verbs that aren’t actions: is, are, have */
export const BEING_VERBS: BankSkill = {
  id: 'being-verbs',
  help: { title: 'Some verbs just say what is', steps: ['Not every verb is an action.', 'Words like is, are, was and were are verbs for being.', 'has, have and had are verbs too.'] },
  types: [
    { id: 'find-is', ask: 'Which word is the verb?', tip: 'Nobody is doing an action. Which little word joins the first part to the last word?', lines: [
      '“Koro is happy.”|is|Koro|happy',
      '“The stars are bright.”|are|stars|bright',
      '“I am hungry.”|am|I|hungry',
      '“This box is empty.”|is|box|empty',
      '“My cousins are funny.”|are|cousins|funny',
    ], whys: [
      '“is” is a being verb. It joins Koro to how he feels.',
      '“are” is a being verb. It says what the stars are like.',
      '“am” is a being verb. It goes with I.',
      '“is” is a being verb. It says what the box is like.',
      '“are” is a being verb. It says what the cousins are like.',
    ] },
    { id: 'find-was', ask: 'Which word is the verb?', tip: 'It is about before now. Which little word joins the first part to the rest?', lines: [
      '“The clouds were grey.”|were|clouds|grey',
      '“The test was easy.”|was|test|easy',
      '“Our seats were high up.”|were|seats|high',
      '“The cave was dark.”|was|cave|dark',
      '“My socks were wet.”|were|socks|wet',
    ], whys: [
      '“were” is a being verb about before now.',
      '“was” is a being verb about before now.',
      '“were” is a being verb about before now.',
      '“was” is a being verb about before now.',
      '“were” is a being verb about before now.',
    ] },
    { id: 'find-have', ask: 'Which word is the verb?', tip: 'Look for the word that says someone has something.', lines: [
      '“We have two cats.”|have|two|cats',
      '“Ana has a new bike.”|has|new|bike',
      '“The giant had big feet.”|had|big|feet',
      '“Spiders have eight legs.”|have|eight|legs',
      '“That shop has nice pies.”|has|nice|pies',
    ], whys: [
      '“have” is a verb. It says the cats belong to us.',
      '“has” is a verb. It says the bike is Ana’s.',
      '“had” is a verb about before now.',
      '“have” is a verb. It tells what spiders have.',
      '“has” is a verb. It tells what the shop has.',
    ] },
    { id: 'now-gap', ask: 'Which verb fits?', tip: 'It is about now. Is it one, or more than one? The word I has a verb of its own. Say it aloud: which sounds right?', lines: [
      'The kittens __ very small.|are|is|am',
      'I __ seven years old.|am|is|are',
      'My brother __ at school.|is|are|am',
      'We __ ready to go.|are|is|am',
      'The moon __ full tonight.|is|are|am',
    ], whys: [
      'Kittens means more than one, so it needs “are”.',
      'The word I goes with “am”.',
      'One brother goes with “is”.',
      'The word we goes with “are”.',
      'There is one moon, so it needs “is”.',
    ] },
    { id: 'before-gap', ask: 'Which verb fits?', tip: 'It is about before now. Is it one, or more than one?', lines: [
      'The apples __ ripe last week.|were|was',
      'The park __ busy yesterday.|was|were',
      'We __ late this morning.|were|was',
      'My tooth __ loose last night.|was|were',
      'The boys __ tired after the race.|were|was',
    ], whys: [
      'Apples means more than one, so it needs “were”.',
      'There is one park, so it needs “was”.',
      'The word we goes with “were”.',
      'There is one tooth, so it needs “was”.',
      'Boys means more than one, so it needs “were”.',
    ] },
    { id: 'has-gap', ask: 'Which verb fits?', tip: 'Is it one, or more than one? The words I and you go with have.', lines: [
      'Leo __ a pet rabbit.|has|have',
      'They __ a big garden.|have|has',
      'I __ a sore knee.|have|has',
      'The tree __ red leaves.|has|have',
      'My friends __ the same bag.|have|has',
    ], whys: [
      'One person, Leo, goes with “has”.',
      'The word they goes with “have”.',
      'The word I goes with “have”.',
      'There is one tree, so it needs “has”.',
      'Friends means more than one, so it needs “have”.',
    ] },
    { id: 'action-or-being', ask: '', tip: 'Could you act it out? If not, it may be a being verb.', lines: [
      'Which verb is not an action?|is|jump|throw',
      'Which verb is not an action?|were|climbed|kicked',
      'Which verb is an action?|run|are|am',
      'Which verb is an action?|dig|was|were',
      'Which verb is not an action?|am|clap|skip',
    ], whys: [
      'You can act out jump and throw. “is” just says what something is.',
      'You can act out climbed and kicked. “were” is a being verb.',
      'You can act out running. The others are being verbs.',
      'You can act out digging. The others are being verbs.',
      'You can act out clap and skip. “am” is a being verb.',
    ] },
    { id: 'being-sentence', ask: '', tip: 'If you can act the verb out, it is an action. If not, it is a being verb.', lines: [
      'Which sentence has a being verb?|The bus is late.|The bus stopped.|The bus turned left.',
      'Which sentence has a being verb?|Mia was sad.|Mia cried.|Mia ran home.',
      'Which sentence has a being verb?|The dogs are big.|The dogs barked.|The dogs dug holes.',
      'Which sentence has an action verb?|Sione kicked a goal.|Sione is tall.|Sione was happy.',
      'Which sentence has an action verb?|The cat jumped up.|The cat is black.|The cat was hungry.',
    ], whys: [
      '“is” says what the bus is like. The other verbs are actions.',
      '“was” joins Mia to how she felt. The other verbs are actions.',
      '“are” says what the dogs are like. The other verbs are actions.',
      '“kicked” is something you can act out.',
      '“jumped” is something you can act out.',
    ] },
  ],
};
