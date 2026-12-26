import type { BankSkill } from './bank';

/** NZC English 2026 p. 83: Pick the best way to organise it */
export const ORGANISE_IT: BankSkill = {
  id: 'organise-it',
  help: { title: 'Match the order to your purpose', steps: ['Things that happen one after another suit time order.', 'Why something happens suits cause and effect.', 'How two things are alike or different suits comparing.'] },
  types: [
    { id: 'what-suits', ask: '', tip: 'Think about what your reader wants to find out.', lines: [
      'You are writing about how a town grew over 100 years. What suits it?|time order|a list of rules|two things compared',
      'You are writing about why a river flooded. What suits it?|cause and effect|two things compared|A to Z order',
      'You are writing about how buses and trains differ. What suits it?|two things compared|time order|cause and effect',
      'You are writing about your week at camp, day by day. What suits it?|time order|A to Z order|two things compared',
      'You are writing about why the school garden died. What suits it?|cause and effect|a list of rules|A to Z order',
    ], whys: [
      'The town grew over 100 years, so tell it in order of time.',
      '“why” asks for the causes, and the flood is the effect.',
      '“how buses and trains differ” sets two things side by side.',
      '“day by day” means events in the order they happened.',
      '“why the garden died” asks for causes and their effect.',
    ] },
    { id: 'titles', ask: 'What suits this title?', tip: 'Look for clue words such as why, how alike, or a span of time.', lines: [
      '“Kererū and tūī: alike or different?”|compare and contrast|time order|cause and effect',
      '“Why do our beaches wear away?”|cause and effect|compare and contrast|time order',
      '“From egg to butterfly”|time order|compare and contrast|an A to Z list',
      '“Town life or farm life?”|compare and contrast|cause and effect|time order',
      '“What made the lights go out?”|cause and effect|an A to Z list|compare and contrast',
    ], whys: [
      '“alike or different” asks you to compare two birds.',
      '“Why” asks for the causes of the wearing away.',
      '“From egg to butterfly” shows stages that happen in order.',
      '“or” sets town life beside farm life to compare them.',
      '“What made” asks for the cause.',
    ] },
    { id: 'shape', ask: 'What is this plan using?', tip: 'Ask how one point in the plan leads to the next.', lines: [
      'First the eggs, next the tadpoles, then the frogs.|time order|compare and contrast|cause and effect',
      'Heavy rain, so full drains, so a wet road.|cause and effect|compare and contrast|an A to Z list',
      'Cats purr, but dogs do not. Both make good pets.|compare and contrast|time order|cause and effect',
      'In 1990 a shed, in 2005 a hall, today a school.|time order|an A to Z list|compare and contrast',
      'No shade, so hot seats, so nobody sits there.|cause and effect|an A to Z list|compare and contrast',
    ], whys: [
      '“First”, “next” and “then” show events in order of time.',
      'Each “so” shows one thing causing the next.',
      'It shows how cats and dogs differ and how they are alike.',
      'The dates go from 1990 to 2005 to today, oldest to newest.',
      'Each “so” shows one thing causing the next.',
    ] },
    { id: 'story-part', ask: 'Which part of a story is this?', tip: 'A story usually sets the scene, meets trouble, then sorts it out.', lines: [
      'Long ago, a girl called Mei lived beside a quiet bay.|the opening|the problem|the ending',
      'Suddenly, the dinghy began to drift away.|the problem|the opening|the ending',
      'At last, the dinghy was tied up and all was well.|the ending|the opening|the problem',
      'Just then, Leo saw that the map was missing.|the problem|the ending|the opening',
      'From that day on, the two friends always shared.|the ending|the problem|the opening',
    ], whys: [
      '“Long ago” sets the scene and tells us who and where.',
      'A dinghy drifting away is trouble that needs fixing.',
      '“At last” and “all was well” show the trouble is sorted.',
      'A missing map is trouble for Leo.',
      '“From that day on” tells what happened after it all.',
    ] },
    { id: 'best-topic', ask: '', tip: 'What does each topic need: steps in order, reasons, two sides, a problem to solve or a list?', lines: [
      'Which topic suits time order best?|the steps in making bread|apples beside pears|why ice melts',
      'Which topic suits cause and effect best?|why a slip closed the road|a diary of a holiday|two kinds of boat',
      'Which topic suits compare and contrast best?|netball beside basketball|how to plant a seed|why puddles dry up',
      'Which topic suits a story best?|a lost puppy finds its way|the facts about tin|how to fix a flat tyre',
      'Which topic suits A to Z order best?|a list of bird names|how a chick hatches|why the pipe burst',
    ], whys: [
      'Making bread has steps that happen one after another.',
      'Why a slip closed the road is about a cause and its effect.',
      'Netball and basketball can be set side by side.',
      'A lost puppy has a problem to solve, as stories do.',
      'A list of names can be sorted by first letter.',
    ] },
    { id: 'signal-words', ask: '', tip: 'Say the words in a sentence and hear what they link.', lines: [
      'Which words would you use most to show time order?|first, next, finally|because, so, as a result|both, but, unlike',
      'Which words would you use most to show cause and effect?|because, so, as a result|first, next, finally|both, but, unlike',
      'Which words would you use most to compare two things?|both, but, unlike|first, next, finally|because, so, as a result',
      'Which words would best help a reader follow a recipe?|then, after that, last|however, whereas, too|since, therefore, so',
      'Which words would best explain why a bridge was closed?|this led to, because of|in the same way, both|once upon a time, one day',
    ], whys: [
      '“first”, “next” and “finally” put events in order.',
      '“because” and “so” link a cause to what it made happen.',
      '“both”, “but” and “unlike” show what is alike or different.',
      'A recipe is done in steps, and these words mark the order.',
      '“this led to” and “because of” point to a cause.',
    ] },
    { id: 'opening', ask: 'Which opening fits?', tip: 'The first sentence should promise the kind of writing to come.', lines: [
      'A piece that compares two sports:|Netball and hockey are alike.|First, lace up your boots.|The rain caused big puddles.',
      'A piece that uses time order:|Our marae began as one hall.|Frogs and toads are not alike.|Litter harms our stream.',
      'A piece about causes and effects:|Litter can block our drains.|Monday was our first day.|Kiwi and moa were both birds.',
      'A story told in order:|Ana woke to a strange tapping.|Glass is made from sand.|Cats and rabbits differ.',
      'A piece on how to make something:|Start by folding the paper.|Both kites fly well.|Floods have many causes.',
    ], whys: [
      'It names two sports and says they are alike.',
      '“began as” starts to tell how something changed over time.',
      '“can block” shows a cause and what it does.',
      'It starts with a person and an event, as a story does.',
      '“Start by” gives the first step in making something.',
    ] },
    { id: 'purpose', ask: 'What helps the reader most?', tip: 'Think about who is reading and what they need to do.', lines: [
      'New pupils need to find your classroom.|steps in walking order|a story about your teacher|two rooms compared',
      'A family is choosing between two campsites.|the two sites compared|the history of one site|a story about a camper',
      'The council asks why the park floods.|the causes, then the effects|a list of park games|a day at the park in order',
      'Little children want to hear about a brave kea.|a story with a clear ending|a chart of bird facts|a list of rules',
      'Visitors want to know how your school has changed.|events from oldest to newest|teachers in A to Z order|two lunch menus compared',
    ], whys: [
      'New pupils need to walk there, so give the steps in order.',
      'To choose, the family needs both campsites side by side.',
      '“why” the park floods needs causes and what they lead to.',
      'Little children enjoy a story, and this one can tell of a brave kea.',
      'Change is easiest to see from the oldest event to the newest.',
    ] },
  ],
};
