import type { BankSkill } from '../bank';

/** RS.Y5.CMP.VOC.P2: Topic words, Year 5 */
export const TOPIC_Y5: BankSkill = {
  id: 'topic-y5',
  help: { title: 'Use what you know from other subjects', steps: ['Which subject is the word from?', 'Think what you learned about it.', 'A word can mean something else in another subject, so check the sentence.'] },
  types: [
    { id: 'measuring', ask: '', tip: 'Think about measuring in maths.', lines: [
      '“The tank has a capacity of 50 litres.” What does capacity mean here?|how much it can hold|how heavy it is|how old it is',
      '“Find the area of the wall.” What do you find?|the space it covers|its colour|its thickness',
      '“The two paths are parallel.” What do parallel paths do?|never meet|cross once|go in circles',
      '“The temperature dropped below zero.” What was the weather like?|freezing|warm|mild',
      '“Record the data in a table.” What is a table here?|rows and columns|a wooden desk|a list of times tables only',
    ] },
    { id: 'space', ask: '', tip: 'Think about Earth and space.', lines: [
      '“Earth takes a year to orbit the Sun.” What does orbit mean?|travel around|crash into|shine on',
      '“Gravity pulled the ball down.” What is gravity?|a force that pulls|a strong wind|a heavy ball',
      '“The Moon reflects light.” What does reflects mean?|bounces light back|makes its own light|blocks all light',
      '“The axis of Earth is tilted.” What does Earth do around its axis?|spins|stops|melts',
      '“The telescope showed craters.” What is a crater?|a hole made by a hit|a bright star|a cloud',
    ] },
    { id: 'earth', ask: '', tip: 'Think about rocks, rivers and weather.', lines: [
      '“Erosion has worn the cliff away.” What causes erosion?|wind and water|birds singing|new paint',
      '“The volcano is dormant.” What does dormant mean?|quiet for now|erupting today|under the sea',
      '“Lava ran down the hill.” What is lava?|hot melted rock|cold river water|loose sand',
      '“A drought hit the farms.” What was missing?|rain|sun|wind',
      '“The river’s source is in the hills.” What is its source?|where it begins|where it ends|its deepest part',
    ] },
    { id: 'electricity', ask: '', tip: 'Think about forces and electricity.', lines: [
      '“Friction slowed the sledge.” What is friction?|rubbing that slows things|a push from behind|a type of ice',
      '“The circuit was broken, so the bulb went out.” What does a circuit carry?|electricity|water|sound',
      '“Copper is a good conductor.” What does it let through?|electricity|light|air',
      '“Wear an insulating layer.” What does it do?|keeps heat in|lets heat out|makes you wet',
      '“The magnet attracts the pin.” What happens to the pin?|It moves to the magnet.|It moves away.|It melts.',
    ] },
    { id: 'living', ask: '', tip: 'Think about living things.', lines: [
      '“The species is endangered.” What does endangered mean?|at risk of dying out|very dangerous|newly found',
      '“Whales migrate each year.” What do they do?|travel a long way|change colour|sleep all year',
      '“Bees pollinate the flowers.” What does this help the plant do?|make seeds|lose leaves|move',
      '“The leaf absorbs sunlight.” What does absorbs mean?|takes in|throws out|hides from',
      '“It is a nocturnal animal.” When is it awake?|at night|at noon|only in summer',
    ] },
    { id: 'government', ask: '', tip: 'Think about how a country is run.', lines: [
      '“Parliament passed a new law.” What does passed mean here?|agreed to|walked past|threw away',
      '“Every citizen has rights.” What is a right here?|something you are allowed|the opposite of left|a correct answer',
      '“The Treaty was signed in 1840.” What is a treaty?|an agreement between groups|a type of ship|a winter feast',
      '“People protested in the street.” What did they do?|showed they did not agree|cleaned it|had a race',
      '“She was elected leader.” How was she picked?|by votes|by age|by height',
    ] },
    { id: 'trade', ask: '', tip: 'Think about money and trade.', lines: [
      '“New Zealand exports milk.” What does exports mean?|sells to other countries|buys from other countries|throws away',
      '“The shop made a profit.” What did it make?|more than it spent|less than it spent|a new shelf',
      '“We set a budget for the camp.” What is a budget?|a plan for money|a tent|a list of names',
      '“The demand for umbrellas went up.” What happened?|More people wanted them.|Shops ran out of rain.|They cost nothing.',
      '“The goods came by ship.” What are goods here?|things to sell|kind people|well-behaved pets',
    ] },
    { id: 'two-meanings', ask: '', tip: 'The word has more than one meaning. Which one fits the sentence?', lines: [
      '“The current pulled the boat along.” What is a current here?|moving water|happening now|a flow of electricity',
      '“The branch closed on Monday, so we used another bank.” What is a branch here?|an office of a bank|part of a tree|a stick',
      '“The key to the graph is on the left.” What is the key here?|what the colours mean|a piano note|a door opener',
      '“The scale of the map is small.” What does scale tell you?|how sizes compare|how fish are covered|how to climb',
      '“Mark the face of the cube.” What is a face here?|a flat side|a smile|a clock',
    ] },
  ],
};
