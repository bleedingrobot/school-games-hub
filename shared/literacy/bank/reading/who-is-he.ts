import type { BankSkill } from '../bank';

/** RS.Y2.CMP.SEN.P2: Who does “he” mean? */
export const WHO_IS_HE: BankSkill = {
  id: 'who-is-he',
  help: { title: 'Find who it is about', steps: ['Words like he, she, it and they stand for someone or something.', 'Look back to the sentence before.', 'Swap the name in. Does it make sense?'] },
  types: [
    { id: 'he-she', ask: '', tip: 'Look back to find the person.', lines: [
      '“Tama found a crab. He put it back in the sea.” Who does “He” mean?|Tama|the crab|the sea',
      '“Lucy has a new bike. She rides it to school.” Who does “She” mean?|Lucy|the bike|the school',
      '“Dad lost the keys. He looked under the mat.” Who does “He” mean?|Dad|the mat|the keys',
      '“Mum fed the ducks. Then she sat down.” Who does “she” mean?|Mum|the ducks|the seat',
      '“Koro made a kite. He gave it to me.” Who does “He” mean?|Koro|the kite|me',
    ] },
    { id: 'it', ask: '', tip: 'Look back to find the thing.', lines: [
      '“I dropped my cup. It broke.” What does “It” mean?|the cup|the floor|me',
      '“Zoe threw the ball. It went over the fence.” What does “It” mean?|the ball|the fence|Zoe',
      '“The kea took my sandwich. It was cheese.” What does “It” mean?|the sandwich|the kea|me',
      '“Ben opened the box. It was empty.” What does “It” mean?|the box|Ben|the lid',
      '“We climbed the hill. It was very steep.” What does “It” mean?|the hill|the climber|the sky',
    ] },
    { id: 'they-them', ask: '', tip: 'They and them stand for more than one.', lines: [
      '“The girls made a hut. They used sticks.” Who does “They” mean?|the girls|the sticks|the hut',
      '“Ari picked some apples. He put them in a bag.” What does “them” mean?|the apples|the bags|Ari',
      '“Mia and Leo ran home. They were wet.” Who does “They” mean?|Mia and Leo|just Mia|just Leo',
      '“I washed my socks. I hung them up.” What does “them” mean?|the socks|my feet|the pegs',
      '“The hens saw a dog. They ran away.” Who does “They” mean?|the hens|the dogs|the people',
    ] },
    { id: 'another-name', ask: '', tip: 'The writer uses other words for the same one.', lines: [
      '“Rex ran to the gate. The happy dog barked.” Who is “the happy dog”?|Rex|a new dog|the gate',
      '“Ana scored. The youngest player had won the game!” Who is “the youngest player”?|Ana|the coach|the team',
      '“A tuatara sat on a rock. The old reptile did not move.” What is “the old reptile”?|the tuatara|the rock|a bird',
      '“Mr Lee came in. Our teacher had a big box.” Who is “our teacher”?|Mr Lee|a new boy|the box',
      '“Sam patted the kitten. The tiny animal purred.” What is “the tiny animal”?|the kitten|Sam|a mouse',
    ] },
    { id: 'two-people', ask: '', tip: 'Two people are here. Which one does it fit?', lines: [
      '“Tom gave his sister a gift. She opened it.” Who opened it?|Tom’s sister|Tom',
      '“Nana called Jack. He ran to her.” Who ran?|Jack|Nana',
      '“Mum waved to Dad. He waved back.” Who waved back?|Dad|Mum',
      '“Eva helped her brother. He said thanks.” Who said thanks?|her brother|Eva',
      '“The king met a girl. She was not scared of him.” Who was not scared?|the girl|the king',
    ] },
    { id: 'whose', ask: '', tip: 'His, her and their tell you who owns it.', lines: [
      '“Finn got a fright. His hat blew off.” Whose hat was it?|Finn’s|the wind’s|Dad’s',
      '“Mere sat by Joe. Her bag was red.” Whose bag was red?|Mere’s|Joe’s',
      '“The twins were late. Their bus had gone.” Whose bus had gone?|the twins’|the driver’s|Mum’s',
      '“The bird sang. Its nest was in the tree.” Whose nest was it?|the bird’s|the tree’s|the cat’s',
      '“Dad helped Lily. His hands got muddy.” Whose hands got muddy?|Dad’s|Lily’s',
    ] },
    { id: 'three-sentences', ask: '', tip: 'Keep following the same one.', lines: [
      '“Pua had a goat. It was naughty. It ate her hat.” What ate the hat?|the goat|Pua|a sheep',
      '“Ned saw a boat. It was old. It had a hole.” What had a hole?|the boat|Ned|the sea',
      '“Dad got a pie. He sat down. Then he ate it.” What did Dad eat?|the pie|the seat|the plate',
      '“The boys saw Gran. She smiled. They ran to her.” Who ran?|the boys|Gran',
      '“A wētā hid. I looked for it. I did not see it.” What did I look for?|the wētā|the log|a friend',
    ] },
    { id: 'pick-word', ask: 'Which word fits?', tip: 'Who or what is the second sentence about?', lines: [
      'Hemi is my friend. __ is six.|He|It|They',
      'The car is old. __ is rusty.|It|She|They',
      'My aunties are here. __ brought cake.|They|He|It',
      'Ruby fell over. I helped __ up.|her|him|them',
      'The boys were thirsty. Mum gave __ water.|them|him|it',
    ] },
  ],
};
