import type { BankSkill } from '../bank';

/** RS.Y5.CRA.CTX.P1: Two views of one place */
export const COMPARE_TWO_Y5: BankSkill = {
  id: 'compare-two-y5',
  help: { title: 'Two texts, one thing', steps: ['Read text A and ask how it makes the thing seem.', 'Do the same with text B.', 'Then look for what is the same and what is different.'] },
  texts: {
    market: 'Text A: The night market is a wall of noise. You queue, you get bumped, and you eat standing up. ¶ Text B: The night market sizzles and sings. Strangers pass you their hot sauce, and you go home smelling of five countries.',
    camp: 'Text A: It rained all through camp! We slid down the hill on our tummies and sang in the cook tent until our voices ran out. ¶ Text B: My sleeping bag was wet. My socks were wet. At camp, even the toast was wet. I counted the hours.',
    wind: 'Text A: Wellington’s wind steals hats, slams doors and turns umbrellas inside out. ¶ Text B: Wellington’s wind blows the sky clean and makes the harbour dance. Take a kite up the hill and hang on!',
    kimi: 'Text A: Kimi talks during lessons and is often out of her seat. She needs to settle down. ¶ Text B: Kimi? She’s the one who saw me sitting by myself. She came right over, in the middle of maths, and talked until I laughed.',
    cottage: 'Text A: For sale: a cosy cottage, full of charm and close to nature. ¶ Text B: We went to look at the cottage. You have to climb over the bed to reach the door. The roof leaks, and a possum lives in the chimney.',
    dunmore: 'Text A: Nothing ever happens in Dunmore. You can hear a gate squeak from three farms away. ¶ Text B: Dunmore is so still that you can hear a gate squeak from three farms away. I sleep like a stone here.',
    katipo: 'Text A: The katipō is a small, shy spider. It is now rare. It lives among the dunes and hardly ever bites. ¶ Text B: It was black, with a red stripe down its back, and it was under MY towel. I have never run so fast in my life.',
    coach: 'Text A: Coach Mere ran in the hail with us. When I fell behind, she dropped back and ran beside me. ¶ Text B: Coach Mere made us run in the hail. She never smiled, and she never let us stop.',
    library: 'Text A: The new library is all glass and light. It has beanbags, a café and a room for making robots. ¶ Text B: The new library has a café, beanbags and robots. I asked where the poetry books were. They are still looking.',
    waves: 'Text A: Swim between the flags. A rip can pull you out fast. If in doubt, stay out. ¶ Text B: The waves picked us up like laughing giants and set us down again. We stayed in until our fingers wrinkled.',
  },
  types: [
    { id: 'who-likes-it-more', ask: '', tip: 'Look for words that sound pleased or fed up.', lines: [
      'market: Who likes the night market more?|writer B|writer A|both the same',
      'camp: Who enjoyed camp more?|writer A|writer B|both the same',
      'dunmore: Who is happier in Dunmore?|writer B|writer A|both the same',
      'coach: Who thinks more of Coach Mere?|writer A|writer B|both the same',
      'library: Who is happier with the new library?|writer A|writer B|both the same',
    ] },
    { id: 'how-one-shows-it', ask: '', tip: 'Read only the text named in the question.', lines: [
      'market: How does text A show the night market?|as crowded and tiring|as friendly and tasty|as quiet and empty',
      'wind: How does text A show the wind?|as a nuisance|as a playmate|as a gentle helper',
      'kimi: How does text A show Kimi?|as a pupil who disturbs others|as a pupil who needs a friend|as a pupil who is shy',
      'coach: How does text B show Coach Mere?|as tough and cold|as warm and caring|as lazy and slow',
      'waves: How does text B show the sea?|as playful|as dangerous|as dull',
    ] },
    { id: 'main-difference', ask: '', tip: 'Say what each text thinks, then compare.', lines: [
      'camp: What is the main difference between the two texts?|Only writer A had fun.|Only writer A got wet.|Only writer B went to camp.',
      'kimi: What is the main difference between the two texts?|B is glad that Kimi talks.|B says that Kimi is quiet.|B wants Kimi to sit still.',
      'cottage: What is the main difference between the two texts?|A leaves out the problems.|B leaves out the problems.|They are about two cottages.',
      'dunmore: What is the main difference between the two texts?|A finds it dull, B restful.|A finds it noisy, B quiet.|A likes farms, B likes towns.',
      'katipo: What is the main difference between the two texts?|A is calm, B is in a panic.|A is a joke, B is serious.|A is scared, B is brave.',
    ] },
    { id: 'both-agree', ask: '', tip: 'Find it in text A, then check that it is in text B too.', lines: [
      'market: What do both texts show about the night market?|There are lots of people.|There is nowhere to sit.|The strangers are kind.',
      'camp: What do both texts show about camp?|It was wet.|It had a slippery hill.|It had bad food.',
      'wind: What do both texts show about Wellington’s wind?|It is strong.|It is good for kites.|It breaks umbrellas.',
      'coach: What do both texts say about Coach Mere?|She had the team run in hail.|She ran beside the slowest.|She never smiled.',
      'library: What do both texts say about the new library?|It has beanbags.|It is full of light.|It is missing some books.',
    ] },
    { id: 'which-words', ask: '', tip: 'Find the words in the text and hear how they sound.', lines: [
      'wind: Which word makes the wind sound bad-tempered?|“slams”|“dance”|“clean”',
      'cottage: After reading text B, what do you think “cosy” means in text A?|very small|nice and warm|full of animals',
      'dunmore: Which words show that writer B feels relaxed?|“sleep like a stone”|“three farms away”|“Nothing ever happens”',
      'coach: Which words make Coach Mere seem unkind?|“never smiled”|“dropped back”|“ran beside me”',
      'waves: Which words make the waves seem friendly?|“like laughing giants”|“pull you out fast”|“our fingers wrinkled”',
    ] },
    { id: 'only-one-tells', ask: '', tip: 'Cross off anything that is in both texts.', lines: [
      'camp: What does only text A tell you?|what the children did for fun|that camp was wet|what was wrong with the toast',
      'cottage: What does only text B tell you?|what needs fixing|that it is for sale|that it has charm',
      'katipo: What does only text B tell you?|what colour the spider is|where the spider lives|how often the spider bites',
      'library: What does only text B tell you?|Some books are hard to find.|There is a place to eat.|There are robots.',
      'waves: What does only text A tell you?|how to stay safe|how the waves felt|how long they swam',
    ] },
    { id: 'who-would-say-it', ask: '', tip: 'Match the words to how each writer feels.', lines: [
      'market: Who would be more likely to say “Let’s eat at home tonight”?|writer A|writer B|both the same',
      'kimi: Who would be more likely to say “I’m glad she left her seat”?|writer B|writer A|both the same',
      'dunmore: Who would be more likely to say “When is the next bus out?”?|writer A|writer B|both the same',
      'katipo: Who would be more likely to say “Leave it alone and you’ll be fine”?|writer A|writer B|both the same',
      'library: Who would be more likely to say “Don’t forget the books!”?|writer B|writer A|both the same',
    ] },
    { id: 'what-each-is-for', ask: '', tip: 'Ask what each writer wants from the reader.', lines: [
      'wind: Which text wants you to go out and enjoy the wind?|text B|text A|both texts',
      'kimi: Which text is most likely by a classmate?|text B|text A|both texts',
      'cottage: Which text wants you to buy the cottage?|text A|text B|both texts',
      'katipo: Which text tells about one scary moment?|text B|text A|both texts',
      'waves: Which text is there to keep swimmers safe?|text A|text B|both texts',
    ] },
  ],
};
