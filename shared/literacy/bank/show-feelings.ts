import type { BankSkill } from './bank';

export const SHOW_FEELINGS: BankSkill = {
  id: 'show-feelings',
  help: { title: 'Actions and word choices can show how someone feels', steps: ['Picture the person doing or saying it.', 'Ask what feeling would make them act that way.'] },
  types: [
    { id: 'action', ask: '', tip: 'Picture each one. Which action would you only do if you felt that way?', lines: [
      'Which one shows that Ana is nervous?|Ana bit her nails.|Ana sat down.|Ana ate her lunch.',
      'Which one shows that Tom is tired?|Tom yawned.|Tom laughed.|Tom waved.',
      'Which one shows that Mia is excited?|Mia bounced on her toes.|Mia tied her shoe.|Mia closed the door.',
      'Which one shows that Ben is cold?|Ben shivered.|Ben counted.|Ben painted.',
      'Which one shows that Hana is bored?|Hana sighed and slumped.|Hana packed her bag.|Hana fed the fish.',
      'Which one shows that Rua is proud?|Rua stood tall and beamed.|Rua drank some water.|Rua opened a book.',
    ] },
    { id: 'angry-said', ask: 'Which word shows anger?', tip: 'Say the words in an angry voice. Which choice sounds like that?', lines: [
      '“Give it back!” he __.|snapped|whispered|giggled',
      '“Stop splashing me!” she __.|growled|hummed|chuckled',
      '“That was my turn!” Max __.|shouted|yawned|sang',
      '“You broke my tower!” Lily __.|yelled|giggled|whispered',
      '“Get off my towel!” Dad __.|barked|sighed happily|sang',
    ] },
    { id: 'other-said', ask: 'Which word fits best?', tip: 'Look for clues about how the person feels or what is around them.', lines: [
      '“Shh, the baby is asleep,” she __.|whispered|shouted|roared',
      '“Hooray, we won!” Tama __.|cheered|grumbled|mumbled',
      '“Not peas again,” Sam __.|groaned|cheered|sang',
      '“That joke is so funny!” Ana __.|giggled|sobbed|snapped',
      '“I c-can’t stop shaking,” he __.|stammered|boomed|cheered',
      '“Help, my kite is stuck!” Jo __.|called|yawned|snored',
    ] },
    { id: 'moving', ask: 'Which word fits best?', tip: 'How does the person feel? Pick the way of moving that matches.', lines: [
      'Worn out after the long hike, Rua __ up the path.|trudged|skipped|raced',
      'Full of joy, Mia __ all the way to the party.|skipped|trudged|crawled',
      'So as not to wake Dad, Leo __ past his door.|tiptoed|stomped|marched',
      'Cross about losing, Ben __ off to his room.|stomped|tiptoed|danced',
      'Late for the bus, Ella __ down the street.|dashed|strolled|crept',
      'With nothing to hurry for, Koro __ along the beach.|strolled|sprinted|dashed',
    ] },
    { id: 'how-feel', ask: 'What is the feeling?', tip: 'Think about a time you did the same thing. How did you feel?', lines: [
      'Hana jumped up and down and clapped.|excited|sleepy|bored',
      'Sione’s eyes kept closing and his head nodded.|sleepy|angry|excited',
      'Kai hid behind Mum and peeked out at the visitor.|shy|proud|angry',
      'Isla crossed her arms and stamped her foot.|cross|cheerful|sleepy',
      'Noah scratched his head and frowned at the map.|puzzled|thrilled|sleepy',
      'Aroha let out a big breath and smiled when her lost dog came home.|relieved|angry|bored',
    ] },
    { id: 'stronger', ask: '', tip: 'All the words may be close. Which one means the biggest feeling?', lines: [
      'Which word is the strongest way to say happy?|thrilled|pleased|content',
      'Which word is the strongest way to say angry?|furious|annoyed|grumpy',
      'Which word is the strongest way to say tired?|exhausted|sleepy|a bit tired',
      'Which word is the strongest way to say surprised?|amazed|a bit surprised|curious',
      'Which word is the strongest way to say hungry?|starving|peckish|a bit hungry',
      'Which word is the strongest way to say cold?|freezing|cool|chilly',
    ] },
    { id: 'show-not-tell', ask: '', tip: 'Two choices just name the feeling. Look for the one where you can see it.', lines: [
      'Which one shows the feeling without naming it?|Sam’s knees shook.|Sam was scared.|Sam felt afraid.',
      'Which one shows the feeling without naming it?|Jo grinned from ear to ear.|Jo was very happy.|Jo felt really glad.',
      'Which one shows the feeling without naming it?|Max slammed the gate.|Max was angry.|Max felt very cross.',
      'Which one shows the feeling without naming it?|Eve’s cheeks turned pink.|Eve was shy.|Eve felt very shy.',
      'Which one shows the feeling without naming it?|Ari rubbed his eyes.|Ari was tired.|Ari felt sleepy.',
    ] },
    { id: 'face', ask: 'Which word fits best?', tip: 'Read the feeling in the sentence. What would the face or body do?', lines: [
      'Proud of his painting, Tama __.|beamed|sulked|yawned',
      'Unsure what the word meant, Ria __.|frowned|cheered|snored',
      'Nervous before her speech, Mia __ with her sleeve.|fiddled|snored|cheered',
      'Delighted with the puppy, Ana __.|squealed|sulked|grumbled',
      'Grumpy about bedtime, Leo __.|pouted|cheered|beamed',
    ] },
  ],
};
