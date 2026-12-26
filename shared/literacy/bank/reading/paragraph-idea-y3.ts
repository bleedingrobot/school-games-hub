import type { BankSkill } from '../bank';

/** RS.Y3.CMP.STR.P3: Main idea of a paragraph */
export const PARAGRAPH_IDEA_Y3: BankSkill = {
  id: 'paragraph-idea-y3',
  help: { title: 'Find the main idea', steps: ['Ask what most of the sentences are about.', 'A new paragraph often has a new idea.', 'Pick what fits all the details, not just one.'] },
  texts: {
    pukeko: 'Pūkeko are easy to spot. They have blue chests, red beaks and long legs. ¶ They live in wet places. You can see them near swamps, ponds and rivers.',
    hut: 'Ihaia and Jo looked for things to use. They found sheets, pegs and chairs. ¶ Then they made the hut. They hung up the sheets and pegged them. Last, they crept inside.',
    garden: 'In autumn, Room 3 got the garden ready. We dug, then we pulled out weeds. ¶ In spring, we grew beans. We planted seeds. Then we put in sticks for the beans to climb.',
    gear: 'Firefighters need good gear. Helmets keep their heads safe. Thick gloves look after their hands. Strong boots keep their feet dry.',
    van: 'Our van is very old. The back door sticks. One seat has a big hole in it. The radio only hums. Dad has to push it to get it going!',
    ferry: 'We drove our car onto the ferry. A man showed us where to park. ¶ The trip was fun. First we ate pies. After that, we saw dolphins. Then we saw Picton!',
    gecko: 'Geckos are good at hiding. Some are green, like leaves. Some look just like bark. They keep very still when a bird is near.',
    nan: 'Nan’s walk to school was hard. It was long, and she had bare feet. ¶ My trip is easy. I sit on a warm bus and chat to my friends.',
    pepper: 'Our cat Pepper is a thief. On Monday he took a sock. On Tuesday he took Mum’s glove. Last night he came home with a whole sausage!',
    honey: 'Bees go out to find nectar. They sip it from flowers, then fly home. ¶ In the hive, they make honey. They fan the nectar with their wings. It gets thick and sweet.',
  },
  types: [
    { id: 'main-idea', ask: '', tip: 'Ask what most of the sentences tell you.', lines: [
      'pukeko: What is the first paragraph about?|how pūkeko look|what pūkeko eat|where pūkeko live',
      'gear: What is this paragraph about?|what firefighters wear|how fires start|how to put out a fire',
      'van: What is this paragraph about?|what is wrong with the van|where the van is going|how to fix the van',
      'gecko: What is this paragraph about?|how geckos hide|what geckos eat|where birds look for food',
      'nan: What is the first paragraph about?|how Nan got to school|what Nan did at school|why Nan liked school',
    ] },
    { id: 'next-paragraph', ask: '', tip: 'Read just that paragraph and ask what is new.', lines: [
      'pukeko: What is the second paragraph about?|where pūkeko live|how pūkeko look|how pūkeko swim',
      'hut: What is the second paragraph about?|building the hut|finding things to use|packing up the hut',
      'garden: What is the second paragraph about?|growing the beans|pulling out the weeds|cooking the beans',
      'ferry: What is the second paragraph about?|what they did on the way|how they parked the car|what they did in Picton',
      'honey: What is the second paragraph about?|how honey is made|how bees find flowers|how people get the honey',
    ] },
    { id: 'heading', ask: '', tip: 'A good heading fits every sentence.', lines: [
      'pukeko: Which heading fits the second paragraph?|Homes Near Water|Red and Blue|Long Legs',
      'gear: Which heading fits best?|Dressed to Stay Safe|Big Boots|Fire Trucks at Work',
      'van: Which heading fits best?|Our Worn-out Van|The Hole in the Seat|Dad’s New Van',
      'gecko: Which heading fits best?|Hard to See|Green Leaves|Birds and Trees',
      'nan: Which heading fits the whole text?|Going to School|Nan’s Bare Feet|My Bus Friends',
    ] },
    { id: 'main-sentence', ask: '', tip: 'Look for the sentence that all the others tell more about.', lines: [
      'gear: Which sentence gives the main idea?|Firefighters need good gear.|Helmets keep their heads safe.|Strong boots keep feet dry.',
      'van: Which sentence gives the main idea?|Our van is very old.|The back door sticks.|The radio only hums.',
      'gecko: Which sentence gives the main idea?|Geckos are good at hiding.|Some look just like bark.|Some are green, like leaves.',
      'nan: Which sentence gives the main idea of the second paragraph?|My trip is easy.|I sit on a warm bus.|I chat to my friends.',
      'pepper: Which sentence gives the main idea?|Our cat Pepper is a thief.|On Monday he took a sock.|He came home with a sausage.',
    ] },
    { id: 'add-one', ask: '', tip: 'Say the main idea first. Does the new sentence fit it?', lines: [
      'gear: Which new sentence would fit in this paragraph?|Thick coats keep heat out.|Fire trucks are red.|The siren is very loud.',
      'van: Which new sentence would fit in this paragraph?|The paint is coming off.|Mum rides a bike to work.|We had fish for tea.',
      'gecko: Which new sentence would fit in this paragraph?|Some look like moss.|Geckos can lick their eyes.|Geckos eat moths.',
      'nan: Which new sentence would fit in the first paragraph?|She had to cross a creek.|She was good at maths.|The bus comes at eight.',
      'pepper: Which new sentence would fit in this paragraph?|Once he stole my hat.|He sleeps on my bed.|His fur is soft and black.',
    ] },
    { id: 'after', ask: '', tip: 'Find that part, then read the very next part.', lines: [
      'hut: What did they do just after they hung up the sheets?|pegged them|found the chairs|crept inside',
      'garden: What did Room 3 do just after they planted the seeds?|put in sticks|pulled out weeds|dug the garden',
      'ferry: What did they do just after they ate the pies?|saw dolphins|saw Picton|parked the car',
      'pepper: What did Pepper take just after the sock?|a glove|a sausage|a shoe',
      'honey: What do bees do just after they sip the nectar?|fly home|fan it|find a flower',
    ] },
    { id: 'order', ask: '', tip: 'Check each part of the list with the text.', lines: [
      'hut: Which shows the right order?|find, hang, creep in|hang, find, creep in|creep in, hang, find',
      'garden: Which shows the right order?|dig, weed, plant|plant, dig, weed|weed, plant, dig',
      'ferry: Which shows the right order?|park, pies, dolphins|pies, park, dolphins|dolphins, pies, park',
      'pepper: Which shows the right order?|sock, glove, sausage|glove, sock, sausage|sausage, sock, glove',
      'honey: Which shows the right order?|sip, fly, fan|fly, fan, sip|fan, sip, fly',
    ] },
    { id: 'which-paragraph', ask: '', tip: 'Remember the main idea of each paragraph.', lines: [
      'pukeko: Which paragraph would tell you the colour of its beak?|the first|the second',
      'hut: Which paragraph tells you how the sheets stayed up?|the second|the first',
      'garden: Which paragraph tells you what happened in autumn?|the first|the second',
      'ferry: Which paragraph tells you what they saw at sea?|the second|the first',
      'honey: Which paragraph tells you what bees do inside the hive?|the second|the first',
    ] },
  ],
};
