import type { BankSkill } from '../bank';

/** RS.Y4.CMP.VOC.P2: Topic words, Year 4 */
export const TOPIC_Y4: BankSkill = {
  id: 'topic-y4',
  help: { title: 'Use what you know from other subjects', steps: ['Which subject is the word from?', 'Think what you learned about it.', 'Check that it fits the sentence.'] },
  types: [
    { id: 'heating', ask: '', tip: 'Think about heating and cooling in science.', lines: [
      '“The ice reached its melting point.” What happened next?|It turned to water.|It got colder.|It turned to rock.',
      '“The puddle evaporated in the sun.” Where did the water go?|into the air|into the drain|into a bucket',
      '“The water began to boil.” What would you see?|bubbles and steam|ice and snow|mud and leaves',
      '“The jelly set in the fridge.” What happened to it?|It went firm.|It went runny.|It caught fire.',
      '“The lake was frozen.” What was the top of the lake?|ice|steam|sand',
    ] },
    { id: 'living', ask: '', tip: 'Think about plants and animals.', lines: [
      '“The kererū is a native bird.” What does native mean here?|from this place naturally|very colourful|kept as a pet',
      '“Hawks are predators.” What do predators do?|hunt other animals|eat only leaves|sleep all winter',
      '“The seeds began to germinate.” What did the seeds do?|start to grow|dry out|blow away',
      '“Its habitat is the forest floor.” What is a habitat?|where it lives|what it eats|how it moves',
      '“The moth used camouflage on the bark.” What did it do?|blended in|flew away|made a noise',
    ] },
    { id: 'maths', ask: '', tip: 'Think about maths time.', lines: [
      '“Share the grapes equally.” How should you share them?|the same number each|most to the oldest|one person gets all',
      '“Measure the perimeter of the field.” What do you measure?|the distance around it|the grass height|how heavy it is',
      '“Estimate how many shells there are.” What should you do?|make a sensible guess|count every shell|draw a shell',
      '“The total was 40.” What does total mean?|all of it added up|the part left over|the smallest number',
      '“Cut the cake into quarters.” How many equal parts?|4|2|3',
    ] },
    { id: 'maps', ask: '', tip: 'Think about maps and places.', lines: [
      '“The village is on the coast.” What is it beside?|the sea|a desert|a volcano',
      '“Wellington is the capital of New Zealand.” What does capital mean here?|where the government is|a big letter|lots of money',
      '“The compass pointed north.” What does a compass help you find?|direction|time|weight',
      '“They crossed the border.” What is a border?|the line between places|a long bridge|a type of boat',
      '“Use the key to read the map.” What is the map’s key?|a list of what signs mean|something to open doors|the map’s title',
    ] },
    { id: 'body', ask: '', tip: 'Think about health and the body.', lines: [
      '“Her pulse was fast after the race.” What was fast?|her heartbeat|her shoes|her voice',
      '“Milk helps your skeleton stay strong.” What is your skeleton?|your bones|your hair|your skin',
      '“Stretch each muscle before you run.” What do muscles help you do?|move|hear|taste',
      '“Eat a balanced diet.” What does a balanced diet have?|different healthy foods|only one food|food on a scale',
      '“The dentist checked for decay.” What was being checked?|teeth|ears|knees',
    ] },
    { id: 'past', ask: '', tip: 'Think about people and the past.', lines: [
      '“Her ancestors came by waka.” Who are her ancestors?|family from long ago|her classmates|her children',
      '“The old tools are on display at the museum.” What is a museum for?|showing special things|selling food|playing sport',
      '“The settlers built a hut.” Who were the settlers?|people who came to live there|people passing by|people in a play',
      '“A century ago, there were few cars.” How long is a century?|100 years|10 years|1000 years',
      '“They kept the tradition.” What is a tradition?|something passed down|a brand new idea|a type of stairs',
    ] },
    { id: 'community', ask: '', tip: 'Think about how people live and work together.', lines: [
      '“The council fixed the playground.” Who are the council?|people who run the town|children at the park|shop workers',
      '“She is a volunteer at the library.” What does a volunteer do?|helps without pay|borrows books|buys the library',
      '“We follow the rules so it is fair.” What do rules do?|say what we can do|tell us a story|show the time',
      '“The factory produces shoes.” What does it do with shoes?|makes them|wears them|loses them',
      '“Recycle the cans.” What happens to recycled cans?|They get used again.|They get buried.|They turn to dust.',
    ] },
    { id: 'arts-tech', ask: '', tip: 'Think about music, art and technology.', lines: [
      '“The tempo of the song sped up.” What is the tempo?|how fast it goes|how loud it is|who sings it',
      '“The first design did not work.” What is a design?|a plan for making something|a finished song|a mistake',
      '“Sketch the bird first.” What should you do?|draw it quickly|paint a wall|feed it',
      '“The robot has a sensor.” What does a sensor do?|notices things|plays music|holds water',
      '“They sang in harmony.” What did they sing?|notes that fit together|no notes at all|a different song each',
    ] },
  ],
};
