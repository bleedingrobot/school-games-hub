import type { BankSkill } from './bank';

/** NZC English 2026 p. 76: Assumption or evidence */
export const ASSUMPTION: BankSkill = {
  id: 'assumption',
  help: { title: 'Is there proof?', steps: ['An assumption is believed without proof.', 'Evidence is something you can see, check or count.', 'Ask: how do we know?'] },
  types: [
    { id: 'name-it', ask: '', tip: 'Has anyone checked it, or is it a guess about what something means?', lines: [
      '“He didn’t wave. He must hate me.” What is this?|an assumption|a proven fact|a question',
      '“The scales show the bag is 3 kg.” What is this based on?|a measurement|a guess|a wish',
      '“She has glasses, so she must love reading.” What is this?|an assumption|a measurement|a question',
      '“I counted the chairs and there are 28.” What is this?|a checked fact|an assumption|an opinion',
      '“It’s a new pupil, so they must be shy.” What is this?|an assumption|a proven fact|an instruction',
    ], whys: [
      'Nobody checked why he didn’t wave. There could be many reasons.',
      'Scales measure weight, so the number comes from a real reading.',
      'Wearing glasses does not show what she likes to do.',
      'Someone counted, so the number has been checked.',
      'Being new does not prove how someone feels.',
    ] },
    { id: 'check-question', ask: '', quiet: true, tip: 'Pick the question that asks for proof.', lines: [
      'Which question checks for evidence?|How do you know?|What’s your name?|Are you finished?',
      'Which question checks for evidence?|Did anyone see it happen?|Would you like a turn?|Isn’t that just awful?',
      'Which question checks for evidence?|Where did you read that?|Do you want it to be true?|Who else is hungry?',
      'Ben says the hall is booked. Which question checks it?|Is it on the booking list?|Do you like the hall?|Why are halls so big?',
      'Mia says the stream is cleaner. Which question checks it?|What did the tests show?|Do you enjoy streams?|Shall we go for a swim?',
    ], whys: [
      'It asks what proof there is.',
      'A person who saw it can give real evidence.',
      'It asks for the source, so you can check it.',
      'A booking list is a record that shows if it is true.',
      'Test results can show if the water really is cleaner.',
    ] },
    { id: 'which-evidence', ask: 'Which is evidence for it?', quiet: true, tip: 'Evidence is something seen or recorded about this exact case.', lines: [
      'The dairy is shut today.|A sign on the door says so.|Shops often shut on holidays.|I have a feeling it is.',
      'A possum has been in the garden.|The night camera filmed one.|Possums like gardens.|My friend thinks so.',
      'Tama has been practising the guitar.|I heard Tama play each night.|Tama owns a guitar.|Tama seems the musical type.',
      'It rained overnight.|The rain gauge holds 8 mm.|It often rains in winter.|The forecast said it might.',
      'The class has read more this term.|The reading log lists more.|The class likes the new shelf.|It feels like they have.',
    ], whys: [
      'The sign can be seen, and it is about today.',
      'The camera recorded a possum in that garden.',
      'Someone actually heard the playing, night after night.',
      'The gauge measured the rain that fell.',
      'The log is a written count of what was read.',
    ] },
    { id: 'goes-beyond', ask: 'Which one goes further than what was seen?', quiet: true, tip: 'Two of these only report. One adds a reason nobody saw.', lines: [
      'You see an empty seat.|Priya skipped school.|The seat is empty.|No bag is on the desk.',
      'You see Leo frowning at a page.|Leo hates the book.|Leo is frowning.|Leo is looking at a page.',
      'You see muddy prints on the floor.|The dog did this.|There is mud on the floor.|The prints go to the door.',
      'You see Ana leave the game early.|Ana is a bad loser.|Ana has left the game.|The game is still going.',
      'You see lights off at the neighbours’ house.|They have gone on holiday.|The windows are dark.|No car is in the drive.',
    ], whys: [
      'You see a seat, not why nobody is in it.',
      'A frown does not show how Leo feels about the book.',
      'Nobody saw what made the prints.',
      'Leaving early does not tell you why, or what sort of person Ana is.',
      'Dark windows don’t tell you where the neighbours are.',
    ] },
    { id: 'hidden-belief', ask: 'What is being assumed?', tip: 'Find what has to be true for the speaker’s words to make sense.', lines: [
      '“Bring your togs. We’ll swim after lunch.”|The water will be swimmable|Lunch will be sandwiches|Togs cost a lot',
      '“Leo can reach it soon. His dad is tall.”|Leo will grow tall like Dad|The shelf is broken|Leo’s dad is at home',
      '“No need to label the boxes. We’ll remember.”|Memory will be good enough|The boxes are made of card|Labels come in one colour',
      '“Nana won’t want a video call. She’s 70.”|Old people don’t like screens|Nana has a birthday soon|Video calls are short',
      '“Let’s sell ice blocks. It will be hot.”|Heat will make people buy them|Ice blocks are frozen|The stall needs a sign',
    ], whys: [
      'A swim is only planned if the water will be all right to swim in.',
      'Dad’s height only matters if Leo is going to grow like Dad.',
      'Skipping labels only works if nobody forgets what is in each box.',
      'Age is the only reason given, so it assumes older people dislike video calls.',
      'The plan to sell depends on hot people wanting to buy ice blocks.',
    ] },
    { id: 'other-reason', ask: 'What else could explain it?', quiet: true, tip: 'Look for a different cause that fits what happened.', lines: [
      '“Leo yawned, so my story is dull.”|Leo slept badly last night|The story bored Leo|Leo found it dull too',
      '“Mei hasn’t replied, so Mei is cross with me.”|Mei’s phone may be flat|Mei is upset with me|Mei is annoyed by my text',
      '“The plant is yellow, so someone neglected it.”|It may have a disease|No one cared for it|People forgot all about it',
      '“Aroha sat alone, so nobody likes Aroha.”|Aroha wanted quiet to read|Aroha has no friends|Others chose to avoid Aroha',
      '“The bus was empty, so no one uses it.”|It was a quiet time of day|People never catch it|Nobody in town rides it',
    ], whys: [
      'Being tired can make anyone yawn, however good the story is.',
      'A flat phone would stop a reply, with no anger at all.',
      'Sickness can turn leaves yellow, even with good care.',
      'Someone may sit alone by choice, to read in peace.',
      'At some times of day few people need the bus.',
    ] },
    { id: 'test-it', ask: 'What would best test the idea?', quiet: true, tip: 'Choose a check that could show the idea is wrong.', lines: [
      'Sam thinks the hens lay less because of the cold.|record eggs and temperatures|ask if Sam likes hens|buy a second coop',
      'Hana thinks plants grow better near the window.|compare plants in two spots|water the window plant more|look at one plant once',
      'Kai thinks fewer pupils bike on wet days.|count bikes in rain and sun|ask one friend who walks|count bikes on one dry day',
      'Mia thinks the class is noisier after lunch.|measure noise at several times|listen only after lunch|ask who had the best lunch',
      'Ben thinks his paper plane flies far due to its wings.|change the wings and retest|throw the same plane once|colour the wings red',
    ], whys: [
      'Records show if laying really drops when it is colder.',
      'Growing plants in both places lets you see which does better.',
      'Counting on both kinds of day lets you compare them.',
      'Measuring at several times shows whether after lunch is truly louder.',
      'Changing only the wings shows if they make the difference.',
    ] },
    { id: 'careful-words', ask: 'Which says only what is known?', quiet: true, tip: 'Pick the sentence that adds no guess about causes or feelings.', lines: [
      'You sent Mei a message an hour ago.|Mei has not replied yet.|Mei is ignoring me.|Mei must have lost the phone.',
      'Wiremu’s chair is empty at nine.|Wiremu isn’t here at nine.|Wiremu has slept in again.|Wiremu must be unwell.',
      'A window is cracked beside a ball.|A ball is by a cracked window.|Someone kicked it through.|The kids were being careless.',
      'Tama scored lower than last time.|Tama’s score went down.|Tama did not bother to study.|Tama has stopped caring.',
      'The bin by the gate is full.|The gate bin is full.|The cleaner forgot the bin.|People here love to litter.',
    ], whys: [
      'You only know that no reply has come.',
      'You can see Wiremu is missing, but not why.',
      'It tells where things are, not how the window broke.',
      'The scores show a drop, but not the reason.',
      'It reports the full bin without blaming anyone.',
    ] },
  ],
};
