import type { BankSkill, BankType } from './bank';

const PICK = { ask: '', sound: true } satisfies Partial<BankType>;
const GAPPED = { ask: 'What goes in the gap?', sound: true } satisfies Partial<BankType>;
const RIGHT = 'Which one is written correctly?';

export const SPEECH_Y5: BankSkill = {
  id: 'speech-y5',
  help: { title: 'Speech marks go around the words that are said', steps: ['Start the spoken words with a capital letter.', 'Put the comma, full stop or question mark inside the speech marks.', 'After said or asked, put a comma before the speech marks open.'] },
  types: [
    { id: 'pick-said', ...PICK, tip: 'Look for the comma. Is it inside or outside the speech marks?', lines: [
      `${RIGHT}|“Wait,” said Tama.|“Wait”, said Tama.|“Wait” said Tama.`,
      `${RIGHT}|“Run,” said Mia.|“Run”, said Mia.|“Run” said Mia.`,
      `${RIGHT}|“I can,” said Ben.|“I can”, said Ben.|“I can” said Ben.`,
      `${RIGHT}|“Come in,” said Nan.|“Come in”, said Nan.|“Come in” said Nan.`,
      `${RIGHT}|“Lunch time,” said Dad.|“Lunch time”, said Dad.|“Lunch time” said Dad.`,
      `${RIGHT}|“Me too,” said Ana.|“Me too”, said Ana.|“Me too” said Ana.`,
    ], why: 'The comma comes straight after the spoken words, inside the closing speech mark.' },
    { id: 'pick-lead', ...PICK, tip: 'The speaker comes first. Check for a comma and a capital letter.', lines: [
      `${RIGHT}|Tama said, “Wait.”|Tama said, “wait.”|Tama said “Wait”.`,
      `${RIGHT}|Mum said, “Sit.”|Mum said, “sit.”|Mum said “Sit”.`,
      `${RIGHT}|Rua said, “Look up.”|Rua said, “look up.”|Rua said “Look up”.`,
      `${RIGHT}|Hana said, “Thank you.”|Hana said, “thank you.”|Hana said “Thank you”.`,
      `${RIGHT}|Sione said, “Good job.”|Sione said, “good job.”|Sione said “Good job”.`,
      `${RIGHT}|Koro said, “Time for bed.”|Koro said, “time for bed.”|Koro said “Time for bed”.`,
    ], why: 'A comma comes before the speech, the speech starts with a capital, and the full stop is inside.' },
    { id: 'pick-question', ...PICK, tip: 'A question was asked. Where should the question mark sit?', lines: [
      `${RIGHT}|“Is it big?” asked Mia.|“Is it big”? asked Mia.|“Is it big,” asked Mia.`,
      `${RIGHT}|“Can I go?” asked Ben.|“Can I go”? asked Ben.|“Can I go,” asked Ben.`,
      `${RIGHT}|“Who won?” asked Ana.|“Who won”? asked Ana.|“Who won,” asked Ana.`,
      `${RIGHT}|“Are we late?” asked Leo.|“Are we late”? asked Leo.|“Are we late,” asked Leo.`,
      `${RIGHT}|“May I help?” asked Ria.|“May I help”? asked Ria.|“May I help,” asked Ria.`,
    ], why: 'The spoken words ask something, so the question mark goes inside the speech marks.' },
    { id: 'gap-question', ...GAPPED, tip: 'Read the spoken words. Are they telling something or asking something?', lines: [
      '“Where is my shoe__” asked Lily.|?|,|.',
      '“What time is it__” asked Tom.|?|,|.',
      '“Did you see the whale__” asked Aroha.|?|,|.',
      '“How old is your puppy__” asked Jack.|?|,|.',
      '“Why is the sky blue__” asked Kai.|?|,|.',
      '“Can we bake a cake__” asked Isla.|?|,|.',
    ], why: 'The spoken words ask something, so they need a question mark.' },
    { id: 'gap-said', ...GAPPED, tip: 'The sentence goes on to say who spoke. Use the same small mark that splits up a list.', lines: [
      '“I am ready__” said Ben.|,|.|;',
      '“My tooth is loose__” said Ella.|,|.|;',
      '“The hāngī smells great__” said Uncle Rewi.|,|.|;',
      '“We built a fort__” said Noah.|,|.|;',
      '“It is my turn now__” said Sina.|,|.|;',
      '“I like your drawing__” said Maia.|,|.|;',
    ], why: 'The sentence carries on to say who spoke, so a comma goes inside the speech marks.' },
    { id: 'gap-before', ...GAPPED, tip: 'The speaker comes first. Use the small mark that also splits up a list, before the speech opens.', lines: [
      'Tama said__ “Come and see.”|,|.|;',
      'Mum said__ “Wash your hands.”|,|.|;',
      'Nana said__ “You have grown.”|,|.|;',
      'The coach said__ “Great passing.”|,|.|;',
      'Ana whispered__ “The baby is asleep.”|,|.|;',
    ], why: 'A comma goes after the words about the speaker, just before the speech marks open.' },
    { id: 'gap-asked', ...GAPPED, tip: 'Look at the word asked. What kind of sentence is inside the speech marks?', lines: [
      'Mum asked, “Are you hungry__”|?|,|;',
      'Dad asked, “Who fed the hens__”|?|,|;',
      'Lily asked, “May I have a turn__”|?|,|;',
      'The vet asked, “How is your cat__”|?|,|;',
      'Sam asked, “Is that your kite__”|?|,|;',
    ], why: 'The word asked shows the spoken words are a question, so they need a question mark.' },
    { id: 'spoken', ask: 'Which words were said out loud?', tip: 'Find the opening and closing speech marks. Look only between them.', lines: [
      '“Feed the cat,” said Dad.|Feed the cat|said Dad|the cat, said',
      '“I found a shell,” said Mia.|I found a shell|said Mia|shell, said Mia',
      'Ben said, “The bus is here.”|The bus is here|Ben said|said, The bus',
      '“Let’s play tag,” said Rua.|Let’s play tag|said Rua|tag, said Rua',
      'Nan said, “Dinner is ready.”|Dinner is ready|Nan said|said, Dinner',
      '“Look at that rainbow!” yelled Jo.|Look at that rainbow!|yelled Jo|rainbow! yelled',
    ], why: 'Only the words between the opening and closing speech marks were said out loud.' },
  ],
};
