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
    ] },
    { id: 'same-family', ask: '', quiet: true, tip: 'The words share a part that means the same.', lines: [
      'Which word belongs with “signal” and “signature”?|design|sing|single',
      'Which word belongs with “muscle” and “muscular”?|muscles|mussel|museum',
      'Which word belongs with “medical” and “medicine”?|medic|medal|middle',
      'Which word belongs with “sphere” and “spherical”?|hemisphere|spear|spiral',
      'Which word belongs with “create” and “creative”?|creation|crater|cremate',
    ] },
    { id: 'hidden-sound', ask: '', quiet: true, tip: 'A silent letter can be heard in another word from the family.', lines: [
      'In which word can you hear the g that is silent in “sign”?|signal|signed|signing',
      'In which word can you hear the b that is silent in “crumb”?|crumble|crumbs|crummy',
      'In which word can you hear the n that is silent in “autumn”?|autumnal|autumns|August',
      'In which word can you hear the c that is silent in “muscle”?|muscular|muscles|muscled',
      'In which word can you hear the t that is silent in “soften”?|soft|softens|sofa',
    ] },
    { id: 'parts', ask: '', quiet: true, tip: 'Find the base word or root first.', lines: [
      'Which one shows the parts of “transportation”?|trans + port + ation|tran + sport + ation|trans + por + tation',
      'Which one shows the parts of “disagreement”?|dis + agree + ment|disa + gree + ment|dis + agreem + ent',
      'Which one shows the parts of “incredible”?|in + cred + ible|inc + red + ible|in + credi + ble',
      'Which one shows the parts of “international”?|inter + nation + al|intern + ation + al|in + terna + tional',
      'Which one shows the parts of “prehistoric”?|pre + histor + ic|preh + istor + ic|pre + his + toric',
    ] },
    { id: 'stress-shift', ask: 'Which beat is the strongest?', quiet: true, tip: 'The strong beat can move when an ending is added.', lines: [
      'photograph|pho|to|graph',
      'photography|tog|pho|phy',
      'electric|lec|e|tric',
      'electricity|tri|e|lec',
      'musician|si|mu|cian',
    ] },
    { id: 'origin', ask: '', quiet: true, tip: 'The language a word came from can change how it is said.', lines: [
      'Which word came from te reo Māori?|kiwi|koala|wombat',
      'Which word starts with a silent p because it came from Greek?|psychology|picture|pretend',
      'Which word came from Italian and has zz said like ts?|pizza|fuzzy|dizzy',
      'Which word came from French and ends with an ay sound?|café|safe|cage',
      'In words from Greek, such as “chaos”, what does ch say?|k|sh|ch',
    ] },
    { id: 'maori-words', ask: '', quiet: true, tip: 'Every beat ends with a vowel. Look for parts that you know.', lines: [
      'Whare means house, and kai means food. What is a wharekai?|a dining hall|a school|a garden',
      'Whare means house, and pukapuka means book. What is a whare pukapuka?|a library|a shop|a kitchen',
      'Wai means water, and wera means hot. What is wai wera?|hot water|cold water|deep water',
      'Which one shows the beats in “whanaungatanga”?|wha-nau-nga-ta-nga|whan-aun-gat-ang-a|w-ha-nau-ng-a-ta-nga',
      'Roa means long, and ao tea means white cloud. Which name has them all?|Aotearoa|Ōtautahi|Rotorua',
    ] },
    { id: 'fits', ask: 'Which word fits?', quiet: true, tip: 'Read each part, right to the end.', lines: [
      'The scientist looked at the cell under a __.|microscope|microphone|periscope',
      'The book tells her life story. It is a __.|biography|geography|bibliography',
      'Use a __ to see how hot it is.|thermometer|speedometer|kilometre',
      'The two teams’ scores were __, so it was a draw.|identical|identity|identify',
      'Fish and chips wrapped in paper is a __ in our family.|tradition|translation|transition',
    ] },
  ],
};
