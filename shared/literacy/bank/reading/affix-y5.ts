import type { BankSkill } from '../bank';

/** RS.Y5.CMP.VOC.P1: Words with two parts added */
export const AFFIX_Y5: BankSkill = {
  id: 'affix-y5',
  help: { title: 'Take off one part at a time', steps: ['Find the base word in the middle.', 'Add the ending, then the beginning.', 'Check your meaning in the sentence.'] },
  types: [
    { id: 'un-able', ask: '', tip: 'un- means not, and -able means can be.', lines: [
      '“The unbreakable cup bounced on the floor.” What does unbreakable mean?|It cannot be broken.|It is already broken.|It breaks easily.',
      '“The ending was unpredictable.” What does unpredictable mean?|hard to guess|easy to guess|very sad',
      '“That noise is unbearable.” What does unbearable mean?|too much to put up with|made by bears|nice and soft',
      '“Her writing was unreadable.” What does unreadable mean?|could not be read|fun to read|was read twice',
      '“The team was unbeatable all year.” What does unbeatable mean?|No one could win against them.|They lost each game.|They never played.',
    ] },
    { id: 'un-ful-ly', ask: '', tip: 'Read the base word first, then each part.', lines: [
      '“He looked at the mess unhappily.” What does unhappily mean?|in a sad way|in a joyful way|in a quick way',
      '“She was unsuccessful in the race.” What does unsuccessful mean?|did not do what she hoped|won easily|did not start',
      '“They were unfairly blamed.” What does unfairly mean?|in a way that is not right|in a kind way|a long time ago',
      '“The gate was carelessly left open.” What does carelessly mean?|without enough care|on purpose|very slowly',
      '“He thankfully took the towel.” What does thankfully mean here?|feeling glad to have it|feeling cross|without looking',
    ] },
    { id: 're-ing-ed', ask: '', tip: 're- means again.', lines: [
      '“We are repainting the fence.” What are we doing?|painting it again|taking it down|jumping over it',
      '“The lost dog reappeared.” What did it do?|came back into sight|ran further away|fell asleep',
      '“They rearranged the desks.” What did they do?|put them in a new order|broke them|sold them',
      '“She is retelling the legend.” What is she doing?|telling it again|forgetting it|writing the first one',
      '“The team regrouped at the hut.” What did they do?|came together again|split up|raced off',
    ] },
    { id: 'dis-ment', ask: '', tip: 'dis- can mean not. -ment names a feeling or a thing.', lines: [
      '“There was a disagreement over the last pie.” What is a disagreement?|a time when people argue|a shared meal|a promise',
      '“His disappointment showed.” What is disappointment?|feeling let down|feeling proud|feeling sleepy',
      '“The disappearance of the cat worried us.” What happened to the cat?|It could not be found.|It came home.|It had kittens.',
      '“She was disrespectful to the coach.” What does disrespectful mean?|rude|polite|helpful',
      '“The room was disorganised.” What does disorganised mean?|not in order|brand new|very cold',
    ] },
    { id: 'ir-im-ly', ask: '', tip: 'ir-, im- and in- can mean not. -ly tells how.', lines: [
      '“He waited impatiently.” What does impatiently mean?|in a way that hates waiting|in a calm way|in a quiet place',
      '“She answered incorrectly.” What does incorrectly mean?|with a mistake|with a smile|with a shout',
      '“They acted irresponsibly near the cliff.” What does irresponsibly mean?|without thinking of safety|with great care|with a teacher',
      '“The lines were drawn imperfectly.” What does imperfectly mean?|with some mistakes|exactly right|in pencil',
      '“The ants moved invisibly under the bark.” What does invisibly mean?|without being seen|in straight lines|very loudly',
    ] },
    { id: 'split', ask: '', quiet: true, tip: 'Find the base word, then check that each part is a real word part.', lines: [
      'Which one shows the parts of “unhelpful”?|un + help + ful|unh + elp + ful|un + helpf + ul',
      'Which one shows the parts of “disagreement”?|dis + agree + ment|disa + gree + ment|dis + agreem + ent',
      'Which one shows the parts of “rebuilding”?|re + build + ing|reb + uild + ing|re + buil + ding',
      'Which one shows the parts of “unkindness”?|un + kind + ness|unk + ind + ness|un + kindn + ess',
      'Which one shows the parts of “carelessly”?|care + less + ly|car + eless + ly|care + les + sly',
    ] },
    { id: 'base-word', ask: '', tip: 'Take off every part that was added. The spelling may change a little.', lines: [
      'What is the base word in “unhappily”?|happy|happen|unhappy',
      'What is the base word in “irreplaceable”?|place|lace|able',
      'What is the base word in “disrespectful”?|respect|special|full',
      'What is the base word in “unimaginable”?|imagine|magic|image',
      'What is the base word in “thoughtlessness”?|thought|though|less',
    ] },
    { id: 'pick-word', ask: 'Which word fits?', tip: 'Does the sentence need a not word? Which ending fits?', lines: [
      'I tried the lid all day, but the jar was __.|unopenable|openly|opened',
      'We were lost, and our old map was __.|unhelpful|helpfully|helped',
      'He left his coat behind __.|forgetfully|unforgettable|forgetting',
      'The trip was so good that it was __.|unforgettable|forgetful|forgotten',
      'The __ between the teams was settled with a coin toss.|disagreement|agreeable|disagreed',
    ] },
  ],
};
