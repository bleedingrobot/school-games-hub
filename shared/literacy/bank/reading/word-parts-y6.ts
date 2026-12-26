import type { BankSkill } from '../bank';

/** RS.Y6.WRE.DEC.P1: Word parts and where words come from */
export const WORD_PARTS_Y6: BankSkill = {
  id: 'word-parts-y6',
  help: { title: 'Use where the word comes from', steps: ['Look for a Greek or Latin part that you know.', 'Use the beats and word parts to read it.', 'Check that the word makes sense.'] },
  types: [
    { id: 'both-parts', ask: '', quiet: true, tip: 'Both parts must be in the word.', lines: [
      'Photo means light, and graph means write. Which word uses both?|photograph|telephone|paragraph',
      'Tele means far, and vis means see. Which word uses both?|television|telescope|visitor',
      'Auto means self, and graph means write. Which word uses both?|autograph|automatic|photograph',
      'Micro means small, and scope means look at. Which word uses both?|microscope|microphone|telescope',
      'Bio means life, and logy means study. Which word uses both?|biology|biography|apology',
    ], whys: [
      'It has photo and graph in it: a picture made by light.',
      'It has tele and vis in it: seeing things that are far away.',
      'It has auto and graph in it: your name written by yourself.',
      'It has micro and scope in it: a tool for looking at small things.',
      'It has “bio” and “logy” in it: the study of living things.',
    ] },
    { id: 'same-family', ask: '', quiet: true, tip: 'The words share a part that means the same.', lines: [
      'Which word belongs with “signal” and “signature”?|design|sing|single',
      'Which word belongs with “muscle” and “muscular”?|muscles|mussel|museum',
      'Which word belongs with “medical” and “medicine”?|medic|medal|middle',
      'Which word belongs with “sphere” and “spherical”?|hemisphere|spear|spiral',
      'Which word belongs with “create” and “creative”?|creation|crater|cremate',
    ], whys: [
      'Design has sign in it, just like signal and signature.',
      'Muscles is from muscle. A mussel sounds the same but is a shellfish.',
      'A medic is a person who gives medical help. A medal is a prize.',
      'A hemisphere is half of a sphere, so it shares that part.',
      'Creation is something made, and to create is to make.',
    ] },
    { id: 'hidden-sound', ask: '', quiet: true, tip: 'Say each word slowly. In which one can you hear that letter’s own sound?', lines: [
      'In which word can you hear the g that is silent in “sign”?|signal|signed|signing',
      'In which word can you hear the b that is silent in “crumb”?|crumble|crumbs|crummy',
      'In which word can you hear the n that is silent in “autumn”?|autumnal|autumns|August',
      'In which word can you hear the c that is silent in “muscle”?|muscular|muscles|muscled',
      'In which word can you hear the t that is silent in “soften”?|soft|softens|sofa',
    ], whys: [
      'In signal you can hear the “g” before the “n”.',
      'In crumble you can hear the “b” before the “le” ending.',
      'In autumnal you can hear the “n” after the “m”.',
      'In muscular you can hear the “c” before the “u”.',
      'In soft you can hear the “t” clearly.',
    ] },
    { id: 'parts', ask: '', quiet: true, tip: 'Find the base word or root first.', lines: [
      'Which one shows the parts of “transportation”?|trans + port + ation|tran + sport + ation|trans + por + tation',
      'Which one shows the parts of “disagreement”?|dis + agree + ment|disa + gree + ment|dis + agreem + ent',
      'Which one shows the parts of “incredible”?|in + cred + ible|inc + red + ible|in + credi + ble',
      'Which one shows the parts of “international”?|inter + nation + al|intern + ation + al|in + terna + tional',
      'Which one shows the parts of “prehistoric”?|pre + histor + ic|preh + istor + ic|pre + his + toric',
    ], whys: [
      '“trans” means across, “port” means carry, and “ation” is the ending.',
      'The base word is agree, with “dis” in front and “ment” after it.',
      '“in” means not, “cred” means believe, and “ible” means able to be.',
      'The base word is nation. “inter” means between, and “al” is the ending.',
      '“pre” means before, “histor” is from history, and “ic” is the ending.',
    ] },
    { id: 'stress-shift', ask: 'Which beat is the strongest?', quiet: true, tip: 'Call the word out as if to someone far away. Which beat do you stretch and say loudest?', lines: [
      'photograph|pho|to|graph',
      'photography|tog|pho|phy',
      'electric|lec|e|tric',
      'electricity|tri|e|lec',
      'musician|si|mu|cian',
    ], whys: [
      'In photograph the push is right at the start of the word.',
      'Adding “y” moves the push to the second beat of photography.',
      'In electric the push is on the middle beat.',
      'The ending on electricity moves the push one beat later.',
      'In musician the push comes just before the ending.',
    ] },
    { id: 'origin', ask: '', quiet: true, tip: 'Say the words aloud and listen for the sound. For a Māori word, think of things from Aotearoa.', lines: [
      'Which word came from te reo Māori?|kiwi|koala|wombat',
      'Which word starts with a silent p because it came from Greek?|psychology|picture|pretend',
      'Which word came from Italian and has zz said like ts?|pizza|fuzzy|dizzy',
      'Which word came from French and ends with an ay sound?|café|safe|cage',
      'In words from Greek, such as “chaos”, what does ch say?|k|sh|ch',
    ], whys: [
      'The kiwi is a bird of Aotearoa, named in te reo. The other two are from Australia.',
      'It starts with the Greek letters “ps”, and only the “s” is heard.',
      'This Italian food word has “zz” said like a quick “t” and “s” together.',
      'This French word has a mark over the “e”, so it ends like the word day.',
      'In Greek words like chaos, the “ch” makes the sound at the start of kite.',
    ] },
    { id: 'maori-words', ask: '', quiet: true, tip: 'Every beat ends with a vowel. Look for parts that you know.', lines: [
      'Whare means house, and kai means food. What is a wharekai?|a dining hall|a school|a garden',
      'Whare means house, and pukapuka means book. What is a whare pukapuka?|a library|a shop|a kitchen',
      'Wai means water, and wera means hot. What is wai wera?|hot water|cold water|deep water',
      'Which one shows the beats in “whanaungatanga”?|wha-nau-nga-ta-nga|whan-aun-gat-ang-a|w-ha-nau-ng-a-ta-nga',
      'Roa means long, and ao tea means white cloud. Which name has them all?|Aotearoa|Ōtautahi|Rotorua',
    ], whys: [
      'It joins the word for house and the word for food, so it is a house for eating.',
      'It joins house and book, so it is a house of books.',
      'Wai is water and wera is hot. In te reo, the describing word comes second.',
      'Each beat ends with a vowel, and “wh” and “ng” stay together.',
      'It has ao, tea and roa in it, which make long white cloud.',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The scientist looked at the cell under a __.|microscope|microphone|periscope',
      'The book tells her life story. It is a __.|biography|geography|bibliography',
      'Use a __ to see how hot it is.|thermometer|speedometer|kilometre',
      'The two teams’ scores were __, so it was a draw.|identical|identity|identify',
      'Fish and chips wrapped in paper is a __ in our family.|tradition|translation|transition',
    ], whys: [
      'A cell is very tiny, and “micro” means small.',
      '“bio” means life and “graph” means write, so it is the story of a life.',
      '“thermo” means heat, so this tool measures how hot things are.',
      'A draw means both scores were exactly the same.',
      'Something a family does again and again, over the years, has this name.',
    ] },
  ],
};
