import type { BankSkill } from '../bank';

/** RS.Y8.CMP.TXT.P2: Texts that mix forms */
export const BLENDED_Y8: BankSkill = {
  id: 'blended-y8',
  help: { title: 'Two forms in one', steps: ['Ask what the text looks like: a poem, a letter, a recipe?', 'Ask what it is really doing: telling, teaching, persuading?', 'If those don’t match, the author has mixed two forms.'] },
  texts: {
    porch: 'Switch off the porch light, let the dark come through: ¶ the ruru is hunting, the moths need it too. ¶ One click costs you nothing. One click, and then ¶ the stars that you lost can come out again.',
    jean: 'The rain hit the glass like gravel. Jean checked her watch, her map, her watch again. Somewhere ahead, under all that cloud, was New Zealand. ¶ In October 1936 Jean Batten became the first person to fly alone from England to New Zealand. The journey took her just over eleven days.',
    bread: 'Nana’s Fried Bread ¶ 1. Warm the water. Warm, not hot! I learned that in 1971. ¶ 2. Stir in the yeast, sugar and flour. ¶ 3. Cover it and wait. This is when my sister Wai would tell the one about the runaway horse. ¶ 4. Cut it up, fry it with a grown-up, and save Wai’s piece till last. She lives in Perth now, so you may eat it for her.',
    dog: 'Dear Human, ¶ I am three, I am fluffy and I have learned not to eat shoes. I like long walks, short walks and talk of walks. I’ve been at the shelter since June. Our open day is on Saturday, 10 till 2. I’ll be the one pretending not to hope. ¶ Yours (if you’ll have me), Biscuit',
    rail: '6 November 1908 ¶ Father came home black with dust and grinning. The last spike is in! The railway joins Auckland and Wellington at last. He let me hold his hammer, and I am never going to wash my hands. ¶ Author’s note: Elsie and her father are invented, but the last spike of the main trunk line really was driven in on that day.',
    godwit: 'And the kuaka are away, leaving Alaska with no lunch packed! No stopping, no landing, no half-time! Eight days and some 11,000 kilometres later, here they come, thin but still flapping, down onto the mudflats of Aotearoa. The crowd of crabs goes quiet. What a finish!',
    ramp: 'When I was seven I dropped my crutches in the school pool. Everyone laughed, me most of all. But I couldn’t get in after them, because there was no ramp. ¶ Four years later, there is still no ramp. One would cost less than the new scoreboard. I have checked. Please vote for the ramp on Thursday.',
    compost: 'Visit the Compost Heap! ¶ Warm and cosy, with an all-you-can-eat menu of peelings. Meet our friendly locals: worms, slaters and millions of bacteria, who work together to turn scraps into rich, dark soil. Guests are asked to bring dry leaves. No meat or cheese, please, as it attracts rats.',
  },
  types: [
    { id: 'name-the-mix', ask: '', tip: 'Name what it looks like and what it does.', lines: [
      'porch: What is this text?|a poem that persuades|a poem that tells a joke|a report about owls',
      'jean: What is this text?|facts told like a story|a made-up tale about flying|a guide to flying a plane',
      'bread: What is this text?|a recipe with memories in it|a story with no instructions|a letter to a sister in Perth',
      'rail: What is this text?|fiction set in a real event|a real girl’s diary from 1908|a report on train times',
      'compost: What is this text?|facts dressed up as an ad|a real ad for a holiday resort|a story about a lost worm',
    ] },
    { id: 'second-job', ask: '', tip: 'Look past the form and ask what else the text is for.', lines: [
      'dog: This is written as a letter. What is its real job?|to find the dog a home|to explain how to train dogs|to thank the dog’s owner',
      'godwit: This sounds like a race on the radio. What else does it do?|gives facts about migration|persuades you to go to a match|warns you about mudflats',
      'ramp: This begins with a memory. What is it really for?|to win votes for a ramp|to make people laugh|to teach water safety',
      'porch: Apart from painting a picture, what does this poem want?|a change in what you do|a prize for the ruru|a brighter porch at night',
      'jean: The first part builds excitement. What does the second part do?|gives the facts behind it|finishes the storm scene|persuades you to fly',
    ] },
    { id: 'clue-to-the-form', ask: '', tip: 'Look at the layout, greetings, numbers and tone.', lines: [
      'bread: Which clue shows that this gives instructions?|the numbered steps|the year 1971|the runaway horse',
      'dog: Which words show that this is set out as a letter?|Dear Human|long walks, short walks|Our open day is on Saturday',
      'rail: Which clue shows that the first part is set out as a diary?|the date at the top|the note at the end|the name Elsie',
      'godwit: Which words sound most like a sports commentary?|What a finish!|the mudflats of Aotearoa|some 11,000 kilometres',
      'compost: Which words copy a holiday brochure?|Meet our friendly locals|rich, dark soil|it attracts rats',
    ] },
    { id: 'why-mix-them', ask: '', tip: 'Ask what the second form lets the author do.', lines: [
      'porch: Why might the author have put this message in a poem?|to make it stick in your mind|to prove it with numbers|to hide what is being asked',
      'dog: Why let the dog do the talking?|It makes you like Biscuit|It proves that dogs can write|It hides how old Biscuit is',
      'rail: Why add an author’s note after the diary?|to say what is true|to say what Elsie did next|to say sorry for a mistake',
      'ramp: Why start with a memory from the pool?|It lets us feel the problem|It proves the pool is too deep|It shows the crutches were old',
      'compost: Why did the author dress the facts up as an ad?|to make them fun to read|to sell bags of soil|to bring in real tourists',
    ] },
    { id: 'fact-or-flourish', ask: '', tip: 'Decide which parts are true information and which are style.', lines: [
      'dog: Which part is real information that a visitor needs?|Saturday, 10 till 2|talk of walks|pretending not to hope',
      'godwit: Which part is a true fact about kuaka?|They fly for days on end|They race another flock home|They stop for half-time',
      'ramp: Which fact helps the argument most?|A ramp is the cheaper buy|The crutches fell in the pool|The speaker was seven then',
      'bread: Which part is a memory, not part of the method?|the tale of the horse|the stirring of the flour|the covering of the dough',
      'jean: Which detail did the author most likely imagine?|the second look at the watch|the year of the flight|the days the journey took',
    ] },
    { id: 'whose-voice', ask: '', tip: 'Listen to how it is said, not just what is said.', lines: [
      'bread: Whose voice do we hear in the recipe?|Nana’s|Wai’s|a famous chef’s',
      'rail: How does the diary writer feel about Father’s news?|proud and excited|worried for his safety|bored by the railway',
      'godwit: Who does the speaker sound like?|a sports commentator|a pilot about to land|a scientist giving a talk',
      'ramp: How does the speaker sound at the end?|firm and well prepared|shy and unsure|angry about the laughing',
      'compost: Who are the “locals”?|living things in the heap|neighbours with gardens|guests who bring leaves',
    ] },
    { id: 'where-it-switches', ask: '', tip: 'Find the place where the form or the purpose changes.', lines: [
      'porch: Which words turn from the night to you, the reader?|One click costs you nothing|the ruru is hunting|the moths need it too',
      'jean: Where does the text switch from a scene to facts?|at “In October 1936”|at “Somewhere ahead”|at “Jean checked her watch”',
      'bread: Which step first brings in Nana’s sister?|step 3|step 2|step 4',
      'ramp: Where does the text switch from memory to argument?|at “Four years later”|at “Everyone laughed”|at “I was seven”',
      'godwit: In real life, what is the “finish”?|landing on the mudflats|leaving Alaska|eating a packed lunch',
    ] },
    { id: 'if-it-changed', ask: '', tip: 'Imagine the text with one of its forms taken away.', lines: [
      'porch: If this became a list of rules, what would be lost?|its rhythm and pictures|its message about lights|its link to night animals',
      'jean: If only the last part were kept, what would be lost?|the feeling of being there|the year of the flight|the length of the journey',
      'dog: If this were a plain notice, what would be lost?|Biscuit’s funny voice|the time of the open day|the dog’s age',
      'rail: If the author’s note were cut, what might readers wrongly think?|that Elsie was a real girl|that the line was never built|that Father lost his hammer',
      'compost: If all the holiday talk were cut, what would be left?|how scraps become soil|where to go for a rest|what visitors like to eat',
    ] },
  ],
};
