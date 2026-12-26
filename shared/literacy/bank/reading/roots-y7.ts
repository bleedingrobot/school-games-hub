import type { BankSkill } from '../bank';

/** RS.Y7.CMP.VOC.P2: Greek and Latin roots */
export const ROOTS_Y7: BankSkill = {
  id: 'roots-y7',
  help: { title: 'Roots carry the main meaning', steps: ['Many English words are built from Greek and Latin roots.', 'Use the meaning you are given, and look for that root.', 'Join the meanings together.'] },
  types: [
    { id: 'tele-photo', ask: '', tip: 'Join the meanings of the two parts.', lines: [
      'Tele means far. What does a telescope help you see?|things far away|things in the dark|tiny things',
      'Photo means light, and graph means write. What does a photograph use to make a picture?|light|ink|sound',
      'Micro means small. What does a microscope help you see?|tiny things|distant stars|loud sounds',
      'Tele means far, and phon means sound. What does a telephone carry?|sound over a distance|light over a distance|heat from the sun',
      'Auto means self, and graph means write. What is an autograph?|your own signature|a car photo|a printed book',
    ] },
    { id: 'bio-geo', ask: '', tip: '-logy means the study of. What does the first part mean?', lines: [
      'Bio means life. What does biology study?|living things|rocks|stars',
      'Geo means Earth. What does geology study?|rocks and the Earth|living cells|old books',
      'Hydro means water. What does hydrology study?|water|fire|birds',
      'Zoo means animal. What does zoology study?|animals|weather|numbers',
      'Psych means mind. What does psychology study?|how people think|how plants grow|how cars run',
    ] },
    { id: 'port-rupt', ask: '', tip: 'Put the root’s meaning into the sentence.', lines: [
      'Port means carry. What does “import” mean?|carry into a country|carry on your back|send away',
      'Rupt means break. Which word means “break in while someone is talking”?|interrupt|import|inspect',
      'Dict means say. What does “predict” mean?|say before it happens|say again|say the opposite',
      'Scrib means write. What does “scribble” mean?|write quickly and messily|speak clearly|draw a straight line',
      'Ject means throw. What does “eject” mean?|throw out|pull in|look at',
    ] },
    { id: 'find-root', ask: '', tip: 'Look for the root’s letters inside each word.', lines: [
      'Aqua means water. Which word has this root?|aquarium|acrobat|equal',
      'Terr means land. Which word has this root?|territory|tennis|interest',
      'Ped means foot. Which word has this root?|pedal|pencil|speed',
      'Astro means star. Which word has this root?|astronaut|astonish|nation',
      'Therm means heat. Which word has this root?|thermometer|there|theme',
    ] },
    { id: 'numbers', ask: '', tip: 'These roots tell you how many.', lines: [
      'Bi means two. What does “bilingual” mean?|speaking two languages|living twice|having two houses',
      'Mono means one. What is a monologue?|a speech by one person|a talk between friends|a song by a choir',
      'Cent means hundred. How long is a century?|100 years|10 years|1000 years',
      'Deca means ten. How many years are in a decade?|10|100|12',
      'Quad means four. How many legs does a quadruped have?|4|2|8',
    ] },
    { id: 'prefix-place', ask: '', tip: 'The beginning tells you where or when.', lines: [
      'Sub means under. What does “submerge” mean?|go under water|fly above|walk beside',
      'Pre means before. What is a precaution?|care taken before trouble|help given after|a loud warning',
      'Post means after. When is a postscript written?|after the main letter|before the letter|in the middle',
      'Trans means across. What does a transatlantic flight do?|cross the Atlantic|stay in one city|go under the sea',
      'Circum means around. What is the circumference of a circle?|the distance around it|the distance across it|its middle point',
    ] },
    { id: 'good-bad', ask: '', tip: 'The beginning tells you if it is for, against, good or bad.', lines: [
      'Anti means against. What does an antidote work against?|poison|sleep|sound',
      'Mal means bad. What does a malfunction mean?|It works badly.|It works well.|It is new.',
      'Bene means good. What is a benefit?|something good for you|a kind of danger|a heavy load',
      'Contra means against. What does “contradict” mean?|say the opposite|say the same|say nothing',
      'Mis means wrongly. What does “misinterpret” mean?|understand wrongly|understand quickly|explain well',
    ] },
    { id: 'in-context', ask: '', tip: 'Find a root or beginning you know, then check it with the sentence.', lines: [
      '“The hydroelectric dam lit the town.” Hydro means water. What made the power?|moving water|burning coal|the wind',
      '“The chronological list began in 1900.” Chron means time. How was it ordered?|by date|by size|by colour',
      '“The manuscript was found in a trunk.” Script means writing. What was found?|something written|something worn|something alive',
      '“The spectacle drew a crowd.” Spect means look. What was it?|something to look at|something to eat|a pair of shoes',
      '“The unanimous vote surprised us.” Un means one here. How did people vote?|all the same way|half and half|not at all',
    ] },
  ],
};
