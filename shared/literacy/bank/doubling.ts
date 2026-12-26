import type { BankSkill } from './bank';


export const DOUBLING: BankSkill = {
  id: 'doubling',
  help: { title: 'Short word? You may need to double', steps: ['Find the base word.', 'One short vowel and then one last letter: double that letter.', 'Two vowels or two last letters: just add the ending.'] },
  types: [
    { id: 'ing-p', ask: 'Which ending fits?', sound: true, tip: 'The base word has one short vowel and ends in p.', lines: [
      'The rabbit is hop__ away.|ping|ing|eing',
      'We are shop__ for new shoes.|ping|ing|eing',
      'The crowd is clap__ loudly.|ping|ing|eing',
      'Mia is skip__ down the path.|ping|ing|eing',
      'The bus is stop__ at our gate.|ping|ing|eing',
    ] },
    { id: 'ing-t', ask: 'Which ending fits?', sound: true, tip: 'The base word has one short vowel and ends in t.', lines: [
      'The baby is sit__ up.|ting|ing|eing',
      'Dad is cut__ the grass.|ting|ing|eing',
      'It is get__ dark outside.|ting|ing|eing',
      'I am put__ my toys away.|ting|ing|eing',
      'Ana is hit__ the ball over the net.|ting|ing|eing',
    ] },
    { id: 'ing-run', ask: 'Which ending fits?', sound: true, tip: 'One short vowel and one last letter. Which letter is it?', lines: [
      'The dog is run__ on the sand.|ning|ing|eing',
      'We are swim__ in the sea.|ming|ing|eing',
      'Koro is dig__ in the garden.|ging|ing|eing',
      'Nana is hug__ the twins.|ging|ing|eing',
      'Mum is jog__ around the park.|ging|ing|eing',
    ] },
    { id: 'ing-plain', ask: 'Which ending fits?', sound: true, tip: 'Look at the base word. Are there two vowels, or two letters at the end?', lines: [
      'It is rain__ again.|ing|ning|eing',
      'The frog is jump__ into the pond.|ing|ping|eing',
      'I am read__ a book about sharks.|ing|ding|eing',
      'The cat is sleep__ on my bed.|ing|ping|eing',
      'Tama is help__ to set the table.|ing|ping|eing',
      'We are look__ for shells.|ing|king|eing',
    ] },
    { id: 'ed-double', ask: 'Which ending fits?', sound: true, tip: 'It already happened. The base word has one short vowel and one last letter.', lines: [
      'The car stop__ at the lights.|ped|ed|eed',
      'We all clap__ after the song.|ped|ed|eed',
      'Hana skip__ all the way home.|ped|ed|eed',
      'Dad hug__ me at the door.|ged|ed|eed',
      'The puppy grab__ my sock.|bed|ed|eed',
      'I drop__ a spoon on the floor.|ped|ed|eed',
    ] },
    { id: 'ed-plain', ask: 'Which ending fits?', sound: true, tip: 'Look at the end of the base word. Does it already have two vowels or two letters?', lines: [
      'The horse jump__ over the log.|ed|ped|d',
      'Sione help__ me carry the box.|ed|ped|d',
      'We look__ under the bed.|ed|ked|d',
      'They paint__ the shed green.|ed|ted|d',
      'It rain__ all through the night.|ed|ned|d',
      'I clean__ my room this morning.|ed|ned|d',
    ] },
    { id: 'er', ask: 'Which ending fits?', sound: true, tip: 'Say the base word. Does it have one short vowel and one last letter?', lines: [
      'Mia is a fast swim__.|mer|er|eer',
      'Tama is the best run__ on our team.|ner|er|eer',
      'The drum__ kept the beat.|mer|er|eer',
      'A jog__ waved as she went past.|ger|er|eer',
      'The shop__ filled her basket.|per|er|eer',
    ] },
    { id: 'est', ask: 'Which ending fits?', sound: true, tip: 'The base word is short, with one vowel and one last letter.', lines: [
      'That is the big__ pumpkin of all.|gest|est|eest',
      'Friday was the hot__ day of all.|test|est|eest',
      'I picked the thin__ book on the shelf.|nest|est|eest',
      'My socks were the wet__ of all.|test|est|eest',
      'We looked for the flat__ spot to camp.|test|est|eest',
    ] },
  ],
};
