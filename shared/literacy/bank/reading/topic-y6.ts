import type { BankSkill } from '../bank';

/** RS.Y6.CMP.VOC.P2: Topic words, Year 6 */
export const TOPIC_Y6: BankSkill = {
  id: 'topic-y6',
  help: { title: 'Use what you know from other subjects', steps: ['Which subject is the word from?', 'Think what you learned about it.', 'Check that your meaning fits the sentence.'] },
  types: [
    { id: 'government', ask: '', tip: 'Think about how groups make decisions.', lines: [
      '“The town held an election for mayor.” What did people do?|They voted.|They built a road.|They had a race.',
      '“The law was debated for hours.” What did people do?|gave reasons for each side|went to sleep|wrote a song',
      '“A petition was handed in.” What is on a petition?|names of people who agree|a map of the town|a shopping list',
      '“A majority of the council voted yes.” What is a majority?|more than half|exactly none|the oldest person',
      '“The minister resigned.” What did the minister do?|gave up the job|got a new car|won a vote',
    ] },
    { id: 'matter', ask: '', tip: 'Think about materials and changes in science.', lines: [
      '“The sugar dissolved in the tea.” What happened to it?|It mixed in, out of sight.|It floated on top.|It turned to ice.',
      '“The gas expanded when it got hot.” What does expanded mean?|took up more space|went solid|lost its colour',
      '“Steam condensed on the window.” What formed?|drops of water|sheets of rust|grains of sand',
      '“The change is reversible.” What does that mean?|It can be changed back.|It lasts forever.|It is dangerous.',
      '“Filter the muddy water.” What does a filter do?|catches the solid bits|adds more mud|heats it up',
    ] },
    { id: 'ecosystem', ask: '', tip: 'Think about how living things fit together.', lines: [
      '“Removing one species upset the ecosystem.” What is an ecosystem?|living things and their place|a type of fish|a water pipe',
      '“Fungi are decomposers.” What do decomposers do?|break down dead things|hunt at night|make sunlight',
      '“Stoats are an introduced species.” What does introduced mean here?|brought in by people|always lived here|shy at first',
      '“The birds have adapted to the cold.” What does adapted mean?|changed to suit|flown away from|become ill in',
      '“Grass is a producer in the food chain.” What does a producer do?|makes its own food|eats meat|makes films',
    ] },
    { id: 'numbers', ask: '', tip: 'Think about maths and graphs.', lines: [
      '“The average height was 140 cm.” How do you find an average?|add up, then divide|pick the tallest|measure one person',
      '“It is highly probable that it will rain.” What does probable mean?|likely|impossible|sunny',
      '“Prices rose by 10 percent.” What does percent mean?|out of every hundred|out of every ten|ten dollars each',
      '“The graph shows a steep increase.” What happened?|It went up quickly.|It stayed the same.|It went down slowly.',
      '“The ratio of red to blue is 2 to 1.” What do we know?|There is more red.|There is more blue.|There is no blue.',
    ] },
    { id: 'past', ask: '', tip: 'Think about history.', lines: [
      '“The letter is a primary source.” Who wrote it?|someone who was there|someone in the future|a primary school',
      '“The invention changed daily life.” What is an invention?|something newly made|an old saying|a holiday',
      '“Many people emigrated that year.” What did they do?|left to live elsewhere|stayed home|became rich',
      '“The city was under siege.” What was happening?|An army had surrounded it.|It was having a party.|It was being painted.',
      '“They were allies in the war.” What are allies?|people on the same side|enemies|narrow streets',
    ] },
    { id: 'world', ask: '', tip: 'Think about places around the world.', lines: [
      '“The population doubled.” What is population?|how many people live there|how many cars there are|how hot it is',
      '“It lies near the equator.” What is it like there?|hot|icy|always dark',
      '“The climate is dry.” What does climate mean?|usual weather over years|today’s rain|a type of hill',
      '“It is an urban area.” What would you see?|lots of buildings|only farms|empty ice',
      '“The continent of Africa is huge.” What is a continent?|a very large area of land|a small island|a long river',
    ] },
    { id: 'technology', ask: '', tip: 'Think about digital technology and design.', lines: [
      '“Debug the program.” What should you do?|find and fix mistakes|add an insect|turn it off for good',
      '“The prototype broke in testing.” What is a prototype?|a first working try|the final product|a broken phone',
      '“The app stores your data.” What is data?|information|a password only|a battery',
      '“Follow the algorithm.” What is an algorithm?|a set of steps|a type of robot|a maths prize',
      '“Choose a strong password to stay secure.” What does secure mean?|safe|quick|online',
    ] },
    { id: 'two-meanings', ask: '', tip: 'The word has more than one meaning. Which one fits here?', lines: [
      '“Plot the points on the grid.” What does plot mean here?|mark|a story’s events|a secret plan',
      '“The cell divided in two.” What is a cell here?|a tiny part of a living thing|a room in a jail|a phone',
      '“She chaired the meeting.” What did she do?|led it|sat on it|broke it',
      '“The plates under the land moved.” What are plates here?|huge pieces of Earth’s crust|dinner dishes|metal signs',
      '“The solution was salty.” What is a solution here?|something mixed in liquid|an answer|a problem',
    ] },
  ],
};
