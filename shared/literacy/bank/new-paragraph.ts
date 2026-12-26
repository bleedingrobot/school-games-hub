import type { BankSkill } from './bank';

/** NZC English 2026 p. 72: Where a new paragraph starts */
export const NEW_PARAGRAPH: BankSkill = {
  id: 'new-paragraph',
  help: { title: 'A new idea gets a new paragraph', steps: ['Start one for a new time, place, topic or speaker.', 'Leave a line space or indent the first line.'] },
  types: [
    { id: 'where', ask: 'Where could a new paragraph start?', tip: 'Find where the time, place or idea changes.', lines: [
      '“They went to bed. The next morning, it had snowed.”|at “The next morning”|at “to bed”|at “it had snowed”',
      '“We packed the car. At the beach, the sun was hot.”|at “At the beach”|at “the car”|at “was hot”',
      '“Kiwi eat worms. Their nests are in burrows.”|at “Their nests”|at “eat worms”|at “in burrows”',
      '“Ana fed the hens. Later that day, a storm blew in.”|at “Later that day”|at “the hens”|at “blew in”',
      '“The game ended. Back at home, Leo had a bath.”|at “Back at home”|at “game ended”|at “had a bath”',
    ] },
    { id: 'how', ask: '', tip: 'Think about what you see on a page where one paragraph ends and another begins.', lines: [
      'How can you show a new paragraph?|leave a line space|write in capitals|use a red pen',
      'What can you do to the first line of a new paragraph?|indent it|underline it|cross it out',
      'Which one tells a reader a new paragraph has begun?|a gap above the line|a comma in the line|a very long word',
      'What does it mean to indent a line?|start it a little way in|end it with a full stop|write it in big letters',
      'You skip a line on your page. What are you showing?|a new paragraph|a spelling mistake|the end of a word',
    ] },
    { id: 'why', ask: 'Why is a new paragraph needed here?', tip: 'Compare the two sentences. What is different in the second one?', lines: [
      '“We ate lunch. An hour later, we set off again.”|the time changes|the speaker changes|the topic is food',
      '“Mum was in the kitchen. Out in the shed, Dad sawed wood.”|the place changes|the time of year changes|someone is speaking',
      '“Seals swim well. Their food is mostly fish.”|the topic changes|the place changes|the speaker changes',
      '“‘I’m ready,’ said Mei. ‘Not me,’ said Sione.”|the speaker changes|the place changes|a year has passed',
      '“The hall was empty. A week later, it was packed.”|the time changes|a new person speaks|the topic is paint',
    ] },
    { id: 'opener', ask: 'Which words would best open the new paragraph?', tip: 'The question tells you what has changed. Which words signal that?', lines: [
      'The story jumps to the following day.|The next morning,|For example,|Because of that,',
      'The story moves to another place.|Over at the farm,|Such as,|As well as that,',
      'A report turns from looks to food.|When it comes to food,|As for its colour,|As for its size,',
      'The story goes back to long ago.|Many years before,|Right this second,|The next day,',
      'A list of reasons reaches its end.|Finally,|Firstly,|For example,',
    ] },
    { id: 'speaker', ask: 'Which words should start on a new line?', tip: 'Each time a different person talks, they get their own line.', lines: [
      '“Who’s there?” said Ben. “It’s me,” said Mei.|“It’s me,”|said Ben.|said Mei.',
      '“Can I help?” asked Tama. “Yes please,” said Nana.|“Yes please,”|asked Tama.|said Nana.',
      '“Look!” cried Ana. “Where?” asked Leo.|“Where?”|cried Ana.|asked Leo.',
      '“I’m cold,” said Hana. “Have my jacket,” said Koro.|“Have my jacket,”|said Hana.|said Koro.',
      '“Is it far?” asked Mia. “Not very,” said Dad.|“Not very,”|asked Mia.|said Dad.',
    ] },
    { id: 'breaks-off', ask: 'Which sentence should begin a new paragraph?', tip: 'One sentence leaves the topic behind.', lines: [
      'The paragraph is about a cat’s looks.|She likes to eat fish.|Her fur is black.|Her eyes are green.',
      'The paragraph is about packing a bag.|The bus ride was long.|I rolled up my togs.|I added a towel.',
      'The paragraph is about where eels live.|People can cook them.|They hide under banks.|Some live in lakes.',
      'The paragraph is about a morning at home.|At school, we had maths.|I ate my porridge.|I brushed my teeth.',
      'The paragraph is about planting seeds.|In summer we picked beans.|We dug small holes.|We popped a seed in each.',
    ] },
    { id: 'how-many', ask: 'How many paragraphs would suit this plan?', tip: 'Count the separate main ideas.', lines: [
      'how kiwi look, then what kiwi eat|two|one|five',
      'a trip: the drive, the beach, the trip home|three|one|six',
      'just one idea: why I like my bike|one|four|ten',
      'a bird: looks, food, nest and calls|four|one|two',
      'morning, lunchtime, afternoon, evening, night|five|two|one',
    ] },
    { id: 'together', ask: 'Which sentence belongs in the same paragraph?', tip: 'Pick the one that stays on the same idea.', lines: [
      '“Our garden has many vegetables.”|There are carrots and beans.|My uncle drives a truck.|Next week is the school fair.',
      '“The tramp up the hill was steep.”|My legs ached on the way up.|Dinner that night was pasta.|I have a new pencil case.',
      '“Penguins are great swimmers.”|Flippers push them along.|Ostriches live in Africa.|Our pool opens in summer.',
      '“Dad makes tasty pancakes.”|He flips them high in the pan.|He mows the lawn on Sunday.|Our letterbox is green.',
      '“The night sky was clear.”|Stars sparkled above the tent.|At breakfast we had toast.|The car needed petrol.',
    ] },
  ],
};
