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
    ], whys: [
      '“The next morning” jumps to a new time.',
      '“At the beach” moves to a new place.',
      'It turns from what kiwi eat to where they nest, a new topic.',
      '“Later that day” jumps to a new time.',
      '“Back at home” moves to a new place.',
    ] },
    { id: 'how', ask: '', tip: 'Think about what you see on a page where one paragraph ends and another begins.', lines: [
      'How can you show a new paragraph?|leave a line space|write in capitals|use a red pen',
      'What can you do to the first line of a new paragraph?|indent it|underline it|cross it out',
      'Which one tells a reader a new paragraph has begun?|a gap above the line|a comma in the line|a very long word',
      'What does it mean to indent a line?|start it a little way in|end it with a full stop|write it in big letters',
      'You skip a line on your page. What are you showing?|a new paragraph|a spelling mistake|the end of a word',
    ], whys: [
      'An empty line between blocks of writing shows where one ends.',
      'To indent is to start the line a little way in from the edge.',
      'The empty space stands out and separates the two parts.',
      'The first word sits further from the edge than the other lines.',
      'A skipped line separates one paragraph from the next.',
    ] },
    { id: 'why', ask: 'Why is a new paragraph needed here?', tip: 'Compare the two sentences. What is different in the second one?', lines: [
      '“We ate lunch. An hour later, we set off again.”|the time changes|the speaker changes|the topic is food',
      '“Mum was in the kitchen. Out in the shed, Dad sawed wood.”|the place changes|the time of year changes|someone is speaking',
      '“Seals swim well. Their food is mostly fish.”|the topic changes|the place changes|the speaker changes',
      '“‘I’m ready,’ said Mei. ‘Not me,’ said Sione.”|the speaker changes|the place changes|a year has passed',
      '“The hall was empty. A week later, it was packed.”|the time changes|a new person speaks|the topic is paint',
    ], whys: [
      '“An hour later” shows that time has passed.',
      'We move from the kitchen to the shed.',
      'It goes from how seals swim to what they eat.',
      'First Mei talks, then Sione does.',
      '“A week later” shows that time has moved on.',
    ] },
    { id: 'opener', ask: 'Which words would best open the new paragraph?', tip: 'What has changed: the time, the place or the topic, or is it the end? Which words show that?', lines: [
      'The story jumps to the following day.|The next morning,|For example,|Because of that,',
      'The story moves to another place.|Over at the farm,|Such as,|As well as that,',
      'A report turns from looks to food.|When it comes to food,|As for its colour,|As for its size,',
      'The story goes back to long ago.|Many years before,|Right this second,|The next day,',
      'A list of reasons reaches its end.|Finally,|Firstly,|For example,',
    ], whys: [
      '“The next morning” tells the reader it is now the following day.',
      '“Over at” points to somewhere else.',
      'It names food as the new thing the report is about.',
      '“before” takes the reader back in time.',
      'This word tells the reader that the last reason is coming.',
    ] },
    { id: 'speaker', ask: 'Which words should start on a new line?', tip: 'Each time a different person talks, they get their own line.', lines: [
      '“Who’s there?” said Ben. “It’s me,” said Mei.|“It’s me,”|said Ben.|said Mei.',
      '“Can I help?” asked Tama. “Yes please,” said Nana.|“Yes please,”|asked Tama.|said Nana.',
      '“Look!” cried Ana. “Where?” asked Leo.|“Where?”|cried Ana.|asked Leo.',
      '“I’m cold,” said Hana. “Have my jacket,” said Koro.|“Have my jacket,”|said Hana.|said Koro.',
      '“Is it far?” asked Mia. “Not very,” said Dad.|“Not very,”|asked Mia.|said Dad.',
    ], why: 'A different person starts talking here, so their words go on a new line.' },
    { id: 'breaks-off', ask: 'Which sentence should begin a new paragraph?', tip: 'Say what the paragraph is about. Ask of each sentence: is it about that?', lines: [
      'The paragraph is about a cat’s looks.|She likes to eat fish.|Her fur is black.|Her eyes are green.',
      'The paragraph is about packing a bag.|The bus ride was long.|I rolled up my togs.|I added a towel.',
      'The paragraph is about where eels live.|People can cook them.|They hide under banks.|Some live in lakes.',
      'The paragraph is about a morning at home.|At school, we had maths.|I ate my porridge.|I brushed my teeth.',
      'The paragraph is about planting seeds.|In summer we picked beans.|We dug small holes.|We popped a seed in each.',
    ], whys: [
      'Eating fish is not about how the cat looks.',
      'A bus ride is not about packing the bag.',
      'Cooking eels is not about where they live.',
      'Maths at school is not part of the morning at home.',
      'Picking beans is not about planting the seeds.',
    ] },
    { id: 'how-many', ask: 'How many paragraphs would suit this plan?', tip: 'Count the separate main ideas.', lines: [
      'how kiwi look, then what kiwi eat|two|one|five',
      'a trip: the drive, the beach, the trip home|three|one|six',
      'just one idea: why I like my bike|one|four|ten',
      'a bird: looks, food, nest and calls|four|one|two',
      'morning, lunchtime, afternoon, evening, night|five|two|one',
    ], whys: [
      'Looks and food are two main ideas, so each gets a paragraph.',
      'The drive, the beach and the trip home are three parts.',
      'There is only one main idea, liking the bike.',
      'Looks, food, nest and calls are four topics.',
      'There are five times of day, and each is its own part.',
    ] },
    { id: 'together', ask: 'Which sentence belongs in the same paragraph?', tip: 'Pick the one that stays on the same idea.', lines: [
      '“Our garden has many vegetables.”|There are carrots and beans.|My uncle drives a truck.|Next week is the school fair.',
      '“The tramp up the hill was steep.”|My legs ached on the way up.|Dinner that night was pasta.|I have a new pencil case.',
      '“Penguins are great swimmers.”|Flippers push them along.|Ostriches live in Africa.|Our pool opens in summer.',
      '“Dad makes tasty pancakes.”|He flips them high in the pan.|He mows the lawn on Sunday.|Our letterbox is green.',
      '“The night sky was clear.”|Stars sparkled above the tent.|At breakfast we had toast.|The car needed petrol.',
    ], whys: [
      'Carrots and beans are vegetables in the garden.',
      'Aching legs tell more about the steep tramp.',
      'Flippers help explain why penguins swim so well.',
      'Flipping pancakes tells more about how Dad makes them.',
      'Sparkling stars tell more about the clear night sky.',
    ] },
  ],
};
